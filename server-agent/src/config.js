const fs = require('fs');
const path = require('path');

// Cấu hình mặc định. Mọi lịch chạy dùng cú pháp cron (node-cron).
const DEFAULTS = {
    // Base URL backend, KHÔNG kèm /api-public (agent tự nối thêm).
    apiUrl: 'http://localhost:8888',
    requestTimeoutMs: 15000,

    // Gửi thông tin phần cứng/OS (Server) - lúc khởi động + mỗi ngày 1 lần.
    serverInfoCron: '15 6 * * *',
    // Gửi snapshot tài nguyên (ServerProcess) - giữ nhịp 1 giờ/lần như bản cũ.
    processCron: '0 * * * *',
    // Chu kỳ lấy mẫu CPU nội bộ (giây) - chỉ đọc os.cpus(), không spawn process.
    cpuSampleSeconds: 60,

    // Thư mục chứa file tracking_tables_*.csv (thư mục logs của get-cpuInfo cũ).
    // Để trống = tắt tính năng đọc CSV.
    trackingDir: '',
    // Di chuyển file CSV đã xử lý sang <trackingDir>/../backups/YYYY-MM-DD.
    archiveProcessedCsv: false,
    // Số request song song tối đa khi backend chưa có API batch.
    csvConcurrency: 4,
    // Số dòng mỗi lần gửi khi backend có API batch.
    csvBatchSize: 200,

    // Ghi log CPU/RAM cục bộ dạng JSON.
    localLog: true,
    localLogCron: '0,30 * * * *',
    localFileSizeCron: '45 7 * * *',

    // Danh sách Windows service / Linux daemon cần theo dõi, ví dụ: ["MSSQLSERVER","SQLSERVERAGENT"].
    services: [],
    // Chỉ lấy top process khi tải cao (tránh tốn tài nguyên khi bình thường).
    topProcessCpuThreshold: 80,
    topProcessMemThreshold: 90,
    topProcessCount: 5,
    // Đọc perf counter Windows (disk queue, latency...) bằng typeperf 1 mẫu.
    perfCounters: true,

    // Số snapshot tối đa giữ lại khi mất kết nối backend (168 = 7 ngày x 24h).
    outboxMax: 168,
    // Tự chạy khi đăng nhập Windows (chỉ áp dụng cho bản Electron).
    autoStart: true,
};

let configPath = null;
let current = null;

function normalize(cfg) {
    const out = Object.assign({}, DEFAULTS, cfg || {});
    out.apiUrl = String(out.apiUrl || '').trim().replace(/\/+$/, '');
    // Tương thích .env của get-cpuInfo (API_URL=http://host:port/api-public).
    out.apiUrl = out.apiUrl.replace(/\/api-public$/i, '');
    if (typeof out.services === 'string') {
        out.services = out.services.split(',');
    }
    out.services = (out.services || []).map((s) => String(s).trim()).filter(Boolean);
    // Ignore retired CSV export options from older config files.
    for (const key of ['localExportCron', 'localExportTime', 'localExportDir']) delete out[key];
    return out;
}

// Đọc biến môi trường từ file .env (không dùng thêm package dotenv).
function readDotEnv(dir) {
    const file = path.join(dir, '.env');
    const env = {};
    if (!fs.existsSync(file)) return env;
    fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
        if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    });
    return env;
}

function load(file, baseDir) {
    configPath = file;
    let cfg = {};
    if (fs.existsSync(file)) {
        try {
            cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
        } catch (e) {
            console.error('Config file invalid, using defaults:', e.message);
        }
    } else {
        const env = Object.assign({}, readDotEnv(baseDir || process.cwd()), process.env);
        if (env.API_URL) cfg.apiUrl = env.API_URL;
        if (env.TRACKING_DIR) cfg.trackingDir = env.TRACKING_DIR;
    }
    current = normalize(cfg);
    if (!fs.existsSync(file)) save(current);
    return current;
}

function save(cfg) {
    const next = normalize(cfg);
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, JSON.stringify(next, null, 2));
    current = next;
    return current;
}

function get() {
    return current;
}

module.exports = { DEFAULTS, load, save, get, normalize };
