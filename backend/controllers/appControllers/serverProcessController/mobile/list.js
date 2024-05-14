const ObjectID = require('mongodb').ObjectId;
const { formatSizeUnits, formatPercent } = require('@/utils/helpers');
const mongoose = require('mongoose');
const Model = mongoose.model('ServerProcess');

const mobilePaginatedList = async (req, res) => {
  let params = req.query;
  let search = { $and: [] };

  for (let param in params) {
    if (
      param != 'page' &&
      param != 'items' &&
      param != 'created' &&
      param != 'ups' &&
      param != 'isMobile'
    ) {
      search.$and.push({ [param]: { $regex: new RegExp(params[param], 'i') } });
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
    if (param == 'isMobile') {
      search.$and.push({
        isMobile: params[param],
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
    let transfer = result.map((value) => {
      return {
        _id: value.__id,
        removed: value.removed,
        uuid: value.uuid,
        ip4: value.ip4,
        cpu_load: formatPercent(value.cpu.currentLoad),
        cpu_cores: value.cpu.cores,
        cpu_sockets: value.cpu.sockets,
        memory_usage: formatSizeUnits(value.memory.usage),
        memory_total: formatSizeUnits(value.memory.total),
        disk: value.disk?.map((v) => {
          return {
            filesystem: v._filesystem,
            blocks: formatSizeUnits(v._blocks),
            used: formatSizeUnits(v._used),
            available: formatSizeUnits(v._available),
            capacity: v._capacity,
            mounted: v._mounted,
          };
        }),
        updated: value.updated,
        created: value.created,
      };
    });

    // Calculating total pages
    const pages = Math.ceil(count / limit);

    // Getting Pagination Object
    const pagination = { page, pages, count };
    if (count > 0) {
      return res.status(200).json({
        success: true,
        result: transfer,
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

module.exports = mobilePaginatedList;
