const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const upsHistorySchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ip4: {
    type: String,
    trim: true,
  },
  ups: {
    type: mongoose.Schema.ObjectId,
    ref: 'Ups',
    required: true,
    autopopulate: true,
  },
  battery: {
    capacity: {
      type: Number,
      required: true,
    },
    temperature: {
      type: Number,
      required: true,
    },
    runtime: {
      type: Number,
      required: true,
    },
    replace: {
      type: Boolean,
      required: true,
    },
  },
  input: {
    voltage: {
      type: Number,
      required: true,
    },
    frequency: {
      type: Number,
      required: true,
    },
    reason: {
      type: Number,
      required: true,
    },
  },
  output: {
    voltage: {
      type: Number,
      required: true,
    },
    frequency: {
      type: Number,
      required: true,
    },
    load: {
      type: Number,
      required: true,
    },
    current: {
      type: Number,
      required: true,
    },
  },
  diagnostics: {
    comms: {
      type: Number,
      required: true,
    },
    test_result: {
      type: Number,
      required: true,
    },
    test_date: {
      type: String,
      required: true,
    },
  },
  updated: {
    type: Date,
    default: Date.now,
  },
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
upsHistorySchema.index(
  { expiry: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 30 } // TTL in seconds, adjust as necessary
);

upsHistorySchema.plugin(require('mongoose-autopopulate'));
upsHistorySchema.index({ ups: 1, created: -1 }, { name: 'idx_ups_history_device_time' });
module.exports = mongoose.model('UpsHistory', upsHistorySchema);
