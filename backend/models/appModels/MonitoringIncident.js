const mongoose = require('mongoose');
const { Schema } = mongoose;
const schema = new Schema({
  key: { type: String, required: true },
  activeKey: String,
  ruleId: { type: String, required: true },
  resourceId: { type: String, default: '' },
  deviceId: Schema.Types.ObjectId,
  deviceName: String, ip4: String, deviceType: String, department: String,
  source: String, metric: String, message: String,
  severity: { type: String, enum: ['CRITICAL', 'WARNING', 'INFO'], required: true },
  status: { type: String, enum: ['ACTIVE', 'RECOVERED', 'CLOSED'], default: 'ACTIVE' },
  acknowledgement: { type: String, enum: ['UNACKNOWLEDGED', 'ACKNOWLEDGED'], default: 'UNACKNOWLEDGED' },
  acknowledgedBy: { type: Schema.Types.ObjectId, ref: 'Admin' }, acknowledgedAt: Date,
  assignedTo: { type: Schema.Types.ObjectId, ref: 'Admin' },
  firstDetectedAt: { type: Date, required: true }, lastDetectedAt: Date,
  recoveredAt: Date, closedAt: Date, closedBy: Schema.Types.ObjectId, downtimeMs: Number,
  occurrenceCount: { type: Number, default: 1 }, diagnostics: Schema.Types.Mixed,
  lastSequence: { type: Number, default: 0 },
}, { timestamps: true });
schema.index({ activeKey: 1 }, { unique: true, partialFilterExpression: { activeKey: { $type: 'string' } } });
schema.index({ status: 1, severity: 1, firstDetectedAt: -1 });
schema.index({ status: 1, acknowledgement: 1 });
schema.index({ ip4: 1, firstDetectedAt: -1 });
schema.index({ firstDetectedAt: -1, _id: -1 });
schema.index({ createdAt: 1 });
schema.index({ recoveredAt: -1 });
module.exports = mongoose.model('MonitoringIncident', schema);
