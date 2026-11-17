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
    // Never prune unfinished imports: these are the durable retry checkpoints.
    const names = Object.keys(state.files).filter((name) => state.files[name].done && !statSafe(path.join(dir, name)));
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
        const input = fs.createReadStream(file);
        const parser = parse({ delimiter: ',', from_line: 3, relax_column_count: true, skip_empty_lines: true });
        input.on('error', (error) => { parser.destroy(); reject(error); });
        input.pipe(parser)
            .on('data', (row) => {
                if (!row[0]) return;
                if (rows.length >= 100000 || row.length < 6 || [row[1], row[4], row[5]].some((v) => String(v).trim() === '' || !Number.isFinite(Number(v)) || Number(v) < 0)) {
                    input.destroy();
                    parser.destroy(new Error('CSV không hợp lệ hoặc vượt giới hạn 100.000 dòng'));
                    return;
                }
                rows.push(row);
            })
            .on('end', () => resolve(rows))
            .on('error', (error) => { input.destroy(); reject(error); });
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
async function sendAll(batchUrl, singleUrl, items, entry, key, checkpoint) {
    const cfg = config.get();
    let offset = entry[key] || 0;
    if (batchSupported !== false) {
        try {
            while (offset < items.length) {
                const size = Math.max(1, Math.min(1000, Number(cfg.csvBatchSize) || 200));
                const chunk = items.slice(offset, offset + size);
                const response = await api.post(batchUrl, { items: chunk });
                if (response.data?.success !== true) throw new Error('Backend không xác nhận batch');
                offset += chunk.length;
                entry[key] = offset;
                checkpoint();
            }
            batchSupported = true;
            return 0;
        } catch (e) {
            if (!api.isNotFound(e)) throw e;
            batchSupported = false;
            log.info('Backend chưa có API batch, chuyển sang gửi từng dòng');
        }
    }
    const done = entry[`${key}Done`] || {};
    entry[`${key}Done`] = done;
    const pendingItems = items.map((item, index) => ({ item, index })).filter(({ index }) => index >= offset && !done[index]);
    const failed = await pool(pendingItems, Math.max(1, Math.min(8, Number(cfg.csvConcurrency) || 4)), async ({ item, index }) => {
        const response = await api.post(singleUrl, item);
        if (response.data?.success !== true) throw new Error('Backend không xác nhận snapshot');
        done[index] = true;
        checkpoint();
    });
    if (failed) throw new Error(`${failed} dòng chưa được backend xác nhận`);
    entry[key] = items.length;
    delete entry[`${key}Done`];
    checkpoint();
    return 0;
}

function archive(file, name) {
    const folder = path.join(path.dirname(file), '..', 'backups', new Date().toISOString().slice(0, 10));
    try {
        fs.mkdirSync(folder, { recursive: true });
        const target = path.join(folder, name);
        // link + unlink cannot overwrite an existing archive (unlike rename).
        fs.linkSync(file, target);
        fs.unlinkSync(file);
    } catch (e) {
        log.warn(`Không di chuyển được ${name}: ${e.message}`);
    }
}

async function processFile(name) {
    if (path.basename(name) !== name || !PATTERN.test(name)) throw new Error('Tên file tracking không hợp lệ');
    const file = path.join(dir, name);
    const st = statSafe(file);
    if (!st || !st.isFile()) return;
    if (st.size > 32 * 1024 * 1024) throw new Error('CSV vượt giới hạn 32 MB');
    const state = loadState() || { files: {} };
    let entry = state.files[name];
    if (sameFile(entry, st)) return;
    if (entry?.retryAfter > Date.now() && entry.size === st.size && entry.mtimeMs === Math.floor(st.mtimeMs)) return;
    if (!entry || entry.size !== st.size || entry.mtimeMs !== Math.floor(st.mtimeMs)) {
        // dateCheck giữ định dạng Date.toDateString() như bản cũ (vd: "Fri Sep 27 2024").
        entry = { size: st.size, mtimeMs: Math.floor(st.mtimeMs), dateCheck: new Date().toDateString(), history: 0, info: 0 };
    }

    let rows;
    try {
        rows = await readRows(file);
        if (!rows.length) throw new Error('CSV không có dữ liệu bảng');
        const after = statSafe(file);
        if (!after || after.size !== st.size || after.mtimeMs !== st.mtimeMs) throw new Error('CSV đang thay đổi, sẽ đọc lại');
    } catch (error) {
        log.error(`Không đọc được ${name}: ${error.message}`);
        lastResult = { file: name, error: error.message, at: new Date().toISOString() };
        return;
    }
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
        const checkpoint = () => saveState(state);
        const f1 = await sendAll('api-public/table-history/create-many', 'api-public/table-history/create', history, entry, 'history', checkpoint);
        saveState(state);
        const f2 = await sendAll('api-public/database-info/upsert-many', 'api-public/database-info/upsert', info, entry, 'info', checkpoint);
        entry.done = true;
        delete entry.retryAfter;
        delete entry.attempts;
        saveState(state);
        lastResult = { file: name, rows: rows.length, failed: f1 + f2, at: new Date().toISOString() };
        log.info(`Hoàn tất ${name}: ${rows.length} bảng, lỗi ${f1 + f2}`);
        if (config.get().archiveProcessedCsv) archive(file, name);
    } catch (e) {
        entry.attempts = (entry.attempts || 0) + 1;
        // One attempt per scan; cap backoff at six hours, retain the CSV indefinitely.
        entry.retryAfter = Date.now() + Math.min(6 * 60 * 60 * 1000, POLL_MS * 2 ** Math.min(entry.attempts - 1, 6));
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
    running = running.catch(() => {}).then(() => processFile(name));
    return running;
};
exports.status = () => ({ dir, lastResult });
