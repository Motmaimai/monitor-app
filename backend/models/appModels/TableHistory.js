const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const tableHistorySchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  dateCheck: {
    type: String,
    trim: true,
  },
  fileCheck: {
    type: String,
    trim: true,
  },
  name: {
    type: String,
    trim: true,
  },
  numberRow: {
    type: Number,
    trim: true,
  },
  totalSpace: {
    type: Number,
    trim: true,
  },
  usedSpace: {
    type: Number,
    trim: true,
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
tableHistorySchema.index(
  {
    created: -1,
  },
  {
    name: 'idx_table_history_created',
  }
);
tableHistorySchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('TableHistory', tableHistorySchema);
