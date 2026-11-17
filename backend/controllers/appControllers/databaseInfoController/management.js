const mongoose = require('mongoose');
const query = require('@/utils/databaseQuery');
const Info = mongoose.model('DatabaseInfo');
const History = mongoose.model('TableHistory');
const snapshotStages = require('@/utils/databaseSnapshot');
const currentSnapshot = () => snapshotStages(History.collection.name);

exports.list = async (req, res) => {
  try {
    const opts = query.options(req.query, ['tableName', 'numberRow', 'totalSpace', 'usedSpace', 'updated', 'created'], 'updated');
    const filter = { removed: false };
    const search = query.text(req.query.q || req.query.tableName);
    if (search) filter.tableName = { $regex: query.escapeRegex(search), $options: 'i' };
    const name = query.text(req.query.name);
    if (name) filter.tableName = name;
    const status = query.text(req.query.status);
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const syncFilter = {};
    if (status === 'recent') syncFilter.updated = { $gte: cutoff };
    else if (status === 'stale') syncFilter.$or = [{ updated: { $lt: cutoff } }, { updated: null }];
    else if (status && status !== 'all') query.fail('Invalid sync status');
    const [result] = await Info.aggregate([
      { $match: filter }, ...currentSnapshot(), { $match: syncFilter },
      { $facet: {
        items: [{ $sort: opts.sort }, { $skip: opts.skip }, { $limit: opts.limit },
          { $project: { tableName: 1, numberRow: 1, totalSpace: 1, usedSpace: 1, updated: 1, created: 1, dateCheck: 1, fileCheck: 1, lastHistoryAt: 1 } }],
        count: [{ $count: 'value' }],
      } },
    ]).allowDiskUse(true);
    res.json({ success: true, result: result.items, pagination: query.pagination(opts, result.count[0]?.value || 0) });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, result: [], message: error.status ? error.message : 'Cannot load database snapshots' });
  }
};

exports.overview = async (req, res) => {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [stats] = await Info.aggregate([
    { $match: { removed: false } },
    ...currentSnapshot(),
    { $group: { _id: null, total: { $sum: 1 }, rows: { $sum: '$numberRow' }, usedSpace: { $sum: '$usedSpace' },
      recent: { $sum: { $cond: [{ $gte: ['$updated', cutoff] }, 1, 0] } }, lastSync: { $max: '$updated' } } },
    { $project: { _id: 0 } },
  ]);
  res.json({ success: true, result: stats || { total: 0, rows: 0, usedSpace: 0, recent: 0, lastSync: null } });
};

// fileCheck is provenance only: these records do not imply an uploaded file exists.
exports.sources = async (req, res) => {
  try {
    const opts = query.options(req.query, ['lastReceived', 'fileName', 'rows', 'dateCheck'], 'lastReceived');
    const filter = { removed: false, fileCheck: { $type: 'string', $ne: '' } };
    const search = query.text(req.query.q);
    if (search) filter.fileCheck = { $regex: query.escapeRegex(search), $options: 'i' };
    const name = query.text(req.query.name);
    if (name) filter.name = name;
    const dateRange = query.range(req.query);
    if (dateRange) filter.created = dateRange;
    const [result] = await History.aggregate([
      { $match: filter },
      { $group: { _id: { file: '$fileCheck', date: '$dateCheck' }, fileName: { $first: '$fileCheck' },
        dateCheck: { $first: '$dateCheck' }, rows: { $sum: 1 },
        firstReceived: { $min: '$created' }, lastReceived: { $max: '$created' } } },
      { $sort: opts.sort },
      { $facet: { items: [{ $skip: opts.skip }, { $limit: opts.limit }], count: [{ $count: 'value' }] } },
    ]).allowDiskUse(true);
    res.json({ success: true, result: result.items, pagination: query.pagination(opts, result.count[0]?.value || 0) });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, result: [], message: error.status ? error.message : 'Cannot load source history' });
  }
};
