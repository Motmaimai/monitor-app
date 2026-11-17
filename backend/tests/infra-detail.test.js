const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const queries = require('../utils/databaseQuery');
const historyQueries = require('../utils/infraHistory');
const ID = '0123456789abcdef01234567';
const response = () => ({ statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });
function load(file, dependencies) {
  const context = vm.createContext({ module: { exports: {} }, require: (name) => { if (name in dependencies) return dependencies[name]; throw new Error(name); }, Buffer, Date, console });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
  return context.module.exports;
}

test('UPS live endpoint returns the newly read measurements and closes its session', async () => {
  let closed = 0, update, options, projection;
  const values = [1000, 310, 378900, 1, 229, 50, 1, 225, 50, 36, 16, 1, 1, Buffer.from('2026-11-17'), Buffer.from('Smart-UPS')];
  const controller = load('controllers/appControllers/upsController/snmp/getInfo.js', {
    mongoose: { model: () => ({ findOne: async () => ({ _id: ID, ip4: '192.0.2.1', read_community: 'private-test', battery: { capacity: 1 } }),
      findOneAndUpdate: (_, value, opts) => { update = value; options = opts; return { select(fields) { projection = fields; return this; }, lean: async () => value.$set }; } }) },
    'net-snmp': { isVarbindError: () => false, createSession: () => ({ get: (_, callback) => callback(null, values.map((value) => ({ value }))), close: () => closed++ }) },
  });
  const res = response(); await controller({ params: { id: ID } }, res);
  assert.equal(res.body.success, true);
  assert.equal(res.body.result.battery.capacity, 1000);
  assert.equal(res.body.result.type, 'Smart-UPS');
  assert.equal(res.body.result.diagnostics.test_date, '2026-11-17');
  assert.equal(options.new, true);
  assert.equal(update.$set.output.load, 36);
  assert.ok(!projection.includes('read_community'));
  assert.equal(closed, 1);
});
test('UPS SNMP failure is not reported as a successful cached reading', async () => {
  let closed = 0;
  const controller = load('controllers/appControllers/upsController/snmp/getInfo.js', {
    mongoose: { model: () => ({ findOne: async () => ({ _id: ID, ip4: '192.0.2.1' }) }) },
    'net-snmp': { createSession: () => ({ get: (_, callback) => callback(new Error('timeout')), close: () => closed++ }) },
  });
  const res = response(); await controller({ params: { id: ID } }, res);
  assert.equal(res.statusCode, 503); assert.equal(res.body.success, false); assert.equal(res.body.result, null); assert.equal(closed, 1);
});
test('switch SNMP failure closes the session and returns an error', async () => {
  let closed = 0;
  const controller = load('controllers/appControllers/switchController/snmp/tableView.js', {
    mongoose: { model: () => ({ findOne: async () => ({ ip4: '192.0.2.1' }) }) },
    'net-snmp': { createSession: () => ({ table: (_, callback) => callback(new Error('timeout')), close: () => closed++ }) },
  });
  const res = response(); await controller({ params: { id: ID, oid: '1.3.6.1.2.1.2.2' } }, res);
  assert.equal(res.statusCode, 503); assert.equal(res.body.success, false); assert.equal(closed, 1);
});
test('NVR channel response supports a single channel with optional fields absent', async () => {
  const controller = load('controllers/appControllers/nvrController/channel.js', {
    mongoose: { model: () => ({ findOne: async () => ({ ip4: '192.0.2.1' }) }) }, axios: {},
    '@mhoc/axios-digest-auth': { default: class { async request({ url }) { return { data: url.endsWith('/status')
      ? { InputProxyChannelStatusList: { InputProxyChannelStatus: { id: { _text: '1' }, online: { _text: 'true' } } } }
      : { InputProxyChannelList: { InputProxyChannel: { id: { _text: '1' }, name: { _text: 'CAM1' } } } } }; } } },
    'xml-js': { xml2js: (value) => value }, '@/utils/helpers': { switchTrueFalse: (value) => value === 'true' },
  });
  const res = response(); await controller({ params: { ip4: '192.0.2.1' } }, res);
  assert.equal(res.body.success, true); assert.equal(res.body.result.length, 1); assert.equal(res.body.result[0].status.online, true);
});
test('NVR metadata can return essential info while optional storage request fails', async () => {
  const controller = load('controllers/appControllers/nvrController/deviceInfo.js', {
    mongoose: { model: () => ({ findOne: async () => ({ ip4: '192.0.2.1' }) }) },
    '@mhoc/axios-digest-auth': { default: class { async request({ url }) {
      if (url.endsWith('/Storage')) throw new Error('not supported');
      return { data: url.endsWith('/deviceInfo') ? { DeviceInfo: { model: { _text: 'TEST-NVR' } } } : { InputProxyChannelList: {} } };
    } } }, 'xml-js': { xml2js: (value) => value },
  });
  const res = response(); await controller({ params: { ip4: '192.0.2.1' } }, res);
  assert.equal(res.body.success, true); assert.equal(res.body.result.model, 'TEST-NVR');
  assert.equal(res.body.result.storageNumber, null); assert.equal(res.body.result.channelNumber, 0);
});
test('NVR channel history is scoped, paginated and has a compatible unpaged mode', async () => {
  let filter, skip, limit;
  const chain = { select() { return this; }, sort() { return this; }, skip(value) { skip = value; return this; }, limit(value) { limit = value; return this; }, lean: async () => [] };
  const controller = load('controllers/appControllers/nvrController/logSearch.js', {
    mongoose: { model: (name) => name === 'Nvr' ? { findOne: async () => ({ _id: ID }) } : { find(value) { filter = value; return chain; }, countDocuments: async () => 45 } },
    '@/utils/databaseQuery': queries,
  });
  const res = response(); await controller({ params: { ip4: '192.0.2.1' }, body: {}, query: { page: '2', items: '20', channelId: '1', channelIp: '192.0.2.101' } }, res);
  assert.equal(filter.nvrId, ID); assert.equal(filter.channelId, '1'); assert.equal(filter.channelIp, '192.0.2.101');
  assert.equal(skip, 20); assert.equal(limit, 20); assert.equal(res.body.pagination.count, 45);
  const legacy = response(); await controller({ params: { ip4: '192.0.2.1' }, body: {}, query: {} }, legacy);
  assert.equal(legacy.body.success, true); assert.equal(legacy.body.pagination, undefined);
});
test('UPS trends are scoped and bounded to 1000 samples without populating device credentials', async () => {
  let filter, limit, options, projection;
  const controller = load('controllers/appControllers/upsHistoryController/trend.js', {
    mongoose: { model: () => ({ find(value) { filter = value; return { select(value) { projection = value; return this; }, setOptions(value) { options = value; return this; }, sort() { return this; }, limit(value) { limit = value; return this; }, lean: async () => [{ created: 2 }, { created: 1 }] }; } }) },
    '@/utils/databaseQuery': queries, '@/utils/infraHistory': historyQueries,
  });
  const res = response(); await controller({ query: { ups: ID, hours: '168' } }, res);
  assert.equal(String(filter.ups), ID); assert.equal(filter.removed, false); assert.ok(filter.created.$gte instanceof Date);
  assert.equal(limit, 1000); assert.equal(options.autopopulate, false); assert.ok(!projection.includes('read_community'));
  assert.equal(res.body.result[0].created, 1);
  const invalid = response(); await controller({ query: { ups: ID, hours: '999999' } }, invalid); assert.equal(invalid.statusCode, 400);
});
test('history validation rejects malformed scopes and excessive page sizes', () => {
  assert.throws(() => historyQueries.scope({ ups: { $ne: null } }));
  assert.throws(() => queries.options({ items: 100000 }, ['created']));
});
