const mongoose = require('mongoose');
const Model = mongoose.model('TableHistory');
const ObjectID = require('mongodb').ObjectId;
const DatabaseHistory = mongoose.model('DatabaseHistory');

const checkCapacity = async (req, res) => {
  const filter = [];
  const table_name = req.body.table_name;
  try {
    // Find document by id
    if (table_name != undefined) {
      filter.push({
        name: table_name,
      });
    }
    if (req.body.start_date !== undefined && req.body.end_date !== undefined) {
      const startDate = req.body.start_date;
      const endDate = req.body.end_date;
      filter.push({
        created: {
          $gte: startDate,
          $lte: endDate,
        },
      });
    }

    const asyncFunc = new Promise(async (resolve, reject) => {
      const tableHistory = await Model.find({ $and: filter })
        .where('removed', false)
        .sort({ created: 'asc' });

      let data_before;
      let data_after;
      let result = [];

      tableHistory.forEach(async (element, key) => {
        if (key <= tableHistory.length - 1) {
          data_before = element;
          data_after = tableHistory[key + 1];
          if (data_after != undefined) {
            let row_change = data_before.numberRow - data_after.numberRow;
            if (row_change > 0) {
              let object = {
                dateCheck: `${data_before.dateCheck} - ${data_after.dateCheck}`,
                table: element.name,
                tableBefore: data_before,
                tableAfter: data_after,
              };
              let check = await new DatabaseHistory(object).save();

              result.push(object);
            }
          }
        }
      });

      setTimeout(() => {
        resolve(result);
      }, 10000);
    });

    asyncFunc
      .then((result) => {
        return res.status(200).json({
          result,
          success: true,
          message: 'Successfully check change capacity database !',
        });
      })
      .catch((error) => {
        return res.status(500).json({
          success: false,
          result: null,
          message: error.message,
          error: error,
        });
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

module.exports = checkCapacity;
