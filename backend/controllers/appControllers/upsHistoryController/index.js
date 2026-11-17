const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('UpsHistory');
const mongoose = require('mongoose');
methods.list = require('@/utils/infraHistory').list(mongoose.model('UpsHistory'), 'ip4 battery input output diagnostics created updated');
methods.trend = require('./trend');

module.exports = methods;
