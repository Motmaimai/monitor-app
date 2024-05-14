const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Ups');
const getInfo = require('./snmp/getInfo');
const getData = require('./snmp/getData');
const tableView = require('./snmp/tableView');

const table = require('./html/table');
const login = require('./html/login');
const pingUps = require('./ping');
const pingAllUps = require('./pingAll');
const countPart = require('./countPart');
const findIp = require('./findIp');

const mobilePingAllUps = require('./mobile/pingAll');
const mobileGetInfo = require('./mobile/getInfo');
const mobileFindIp = require('./mobile/findIp');

methods.countPart = countPart;
methods.ping = pingUps;
methods.pingAllUps = pingAllUps;

methods.getData = getData;
methods.tableView = tableView;
methods.getInfo = getInfo;

methods.table = table;
methods.login = login;

methods.findIp = findIp;

methods.mobilePingAllUps = mobilePingAllUps;
methods.mobileGetInfo = mobileGetInfo;
methods.mobileFindIp = mobileFindIp;

module.exports = methods;
