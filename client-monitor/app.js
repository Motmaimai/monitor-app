const { app, BrowserWindow } = require('electron')

const help = require('./core/help');
const wsServer = require('./websocket/manager')
const api = require('./api/api')
const cron = require('node-cron');
const manager  = require('./module/action/manager');
const processes = require('./module/processes');

let userId = wsServer.createConnection();

setInterval(
    () => {
        let clientMessage = {
            type : wsServer.typesDef.DEVICE_INFO,
            data : help.device()
        }
        wsServer.handleMessage(clientMessage, userId);
    },
    3000
)

initFunction = () => {
    help.deviceInfo();
}

initFunction();

// monitorDevice = () => {
//     help.process();
// }

// var taskMonitorDevice = cron.schedule('* * * * *', () =>  {
//     monitorDevice();
//     console.log('Start monitoring device');
// }, {
//     scheduled: false
// });

// taskMonitorDevice.start(); 



const createWindow = () => {
    const win = new BrowserWindow({
        title: "It Monitor App",
        width: 400,
        height: 400,
        resizable: false,
        fullscreen: false,
    })
    win.setMenu(null);
    win.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow()
})

app.on('window-all-closed', () => {
    app.quit();
})