const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function load(file, deps) {
  const context = vm.createContext({ module: { exports: {} }, Date, Map, require: name => name in deps ? deps[name] : require(name) });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context); return context.module.exports;
}
function fixture(probe) {
  const writes = []; let calls = 0;
  const model = { updateMany: async (query, update) => { writes.push({ query, update }); return { matchedCount: 1 }; } };
  const service = load('services/serverReachability.js', { mongoose: { model: () => model }, ping: { promise: { probe: async (...args) => { calls++; return probe(...args); } } },
    'p-limit': require('../node_modules/p-limit'), '../utils/pingMeta': require('../utils/pingMeta'),
  }); return { service, writes, calls: () => calls };
}
test('a new server without saved ping is probed and its online result is persisted for list and detail', async () => {
  const { service, writes } = fixture(async () => ({ alive: true, time: 1 }));
  const result = await service.check({ _id: 'server', ip4: '192.0.2.1' });
  assert.equal(result.alive, true); assert.ok(result.checkedAt); assert.ok(result.lastAliveAt);
  assert.equal(writes[0].update.$set.ping.alive, true); assert.equal(writes[0].query.ip4, '192.0.2.1');
});
test('simultaneous list/detail reads deduplicate probes and cached results share their original timestamp', async () => {
  const { service, calls } = fixture(async () => ({ alive: true, time: 1 }));
  const server = { _id: 's', ip4: '192.0.2.1' };
  const [first, second] = await Promise.all([service.check(server), service.check(server, true)]);
  assert.equal(calls(), 1); assert.equal(first, second);
  assert.equal(await service.check({ ...server, ping: first }), first); assert.equal(calls(), 1);
});
test('a failed collector is unknown and preserves last alive; confirmed unreachable is false', async () => {
  const failure = fixture(async () => { throw new Error('spawn failed'); }); const lastAliveAt = new Date('2026-01-01');
  const result = await failure.service.check({ _id: 's', ip4: '192.0.2.1', ping: { lastAliveAt } });
  assert.equal(result.alive, null); assert.equal(+result.lastAliveAt, +lastAliveAt); assert.equal(result.collectorError, true);
  const offline = fixture(async () => ({ alive: false, time: 'unknown' }));
  assert.equal((await offline.service.check({ _id: 's', ip4: '192.0.2.1' })).alive, false);
});
test('server list waits for saved reachability, enriches only returned rows and bounds page size', async () => {
  let checked = 0, received;
  const list = load('controllers/appControllers/serverController/list.js', {
    mongoose: { model: () => ({}) },
    '../../middlewaresControllers/createCRUDController/paginatedList': async (_, req, res) => { received = req.query; return res.status(200).json({ success: true, result: [{ _id: 's', ip4: '192.0.2.1' }, { _id: 'duplicate-ip', ip4: '192.0.2.1' }], pagination: { count: 1000 } }); },
    '../../../services/serverReachability': { check: async () => { checked++; return { alive: true, checkedAt: new Date() }; } },
  });
  const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  await list({ query: { items: 100000, page: 1 } }, res);
  assert.equal(received.items, 100); assert.equal(checked, 1); assert.equal(res.body.result[0].ping.alive, true); assert.equal(res.body.pagination.count, 1000);
  assert.equal(res.body.result[0].ping, res.body.result[1].ping);
});
test('server snapshot schema accepts disk arrays and collector diagnostics without backfilling old records', async () => {
  const Model = require('../models/appModels/ServerProcess');
  const doc = new Model({ disk: [{ _mounted: 'C:', _blocks: 100, _used: 30 }], collectorStatus: { disk: { status: 'ok', source: 'windows-driveinfo' } } });
  await doc.validate(); const stored = doc.toObject();
  assert.equal(stored.disk[0]._used, 30); assert.equal(stored.collectorStatus.disk.source, 'windows-driveinfo');
});
