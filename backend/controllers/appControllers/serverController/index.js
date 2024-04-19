const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Server');
const pingServer = require('./ping');
const countPart = require('./countPart');
const pingAllServer = require('./pingAll');
const findIp = require('./findIp');
const processAll = require('./processAll');

methods.countPart = countPart;
methods.ping = pingServer;
methods.pingAllServer = pingAllServer;
methods.findIp = findIp;
methods.processAll = processAll;

module.exports = methods;
