const express = require('express');

const { catchErrors } = require('@/handlers/errorHandlers');

const router = express.Router();
const { singleStorageUpload, setFilePathToBody } = require('@/middlewares/uploadMiddleware');
const { hasPermission } = require('@/middlewares/permission');

const employeeController = require('@/controllers/appControllers/employeeController');
const offerController = require('@/controllers/appControllers/offerController');
const deviceController = require('@/controllers/appControllers/deviceController');
const deviceProcessController = require('@/controllers/appControllers/deviceProcessController');
const deviceHistoryController = require('@/controllers/appControllers/deviceHistoryController');
const switchController = require('@/controllers/appControllers/switchController');
const upsController = require('@/controllers/appControllers/upsController');
const upsEventLogController = require('@/controllers/appControllers/upsEventLogController');
const upsHistoryController = require('@/controllers/appControllers/upsHistoryController');
const upsNotificationController = require('@/controllers/appControllers/upsNotificationController');
const serverController = require('@/controllers/appControllers/serverController');
router.get('/server/reachability/:ip4', hasPermission('read'), catchErrors(serverController.reachability));
const serverProcessController = require('@/controllers/appControllers/serverProcessController');
router.get('/server-process/resource-history', hasPermission('read'), catchErrors(serverProcessController.resourceHistory));
router.get('/server-process/telemetry/:ip4', hasPermission('read'), catchErrors(serverProcessController.telemetry));
const nvrController = require('@/controllers/appControllers/nvrController');
const hubController = require('@/controllers/appControllers/hubController');
const partController = require('@/controllers/appControllers/partController');
const mapController = require('@/controllers/appControllers/mapController');
const softwareCheckController = require('@/controllers/appControllers/softwareCheckController');
const commonController = require('@/controllers/appControllers/commonController');
const alertController = require('@/controllers/appControllers/alertController');
const infraController = require('@/controllers/appControllers/infraController');
const tableHistoryController = require('@/controllers/appControllers/tableHistoryController');
const databaseHistoryController = require('@/controllers/appControllers/databaseHistoryController');
const incidentController = require('@/controllers/appControllers/incidentController');
const databaseInfoController = require('@/controllers/appControllers/databaseInfoController');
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

// //_________________________________ API for device _____________________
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
router.route('/device/listAll').get(hasPermission('read'), catchErrors(deviceController.listAll));
router.route('/device/ping/:id').get(hasPermission('read'), catchErrors(deviceController.ping));
router
  .route('/device/countPart/:part')
  .get(hasPermission('read'), catchErrors(deviceController.countPart));

// //_________________________________ API for device process _____________________
router
  .route('/device-process/create')
  .post(hasPermission('create'), catchErrors(deviceProcessController.create));
router
  .route('/device-process/read/:id')
  .get(hasPermission('read'), catchErrors(deviceProcessController.read));
router
  .route('/device-process/update/:id')
  .patch(hasPermission('update'), catchErrors(deviceProcessController.update));
router
  .route('/device-process/delete/:id')
  .delete(hasPermission('delete'), catchErrors(deviceProcessController.delete));
router
  .route('/device-process/search')
  .get(hasPermission('read'), catchErrors(deviceProcessController.search));
router
  .route('/device-process/list')
  .get(hasPermission('read'), catchErrors(deviceProcessController.list));
router
  .route('/device-process/filter')
  .get(hasPermission('read'), catchErrors(deviceProcessController.filter));
router
  .route('/device-process/listAll')
  .get(hasPermission('read'), catchErrors(deviceProcessController.listAll));
// //_________________________________ API for device history _____________________
router
  .route('/device-history/create')
  .post(hasPermission('create'), catchErrors(deviceHistoryController.create));
router
  .route('/device-history/read/:id')
  .get(hasPermission('read'), catchErrors(deviceHistoryController.read));
router
  .route('/device-history/update/:id')
  .patch(hasPermission('update'), catchErrors(deviceHistoryController.update));
router
  .route('/device-history/delete/:id')
  .delete(hasPermission('delete'), catchErrors(deviceHistoryController.delete));
router
  .route('/device-history/search')
  .get(hasPermission('read'), catchErrors(deviceHistoryController.search));
router
  .route('/device-history/list')
  .get(hasPermission('read'), catchErrors(deviceHistoryController.list));
