const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('TableHistory');
const createMany = require('./createMany');
const topTableChange = require('./topTableChange');
const topTableChangeMonthly = require('./topTableChangeMonthly');

methods.createMany = createMany;
methods.topTableChange = topTableChange;
methods.topTableChangeMonthly = topTableChangeMonthly;

module.exports = methods;
