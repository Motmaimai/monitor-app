const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('ServerProcess');
const findIp = require('./findIp');
const mobileFindIp = require('./mobile/findIp');
const mobilePaginatedList = require('./mobile/list');

methods.findIp = findIp;
methods.mobileFindIp = mobileFindIp;
methods.mobilePaginatedList = mobilePaginatedList;
module.exports = methods;
