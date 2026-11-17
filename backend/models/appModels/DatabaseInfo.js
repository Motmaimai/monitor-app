const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const databaseInfoSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  tableName: {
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

databaseInfoSchema.index({ tableName: 1, removed: 1 }, { name: 'idx_database_info_table' });
databaseInfoSchema.index({ removed: 1, updated: -1 }, { name: 'idx_database_info_updated' });

databaseInfoSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('DatabaseInfo', databaseInfoSchema);
