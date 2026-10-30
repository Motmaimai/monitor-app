const { KB, DAY, dayKey, perTableStages, Model } = require('./snapshots');

/**
 * Lịch sử một bảng theo ngày.
 * GET /api/database/tables/:name/history?days=180   (tối đa 730)
 */
const tableHistory = async (req, res) => {
  try {
    const name = req.params.name;
    const days = Math.min(Math.max(parseInt(req.query.days) || 180, 7), 730);
    const since = new Date(Date.now() - days * DAY);
    const rows = await Model().aggregate([...perTableStages({ name, created: { $gte: since } }), { $sort: { at: 1 } }]);

    const byDay = {};
    rows.forEach((r) => {
      byDay[dayKey(r.at)] = {
        day: dayKey(r.at),
        at: r.at,
        file: r.file,
        usedBytes: (r.used || 0) * KB,
        totalBytes: (r.total || 0) * KB,
        rows: r.rows || 0,
      };
    });
    const series = Object.values(byDay).sort((a, b) => (a.day < b.day ? -1 : 1));
    const first = await Model().findOne({ name, removed: false }).sort({ created: 1 }).select('created').lean();

    return res.status(200).json({
      success: true,
      result: { name, days, firstSeen: first ? first.created : null, series },
      message: 'Table history',
    });
  } catch (error) {
    return res.status(500).json({ success: false, result: null, message: error.message });
  }
};

module.exports = tableHistory;
