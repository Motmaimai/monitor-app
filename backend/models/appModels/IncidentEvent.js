const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  eventKey: String,
  incidentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  kind: { type: String, required: true }, actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  text: String, created: { type: Date, default: Date.now },
});
schema.index({ incidentId: 1, created: -1 });
schema.index({ eventKey: 1 }, { unique: true, sparse: true });
module.exports = mongoose.model('IncidentEvent', schema);
