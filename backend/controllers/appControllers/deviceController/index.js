const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Device');

const system = require('./monitor/system');
const pingDevice = require('./ping');
const countPart = require('./countPart');

methods.countPart = countPart;
methods.ping = pingDevice;
methods.system = system;

module.exports = methods;
