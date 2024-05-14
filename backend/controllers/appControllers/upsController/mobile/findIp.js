const { stringConnect, timeToMinutes, switchReason, switchYesFail } = require('@/utils/helpers');
const mongoose = require('mongoose');
const Model = mongoose.model('Ups');

const mobileFindIp = async (req, res) => {
  try {
    // Find document by id
    const result = await Model.findOne({ ip4: req.params.ip4, removed: false });
    let transfer = {
      _id: result.__id,
      removed: result.removed,
      uuid: result.uuid,
      ip4: result.ip4,

      title: result.title,
      location: result.location,
      part: result.part,
      mib_tree: result.mib_tree,
      read_community: result.read_community,
      write_community: result.write_community,
      version: result.version,

      battery_capacity: stringConnect(result.battery.capacity / 10, '%'),
      battery_temperature: stringConnect(result.battery.temperature / 10, '°C'),
      battery_runtime: timeToMinutes(result.battery.runtime),
      battery_replace: switchReason(result.battery.replace),

      diagnostics_comms: switchYesFail(result.diagnostics.comms),
      diagnostics_test_result: switchYesFail(result.diagnostics.test_result),
      diagnostics_test_date: result.diagnostics.test_date,

      input_voltage: stringConnect(result.input.voltage, 'VAC'),
      input_frequency: stringConnect(result.input.frequency, 'Hz'),
      input_reason: switchReason(result.input.reason),

      output_voltage: stringConnect(result.output.voltage, 'VAC'),
      output_frequency: stringConnect(result.output.frequency, 'Hz'),
      output_load: stringConnect(result.output.load, '%'),
      output_current: stringConnect(result.output.current, 'Amps'),

      type: result.type,
      isReport: result.isReport,

      updated: result.updated,
      created: result.created,
    };

    // If no results found, return document not found
    if (!result) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this ip: ' + req.params.ip4,
      });
    } else {
      // Return success resposne
      return res.status(200).json({
        success: true,
        result: transfer,
        message: 'We found this document by this ip: ' + req.params.ip4,
      });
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

module.exports = mobileFindIp;