router
  .route('/device-history/filter')
  .get(hasPermission('read'), catchErrors(deviceHistoryController.filter));
router
  .route('/device-history/listAll')
  .get(hasPermission('read'), catchErrors(deviceHistoryController.listAll));
// //_________________________________ API for switch _____________________
router.route('/switch/create').post(hasPermission('create'), catchErrors(switchController.create));
router.route('/switch/read/:id').get(hasPermission('read'), catchErrors(switchController.read));
router
  .route('/switch/update/:id')
  .patch(hasPermission('update'), catchErrors(switchController.update));
router
  .route('/switch/delete/:id')
  .delete(hasPermission('delete'), catchErrors(switchController.delete));
router.route('/switch/search').get(hasPermission('read'), catchErrors(switchController.search));
router.route('/switch/list').get(hasPermission('read'), catchErrors(switchController.list));
router.route('/switch/filter').get(hasPermission('read'), catchErrors(switchController.filter));
router.route('/switch/listAll').get(hasPermission('read'), catchErrors(switchController.listAll));
router
  .route('/switch/snmp/:id/:oid')
  .get(hasPermission('read'), catchErrors(switchController.getData));
router
  .route('/switch/snmp/table-view/:id/:oid')
  .get(hasPermission('read'), catchErrors(switchController.tableView));
router.route('/switch/ping/:id').get(hasPermission('read'), catchErrors(switchController.ping));
router
  .route('/switch/countPart/:part')
  .get(hasPermission('read'), catchErrors(switchController.countPart));
router
  .route('/switch/pingAll')
  .get(hasPermission('read'), catchErrors(switchController.pingAllSwitch));
router
  .route('/switch/findIp/:ip4')
  .get(hasPermission('read'), catchErrors(switchController.findIp));
// //_________________________________ API for ups _____________________
router.route('/ups/create').post(hasPermission('create'), catchErrors(upsController.create));
router.route('/ups/read/:id').get(hasPermission('read'), catchErrors(upsController.read));
router.route('/ups/update/:id').patch(hasPermission('update'), catchErrors(upsController.update));
router.route('/ups/delete/:id').delete(hasPermission('delete'), catchErrors(upsController.delete));
router.route('/ups/search').get(hasPermission('read'), catchErrors(upsController.search));
router.route('/ups/list').get(hasPermission('read'), catchErrors(upsController.list));
router.route('/ups/filter').get(hasPermission('read'), catchErrors(upsController.filter));
router.route('/ups/listAll').get(hasPermission('read'), catchErrors(upsController.listAll));
router.route('/ups/snmp/:id/:oid').get(hasPermission('read'), catchErrors(upsController.getData));
router.route('/ups/getInfo/:id').get(hasPermission('read'), catchErrors(upsController.getInfo));
router
  .route('/ups/snmp/table-view/:id/:oid')
  .get(hasPermission('read'), catchErrors(upsController.tableView));

router.route('/ups/html/login/:id').post(hasPermission('read'), catchErrors(upsController.login));
router.route('/ups/html/table/:id').post(hasPermission('read'), catchErrors(upsController.table));
router.route('/ups/ping/:id').get(hasPermission('read'), catchErrors(upsController.ping));
router.route('/ups/pingAll').get(hasPermission('read'), catchErrors(upsController.pingAllUps));
router
  .route('/ups/countPart/:part')
  .get(hasPermission('read'), catchErrors(upsController.countPart));
router.route('/ups/findIp/:ip4').get(hasPermission('read'), catchErrors(upsController.findIp));
// //_________________________________ API for ups event log _____________________
router
  .route('/ups-event-log/create')
  .post(hasPermission('create'), catchErrors(upsEventLogController.create));
router
  .route('/ups-event-log/read/:id')
  .get(hasPermission('read'), catchErrors(upsEventLogController.read));
router
  .route('/ups-event-log/update/:id')
  .patch(hasPermission('update'), catchErrors(upsEventLogController.update));
router
  .route('/ups-event-log/delete/:id')
  .delete(hasPermission('delete'), catchErrors(upsEventLogController.delete));
router
  .route('/ups-event-log/search')
  .get(hasPermission('read'), catchErrors(upsEventLogController.search));
router
  .route('/ups-event-log/list')
  .get(hasPermission('read'), catchErrors(upsEventLogController.list));
