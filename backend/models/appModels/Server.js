const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const serverSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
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
    required: true,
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
    required: true,
    autopopulate: true,
  },
  isHost: {
    type: Boolean,
    trim: true,
  },
  isReport: {
    type: Boolean,
    trim: true,
  },
  createdBy: { type: mongoose.Schema.ObjectId, ref: 'Admin' },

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
module.exports = mongoose.model('Server', serverSchema);
