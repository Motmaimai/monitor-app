const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse');
const api = require('../api');
const store = require('../store');
const config = require('../config');
const log = require('../logger');

// Đọc file tracking_tables_*.csv (xuất từ SQL Server) và gửi lên
// /table-history/create + /database-info/upsert như get-cpuInfo cũ.
// Cải tiến: chống xử lý trùng, gửi theo lô (nếu backend hỗ trợ), giới hạn số request song song,
// tự gửi lại khi mất kết nối, quét bù file phát sinh lúc agent không chạy.

const STATE_FILE = 'tracking-state.json';
const PATTERN = /^tracking_tables_.*\.csv$/i;
const POLL_MS = 10 * 60 * 1000;

let watcher = null;
let pollTimer = null;
let dir = null;
const pending = {};
let running = Promise.resolve();
let batchSupported = null;
let lastResult = null;

function loadState() {
    return store.read(STATE_FILE, null);
}

function saveState(state) {
    // Chỉ giữ 200 file gần nhất.
    const names = Object.keys(state.files);
    if (names.length > 200) {
        names.sort((a, b) => state.files[a].at - state.files[b].at)
            .slice(0, names.length - 200)
            .forEach((n) => delete state.files[n]);
    }
    store.write(STATE_FILE, state);
}

function statSafe(file) {
    try {
        return fs.statSync(file);
    } catch (e) {
        return null;
    }
}

function sameFile(entry, st) {
    return entry && entry.done && entry.size === st.size && entry.mtimeMs === Math.floor(st.mtimeMs);
}

function readRows(file) {
    return new Promise((resolve, reject) => {
        const rows = [];
        fs.createReadStream(file)
            .pipe(parse({ delimiter: ',', from_line: 3, relax_column_count: true, skip_empty_lines: true }))
            .on('data', (row) => {
                if (row[0]) rows.push(row);
            })
            .on('end', () => resolve(rows))
            .on('error', reject);
    });
}

function toNumber(v) {
    const n = Number(v);
    return isNaN(n) ? null : n;
}

async function pool(items, size, fn) {
    let i = 0;
    let failed = 0;
    const workers = new Array(Math.min(size, items.length)).fill(0).map(async () => {
        while (i < items.length) {
            const item = items[i++];
            try {
                await fn(item);
            } catch (e) {
                failed++;
            }
        }
    });
    await Promise.all(workers);
    return failed;
}

// Gửi danh sách theo lô; nếu backend cũ chưa có API batch (404) thì gửi từng dòng.
async function sendAll(batchUrl, singleUrl, items, entry, key) {
    const cfg = config.get();
    let offset = entry[key] || 0;
    if (batchSupported !== false) {
        try {
            while (offset < items.length) {
                const chunk = items.slice(offset, offset + cfg.csvBatchSize);
                await api.post(batchUrl, { items: chunk });
                offset += chunk.length;
                entry[key] = offset;
            }
            batchSupported = true;
            return 0;
        } catch (e) {
            if (!api.isNotFound(e)) throw e;
            batchSupported = false;
            log.info('Backend chưa có API batch, chuyển sang gửi từng dòng');
        }
    }
    const failed = await pool(items.slice(offset), cfg.csvConcurrency, (item) => api.post(singleUrl, item));
    entry[key] = items.length;
    return failed;
}

function archive(file, name) {
    const folder = path.join(path.dirname(file), '..', 'backups', new Date().toISOString().slice(0, 10));
    try {
        fs.mkdirSync(folder, { recursive: true });
        fs.renameSync(file, path.join(folder, name));
    } catch (e) {
        log.warn(`Không di chuyển được ${name}: ${e.message}`);
    }
}

