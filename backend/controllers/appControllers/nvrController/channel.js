const mongoose = require('mongoose');
const Model = mongoose.model('Nvr');
const axios = require('axios');
const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');
const { switchTrueFalse } = require('@/utils/helpers');

const channel = async (req, res) => {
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
      let url_info_channel = `http://${ip4}/ISAPI/ContentMgmt/InputProxy/channels`; // info channel
      let url_status_channel = `http://${ip4}/ISAPI/ContentMgmt/InputProxy/channels/status`; // status channel

      const digestAuth = new AxiosDigestAuth({
        username: result.login_username,
        password: result.login_password,
      });

      const response_info_channel = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        timeout: 15000,
        url: url_info_channel,
      });
      var json_info_channel = convert.xml2js(response_info_channel.data, {
        compact: true,
        spaces: 4,
      }).InputProxyChannelList.InputProxyChannel;

      const response_status_channel = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        timeout: 15000,
        url: url_status_channel,
      });
      var json_status_channel = convert.xml2js(response_status_channel.data, {
        compact: true,
        spaces: 4,
      }).InputProxyChannelStatusList.InputProxyChannelStatus;

      const asArray = (value) => value == null ? [] : Array.isArray(value) ? value : [value];
      let info_channels = [];

      asArray(json_info_channel).forEach((element) => {
        let object = {
          id: element.id?._text,
          name: element.name?._text,
          sourceInputPortDescriptor: {
            proxyProtocol: element.sourceInputPortDescriptor?.proxyProtocol?._text,
            addressingFormatType: element.sourceInputPortDescriptor?.addressingFormatType?._text,
            ipAddress: element.sourceInputPortDescriptor?.ipAddress?._text,
            managePortNo: element.sourceInputPortDescriptor?.managePortNo?._text,
            srcInputPort: element.sourceInputPortDescriptor?.srcInputPort?._text,
            userName: element.sourceInputPortDescriptor?.userName?._text,
            streamType: element.sourceInputPortDescriptor?.streamType?._text,
            deviceID: element.sourceInputPortDescriptor?.deviceID?._text,
          },
          certificateValidationEnabled: element.certificateValidationEnabled?._text,
          defaultAdminPortEnabled: element.defaultAdminPortEnabled?._text,
          enableAnr: element.enableAnr?._text,
          enableTiming: element.enableTiming?._text,
        };
        info_channels.push(object);
      });

      let status_channels = [];

      asArray(json_status_channel).forEach((element) => {
        let object = {
          id: element.id?._text,
          sourceInputPortDescriptor: {
            proxyProtocol: element.sourceInputPortDescriptor?.proxyProtocol?._text,
            addressingFormatType: element.sourceInputPortDescriptor?.addressingFormatType?._text,
            ipAddress: element.sourceInputPortDescriptor?.ipAddress?._text,
            managePortNo: element.sourceInputPortDescriptor?.managePortNo?._text,
            srcInputPort: element.sourceInputPortDescriptor?.srcInputPort?._text,
            userName: element.sourceInputPortDescriptor?.userName?._text,
            streamType: element.sourceInputPortDescriptor?.streamType?._text,
            deviceID: element.sourceInputPortDescriptor?.deviceID?._text,
          },
          online: switchTrueFalse(element.online?._text),
          streamingProxyChannelIdList: {
            streamingProxyChannelId:
              element.streamingProxyChannelIdList?.streamingProxyChannelId?._text,
          },
          relatedIOProxy: {
            inputProxyPortIdList: element.relatedIOProxy?.inputProxyPortIdList?._text,
            outputProxyPortIdList: element.relatedIOProxy?.outputProxyPortIdList?._text,
          },
          chanDetectResult: element.chanDetectResult?._text,
        };
        status_channels.push(object);
      });

      const channels = info_channels.map((data) => {
        let status = status_channels.find((element) => {
          return element.id == data.id;
        });
        return {
          info: data,
          status: status,
        };
      });

      return res.status(200).json({
        success: true,
        result: channels,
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

module.exports = channel;
