const fs = require('fs');
const path = require('path');

// Lưu trạng thái nhỏ (JSON) trong thư mục dữ liệu của agent.
let dataDir = null;

exports.init = (dir) => {
    dataDir = dir;
    fs.mkdirSync(dataDir, { recursive: true });
};

exports.dir = () => dataDir;

exports.read = (name, fallback) => {
    try {
        return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
    } catch (e) {
        return fallback;
    }
};

exports.write = (name, value) => {
    const file = path.join(dataDir, name);
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(value));
    fs.renameSync(tmp, file);
};
