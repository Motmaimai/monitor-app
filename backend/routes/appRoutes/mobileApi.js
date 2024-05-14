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
const commonController = require('@/controllers/appControllers/commonController');
const mapController = require('@/controllers/appControllers/mapController');
const nvrController = require('@/controllers/appControllers/nvrController');
const hubController = require('@/controllers/appControllers/hubController');

// //_________________________________ API for server _____________________
router.route('/server/pingAll').get(catchErrors(serverController.mobilePingAllServer));
router.route('/server/processAll').get(catchErrors(serverController.processAll));
// //_________________________________ API for switch _____________________
router.route('/switch/pingAll').get(catchErrors(switchController.mobilePingAllSwitch));
// //_________________________________ API for ups _____________________
router.route('/ups/pingAll').get(catchErrors(upsController.mobilePingAllUps));
router.route('/ups/snmp/:id/:oid').get(catchErrors(upsController.getData));
router.route('/ups/getInfo/:id').get(catchErrors(upsController.mobileGetInfo));
router.route('/ups/findIp/:ip4').get(catchErrors(upsController.mobileFindIp));
// //_________________________________ API for nvr _____________________
router.route('/nvr/pingAll').get(catchErrors(nvrController.mobilePingAllNvr));
router.route('/nvr/deviceInfo/:ip4').get(catchErrors(nvrController.mobileDeviceInfo));
router.route('/nvr/channel/:ip4').get(catchErrors(nvrController.mobileChannel));
// //_________________________________ API for hub _____________________
router.route('/hub/pingAll').get(catchErrors(hubController.mobilePingAllHub));
// //_________________________________ API for ups-event-log _____________________
router.route('/ups-event-log/list').get(catchErrors(upsEventLogController.list));
// //_________________________________ API common _____________________
router.route('/common/pingIp/:ip4').get(catchErrors(commonController.pingIp));
router.route('/common/countPingAll').get(catchErrors(commonController.mobileCountPingAll));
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
router.route('/server-process/list').get(catchErrors(serverProcessController.mobilePaginatedList));
router.route('/server-process/filter').get(catchErrors(serverProcessController.filter));
router.route('/server-process/findIp/:ip4').get(catchErrors(serverProcessController.mobileFindIp));

// //_________________________________ API for map _____________________
router.route('/map/list').get(catchErrors(mapController.list));
router.route('/map/findKey/:key').get(catchErrors(mapController.findKey));
router.route('/map/pingAll/:key').get(catchErrors(mapController.pingAll));
module.exports = router;
