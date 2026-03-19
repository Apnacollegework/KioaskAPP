const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kiosk', {
  close: () => ipcRenderer.send('kiosk:close'),
});

