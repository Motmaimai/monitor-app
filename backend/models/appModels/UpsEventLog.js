const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const upsEventLogSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ups: {
    type: mongoose.Schema.ObjectId,
    ref: 'Ups',
    required: true,
    autopopulate: true,
  },
  date: {
    type: String,
    trim: true,
  },
  time: {
    type: String,
    trim: true,
  },
  user: {
    type: String,
    trim: true,
  },
  event: {
    type: String,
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

// Sự kiện gần đây trên Dashboard (sort created desc + limit).
upsEventLogSchema.index({ created: -1 }, { name: 'idx_ups_event_log_created' });
upsEventLogSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('UpsEventLog', upsEventLogSchema);
