const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Map');

const findKey = require('./findKey');
const pingAllMap = require('./pingAll');

methods.findKey = findKey;
methods.pingAll = pingAllMap;

module.exports = methods;
