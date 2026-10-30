const { KB, DAY, listSnapshots, snapshotBefore, rowsForFiles } = require('./snapshots');

const SPARK_POINTS = 30;
const SPIKE_FACTOR = 3; // tăng trong 1 ngày > 3 lần mức trung bình/ngày của 30 ngày
const SPIKE_MIN_BYTES = 100 * 1024 * 1024; // và > 100 MB
const UNUSED_MIN_BYTES = 1024 * 1024 * 1024; // dung lượng cấp phát nhưng chưa dùng > 1 GB
const UNUSED_MIN_RATIO = 0.3; // và > 30% dung lượng cấp phát

/**
 * Danh mục bảng: trạng thái mới nhất của từng bảng + tăng trưởng 1/7/30 ngày + xu hướng 30 ngày + cảnh báo.
 * GET /api/database/tables
 * Đơn vị trả về: byte (đã quy đổi từ KB của CSV).
 */
const tables = async (req, res) => {
  try {
    const snaps = await listSnapshots(45);
    if (!snaps.length) {
      return res.status(200).json({ success: true, result: { snapshot: null, tables: [], dropped: [] } });
    }
    const s0 = snaps[0];
    const s1 = snapshotBefore(snaps, s0.at, DAY);
    const s7 = snapshotBefore(snaps, s0.at, 7 * DAY);
    const s30 = snapshotBefore(snaps, s0.at, 30 * DAY) || snaps[snaps.length - 1];
    const spark = snaps.slice(0, SPARK_POINTS).reverse();

    const files = [...new Set([s0, s1, s7, s30, ...spark].filter(Boolean).map((s) => s.file))];
    const data = await rowsForFiles(files);
    const cur = data[s0.file] || {};
    const prev = (s1 && data[s1.file]) || {};
    const at7 = (s7 && data[s7.file]) || {};
    const at30 = (s30 && data[s30.file]) || {};
    const days30 = s30 ? Math.max(1, (new Date(s0.at) - new Date(s30.at)) / DAY) : null;

    const totalUsed = Object.values(cur).reduce((a, r) => a + (r.used || 0), 0) * KB;

    const delta = (a, b, field) => (a && b ? ((a[field] || 0) - (b[field] || 0)) * (field === 'rows' ? 1 : KB) : null);

    const list = Object.values(cur).map((r) => {
      const p = prev[r.name];
      const used = (r.used || 0) * KB;
      const total = (r.total || 0) * KB;
      const d1 = delta(r, p, 'used');
      const d30 = delta(r, at30[r.name], 'used');
      const avgDaily = d30 != null && days30 ? d30 / days30 : null;
      const flags = [];
      // Bảng mới: chưa có ở snapshot 7 ngày trước (hoặc hôm qua nếu chưa đủ 7 ngày dữ liệu)
      if (s7 ? !at7[r.name] : s1 && !p) flags.push('new');
      if (p && (r.rows || 0) < (p.rows || 0)) flags.push('rows_decreased');
      if (p && used < (p.used || 0) * KB * 0.95) flags.push('size_decreased');
      if (d1 != null && d1 > SPIKE_MIN_BYTES && avgDaily != null && d1 > SPIKE_FACTOR * Math.max(avgDaily, 0)) flags.push('spike');
      if (total - used > UNUSED_MIN_BYTES && total > 0 && (total - used) / total > UNUSED_MIN_RATIO) flags.push('unused_space');
      return {
        name: r.name,
        usedBytes: used,
        totalBytes: total,
        rows: r.rows || 0,
        share: totalUsed ? used / totalUsed : 0,
        avgRowBytes: r.rows ? used / r.rows : null,
        d1,
        d7: delta(r, at7[r.name], 'used'),
        d30,
        avgDaily,
        rowsD1: delta(r, p, 'rows'),
        rowsD7: delta(r, at7[r.name], 'rows'),
        rowsD30: delta(r, at30[r.name], 'rows'),
        spark: spark.map((s) => (data[s.file] && data[s.file][r.name] ? data[s.file][r.name].used * KB : null)),
        flags,
      };
    });

    const dropped = s1
      ? Object.values(prev)
          .filter((p) => !cur[p.name])
          .map((p) => ({ name: p.name, usedBytes: (p.used || 0) * KB, rows: p.rows || 0 }))
      : [];

    return res.status(200).json({
      success: true,
      result: {
        snapshot: { file: s0.file, at: s0.at },
        compare: {
          d1: s1 ? s1.at : null,
          d7: s7 ? s7.at : null,
          d30: s30 ? s30.at : null,
        },
        sparkDays: spark.map((s) => s.day),
        tables: list.sort((a, b) => b.usedBytes - a.usedBytes),
        dropped,
      },
      message: 'Database tables',
    });
  } catch (error) {
    return res.status(500).json({ success: false, result: null, message: error.message });
  }
};

module.exports = tables;
