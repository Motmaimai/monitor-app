const mongoose = require('mongoose');
const crypto = require('crypto');
const ping = require('ping');
const { DEFAULT_RULES, serverMetrics, upsMetrics, numeric } = require('../utils/monitoringRules');
const { observe, repairPending } = require('./monitoringEngine');
let running = false;
const owner = crypto.randomUUID();
const configuredReplies = Number(process.env.MONITORING_PING_REPLIES || 3);
const replies = Number.isInteger(configuredReplies) && configuredReplies >= 1 && configuredReplies <= 5 ? configuredReplies : 3;
let indexesReady = false;
let seeded = false;

async function seedRules() {
  await mongoose.model('MonitoringRule').bulkWrite(DEFAULT_RULES.map(rule => ({ updateOne: {
    filter: { ruleId: rule.ruleId }, update: { $setOnInsert: rule }, upsert: true,
  } })), { ordered: false });
}
async function run() {
  if (running || mongoose.connection.readyState !== 1) return;
  running = true;
  const Lease = mongoose.model('MonitoringLease');
  let acquired = false;
  try {
    try {
      const lease = await Lease.findOneAndUpdate({ _id: 'alert-monitor', $or: [{ until: { $lt: new Date() } }, { owner }] },
        { $set: { owner, until: new Date(Date.now() + 120000) } }, { upsert: true, new: true });
      acquired = lease?.owner === owner;
    } catch (error) { if (error.code !== 11000) throw error; }
    if (!acquired) return;
    if (!indexesReady) {
      for (const name of ['MonitoringIncident', 'MonitoringState', 'MonitoringRule', 'IncidentReceipt', 'IncidentEvent', 'MonitoringInbox', 'MonitoringAudit']) await mongoose.model(name).createIndexes();
      indexesReady = true;
    }
    if (!seeded) { await seedRules(); seeded = true; }
    await repairPending();
    const rules = await mongoose.model('MonitoringRule').find({ enabled: true }).lean();
    const evaluate = async (source, metric, target, value, sample, diagnostics, age = 0) => {
      for (const rule of rules) {
        if (rule.source !== source || rule.metric !== metric || rule.deviceType && rule.deviceType !== target.deviceType || rule.targetIp && rule.targetIp !== target.ip4) continue;
        if (metric !== 'snapshotAge' && age > rule.maxAgeSeconds) continue;
        await observe(rule, target, value, sample, diagnostics);
      }
    };
    let after;
    while (true) {
      // Renew between bounded batches. A failed/expired lease stops further probes.
      const renewed = await Lease.updateOne({ _id: 'alert-monitor', owner, until: { $gt: new Date() } }, { $set: { until: new Date(Date.now() + 120000) } });
      if (!renewed.matchedCount) break;
      const devices = await mongoose.model('Device').find({ removed: false, isAlert: true, ...(after ? { _id: { $gt: after } } : {}) }).sort({ _id: 1 }).limit(10).lean();
      if (!devices.length) break;
      after = devices[devices.length - 1]._id;
      const ips = devices.map(d => d.ip4);
      const inventoryModels = { ups: 'Ups', server: 'Server', switch: 'Switch', hub: 'Hub', nvr: 'Nvr' };
      const inventories = await Promise.all([...new Set(devices.map(d => d.type))].filter(type => inventoryModels[type]).map(async type => {
        const rows = await mongoose.model(inventoryModels[type]).find({ ip4: { $in: ips }, removed: false }).select('ip4 title hostname part').setOptions({ autopopulate: false }).lean();
        return rows.map(row => ({ ...row, type }));
      }));
      const inventory = new Map(inventories.flat().map(row => [`${row.type}:${row.ip4}`, row]));
      const partIds = inventories.flat().map(row => row.part).filter(Boolean);
      const parts = partIds.length ? await mongoose.model('Part').find({ _id: { $in: partIds }, removed: false }).select('name').lean() : [];
      const departments = new Map(parts.map(part => [String(part._id), part.name]));
      // One aggregation per source per batch; no full history loaded into RAM.
      const latest = async (model, filter, sortKey = 'ip4') => mongoose.model(model).aggregate([
        { $match: { ...filter, removed: false } }, { $sort: { [sortKey]: 1, created: -1 } },
        { $group: { _id: '$ip4', snapshot: { $first: '$$ROOT' } } },
      ]);
      const serverIps = devices.filter(device => device.type === 'server').map(device => device.ip4);
      const upsIds = inventories.flat().filter(row => row.type === 'ups').map(row => row._id);
      const [servers, ups] = await Promise.all([
        serverIps.length ? latest('ServerProcess', { ip4: { $in: serverIps } }) : [],
        upsIds.length ? latest('UpsHistory', { ups: { $in: upsIds } }, 'ups') : [],
      ]);
      const serverMap = new Map(servers.map(x => [x._id, x.snapshot]));
      const upsMap = new Map(ups.map(x => [x._id, x.snapshot]));
      const results = await Promise.allSettled(devices.map(async device => {
        if (require('net').isIP(device.ip4) !== 4) return;
        const metadata = inventory.get(`${device.type}:${device.ip4}`);
        const target = { deviceId: device._id, ip4: device.ip4, deviceType: device.type,
          deviceName: metadata?.title || metadata?.hostname || device.ip4, department: departments.get(String(metadata?.part)) || '' };
        let data;
        try { data = await ping.promise.probe(device.ip4, { timeout: 10, min_reply: replies }); }
        catch (error) {
          // Execution/DNS/collector exceptions are not proof that the device is offline.
          console.error('Alert ping collector failed', device.ip4, error.message);
        }
        if (data && typeof data.alive === 'boolean') {
          const sample = `ping:${Math.floor(Date.now() / 60000)}`;
          await evaluate('ping', 'collectorFailed', target, 0, sample, { collector: 'ping', completed: true });
          const diagnostics = { alive: data.alive, latency: numeric(data.time) ? data.time : null,
            packetLoss: data.packetLoss != null && String(data.packetLoss).trim() !== '' && Number.isFinite(Number(data.packetLoss)) ? Number(data.packetLoss) : null,
            output: String(data.output || '').slice(0, 12000) };
          // Preserve bounded legacy samples for existing connectivity charts.
          await mongoose.model('Alert').create({ ip4: device.ip4, type: device.type, ping: data, status: data.alive ? 'success' : 'error', device: device._id });
          await evaluate('ping', 'unreachable', target, data.alive ? 0 : 1, sample, diagnostics);
          if (data.alive) {
            await evaluate('ping', 'latency', target, diagnostics.latency, sample, diagnostics);
            await evaluate('ping', 'packetLoss', target, diagnostics.packetLoss, sample, diagnostics);
          }
        } else {
          await evaluate('ping', 'collectorFailed', target, 1, `ping:${Math.floor(Date.now() / 60000)}`, { reason: 'Ping collector did not return a valid result' });
        }
        const snapshot = serverMap.get(device.ip4);
        if (device.type === 'server' && snapshot && Number.isFinite(+new Date(snapshot.created)) && +new Date(snapshot.created) <= Date.now() + 300000) {
          const age = Math.max(0, (Date.now() - new Date(snapshot.created)) / 1000);
          await evaluate('server', 'snapshotAge', target, age, `age:${Math.floor(Date.now() / 60000)}`, { lastSnapshotAt: snapshot.created, ageSeconds: age });
          for (const metric of serverMetrics(snapshot)) {
            await evaluate('server', metric.metric, { ...target, deviceName: snapshot.hostname || target.deviceName, resourceId: metric.resourceId }, metric.value, String(snapshot._id),
              { value: metric.value, observedAt: snapshot.created, resource: metric.resourceId }, age);
          }
        }
        const power = upsMap.get(device.ip4);
        if (device.type === 'ups' && power && Number.isFinite(+new Date(power.created)) && +new Date(power.created) <= Date.now() + 300000) {
          const age = Math.max(0, (Date.now() - new Date(power.created)) / 1000);
          const metrics = upsMetrics(power);
          await evaluate('ups', 'battery', target, metrics.battery, String(power._id), { value: metrics.battery, unit: '%', observedAt: power.created }, age);
          await evaluate('ups', 'load', target, metrics.load, String(power._id), { value: metrics.load, unit: '%', observedAt: power.created }, age);
        }
      }));
      for (const result of results) if (result.status === 'rejected') console.error('Alert evaluation failed', result.reason?.message);
    }
  } catch (error) { console.error('Alert monitoring failed', error.message); }
  finally {
    if (acquired) await Lease.deleteOne({ _id: 'alert-monitor', owner }).catch(() => {});
    running = false;
  }
}
module.exports = { run, seedRules };
