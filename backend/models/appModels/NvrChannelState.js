const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const nvrChannelState = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  nvrId: { type: mongoose.Schema.Types.ObjectId, ref: 'Nvr', required: true },
  nvrIp: {
    type: String,
    trim: false,
  },
  channelId: {
    type: String,
    trim: false,
  },
  channelName: {
    type: String,
    trim: false,
  },
  channelIp: {
    type: String,
    trim: false,
  },
  snapshot: {
    type: String,
    default: null,
  },
  status: {
    type: Boolean,
    trim: false,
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

nvrChannelState.index({ nvrId: 1, createdAt: -1 });
nvrChannelState.plugin(require('mongoose-autopopulate'));

module.exports = mongoose.model('NvrChannelState', nvrChannelState);
