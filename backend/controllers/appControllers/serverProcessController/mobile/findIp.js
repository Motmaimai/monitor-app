const { formatPercent, formatSizeUnits } = require('@/utils/helpers');
const mongoose = require('mongoose');

const Model = mongoose.model('ServerProcess');

const mobileFindIp = async (req, res) => {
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
      let transfer = {
        _id: result.__id,
        removed: result.removed,
        uuid: result.uuid,
        ip4: result.ip4,
        cpu_load: formatPercent(result.cpu.currentLoad),
        cpu_cores: result.cpu.cores,
        cpu_sockets: result.cpu.sockets,
        memory_usage: formatSizeUnits(result.memory.usage),
        memory_total: formatSizeUnits(result.memory.total),
        disk: result.disk?.map((value) => {
          return {
            filesystem: value._filesystem,
            blocks: formatSizeUnits(value._blocks),
            used: formatSizeUnits(value._used),
            available: formatSizeUnits(value._available),
            capacity: value._capacity,
            mounted: value._mounted,
          };
        }),
        updated: result.updated,
        created: result.created,
      };
      // Return success resposne
      return res.status(200).json({
        success: true,
        result: transfer,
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

module.exports = mobileFindIp;
