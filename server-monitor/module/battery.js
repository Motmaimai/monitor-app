const si = require('systeminformation');

exports.battery = () => {
    return si.battery();
}