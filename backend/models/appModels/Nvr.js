const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const nvrSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ping: {
    type: Object,
  },
  uuid: {
    type: String,
    trim: true,
  },
  ip4: {
    type: String,
    trim: true,
  },
  title: {
    type: String,
    trim: true,
    required: true,
  },
  location: {
    type: Number,
    trim: true,
  },
  part: {
    type: mongoose.Schema.ObjectId,
    ref: 'Part',
    autopopulate: true,
  },
  isReport: {
    type: Boolean,
    trim: true,
  },
  login_username: {
    type: String,
    required: false,
  },
  login_password: {
    type: String,
    required: false,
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

nvrSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Nvr', nvrSchema);
