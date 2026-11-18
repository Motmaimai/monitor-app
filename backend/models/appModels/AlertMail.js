const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true }, payload: Object,
  status: { type: String, enum: ['PENDING', 'SENDING', 'SENT', 'SKIPPED', 'FAILED'], default: 'PENDING' },
  attempts: { type: Number, default: 0 }, nextAttemptAt: { type: Date, default: Date.now },
  lockedBy: String, lockedUntil: Date, sentAt: Date, errorCode: String,
}, { timestamps: true });
schema.index({ status: 1, nextAttemptAt: 1, lockedUntil: 1 });
module.exports = mongoose.model('AlertMail', schema);
