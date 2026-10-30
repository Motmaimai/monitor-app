const si = require('systeminformation');
const identity = require('./identity');
const pkg = require('../../package.json');

// Thông tin phần cứng/OS gửi lên /server/system (upsert theo uuid + ip4).
// Các trường cũ giữ nguyên; bổ sung hostname, cpu, bios, network, agentVersion.
exports.collect = async () => {
    const id = await identity.get(true);
    const [memLayout, diskLayout, osInfo, bios, ifaces] = await Promise.all([
        si.memLayout().catch(() => null),
        si.diskLayout().catch(() => null),
        si.osInfo().catch(() => null),
        si.bios().catch(() => null),
        si.networkInterfaces().catch(() => []),
    ]);
    const cpu = id.cpu || {};
    const sys = id.system || {};

    return {
        uuid: id.uuid,
        ip4: id.ip4,
        manufacturer: sys.manufacturer,
        model: sys.model,
        mac: id.mac,
        serial: sys.serial,
        sku: sys.sku,
        memory: memLayout,
        filesystem: diskLayout,
        os: osInfo,
        // ---- bổ sung ----
        hostname: id.hostname,
        cpu: {
            manufacturer: cpu.manufacturer,
            brand: cpu.brand,
            speed: cpu.speed,
            cores: cpu.cores,
            physicalCores: cpu.physicalCores,
            processors: cpu.processors,
        },
        bios: bios ? { vendor: bios.vendor, version: bios.version, releaseDate: bios.releaseDate } : null,
        network: (ifaces || [])
            .filter((i) => !i.internal && (i.ip4 || i.ip6))
            .map((i) => ({ iface: i.iface, ip4: i.ip4, ip6: i.ip6, mac: i.mac, speed: i.speed, dhcp: i.dhcp, default: !!i.default })),
        agentVersion: pkg.version,
        lastSeen: new Date().toISOString(),
    };
};
