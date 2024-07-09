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
});

module.exports = mongoose.model('Alert', alertSchema);
