const mongoose = require('mongoose');
const Server = mongoose.model('Server');
const Hub = mongoose.model('Hub');
const Switch = mongoose.model('Switch');
const Nvr = mongoose.model('Nvr');
const Ups = mongoose.model('Ups');

const ping = require('ping');

const mobileCountPingAll = async (req, res) => {
  let params = req.query;
  let search = { $and: [] };

  for (let param in params) {
    if (param != 'isReport') {
      search.$and.push({ [param]: { $regex: new RegExp(params[param], 'i') } });
    }
    if (param == 'isReport') {
      search.$and.push({
        isReport: params[param],
      });
    }
  }

  if (search.$and.length == 0) {
    search = {};
  }

  try {
    const sort = 'asc';
    // Find document by id
    const servers = await Server.find(search)
      .where('removed', false)
      .sort({ location: sort })
      .populate('createdBy', 'name');

    const switchs = await Switch.find(search)
      .where('removed', false)
      .sort({ location: sort })
      .populate('createdBy', 'name');

    const hubs = await Hub.find(search)
      .where('removed', false)
      .sort({ location: sort })
      .populate('createdBy', 'name');

    const upss = await Ups.find(search)
      .where('removed', false)
      .sort({ location: sort })
      .populate('createdBy', 'name');

    const nvrs = await Nvr.find(search)
      .where('removed', false)
      .sort({ location: sort })
      .populate('createdBy', 'name');

    let result = [];

    let server_connect = 0;
    let server_disconnect = 0;
    servers.forEach(async (item) => {
      await ping.promise.probe(item.ip4).then(function (data) {
        if (data.alive) {
          server_connect++;
        } else {
          server_disconnect++;
        }
      });
      if (server_connect + server_disconnect == servers.length) {
        result.push({
          type: 'server',
          connect: server_connect,
          disconnect: server_disconnect,
          total: servers.length,
        });
      }
    });
    let switch_connect = 0;
    let switch_disconnect = 0;
    switchs.forEach(async (item) => {
      await ping.promise.probe(item.ip4).then(function (data) {
        if (data.alive) {
          switch_connect++;
        } else {
          switch_disconnect++;
        }
      });
      if (switch_connect + switch_disconnect == switchs.length) {
        result.push({
          type: 'switch',
          connect: switch_connect,
          disconnect: switch_disconnect,
          total: switchs.length,
        });
      }
    });
    let ups_connect = 0;
    let ups_disconnect = 0;
    upss.forEach(async (item) => {
      await ping.promise.probe(item.ip4).then(function (data) {
        if (data.alive) {
          ups_connect++;
        } else {
          ups_disconnect++;
        }
      });
      if (ups_connect + ups_disconnect == upss.length) {
        result.push({
          type: 'ups',
          connect: ups_connect,
          disconnect: ups_disconnect,
          total: upss.length,
        });
      }
    });
    let hub_connect = 0;
    let hub_disconnect = 0;
    hubs.forEach(async (item) => {
      await ping.promise.probe(item.ip4).then(function (data) {
        if (data.alive) {
          hub_connect++;
        } else {
          hub_disconnect++;
        }
      });
      if (hub_connect + hub_disconnect == hubs.length) {
        result.push({
          type: 'hub',
          connect: hub_connect,
          disconnect: hub_disconnect,
          total: hubs.length,
        });
      }
    });
    let nvr_connect = 0;
    let nvr_disconnect = 0;
    nvrs.forEach(async (item) => {
      await ping.promise.probe(item.ip4).then(function (data) {
        if (data.alive) {
          nvr_connect++;
        } else {
          nvr_disconnect++;
        }
      });
      if (nvr_connect + nvr_disconnect == nvrs.length) {
        result.push({
          type: 'nvr',
          connect: nvr_connect,
          disconnect: nvr_disconnect,
          total: nvrs.length,
        });
      }
      if (result.length == 5) {
        return res.status(200).json({
          success: true,
          result: result,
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

module.exports = mobileCountPingAll;
