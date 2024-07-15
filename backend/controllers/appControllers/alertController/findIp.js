const mongoose = require('mongoose');
const Model = mongoose.model('Alert');

const findIp = async (req, res) => {
  try {
    // Find document by id
    const result = await Model.find({ ip4: req.params.ip4, removed: false }).sort({
      created: 'desc',
    });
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
        result,
        message: 'we found this document by this ip: ' + req.params.ip4,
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

module.exports = findIp;
