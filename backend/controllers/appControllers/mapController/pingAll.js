const mongoose = require('mongoose');
const Model = mongoose.model('Map');
const ping = require('ping');
const { withPingMeta } = require('@/utils/pingMeta');

const pingAllMap = async (req, res) => {
  try {
    // Find document by id
    const map = await Model.findOne({ key: req.params.key, removed: false });
    if (!map) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this key: ' + req.params.key,
      });
    }

    // Ping nền, chỉ cập nhật trường ping của đúng point (point.$.ping).
    // Trước đây ghi đè cả mảng point sau khi ping xong, nên toạ độ vừa chỉnh sửa
    // trong lúc đang ping sẽ bị trả về giá trị cũ.
    map.point.forEach(function (host) {
      ping.promise.probe(host.ip4).then(function (data) {
        return Model.updateOne(
          { _id: map._id, 'point._id': host._id },
          { $set: { 'point.$.ping': withPingMeta(data, host.ping) } }
        ).exec();
      });
    });

    return res.status(200).json({
      success: true,
      result: map.point.map((data) => {
        return {
          status: data.ping?.alive,
          time: data.ping?.time,
          title: data.title,
          ip4: data.ip4,
          x: data.x,
          y: data.y,
          type: data.type,
          checkedAt: data.ping?.checkedAt,
          lastAliveAt: data.ping?.lastAliveAt,
        };
      }),
      message: 'All document result ',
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

module.exports = pingAllMap;
