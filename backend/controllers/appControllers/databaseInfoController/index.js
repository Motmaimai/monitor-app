const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('DatabaseInfo');


const upsert = require('./upsert');
const upsertMany = require('./upsertMany');

methods.upsert = upsert;
methods.upsertMany = upsertMany;
const management = require('./management');
methods.list = management.list;
methods.overview = management.overview;
methods.sources = management.sources;

module.exports = methods;
