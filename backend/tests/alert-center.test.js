const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const mongoose = require('mongoose');
const { DEFAULT_RULES, transition, serverMetrics, upsMetrics } = require('../utils/monitoringRules');
const { parseQuery } = require('../utils/incidentQuery');
const rule = id => DEFAULT_RULES.find(r => r.ruleId === id);
const at = n => new Date(1700000000000 + n * 60000);

test('one timeout does not activate; consecutive failures activate and recovery has its own confirmation', () => {
  let state = transition({}, rule('network.unreachable'), 1, '1', at(1));
  assert.ok(!state.active);
  state = transition(state, rule('network.unreachable'), 1, '2', at(2));
  assert.equal(state.active, true); assert.equal(+state.firstFailureAt, +at(1));
  state = transition(state, rule('network.unreachable'), 0, '3', at(3)); assert.equal(state.active, true);
  state = transition(state, rule('network.unreachable'), 0, '4', at(4)); assert.equal(state.active, false);
  assert.equal(+state.lastRecoveredAt, +at(4));
});
test('missing metrics and repeated snapshots neither recover nor count as additional observations', () => {
  const state = { active: true, lastSample: 'same', failures: 2 };
  for (const value of [null, undefined, NaN, '0', Infinity]) assert.equal(transition(state, rule('server.cpu'), value, 'new'), null);
  assert.equal(transition(state, rule('server.cpu'), 0, 'same'), null);
});
test('CPU threshold, hysteresis and cooldown avoid flapping', () => {
  const r = rule('server.cpu');
  let state = transition({}, r, 99, '1', at(0)); state = transition(state, r, 99, '2', at(1)); assert.equal(state.active, true);
  state = transition(state, r, 90, '3', at(2)); assert.equal(state.successes, 0);
  state = transition(state, r, 80, '4', at(3)); state = transition(state, r, 80, '5', at(4)); assert.equal(state.active, false);
  state = transition(state, r, 99, '6', at(4)); state = transition(state, r, 99, '7', at(5)); assert.equal(state.active, false);
  state = transition(state, r, 99, '8', at(7)); assert.equal(state.active, true);
});
test('agent overdue rule uses hours, not daily inventory lastSeen', () => {
  const r = rule('server.overdue'); assert.equal(r.threshold, 10800);
  let s = transition({}, r, 10801, '1', at(1)); s = transition(s, r, 10861, '2', at(2)); assert.equal(s.active, true);
  s = transition(s, r, 0, '3', at(3)); assert.equal(s.active, false);
});
test('server metrics use actual usage and omit missing/failed service collection', () => {
  const metrics = serverMetrics({ cpu: { currentLoad: 97 }, memory: { usage: 90, total: 100 }, disk: [{ _mounted: 'C:', _blocks: '100', _used: '98' }], services: [{ name: 'SQL', running: false }, { name: 'Unknown', running: false, missing: true }] });
  assert.equal(metrics.find(m => m.metric === 'cpu').value, 97);
  assert.equal(metrics.find(m => m.metric === 'memory').value, 90);
  assert.equal(metrics.find(m => m.metric === 'disk').resourceId, 'C:');
  assert.equal(metrics.filter(m => m.metric === 'serviceStopped').length, 1);
  assert.equal(serverMetrics({}).length, 0);
});
test('UPS high precision battery units normalize to percent and invalid measurements cannot recover an incident', () => {
  assert.equal(upsMetrics({ battery: { capacity: 200 }, output: { load: 96 } }).battery, 20);
  assert.equal(upsMetrics({ battery: { capacity: 1000 } }).battery, 100);
  assert.equal(upsMetrics({}).battery, null);
  assert.equal(transition({ active: true }, rule('server.cpu'), -1, 'new'), null);
  assert.equal(transition({ active: true }, rule('ups.battery'), 1000, 'new'), null);
});
test('query parsing bounds pages, sorts, inputs and escapes regex', () => {
  for (const query of [{ items: 101 }, { page: -1 }, { sort: '$where' }, { q: { $ne: '' } }, { read: 'all' }, { from: '2026-02-02', to: '2026-01-01' }]) assert.throws(() => parseQuery(query));
  const q = parseQuery({ q: '10.0.*', read: 'unread', page: '2' });
  assert.equal(q.page, 2); assert.equal(q.items, 20); assert.equal(q.match.$or[0].ip4.$regex, '10\\.0\\.\\*');
});

