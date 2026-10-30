const os = require('os');
const si = require('systeminformation');

// Thông tin ít thay đổi (uuid, ip, số core...) được cache để job hằng giờ
// không phải gọi lại PowerShell/WMI mỗi lần.
const TTL_MS = 6 * 3600 * 1000;
let cache = null;
let cachedAt = 0;

async function refresh() {
    const [system, net, cpu] = await Promise.all([
        si.system().catch(() => ({})),
        si.networkInterfaces('default').catch(() => ({})),
        si.cpu().catch(() => ({})),
    ]);
    const iface = Array.isArray(net) ? net[0] || {} : net || {};
    cache = {
        uuid: system.uuid || null,
        ip4: iface.ip4 || null,
        mac: iface.mac || null,
        iface: iface.iface || null,
        ifaceSpeed: iface.speed || null,
        hostname: os.hostname(),
        cores: cpu.physicalCores || null,
        logicalCores: cpu.cores || null,
        sockets: cpu.processors || null,
        system,
        cpu,
    };
    cachedAt = Date.now();
    return cache;
}

exports.get = async (force) => {
    if (!cache || force || Date.now() - cachedAt > TTL_MS || !cache.uuid || !cache.ip4) {
        await refresh();
    }
    return cache;
};