router
  .route('/ups-event-log/filter')
  .get(hasPermission('read'), catchErrors(upsEventLogController.filter));
router
  .route('/ups-event-log/listAll')
  .get(hasPermission('read'), catchErrors(upsEventLogController.listAll));
// //_________________________________ API for ups history _____________________
router
  .route('/ups-history/create')
  .post(hasPermission('create'), catchErrors(upsHistoryController.create));
router
  .route('/ups-history/read/:id')
  .get(hasPermission('read'), catchErrors(upsHistoryController.read));
router
  .route('/ups-history/update/:id')
  .patch(hasPermission('update'), catchErrors(upsHistoryController.update));
router
  .route('/ups-history/delete/:id')
  .delete(hasPermission('delete'), catchErrors(upsHistoryController.delete));
router
  .route('/ups-history/search')
  .get(hasPermission('read'), catchErrors(upsHistoryController.search));
router
  .route('/ups-history/list')
  .get(hasPermission('read'), catchErrors(upsHistoryController.list));
router
  .route('/ups-history/filter')
  .get(hasPermission('read'), catchErrors(upsHistoryController.filter));
router
  .route('/ups-history/listAll')
  .get(hasPermission('read'), catchErrors(upsHistoryController.listAll));
router.route('/ups-history/trend').get(hasPermission('read'), catchErrors(upsHistoryController.trend));

// //_________________________________ API for server _____________________
router.route('/server/create').post(hasPermission('create'), catchErrors(serverController.create));
router.route('/server/read/:id').get(hasPermission('read'), catchErrors(serverController.read));
router
  .route('/server/update/:id')
  .patch(hasPermission('update'), catchErrors(serverController.update));
router
  .route('/server/delete/:id')
  .delete(hasPermission('delete'), catchErrors(serverController.delete));
router.route('/server/search').get(hasPermission('read'), catchErrors(serverController.search));
router.route('/server/list').get(hasPermission('read'), catchErrors(serverController.list));
router.route('/server/filter').get(hasPermission('read'), catchErrors(serverController.filter));
router.route('/server/listAll').get(hasPermission('read'), catchErrors(serverController.listAll));
router.route('/server/ping/:id').get(hasPermission('read'), catchErrors(serverController.ping));
router
  .route('/server/countPart/:part')
  .get(hasPermission('read'), catchErrors(serverController.countPart));
router
  .route('/server/pingAll')
  .get(hasPermission('read'), catchErrors(serverController.pingAllServer));
router
  .route('/server/findIp/:ip4')
  .get(hasPermission('read'), catchErrors(serverController.findIp));
router
  .route('/server/processAll')
  .get(hasPermission('read'), catchErrors(serverController.processAll));
router.route('/server/system').post(hasPermission('read'), catchErrors(serverController.system));
// //_________________________________ API for server process _____________________
router
  .route('/server-process/create')
  .post(hasPermission('create'), catchErrors(serverProcessController.create));
router
  .route('/server-process/read/:id')
  .get(hasPermission('read'), catchErrors(serverProcessController.read));
router
  .route('/server-process/update/:id')
  .patch(hasPermission('update'), catchErrors(serverProcessController.update));
router
  .route('/server-process/delete/:id')
  .delete(hasPermission('delete'), catchErrors(serverProcessController.delete));
router
  .route('/server-process/search')
  .get(hasPermission('read'), catchErrors(serverProcessController.search));
router
  .route('/server-process/list')
  .get(hasPermission('read'), catchErrors(serverProcessController.list));
router
  .route('/server-process/filter')
  .get(hasPermission('read'), catchErrors(serverProcessController.filter));
router
  .route('/server-process/listAll')
  .get(hasPermission('read'), catchErrors(serverProcessController.listAll));
router
  .route('/server-process/findIp/:ip4')
  .get(hasPermission('read'), catchErrors(serverProcessController.findIp));
router
  .route('/server-process/report')
  .get(hasPermission('read'), catchErrors(serverProcessController.report));
router
  .route('/server-process/change-disk-today')
  .get(hasPermission('read'), catchErrors(serverProcessController.changeDiskToday));
