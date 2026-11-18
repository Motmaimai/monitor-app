const mongoose = require('mongoose');
const { transition } = require('../utils/monitoringRules');

// A persisted outbox effect makes incident writes retryable across restarts.
async function applyPending(state) {
  const effect = state.pending;
  if (!effect) return;
  const Incident = mongoose.model('MonitoringIncident');
  const Event = mongoose.model('IncidentEvent');
  if (effect.kind === 'ACTIVE') {
    const fields = effect.fields;
    if (effect.detected) await Incident.updateOne({ _id: effect.incidentId }, { $setOnInsert: fields }, { upsert: true });
    await Incident.updateOne({ _id: effect.incidentId, status: 'ACTIVE', lastSequence: { $lt: effect.sequence } }, {
      $set: { lastSequence: effect.sequence, lastDetectedAt: effect.at, diagnostics: effect.diagnostics, severity: fields.severity },
      $inc: { occurrenceCount: 1 },
    });
    if (effect.detected) await Event.updateOne({ eventKey: `detected:${effect.incidentId}` }, {
      $setOnInsert: { incidentId: effect.incidentId, kind: 'DETECTED', created: fields.firstDetectedAt },
    }, { upsert: true });
    if (effect.detected) await require('./alertEmail').enqueueIncident(effect.incidentId, 'ACTIVE');
  } else {
    const incident = await Incident.findOneAndUpdate({ _id: effect.incidentId, status: 'ACTIVE' }, {
      $set: { status: 'RECOVERED', recoveredAt: effect.at, diagnostics: effect.diagnostics }, $unset: { activeKey: '' },
    }, { new: true });
    const recovered = incident || await Incident.findById(effect.incidentId);
    if (recovered?.recoveredAt) {
      await Incident.updateOne({ _id: effect.incidentId }, { $set: { downtimeMs: new Date(recovered.recoveredAt) - new Date(recovered.firstDetectedAt) } });
      await Event.updateOne({ eventKey: `recovered:${effect.incidentId}` }, {
        $setOnInsert: { incidentId: effect.incidentId, kind: 'RECOVERED', created: recovered.recoveredAt },
      }, { upsert: true });
      await require('./alertEmail').enqueueIncident(effect.incidentId, 'RECOVERED');
    }
  }
  await mongoose.model('MonitoringState').updateOne({ key: state.key, version: state.version }, { $unset: { pending: '' } });
}

async function observe(rule, target, value, sample, diagnostics = {}, now = new Date()) {
  const State = mongoose.model('MonitoringState');
  const key = JSON.stringify([String(target.deviceId), rule.ruleId, target.resourceId || '']);
  try { await State.updateOne({ key }, { $setOnInsert: { key, version: 0, active: false, failures: 0, successes: 0 } }, { upsert: true }); }
  catch (error) { if (error.code !== 11000) throw error; }
  for (let attempt = 0; attempt < 8; attempt++) {
    const old = await State.findOne({ key }).lean();
    if (old.pending) { await applyPending(old); continue; }
    const next = transition(old, rule, value, String(sample), now);
    if (!next) return;
    if (next.active && !old.active) next.incidentId = new mongoose.Types.ObjectId();
    if (next.active || old.active && !next.active) {
      const fields = { key, activeKey: key, ruleId: rule.ruleId, resourceId: target.resourceId || '', ...target,
        source: rule.source, metric: rule.metric, severity: rule.severity, message: rule.name,
        firstDetectedAt: next.firstFailureAt || now, lastDetectedAt: now, status: 'ACTIVE', diagnostics,
        acknowledgement: 'UNACKNOWLEDGED', occurrenceCount: 0, lastSequence: 0 };
      next.pending = { kind: next.active ? 'ACTIVE' : 'RECOVERED', incidentId: next.incidentId,
        sequence: old.version + 1, at: now, fields, diagnostics, detected: !old.active };
    }
    const { _id, __v, version, ...changes } = next;
    const claimed = await State.updateOne({ key, version: old.version, pending: { $exists: false } }, { $set: changes, $inc: { version: 1 } });
    if (!claimed.modifiedCount) continue;
    if (next.pending) await applyPending({ ...next, version: old.version + 1 });
    return;
  }
  throw new Error('Monitoring state contention');
}
async function repairPending() {
  const cursor = mongoose.model('MonitoringState').find({ pending: { $exists: true } }).lean().cursor();
  for await (const state of cursor) await applyPending(state);
}
module.exports = { observe, repairPending };
