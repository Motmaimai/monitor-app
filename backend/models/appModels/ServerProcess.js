const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const serverProcessSchema = new mongoose.Schema({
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
  disk: { type: Object, nullable: true },

  updated: {
    type: Date,
    default: Date.now,
  },
  created: {
    type: Date,
    default: Date.now,
  },
});

serverProcessSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('ServerProcess', serverProcessSchema);
