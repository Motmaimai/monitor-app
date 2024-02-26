const mongoose = require('mongoose');
const UpsNotification = mongoose.model('UpsNotification');

const snmp = require('net-snmp');

const types = {
  ERROR: 'ERROR',
  SUCCESS: 'SUCCESS',
};

// Default options
var options = {
  port: 162,
  disableAuthorization: false,
  includeAuthentication: false,
  accessControlModelType: snmp.AccessControlModelType.None,
  engineID: '8000B98380XXXXXXXXXXXXXXXXXXXXXXXX', // where the X's are random hex digits
  address: null,
  transport: 'udp4',
};

var callback = function (error, notification) {
  let object = {};
  if (error) {
    object = {
      type: types.ERROR,
      notification: error,
    };
  } else {
    object = {
      type: types.SUCCESS,
      notification: notification,
    };
  }
  const saveNotification = new UpsNotification(object).save();
};

exports.upsReceiver = function () {
  receiver = snmp.createReceiver(options, callback);
  receiver.getAuthorizer().addCommunity('public');
};
