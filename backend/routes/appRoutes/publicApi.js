const express = require('express');

const { catchErrors } = require('@/handlers/errorHandlers');

const router = express.Router();

const deviceController = require('@/controllers/appControllers/deviceController');
const deviceProcessController = require('@/controllers/appControllers/deviceProcessController');
const deviceHistoryController = require('@/controllers/appControllers/deviceHistoryController');
const serverProcessController = require('@/controllers/appControllers/serverProcessController');
const serverController = require('@/controllers/appControllers/serverController');
const upsController = require('@/controllers/appControllers/upsController');
const upsEventLogController = require('@/controllers/appControllers/upsEventLogController');
const switchController = require('@/controllers/appControllers/switchController');
const nvrController = require('@/controllers/appControllers/nvrController');
const commonController = require('@/controllers/appControllers/commonController');
const tableHistoryController = require('@/controllers/appControllers/tableHistoryController');
const databaseInfoController = require('@/controllers/appControllers/databaseInfoController');
// //_________________________________ API for server agent _____________________
router.route('/agent/ping').get((req, res) => res.status(200).json({ success: true, result: Date.now() }));
// //_________________________________ API for server _____________________
router.route('/server/pingAll').get(catchErrors(serverController.pingAllServer));
router.route('/server/processAll').get(catchErrors(serverController.processAll));
router.route('/server/system').post(catchErrors(serverController.system));
// //_________________________________ API for switch _____________________
router.route('/switch/pingAll').get(catchErrors(switchController.pingAllSwitch));
// //_________________________________ API for ups _____________________
router.route('/ups/pingAll').get(catchErrors(upsController.pingAllUps));
router.route('/ups/snmp/:id/:oid').get(catchErrors(upsController.getData));
router.route('/ups/getInfo/:id').get(catchErrors(upsController.getInfo));
// //_________________________________ API for ups _____________________
router.route('/ups-event-log/list').get(catchErrors(upsEventLogController.list));
// //_________________________________ API for nvr _____________________
router.route('/nvr/deviceInfo/:ip4').get(catchErrors(nvrController.deviceInfo));
router.route('/nvr/channel/:ip4').get(catchErrors(nvrController.channel));
// //_________________________________ API common _____________________
router.route('/common/pingIp/:ip4').get(catchErrors(commonController.pingIp));
// //_________________________________ API for device process _____________________
router.route('/device-process/create').post(catchErrors(deviceProcessController.create));
router.route('/device-process/read/:id').get(catchErrors(deviceProcessController.read));
router.route('/device-process/update/:id').patch(catchErrors(deviceProcessController.update));
router.route('/device-process/delete/:id').delete(catchErrors(deviceProcessController.delete));
router.route('/device-process/search').get(catchErrors(deviceProcessController.search));
router.route('/device-process/list').get(catchErrors(deviceProcessController.list));
router.route('/device-process/filter').get(catchErrors(deviceProcessController.filter));
// //_________________________________ API for device history _____________________
router.route('/device-history/create').post(catchErrors(deviceHistoryController.create));
router.route('/device-history/read/:id').get(catchErrors(deviceHistoryController.read));
router.route('/device-history/update/:id').patch(catchErrors(deviceHistoryController.update));
router.route('/device-history/delete/:id').delete(catchErrors(deviceHistoryController.delete));
router.route('/device-history/search').get(catchErrors(deviceHistoryController.search));
router.route('/device-history/list').get(catchErrors(deviceHistoryController.list));
router.route('/device-history/filter').get(catchErrors(deviceHistoryController.filter));

// //_________________________________ API for device _____________________
router.route('/device/system').post(catchErrors(deviceController.system));
// //_________________________________ API for server process _____________________
router.route('/server-process/create').post(catchErrors(serverProcessController.create));
router.route('/server-process/read/:id').get(catchErrors(serverProcessController.read));
router.route('/server-process/update/:id').patch(catchErrors(serverProcessController.update));
router.route('/server-process/delete/:id').delete(catchErrors(serverProcessController.delete));
router.route('/server-process/search').get(catchErrors(serverProcessController.search));
router.route('/server-process/list').get(catchErrors(serverProcessController.list));
router.route('/server-process/filter').get(catchErrors(serverProcessController.filter));
router.route('/server-process/findIp/:ip4').get(catchErrors(serverProcessController.findIp));
router.route('/app/server-process/findIp/:ip4').get(catchErrors(serverProcessController.findIpApp));
// //_________________________________ API for table history _____________________
router.route('/table-history/create').post(catchErrors(tableHistoryController.create));
router.route('/table-history/create-many').post(catchErrors(tableHistoryController.createMany));
// //_________________________________ API for table history _____________________
router
  .route('/table-history/capacity-check')
  .post(catchErrors(tableHistoryController.checkCapacity));
router
  .route('/table-history/capacity-check-multi')
  .post(catchErrors(tableHistoryController.checkCapacityMulti));
// //_________________________________ API for database info _____________________
router
  .route('/database-info/upsert')
  .post(catchErrors(databaseInfoController.upsert)); 
router
  .route('/database-info/upsert-many')
  .post(catchErrors(databaseInfoController.upsertMany));

module.exports = router;
