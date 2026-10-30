const mongoose = require('mongoose');

const Model = mongoose.model('TableHistory');

const MAX_ITEMS = 1000;
const FIELDS = ['dateCheck', 'fileCheck', 'name', 'numberRow', 'totalSpace', 'usedSpace'];

// Nhận nhiều dòng tracking_tables trong 1 request (thay cho hàng trăm request /create).
// Dữ liệu lưu giống hệt /create nên các API checkCapacity, topTableChange... không đổi.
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
    const docs = items.map((item) => {
      const doc = {};
      FIELDS.forEach((f) => {
        if (item[f] !== undefined) doc[f] = item[f];
      });
      return doc;
    });
    const result = await Model.insertMany(docs, { ordered: false });

    return res.status(200).json({
      success: true,
      result: { inserted: result.length },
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
