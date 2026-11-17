const Joi = require('joi');
const schema = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1), items: Joi.number().integer().min(1).max(100).default(20),
  q: Joi.string().trim().max(120).allow(''),
  severity: Joi.string().valid('CRITICAL', 'WARNING', 'INFO'),
  status: Joi.string().valid('ACTIVE', 'RECOVERED', 'CLOSED'),
  acknowledgement: Joi.string().valid('ACKNOWLEDGED', 'UNACKNOWLEDGED'),
  deviceType: Joi.string().valid('ups', 'switch', 'server', 'device', 'hub', 'nvr'),
  ruleId: Joi.string().max(100), department: Joi.string().max(100),
  read: Joi.string().valid('read', 'unread'), from: Joi.date().iso(), to: Joi.date().iso(),
  sort: Joi.string().valid('firstDetectedAt', 'lastDetectedAt', 'severity', 'status', 'deviceName').default('firstDetectedAt'),
  order: Joi.string().valid('asc', 'desc').default('desc'),
});
function parseQuery(query) {
  const { value, error } = schema.validate(query);
  if (error) throw Object.assign(new Error(error.details[0].message), { status: 400 });
  if (value.from && value.to && value.from > value.to) throw Object.assign(new Error('Invalid date range'), { status: 400 });
  const match = {};
  for (const key of ['severity', 'status', 'acknowledgement', 'deviceType', 'ruleId', 'department']) if (value[key]) match[key] = value[key];
  if (value.q) {
    const regex = value.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    match.$or = ['ip4', 'deviceName', 'message', 'resourceId'].map(key => ({ [key]: { $regex: regex, $options: 'i' } }));
  }
  if (value.from || value.to) match.firstDetectedAt = { ...(value.from ? { $gte: value.from } : {}), ...(value.to ? { $lte: value.to } : {}) };
  return { ...value, match };
}
module.exports = { parseQuery };
