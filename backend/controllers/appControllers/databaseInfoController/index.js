const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('DatabaseInfo');


const upsert = require('./upsert');
const upsertMany = require('./upsertMany');

methods.upsert = upsert;
methods.upsertMany = upsertMany;

module.exports = methods;