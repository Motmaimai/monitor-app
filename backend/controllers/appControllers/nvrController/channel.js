const mongoose = require('mongoose');
const Model = mongoose.model('Nvr');
const axios = require('axios');
const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');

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
      let url = `http://${ip4}/ISAPI/ContentMgmt/InputProxy/channels`;

      const digestAuth = new AxiosDigestAuth({
        username: result.login_username,
        password: result.login_password,
      });

      const response = await digestAuth.request({
        headers: { Accept: 'application/json' },
        method: 'GET',
        url: url,
      });
      var json = convert.xml2js(response.data, { compact: true, spaces: 4 }).InputProxyChannelList
        .InputProxyChannel;
      let channels = [];
      json.forEach((element) => {
        let object = {
          id: element.id?._text,
          name: element.name?._text,
          sourceInputPortDescriptor: {
            proxyProtocol: element.sourceInputPortDescriptor.proxyProtocol?._text,
            addressingFormatType: element.sourceInputPortDescriptor.addressingFormatType?._text,
            ipAddress: element.sourceInputPortDescriptor.ipAddress?._text,
            managePortNo: element.sourceInputPortDescriptor.managePortNo?._text,
            srcInputPort: element.sourceInputPortDescriptor.srcInputPort?._text,
            userName: element.sourceInputPortDescriptor.userName?._text,
            streamType: element.sourceInputPortDescriptor.streamType?._text,
          },
          certificateValidationEnabled: element.certificateValidationEnabled?._text,
          defaultAdminPortEnabled: element.defaultAdminPortEnabled?._text,
          enableAnr: element.enableAnr?._text,
          enableTiming: element.enableTiming?._text,
        };
        channels.push(object);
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
