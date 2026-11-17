// Resolve legacy DatabaseInfo.updated values against the latest received history.
// This is a read-time view: no historical documents are rewritten.
module.exports = (historyCollection) => {
  const newer = { $gt: ['$_latestHistory.created', { $ifNull: ['$updated', new Date(0)] }] };
  return [
    { $lookup: { from: historyCollection, let: { table: '$tableName' }, pipeline: [
      { $match: { removed: false, $expr: { $eq: ['$name', '$$table'] } } },
      { $sort: { created: -1 } }, { $limit: 1 },
      { $project: { created: 1, dateCheck: 1, fileCheck: 1, numberRow: 1, totalSpace: 1, usedSpace: 1 } },
    ], as: '_latestHistory' } },
    { $set: { _latestHistory: { $arrayElemAt: ['$_latestHistory', 0] } } },
    { $set: {
      updated: { $max: ['$updated', '$_latestHistory.created'] },
      ...Object.fromEntries(['numberRow', 'totalSpace', 'usedSpace'].map((field) => [field, {
        $cond: [newer, `$_latestHistory.${field}`, `$${field}`],
      }])),
      dateCheck: '$_latestHistory.dateCheck', fileCheck: '$_latestHistory.fileCheck',
      lastHistoryAt: '$_latestHistory.created',
    } },
    { $project: { _latestHistory: 0 } },
  ];
};
