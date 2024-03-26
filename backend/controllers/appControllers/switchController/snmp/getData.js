const mongoose = require('mongoose');
const Model = mongoose.model('Switch');

const snmp = require('net-snmp');

// Replace these values with your switch details

// Use the SNMP GET operation to retrieve system information
const getData = async (req, res) => {
  try {
    const model = await Model.findOne({ _id: req.params.id, removed: false }).populate(
      'createdBy',
      'name'
    );

    const target = model.ip4; // Replace with the IP address of your switch
    const oid = req.params.oid; // Replace with the IP address of your switch
    const community = model.read_community; // Replace with your SNMP community string

    const session = snmp.createSession(target, community); // Create an SNMP session

    session.get([oid], (error, varbinds) => {
      if (error) {
        session.close();
        // return res.status(500).json({
        //   success: false,
        //   result: null,
        //   message: 'SNMP GET Error',
        //   error: error,
        // });
        return res.status(200).json({
          success: true,
          result: null,
          message: 'SNMP GET Error',
          error: error,
        });
      }
      // Parse and display system information
      let result = varbinds[0].value.toString();
      // Close the SNMP session
      session.close();
      return res.status(200).json({
        success: true,
        result,
        message: 'we found this document by this ip: ' + req.params.ip,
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
module.exports = getData;
