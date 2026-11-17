const mongoose = require('mongoose');
const schema = new mongoose.Schema({ actorId: mongoose.Schema.Types.ObjectId, ruleId: String, before: Object, after: Object, created: { type: Date, default: Date.now } });
schema.index({ ruleId: 1, created: -1 });
module.exports = mongoose.model('MonitoringAudit', schema);
