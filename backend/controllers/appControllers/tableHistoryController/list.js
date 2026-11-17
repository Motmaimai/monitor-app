const mongoose = require('mongoose');
const query = require('@/utils/databaseQuery');
const Model = mongoose.model('TableHistory');

module.exports = async (req, res) => {
  try {
    const opts = query.options(req.query, ['created', 'updated', 'name', 'dateCheck', 'fileCheck', 'numberRow', 'usedSpace', 'totalSpace']);
    const filter = { removed: false };
    for (const field of ['name', 'fileCheck']) {
      const value = query.text(req.query[field], field);
      if (value) filter[field] = value;
    }
    const search = query.text(req.query.q);
    if (search) filter.$or = ['name', 'fileCheck'].map((field) => ({ [field]: { $regex: query.escapeRegex(search), $options: 'i' } }));
    const dateRange = query.range(req.query);
    if (dateRange) filter.created = dateRange;
    const dateCheck = query.text(req.query.dateCheck);
    if (dateCheck) filter.dateCheck = dateCheck;
    const [result, count] = await Promise.all([
      Model.find(filter).select('name dateCheck fileCheck numberRow totalSpace usedSpace created updated')
        .sort(opts.sort).skip(opts.skip).limit(opts.limit).lean(),
      Model.countDocuments(filter),
    ]);
    res.json({ success: true, result, pagination: query.pagination(opts, count) });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, result: [], message: error.status ? error.message : 'Cannot load table history' });
  }
};
