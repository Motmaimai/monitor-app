const mongoose = require('mongoose');
const Model = mongoose.model('Switch');
const ObjectID = require('mongodb').ObjectId;

const countPart = async (req, res) => {
  try {
    // Find document by id
    const resultsPromise = await Model.find({
      part: new ObjectID(req.params.part),
      removed: false,
    }).populate('createdBy', 'name');
    const countPromise = Model.countDocuments({
      part: new ObjectID(req.params.part),
      removed: false,
    });

    const [result, count] = await Promise.all([resultsPromise, countPromise]);
    // If no results found, return document not found
    if (count > 0) {
      return res.status(200).json({
        success: true,
        result,
        message: 'Successfully found all documents',
      });
    } else {
      return res.status(203).json({
        success: true,
        result: [],
        message: 'Collection is Empty',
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

module.exports = countPart;
