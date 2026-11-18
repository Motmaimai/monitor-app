const mongoose = require('mongoose');
const Joi = require('joi');
const Model = () => mongoose.model('ServerProcess');
const schema = Joi.object({
  ip4: Joi.string().ip({ version: ['ipv4'] }).required(),
  page: Joi.number().integer().min(1).max(100000).default(1),
  items: Joi.number().integer().min(1).max(100).default(20),
  hours: Joi.number().valid(24, 168, 720).default(24),
  from: Joi.number().integer().min(0), to: Joi.number().integer().min(0),
}).and('from', 'to');
exports.history = async (req, res) => {
  const { value, error } = schema.validate(req.query);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });
  const to = new Date(value.to ?? Date.now());
  const from = new Date(value.from ?? to.getTime() - value.hours * 3600000);
  if (!Number.isFinite(+from) || !Number.isFinite(+to) || from >= to || to - from > 366 * 86400000) return res.status(400).json({ success: false, message: 'Invalid range (maximum 366 days)' });
  const filter = { ip4: value.ip4, removed: false, created: { $gte: from, $lte: to } };
  const [rows, count] = await Promise.all([
    Model().find(filter).select('ip4 hostname cpu memory disk collectorStatus uptime network perf services agentVersion created').sort({ created: -1, _id: -1 }).skip((value.page - 1) * value.items).limit(value.items).lean(),
    Model().countDocuments(filter),
  ]);
  return res.json({ success: true, result: rows, pagination: { page: value.page, items: value.items, count }, from, to });
};
exports.latest = async (req, res) => {
  if (!Joi.string().ip({ version: ['ipv4'] }).validate(req.params.ip4).error) {
    const snapshot = await Model().findOne({ ip4: req.params.ip4, removed: false }).sort({ created: -1 }).select('ip4 hostname cpu memory disk collectorStatus uptime network perf services agentVersion created').lean();
    return res.json({ success: true, result: { snapshot } });
  }
  return res.status(400).json({ success: false, message: 'Invalid IPv4 address' });
};
