const mongoose = require('mongoose');
mongoose.Promise = global.Promise;

const partSchema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  name: {
    type: String,
    trim: true,
    required: true,
  },
  created: {
    type: Date,
    default: Date.now,
  },
});
partSchema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Part', partSchema);
