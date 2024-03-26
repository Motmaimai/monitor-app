const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Map');

const findKey = require('./findKey');

methods.findKey = findKey;

module.exports = methods;
