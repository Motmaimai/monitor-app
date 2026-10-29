const si = require('systeminformation');

exports.currentLoad = () => {
    return si.currentLoad();
}

exports.processes = () => {
    return si.processes();
}

exports.processLoad = (processes  = '*') => {
    return si.processLoad(processes);
}

exports.services = (services  = '*') => {
    return si.services(services);
}