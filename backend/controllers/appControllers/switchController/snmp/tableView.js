const mongoose = require('mongoose');
const Model = mongoose.model('Switch');

const snmp = require('net-snmp');

// Function to get and display a table view
const tableView = async (req, res) => {
  try {
    const model = await Model.findOne({ _id: req.params.id, removed: false }).populate(
      'createdBy',
      'name'
    );

    const target = model.ip4; // Replace with the IP address of your switch
    const oid = req.params.oid; // Replace with the IP address of your switch
    const community = model.read_community; // Replace with your SNMP community string

    const session = snmp.createSession(target, community); // Create an SNMP session

    session.table(oid, function (error, table) {
      let tableData = [];
      if (error) {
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
      } else {
        // Display each row in the table
        Object.keys(table).forEach((index) => {
          const row = table[index];
          tableData.push(row);
        });
      }
      // Close the SNMP session
      session.close();
      return res.status(200).json({
        success: true,
        result: tableData,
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
module.exports = tableView;
