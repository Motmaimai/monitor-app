const DEFAULT_RULES = [
  ['network.unreachable', 'Device unreachable', 'ping', 'unreachable', 'eq', 1, 0, 'CRITICAL', 2, 2, 120],
  ['network.collector', 'Ping collector failed', 'ping', 'collectorFailed', 'eq', 1, 0, 'WARNING', 2, 1, 120],
  ['network.latency', 'High network latency', 'ping', 'latency', 'gte', 300, 200, 'WARNING', 3, 2, 120],
  ['network.loss', 'Packet loss', 'ping', 'packetLoss', 'gte', 50, 10, 'WARNING', 3, 2, 120],
  ['server.cpu', 'High CPU usage', 'server', 'cpu', 'gte', 95, 85, 'CRITICAL', 2, 2, 7200],
  ['server.memory', 'High memory usage', 'server', 'memory', 'gte', 95, 85, 'CRITICAL', 2, 2, 7200],
  ['server.disk', 'High disk usage', 'server', 'disk', 'gte', 95, 90, 'CRITICAL', 2, 2, 7200],
  ['server.service', 'Configured service stopped', 'server', 'serviceStopped', 'eq', 1, 0, 'CRITICAL', 2, 2, 7200],
  ['server.overdue', 'Agent snapshot overdue', 'server', 'snapshotAge', 'gte', 10800, 7200, 'WARNING', 2, 1, 86400],
  ['ups.battery', 'UPS battery low', 'ups', 'battery', 'lte', 20, 30, 'CRITICAL', 1, 1, 7200],
  ['ups.load', 'UPS overloaded', 'ups', 'load', 'gte', 95, 85, 'CRITICAL', 1, 1, 7200],
].map(([ruleId, name, source, metric, operator, threshold, recoveryThreshold, severity, failures, recoverySamples, maxAgeSeconds]) => ({
  ruleId, name, source, metric, operator, threshold, recoveryThreshold, severity,
  failures, recoverySamples, maxAgeSeconds, cooldownSeconds: 120, enabled: true, channels: ['in-app'],
}));

const numeric = value => typeof value === 'number' && Number.isFinite(value);
function transition(previous, rule, value, sample, now = new Date()) {
  if (!numeric(value) || previous.lastSample === sample) return null;
  if (['cpu', 'memory', 'disk', 'battery', 'load', 'packetLoss'].includes(rule.metric) && (value < 0 || value > 100)) return null;
  if (['latency', 'snapshotAge'].includes(rule.metric) && value < 0) return null;
  const bad = rule.operator === 'eq' ? value === rule.threshold
    : rule.operator === 'lte' ? value <= rule.threshold : value >= rule.threshold;
  const good = rule.operator === 'eq' ? value === rule.recoveryThreshold
    : rule.operator === 'lte' ? value >= rule.recoveryThreshold : value <= rule.recoveryThreshold;
  const next = { ...previous, lastSample: sample, updatedAt: now };
  if (!previous.active) {
    next.failures = bad ? (previous.failures || 0) + 1 : 0;
    next.successes = 0;
    next.firstFailureAt = bad ? previous.firstFailureAt || now : null;
    if (next.failures >= rule.failures && (!previous.lastRecoveredAt || now - new Date(previous.lastRecoveredAt) >= rule.cooldownSeconds * 1000)) next.active = true;
  } else {
    next.successes = good ? (previous.successes || 0) + 1 : 0;
    if (next.successes >= rule.recoverySamples) {
      next.active = false; next.failures = 0; next.lastRecoveredAt = now; next.firstFailureAt = null;
    }
  }
  return next;
}

function serverMetrics(snapshot) {
  const result = [];
  const push = (metric, value, resourceId = '') => { if (numeric(value)) result.push({ metric, value, resourceId }); };
  push('cpu', snapshot.cpu?.currentLoad);
  if (numeric(snapshot.memory?.usage) && snapshot.memory.total > 0) push('memory', snapshot.memory.usage / snapshot.memory.total * 100);
  for (const disk of Array.isArray(snapshot.disk) ? snapshot.disk : []) {
    // node-disk-info stores byte counts as numbers in current agents; legacy numeric
    // strings are accepted only when nonempty and finite.
    const total = Number(disk._blocks), used = Number(disk._used);
    if (disk._used != null && String(disk._used).trim() !== '' && total > 0 && Number.isFinite(used)) push('disk', used / total * 100, String(disk._mounted || disk._filesystem || 'disk'));
  }
  for (const service of Array.isArray(snapshot.services) ? snapshot.services : []) {
    // Missing service may mean collection failed; never interpret it as confirmed stopped.
    if (!service.missing && typeof service.running === 'boolean' && service.name) push('serviceStopped', service.running ? 0 : 1, service.name);
  }
  return result;
}
function upsMetrics(snapshot) {
  // Existing APC high-precision capacity OID 1.3.6.1.4.1.318.1.1.1.2.3.1.0
  // stores tenths of a percent; output load is already percent.
  return { battery: numeric(snapshot.battery?.capacity) ? snapshot.battery.capacity / 10 : null,
    load: numeric(snapshot.output?.load) ? snapshot.output.load : null };
}
module.exports = { DEFAULT_RULES, numeric, transition, serverMetrics, upsMetrics };
