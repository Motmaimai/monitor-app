const mongoose = require('mongoose');
const Model = mongoose.model('Server');

const processAll = async (req, res) => {
  try {
    // Find document by id
    const pipeline = [
      {
        $match: { removed: false },
      },
      {
        $lookup: {
          from: 'serverprocesses',
          localField: 'ip4',
          foreignField: 'ip4',
          as: 'process',
        },
      },
      {
        $unwind: {
          path: '$process',
        },
      },
      {
        $sort: {
          'process.created': -1,
          location: 1,
        },
      },
      {
        $group: {
          _id: '$_id',
          ip4: { $first: '$$ROOT.ip4' },
          title: { $first: '$$ROOT.title' },
          location: { $first: '$$ROOT.location' },
          process: { $first: '$$ROOT.process' },
        },
      },
      {
        $project: {
          ip4: '$ip4',
          title: '$title',
          location: '$location',
          process: '$process',
        },
      },
    ];
    const data = await Model.aggregate(pipeline);
    return res.status(200).json({
      success: true,
      result: data,
      message: 'success',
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

module.exports = processAll;
