const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('TableHistory');
const checkCapacityMulti = require('./checkCapacityMulti');
const checkCapacity = require('./checkCapacity');

methods.checkCapacityMulti = checkCapacityMulti;
methods.checkCapacity = checkCapacity;

module.exports = methods;
