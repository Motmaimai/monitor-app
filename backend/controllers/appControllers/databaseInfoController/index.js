const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('DatabaseInfo');


const upsert = require('./upsert');

methods.upsert = upsert;

module.exports = methods;