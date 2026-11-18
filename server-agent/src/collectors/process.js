const os = require('os');
const si = require('systeminformation');
const disks = require('./disks');
const identity = require('./identity');
const cpuSampler = require('./cpuSampler');
const perf = require('./perf');
const config = require('../config');
const pkg = require('../../package.json');

function round(v, d) {
    if (typeof v !== 'number' || isNaN(v)) return null;
    const p = Math.pow(10, d || 2);
    return Math.round(v * p) / p;
}

async function network(ifaceName) {
    const stats = await si.networkStats(ifaceName || undefined).catch(() => []);
    const s = stats && stats[0];
    if (!s) return null;
    return {
        iface: s.iface,
        rxSec: round(s.rx_sec, 0),
        txSec: round(s.tx_sec, 0),
        rxBytes: s.rx_bytes,
        txBytes: s.tx_bytes,
        rxErrors: s.rx_errors,
        txErrors: s.tx_errors,
        rxDropped: s.rx_dropped,
        txDropped: s.tx_dropped,
    };
}

async function services(names) {
    if (!names.length) return undefined;
    const list = await si.services(names.join(',')).catch(() => []);
    return names.map((name) => {
        const s = list.find((x) => String(x.name).toLowerCase() === name.toLowerCase());
        return s
            ? { name: s.name, running: !!s.running, startmode: s.startmode || null, cpu: round(s.cpu, 1), mem: round(s.mem, 1) }
            : { name, running: false, startmode: null, missing: true };
    });
}

async function topProcesses(count) {
    const data = await si.processes().catch(() => null);
    if (!data || !data.list) return undefined;
    const pick = (p) => ({ pid: p.pid, name: p.name, cpu: round(p.cpu, 1), mem: round(p.mem, 1), memRss: p.memRss });
    const byCpu = data.list.slice().sort((a, b) => b.cpu - a.cpu).slice(0, count).map(pick);
    const byMem = data.list.slice().sort((a, b) => b.mem - a.mem).slice(0, count).map(pick);
    return { total: data.all, byCpu, byMem };
}

// Snapshot gửi lên /server-process/create.
// Các trường cũ (uuid, ip4, cpu.currentLoad/cores/sockets, memory.usage/total, disk[])
// giữ nguyên tên và định dạng để dữ liệu và giao diện hiện tại không bị ảnh hưởng.
exports.collect = async () => {
    const cfg = config.get();
    const id = await identity.get();
    const cpuLoad = cpuSampler.read('process');

    const [mem, disk, net, perfData, svc] = await Promise.all([
        si.mem(),
        disks.collect(),
        network(id.iface),
        cfg.perfCounters ? perf.collect().catch(() => null) : Promise.resolve(undefined),
        services(cfg.services),
    ]);

    const memPercent = mem.total ? (mem.used / mem.total) * 100 : 0;
    const highLoad = cpuLoad.currentLoad >= cfg.topProcessCpuThreshold
        || (cpuLoad.peakLoad || 0) >= cfg.topProcessCpuThreshold
        || memPercent >= cfg.topProcessMemThreshold;

    return {
        uuid: id.uuid,
        ip4: id.ip4,
        cpu: {
            currentLoad: round(cpuLoad.currentLoad, 2),
            cores: id.cores,
            sockets: id.sockets,
            // bổ sung
            peakLoad: round(cpuLoad.peakLoad, 2),
            logicalCores: id.logicalCores,
        },
        memory: {
            usage: mem.used,
            total: mem.total,
            // bổ sung
            available: mem.available,
            swapTotal: mem.swaptotal,
            swapUsed: mem.swapused,
        },
        disk: disk.disk,
        collectorStatus: { disk: disk.diagnostic },
        // ---- các trường mới (tuỳ chọn, bản ghi cũ không có cũng không sao) ----
        hostname: id.hostname,
        uptime: Math.round(os.uptime()),
        network: net,
        perf: perfData,
        services: svc,
        topProcesses: highLoad ? await topProcesses(cfg.topProcessCount) : undefined,
        agentVersion: pkg.version,
    };
};
