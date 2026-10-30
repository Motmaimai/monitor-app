const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('agent', {
    status: () => ipcRenderer.invoke('status'),
    logs: () => ipcRenderer.invoke('logs'),
    saveConfig: (cfg) => ipcRenderer.invoke('save-config', cfg),
    run: (name) => ipcRenderer.invoke('run', name),
    testConnection: (url) => ipcRenderer.invoke('test-connection', url),
    pickDir: () => ipcRenderer.invoke('pick-dir'),
    openPath: (p) => ipcRenderer.invoke('open-path', p),
    onStatus: (fn) => ipcRenderer.on('status', (e, st) => fn(st)),
    onLog: (fn) => ipcRenderer.on('log', (e, entry) => fn(entry)),
});
