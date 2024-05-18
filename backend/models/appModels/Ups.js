const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const upsSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  ping: {
    type: Object,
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
  model: {
    type: String,
    trim: true,
  },
  part: {
    type: mongoose.Schema.ObjectId,
    ref: 'Part',
    required: true,
    autopopulate: true,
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
  login_url: {
    type: String,
    required: false,
  },
  pref_language: {
    type: String,
    required: false,
  },
  login_username: {
    type: String,
    required: false,
  },
  login_password: {
    type: String,
    required: false,
  },
  login_submit: {
    type: String,
    required: false,
  },

  type: {
    type: String,
    required: false,
  },
  battery: {
    type: Object,
    required: false,
  },
  input: {
    type: Object,
    required: false,
  },
  output: {
    type: Object,
    required: false,
  },
  diagnostics: {
    type: Object,
    required: false,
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

upsSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Ups', upsSchema);
