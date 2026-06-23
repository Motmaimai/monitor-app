const mongoose = require('mongoose');
const Model = mongoose.model('TableHistory');
const ObjectID = require('mongodb').ObjectId;
const DatabaseHistory = mongoose.model('DatabaseHistory');

const topTableChange = async (req, res) => {
  const now = new Date();

  // 00:00 hôm nay
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);

  // 00:00 hôm qua
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startToday.getDate() - 1);

  // 00:00 ngày mai (để làm mốc kết thúc hôm nay)
  const startTomorrow = new Date(startToday);
  startTomorrow.setDate(startToday.getDate() + 1);

  const pipeline = [
    {
      $match: {
        removed: false,
        created: {
          $gte: startYesterday,
          $lt: startTomorrow,
        },
      },
    },

    {
      $project: {
        name: 1,
        usedSpace: 1,
        numberRow: 1,
        day: {
          $cond: [{ $gte: ['$created', startToday] }, 'today', 'yesterday'],
        },
      },
    },

    {
      $sort: { created: -1 },
    },

    {
      $group: {
        _id: { name: '$name', day: '$day' },
        // usedSpace: { $first: '$usedSpace' },
        usedSpace: { $sum: '$usedSpace' },
        numberRow: { $max: '$numberRow' },
      },
    },

    {
      $group: {
        _id: '$_id.name',
        records: {
          $push: {
            day: '$_id.day',
            usedSpace: '$usedSpace',
            numberRow: '$numberRow',
          },
        },
      },
    },

    {
      $project: {
        name: '$_id',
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
        name: 1,
        growBytes: {
          $cond: [
            { $and: ['$today.usedSpace', '$yesterday.usedSpace'] },
            { $subtract: ['$today.usedSpace', '$yesterday.usedSpace'] },
            0,
          ],
        },
        growRows: {
          $cond: [
            { $and: ['$today.numberRow', '$yesterday.numberRow'] },
            { $subtract: ['$today.numberRow', '$yesterday.numberRow'] },
            0,
          ],
        },
      },
    },

    { $sort: { growBytes: -1 } },
    { $limit: 10 },
  ];
  try {
    const result = await Model.aggregate(pipeline);
    return res.status(200).json({
      result,
      success: true,
      message: 'Successfully check top table change !',
    });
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

module.exports = topTableChange;
