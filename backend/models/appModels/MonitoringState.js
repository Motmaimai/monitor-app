const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  version: { type: Number, default: 0 }, failures: { type: Number, default: 0 },
  successes: { type: Number, default: 0 }, lastSample: String,
  active: { type: Boolean, default: false }, lastRecoveredAt: Date,
  firstFailureAt: Date, updatedAt: Date,
  incidentId: mongoose.Schema.Types.ObjectId, pending: mongoose.Schema.Types.Mixed,
});
module.exports = mongoose.model('MonitoringState', schema);
