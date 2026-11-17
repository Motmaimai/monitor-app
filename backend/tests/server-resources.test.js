const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function load(file, model) {
  const context = vm.createContext({ module: { exports: {} }, exports: {}, Date, require: name => {
    if (name === 'mongoose') return { model: () => model };
    if (name === 'joi' || name === 'net') return require(name);
    throw new Error(name);
  } });
  context.exports = context.module.exports;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../controllers/appControllers/serverProcessController', file), 'utf8'), context);
  return context.module.exports;
}
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
test('history validates exact IP, bounded pagination and time range before accessing the database', async () => {
  const controller = load('telemetry.js', {});
  for (const query of [{ ip4: '100.100.154' }, { ip4: '100.100.154.2', items: 1000 }, { ip4: '100.100.154.2', page: -1 }, { ip4: '100.100.154.2', from: 10 }, { ip4: '100.100.154.2', from: 20, to: 10 }, { ip4: '100.100.154.2', from: 0, to: 400 * 86400000 }]) {
    const res = response(); await controller.history({ query }, res); assert.equal(res.code, 400);
  }
});
test('history filters one server and range, paginates raw rows and excludes heavy top-process payloads', async () => {
  const captured = {};
  const query = { select(fields) { captured.fields = fields; return this; }, sort(order) { captured.sort = order; return this; }, skip(value) { captured.skip = value; return this; }, limit(value) { captured.limit = value; return this; }, lean: async () => [{ _id: 'one', ip4: '100.100.154.2' }] };
  const controller = load('telemetry.js', { find(filter) { captured.filter = filter; return query; }, countDocuments: async () => 123 });
  const res = response();
  await controller.history({ query: { ip4: '100.100.154.2', page: 3, items: 20, from: 1000, to: 2000 } }, res);
  assert.equal(res.body.success, true); assert.equal(captured.filter.ip4, '100.100.154.2');
  assert.equal(+captured.filter.created.$gte, 1000); assert.equal(+captured.filter.created.$lte, 2000);
  assert.equal(captured.skip, 40); assert.equal(captured.limit, 20); assert.equal(res.body.pagination.count, 123);
  assert.ok(!captured.fields.includes('topProcesses')); assert.ok(captured.fields.includes('disk'));
});
test('no latest snapshot is a valid empty state, rather than a server connection error', async () => {
  const query = { sort() { return this; }, select() { return this; }, lean: async () => null };
  const controller = load('telemetry.js', { findOne: () => query }); const res = response();
  await controller.latest({ params: { ip4: '100.100.154.2' } }, res);
  assert.equal(res.code, 200); assert.equal(res.body.success, true); assert.equal(res.body.result.snapshot, null);
});
test('trend query covers the selected seven-day window independently from table page and returns chronological buckets', async () => {
  let pipeline;
  const report = load('report.js', { aggregate: async value => { pipeline = value; return []; } });
  const res = response(); await report({ query: { ip4: '100.100.154.2', hours: 168, bucket: 'hour' } }, res);
  assert.equal(res.body.to - res.body.from, 168 * 3600000);
  assert.equal(pipeline[0].$match.ip4, '100.100.154.2');
  assert.ok(!pipeline.some(stage => stage.$skip)); assert.ok(pipeline.some(stage => stage.$sort?._id === 1));
  for (const query of [{ ip4: { $ne: '' } }, { ip4: '100.100.154.2', hours: 99999 }]) { const invalid = response(); await report({ query }, invalid); assert.equal(invalid.code, 400); }
});
