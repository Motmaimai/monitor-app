const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  ruleId: { type: String, required: true, unique: true }, name: String,
  metric: { type: String, required: true }, source: String,
  enabled: { type: Boolean, default: true }, deviceType: String, targetIp: String,
  operator: { type: String, enum: ['gte', 'lte', 'eq'], default: 'gte' },
  threshold: Number, recoveryThreshold: Number,
  failures: { type: Number, default: 2 }, recoverySamples: { type: Number, default: 2 },
  cooldownSeconds: { type: Number, default: 120 },
  severity: { type: String, enum: ['CRITICAL', 'WARNING', 'INFO'], default: 'WARNING' },
  maxAgeSeconds: { type: Number, default: 7200 },
  channels: { type: [String], default: ['in-app'] },
}, { timestamps: true });
module.exports = mongoose.model('MonitoringRule', schema);
