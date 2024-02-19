const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Switch');
const getData = require('./snmp/getData');
const tableView = require('./snmp/tableView');

methods.getData = getData;
methods.tableView = tableView;

module.exports = methods;
