const mongoose = require('mongoose');
const Model = mongoose.model('Server');
const { check } = require('../../../services/serverReachability');

const pingServer = async (req, res) => {
  try {
    // Find document by id
    const result = await Model.findOne({ _id: req.params.id, removed: false });

    // If no results found, return document not found
    if (!result) {
      return res.status(200).json({
        success: true,
        result: null,
        message: 'No document found by this id: ' + req.params.id,
      });
    } else {
      // Return success resposne
      const data = await check(result, true);
      if (typeof data.alive !== 'boolean') return res.status(503).json({ success: false, result: null, message: 'Ping collector unavailable' });
        const isAlive = data.alive;
        var msg = isAlive ? 'host ' + result.ip4 + ' is alive' : 'host ' + result.ip4 + ' is dead';
        return res.status(200).json({
          success: true,
          result: isAlive,
          message: msg,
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
