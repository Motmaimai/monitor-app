const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const switchSchema = new mongoose.Schema({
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
  mac: {
    type: String,
    trim: true,
  },
  location: {
    type: Number,
    trim: true,
  },
  part: {
    type: mongoose.Schema.ObjectId,
    ref: 'Part',
    required: true,
    autopopulate: true,
  },
  location: {
    type: Number,
    trim: true,
  },
  mib_tree: [
    {
      oid: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        required: true,
      },
      description: {
        type: String,
      },
      config: {
        type: [],
      },
      width: {
        type: Number,
      },
      order: {
        type: Number,
      },
    },
  ],
  read_community: {
    type: String,
  },
  write_community: {
    type: String,
  },
  version: {
    type: String,
  },
  isReport: {
    type: Boolean,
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

switchSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Switch', switchSchema);
