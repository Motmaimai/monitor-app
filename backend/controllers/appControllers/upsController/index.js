const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Ups');
const getData = require('./snmp/getData');
const tableView = require('./snmp/tableView');

const table = require('./html/table');
const login = require('./html/login');
const pingUps = require('./ping');
const countPart = require('./countPart');

methods.countPart = countPart;
methods.ping = pingUps;

methods.getData = getData;
methods.tableView = tableView;

methods.table = table;
methods.login = login;

module.exports = methods;
