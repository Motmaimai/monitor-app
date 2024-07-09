const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const deviceSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ip4: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['ups', 'switch', 'server', 'device', 'hub', 'nvr'],
  },
  isAlert: {
    type: Boolean,
    default: true,
  },
  status: {
    type: Boolean,
    default: true,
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

deviceSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Device', deviceSchema);
