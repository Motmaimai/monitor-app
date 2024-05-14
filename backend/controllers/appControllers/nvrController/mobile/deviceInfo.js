const mongoose = require('mongoose');
const Model = mongoose.model('Nvr');
const axios = require('axios');
const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');

const mobileDeviceInfo = async (req, res) => {
  try {
    const { ip4 } = req.params;
    // Find document by id
    const result = await Model.findOne({ ip4: ip4, removed: false });
    // If no results found, return document not found
    if (!result) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this ip: ' + ip4,
      });
    } else {
      let url = `http://${ip4}/ISAPI/System/deviceInfo`;

      const digestAuth = new AxiosDigestAuth({
        username: result.login_username,
        password: result.login_password,
      });

      const response = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        url: url,
      });
      var json = convert.xml2js(response.data, { compact: true, spaces: 4 }).DeviceInfo;

      const deviceInfo = {
        deviceName: json.deviceName._text,
        deviceID: json.deviceID._text,
        model: json.model._text,
        serialNumber: json.serialNumber._text,
        macAddress: json.macAddress._text,
        firmwareVersion: json.firmwareVersion._text,
        firmwareReleasedDate: json.firmwareReleasedDate._text,
        encoderVersion: json.encoderVersion._text,
        encoderReleasedDate: json.encoderReleasedDate._text,
        deviceType: json.deviceType._text,
        telecontrolID: json.telecontrolID._text,
      };

      return res.status(200).json({
        success: true,
        result: deviceInfo,
        message: 'we found this document by this ip: ' + ip4,
      });

      // Return success resposne
    }
  } catch (error) {
    // Server Error
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
      error: error,
    });
  }
};

module.exports = mobileDeviceInfo;
