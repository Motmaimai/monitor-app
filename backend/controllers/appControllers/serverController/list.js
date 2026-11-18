const mongoose = require('mongoose');
const paginatedList = require('../../middlewaresControllers/createCRUDController/paginatedList');
const { check } = require('../../../services/serverReachability');
module.exports = async (req, res) => {
  // Preserve the existing search/pagination contract; probe only the displayed page.
  const requested = Number(req.query.items);
  const request = { ...req, query: { ...req.query, items: Number.isInteger(requested) && requested > 0 ? Math.min(requested, 100) : 20 } };
  const response = Object.create(res);
  response.status = code => { res.status(code); return response; };
  response.json = async payload => {
    const observations = new Map();
    if (payload.success && Array.isArray(payload.result)) payload.result = await Promise.all(payload.result.map(async row => {
      const server = typeof row.toObject === 'function' ? row.toObject() : row;
      if (!observations.has(server.ip4)) observations.set(server.ip4, check(server));
      return { ...server, ping: await observations.get(server.ip4) };
    }));
    return res.json(payload);
  };
  return paginatedList(mongoose.model('Server'), request, response);
};
