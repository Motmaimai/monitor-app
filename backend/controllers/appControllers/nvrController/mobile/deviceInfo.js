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
      let url_info = `http://${ip4}/ISAPI/System/deviceInfo`;
      let url_storage = `http://${ip4}/ISAPI/ContentMgmt/Storage`;
      let url_info_channel = `http://${ip4}/ISAPI/ContentMgmt/InputProxy/channels`;

      const digestAuth = new AxiosDigestAuth({
        username: result.login_username,
        password: result.login_password,
      });

      const response_info = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        url: url_info,
      });

      const response_storage = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        url: url_storage,
      });

      const response_info_channel = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        url: url_info_channel,
      });

      var json_info = convert.xml2js(response_info.data, { compact: true, spaces: 4 }).DeviceInfo;
      var json_storage = convert.xml2js(response_storage.data, {
        compact: true,
        spaces: 4,
      }).storage.hddList.hdd;
      var json_info_channel = convert.xml2js(response_info_channel.data, {
        compact: true,
        spaces: 4,
      }).InputProxyChannelList.InputProxyChannel;

      const deviceInfo = {
        deviceName: json_info.deviceName._text,
        deviceID: json_info.deviceID._text,
        model: json_info.model._text,
        serialNumber: json_info.serialNumber._text,
        macAddress: json_info.macAddress._text,
        firmwareVersion: json_info.firmwareVersion._text,
        firmwareReleasedDate: json_info.firmwareReleasedDate._text,
        encoderVersion: json_info.encoderVersion._text,
        encoderReleasedDate: json_info.encoderReleasedDate._text,
        deviceType: json_info.deviceType._text,
        telecontrolID: json_info.telecontrolID._text,
        storageNumber: json_storage.length,
        channelNumber: json_info_channel.length,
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
