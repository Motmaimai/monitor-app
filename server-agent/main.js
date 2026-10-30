const path = require('path');
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, nativeImage } = require('electron');
const agent = require('./src/agent');
const config = require('./src/config');
const log = require('./src/logger');

// Agent chạy trong main process; cửa sổ chỉ tạo khi mở và huỷ khi đóng
// để không giữ renderer process (tiết kiệm RAM trên server).
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
    app.quit();
}

let tray = null;
let win = null;
let quitting = false;
const recentLogs = [];

function iconPath() {
    return path.join(__dirname, 'assets', 'icon.png');
}

function applyAutoStart(enabled) {
    if (process.platform === 'win32' || process.platform === 'darwin') {
        app.setLoginItemSettings({ openAtLogin: !!enabled, args: ['--hidden'] });
    }
}

function openWindow() {
    if (win) {
        win.show();
        win.focus();
        return;
    }
    win = new BrowserWindow({
        width: 920,
        height: 720,
        title: 'Server Monitor Agent',
        icon: iconPath(),
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
        },
    });
    win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
    win.on('closed', () => {
        win = null;
    });
}

function updateTray() {
    if (!tray) return;
    const st = agent.status();
    const p = st.jobs.process;
    tray.setToolTip(`Server Monitor Agent\nBackend: ${st.config.apiUrl}\nSnapshot gần nhất: ${p && p.lastOk ? new Date(p.lastOk).toLocaleString() : '-'}${st.outbox ? `\nĐang chờ gửi: ${st.outbox}` : ''}`);
}

function createTray() {
    tray = new Tray(nativeImage.createFromPath(iconPath()).resize({ width: 16, height: 16 }));
    tray.setContextMenu(Menu.buildFromTemplate([
        { label: 'Mở bảng điều khiển', click: openWindow },
        { label: 'Gửi snapshot ngay', click: () => agent.run.process() },
        { label: 'Cập nhật thông tin server', click: () => agent.run.serverInfo() },
        { type: 'separator' },
        { label: 'Mở thư mục log', click: () => shell.openPath(log.dir()) },
        { type: 'separator' },
        {
            label: 'Thoát agent',
            click: () => {
                quitting = true;
                app.quit();
            },
        },
    ]));
    tray.on('double-click', openWindow);
    updateTray();
}

app.on('second-instance', openWindow);

// Không thoát khi đóng hết cửa sổ: agent tiếp tục chạy dưới khay hệ thống.
app.on('window-all-closed', (e) => {
    if (!quitting) e.preventDefault();
});

app.on('before-quit', () => {
    quitting = true;
    agent.stop();
});

app.whenReady().then(() => {
    if (!gotLock) return;
    agent.init(app.getPath('userData'));
    applyAutoStart(config.get().autoStart);

    log.onLog((entry) => {
        recentLogs.push(entry);
        if (recentLogs.length > 200) recentLogs.shift();
        if (win) win.webContents.send('log', entry);
    });
    agent.events.on('status', (st) => {
        updateTray();
        if (win) win.webContents.send('status', st);
    });

    ipcMain.handle('status', () => agent.status());
    ipcMain.handle('logs', () => recentLogs);
    ipcMain.handle('save-config', (e, cfg) => {
        const saved = config.save(Object.assign({}, config.get(), cfg));
        applyAutoStart(saved.autoStart);
        agent.start();
        return agent.status();
    });
    ipcMain.handle('run', (e, name) => (agent.run[name] ? agent.run[name]() : null));
    ipcMain.handle('test-connection', (e, url) => agent.testConnection(url));
    ipcMain.handle('pick-dir', async () => {
        const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
        return r.canceled ? null : r.filePaths[0];
    });
    ipcMain.handle('open-path', (e, p) => shell.openPath(p));

    agent.start();
    createTray();
    if (!process.argv.includes('--hidden')) openWindow();
});
