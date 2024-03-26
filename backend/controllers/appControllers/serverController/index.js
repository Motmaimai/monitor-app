const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Server');
const pingServer = require('./ping');
const countPart = require('./countPart');
const pingAllServer = require('./pingAll');

methods.countPart = countPart;
methods.ping = pingServer;
methods.pingAllServer = pingAllServer;

module.exports = methods;
