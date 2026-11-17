const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { parse } = require('csv-parse');

const csv = '#TYPE System.Data.DataRow\n"TableName","rows","TotalSpaceGB","UnusedSpaceMB","TotalSpaceKB","UsedSpaceKB"\n"T1","100","1","1","1024","512"\n"T2","200","1","1","2048","1024"\n';

function setup(t, post, content = csv) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monitor-tracking-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const name = 'tracking_tables_20261117.csv';
  fs.writeFileSync(path.join(dir, name), content);
  let stored = { files: {} };
  const calls = [];
  const logs = [];
  const api = {
    post: async (url, body) => { calls.push({ url, body }); return post(url, body, calls.length); },
    isNotFound: (error) => error.status === 404,
  };
  const fakeFs = Object.assign({}, fs, {
    watch: () => ({ close() {}, on() {} }),
    // Disable background scanning; each test explicitly invokes processFile.
    readdir: (_, callback) => callback(null, []),
  });
  const dependencies = {
    fs: fakeFs, path, 'csv-parse': { parse }, '../api': api,
    '../store': { read: () => stored, write: (_, value) => { stored = JSON.parse(JSON.stringify(value)); } },
    '../config': { get: () => ({ trackingDir: dir, csvBatchSize: 1, csvConcurrency: 2, archiveProcessedCsv: false }) },
    '../logger': { info: (message) => logs.push(message), warn: (message) => logs.push(message), error: (message) => logs.push(message) },
  };
  const context = vm.createContext({ require: (key) => dependencies[key], exports: {}, Date, console,
    setInterval: () => ({ unref() {} }), clearInterval() {}, setTimeout, clearTimeout });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/jobs/trackingTables.js'), 'utf8'), context);
  const job = context.exports;
  job.start();
  t.after(() => job.stop());
  return { dir, name, job, calls, logs, state: () => stored };
}

test('reads the original CSV column positions and only completes after both endpoints acknowledge', async (t) => {
  const env = setup(t, async () => ({ data: { success: true } }));
  await env.job.processFile(env.name);
  assert.equal(env.calls.length, 4);
  const row = env.calls[0].body.items[0];
  assert.equal(row.name, 'T1');
  assert.equal(row.numberRow, 100);
  assert.equal(row.totalSpace, 1024);
  assert.equal(row.usedSpace, 512);
  assert.equal(env.state().files[env.name].done, true);
  await env.job.processFile(env.name);
  assert.equal(env.calls.length, 4);
  assert.ok(fs.existsSync(path.join(env.dir, env.name)));
});
test('network failures retain the CSV and the last confirmed batch checkpoint', async (t) => {
  let fail = true;
  const env = setup(t, async (_, __, count) => {
    if (fail && count === 2) throw new Error('offline');
    return { data: { success: true } };
  });
  await env.job.processFile(env.name);
  assert.equal(env.state().files[env.name].history, 1);
  assert.ok(!env.state().files[env.name].done);
  assert.ok(fs.existsSync(path.join(env.dir, env.name)));
  const count = env.calls.length;
  await env.job.processFile(env.name);
  assert.equal(env.calls.length, count, 'honors retry backoff');
  fail = false;
  env.state().files[env.name].retryAfter = 0;
  await env.job.processFile(env.name);
  assert.equal(env.state().files[env.name].done, true);
  assert.equal(env.calls[2].body.items[0].name, 'T2', 'resumes after the confirmed row');
});
test('fallback single-row failures do not mark the file done or resend acknowledged rows', async (t) => {
  let fail = true;
  const env = setup(t, async (url, body) => {
    if (url.endsWith('create-many')) throw Object.assign(new Error('legacy backend'), { status: 404 });
    if (fail && body.name === 'T2') throw new Error('temporary network error');
    return { data: { success: true } };
  });
  await env.job.processFile(env.name);
  assert.ok(!env.state().files[env.name].done);
  fail = false;
  env.state().files[env.name].retryAfter = 0;
  await env.job.processFile(env.name);
  assert.equal(env.state().files[env.name].done, true);
  assert.equal(env.calls.filter((call) => call.url.endsWith('/create') && call.body.name === 'T1').length, 1);
});
test('HTTP success with success:false is not treated as a successful import', async (t) => {
  const env = setup(t, async () => ({ data: { success: false } }));
  await env.job.processFile(env.name);
  assert.ok(!env.state().files[env.name].done);
  assert.ok(env.job.status().lastResult.error);
});
test('empty or malformed CSV cannot report success or send snapshots', async (t) => {
  for (const content of ['#TYPE\nheader\n', csv.replace('"1024","512"', '"bad","512"')]) {
    const env = setup(t, async () => assert.fail('must not send'), content);
    await env.job.processFile(env.name);
    assert.equal(env.calls.length, 0);
    assert.ok(env.job.status().lastResult.error);
  }
});
test('manual processing rejects paths outside the tracking directory', async (t) => {
  const env = setup(t, async () => ({ data: { success: true } }));
  await assert.rejects(env.job.processFile('../tracking_tables_outside.csv'));
  // A rejected operation must not poison subsequent imports.
  await env.job.processFile(env.name);
  assert.equal(env.state().files[env.name].done, true);
});
