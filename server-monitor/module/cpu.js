const si = require('systeminformation');

exports.cpu = () => {
    return si.cpu();
}

exports.cpuFlags = () => {
    return si.cpuFlags();
}

exports.cpuCache = () => {
    return si.cpuCache();
}

exports.cpuCurrentSpeed = () => {
    return si.cpuCurrentSpeed();
}

exports.cpuTemperature = () => {
    return si.cpuTemperature();
}