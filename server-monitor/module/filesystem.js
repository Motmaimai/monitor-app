const si = require('systeminformation');

exports.diskLayout = () => {
    return si.diskLayout();
}

exports.blockDevices = () => {
    return si.blockDevices();
}

exports.disksIO = () => {
    return si.disksIO();
}

exports.fsSize = () => {
    return si.fsSize();
}

exports.fsOpenFiles = () => {
    return si.fsOpenFiles();
}

exports.fsStats = () => {
    return si.fsStats();
}