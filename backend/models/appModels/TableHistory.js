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
  // Only new agent imports have this key. Legacy history remains untouched.
  ingestKey: { type: String },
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
// Table detail and growth queries filter by table name and time range.
// Mỗi file tracking_tables thêm ~600 bản ghi/ngày, không có index này sẽ phải quét toàn collection.
tableHistorySchema.index({ name: 1, created: 1 }, { name: 'idx_table_history_name_created' });
tableHistorySchema.index({ fileCheck: 1, name: 1, dateCheck: 1 }, { name: 'idx_table_history_source' });
tableHistorySchema.index({ ingestKey: 1 }, { unique: true, sparse: true, name: 'idx_table_history_ingest' });
tableHistorySchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('TableHistory', tableHistorySchema);
