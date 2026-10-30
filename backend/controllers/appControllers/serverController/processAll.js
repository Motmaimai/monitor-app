const mongoose = require('mongoose');
const Model = mongoose.model('Server');
const ServerProcess = mongoose.model('ServerProcess');

// Bản ghi tài nguyên mới nhất của từng server.
// Trước đây dùng $lookup + $unwind toàn bộ lịch sử serverprocesses rồi mới $group lấy bản đầu,
// chi phí tăng theo số snapshot (mỗi server 24 bản ghi/ngày). Nay mỗi server chỉ đọc 1 bản ghi
// qua index { ip4: 1, created: -1 }. Định dạng kết quả giữ nguyên: { _id, ip4, title, location, process }.
const processAll = async (req, res) => {
  try {
    const servers = await Model.find({ removed: false })
      .select('_id ip4 title location')
      .sort({ location: 1 })
      .lean();

    const latest = await Promise.all(
      servers.map((server) =>
        !server.ip4
          ? null
          : ServerProcess.findOne({ ip4: server.ip4, removed: false })
              .select('-topProcesses')
              .sort({ created: -1 })
              .lean()
      )
    );

    const data = [];
    servers.forEach((server, i) => {
      // Giữ hành vi cũ: server chưa có dữ liệu tài nguyên thì không trả về.
      if (!latest[i]) return;
      data.push({
        _id: server._id,
        ip4: server.ip4,
        title: server.title,
        location: server.location,
        process: latest[i],
      });
    });

    return res.status(200).json({
      success: true,
      result: data,
      message: 'success',
    });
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

module.exports = processAll;
