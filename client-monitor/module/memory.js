const si = require('systeminformation');

exports.mem = () => {
    return si.mem();
}

exports.memLayout = () => {
    return si.memLayout();
}
