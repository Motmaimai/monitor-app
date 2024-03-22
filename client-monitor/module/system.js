const si = require('systeminformation');

exports.system = () => {
    return si.system();
}

exports.uuid = () => {
    return si.uuid();
}

exports.bios = () => {
    return si.bios();
}

exports.baseboard = () => {
    return si.baseboard();
}

exports.chassis = () => {
    return si.chassis();
}