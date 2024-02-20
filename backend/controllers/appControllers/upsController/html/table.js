const axios = require('axios');
const qs = require('qs');
const mongoose = require('mongoose');
const Model = mongoose.model('Ups');
const UpsEventLog = mongoose.model('UpsEventLog');
const { parse } = require('node-html-parser');
const ObjectID = require('mongodb').ObjectId;

const table = async (req, res) => {
  try {
    // const model = await Model.findOne({ _id: req.params.id, removed: false }).populate(
    //   'createdBy',
    //   'name'
    // );
    const { url } = req.body;

    let data = qs.stringify({});

    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: url,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: 'APC=',
      },
      data: data,
    };

    axios
      .request(config)
      .then((response) => {
        html = response.data;

        const root = parse(html);

        // Find the form element
        const tbody = root.querySelector('table');

        if (tbody) {
          // Get all rows within the tbody
          const rows = tbody.querySelectorAll('tr');

          // Extract data from each row
          const rowData = rows.map((row) => {
            // Get cells within the row
            const cells = row.querySelectorAll('td');
            // Extract text content from each cell
            return cells.map((cell) => cell.text.trim());
          });
          rowData.forEach(async (row) => {
            if (row.length != 0) {
              const event = await UpsEventLog.findOne({
                ups: new ObjectID(req.params.id),
                removed: false,
                date: row[0],
                time: row[1],
                user: row[2],
                event: row[3],
              }).populate('createdBy', 'name');
              if (event == null) {
                let data = {
                  ups: req.params.id,
                  date: row[0],
                  time: row[1],
                  user: row[2],
                  event: row[3],
                };
                const result = await new UpsEventLog(data).save();
              }
            }
          });

          return res.status(200).json({
            success: true,
            rowData,
            message: 'Table site : ' + url,
          });
        } else {
          return res.status(500).json({
            success: false,
            result: html,
            message: 'Table body (table) not found.',
          });
        }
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

module.exports = table;
