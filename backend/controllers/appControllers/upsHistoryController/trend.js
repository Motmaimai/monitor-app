const mongoose = require('mongoose');
const query = require('@/utils/databaseQuery');
const { scope } = require('@/utils/infraHistory');
const Model = mongoose.model('UpsHistory');

module.exports = async (req, res) => {
  try {
    if (!req.query.ups) query.fail('UPS ID is required');
    const filter = scope(req.query);
    const hours = Number(req.query.hours || 24);
    if (![24, 168, 720].includes(hours)) query.fail('Invalid trend window');
    filter.created = { $gte: new Date(Date.now() - hours * 3600000), $lte: new Date() };
    const result = await Model.find(filter).select('created battery.capacity battery.temperature battery.runtime input.voltage output.voltage output.load')
      .setOptions({ autopopulate: false }).sort({ created: -1 }).limit(1000).lean();
    return res.json({ success: true, result: result.reverse(), message: 'Latest 1000 recorded samples within the requested window' });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, result: [], message: error.status ? error.message : 'Unable to load UPS trend' });
  }
};
