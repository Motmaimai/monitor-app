const mongoose = require('mongoose');

const Model = mongoose.model('DatabaseInfo');
const { validate } = require('@/utils/databaseIngest');

const upsert = async (req, res) => {
  let data;
  try { data = { ...validate(req.body), updated: new Date() }; }
  catch (error) { return res.status(400).json({ success: false, result: null, message: error.message }); }
  try {
    // Find document by id
    const model = await Model.findOne({ tableName: data.tableName, removed: false }).sort({
      created: 'desc',
    });
    // If no results found, return document not found
    if (!model) {
        const result = await new Model(data).save();
        return res.status(200).json({
            success: true,
            result,
            message: 'Successfully Created the document in Model',
        });
    } else {
        const result = await Model.findOneAndUpdate({ _id: model._id, removed: false }, { $set: data }, {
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
