'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('drop', {
  pathOf: f => webUtils.getPathForFile(f),
  suggest: paths => ipcRenderer.invoke('drop:suggest', paths),
  move: (paths, dest) => ipcRenderer.invoke('drop:move', paths, dest),
  pick: () => ipcRenderer.invoke('drop:pick'),
  expand: on => ipcRenderer.invoke('drop:expand', on),
  undo: done => ipcRenderer.invoke('act:undo', done),
  icon: p => ipcRenderer.invoke('file:icon', p, false),
  lang: () => ipcRenderer.invoke('settings:get').then(s => s.lang || 'en'),
  openMain: () => ipcRenderer.invoke('app:focus')
});
