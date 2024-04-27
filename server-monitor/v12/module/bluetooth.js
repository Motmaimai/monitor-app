const si = require('systeminformation');

exports.bluetoothDevices = () => {
    return si.bluetoothDevices();
}