const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Server');
const pingServer = require('./ping');
const countPart = require('./countPart');
const pingAllServer = require('./pingAll');
const findIp = require('./findIp');
const processAll = require('./processAll');
const system = require('./monitor/system');
const mobilePingAllServer = require('./mobile/pingAll');

methods.countPart = countPart;
methods.ping = pingServer;
methods.pingAllServer = pingAllServer;
methods.findIp = findIp;
methods.processAll = processAll;
methods.system = system;
methods.list = require('./list');
methods.reachability = require('./reachability');

methods.mobilePingAllServer = mobilePingAllServer;

module.exports = methods;
