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
      ping.promise.probe(host.ip4).then(async function (data) {
        host.ping = data;
        result.push(host);
        if (result.length == map.point.length) {
          const update = await Model.findOneAndUpdate(
            { _id: map._id, removed: false },
            {
              point: result,
            },
            {
              new: true, // return the new result instead of the old one
              runValidators: true,
            }
          ).exec();
        }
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
