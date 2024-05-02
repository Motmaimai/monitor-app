const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('Hub');
const pingHub = require('./ping');
const countPart = require('./countPart');
const pingAllHub = require('./pingAll');
const findIp = require('./findIp');

const mobilePingAllHub = require('./mobile/pingAll');

methods.countPart = countPart;
methods.ping = pingHub;
methods.pingAllHub = pingAllHub;
methods.findIp = findIp;

methods.mobilePingAllHub = mobilePingAllHub;

module.exports = methods;
