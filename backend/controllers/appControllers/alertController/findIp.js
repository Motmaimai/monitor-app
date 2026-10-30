const mongoose = require('mongoose');
const Model = mongoose.model('Alert');

const findIp = async (req, res) => {
  const page = req.query.page || 1;
  const limit = parseInt(req.query.items) || 1000;
  const skip = page * limit - limit;

  try {
    // Find document by id
    const result = await Model.find({ ip4: req.params.ip4, removed: false })
      .skip(skip)
      .limit(limit)
      .sort({
        created: 'desc',
      })
      // Chỉ lấy trường giao diện dùng (lịch sử ping 24h = 1440 bản ghi/thiết bị)
      .select('status created ping.alive ping.time ping.output')
      .lean();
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
