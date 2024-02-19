const mongoose = require('mongoose');
const Model = mongoose.model('Device');

const { calculate } = require('@/helpers');

const system = async (req, res) => {
  try {
    const { uuid } = req.body;
    let body = req.body;

    const device = await Model.findOne({ uuid: uuid, removed: false }).populate(
      'createdBy',
      'name'
    );
    let result;

    if (device == null) {
      result = await new Model(body).save();
    } else {
      result = await Model.findOneAndUpdate({ _id: device._id, removed: false }, body, {
        new: true, // return the new result instead of the old one
      }).exec();
    }

    // Returning successfull response

    return res.status(200).json({
      success: true,
      result,
      message: 'we update this document by this id: ' + device.id,
    });
  } catch (error) {
    // If error is thrown by Mongoose due to required validations
    if (error.name == 'ValidationError') {
      return res.status(400).json({
        success: false,
        result: null,
        message: 'Required fields are not supplied',
      });
    } else {
      // Server Error
      return res.status(500).json({
        success: false,
        result: null,
        message: error.message,
      });
    }
  }
};
module.exports = system;
