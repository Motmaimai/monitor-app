const pingIp = require('./pingIp');
const mobileCountPingAll = require('./mobile/countPingAll');

const commonMethods = {
  pingIp: pingIp,
  mobileCountPingAll: mobileCountPingAll,
};

module.exports = commonMethods;