// //_________________________________ API for nvr _____________________
router.route('/nvr/create').post(hasPermission('create'), catchErrors(nvrController.create));
router.route('/nvr/read/:id').get(hasPermission('read'), catchErrors(nvrController.read));
router.route('/nvr/update/:id').patch(hasPermission('update'), catchErrors(nvrController.update));
router.route('/nvr/delete/:id').delete(hasPermission('delete'), catchErrors(nvrController.delete));
router.route('/nvr/search').get(hasPermission('read'), catchErrors(nvrController.search));
router.route('/nvr/list').get(hasPermission('read'), catchErrors(nvrController.list));
router.route('/nvr/filter').get(hasPermission('read'), catchErrors(nvrController.filter));
router.route('/nvr/listAll').get(hasPermission('read'), catchErrors(nvrController.listAll));
router.route('/nvr/ping/:id').get(hasPermission('read'), catchErrors(nvrController.ping));
router
  .route('/nvr/countPart/:part')
  .get(hasPermission('read'), catchErrors(nvrController.countPart));
router.route('/nvr/pingAll').get(hasPermission('read'), catchErrors(nvrController.pingAllNvr));
router.route('/nvr/findIp/:ip4').get(hasPermission('read'), catchErrors(nvrController.findIp));
router
  .route('/nvr/deviceInfo/:ip4')
  .get(hasPermission('read'), catchErrors(nvrController.deviceInfo));
router.route('/nvr/channel/:ip4').get(hasPermission('read'), catchErrors(nvrController.channel));
router.route('/nvr/allChannel').get(hasPermission('read'), catchErrors(nvrController.allChannel));
router.route('/nvr/logSearch/:ip4').get(hasPermission('read'), catchErrors(nvrController.logSearch));
router.route('/nvr/stateAllChannelOff').get(hasPermission('read'), catchErrors(nvrController.stateAllChannelOff));
router.route('/nvr/logOffRecentWeek').get(hasPermission('read'), catchErrors(nvrController.logOffRecentWeek));
// //_________________________________ API for hub _____________________
router.route('/hub/create').post(hasPermission('create'), catchErrors(hubController.create));
router.route('/hub/read/:id').get(hasPermission('read'), catchErrors(hubController.read));
router.route('/hub/update/:id').patch(hasPermission('update'), catchErrors(hubController.update));
router.route('/hub/delete/:id').delete(hasPermission('delete'), catchErrors(hubController.delete));
router.route('/hub/search').get(hasPermission('read'), catchErrors(hubController.search));
router.route('/hub/list').get(hasPermission('read'), catchErrors(hubController.list));
router.route('/hub/filter').get(hasPermission('read'), catchErrors(hubController.filter));
router.route('/hub/listAll').get(hasPermission('read'), catchErrors(hubController.listAll));
router.route('/hub/ping/:id').get(hasPermission('read'), catchErrors(hubController.ping));
router
  .route('/hub/countPart/:part')
  .get(hasPermission('read'), catchErrors(hubController.countPart));
router.route('/hub/pingAll').get(hasPermission('read'), catchErrors(hubController.pingAllHub));
router.route('/hub/findIp/:ip4').get(hasPermission('read'), catchErrors(hubController.findIp));
// //_________________________________ API for part _____________________
router.route('/part/create').post(hasPermission('create'), catchErrors(partController.create));
router.route('/part/read/:id').get(hasPermission('read'), catchErrors(partController.read));
router.route('/part/update/:id').patch(hasPermission('update'), catchErrors(partController.update));
router
  .route('/part/delete/:id')
  .delete(hasPermission('delete'), catchErrors(partController.delete));
router.route('/part/search').get(hasPermission('read'), catchErrors(partController.search));
router.route('/part/list').get(hasPermission('read'), catchErrors(partController.list));
router.route('/part/filter').get(hasPermission('read'), catchErrors(partController.filter));
router.route('/part/listAll').get(hasPermission('read'), catchErrors(partController.listAll));
// //_________________________________ API for ups notification _____________________
router
  .route('/ups-notification/create')
  .post(hasPermission('create'), catchErrors(upsNotificationController.create));
router
  .route('/ups-notification/read/:id')
  .get(hasPermission('read'), catchErrors(upsNotificationController.read));
router
  .route('/ups-notification/update/:id')
  .patch(hasPermission('update'), catchErrors(upsNotificationController.update));
router
  .route('/ups-notification/delete/:id')
  .delete(hasPermission('delete'), catchErrors(upsNotificationController.delete));
