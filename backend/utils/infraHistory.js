const mongoose = require('mongoose');
const query = require('./databaseQuery');

exports.scope = (params) => {
  const filter = { removed: false };
  if (params.ups != null) {
    if (typeof params.ups !== 'string' || !/^[a-f\d]{24}$/i.test(params.ups)) query.fail('Invalid UPS ID');
    filter.ups = new mongoose.Types.ObjectId(params.ups);
  }
  const ip4 = query.text(params.ip4);
  if (ip4) filter.ip4 = ip4;
  const range = query.range(params);
  if (range) filter.created = range;
  return filter;
};
exports.list = (Model, projection, { searchable = false } = {}) => async (req, res) => {
  try {
    const opts = query.options(req.query, ['created']);
    const filter = exports.scope(req.query);
    if (searchable) {
      const q = query.text(req.query.q);
      if (q) filter.event = { $regex: query.escapeRegex(q), $options: 'i' };
    }
    const [result, count] = await Promise.all([
      Model.find(filter).select(projection).setOptions({ autopopulate: false }).sort(opts.sort).skip(opts.skip).limit(opts.limit).lean(),
      Model.countDocuments(filter),
    ]);
    return res.json({ success: true, result, pagination: query.pagination(opts, count) });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, result: [], message: error.status ? error.message : 'Unable to load UPS history' });
  }
};
