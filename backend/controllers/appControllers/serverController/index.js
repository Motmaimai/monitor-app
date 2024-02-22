const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Server');
const pingServer = require('./ping');
const countPart = require('./countPart');

methods.countPart = countPart;
methods.ping = pingServer;

module.exports = methods;