router
  .route('/ups-notification/search')
  .get(hasPermission('read'), catchErrors(upsNotificationController.search));
router
  .route('/ups-notification/list')
  .get(hasPermission('read'), catchErrors(upsNotificationController.list));
router
  .route('/ups-notification/filter')
  .get(hasPermission('read'), catchErrors(upsNotificationController.filter));
router
  .route('/ups-notification/listAll')
  .get(hasPermission('read'), catchErrors(upsNotificationController.listAll));
// //_________________________________ API for software check _____________________
router
  .route('/software-check/create')
  .post(hasPermission('create'), catchErrors(softwareCheckController.create));
router
  .route('/software-check/read/:id')
  .get(hasPermission('read'), catchErrors(softwareCheckController.read));
router
  .route('/software-check/update/:id')
  .patch(hasPermission('update'), catchErrors(softwareCheckController.update));
router
  .route('/software-check/delete/:id')
  .delete(hasPermission('delete'), catchErrors(softwareCheckController.delete));
router
  .route('/software-check/search')
  .get(hasPermission('read'), catchErrors(softwareCheckController.search));
router
  .route('/software-check/list')
  .get(hasPermission('read'), catchErrors(softwareCheckController.list));
router
  .route('/software-check/filter')
  .get(hasPermission('read'), catchErrors(softwareCheckController.filter));
router
  .route('/software-check/listAll')
  .get(hasPermission('read'), catchErrors(softwareCheckController.listAll));
// //_________________________________ API for map _____________________
router
  .route('/map/create')
  .post(
    hasPermission(),
    singleStorageUpload({ entity: 'map', fieldName: 'file' }),
    setFilePathToBody('photo'),
    catchErrors(mapController.create)
  );
router.route('/map/read/:id').get(hasPermission('read'), catchErrors(mapController.read));
router
  .route('/map/update/:id')
  .patch(
    hasPermission(),
    singleStorageUpload({ entity: 'map', fieldName: 'file' }),
    setFilePathToBody('photo'),
    catchErrors(mapController.update)
  );
router.route('/map/delete/:id').delete(hasPermission('delete'), catchErrors(mapController.delete));
router.route('/map/search').get(hasPermission('read'), catchErrors(mapController.search));
router.route('/map/list').get(hasPermission('read'), catchErrors(mapController.list));
router.route('/map/filter').get(hasPermission('read'), catchErrors(mapController.filter));
router.route('/map/listAll').get(hasPermission('read'), catchErrors(mapController.listAll));
router.route('/map/findKey/:key').get(hasPermission('read'), catchErrors(mapController.findKey));
router.route('/map/pingAll/:key').get(hasPermission('read'), catchErrors(mapController.pingAll));
// //_________________________________ API for infrastructure overview _____________________
router.route('/infra/overview').get(hasPermission('read'), catchErrors(infraController.overview));
// //_________________________________ API for alert _____________________
router.route('/alert/create').post(hasPermission('create'), catchErrors(alertController.create));
router.route('/alert/read/:id').get(hasPermission('read'), catchErrors(alertController.read));
router
  .route('/alert/update/:id')
  .patch(hasPermission('update'), catchErrors(alertController.update));
router
  .route('/alert/delete/:id')
  .delete(hasPermission('delete'), catchErrors(alertController.delete));
router.route('/alert/search').get(hasPermission('read'), catchErrors(alertController.search));
router.route('/alert/list').get(hasPermission('read'), catchErrors(alertController.list));
router.route('/alert/filter').get(hasPermission('read'), catchErrors(alertController.filter));
router.route('/alert/listAll').get(hasPermission('read'), catchErrors(alertController.listAll));
router.route('/alert/findIp/:ip4').get(hasPermission('read'), catchErrors(alertController.findIp));
// //_________________________________ API for table history _____________________
router
  .route('/table-history/create')
  .post(hasPermission('create'), catchErrors(tableHistoryController.create));
router
  .route('/table-history/read/:id')
  .get(hasPermission('read'), catchErrors(tableHistoryController.read));
router
  .route('/table-history/update/:id')
  .patch(hasPermission('update'), catchErrors(tableHistoryController.update));
router
  .route('/table-history/delete/:id')
  .delete(hasPermission('delete'), catchErrors(tableHistoryController.delete));
