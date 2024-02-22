const si = require('systeminformation');

exports.wifiNetworks = () => {
    return si.wifiNetworks();
}

exports.wifiInterfaces = () => {
    return si.wifiInterfaces();
}

exports.wifiConnections = () => {
    return si.wifiConnections();
}