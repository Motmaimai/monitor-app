const mongoose = require('mongoose');
const Model = mongoose.model('TableHistory');
const ObjectID = require('mongodb').ObjectId;
const DatabaseHistory = mongoose.model('DatabaseHistory');

const checkCapacityMulti = async (req, res) => {
  const { table_name, start_date, end_date } = req.body;
  try {
    // Find document by id
    const asyncFunc = new Promise(async (resolve, reject) => {
      let array = [];

      if (table_name != undefined && start_date !== undefined && end_date !== undefined) {
        table_name.forEach(async (element) => {
          await checking(element, start_date, end_date)
            .then((result) => {
              array.push(result);
            })
            .catch((error) => {
              return error;
            });
        });
      }
      setTimeout(() => {
        resolve(array);
      }, 10000);
    });

    asyncFunc
      .then((result) => {
        return res.status(200).json({
          result: result,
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

const checking = (tableName, startDate, endDate) => {
  let result = {};
  const filter = [
    {
      name: tableName,
    },
    {
      created: {
        $gte: startDate,
        $lte: endDate,
      },
    },
  ];

  try {
    const asyncFunc = new Promise(async (resolve, reject) => {
      const tableHistory = await Model.find({ $and: filter })
        .where('removed', false)
        .sort({ created: 'asc' });

      let data_before;
      let data_after;
      let count = 0;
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
              count = count + 1;
              result = {
                tableName: tableName,
                count: count,
              };
              setTimeout(() => {
                resolve(result);
              }, 5000);
            }
          }
        }
      });
    });

    return asyncFunc;
  } catch (error) {
    // Server Error
    return error;
  }
};

module.exports = checkCapacityMulti;
