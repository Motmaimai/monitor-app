const os = require('os');
const { execFile } = require('child_process');
const si = require('systeminformation');

// Windows: đọc 1 mẫu perf counter bằng typeperf (1 lần spawn, ~1 giây).
const COUNTERS = {
    diskQueue: '\\PhysicalDisk(_Total)\\Avg. Disk Queue Length',
    diskReadMs: '\\PhysicalDisk(_Total)\\Avg. Disk sec/Read',
    diskWriteMs: '\\PhysicalDisk(_Total)\\Avg. Disk sec/Write',
    diskIdle: '\\PhysicalDisk(_Total)\\% Idle Time',
    cpuQueue: '\\System\\Processor Queue Length',
    pagesSec: '\\Memory\\Pages/sec',
    tcpEstablished: '\\TCPv4\\Connections Established',
};

function parseCsvLine(line) {
    return line.split('","').map((v) => v.replace(/^"|"$/g, ''));
}

function round(v, d) {
    const p = Math.pow(10, d);
    return Math.round(v * p) / p;
}

function windowsPerf() {
    const keys = Object.keys(COUNTERS);
    const args = keys.map((k) => COUNTERS[k]).concat(['-sc', '1']);
    return new Promise((resolve) => {
        execFile('typeperf', args, { timeout: 15000, windowsHide: true }, (err, stdout) => {
            if (err && !stdout) return resolve(null);
            const lines = String(stdout).split(/\r?\n/).filter((l) => l.charAt(0) === '"');
            if (lines.length < 2) return resolve(null);
            const header = parseCsvLine(lines[0]);
            const values = parseCsvLine(lines[1]);
            const out = {};
            keys.forEach((k) => {
                const idx = header.findIndex((h) => h.toLowerCase().endsWith(COUNTERS[k].toLowerCase()));
                const v = idx > 0 ? parseFloat(values[idx]) : NaN;
                out[k] = isNaN(v) ? null : v;
            });
            if (out.diskReadMs !== null) out.diskReadMs = round(out.diskReadMs * 1000, 2);
            if (out.diskWriteMs !== null) out.diskWriteMs = round(out.diskWriteMs * 1000, 2);
            out.diskBusy = out.diskIdle === null ? null : round(Math.max(0, 100 - out.diskIdle), 1);
            delete out.diskIdle;
            if (out.diskQueue !== null) out.diskQueue = round(out.diskQueue, 2);
            if (out.pagesSec !== null) out.pagesSec = round(out.pagesSec, 1);
            resolve(out);
        });
    });
}

async function linuxPerf() {
    const io = await si.disksIO().catch(() => null);
    const load = os.loadavg();
    return {
        loadAvg: load.map((v) => round(v, 2)),
        diskReadPerSec: io && io.rIO_sec !== null ? round(io.rIO_sec, 1) : null,
        diskWritePerSec: io && io.wIO_sec !== null ? round(io.wIO_sec, 1) : null,
    };
}

exports.collect = () => (process.platform === 'win32' ? windowsPerf() : linuxPerf());