async function processFile(name) {
    const file = path.join(dir, name);
    const st = statSafe(file);
    if (!st || !st.isFile()) return;
    const state = loadState() || { files: {} };
    let entry = state.files[name];
    if (sameFile(entry, st)) return;
    if (!entry || entry.size !== st.size || entry.mtimeMs !== Math.floor(st.mtimeMs)) {
        // dateCheck giữ định dạng Date.toDateString() như bản cũ (vd: "Fri Sep 27 2024").
        entry = { size: st.size, mtimeMs: Math.floor(st.mtimeMs), dateCheck: new Date().toDateString(), history: 0, info: 0 };
    }

    const rows = await readRows(file);
    log.info(`Đọc ${name}: ${rows.length} bảng`);
    const history = rows.map((r) => ({
        dateCheck: entry.dateCheck,
        fileCheck: name,
        name: r[0],
        numberRow: toNumber(r[1]),
        totalSpace: toNumber(r[4]),
        usedSpace: toNumber(r[5]),
    }));
    const info = rows.map((r) => ({
        tableName: r[0],
        numberRow: toNumber(r[1]),
        totalSpace: toNumber(r[4]),
        usedSpace: toNumber(r[5]),
    }));

    entry.at = Date.now();
    state.files[name] = entry;
    try {
        const f1 = await sendAll('api-public/table-history/create-many', 'api-public/table-history/create', history, entry, 'history');
        saveState(state);
        const f2 = await sendAll('api-public/database-info/upsert-many', 'api-public/database-info/upsert', info, entry, 'info');
        entry.done = true;
        saveState(state);
        lastResult = { file: name, rows: rows.length, failed: f1 + f2, at: new Date().toISOString() };
        log.info(`Hoàn tất ${name}: ${rows.length} bảng, lỗi ${f1 + f2}`);
        if (config.get().archiveProcessedCsv) archive(file, name);
    } catch (e) {
        saveState(state);
        lastResult = { file: name, rows: rows.length, error: e.message, at: new Date().toISOString() };
        log.error(`Gửi dữ liệu ${name} thất bại, sẽ thử lại sau: ${e.message}`);
    }
}

// Chờ file ghi xong (kích thước không đổi trong 3 giây) rồi xử lý tuần tự.
function schedule(name) {
    if (!PATTERN.test(name)) return;
    clearTimeout(pending[name]);
    pending[name] = setTimeout(function check(prevSize) {
        const st = statSafe(path.join(dir, name));
        if (!st) return delete pending[name];
        if (st.size !== prevSize) {
            pending[name] = setTimeout(check, 3000, st.size);
            return;
        }
        delete pending[name];
        running = running.then(() => processFile(name)).catch((e) => log.error(e));
    }, 3000, -1);
}

function scan() {
    fs.readdir(dir, (err, files) => {
        if (err) return log.warn(`Không đọc được thư mục ${dir}: ${err.message}`);
        const state = loadState() || { files: {} };
        files.filter((f) => PATTERN.test(f)).forEach((f) => {
            const st = statSafe(path.join(dir, f));
            if (st && !sameFile(state.files[f], st)) schedule(f);
        });
    });
}

exports.start = () => {
    exports.stop();
    dir = config.get().trackingDir;
    if (!dir) return log.info('Chưa cấu hình thư mục tracking_tables, bỏ qua');
    if (!fs.existsSync(dir)) return log.warn(`Thư mục tracking_tables không tồn tại: ${dir}`);

    // Lần đầu cài: đánh dấu các file đang có là đã xử lý để không nhập trùng dữ liệu cũ.
    if (!loadState()) {
        const state = { files: {} };
        fs.readdirSync(dir).filter((f) => PATTERN.test(f)).forEach((f) => {
            const st = statSafe(path.join(dir, f));
            if (st) state.files[f] = { size: st.size, mtimeMs: Math.floor(st.mtimeMs), done: true, at: Date.now() };
        });
        saveState(state);
    }

    try {
        watcher = fs.watch(dir, (eventType, name) => name && schedule(String(name)));
        watcher.on('error', (e) => log.warn(`fs.watch lỗi: ${e.message}`));
    } catch (e) {
        log.warn(`Không theo dõi được thư mục (dùng chế độ quét định kỳ): ${e.message}`);
    }
    // Quét định kỳ (chỉ readdir + stat) phòng trường hợp fs.watch bỏ sót sự kiện.
    pollTimer = setInterval(scan, POLL_MS);
    if (pollTimer.unref) pollTimer.unref();
    scan();
    log.info(`Đang theo dõi tracking_tables tại ${dir}`);
};

exports.stop = () => {
    if (watcher) watcher.close();
    if (pollTimer) clearInterval(pollTimer);
    Object.keys(pending).forEach((k) => clearTimeout(pending[k]));
    watcher = null;
    pollTimer = null;
};

exports.processFile = (name) => {
    running = running.then(() => processFile(name));
    return running;
};
exports.status = () => ({ dir, lastResult });
