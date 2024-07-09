const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const databaseHistorySchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  file: {
    type: String,
    trim: true,
  },
  dateCheck: {
    type: String,
    trim: true,
  },
  tableName: {
    type: String,
    trim: true,
  },
  info: [
    {
      row: {
        type: Number,
        trim: true,
      },
      usedSpace: {
        type: Number,
        trim: true,
      },
      unusedSpace: {
        type: Number,
        trim: true,
      },
    },
  ],
  created: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('DatabaseHistory', databaseHistorySchema);
