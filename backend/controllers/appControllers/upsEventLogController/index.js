const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('UpsEventLog');
const list = require('./list');

methods.list = list;
module.exports = methods;
