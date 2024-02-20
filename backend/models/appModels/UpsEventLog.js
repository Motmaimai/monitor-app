const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const offerSchema = new mongoose.Schema({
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

offerSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('UpsEventLog', offerSchema);
