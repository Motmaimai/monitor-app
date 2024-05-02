const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Nvr');
const pingNvr = require('./ping');
const countPart = require('./countPart');
const pingAllNvr = require('./pingAll');
const findIp = require('./findIp');
const deviceInfo = require('./deviceInfo');
const channel = require('./channel');
const mobilePingAllNvr = require('./mobile/pingAll');

methods.countPart = countPart;
methods.ping = pingNvr;
methods.pingAllNvr = pingAllNvr;
methods.findIp = findIp;
methods.deviceInfo = deviceInfo;
methods.channel = channel;

methods.mobilePingAllNvr = mobilePingAllNvr;

module.exports = methods;
