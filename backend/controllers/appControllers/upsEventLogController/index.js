const createCRUDController = require('@/controllers/middlewaresControllers/createCRUDController');
const methods = createCRUDController('UpsEventLog');
const mongoose = require('mongoose');
methods.list = require('@/utils/infraHistory').list(mongoose.model('UpsEventLog'), 'date time user event created', { searchable: true });

module.exports = methods;
