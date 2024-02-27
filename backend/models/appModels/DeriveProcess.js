const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const deviceProcessSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  uuid: {
    type: String,
    trim: true,
  },
  ip4: {
    type: String,
    trim: true,
  },
  cpu: { type: Number, nullable: true },
  memory: { type: Number, nullable: true },
  disk: { type: Number, nullable: true },
  network: { type: Number, nullable: true },
  gpu: { type: Number, nullable: true },

  updated: {
    type: Date,
    default: Date.now,
  },
  created: {
    type: Date,
    default: Date.now,
  },
});

deviceProcessSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('DeviceProcess', deviceProcessSchema);
