const mongoose = require('mongoose');
const ping = require('ping');
const limit = require('p-limit')(10);
const { withPingMeta } = require('../utils/pingMeta');
const pending = new Map();

async function check(server, fresh = false) {
  const ip4 = server.ip4;
  if (require('net').isIP(ip4) !== 4) return { alive: null, time: null, collectorError: true };
  if (pending.has(ip4)) return pending.get(ip4);
  const age = Date.now() - +new Date(server.ping?.checkedAt);
  if (!fresh && age >= 0 && age < 30000) return server.ping;
  const task = limit(async () => {
    let data;
    try {
      data = await ping.promise.probe(ip4, { timeout: 2 });
      if (typeof data?.alive !== 'boolean') throw new Error('Invalid ping result');
    } catch {
      // A collector error is unknown, not a confirmed offline device.
      data = { alive: null, time: null, collectorError: true };
    }
    const result = withPingMeta(data, server.ping);
    const Model = mongoose.model('Server');
    const saved = await Model.updateMany({ ip4, removed: false,
      $or: [{ 'ping.checkedAt': { $exists: false } }, { 'ping.checkedAt': null }, { 'ping.checkedAt': { $lte: result.checkedAt } }] }, { $set: { ping: result } });
    if (!saved.matchedCount) {
      const newer = await Model.findOne({ ip4, removed: false }).sort({ 'ping.checkedAt': -1 }).select('ping').lean();
      return newer?.ping || result;
    }
    return result;
  });
  pending.set(ip4, task);
  try { return await task; } finally { if (pending.get(ip4) === task) pending.delete(ip4); }
}
module.exports = { check };
