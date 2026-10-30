const fs = require('fs');
const os = require('os');
const path = require('path');
const si = require('systeminformation');
const cpuSampler = require('../collectors/cpuSampler');
const log = require('../logger');

// Ghi log cục bộ giống get-cpuInfo cũ (cùng tên file, cùng định dạng):
//   logs/YYYY-MM-DD.json          [{time:"10h-0", cpu:"3.6", ram:82.5}, ...]
//   logs/YYYY-MM-DD.csv           time,cpu,ram
//   logs/file-size-YYYY-MM-DD.json  kết quả si.fsSize()
let logDir = null;

exports.init = (dir) => {
    logDir = dir;
    fs.mkdirSync(logDir, { recursive: true });
};

function day() {
    return new Date().toISOString().slice(0, 10);
}

function readJson(file) {
    try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        return Array.isArray(data) ? data : [];
    } catch (e) {
        return [];
    }
}

exports.checkList = () => {
    const now = new Date();
    const file = path.join(logDir, `${day()}.json`);
    const dataSet = readJson(file);
    // Dùng bộ đếm của OS thay vì gọi systeminformation để tránh spawn process.
    const ram = Number((((os.totalmem() - os.freemem()) / os.totalmem()) * 100).toFixed(1));
    dataSet.push({
        time: `${now.getHours()}h-${now.getMinutes()}`,
        cpu: Number(cpuSampler.read('localLog').currentLoad).toFixed(1),
        ram,
    });
    fs.writeFileSync(file, JSON.stringify(dataSet));
};

exports.exportCsv = () => {
    const dataSet = readJson(path.join(logDir, `${day()}.json`));
    if (!dataSet.length) return;
    const csv = dataSet.map((e) => `${e.time},${e.cpu},${e.ram}\n`).join('');
    fs.writeFileSync(path.join(logDir, `${day()}.csv`), csv);
};

exports.fileSize = async () => {
    try {
        const data = await si.fsSize();
        fs.writeFileSync(path.join(logDir, `file-size-${day()}.json`), JSON.stringify(data));
    } catch (e) {
        log.error('fsSize lỗi:', e.message);
    }
};

exports.dir = () => logDir;
