const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const databaseHistorySchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  dateCheck: {
    type: String,
    trim: true,
  },
  table: {
    type: String,
    trim: true,
  },
  tableBefore: {
    type: mongoose.Schema.ObjectId,
    ref: 'TableHistory',
    autopopulate: true,
  },
  tableAfter: {
    type: mongoose.Schema.ObjectId,
    ref: 'TableHistory',
    autopopulate: true,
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

databaseHistorySchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('DatabaseHistory', databaseHistorySchema);
