const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const alertSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ip4: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['ups', 'switch', 'server', 'device', 'hub', 'nvr'],
  },
  status: {
    type: String,
    enum: ['success', 'info', 'warning', 'error'],
  },
  ping: {
    type: Object,
  },
  device: { type: mongoose.Schema.ObjectId, ref: 'Device' },
  isView: { type: Boolean, default: false },
  created: {
    type: Date,
    default: Date.now,
  },
  expiry: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 30, // 30 days
  },
});

alertSchema.index(
  { expiry: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 30 } // TTL in seconds, adjust as necessary
);

module.exports = mongoose.model('Alert', alertSchema);
