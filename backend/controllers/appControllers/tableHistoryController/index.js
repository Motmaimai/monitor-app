const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('TableHistory');
const checkCapacityMulti = require('./checkCapacityMulti');
const checkCapacity = require('./checkCapacity');
const createMany = require('./createMany');
const topTableChange = require('./topTableChange');
const topTableChangeMonthly = require('./topTableChangeMonthly');

methods.checkCapacityMulti = checkCapacityMulti;
methods.checkCapacity = checkCapacity;
methods.createMany = createMany;
methods.topTableChange = topTableChange;
methods.topTableChangeMonthly = topTableChangeMonthly;

module.exports = methods;
