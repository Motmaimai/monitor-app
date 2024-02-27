const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('ServerProcess');
const findIp = require('./findIp');
const filterIp = require('./filterIp');

methods.filterIp = filterIp;
methods.findIp = findIp;
module.exports = methods;
