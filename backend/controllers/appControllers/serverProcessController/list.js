const mongoose = require('mongoose');

const Model = mongoose.model('ServerProcess');

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const RESERVED = ['page', 'items', 'created', 'time'];

// Danh sách phân trang riêng cho server-process (thay cho paginatedList chung).
// Khác biệt duy nhất: ip4 là địa chỉ đầy đủ thì so khớp chính xác thay vì regex không neo.
//  - Đúng hơn: trước đây ip4=10.0.0.1 khớp cả 10.0.0.10, 10.0.0.100... (lẫn dữ liệu server khác).
//  - Nhanh hơn: dùng được index { ip4: 1, created: -1 }, không phải quét toàn collection.
// Tham số và định dạng trả về giữ nguyên như paginatedList.
const list = async (req, res) => {
  const params = req.query;
  const search = [];

  Object.keys(params).forEach((param) => {
    const value = params[param];
    if (RESERVED.includes(param)) return;
    if (value == null || value === 'undefined' || value === 'null' || value === '') return;
    if (param === 'ip4' && IPV4.test(value)) {
      search.push({ ip4: value });
    } else {
      search.push({ [param]: { $regex: new RegExp(value, 'i') } });
    }
  });

  if (Array.isArray(params.created)) {
    const startDate = new Date(parseInt(params.created[0]));
    const endDate = new Date(parseInt(params.created[1]));
    search.push({ created: { $gte: startDate, $lte: endDate } });
  }

  if (params.time != undefined && params.time != 'undefined') {
    // Giờ trong ngày theo giờ Việt Nam (trước đây trừ 7 giờ cứng nên 0h-6h không bao giờ khớp)
    search.push({ $expr: { $eq: [{ $hour: { date: '$created', timezone: '+07:00' } }, parseInt(params.time)] } });
  }

  const filter = search.length ? { $and: search, removed: false } : { removed: false };
  const page = req.query.page || 1;
  const limit = parseInt(req.query.items) || 10;
  const skip = page * limit - limit;

  try {
    const [result, count] = await Promise.all([
      Model.find(filter).sort({ created: 'desc' }).skip(skip).limit(limit).lean(),
      Model.countDocuments(filter),
    ]);
    const pagination = { page, pages: Math.ceil(count / limit), count };

    if (count > 0) {
      return res.status(200).json({
        success: true,
        result,
        pagination,
        message: 'Successfully found all documents',
      });
    }
    return res.status(203).json({
      success: true,
      result: [],
      pagination,
      message: 'Collection is Empty',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      result: [],
      message: error.message,
      error: error,
    });
  }
};

module.exports = list;
