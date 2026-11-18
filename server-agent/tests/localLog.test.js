const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
function load(file, dependencies, globals = {}) {
    const context = vm.createContext({ module: { exports: {} }, exports: {}, Date, console, process: { env: {}, cwd: () => process.cwd() }, ...globals,
        require: name => name in dependencies ? dependencies[name] : require(name) });
    context.exports = context.module.exports;
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), context); return context.module.exports;
}
function temp(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monitor-local-log-'));
    t.after(() => { const target = path.resolve(dir); assert.ok(target.startsWith(path.resolve(os.tmpdir()) + path.sep) && path.basename(target).startsWith('monitor-local-log-')); fs.rmSync(target, { recursive: true, force: true }); });
    return dir;
}
function local(t) {
    const dir = temp(t);
    const log = load('jobs/localLog.js', { systeminformation: {}, '../logger': {}, '../collectors/cpuSampler': { read: () => ({ currentLoad: 12.3 }) } });
    log.init(dir); return { dir, log };
}
test('JSON logging still records real values without duplicate minute rows or CSV output', t => {
    const { dir, log } = local(t); log.checkList(); log.checkList();
    const files = fs.readdirSync(dir); assert.equal(files.length, 1); assert.ok(files[0].endsWith('.json'));
    const rows = JSON.parse(fs.readFileSync(path.join(dir, files[0]), 'utf8')); assert.equal(rows.length, 1); assert.equal(rows[0].cpu, '12.3');
});
test('corrupt JSON is preserved rather than silently overwritten', t => {
    const { dir, log } = local(t); log.checkList();
    const file = path.join(dir, fs.readdirSync(dir)[0]); fs.writeFileSync(file, '{broken');
    assert.throws(() => log.checkList()); assert.equal(fs.readFileSync(file, 'utf8'), '{broken');
});
test('legacy CSV configuration is ignored on load/save without deleting old files or tracking settings', t => {
    const dir = temp(t), file = path.join(dir, 'config.json'), csv = path.join(dir, 'old.csv');
    fs.writeFileSync(csv, 'existing data');
    fs.writeFileSync(file, JSON.stringify({ localExportTime: 'invalid', localExportCron: 'bad', localExportDir: 'relative', trackingDir: dir }));
    const config = load('config.js', {}); const cfg = config.load(file, dir);
    assert.equal(cfg.trackingDir, dir);
    for (const key of ['localExportTime', 'localExportCron', 'localExportDir']) assert.equal(key in cfg, false);
    config.save(cfg); assert.ok(!fs.readFileSync(file, 'utf8').includes('localExport')); assert.equal(fs.readFileSync(csv, 'utf8'), 'existing data');
});
test('agent keeps monitoring and JSON schedules but never registers the removed CSV job', () => {
    const schedules = [], timers = [], cleared = [];
    const cfg = { localLog: true, processCron: '0 * * * *', serverInfoCron: '15 6 * * *', localLogCron: '0,30 * * * *', localFileSizeCron: '45 7 * * *', localExportCron: '0 17 * * *' };
    const agent = load('agent.js', {
        'node-cron': { validate: () => true, schedule: expr => { schedules.push(expr); return { stop() {} }; } },
        './config': { get: () => cfg }, './store': {}, './logger': { info() {}, dir() {} }, './outbox': { size: () => 0 },
        './collectors/cpuSampler': { start() {}, read() {}, stop() {} }, './collectors/process': {}, './collectors/serverInfo': {},
        './jobs/trackingTables': { start() {}, stop() {}, status: () => ({}) }, './jobs/localLog': { dir: () => '' },
    }, { setTimeout: fn => { const timer = { fn, unref() {} }; timers.push(timer); return timer; }, clearTimeout: timer => cleared.push(timer) });
    agent.start(); assert.ok(!schedules.includes('0 17 * * *')); assert.equal(agent.run.localExport, undefined);
    assert.equal(schedules.length, 5); assert.equal(timers.length, 1); agent.stop(); assert.equal(cleared.length, 1);
});
