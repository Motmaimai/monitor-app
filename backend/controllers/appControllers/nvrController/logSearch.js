const mongoose = require('mongoose');
const Nvr = mongoose.model('Nvr');
const NvrChannelLog = mongoose.model('NvrChannelLog');

const logSearch = async (req, res) => {
  try {
    const { ip4 } = req.params;
    // Lấy thêm channelId và channelIp từ query
    let { startTime, endTime, channelId, channelIp } = { ...req.body, ...req.query };
    
    const now = new Date();
    if (!startTime) {
      // Ngày đầu tiên của tháng hiện tại: 00:00:00
      startTime = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    }
    if (!endTime) {
      // Ngày cuối cùng của tháng hiện tại: 23:59:59
      endTime = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    
    // ... (Giữ nguyên phần kiểm tra isNaN của bạn)
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ 
        success: false, 
        message: 'Định dạng thời gian không hợp lệ.' 
      });
    }

    const nvr = await Nvr.findOne({ ip4: ip4, removed: false });
    if (!nvr) return res.status(404).json({ success: false, message: 'NVR không tồn tại' });

    // 2. Định nghĩa điều kiện tìm kiếm linh hoạt
    const query = {
      nvrId: nvr._id,
      created: { $gte: start, $lte: end }
    };

    // Nếu người dùng truyền channelId hoặc channelIp thì thêm vào filter
    if (channelId) query.channelId = channelId;
    if (channelIp) query.channelIp = channelIp;

    // 3. Truy vấn từ MongoDB
    const result = await NvrChannelLog.find(query)
      .sort({ created: -1 })
      .lean();

    return res.status(200).json({ 
      success: true, 
      result: result 
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = logSearch;