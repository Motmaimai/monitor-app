const mongoose = require('mongoose');
const Model = mongoose.model('Nvr');
const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');
const asArray = (value) => value == null ? [] : Array.isArray(value) ? value : [value];

module.exports = async (req, res) => {
  try {
    const device = await Model.findOne({ ip4: req.params.ip4, removed: false });
    if (!device) return res.status(404).json({ success: false, result: null, message: 'NVR not found' });
    const auth = new AxiosDigestAuth({ username: device.login_username, password: device.login_password });
    const paths = ['/ISAPI/System/deviceInfo', '/ISAPI/ContentMgmt/Storage', '/ISAPI/ContentMgmt/InputProxy/channels'];
    const responses = await Promise.allSettled(paths.map((url) => auth.request({ method: 'GET', url: `http://${device.ip4}${url}`, timeout: 15000 })));
    if (responses[0].status !== 'fulfilled') throw new Error('Device information unavailable');
    const info = convert.xml2js(responses[0].value.data, { compact: true }).DeviceInfo;
    if (!info) throw new Error('Invalid device information');
    const result = Object.fromEntries(['deviceName', 'deviceID', 'model', 'serialNumber', 'macAddress', 'firmwareVersion', 'firmwareReleasedDate',
      'encoderVersion', 'encoderReleasedDate', 'deviceType', 'telecontrolID'].map((field) => [field, info[field]?._text ?? null]));
    for (const [index, field, root, child] of [[1, 'storageNumber', 'storage', 'hddList'], [2, 'channelNumber', 'InputProxyChannelList', null]]) {
      result[field] = null;
      if (responses[index].status !== 'fulfilled') continue;
      try {
        const parsed = convert.xml2js(responses[index].value.data, { compact: true })[root];
        if (parsed) result[field] = asArray(child ? parsed[child]?.hdd : parsed.InputProxyChannel).length;
      } catch { /* Main device information is still useful if optional storage data is unavailable. */ }
    }
    return res.json({ success: true, result });
  } catch {
    return res.status(503).json({ success: false, result: null, message: 'Unable to read NVR device information' });
  }
};