router
  .route('/table-history/search')
  .get(hasPermission('read'), catchErrors(tableHistoryController.search));
router
  .route('/table-history/list')
  .get(hasPermission('read'), catchErrors(tableHistoryController.list));
router
  .route('/table-history/filter')
  .get(hasPermission('read'), catchErrors(tableHistoryController.filter));
router
  .route('/table-history/listAll')
  .get(hasPermission('read'), catchErrors(tableHistoryController.listAll));
router
  .route('/table-history/top-table-change')
  .get(hasPermission('read'), catchErrors(tableHistoryController.topTableChange));
router
  .route('/table-history/top-table-change-monthly')
  .get(hasPermission('read'), catchErrors(tableHistoryController.topTableChangeMonthly));
// //_________________________________ API for database history _____________________
router
  .route('/database-history/create')
  .post(hasPermission('create'), catchErrors(databaseHistoryController.create));
router
  .route('/database-history/read/:id')
  .get(hasPermission('read'), catchErrors(databaseHistoryController.read));
router
  .route('/database-history/update/:id')
  .patch(hasPermission('update'), catchErrors(databaseHistoryController.update));
router
  .route('/database-history/delete/:id')
  .delete(hasPermission('delete'), catchErrors(databaseHistoryController.delete));
router
  .route('/database-history/search')
  .get(hasPermission('read'), catchErrors(databaseHistoryController.search));
router
  .route('/database-history/list')
  .get(hasPermission('read'), catchErrors(databaseHistoryController.list));
router
  .route('/database-history/filter')
  .get(hasPermission('read'), catchErrors(databaseHistoryController.filter));
router
  .route('/database-history/findIp/:ip4')
  .get(hasPermission('read'), catchErrors(databaseHistoryController.findIp));
// //_________________________________ API for database info _____________________
router.route('/database-info/overview').get(hasPermission('read'), catchErrors(databaseInfoController.overview));
router.route('/database-info/sources').get(hasPermission('read'), catchErrors(databaseInfoController.sources));
router
  .route('/database-info/create')
  .post(hasPermission('create'), catchErrors(databaseInfoController.create));
router
  .route('/database-info/read/:id')
  .get(hasPermission('read'), catchErrors(databaseInfoController.read));
router
  .route('/database-info/update/:id')
  .patch(hasPermission('update'), catchErrors(databaseInfoController.update));
router
  .route('/database-info/delete/:id')
  .delete(hasPermission('delete'), catchErrors(databaseInfoController.delete));
router
  .route('/database-info/search')
  .get(hasPermission('read'), catchErrors(databaseInfoController.search));
router
  .route('/database-info/list')
  .get(hasPermission('read'), catchErrors(databaseInfoController.list));
router
  .route('/database-info/filter')
  .get(hasPermission('read'), catchErrors(databaseInfoController.filter));
// //_________________________________ API for common _____________________
router
  .route('/common/pingIp/:ip4')
  .get(hasPermission('read'), catchErrors(commonController.pingIp));

// //_________________________________ API for monitoring _____________________

router.get('/monitoring/incidents', hasPermission('read'), incidentController.list);
router.get('/monitoring/summary', hasPermission('read'), incidentController.summary);
router.get('/monitoring/notifications', hasPermission('read'), incidentController.notifications);
router.get('/monitoring/rules', hasPermission('read'), incidentController.rules);
router.patch('/monitoring/rules/:id', (req, res, next) => {
  if (['admin', 'staffAdmin'].includes(req.admin.role)) return next();
  return res.status(403).json({ success: false, message: 'Administrator permission required' });
}, incidentController.updateRule);
router.get('/monitoring/technicians', hasPermission('update'), incidentController.technicians);
router.get('/monitoring/departments', hasPermission('read'), incidentController.departments);
router.post('/monitoring/receipts', hasPermission('read'), incidentController.receipts);
router.post('/monitoring/read-all', hasPermission('read'), incidentController.readAll);
router.post('/monitoring/acknowledge', hasPermission('update'), incidentController.bulkAcknowledge);
router.get('/monitoring/incidents/:id', hasPermission('read'), incidentController.detail);
router.get('/monitoring/incidents/:id/timeline', hasPermission('read'), incidentController.timeline);
router.post('/monitoring/incidents/:id/actions', hasPermission('update'), incidentController.action);

module.exports = router;
