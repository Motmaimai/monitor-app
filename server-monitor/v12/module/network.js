const si = require('systeminformation');

exports.networkInterfaces = (value = null) => {
    return si.networkInterfaces(value);
}

exports.networkInterfaceDefault = () => {
    return si.networkInterfaceDefault();
}

exports.networkGatewayDefault = () => {
    return si.networkGatewayDefault();
}

exports.networkStats = () => {
    return si.networkStats();
}

exports.networkConnections = () => {
    return si.networkConnections();
}

exports.inetChecksite = (domain = 'google.com') => {
    return si.inetChecksite(domain);
}

exports.inetLatency = (ip = '216.58.207.142') => {
    return si.inetLatency(ip);
}