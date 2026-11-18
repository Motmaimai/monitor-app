const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const query = require('../utils/databaseQuery');
const ingest = require('../utils/databaseIngest');
const snapshotStages = require('../utils/databaseSnapshot');

function load(file, dependencies) {
  const context = vm.createContext({ require: (name) => {
    if (name === '@/utils/databaseSnapshot') return snapshotStages;
    if (name in dependencies) return dependencies[name];
    throw new Error(`Unexpected dependency: ${name}`);
  }, module: { exports: {} }, exports: {}, Date, console });
  context.exports = context.module.exports;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
  return context.module.exports;
}
const response = () => ({ statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });
const snapshot = { name: 'MWIPLOTHIS', fileCheck: 'tracking_tables_20240927.csv', dateCheck: 'Fri Sep 27 2024', numberRow: 551294581, totalSpace: 1334994368, usedSpace: 1334749560 };

test('pagination is bounded and sort fields are allowlisted', () => {
  assert.equal(query.options({}, ['created']).limit, 20);
  for (const params of [{ items: 101 }, { page: -1 }, { page: {} }, { sortBy: '$where' }, { order: 'x' }, { items: Infinity }]) {
    assert.throws(() => query.options(params, ['created']));
  }
});
test('search is literal and rejects query objects', () => {
  const input = 'table.*[x]';
  const regex = new RegExp(query.escapeRegex(input), 'i');
  assert.ok(regex.test(input));
  assert.ok(!regex.test('tableZZx'));
  assert.throws(() => query.text({ $ne: null }));
});
test('date filters accept legacy epoch ranges and reject invalid or reversed ranges', () => {
  assert.ok(query.range({ created: ['1700000000000', '1700001000000'] }).$gte instanceof Date);
  assert.throws(() => query.range({ start: 'invalid' }));
  assert.throws(() => query.range({ start: '2026-11-18', end: '2026-11-17' }));
});
test('snapshot validation preserves source KB values, strips unrelated fields and rejects invalid numbers', () => {
  const valid = ingest.validate({ ...snapshot, removed: true, credentials: 'ignored' }, true);
  assert.equal(valid.totalSpace, 1334994368);
  assert.equal(valid.removed, undefined);
  assert.equal(valid.credentials, undefined);
  for (const value of [null, '', 'invalid', -1, Infinity, {}]) assert.throws(() => ingest.validate({ ...snapshot, usedSpace: value }, true));
});
test('ingestion keys are stable for retries and distinguish different source snapshots', () => {
  assert.equal(ingest.key(snapshot), ingest.key({ ...snapshot }));
  assert.notEqual(ingest.key(snapshot), ingest.key({ ...snapshot, fileCheck: 'other.csv' }));
  assert.notEqual(ingest.key(snapshot), ingest.key({ ...snapshot, usedSpace: 10 }));
});
test('batch history retry only stores each new snapshot once', async () => {
  const rows = new Map();
  const Model = { bulkWrite: async (ops) => {
    let upsertedCount = 0;
    for (const { updateOne } of ops) {
      const key = updateOne.filter.ingestKey;
      if (!rows.has(key)) { rows.set(key, updateOne.update.$setOnInsert); upsertedCount++; }
    }
    return { upsertedCount, matchedCount: ops.length - upsertedCount };
  } };
  const createMany = load('controllers/appControllers/tableHistoryController/createMany.js', {
    mongoose: { model: () => Model }, '@/utils/databaseIngest': ingest,
  });
  const first = response(), retry = response();
  await createMany({ body: { items: [snapshot, snapshot] } }, first);
  await createMany({ body: { items: [snapshot] } }, retry);
  assert.equal(rows.size, 1);
  assert.equal(first.body.result.inserted, 1);
  assert.equal(retry.body.result.inserted, 0);
});
test('invalid batches fail before any write', async () => {
  let writes = 0;
  const createMany = load('controllers/appControllers/tableHistoryController/createMany.js', {
    mongoose: { model: () => ({ bulkWrite: () => { writes++; } }) }, '@/utils/databaseIngest': ingest,
  });
  const res = response();
  await createMany({ body: { items: [snapshot, { ...snapshot, name: '' }] } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(writes, 0);
});
test('current snapshot upserts deduplicate table names and update the received timestamp', async () => {
  let operations;
  const chain = { select() { return this; }, sort() { return this; }, lean: async () => [{ _id: 'existing', tableName: 'MWIPLOTHIS' }] };
  const upsert = load('controllers/appControllers/databaseInfoController/upsertMany.js', {
    mongoose: { model: () => ({ find: () => chain, bulkWrite: async (ops) => { operations = ops; return { upsertedCount: 1, modifiedCount: 1 }; } }) },
    '@/utils/databaseIngest': ingest,
  });
  const input = { tableName: 'MWIPLOTHIS', numberRow: 100, totalSpace: 1024, usedSpace: 512 };
  const res = response();
  await upsert({ body: { items: [input, { ...input, usedSpace: 600 }, { ...input, tableName: 'T2' }] } }, res);
  assert.equal(operations.length, 2);
  assert.equal(operations[0].updateOne.filter._id, 'existing');
  assert.equal(operations[0].updateOne.update.$set.usedSpace, 600);
  assert.ok(operations[0].updateOne.update.$set.updated instanceof Date);
  assert.equal(operations[1].updateOne.upsert, true);
  assert.equal(res.body.result.inserted, 1);
});
test('new idempotency index is sparse so legacy history without keys stays valid', () => {
  const Model = require('../models/appModels/TableHistory');
  const index = Model.schema.indexes().find(([fields]) => fields.ingestKey === 1);
  assert.equal(index[1].unique, true);
  assert.equal(index[1].sparse, true);
  const legacy = new Model(snapshot);
  assert.equal(legacy.ingestKey, undefined);
  assert.equal(legacy.validateSync(), undefined);
});
test('catalog list keeps the existing response shape and uses server pagination', async () => {
  let pipeline;
  const management = load('controllers/appControllers/databaseInfoController/management.js', {
    mongoose: { model: () => ({ collection: { name: 'tablehistories' }, aggregate(value) { pipeline = value; return { allowDiskUse: async () => [{ items: [{ tableName: 'MWIPLOTHIS' }], count: [{ value: 43 }] }] }; } }) }, '@/utils/databaseQuery': query,
  });
  const res = response();
  await management.list({ query: { q: 'MWIP.*', page: '2', items: '20', status: 'stale' } }, res);
  assert.equal(res.body.success, true);
  assert.equal(res.body.pagination.count, 43);
  assert.equal(res.body.pagination.page, 2);
  const filter = pipeline[0].$match;
  const items = pipeline.at(-1).$facet.items;
  assert.equal(items[1].$skip, 20); assert.equal(items[2].$limit, 20);
  assert.equal(filter.removed, false);
  assert.equal(filter.tableName.$regex, 'MWIP\\.\\*');
  assert.ok(pipeline.at(-2).$match.$or, 'filter by effective sync time after resolving history');
  assert.ok(!JSON.stringify(items.at(-1)).includes('credentials'));
});
test('effective sync time and metrics use newer history without changing stored records', () => {
  function evaluate(expression, row) {
    if (typeof expression === 'string' && expression.startsWith('$')) return expression.slice(1).split('.').reduce((value, key) => value?.[key], row);
    if (expression == null || typeof expression !== 'object' || expression instanceof Date) return expression;
    const [operator, args] = Object.entries(expression)[0];
    const values = args.map((value) => evaluate(value, row));
    if (operator === '$ifNull') return values[0] ?? values[1];
    if (operator === '$gt') return values[0] > values[1];
    if (operator === '$cond') return values[0] ? values[1] : values[2];
    if (operator === '$max') return values.filter((value) => value != null).sort((a, b) => b - a)[0];
    throw new Error(operator);
  }
  const stages = snapshotStages('tablehistories');
  assert.equal(stages[0].$lookup.pipeline[0].$match.removed, false);
  assert.equal(stages[0].$lookup.pipeline[2].$limit, 1);
  const old = new Date('2026-09-18T00:00:00Z'), fresh = new Date('2026-11-17T00:35:18Z');
  for (const [updated, history, expected, expectedRows] of [
    [old, { created: fresh, numberRow: 200 }, fresh, 200],
    [fresh, { created: old, numberRow: 200 }, fresh, 100],
    [fresh, undefined, fresh, 100],
    [undefined, { created: fresh, numberRow: 200 }, fresh, 200],
  ]) {
    const row = { updated, numberRow: 100, _latestHistory: history };
    const resolved = Object.fromEntries(Object.entries(stages[2].$set).map(([field, expr]) => [field, evaluate(expr, row)]));
    assert.equal(resolved.updated, expected);
    assert.equal(resolved.numberRow, expectedRows);
    assert.equal(row.updated, updated, 'does not rewrite historical timestamps');
  }
});
test('overview uses the same effective sync pipeline as catalog and detail', async () => {
  let pipeline;
  const management = load('controllers/appControllers/databaseInfoController/management.js', {
    mongoose: { model: () => ({ collection: { name: 'tablehistories' }, aggregate: async (value) => { pipeline = value; return []; } }) }, '@/utils/databaseQuery': query,
  });
  const res = response();
  await management.overview({}, res);
  assert.deepEqual(JSON.parse(JSON.stringify(pipeline.slice(1, 5))), JSON.parse(JSON.stringify(snapshotStages('tablehistories'))));
  assert.equal(res.body.result.total, 0);
});
test('history list scopes records to the selected table and supports date filters', async () => {
  let filter;
  const chain = { select() { return this; }, sort() { return this; }, skip() { return this; }, limit() { return this; }, lean: async () => [] };
  const list = load('controllers/appControllers/tableHistoryController/list.js', {
    mongoose: { model: () => ({ find(value) { filter = value; return chain; }, countDocuments: async () => 0 }) }, '@/utils/databaseQuery': query,
  });
  const res = response();
  await list({ query: { name: 'MWIPLOTHIS', start: '2024-09-27', end: '2024-09-28' } }, res);
  assert.equal(filter.name, 'MWIPLOTHIS');
  assert.equal(filter.removed, false);
  assert.ok(filter.created.$gte instanceof Date);
  assert.deepEqual(Array.from(res.body.result), []);
});
test('source history aggregates provenance with pagination without claiming archived files exist', async () => {
  let pipeline;
  const management = load('controllers/appControllers/databaseInfoController/management.js', {
    mongoose: { model: () => ({ aggregate(value) { pipeline = value; return { allowDiskUse: async () => [{ items: [], count: [] }] }; } }) }, '@/utils/databaseQuery': query,
  });
  const res = response();
  await management.sources({ query: { name: 'MWIPLOTHIS', items: '10', page: '2' } }, res);
  assert.equal(pipeline[0].$match.name, 'MWIPLOTHIS');
  assert.equal(pipeline.at(-1).$facet.items[0].$skip, 10);
  assert.equal(res.body.pagination.count, 0);
  assert.ok(!JSON.stringify(pipeline).includes('download'));
});
test('existing roles enforce read permission', () => {
  const { hasPermission } = require('../middlewares/permission');
  for (const role of ['admin', 'staffAdmin', 'staff', 'createOnly', 'readOnly']) {
    let allowed = false;
    hasPermission('read')({ admin: { role } }, response(), () => { allowed = true; });
    assert.equal(allowed, true);
  }
  const res = response();
  hasPermission('delete')({ admin: { role: 'readOnly' } }, res, () => assert.fail('readOnly cannot delete'));
  assert.equal(res.statusCode, 403);
});
test('agent shared-key middleware rejects missing and incorrect keys when enabled', () => {
  const old = process.env.DATABASE_AGENT_KEY;
  process.env.DATABASE_AGENT_KEY = 'test-agent-key';
  try {
    const guard = require('../middlewares/databaseAgent');
    for (const headers of [{}, { 'x-database-agent-key': 'wrong' }]) {
      const res = response(); guard({ headers }, res, () => assert.fail('must reject'));
      assert.equal(res.statusCode, 401);
    }
    let allowed = false;
    guard({ headers: { 'x-database-agent-key': 'test-agent-key' } }, response(), () => { allowed = true; });
    assert.equal(allowed, true);
  } finally {
    if (old === undefined) delete process.env.DATABASE_AGENT_KEY; else process.env.DATABASE_AGENT_KEY = old;
  }
});
