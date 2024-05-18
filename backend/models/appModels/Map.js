const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const mapSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  key: {
    type: String,
    trim: true,
  },
  title: {
    type: String,
    trim: true,
  },
  photo: { type: String, trim: true },
  width: {
    type: String,
    trim: true,
  },
  height: {
    type: String,
    trim: true,
  },
  point: [
    {
      title: {
        type: String,
        required: true,
      },
      ip4: {
        type: String,
        required: true,
      },
      x: {
        type: Number,
        required: true,
      },
      y: {
        type: Number,
      },
      type: {
        type: String,
        enum: ['ups', 'switch', 'server', 'device', 'hub', 'nvr'],
      },
      ping: {
        type: Object,
      },
    },
  ],
  isMobile: {
    type: Boolean,
    default: false,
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

mapSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Map', mapSchema);
