const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('TableHistory');
const checkCapacityMulti = require('./checkCapacityMulti');
const checkCapacity = require('./checkCapacity');
const topTableChange = require('./topTableChange');

methods.checkCapacityMulti = checkCapacityMulti;
methods.checkCapacity = checkCapacity;
methods.topTableChange = topTableChange;

module.exports = methods;
