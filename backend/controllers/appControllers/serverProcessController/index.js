const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('ServerProcess');
const findIp = require('./findIp');
const findIpApp = require('./app/findIp');

methods.findIp = findIp;
methods.findIpApp = findIpApp;
module.exports = methods;
