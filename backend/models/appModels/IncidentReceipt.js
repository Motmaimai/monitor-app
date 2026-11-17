const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  incidentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  read: { type: Boolean, required: true }, updatedAt: { type: Date, default: Date.now },
  readToken: { type: String, default: 'initial' },
});
schema.index({ userId: 1, incidentId: 1 }, { unique: true });
schema.index({ userId: 1, readToken: 1 });
module.exports = mongoose.model('IncidentReceipt', schema);
