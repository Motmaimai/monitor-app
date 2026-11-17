const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const nvrChannelLog = new mongoose.Schema({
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

nvrChannelLog.index({ nvrId: 1, createdAt: -1 });
// Sự kiện gần đây trên Dashboard (sort created desc + limit).
nvrChannelLog.index({ created: -1 }, { name: 'idx_nvr_channel_log_created' });
nvrChannelLog.index({ nvrId: 1, created: -1 }, { name: 'idx_nvr_log_device_time' });
nvrChannelLog.index({ nvrId: 1, channelId: 1, channelIp: 1, created: -1 }, { name: 'idx_nvr_log_channel_time' });
nvrChannelLog.plugin(require('mongoose-autopopulate'));
nvrChannelLog.index(
  { expiry: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 30 } 
);

module.exports = mongoose.model('NvrChannelLog', nvrChannelLog);
