const mongoose = require('mongoose');
const Model = mongoose.model('Map');
const ping = require('ping');

const pingAllMap = async (req, res) => {
  try {
    const sort = 'asc';
    // Find document by id
    const map = await Model.findOne({ key: req.params.key, removed: false });

    let result = [];

    map.point.forEach(function (host) {
      ping.promise.probe(host.ip4).then(function (data) {
        result.push({
          status: data.alive,
          time: data.time,
          title: host.title,
          ip4: host.ip4,
          x: host.x,
          y: host.y,
          type: host.type,
        });
        if (result.length == map.point.length) {
          return res.status(200).json({
            success: true,
            result: result.sort((a, b) => {
              return a.location >= b.location ? 1 : -1;
            }),
            message: 'All document result ',
          });
        }
      });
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