const load = (file, dependencies) => {
  const context = vm.createContext({ module: { exports: {} }, exports: {}, process: { env: {} }, require: name => { if (name in dependencies) return dependencies[name]; throw new Error(name); }, Date, console });
  context.exports = context.module.exports;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
  return context.module.exports;
};
const plain = x => x == null ? x : JSON.parse(JSON.stringify(x));
const equal = (a, b) => String(a) === String(b);
function matches(row, query) {
  return Object.entries(query).every(([k, v]) => {
    if (v && typeof v === 'object' && !(v instanceof Date) && !v._bsontype) {
      if ('$exists' in v) return (row[k] !== undefined) === v.$exists;
      if ('$lt' in v) return row[k] < v.$lt;
      if ('$ne' in v) return !equal(row[k], v.$ne);
    }
    return equal(row[k], v);
  });
}
function memoryModel() {
  const rows = [];
  const change = (row, update, insert) => {
    if (insert) Object.assign(row, plain(update.$setOnInsert || {}));
    Object.assign(row, plain(update.$set || {}));
    for (const [k, v] of Object.entries(update.$inc || {})) row[k] = (row[k] || 0) + v;
    for (const k of Object.keys(update.$unset || {})) delete row[k];
  };
  return { rows, async updateOne(query, update, options = {}) {
    let row = rows.find(r => matches(r, query)); let insert = false;
    if (!row && options.upsert) { row = plain(query); rows.push(row); insert = true; }
    if (!row) return { modifiedCount: 0 };
    change(row, update, insert); return { modifiedCount: 1 };
  }, findOne(query) { return { lean: async () => plain(rows.find(r => matches(r, query))) }; },
  async findOneAndUpdate(query, update) { const row = rows.find(r => matches(r, query)); if (!row) return null; change(row, update, false); return plain(row); },
  async findById(id) { return plain(rows.find(r => equal(r._id, id))); },
  };
}
function engineFixture() {
  const models = { MonitoringState: memoryModel(), MonitoringIncident: memoryModel(), IncidentEvent: memoryModel() };
  const engine = load('services/monitoringEngine.js', { mongoose: { model: name => models[name], Types: mongoose.Types }, '../utils/monitoringRules': { transition }, './alertEmail': { enqueueIncident: async () => {} } });
  const target = { deviceId: '0123456789abcdef01234567', ip4: '192.0.2.1', deviceType: 'server' };
  return { engine, models, target };
}
test('concurrent workers deduplicate a sample and a single incident; repeated failure updates occurrences', async () => {
  const { engine, models, target } = engineFixture(); const r = { ...rule('network.unreachable'), failures: 1 };
  await Promise.all([engine.observe(r, target, 1, 'one', {}, at(1)), engine.observe(r, target, 1, 'one', {}, at(1))]);
  assert.equal(models.MonitoringIncident.rows.length, 1); assert.equal(models.MonitoringIncident.rows[0].occurrenceCount, 1);
  await engine.observe(r, target, 1, 'two', {}, at(2));
  assert.equal(models.MonitoringIncident.rows.length, 1); assert.equal(models.MonitoringIncident.rows[0].occurrenceCount, 2);
  assert.equal(models.IncidentEvent.rows.length, 1);
});
test('recovery preserves history and a later outage gets a separate incident', async () => {
  const { engine, models, target } = engineFixture(); const r = { ...rule('network.unreachable'), failures: 1, recoverySamples: 1, cooldownSeconds: 0 };
  await engine.observe(r, target, 1, 'one', {}, at(1)); await engine.observe(r, target, 0, 'two', {}, at(2));
  assert.equal(models.MonitoringIncident.rows[0].status, 'RECOVERED'); assert.equal(models.MonitoringIncident.rows[0].downtimeMs, 60000);
  assert.equal(models.MonitoringIncident.rows[0].activeKey, undefined);
  await engine.observe(r, target, 1, 'three', {}, at(3)); assert.equal(models.MonitoringIncident.rows.length, 2);
  assert.equal(models.MonitoringIncident.rows[1].status, 'ACTIVE');
});
test('persisted pending effect is retried after write failure without duplicate incidents', async () => {
  const { engine, models, target } = engineFixture(); const r = { ...rule('network.unreachable'), failures: 1 };
  const update = models.IncidentEvent.updateOne; let fail = true;
  models.IncidentEvent.updateOne = async (...args) => { if (fail) { fail = false; throw new Error('DB unavailable'); } return update(...args); };
  await assert.rejects(() => engine.observe(r, target, 1, 'one', {}, at(1)));
  assert.ok(models.MonitoringState.rows[0].pending);
  await engine.observe(r, target, 1, 'one', {}, at(1));
  assert.equal(models.MonitoringIncident.rows.length, 1); assert.equal(models.MonitoringIncident.rows[0].occurrenceCount, 1);
  assert.equal(models.MonitoringState.rows[0].pending, undefined);
});
test('new collection schemas enforce unique state, active incident and per-user receipt indexes without TTL', () => {
  for (const name of ['MonitoringIncident', 'MonitoringState', 'IncidentReceipt', 'MonitoringInbox']) {
    const Model = require(`../models/appModels/${name}`);
    assert.ok(Model.schema.indexes().some(([, options]) => options.unique));
    assert.ok(Model.schema.indexes().every(([, options]) => options.expireAfterSeconds === undefined));
  }
});

