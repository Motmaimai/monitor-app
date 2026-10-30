const mongoose = require('mongoose');

const Model = mongoose.model('DatabaseInfo');

const MAX_ITEMS = 1000;

// Bản batch của /database-info/upsert: cùng quy tắc (cập nhật bản ghi mới nhất theo tableName,
// chưa có thì tạo mới) nhưng chỉ dùng 1 truy vấn đọc + 1 bulkWrite cho cả file.
const upsertMany = async (req, res) => {
  const items = req.body && req.body.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ITEMS) {
    return res.status(400).json({
      success: false,
      result: null,
      message: `items must be an array of 1..${MAX_ITEMS} elements`,
    });
  }

  try {
    const names = [...new Set(items.map((i) => i.tableName).filter(Boolean))];
    const existing = await Model.find({ tableName: { $in: names }, removed: false })
      .select('_id tableName')
      .sort({ created: 'desc' })
      .lean();

    const idByName = {};
    existing.forEach((doc) => {
      if (!idByName[doc.tableName]) idByName[doc.tableName] = doc._id;
    });

    const ops = items
      .filter((i) => i.tableName)
      .map((i) => {
        const data = {
          tableName: i.tableName,
          numberRow: i.numberRow,
          totalSpace: i.totalSpace,
          usedSpace: i.usedSpace,
        };
        if (idByName[i.tableName]) {
          return { updateOne: { filter: { _id: idByName[i.tableName] }, update: { $set: data } } };
        }
        return { insertOne: { document: data } };
      });

    const result = await Model.bulkWrite(ops, { ordered: false });

    return res.status(200).json({
      success: true,
      result: { inserted: result.insertedCount, updated: result.modifiedCount },
      message: 'Successfully upserted the documents in Model',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
    });
  }
};

module.exports = upsertMany;
