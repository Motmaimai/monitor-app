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

upsHistorySchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('UpsHistory', upsHistorySchema);
