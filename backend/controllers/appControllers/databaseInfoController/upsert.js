const mongoose = require('mongoose');

const Model = mongoose.model('DatabaseInfo');

const upsert = async (req, res) => {
  try {
    // Find document by id
    const model = await Model.findOne({ tableName: req.body.tableName, removed: false }).sort({
      created: 'desc',
    });
    // If no results found, return document not found
    if (!model) {
        const result = await new Model(req.body).save();
        return res.status(200).json({
            success: true,
            result,
            message: 'Successfully Created the document in Model',
        });
    } else {
        const result = await Model.findOneAndUpdate({ _id: model._id, removed: false }, req.body, {
            new: true, // return the new result instead of the old one
            runValidators: true,
        }).exec();
        // Return success resposne
        return res.status(200).json({
            success: true,
            result,
            message: 'We found this document by this id: ' + model._id,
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

module.exports = upsert;
