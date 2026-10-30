const os = require('os');

// Lấy mẫu CPU bằng os.cpus() (đọc bộ đếm của kernel, không spawn process nào).
// Mỗi "consumer" (process job, local log...) có mốc riêng nên đọc không ảnh hưởng lẫn nhau,
// và nhận được: tải trung bình kể từ lần đọc trước + đỉnh tải theo từng mẫu.
let timer = null;
let lastSample = null;
let startTicks = null;
const consumers = {};

function ticks() {
    let idle = 0;
    let total = 0;
    os.cpus().forEach((c) => {
        const t = c.times;
        idle += t.idle;
        total += t.user + t.nice + t.sys + t.idle + t.irq;
    });
    return { idle, total };
}

function loadBetween(a, b) {
    const total = b.total - a.total;
    if (total <= 0) return 0;
    return Math.max(0, Math.min(100, (1 - (b.idle - a.idle) / total) * 100));
}

function sample() {
    const now = ticks();
    if (lastSample) {
        const load = loadBetween(lastSample, now);
        Object.keys(consumers).forEach((k) => {
            if (load > consumers[k].peak) consumers[k].peak = load;
        });
    }
    lastSample = now;
}

exports.start = (seconds) => {
    exports.stop();
    lastSample = ticks();
    startTicks = lastSample;
    timer = setInterval(sample, Math.max(5, seconds || 60) * 1000);
    if (timer.unref) timer.unref();
};

exports.stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
};

// Trả về { currentLoad, peakLoad } kể từ lần gọi trước của cùng consumer.
exports.read = (key) => {
    const now = ticks();
    const c = consumers[key];
    consumers[key] = { ticks: now, peak: 0 };
    if (!c) {
        // Lần đầu: dùng khoảng từ lúc agent khởi động.
        return { currentLoad: startTicks ? loadBetween(startTicks, now) : 0, peakLoad: null };
    }
    const avg = loadBetween(c.ticks, now);
    return { currentLoad: avg, peakLoad: Math.max(c.peak, avg) };
};
