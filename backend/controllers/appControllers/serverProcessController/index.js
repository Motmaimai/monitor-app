const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('ServerProcess');
const findIp = require('./findIp');
const mobileFindIp = require('./mobile/findIp');
const mobilePaginatedList = require('./mobile/list');
const changeDiskToday = require('./changeDiskToday');

methods.findIp = findIp;
methods.mobileFindIp = mobileFindIp;
methods.mobilePaginatedList = mobilePaginatedList;
methods.changeDiskToday = changeDiskToday;

module.exports = methods;
