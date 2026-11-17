const mongoose = require('mongoose');
const Joi = require('joi');
const { parseQuery } = require('../../utils/incidentQuery');
const { DEFAULT_RULES } = require('../../utils/monitoringRules');
const Incident = () => mongoose.model('MonitoringIncident');
const Receipt = () => mongoose.model('IncidentReceipt');
const Event = () => mongoose.model('IncidentEvent');
const idSchema = Joi.string().hex().length(24).required();
const validate = (schema, input) => {
  const { error, value } = schema.validate(input);
  if (error) throw Object.assign(new Error(error.details[0].message), { status: 400 });
  return value;
};
const wrap = fn => async (req, res) => {
  try {
    const inbox = await mongoose.model('MonitoringInbox').findOne({ userId: req.admin._id }).lean();
    req.readThrough = inbox?.readThrough || new Date(0);
    req.readToken = inbox?.readToken || 'initial';
    await fn(req, res);
  }
  catch (error) { res.status(error.status || 500).json({ success: false, result: null, message: error.status ? error.message : 'Alert service unavailable' }); }
};
const receiptStages = (userId, readThrough, readToken) => [
  { $lookup: { from: mongoose.model('IncidentReceipt').collection.name, let: { incident: '$_id' }, pipeline: [
    { $match: { userId: new mongoose.Types.ObjectId(String(userId)), $expr: { $eq: ['$incidentId', '$$incident'] } } },
    { $project: { read: 1, readToken: 1 } },
  ], as: '_receipt' } },
  { $set: { read: { $cond: [
    { $eq: [{ $arrayElemAt: ['$_receipt.readToken', 0] }, readToken] },
    { $eq: [{ $arrayElemAt: ['$_receipt.read', 0] }, true] },
    { $lte: ['$createdAt', readThrough] },
  ] } } },
  { $unset: '_receipt' },
];
const ok = (res, result, extra = {}) => res.json({ success: true, result, ...extra });
async function writeReceipts(operations) {
  try { await Receipt().bulkWrite(operations, { ordered: false }); }
  catch (error) {
    if (error.code !== 11000 || error.writeErrors?.some(item => item.code !== 11000)) throw error;
    await Receipt().bulkWrite(operations.map(operation => ({ updateOne: { ...operation.updateOne, upsert: false } })), { ordered: false });
  }
}
async function unreadCount(req) {
  const [base, adjustments] = await Promise.all([
    Incident().countDocuments({ createdAt: { $gt: req.readThrough } }),
    Receipt().aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(String(req.admin._id)), readToken: req.readToken } },
      { $lookup: { from: Incident().collection.name, localField: 'incidentId', foreignField: '_id', as: 'incident' } },
      { $unwind: '$incident' },
      { $group: { _id: null, delta: { $sum: { $cond: [
        '$read', { $cond: [{ $gt: ['$incident.createdAt', req.readThrough] }, -1, 0] },
        { $cond: [{ $lte: ['$incident.createdAt', req.readThrough] }, 1, 0] },
      ] } } } },
    ]),
  ]);
  return Math.max(0, base + (adjustments[0]?.delta || 0));
}
const assigneeStages = () => [
  { $lookup: { from: mongoose.model('Admin').collection.name, let: { id: '$assignedTo' }, pipeline: [
    { $match: { $expr: { $eq: ['$_id', '$$id'] } } }, { $project: { name: 1, surname: 1 } },
  ], as: '_assignee' } },
  { $set: { assignedName: { $arrayElemAt: ['$_assignee.name', 0] } } }, { $unset: '_assignee' },
];
exports.list = wrap(async (req, res) => {
  const query = parseQuery(req.query);
  const pipeline = [{ $match: query.match }];
  const severityRank = { $switch: { branches: [{ case: { $eq: ['$severity', 'CRITICAL'] }, then: 3 }, { case: { $eq: ['$severity', 'WARNING'] }, then: 2 }], default: 1 } };
  if (query.sort === 'severity') pipeline.push({ $set: { _severityRank: severityRank } });
  pipeline.push({ $sort: { [query.sort === 'severity' ? '_severityRank' : query.sort]: query.order === 'asc' ? 1 : -1, _id: -1 } });
  if (query.read) pipeline.push(...receiptStages(req.admin._id, req.readThrough, req.readToken), { $match: { read: query.read === 'read' } });
  const dataPipeline = [{ $skip: (query.page - 1) * query.items }, { $limit: query.items }];
  if (!query.read) dataPipeline.push(...receiptStages(req.admin._id, req.readThrough, req.readToken));
  dataPipeline.push(...assigneeStages());
  dataPipeline.push({ $project: { diagnostics: 0, key: 0, activeKey: 0, lastSequence: 0, _severityRank: 0, __v: 0 } });
  const [data] = await Incident().aggregate([...pipeline, { $facet: { rows: dataPipeline, count: [{ $count: 'total' }] } }], { allowDiskUse: true, maxTimeMS: 15000 });
  ok(res, data.rows, { pagination: { page: query.page, items: query.items, count: data.count[0]?.total || 0 } });
});
exports.summary = wrap(async (req, res) => {
  // Match the application's Vietnamese reporting timezone (UTC+7).
  const offset = 7 * 3600000;
  const local = new Date(Date.now() + offset); local.setUTCHours(0, 0, 0, 0);
  const today = new Date(local.getTime() - offset);
  const [critical, warning, unacknowledged, recovered, unread] = await Promise.all([
    Incident().countDocuments({ status: 'ACTIVE', severity: 'CRITICAL' }),
    Incident().countDocuments({ status: 'ACTIVE', severity: 'WARNING' }),
    Incident().countDocuments({ status: 'ACTIVE', acknowledgement: 'UNACKNOWLEDGED' }),
    Incident().countDocuments({ recoveredAt: { $gte: today } }),
    unreadCount(req),
  ]);
  ok(res, { activeCritical: critical, activeWarning: warning,
    unacknowledged, recoveredToday: recovered,
    unread, dayTimezone: 'UTC+07:00' });
});
exports.notifications = wrap(async (req, res) => {
  const [items, unread] = await Promise.all([Incident().aggregate([
    { $sort: { createdAt: -1 } }, { $limit: 6 }, ...receiptStages(req.admin._id, req.readThrough, req.readToken),
    { $project: { deviceName: 1, ip4: 1, severity: 1, status: 1, message: 1, firstDetectedAt: 1, read: 1 } },
  ]), unreadCount(req)]);
  ok(res, { items, unread });
});
exports.detail = wrap(async (req, res) => {
  validate(idSchema, req.params.id);
  const [incident] = await Incident().aggregate([{ $match: { _id: new mongoose.Types.ObjectId(req.params.id) } }, ...receiptStages(req.admin._id, req.readThrough, req.readToken), ...assigneeStages()]);
  if (!incident) throw Object.assign(new Error('Incident not found'), { status: 404 });
  const [events, total, related] = await Promise.all([
    Event().find({ incidentId: incident._id }).sort({ created: -1, _id: -1 }).limit(50).populate('actorId', 'name surname').lean(),
    Event().countDocuments({ incidentId: incident._id }),
    Incident().find({ ip4: incident.ip4, status: 'ACTIVE', _id: { $ne: incident._id } }).select('_id message severity source').limit(10).lean(),
  ]);
  ok(res, { ...incident, events, eventCount: total, related });
});
exports.timeline = wrap(async (req, res) => {
  validate(idSchema, req.params.id);
  const { page, items } = validate(Joi.object({ page: Joi.number().integer().min(1).max(100000).default(1), items: Joi.number().integer().min(1).max(100).default(50) }), req.query);
  const filter = { incidentId: req.params.id };
  const [rows, count] = await Promise.all([Event().find(filter).sort({ created: -1, _id: -1 }).skip((page - 1) * items).limit(items).populate('actorId', 'name surname').lean(), Event().countDocuments(filter)]);
  ok(res, rows, { pagination: { page, items, count } });
});
const idsSchema = Joi.array().items(idSchema).min(1).max(100).unique().required();
exports.receipts = wrap(async (req, res) => {
  const { ids, read } = validate(Joi.object({ ids: idsSchema, read: Joi.boolean().required() }), req.body);
  const incidents = await Incident().find({ _id: { $in: ids } }).select('_id').lean();
  if (incidents.length !== ids.length) throw Object.assign(new Error('Incident not found'), { status: 404 });
  await writeReceipts(incidents.map(incident => ({ updateOne: { filter: { userId: req.admin._id, incidentId: incident._id },
    update: { $set: { read, readToken: req.readToken, updatedAt: new Date() } }, upsert: true } })));
  ok(res, { updated: incidents.length });
});
exports.readAll = wrap(async (req, res) => {
  validate(Joi.object({}).unknown(false), req.body || {});
  const cutoff = new Date();
  const update = { $max: { readThrough: cutoff }, $set: { readToken: require('crypto').randomUUID() } };
  try { await mongoose.model('MonitoringInbox').updateOne({ userId: req.admin._id }, update, { upsert: true }); }
  catch (error) { if (error.code !== 11000) throw error; await mongoose.model('MonitoringInbox').updateOne({ userId: req.admin._id }, update); }
  ok(res, { cutoff });
});
async function action(id, actorId, kind, payload) {
  let filter = { _id: id }, update;
  if (kind === 'acknowledge') { filter.acknowledgement = 'UNACKNOWLEDGED'; update = { acknowledgement: 'ACKNOWLEDGED', acknowledgedAt: new Date(), acknowledgedBy: actorId }; }
  if (kind === 'assign') { filter.assignedTo = { $ne: payload.assignedTo || null }; update = { assignedTo: payload.assignedTo || null }; }
  if (kind === 'close') { filter.status = 'RECOVERED'; update = { status: 'CLOSED', closedAt: new Date(), closedBy: actorId }; }
  if (kind === 'reopen') { filter.status = 'CLOSED'; update = { status: 'RECOVERED', closedAt: null, closedBy: null }; }
  if (kind === 'note') {
    if (!await Incident().exists({ _id: id })) throw Object.assign(new Error('Incident not found'), { status: 404 });
    await Event().create({ incidentId: id, actorId, kind: 'NOTE', text: payload.note });
    return true;
  }
  const changed = await Incident().findOneAndUpdate(filter, { $set: update }, { new: true });
  if (changed) {
    await Event().create({ incidentId: id, actorId, kind: kind.toUpperCase(), text: kind === 'assign' ? payload.assignmentLabel || '—' : undefined });
    return true;
  }
  const existing = await Incident().findById(id).lean();
  if (!existing) throw Object.assign(new Error('Incident not found'), { status: 404 });
  if (kind === 'close' && existing.status === 'ACTIVE') throw Object.assign(new Error('Active incident requires technical recovery before closure'), { status: 409 });
  if (kind === 'reopen' && existing.status === 'ACTIVE') throw Object.assign(new Error('Active incident is already open'), { status: 409 });
  return false;
}
const actionSchema = Joi.object({ action: Joi.string().valid('acknowledge', 'assign', 'note', 'close', 'reopen').required(),
  assignedTo: Joi.when('action', { is: 'assign', then: idSchema.allow(null).required(), otherwise: Joi.forbidden() }),
  note: Joi.when('action', { is: 'note', then: Joi.string().trim().min(1).max(2000).required(), otherwise: Joi.forbidden() }),
});
exports.action = wrap(async (req, res) => {
  validate(idSchema, req.params.id);
  const payload = validate(actionSchema, req.body);
  if (payload.assignedTo) {
    const technician = await mongoose.model('Admin').findOne({ _id: payload.assignedTo, enabled: true, removed: false, role: { $in: ['admin', 'staffAdmin', 'staff'] } }).select('name surname').lean();
    if (!technician) throw Object.assign(new Error('Invalid technician'), { status: 400 });
    payload.assignmentLabel = `${technician.name} ${technician.surname || ''}`.trim();
  }
  ok(res, { changed: await action(req.params.id, req.admin._id, payload.action, payload) });
});
exports.bulkAcknowledge = wrap(async (req, res) => {
  const { ids } = validate(Joi.object({ ids: idsSchema }), req.body);
  let updated = 0;
  for (const id of ids) if (await action(id, req.admin._id, 'acknowledge', {})) updated++;
  ok(res, { updated });
});
exports.technicians = wrap(async (req, res) => {
  ok(res, await mongoose.model('Admin').find({ removed: false, enabled: true, role: { $in: ['admin', 'staffAdmin', 'staff'] } }).select('_id name surname').limit(200).lean());
});
exports.departments = wrap(async (req, res) => {
  ok(res, await mongoose.model('Part').find({ removed: false }).select('name').sort({ name: 1 }).limit(500).lean());
});
exports.rules = wrap(async (req, res) => {
  const saved = await mongoose.model('MonitoringRule').find({}).sort({ source: 1, name: 1 }).lean();
  const map = new Map(saved.map(rule => [rule.ruleId, rule]));
  ok(res, DEFAULT_RULES.map(rule => map.get(rule.ruleId) || rule));
});
exports.updateRule = wrap(async (req, res) => {
  const base = DEFAULT_RULES.find(rule => rule.ruleId === req.params.id);
  if (!base) throw Object.assign(new Error('Unknown rule'), { status: 404 });
  const input = validate(Joi.object({
    name: Joi.string().trim().min(1).max(120).required(), enabled: Joi.boolean().required(),
    threshold: Joi.number().min(0).max(604800).required(), recoveryThreshold: Joi.number().min(0).max(604800).required(),
    failures: Joi.number().integer().min(1).max(60).required(), recoverySamples: Joi.number().integer().min(1).max(60).required(),
    cooldownSeconds: Joi.number().integer().min(0).max(86400).required(),
    maxAgeSeconds: Joi.number().integer().min(60).max(604800).required(),
    severity: Joi.string().valid('CRITICAL', 'WARNING', 'INFO').required(),
    targetIp: Joi.string().ip({ version: ['ipv4'] }).allow('', null),
    channels: Joi.array().items(Joi.string().valid('in-app')).min(1).max(1).default(['in-app']),
  }), req.body);
  if (['cpu', 'memory', 'disk', 'battery', 'load', 'packetLoss'].includes(base.metric) && (input.threshold > 100 || input.recoveryThreshold > 100)) throw Object.assign(new Error('Percentage thresholds must be between 0 and 100'), { status: 400 });
  if (base.operator === 'eq' && (input.threshold !== 1 || input.recoveryThreshold !== 0)) throw Object.assign(new Error('Boolean rules require trigger 1 and recovery 0'), { status: 400 });
  if (base.operator === 'gte' && input.recoveryThreshold >= input.threshold || base.operator === 'lte' && input.recoveryThreshold <= input.threshold || base.operator === 'eq' && input.recoveryThreshold === input.threshold) throw Object.assign(new Error('Recovery threshold must provide hysteresis'), { status: 400 });
  const previous = await mongoose.model('MonitoringRule').findOne({ ruleId: base.ruleId }).lean();
  const result = await mongoose.model('MonitoringRule').findOneAndUpdate({ ruleId: base.ruleId }, { $set: { ...base, ...input } }, { upsert: true, new: true });
  await mongoose.model('MonitoringAudit').create({ actorId: req.admin._id, ruleId: base.ruleId, before: previous || base, after: input });
  ok(res, result);
});
