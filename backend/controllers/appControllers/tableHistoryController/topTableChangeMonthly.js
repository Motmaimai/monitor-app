const mongoose = require('mongoose');
const Model = mongoose.model('TableHistory');

const topTableChangeMonthly = async (req, res) => {
  try {
    const pipeline = [
      // 1. Lọc dữ liệu trong 12 tháng gần nhất
      {
        $match: {
          removed: false,
          created: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)) }
        }
      },

      // 2. CHUẨN HÓA THỜI GIAN & NHÓM THEO NGÀY (Gộp dung lượng RAM + dung lượng thật trong cùng ngày)
      {
        $group: {
          _id: {
            name: '$name',
            // Truncate thời gian về cấp độ Ngày (YYYY-MM-DD) để gom các bản ghi trong cùng 1 ngày lại với nhau
            dateOnly: {
              $dateToString: { format: '%Y-%m-%d', date: '$created' }
            }
          },
          totalUsedSpace: { $sum: '$usedSpace' }, // Cộng tổng dung lượng (RAM + thật) trong ngày
          originalCreated: { $min: '$created' }   // Giữ lại mốc thời gian đại diện để sort
        }
      },

      // 3. Project lại cấu trúc để phục vụ việc tính toán theo tháng
      {
        $project: {
          name: '$_id.name',
          created: '$originalCreated',
          usedSpace: '$totalUsedSpace',
          month: { $month: '$originalCreated' },
          year: { $year: '$originalCreated' }
        }
      },

      // 4. Sắp xếp theo thời gian tăng dần trước khi lấy đầu/cuối tháng
      { $sort: { created: 1 } },

      // 5. Group theo bảng và tháng/năm để tính dung lượng tăng trưởng
      {
        $group: {
          _id: { name: '$name', month: '$month', year: '$year' },
          firstSpace: { $first: '$usedSpace' },
          lastSpace: { $last: '$usedSpace' }
        }
      },
      {
        $project: {
          name: '$_id.name',
          month: '$_id.month',
          year: '$_id.year',
          growBytes: { $subtract: ['$lastSpace', '$firstSpace'] }
        }
      },

      // 6. Sort theo tháng và dung lượng giảm dần
      { $sort: { year: -1, month: -1, growBytes: -1 } },

      // 7. Group lại theo tháng để lấy Top 15 mỗi tháng
      {
        $group: {
          _id: { month: '$month', year: '$year' },
          topTables: { $push: { name: '$name', growBytes: '$growBytes' } }
        }
      },
      {
        $project: {
          period: { $concat: [{ $toString: '$_id.month' }, '/', { $toString: '$_id.year' }] },
          top15: { $slice: ['$topTables', 15] } // Lấy 15 bảng đầu mỗi tháng
        }
      },

      // 8. Sort lại kết quả trả về theo năm và tháng giảm dần
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ];

    const result = await Model.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      result,
      message: 'Successfully fetched monthly top growing tables!',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = topTableChangeMonthly;