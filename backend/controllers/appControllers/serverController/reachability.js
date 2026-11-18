const mongoose = require('mongoose');
const { check } = require('../../../services/serverReachability');
module.exports = async (req, res) => {
  if (require('net').isIP(req.params.ip4) !== 4) return res.status(400).json({ success: false, message: 'Invalid IPv4' });
  const server = await mongoose.model('Server').findOne({ ip4: req.params.ip4, removed: false }).select('_id ip4 ping').lean();
  if (!server) return res.status(404).json({ success: false, message: 'Server not found' });
  const result = await check(server, req.query.fresh === '1');
  return res.json({ success: true, result: { ...result, ip4: server.ip4 } });
};
