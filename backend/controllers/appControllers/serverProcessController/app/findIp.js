const mongoose = require('mongoose');

const Model = mongoose.model('ServerProcess');

const findIpApp = async (req, res) => {
  try {
    // Find document by id
    const result = await Model.findOne({ ip4: req.params.ip4, removed: false }).sort({
      created: 'desc',
    });
    // If no results found, return document not found
    if (!result) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this id: ' + req.params.ip4,
      });
    } else {
      // Return success resposne
      return res.status(200).json({
        success: true,
        result: {
          cpu_capacity: result.cpu.capacity,
          cpu_usage: result.cpu.usage,
          memory_capacity: result.memory.capacity,
          memory_usage: result.memory.usage,
          disk_c_capacity: result.disk[0]._blocks,
          disk_c_usage: result.disk[0]._used,
          disk_d_capacity: result.disk[1]._blocks,
          disk_d_usage: result.disk[1]._used,
        },
        message: 'we found this document by this id: ' + req.params.ip4,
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

module.exports = findIpApp;
