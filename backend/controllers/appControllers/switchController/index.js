const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Switch');
const getData = require('./snmp/getData');
const tableView = require('./snmp/tableView');
const pingSwitch = require('./ping');
const countPart = require('./countPart');
const pingAllSwitch = require('./pingAll');
const findIp = require('./findIp');

const mobilePingAllSwitch = require('./mobile/pingAll');

methods.countPart = countPart;
methods.ping = pingSwitch;

methods.getData = getData;
methods.tableView = tableView;
methods.findIp = findIp;
methods.pingAllSwitch = pingAllSwitch;

methods.mobilePingAllSwitch = mobilePingAllSwitch;

module.exports = methods;
