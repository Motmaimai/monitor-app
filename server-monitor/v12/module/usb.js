const si = require('systeminformation');

exports.usb = () => {
    return si.usb();
}