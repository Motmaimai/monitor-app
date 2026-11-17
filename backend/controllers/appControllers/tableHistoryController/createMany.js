const mongoose = require('mongoose');

const Model = mongoose.model('TableHistory');
const { validate, key } = require('@/utils/databaseIngest');

const MAX_ITEMS = 1000;

// Nhận nhiều dòng tracking_tables trong 1 request (thay cho hàng trăm request /create).
// Keep snapshot fields unchanged; retries of a batch do not append the same rows again.
const createMany = async (req, res) => {
  const items = req.body && req.body.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ITEMS) {
    return res.status(400).json({
      success: false,
      result: null,
      message: `items must be an array of 1..${MAX_ITEMS} elements`,
    });
  }

  try {
    let docs;
    try { docs = items.map((item) => validate(item, true)); }
    catch (error) { return res.status(400).json({ success: false, result: null, message: error.message }); }
    const ops = [...new Map(docs.map((doc) => [key(doc), doc])).entries()].map(([ingestKey, doc]) => ({
      updateOne: { filter: { ingestKey }, update: { $setOnInsert: { ...doc, ingestKey } }, upsert: true },
    }));
    const result = await Model.bulkWrite(ops, { ordered: false });

    return res.status(200).json({
      success: true,
      result: { inserted: result.upsertedCount, matched: result.matchedCount },
      message: 'Successfully Created the documents in Model',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
    });
  }
};

module.exports = createMany;
