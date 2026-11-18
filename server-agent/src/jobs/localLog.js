const fs = require('fs');
const os = require('os');
const path = require('path');
const si = require('systeminformation');
const cpuSampler = require('../collectors/cpuSampler');
const log = require('../logger');

// Ghi log cục bộ giống get-cpuInfo cũ (cùng tên file, cùng định dạng):
//   logs/YYYY-MM-DD.json          [{time:"10h-0", cpu:"3.6", ram:82.5}, ...]
//   logs/file-size-YYYY-MM-DD.json  kết quả si.fsSize()
let logDir = null;

exports.init = (dir) => {
    logDir = dir;
    fs.mkdirSync(logDir, { recursive: true });
};

function day(now = new Date()) {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function readJson(file) {
    try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (!Array.isArray(data)) throw new Error('Nội dung JSON không phải danh sách mẫu');
        return data;
    } catch (e) {
        if (e.code === 'ENOENT') return [];
        throw new Error(`Không đọc được dữ liệu ${file}: ${e.message}`);
    }
}

exports.checkList = () => {
    const now = new Date();
    const file = path.join(logDir, `${day(now)}.json`);
    const dataSet = readJson(file);
    const time = `${now.getHours()}h-${now.getMinutes()}`;
    if (dataSet.at(-1)?.time === time) return;
    // Dùng bộ đếm của OS thay vì gọi systeminformation để tránh spawn process.
    const ram = Number((((os.totalmem() - os.freemem()) / os.totalmem()) * 100).toFixed(1));
    dataSet.push({
        time,
        cpu: Number(cpuSampler.read('localLog').currentLoad).toFixed(1),
        ram,
    });
    fs.writeFileSync(file, JSON.stringify(dataSet));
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
