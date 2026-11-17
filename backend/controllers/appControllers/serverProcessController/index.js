const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('ServerProcess');
const findIp = require('./findIp');
const mobileFindIp = require('./mobile/findIp');
const mobilePaginatedList = require('./mobile/list');
const changeDiskToday = require('./changeDiskToday');
const list = require('./list');
const report = require('./report');
const telemetry = require('./telemetry');

methods.findIp = findIp;
methods.mobileFindIp = mobileFindIp;
methods.mobilePaginatedList = mobilePaginatedList;
methods.changeDiskToday = changeDiskToday;
methods.list = list;
methods.report = report;
methods.resourceHistory = telemetry.history;
methods.telemetry = telemetry.latest;

module.exports = methods;
