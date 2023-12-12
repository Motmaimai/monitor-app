const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const offerSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  device: {
    uuid: {
      type: String,
      trim: true,
    },
    ip4: {
      type: String,
      trim: true,
    },
  },
  createdBy: { type: mongoose.Schema.ObjectId, ref: 'Admin', required: true },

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
module.exports = mongoose.model('Device', offerSchema);
