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
  openMain: () => ipcRenderer.invoke('app:focus'),
  list: () => ipcRenderer.invoke('shelf:list'),
  add: paths => ipcRenderer.invoke('shelf:add', paths),
  remove: paths => ipcRenderer.invoke('shelf:remove', paths),
  startDrag: paths => ipcRenderer.send('shelf:drag', paths),
  menu: (paths, single) => ipcRenderer.invoke('shelf:menu', paths, single),
  rename: (p, name) => ipcRenderer.invoke('shelf:rename', p, name),
  trash: paths => ipcRenderer.invoke('shelf:trash', paths),
  open: p => ipcRenderer.invoke('file:open', p),
  show: p => ipcRenderer.invoke('file:show', p)
});
