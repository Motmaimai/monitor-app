const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Nvr');
const pingNvr = require('./ping');
const countPart = require('./countPart');
const pingAllNvr = require('./pingAll');
const findIp = require('./findIp');
const deviceInfo = require('./deviceInfo');
const channel = require('./channel');
const mobilePingAllNvr = require('./mobile/pingAll');
const mobileChannel = require('./mobile/channel');
const mobileDeviceInfo = require('./mobile/deviceInfo');
const allChannel = require('./allChannel');
const logSearch = require('./logSearch');
const stateAllChannelOff = require('./stateAllChannelOff');
const logOffRecentWeek = require('./logOffRecentWeek');

methods.countPart = countPart;
methods.ping = pingNvr;
methods.pingAllNvr = pingAllNvr;
methods.findIp = findIp;
methods.deviceInfo = deviceInfo;
methods.channel = channel;
methods.allChannel = allChannel;
methods.logSearch = logSearch;
methods.stateAllChannelOff = stateAllChannelOff;
methods.logOffRecentWeek = logOffRecentWeek;

methods.mobilePingAllNvr = mobilePingAllNvr;
methods.mobileChannel = mobileChannel;
methods.mobileDeviceInfo = mobileDeviceInfo;

module.exports = methods;
