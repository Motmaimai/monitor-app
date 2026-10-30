const mongoose = require('mongoose');

const Model = mongoose.model('ServerProcess');

const changeDiskToday = async (req, res) => {
  const now = new Date();

  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);

  const startYesterday = new Date(startToday);
  startYesterday.setDate(startYesterday.getDate() - 1);

  const startTomorrow = new Date(startToday);
  startTomorrow.setDate(startTomorrow.getDate() + 1);

  try {
    // Find document by id
    const result = await Model.aggregate([
      {
        $match: {
          removed: false,
          created: {
            $gte: startYesterday,
            $lt: startTomorrow,
          },
        },
      },

      // Sắp theo thời gian để $first là bản ghi đầu ngày một cách xác định (trước đây phụ thuộc thứ tự lưu trữ).
      { $sort: { created: 1 } },

      {
        $project: {
          uuid: 1,
          ip4: 1,
          created: 1,
          totalUsed: { $sum: '$disk._used' },
        },
      },

      {
        $group: {
          _id: {
            uuid: '$uuid',
            day: {
              $cond: [{ $gte: ['$created', startToday] }, 'today', 'yesterday'],
            },
          },
          used: { $first: '$totalUsed' },
          ip: { $first: '$ip4' },
        },
      },

      {
        $group: {
          _id: '$_id.uuid',
          ip: { $first: '$ip' },
          records: {
            $push: {
              day: '$_id.day',
              used: '$used',
            },
          },
        },
      },

      {
        $project: {
          uuid: '$_id',
          ip: 1,
          today: {
            $first: {
              $filter: {
                input: '$records',
                cond: { $eq: ['$$this.day', 'today'] },
              },
            },
          },
          yesterday: {
            $first: {
              $filter: {
                input: '$records',
                cond: { $eq: ['$$this.day', 'yesterday'] },
              },
            },
          },
        },
      },

      {
        $project: {
          uuid: 1,
          ip: 1,
          growBytes: {
            $subtract: ['$today.used', '$yesterday.used'],
          },
        },
      },

      { $sort: { growBytes: -1 } },
    ]);

    // If no results found, return document not found
    if (!result) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this id: ',
      });
    } else {
      // Return success resposne
      return res.status(200).json({
        success: true,
        result,
        message: 'we found this document by this id: ',
      });
    }
  } catch (error) {
    // Server Error
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
      error: error,
    });
  }
};

module.exports = changeDiskToday;
