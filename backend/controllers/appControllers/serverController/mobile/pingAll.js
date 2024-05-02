const mongoose = require('mongoose');
const Model = mongoose.model('Server');
const ping = require('ping');

const mobilePingAllServer = async (req, res) => {
  let params = req.query;
  let search = { $and: [] };

  for (let param in params) {
    if (param != 'isReport' && param != 'isHost') {
      search.$and.push({ [param]: { $regex: new RegExp(params[param], 'i') } });
    }
    if (param == 'isReport') {
      search.$and.push({
        isReport: params[param],
      });
    }
    if (param == 'isHost') {
      search.$and.push({
        isHost: params[param],
      });
    }
  }

  if (search.$and.length == 0) {
    search = {};
  }

  try {
    const sort = 'asc';
    // Find document by id
    const servers = await Model.find(search)
      .where('removed', false)
      .sort({ location: sort })
      .populate('createdBy', 'name');

    let result = [];

    servers.forEach(async (item) => {
      ping.promise.probe(item.ip4).then(function (data) {
        result.push({
          status: data.alive,
          time: data.alive ? data.time : 0,
          title: item.title,
          ip4: item.ip4,
          _id: item._id,
          location: item.location,
        });
        if (result.length == servers.length) {
          return res.status(200).json({
            success: true,
            result: result.sort((a, b) => {
              return a.time <= b.time ? 1 : -1;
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

module.exports = mobilePingAllServer;
