const express = require('express');

const { catchErrors } = require('@/handlers/errorHandlers');

const router = express.Router();

const deviceProcessController = require('@/controllers/appControllers/deviceProcessController');
const deviceController = require('@/controllers/appControllers/deviceController');
// //_________________________________ API for device process _____________________
router.route('/device-process/create').post(catchErrors(deviceProcessController.create));
router.route('/device-process/read/:id').get(catchErrors(deviceProcessController.read));
router.route('/device-process/update/:id').patch(catchErrors(deviceProcessController.update));
router.route('/device-process/delete/:id').delete(catchErrors(deviceProcessController.delete));
router.route('/device-process/search').get(catchErrors(deviceProcessController.search));
router.route('/device-process/list').get(catchErrors(deviceProcessController.list));
router.route('/device-process/filter').get(catchErrors(deviceProcessController.filter));

// //_________________________________ API for device _____________________
router.route('/device/system').post(catchErrors(deviceController.system));

module.exports = router;
