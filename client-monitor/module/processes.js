const si = require('systeminformation');

exports.currentLoad = () => {
    return si.currentLoad();
}

exports.processes = () => {
    return si.processes();
}

exports.processLoad = () => {
    return si.processLoad('nginx, postgres');
}

exports.services = () => {
    return si.services('mysql, postgres');
}