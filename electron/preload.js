const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the file system APIs without exposing the entire Electron API
contextBridge.exposeInMainWorld('electronAPI', {
  // File system operations
  readDir: (dirPath) => ipcRenderer.invoke('read-dir', dirPath),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  selectFile: () => ipcRenderer.invoke('select-file'),
  getFileExtension: (fileName) => ipcRenderer.invoke('get-file-extension', fileName),
  
  // Environment info
  isElectron: true,
  platform: process.platform
});
