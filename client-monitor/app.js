const { app, shell, BrowserWindow, Tray, Menu } = require('electron')
const path = require('path')
const url = require('url')
const fs = require('fs');

let mainWindow;
let tray;

const help = require('./core/help');
const wsServer = require('./websocket/manager')
const api = require('./api/api')
const cron = require('node-cron');
const manager  = require('./module/action/manager');
const processes = require('./module/processes');

initFunction = () => {
    help.deviceInfo();
    help.deviceHistory();
    wsServer.createConnection();
}

initFunction();

monitorDevice = () => {
    help.deviceProcess();
}

var taskMonitorDevice = cron.schedule('0 * * * *', () =>  {
    monitorDevice();
}, {
    scheduled: false
});

taskMonitorDevice.start(); 

function createWindow() {
  mainWindow = new BrowserWindow({
    // Set icon
    icon: path.join(__dirname, 'logo.png'),
    // Set the initial width to 500px
    width: 400,
    // Set the initial height to 400px
    height: 300,
    // set the title bar style
    titleBarStyle: 'hiddenInset',
    // set transparent
    transparent: true, 
    frame: false,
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
  });

  // Load your app's HTML file
  mainWindow.loadURL(url.format({
    pathname: path.join(__dirname, 'index.html'),
    protocol: 'file:',
    slashes: true
  }))
  // Hide the main window instead of closing it
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  // Create a tray icon
  tray = new Tray(path.join(__dirname, 'tray-icon.png'));
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open App',
      click: () => {
        mainWindow.show();
      }
    },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setToolTip('IT Activity Monitor');
  tray.setContextMenu(contextMenu);

  // Show the window when the tray icon is clicked
  tray.on('click', () => {
    mainWindow.show();
  });

  // Show the window when the tray icon is double-clicked
  tray.on('double-click', () => {
    mainWindow.show();
  });
}

app.on('ready', () => {
  createWindow();
   // Check if the app is running in Windows
   if (process.platform === 'win32') {
    // Create a shortcut in the user's startup folder
    const shortcutPath = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'IT Activity Monitor.lnk');
    // Check if the shortcut already exists
    if (!fs.existsSync(shortcutPath)) {
      let options = {
        target: process.execPath,
        appUserModelId: process.execPath,
        icon: path.join(__dirname, 'img', 'logo.png'),
        iconIndex: 0
      }
      shell.writeShortcutLink(shortcutPath, options);
    }
  }
});

app.on('window-all-closed', () => {
  // On macOS, it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On macOS, re-create a window if none is open and the dock icon is clicked
  if (mainWindow === null) {
    createWindow();
  }
});