const mongoose = require('mongoose');
const Nvr = mongoose.model('Nvr');
const NvrChannelLog = mongoose.model('NvrChannelLog');
const queries = require('@/utils/databaseQuery');

const logSearch = async (req, res) => {
  try {
    const { ip4 } = req.params;
    // Lấy thêm channelId và channelIp từ query
    let { startTime, endTime, channelId, channelIp } = { ...req.body, ...req.query };
    
    const now = new Date();
    
    if (!startTime) {
      // Lấy thời điểm cách đây 30 ngày
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(now.getDate() - 30);
      startTime = thirtyDaysAgo.toISOString();
    }
    
    if (!endTime) {
      // Lấy thời điểm hiện tại
      endTime = now.toISOString();
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    
    // ... (Giữ nguyên phần kiểm tra isNaN của bạn)
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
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
    if (channelId) query.channelId = queries.text(channelId, 'channelId');
    if (channelIp) query.channelIp = queries.text(channelIp, 'channelIp');

    // 3. Truy vấn từ MongoDB
    const paginated = req.query.page != null || req.query.items != null;
    const opts = paginated ? queries.options(req.query, ['created']) : null;
    const cursor = NvrChannelLog.find(query).select('nvrIp channelId channelName channelIp status created').sort({ created: -1, _id: -1 });
    if (opts) cursor.skip(opts.skip).limit(opts.limit);
    const [result, count] = await Promise.all([cursor.lean(), opts ? NvrChannelLog.countDocuments(query) : Promise.resolve(0)]);

    return res.status(200).json({ 
      success: true, 
      result: result,
      ...(opts ? { pagination: queries.pagination(opts, count) } : {}),
    });

  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Unable to load NVR channel history' });
  }
};

module.exports = logSearch;
