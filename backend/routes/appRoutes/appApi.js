const express = require('express');

const { catchErrors } = require('@/handlers/errorHandlers');

const router = express.Router();

const { hasPermission } = require('@/middlewares/permission');

const employeeController = require('@/controllers/appControllers/employeeController');
const offerController = require('@/controllers/appControllers/offerController');
const deviceController = require('@/controllers/appControllers/deviceController');

// //_________________________________ API for employees_____________________
router
  .route('/employee/create')
  .post(hasPermission('create'), catchErrors(employeeController.create));
router.route('/employee/read/:id').get(hasPermission('read'), catchErrors(employeeController.read));
router
  .route('/employee/update/:id')
  .patch(hasPermission('update'), catchErrors(employeeController.update));
router
  .route('/employee/delete/:id')
  .delete(hasPermission('delete'), catchErrors(employeeController.delete));
router.route('/employee/search').get(hasPermission('read'), catchErrors(employeeController.search));
router.route('/employee/list').get(hasPermission('read'), catchErrors(employeeController.list));
router.route('/employee/filter').get(hasPermission('read'), catchErrors(employeeController.filter));

// //_________________________________________________________________API for Offers_____________________

router.route('/offer/create').post(hasPermission('create'), catchErrors(offerController.create));
router.route('/offer/read/:id').get(hasPermission('read'), catchErrors(offerController.read));
router
  .route('/offer/update/:id')
  .patch(hasPermission('update'), catchErrors(offerController.update));
router
  .route('/offer/delete/:id')
  .delete(hasPermission('delete'), catchErrors(offerController.delete));
router.route('/offer/search').get(hasPermission('read'), catchErrors(offerController.search));
router.route('/offer/list').get(hasPermission('read'), catchErrors(offerController.list));
router.route('/offer/filter').get(hasPermission('read'), catchErrors(offerController.filter));
router.route('/offer/pdf/:id').get(hasPermission('read'), catchErrors(offerController.generatePDF));
router.route('/offer/summary').get(hasPermission('read'), catchErrors(offerController.summary));

// //_________________________________ API for device_____________________
router.route('/device/create').post(hasPermission('create'), catchErrors(deviceController.create));
router.route('/device/read/:id').get(hasPermission('read'), catchErrors(deviceController.read));
router
  .route('/device/update/:id')
  .patch(hasPermission('update'), catchErrors(deviceController.update));
router
  .route('/device/delete/:id')
  .delete(hasPermission('delete'), catchErrors(deviceController.delete));
router.route('/device/search').get(hasPermission('read'), catchErrors(deviceController.search));
router.route('/device/list').get(hasPermission('read'), catchErrors(deviceController.list));
router.route('/device/filter').get(hasPermission('read'), catchErrors(deviceController.filter));

module.exports = router;
