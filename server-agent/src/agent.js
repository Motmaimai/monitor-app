const path = require('path');
const cron = require('node-cron');
const EventEmitter = require('events');
const config = require('./config');
const store = require('./store');
const log = require('./logger');
const outbox = require('./outbox');
const cpuSampler = require('./collectors/cpuSampler');
const processCollector = require('./collectors/process');
const serverInfoCollector = require('./collectors/serverInfo');
const trackingTables = require('./jobs/trackingTables');
const localLog = require('./jobs/localLog');

const events = new EventEmitter();
let tasks = [];
let startupTimers = [];
// Thông tin server gửi lỗi sẽ được gửi lại ngay sau lần gửi snapshot thành công kế tiếp.
let serverInfoPending = false;
const jobs = {};

// Bọc job: không cho chạy chồng (job trước chưa xong thì bỏ qua lượt sau), ghi nhận trạng thái.
function job(name, fn) {
    jobs[name] = jobs[name] || { name, running: false, lastRun: null, lastOk: null, lastError: null, durationMs: null };
    return async () => {
        const j = jobs[name];
        if (j.running) return log.warn(`Job ${name} còn đang chạy, bỏ qua lượt này`);
        j.running = true;
        const t0 = Date.now();
        try {
            const ok = await fn();
            j.lastOk = ok === false ? j.lastOk : new Date().toISOString();
            j.lastError = ok === false ? 'Gửi thất bại (đã lưu outbox)' : null;
            j.lastWarning = ok && typeof ok === 'object' ? ok.warning || null : null;
            if (ok && typeof ok === 'object') j.lastResult = ok;
        } catch (e) {
            j.lastError = e.message;
            log.error(`Job ${name} lỗi:`, e.message);
        } finally {
            j.running = false;
            j.lastRun = new Date().toISOString();
            j.durationMs = Date.now() - t0;
            events.emit('status', status());
        }
    };
}

const run = {
    serverInfo: job('serverInfo', async () => {
        const body = await serverInfoCollector.collect();
        // Không đưa vào outbox: đây là upsert, gửi bù kèm "created" sẽ ghi đè ngày tạo server.
        const ok = await outbox.send('api-public/server/system', body, false);
        serverInfoPending = !ok;
        if (ok) log.info(`Cập nhật thông tin server ${body.ip4} thành công`);
        return ok;
    }),
    process: job('process', async () => {
        const body = await processCollector.collect();
        const ok = await outbox.send('api-public/server-process/create', body);
        if (ok) log.info(`Gửi snapshot: CPU ${body.cpu.currentLoad}% RAM ${((body.memory.usage / body.memory.total) * 100).toFixed(1)}%`);
        if (ok && serverInfoPending) setImmediate(run.serverInfo);
        if (ok && body.collectorStatus?.disk?.status === 'error') return { warning: `Snapshot đã gửi nhưng thu thập ổ đĩa lỗi: ${body.collectorStatus.disk.error}` };
        return ok;
    }),
    localLog: job('localLog', async () => localLog.checkList()),
    localFileSize: job('localFileSize', async () => localLog.fileSize()),
};

function schedule(expr, fn, name) {
    if (!cron.validate(expr)) {
        log.error(`Lịch cron không hợp lệ cho ${name}: ${expr}`);
        return;
    }
    tasks.push(cron.schedule(expr, fn));
}

function init(dataDir) {
    store.init(dataDir);
    log.init(path.join(dataDir, 'agent-logs'));
    localLog.init(path.join(dataDir, 'logs'));
    config.load(path.join(dataDir, 'config.json'), process.cwd());
}

function start() {
    stop();
    const cfg = config.get();
    log.info(`Khởi động agent, backend: ${cfg.apiUrl}`);

    cpuSampler.start(cfg.cpuSampleSeconds);
    // Đăng ký mốc đo CPU ngay từ lúc khởi động.
    cpuSampler.read('process');
    cpuSampler.read('localLog');

    schedule(cfg.processCron, run.process, 'process');
    schedule(cfg.serverInfoCron, run.serverInfo, 'serverInfo');
    schedule('5 3 * * *', () => log.cleanup(), 'cleanup');
    if (cfg.localLog) {
        schedule(cfg.localLogCron, run.localLog, 'localLog');
        schedule(cfg.localFileSizeCron, run.localFileSize, 'localFileSize');
    }
    trackingTables.start();

    // Lúc khởi động: cập nhật thông tin server (giống server-monitor cũ) - lùi 10s cho hệ thống ổn định.
    const t = setTimeout(run.serverInfo, 10000);
    if (t.unref) t.unref();
    startupTimers.push(t);
    events.emit('status', status());
}

function stop() {
    startupTimers.forEach(clearTimeout);
    startupTimers = [];
    tasks.forEach((t) => t.stop());
    tasks = [];
    cpuSampler.stop();
    trackingTables.stop();
}

function status() {
    return {
        config: config.get(),
        jobs,
        outbox: outbox.size(),
        tracking: trackingTables.status(),
        logDir: log.dir(),
        localLogDir: localLog.dir(),
    };
}

async function testConnection(apiUrl) {
    const prev = config.get();
    const cfg = config.normalize(Object.assign({}, prev, apiUrl ? { apiUrl } : {}));
    const axios = require('axios');
    try {
        // Endpoint nhẹ, không truy vấn DB. Backend cũ trả 404 nhưng vẫn chứng tỏ kết nối được.
        const res = await axios.get(`${cfg.apiUrl}/api-public/agent/ping`, { timeout: 8000 });
        return { ok: true, status: res.status };
    } catch (e) {
        if (e.response) return { ok: e.response.status < 500, status: e.response.status };
        return { ok: false, error: e.code || e.message };
    }
}

module.exports = { init, start, stop, run, status, events, testConnection };
