const { KB, DAY, dayKey, Model } = require('./snapshots');

/**
 * Xu hướng dung lượng toàn database theo ngày (mỗi ngày lấy snapshot cuối).
 * GET /api/database/overview?days=90   (tối đa 730)
 */
const overview = async (req, res) => {
  try {
    const days = Math.min(Math.max(parseInt(req.query.days) || 90, 7), 730);
    const since = new Date(Date.now() - days * DAY);
    // Tổng theo từng file: lấy lượt nhập cuối của mỗi (file, bảng) rồi cộng lại
    const perFile = await Model().aggregate([
      { $match: { removed: false, created: { $gte: since } } },
      {
        $group: {
          _id: { file: '$fileCheck', name: '$name' },
          at: { $max: '$created' },
          items: { $push: { c: '$created', u: '$usedSpace', t: '$totalSpace', r: '$numberRow' } },
        },
      },
      {
        $project: {
          file: '$_id.file',
          at: 1,
          items: { $filter: { input: '$items', cond: { $gte: ['$$this.c', { $subtract: ['$at', 300000] }] } } },
        },
      },
      {
        $group: {
          _id: '$file',
          at: { $max: '$at' },
          used: { $sum: { $sum: '$items.u' } },
          total: { $sum: { $sum: '$items.t' } },
          rows: { $sum: { $sum: '$items.r' } },
          tables: { $sum: 1 },
        },
      },
      { $sort: { at: 1 } },
    ]).allowDiskUse(true);

    const byDay = {};
    perFile.forEach((f) => {
      byDay[dayKey(f.at)] = {
        day: dayKey(f.at),
        at: f.at,
        usedBytes: f.used * KB,
        totalBytes: f.total * KB,
        rows: f.rows,
        tables: f.tables,
      };
    });
    const series = Object.values(byDay).sort((a, b) => (a.day < b.day ? -1 : 1));

    return res.status(200).json({ success: true, result: { days, series }, message: 'Database overview' });
  } catch (error) {
    return res.status(500).json({ success: false, result: null, message: error.message });
  }
};

module.exports = overview;
