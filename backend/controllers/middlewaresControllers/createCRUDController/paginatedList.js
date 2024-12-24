const ObjectID = require('mongodb').ObjectId;

const paginatedList = async (Model, req, res) => {
  let params = req.query;
  let search = { $and: [] };

  for (let param in params) {
    if (
      param != 'page' &&
      param != 'items' &&
      param != 'created' &&
      param != 'ups' &&
      param != 'isMobile' &&
      param != 'isView' &&
      param != 'time' &&
      param != 'name'
    ) {
      let value = params[param];
      if (
        value != null &&
        value != undefined &&
        value != 'undefined' &&
        value != 'null' &&
        value != ''
      ) {
        search.$and.push({ [param]: { $regex: new RegExp(value, 'i') } });
      }
    }
    if (param == 'name') {
      let value = params[param];
      search.$and.push({ name: value });
    }
    if (param == 'created') {
      if (Array.isArray(params[param])) {
        let dateBetween = params[param];
        const startDate = new Date(parseInt(dateBetween[0]));
        const endDate = new Date(parseInt(dateBetween[1]));
        search.$and.push({
          created: {
            $gte: startDate.toISOString(),
            $lte: endDate.toISOString(),
          },
        });
      }
    }
    if (param == 'time') {
      let time = params[param];
      if (time != undefined && time != 'undefined') {
        search.$and.push({
          $expr: {
            $eq: [{ $hour: '$created' }, parseInt(time) - 7], // - timezone 7
          },
        });
      }
    }
    if (param == 'isMobile') {
      search.$and.push({
        isMobile: params[param],
      });
    }
    if (param == 'isView') {
      search.$and.push({
        isView: params[param],
      });
    }
    if (param == 'ups') {
      search.$and.push({
        ups: new ObjectID(params[param]),
      });
    }
  }

  if (search.$and.length == 0) {
    search = {};
  }

  const page = req.query.page || 1;
  const limit = parseInt(req.query.items) || 10;
  const skip = page * limit - limit;
  try {
    //  Query the database for a list of all results
    const resultsPromise = Model.find(search)
      .where('removed', false)
      .skip(skip)
      .limit(limit)
      .sort({ created: 'desc' })
      .populate();
    // Counting the total documents
    const countPromise = Model.find(search).countDocuments({ removed: false });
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

module.exports = paginatedList;
