const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('UpsHistory');
const findUps = require('./findUps');

methods.findUps = findUps;
module.exports = methods;
