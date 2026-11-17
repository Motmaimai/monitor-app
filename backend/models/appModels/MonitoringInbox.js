const mongoose = require('mongoose');
const schema = new mongoose.Schema({ userId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true }, readThrough: Date, readToken: { type: String, default: 'initial' } });
module.exports = mongoose.model('MonitoringInbox', schema);
