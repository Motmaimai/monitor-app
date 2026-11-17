const mongoose = require('mongoose');
const Model = mongoose.model('Ups');
const snmp = require('net-snmp');
const OIDS = [
  '1.3.6.1.4.1.318.1.1.1.2.3.1.0', '1.3.6.1.4.1.318.1.1.1.2.3.2.0',
  '1.3.6.1.4.1.318.1.1.1.2.2.3.0', '1.3.6.1.4.1.318.1.1.1.2.2.4.0',
  '1.3.6.1.4.1.318.1.1.1.3.2.1.0', '1.3.6.1.4.1.318.1.1.1.3.2.4.0',
  '1.3.6.1.4.1.318.1.1.1.3.2.5.0', '1.3.6.1.4.1.318.1.1.1.4.2.1.0',
  '1.3.6.1.4.1.318.1.1.1.4.2.2.0', '1.3.6.1.4.1.318.1.1.1.4.2.3.0',
  '1.3.6.1.4.1.318.1.1.1.4.2.4.0', '1.3.6.1.4.1.318.1.1.1.8.1.0',
  '1.3.6.1.4.1.318.1.1.1.7.2.3.0', '1.3.6.1.4.1.318.1.1.1.7.2.4.0',
  '1.3.6.1.4.1.318.1.1.1.1.1.1.0',
];

module.exports = async (req, res) => {
  let session;
  try {
    const device = await Model.findOne({ _id: req.params.id, removed: false });
    if (!device) return res.status(404).json({ success: false, result: null, message: 'UPS not found' });
    session = snmp.createSession(device.ip4, device.read_community, { timeout: 5000, retries: 1 });
    const values = await new Promise((resolve, reject) => session.get(OIDS, (error, bindings) => {
      if (error) return reject(error);
      if (!Array.isArray(bindings) || bindings.length !== OIDS.length || bindings.some((binding) => snmp.isVarbindError(binding))) {
        return reject(new Error('Incomplete UPS response'));
      }
      resolve(bindings.map((binding) => binding.value));
    }));
    const current = {
      battery: { capacity: values[0], temperature: values[1], runtime: values[2], replace: values[3] },
      input: { voltage: values[4], frequency: values[5], reason: values[6] },
      output: { voltage: values[7], frequency: values[8], load: values[9], current: values[10] },
      diagnostics: { comms: values[11], test_result: values[12], test_date: Buffer.isBuffer(values[13]) ? values[13].toString('utf8') : values[13] },
      type: Buffer.isBuffer(values[14]) ? values[14].toString('utf8') : values[14], updated: new Date(),
    };
    const result = await Model.findOneAndUpdate({ _id: device._id, removed: false }, { $set: current }, { new: true })
      .select('type battery input output diagnostics updated').lean();
    return res.json({ success: true, result });
  } catch {
    // A timeout is not a successful live read of cached data.
    return res.status(503).json({ success: false, result: null, message: 'Unable to read current UPS telemetry' });
  } finally {
    if (session) session.close();
  }
};
