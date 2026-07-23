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
      // 2. Project tháng và năm
      {
        $project: {
          name: 1,
          usedSpace: 1,
          month: { $month: '$created' },
          year: { $year: '$created' },
          date: '$created'
        }
      },
      // 3. Group theo bảng và tháng/năm để tính dung lượng tăng trưởng
      // (Giả định: tăng trưởng = giá trị cuối tháng - giá trị đầu tháng)
      {
        $sort: { date: 1 }
      },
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
      // 4. Sort theo tháng và dung lượng giảm dần
      { $sort: { year: -1, month: -1, growBytes: -1 } },
      // 5. Group lại theo tháng để lấy Top 10 mỗi tháng
      {
        $group: {
          _id: { month: '$month', year: '$year' },
          topTables: { $push: { name: '$name', growBytes: '$growBytes' } }
        }
      },
      {
        $project: {
          period: { $concat: [{ $toString: '$_id.month' }, '/', { $toString: '$_id.year' }] },
          top10: { $slice: ['$topTables', 10] } // Lấy 10 bảng đầu mỗi tháng
        }
      },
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