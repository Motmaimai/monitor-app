const { app, BrowserWindow } = require('electron')
const path = require('path')
const url = require('url')

let window = null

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
// let clientMessage = {
//     type : wsServer.typesDef.DEVICE_INFO,
//     data : help.device()
// }
// wsServer.handleMessage(clientMessage, userId);

initFunction = () => {
    help.deviceInfo();
    wsServer.createConnection();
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

app.once('ready', () => {
    // Create a new window
    window = new BrowserWindow({
        // Set icon
        icon: path.join(__dirname, 'logo.png'),
        // Set the initial width to 500px
        width: 500,
        // Set the initial height to 400px
        height: 400,
        // set the title bar style
        titleBarStyle: 'hiddenInset',
        // set the background color to black
        backgroundColor: "#111",
        // Don't show the window until it's ready, this prevents any white flickering
        show: false,
        resizable: false,
        fullscreen: false,
        // The lines below solved the issue
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    })
  
    window.loadURL(url.format({
      pathname: path.join(__dirname, 'index.html'),
      protocol: 'file:',
      slashes: true
    }))
  
    window.once('ready-to-show', () => {
      window.show()
    })
})
  