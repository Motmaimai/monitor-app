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
      ping.promise
        .probe(item.ip4, {
          timeout: 10,
        })
        .then(async function (data) {
          const update = await Model.findOneAndUpdate(
            { _id: item._id, removed: false },
            {
              ping: data,
            },
            {
              new: true, // return the new result instead of the old one
              runValidators: true,
            }
          ).exec();
        });
    });
    return res.status(200).json({
      success: true,
      result: servers.map((data) => {
        return {
          status: data.ping?.alive,
          time: data.ping?.alive ? data.ping.time : 0,
          title: data.title,
          ip4: data.ip4,
          _id: data._id,
          location: data.location,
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

module.exports = mobilePingAllServer;
