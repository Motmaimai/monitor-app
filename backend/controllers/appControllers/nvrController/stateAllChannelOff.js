const mongoose = require('mongoose');
const Model = mongoose.model('NvrChannelState');

const stateAllChannelOff = async (req, res) => {
  try {
    const offlineChannels = await Model.find({
      status: false,
      removed: false
    })
    .sort({ updated: -1 })
    .lean();

    return res.status(200).json({
      success: true,
      result: offlineChannels
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = stateAllChannelOff;