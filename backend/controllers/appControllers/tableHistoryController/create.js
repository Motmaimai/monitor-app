const mongoose = require('mongoose');
const { validate, key } = require('@/utils/databaseIngest');
const Model = mongoose.model('TableHistory');

module.exports = async (req, res) => {
  let data;
  try { data = validate(req.body, true); }
  catch (error) { return res.status(400).json({ success: false, result: null, message: error.message }); }
  const ingestKey = key(data);
  const result = await Model.findOneAndUpdate({ ingestKey }, { $setOnInsert: { ...data, ingestKey } }, { upsert: true, new: true, runValidators: true });
  res.json({ success: true, result });
};
