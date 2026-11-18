const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
function load(file, dependencies, platform = 'win32') {
    const context = vm.createContext({ module: { exports: {} }, exports: {}, Date, process: { platform }, require: name => {
        if (name in dependencies) return dependencies[name];
        if (['path', 'events'].includes(name)) return require(name);
        throw new Error(name);
    } }); context.exports = context.module.exports;
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', file), 'utf8'), context); return context.module.exports;
}
function diskFixture({ nativeError = false, cimError = false, siRows = [], legacyRows = [] } = {}) {
    const calls = [];
    const collector = load('collectors/disks.js', {
        child_process: { execFile: (exe, args, options, callback) => {
            calls.push({ exe, args, options });
            if (args.at(-1).includes('DriveInfo')) callback(nativeError ? new Error('DriveInfo failed') : null, JSON.stringify([{ Name: 'C:\\', TotalSize: 1000, TotalFreeSpace: 400, AvailableFreeSpace: 350 }]));
            else callback(cimError ? new Error('CIM access denied') : null, JSON.stringify({ DeviceID: 'D:', Size: 2000, FreeSpace: 500 }));
        } }, systeminformation: { fsSize: async () => siRows }, 'node-disk-info': { getDiskInfo: async () => legacyRows }, '../logger': { warn() {}, error() {} },
    }); return { collector, calls };
}
test('Windows DriveInfo produces legacy-compatible disk fields without WMIC or WMI access', async () => {
    const { collector, calls } = diskFixture(); const result = await collector.collect();
    assert.equal(result.diagnostic.source, 'windows-driveinfo'); assert.equal(calls.length, 1);
    assert.equal(result.disk[0]._mounted, 'C:'); assert.equal(result.disk[0]._blocks, 1000);
    assert.equal(result.disk[0]._used, 600); assert.equal(result.disk[0]._available, 350);
    assert.equal(result.disk[0]._capacity, '60%'); assert.equal(result.disk[0]._filesystem, 'Local Fixed Disk');
    assert.equal(calls[0].options.windowsHide, true); assert.ok(calls[0].options.timeout <= 15000);
});
test('CIM singleton output is accepted if DriveInfo is unavailable', async () => {
    const { collector } = diskFixture({ nativeError: true }); const result = await collector.collect();
    assert.equal(result.diagnostic.source, 'windows-cim'); assert.equal(result.disk[0]._mounted, 'D:'); assert.equal(result.disk[0]._used, 1500);
});
test('disk collection falls back to systeminformation and never invents zero-valued volumes', async () => {
    const { collector } = diskFixture({ nativeError: true, cimError: true, siRows: [{ mount: 'E:', size: 100, used: 20, available: 80 }, { mount: 'Z:', size: 0, used: 0, available: 0 }] });
    const result = await collector.collect(); assert.equal(result.diagnostic.source, 'systeminformation'); assert.equal(result.disk.length, 1);
    assert.equal(result.disk[0]._mounted, 'E:');
});
test('total collection failure has explicit diagnostics rather than a silent disk:null', async () => {
    const { collector } = diskFixture({ nativeError: true, cimError: true }); const result = await collector.collect();
    assert.equal(result.disk, null); assert.equal(result.diagnostic.status, 'error'); assert.ok(result.diagnostic.error.includes('CIM access denied'));
});
test('process payload preserves disk measurements and collector metadata for backend storage', async () => {
    const actual = { disk: [{ _mounted: 'C:', _blocks: 100, _used: 25, _available: 75, _capacity: '25%', _filesystem: 'Local Fixed Disk' }], diagnostic: { status: 'ok', source: 'windows-driveinfo' } };
    const collector = load('collectors/process.js', {
        os: { uptime: () => 100 }, systeminformation: { mem: async () => ({ used: 20, total: 100 }), networkStats: async () => [] },
        './disks': { collect: async () => actual }, './identity': { get: async () => ({ ip4: '192.0.2.1' }) },
        './cpuSampler': { read: () => ({ currentLoad: 10 }) }, './perf': {},
        '../config': { get: () => ({ services: [], perfCounters: false, topProcessCpuThreshold: 80, topProcessMemThreshold: 90 }) }, '../../package.json': { version: '2.0.2' },
    });
    const payload = JSON.parse(JSON.stringify(await collector.collect()));
    assert.equal(payload.disk[0]._used, 25); assert.equal(payload.collectorStatus.disk.source, 'windows-driveinfo'); assert.equal(payload.agentVersion, '2.0.2');
});
test('a successfully uploaded partial snapshot surfaces a disk warning in agent job status', async () => {
    const body = { ip4: '192.0.2.1', cpu: { currentLoad: 10 }, memory: { usage: 50, total: 100 }, collectorStatus: { disk: { status: 'error', error: 'No collector available' } } };
    const agent = load('agent.js', {
        'node-cron': {}, './config': { get: () => ({}) }, './store': {}, './logger': { info() {}, error() {}, warn() {}, dir: () => '' },
        './outbox': { send: async () => true, size: () => 0 }, './collectors/cpuSampler': {},
        './collectors/process': { collect: async () => body }, './collectors/serverInfo': {},
        './jobs/trackingTables': { status: () => ({}) }, './jobs/localLog': { dir: () => '' },
    });
    await agent.run.process();
    assert.ok(agent.status().jobs.process.lastWarning.includes('No collector available'));
    assert.ok(agent.status().jobs.process.lastOk);
    body.collectorStatus.disk = { status: 'ok' }; await agent.run.process();
    assert.equal(agent.status().jobs.process.lastWarning, null);
});
