const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const serverSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ping: {
    type: Object,
  },
  uuid: {
    type: String,
    trim: true,
  },
  ip4: {
    type: String,
    trim: true,
  },
  title: {
    type: String,
    trim: true,
  },
  location: {
    type: Number,
    trim: true,
  },
  manufacturer: {
    type: String,
    trim: true,
  },
  model: {
    type: String,
    trim: true,
  },
  mac: {
    type: String,
    trim: true,
  },
  serial: {
    type: String,
    trim: true,
  },
  memory: {
    type: Object,
  },
  filesystem: {
    type: Object,
  },
  os: {
    type: Object,
  },
  sku: {
    type: String,
    trim: true,
  },
  part: {
    type: mongoose.Schema.ObjectId,
    ref: 'Part',
    autopopulate: true,
  },
  // ---- Bổ sung từ server-agent v2 (tuỳ chọn) ----
  hostname: {
    type: String,
    trim: true,
  },
  cpu: {
    type: Object,
  },
  bios: {
    type: Object,
  },
  network: {
    type: Array,
  },
  agentVersion: {
    type: String,
    trim: true,
  },
  lastSeen: {
    type: Date,
  },
  isHost: {
    type: Boolean,
    trim: true,
  },
  isReport: {
    type: Boolean,
    trim: true,
  },
  updated: {
    type: Date,
    default: Date.now,
  },
  created: {
    type: Date,
    default: Date.now,
  },
});

serverSchema.plugin(require('mongoose-autopopulate'));
serverSchema.index({ ip4: 1, removed: 1 });
module.exports = mongoose.model('Server', serverSchema);
