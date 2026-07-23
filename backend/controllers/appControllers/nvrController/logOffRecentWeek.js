const mongoose = require('mongoose');
const NvrChannelLog = mongoose.model('NvrChannelLog');

const logOffRecentWeek = async (req, res) => {
  try {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const logs = await NvrChannelLog.find({
      status: false,
      created: { $gte: oneWeekAgo }
    })
    .sort({ created: -1 }) 
    .limit(50); 

    res.status(200).json({ success: true, result: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = logOffRecentWeek;