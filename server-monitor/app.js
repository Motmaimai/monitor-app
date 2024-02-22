const help = require('./core/help');
const wsServer = require('./websocket/manager')
const api = require('./api/api')
const cron = require('node-cron');
const manager  = require('./module/action/manager');
const processes = require('./module/processes');

// let userId = wsServer.createConnection();

// setInterval(
//     () => {
//         let clientMessage = {
//             type : wsServer.typesDef.DEVICE_INFO,
//             data : help.device()
//         }
//         wsServer.handleMessage(clientMessage, userId);
//     },
//     3000
// )

// initFunction = () => {
//     help.deviceInfo();
// }

// initFunction();

monitorServer = () => {
    help.process();
}

var taskMonitorServer = cron.schedule('* * * * *', () =>  {
    monitorServer();
    console.log('Start monitoring server');
}, {
    scheduled: false
});

taskMonitorServer.start(); 