const response = () => ({ code: 200, status(n) { this.code = n; return this; }, json(body) { this.body = body; return this; } });
function controllerFixture() {
  const models = { MonitoringInbox: { findOne: () => ({ lean: async () => null }), updateOne: async (filter, update) => { models.watermark = { filter, update }; } },
    MonitoringIncident: { find: () => ({ select: () => ({ lean: async () => [{ _id: '0123456789abcdef01234567' }] }) }), exists: async () => true,
      findOneAndUpdate: async () => null, findById: () => ({ lean: async () => ({ status: 'ACTIVE' }) }) },
    IncidentReceipt: { bulkWrite: async ops => { models.receiptOps = ops; } }, IncidentEvent: { create: async () => {} },
  };
  const controller = load('controllers/appControllers/incidentController.js', { mongoose: { model: name => models[name], Types: mongoose.Types }, crypto: require('crypto'), joi: require('joi'), '../../utils/incidentQuery': { parseQuery }, '../../utils/monitoringRules': { DEFAULT_RULES } });
  return { controller, models };
}
test('read receipt uses authenticated user only; User B receives an independent receipt', async () => {
  const { controller, models } = controllerFixture();
  for (const user of ['aaaaaaaaaaaaaaaaaaaaaaaa', 'bbbbbbbbbbbbbbbbbbbbbbbb']) {
    const res = response(); await controller.receipts({ admin: { _id: user }, body: { ids: ['0123456789abcdef01234567'], read: true } }, res);
    assert.equal(res.body.success, true); assert.equal(models.receiptOps[0].updateOne.filter.userId, user);
  }
  const res = response(); await controller.receipts({ admin: { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa' }, body: { ids: ['0123456789abcdef01234567'], read: true, userId: 'bbbbbbbbbbbbbbbbbbbbbbbb' } }, res);
  assert.equal(res.code, 400);
});
test('mark all writes a per-user monotonic watermark without changing incident status', async () => {
  const { controller, models } = controllerFixture(); const res = response();
  await controller.readAll({ admin: { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa' }, body: {} }, res);
  assert.equal(res.body.success, true); assert.equal(models.watermark.filter.userId, 'aaaaaaaaaaaaaaaaaaaaaaaa'); assert.ok(models.watermark.update.$max.readThrough);
});
test('read filters use the current user and respect mark-all generations including same-millisecond overrides', async () => {
  const { controller, models } = controllerFixture();
  const cutoff = new Date('2026-11-17T00:00:00Z');
  models.MonitoringInbox.findOne = () => ({ lean: async () => ({ readThrough: cutoff, readToken: 'current' }) });
  models.IncidentReceipt.collection = { name: 'receipts' };
  models.Admin = { collection: { name: 'admins' } };
  let pipeline;
  models.MonitoringIncident.aggregate = async stages => { pipeline = stages; return [{ rows: [], count: [] }]; };
  const res = response();
  await controller.list({ admin: { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa' }, query: { read: 'unread' } }, res);
  assert.equal(res.body.success, true);
  const lookup = pipeline.find(stage => stage.$lookup).$lookup;
  assert.equal(String(lookup.pipeline[0].$match.userId), 'aaaaaaaaaaaaaaaaaaaaaaaa');
  const expression = pipeline.find(stage => stage.$set?.read).$set.read;
  function evaluate(expr, row) {
    if (expr instanceof Date) return expr;
    if (typeof expr === 'string' && expr.startsWith('$')) {
      if (expr.startsWith('$_receipt.')) return row._receipt.map(item => item[expr.split('.')[1]]);
      return row[expr.slice(1)];
    }
    if (!expr || typeof expr !== 'object') return expr;
    if (expr.$cond) return evaluate(expr.$cond[evaluate(expr.$cond[0], row) ? 1 : 2], row);
    if (expr.$arrayElemAt) return evaluate(expr.$arrayElemAt[0], row)[expr.$arrayElemAt[1]];
    if (expr.$eq) return evaluate(expr.$eq[0], row) === evaluate(expr.$eq[1], row);
    if (expr.$lte) return evaluate(expr.$lte[0], row) <= evaluate(expr.$lte[1], row);
    throw new Error('Unsupported expression');
  }
  const old = { createdAt: new Date(+cutoff - 1), status: 'RECOVERED', _receipt: [] };
  assert.equal(evaluate(expression, old), true);
  assert.equal(evaluate(expression, { ...old, _receipt: [{ read: false, readToken: 'previous' }] }), true);
  assert.equal(evaluate(expression, { ...old, _receipt: [{ read: false, readToken: 'current' }] }), false);
  const fresh = { ...old, createdAt: new Date(+cutoff + 1) };
  assert.equal(evaluate(expression, fresh), false);
  assert.equal(evaluate(expression, { ...fresh, status: 'ACTIVE', _receipt: [{ read: true, readToken: 'current' }] }), true);
});
test('active incident cannot be closed or falsely marked recovered', async () => {
  const { controller } = controllerFixture(); const res = response();
  await controller.action({ admin: { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa' }, params: { id: '0123456789abcdef01234567' }, body: { action: 'close' } }, res);
  assert.equal(res.code, 409);
});
test('bulk limits and unexpected acknowledgement inputs are rejected', async () => {
  const { controller } = controllerFixture(); const res = response();
  await controller.bulkAcknowledge({ admin: { _id: 'aaaaaaaaaaaaaaaaaaaaaaaa' }, body: { ids: Array(101).fill('0123456789abcdef01234567') } }, res);
  assert.equal(res.code, 400);
});
test('monitoring routes enforce read/update permissions and reserve rule changes for administrators', () => {
  const registered = [];
  const router = {};
  for (const verb of ['get', 'post', 'patch', 'delete']) router[verb] = (route, ...handlers) => { registered.push({ verb, route, handlers }); return router; };
  router.route = route => Object.fromEntries(['get', 'post', 'patch', 'delete'].map(verb => [verb, (...handlers) => router[verb](route, ...handlers)]));
  const dependencies = {
    express: { Router: () => router }, '@/middlewares/permission': require('../middlewares/permission'),
    '@/handlers/errorHandlers': { catchErrors: fn => fn },
    '@/middlewares/uploadMiddleware': { singleStorageUpload: () => () => {}, setFilePathToBody: () => {} },
  };
  const controllers = new Proxy({}, { get: () => () => {} });
  load('routes/appRoutes/appApi.js', new Proxy(dependencies, { has: () => true, get: (target, name) => name in target ? target[name] : controllers }));
  for (const [route, role, expected] of [['/receipts', 'readOnly', true], ['/incidents/:id/actions', 'readOnly', false], ['/incidents/:id/actions', 'staff', true], ['/rules/:id', 'staff', false], ['/rules/:id', 'admin', true]]) {
    const middleware = registered.find(r => r.route === `/monitoring${route}`).handlers[0]; let allowed = false; const res = response();
    middleware({ admin: { role } }, res, () => { allowed = true; });
    assert.equal(allowed, expected, `${route} ${role}`); if (!expected) assert.equal(res.code, 403);
  }
});

function schedulerFixture({ denied = false, collectorError = false } = {}) {
  const calls = { active: 0, maxActive: 0, probes: 0, claims: 0, observations: [], legacy: [] };
  const devices = Array.from({ length: 13 }, (_, n) => ({ _id: String(n).padStart(24, '0'), ip4: `192.0.2.${n + 1}`, type: 'device' }));
  const rules = [rule('network.unreachable'), rule('network.collector')];
  const fallback = { createIndexes: async () => {} };
  const models = {
    MonitoringLease: { async findOneAndUpdate(_, update) { calls.claims++; if (denied) throw Object.assign(new Error('Lease already held'), { code: 11000 }); return update.$set; }, updateOne: async () => ({ matchedCount: 1 }), deleteOne: async () => {} },
    MonitoringRule: { ...fallback, bulkWrite: async () => {}, find: () => ({ lean: async () => rules }) },
    Device: { find: filter => ({ sort() { return this; }, limit(limit) { this.limitValue = limit; return this; }, async lean() { return devices.filter(d => !filter._id || d._id > filter._id.$gt).slice(0, this.limitValue); } }) },
    ServerProcess: { aggregate: async () => [] }, UpsHistory: { aggregate: async () => [] }, Alert: { create: async value => calls.legacy.push(value) },
  };
  const scheduler = load('services/monitoringScheduler.js', {
    mongoose: { connection: { readyState: 1 }, model: name => models[name] || fallback }, crypto: require('crypto'), net: require('net'),
    ping: { promise: { probe: async (_, options) => {
      assert.equal(options.min_reply, 3);
      calls.probes++; calls.active++; calls.maxActive = Math.max(calls.maxActive, calls.active);
      await new Promise(resolve => setTimeout(resolve, 2)); calls.active--;
      if (collectorError) throw new Error('spawn failed');
      return { alive: false, packetLoss: '100', time: 'unknown', output: 'Request timed out' };
    } } },
    '../utils/monitoringRules': { DEFAULT_RULES: rules, serverMetrics, numeric: value => typeof value === 'number' && Number.isFinite(value) },
    './monitoringEngine': { repairPending: async () => {}, observe: async (...args) => calls.observations.push(args) },
  });
  return { scheduler, calls };
}
test('scheduler bounds concurrency, processes all batches and prevents local overlapping runs', async () => {
  const { scheduler, calls } = schedulerFixture();
  const first = scheduler.run(); await scheduler.run(); await first;
  assert.equal(calls.claims, 1); assert.equal(calls.probes, 13); assert.equal(calls.maxActive, 10);
  assert.equal(calls.legacy.length, 13); assert.equal(calls.observations.filter(args => args[0].metric === 'unreachable').length, 13);
  assert.ok(calls.observations.every(args => String(args[3]).startsWith('ping:')));
});
test('another worker holding the lease prevents probes and duplicate jobs', async () => {
  const { scheduler, calls } = schedulerFixture({ denied: true }); await scheduler.run(); assert.equal(calls.probes, 0);
});
test('collector exceptions raise collector failure observations, never device-unreachable observations', async () => {
  const { scheduler, calls } = schedulerFixture({ collectorError: true }); await scheduler.run();
  assert.equal(calls.legacy.length, 0); assert.equal(calls.observations.length, 13);
  assert.ok(calls.observations.every(args => args[0].metric === 'collectorFailed' && args[2] === 1));
});
