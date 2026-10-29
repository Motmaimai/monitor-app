const si = require('systeminformation');

exports.osInfo = () => {
    return si.osInfo();
}

exports.versions = () => {
    return si.versions();
}

exports.users = () => {
    return si.users();
}