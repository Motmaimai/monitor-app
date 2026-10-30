const fs = require('fs');
const path = require('path');

const KEEP_DAYS = 14;
let logDir = null;
const listeners = [];

function day(d) {
    return d.toISOString().slice(0, 10);
}

function init(dir) {
    logDir = dir;
    fs.mkdirSync(logDir, { recursive: true });
    cleanup();
}

// Xoá log agent cũ hơn KEEP_DAYS ngày để không làm đầy ổ đĩa.
function cleanup() {
    if (!logDir) return;
    const limit = Date.now() - KEEP_DAYS * 86400000;
    fs.readdir(logDir, (err, files) => {
        if (err) return;
        files.forEach((f) => {
            const m = f.match(/^agent-(\d{4}-\d{2}-\d{2})\.log$/);
            if (m && new Date(m[1]).getTime() < limit) {
                fs.unlink(path.join(logDir, f), () => {});
            }
        });
    });
}

function write(level, args) {
    const now = new Date();
    const msg = args.map((a) => (a instanceof Error ? a.message : typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
    const line = `${now.toISOString()} [${level}] ${msg}`;
    (level === 'ERROR' ? console.error : console.log)(line);
    if (logDir) {
        fs.appendFile(path.join(logDir, `agent-${day(now)}.log`), line + '\n', () => {});
    }
    listeners.forEach((fn) => fn({ time: now.toISOString(), level, msg }));
}

module.exports = {
    init,
    cleanup,
    onLog: (fn) => listeners.push(fn),
    info: (...a) => write('INFO', a),
    warn: (...a) => write('WARN', a),
    error: (...a) => write('ERROR', a),
    dir: () => logDir,
};
