const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Nvr');
const pingNvr = require('./ping');
const countPart = require('./countPart');
const pingAllNvr = require('./pingAll');
const findIp = require('./findIp');

methods.countPart = countPart;
methods.ping = pingNvr;
methods.pingAllNvr = pingAllNvr;
methods.findIp = findIp;

module.exports = methods;
