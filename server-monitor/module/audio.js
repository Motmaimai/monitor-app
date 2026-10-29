const si = require('systeminformation');
const log = require('../core/log');

exports.audio = () => {
    log.successLog('audio')
    return si.audio();
}