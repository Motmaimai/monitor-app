const mongoose = require('mongoose');
const Model = mongoose.model('Ups');

const snmp = require('net-snmp');

// Replace these values with your ups details

// Use the SNMP GET operation to retrieve system information
const mobileGetInfo = async (req, res) => {
  try {
    const element = await Model.findOne({ _id: req.params.id, removed: false }).populate(
      'createdBy',
      'name'
    );
    if (!element) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this id: ' + req.params.id,
      });
    }
    const oids = [
      '1.3.6.1.4.1.318.1.1.1.2.3.1.0',
      '1.3.6.1.4.1.318.1.1.1.2.3.2.0',
      '1.3.6.1.4.1.318.1.1.1.2.2.3.0',
      '1.3.6.1.4.1.318.1.1.1.2.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.3.2.1.0',
      '1.3.6.1.4.1.318.1.1.1.3.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.3.2.5.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.1.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.2.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.3.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.8.1.0',
      '1.3.6.1.4.1.318.1.1.1.7.2.3.0',
      '1.3.6.1.4.1.318.1.1.1.7.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.1.1.1.0',
    ]; // Replace with the IP address of your ups
    const community = element.read_community; // Replace with your SNMP community string
    const target = element.ip4; // Replace with the IP address of your ups
    const session = snmp.createSession(target, community); // Create an SNMP session

    session.get(oids, async (error, varbinds) => {
      if (error) {
        session.close();
        return res.status(200).json({
          success: true,
          result: element,
          message: 'We found this document by this ip: ' + req.params.id,
        });
      }
      const current = {
        battery: {
          capacity: varbinds[0].value,
          temperature: varbinds[1].value,
          runtime: varbinds[2].value,
          replace: varbinds[3].value,
        },
        input: {
          voltage: varbinds[4].value,
          frequency: varbinds[5].value,
          reason: varbinds[6].value,
        },
        output: {
          voltage: varbinds[7].value,
          frequency: varbinds[8].value,
          load: varbinds[9].value,
          current: varbinds[10].value,
        },
        diagnostics: {
          comms: varbinds[11].value,
          test_result: varbinds[12].value,
          test_date: varbinds[13].value,
        },
        type: varbinds[14].value,
      };
      const result = await Model.findOneAndUpdate({ _id: element._id, removed: false }, current, {
        new: false, // return the new result instead of the old one
      }).exec();
      // Close the SNMP session
      session.close();
      return res.status(200).json({
        success: true,
        result,
        message: 'We found this document by this ip: ' + req.params.id,
      });
    });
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
module.exports = mobileGetInfo;
