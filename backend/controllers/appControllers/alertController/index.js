const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Alert');
const findIp = require('./findIp');

methods.findIp = findIp;

module.exports = methods;
