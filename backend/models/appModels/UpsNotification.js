const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const upsNotificationSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: false,
  },
  notification: {
    type: Object,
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

upsNotificationSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('UpsNotification', upsNotificationSchema);
