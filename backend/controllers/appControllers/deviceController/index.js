const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Device');

const system = require('./monitor/system');

methods.system = system;

module.exports = methods;
