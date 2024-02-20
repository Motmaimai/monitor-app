const mongoose = require('mongoose');

const Model = mongoose.model('UpsEventLog');

const list = async (req, res) => {
  const page = req.query.page || 1;
  const limit = parseInt(req.query.items) || 10;
  const skip = page * limit - limit;
  const filter = [];
  try {
    let resultsPromise, countPromise;
    if (req.query.start_date !== undefined && req.query.end_date !== undefined) {
      if (req.query.start_date !== undefined && req.query.end_date !== undefined) {
        const startDate = new Date(parseInt(req.query.start_date));

        const endDate = new Date(parseInt(req.query.end_date));

        filter.push({
          date: {
            $gte: startDate.toISOString(),
            $lte: endDate.toISOString(),
          },
        });
      }
      //  Query the database for a list of all results
      resultsPromise = Model.find({ removed: false })
        .find({ $and: filter })
        .skip(skip)
        .limit(limit)
        .sort({ created: 'desc' })
        .populate('createdBy', 'name');
      // Counting the total documents
      countPromise = Model.find({ $and: filter }).countDocuments({ removed: false });
    } else {
      //  Query the database for a list of all results
      resultsPromise = Model.find({ removed: false })
        .skip(skip)
        .limit(limit)
        .sort({ created: 'desc' })
        .populate('createdBy', 'name');
      // Counting the total documents
      countPromise = Model.countDocuments({ removed: false });
    }

    // Resolving both promises
    const [result, count] = await Promise.all([resultsPromise, countPromise]);
    // Calculating total pages
    const pages = Math.ceil(count / limit);

    // Getting Pagination Object
    const pagination = { page, pages, count };
    if (count > 0) {
      return res.status(200).json({
        success: true,
        result,
        pagination,
        message: 'Successfully found all documents',
      });
    } else {
      return res.status(203).json({
        success: true,
        result: [],
        pagination,
        message: 'Collection is Empty',
      });
    }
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
