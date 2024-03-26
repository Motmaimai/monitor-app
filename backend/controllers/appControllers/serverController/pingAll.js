const mongoose = require('mongoose');
const Model = mongoose.model('Server');
const ping = require('ping');

const pingAllServer = async (req, res) => {
  try {
    const sort = 'asc';
    // Find document by id
    const servers = await Model.find({ removed: false })
      .sort({ location: sort })
      .populate('createdBy', 'name');

    let result = [];

    servers.forEach(async (item) => {
      await ping.sys.probe(item.ip4, function (isAlive) {
        result.push({
          status: isAlive,
          title: item.title,
          ip4: item.ip4,
          _id: item._id,
          location: item.location,
        });
      });
      if (result.length == servers.length) {
        return res.status(200).json({
          success: true,
          result: result.sort((a, b) => {
            return a.location >= b.location ? 1 : -1;
          }),
          message: 'All document result ',
        });
      }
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

module.exports = pingAllServer;
