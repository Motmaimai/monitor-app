const mongoose = require('mongoose');

// Mỗi file tracking_tables_*.csv (fileCheck) là một "snapshot" dung lượng các bảng.
// Đơn vị lưu trong TableHistory: usedSpace/totalSpace = KB (cột UsedSpaceKB/TotalSpaceKB của CSV).
const KB = 1024;
const DAY = 86400e3;
const TZ_OFFSET = 7 * 3600e3; // giờ Việt Nam, cùng quy ước với các API khác
// Một file có thể bị nhập lặp (fs.watch báo nhiều lần ở bản agent cũ): chỉ lấy lượt nhập
// cuối của mỗi (file, bảng) - các dòng cùng lượt nhập nằm trong vòng 5 phút.
const IMPORT_WINDOW_MS = 5 * 60 * 1000;

const Model = () => mongoose.model('TableHistory');

const dayKey = (date) => new Date(new Date(date).getTime() + TZ_OFFSET).toISOString().slice(0, 10);

/** Các stage gom bản ghi thành { file, name, at, used, total, rows } (KB) theo từng (file, bảng). */
function perTableStages(match) {
  return [
    { $match: Object.assign({ removed: false }, match) },
    {
      $group: {
        _id: { file: '$fileCheck', name: '$name' },
        at: { $max: '$created' },
        items: { $push: { c: '$created', u: '$usedSpace', t: '$totalSpace', r: '$numberRow' } },
      },
    },
    {
      $project: {
        _id: 0,
        file: '$_id.file',
        name: '$_id.name',
        at: 1,
        items: {
          $filter: { input: '$items', cond: { $gte: ['$$this.c', { $subtract: ['$at', IMPORT_WINDOW_MS] }] } },
        },
      },
    },
    {
      $project: {
        file: 1,
        name: 1,
        at: 1,
        used: { $sum: '$items.u' },
        total: { $sum: '$items.t' },
        rows: { $sum: '$items.r' },
      },
    },
  ];
}

/** Danh sách snapshot (mới nhất trước), mỗi ngày giữ snapshot cuối cùng. */
async function listSnapshots(sinceDays) {
  const since = new Date(Date.now() - sinceDays * DAY);
  const files = await Model().aggregate([
    { $match: { removed: false, created: { $gte: since } } },
    { $group: { _id: '$fileCheck', at: { $max: '$created' } } },
    { $sort: { at: -1 } },
  ]).allowDiskUse(true);
  const seen = new Set();
  const out = [];
  files.forEach((f) => {
    const day = dayKey(f.at);
    if (seen.has(day)) return;
    seen.add(day);
    out.push({ file: f._id, at: f.at, day });
  });
  return out;
}

/** Snapshot gần nhất có thời điểm <= mốc (cho phép lệch 12 giờ), hoặc cũ nhất nếu chưa đủ dữ liệu. */
function snapshotBefore(snapshots, refAt, ms) {
  const target = new Date(refAt).getTime() - ms + 12 * 3600e3;
  return snapshots.find((s) => new Date(s.at).getTime() <= target) || null;
}

/** { [file]: { [name]: row } } cho danh sách file */
async function rowsForFiles(files) {
  const names = files.filter(Boolean);
  if (!names.length) return {};
  const rows = await Model().aggregate(perTableStages({ fileCheck: { $in: names } }));
  const map = {};
  rows.forEach((r) => {
    map[r.file] = map[r.file] || {};
    map[r.file][r.name] = r;
  });
  return map;
}

module.exports = { KB, DAY, dayKey, perTableStages, listSnapshots, snapshotBefore, rowsForFiles, Model };
