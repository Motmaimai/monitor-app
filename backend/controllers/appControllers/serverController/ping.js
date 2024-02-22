const mongoose = require('mongoose');
const Model = mongoose.model('Server');
const ping = require('ping');

const pingServer = async (req, res) => {
  try {
    // Find document by id
    const result = await Model.findOne({ _id: req.params.id, removed: false }).populate(
      'createdBy',
      'name'
    );

    // If no results found, return document not found
    if (!result) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this id: ' + req.params.id,
      });
    } else {
      // Return success resposne
      ping.sys.probe(result.ip4, function (isAlive) {
        var msg = isAlive ? 'host ' + result.ip4 + ' is alive' : 'host ' + result.ip4 + ' is dead';
        return res.status(200).json({
          success: true,
          result: isAlive,
          message: msg,
        });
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

module.exports = pingServer;
