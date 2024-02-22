const mongoose = require('mongoose');
const Model = mongoose.model('UpsHistory');
const ObjectID = require('mongodb').ObjectId;

const findUps = async (req, res) => {
  try {
    const sort = 'desc';
    // Find document by id
    const result = await Model.find({
      ups: new ObjectID(req.params.ups),
      removed: false,
    })
      .sort({ created: sort })
      .populate();
    // If no results found, return document not found
    if (!result) {
      return res.status(404).json({
        success: false,
        result: null,
        message: 'No document found by this id: ' + req.params.ip4,
      });
    } else {
      // Return success resposne
      return res.status(200).json({
        success: true,
        result,
        message: 'we found this document by this id: ' + req.params.ip4,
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

module.exports = findUps;
