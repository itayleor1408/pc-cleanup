'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const on = (ch, fn) => ipcRenderer.on(ch, (_e, d) => fn(d));
contextBridge.exposeInMainWorld('api', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: p => ipcRenderer.invoke('settings:set', p),
  setTheme: dark => ipcRenderer.invoke('theme:set', dark),
  defaultFolders: () => ipcRenderer.invoke('folders:defaults'),
  pickFolders: () => ipcRenderer.invoke('folders:pick'),
  drives: () => ipcRenderer.invoke('drives'),
  scan: roots => ipcRenderer.invoke('scan:start', roots),
  scanCtl: cmd => ipcRenderer.invoke('scan:ctl', cmd),
  icon: (p, big) => ipcRenderer.invoke('file:icon', p, big),
  thumb: (p, w) => ipcRenderer.invoke('file:thumb', p, w),
  text: p => ipcRenderer.invoke('file:text', p),
  list: d => ipcRenderer.invoke('file:list', d),
  inUse: p => ipcRenderer.invoke('file:inuse', p),
  open: p => ipcRenderer.invoke('file:open', p),
  show: p => ipcRenderer.invoke('file:show', p),
  apply: o => ipcRenderer.invoke('act:apply', o),
  undo: done => ipcRenderer.invoke('act:undo', done),
  qInfo: () => ipcRenderer.invoke('q:info'),
  qOpen: () => ipcRenderer.invoke('q:open'),
  qEmpty: (days, labels) => ipcRenderer.invoke('q:empty', days, labels),
  version: () => ipcRenderer.invoke('app:version'),
  checkUpdate: () => ipcRenderer.invoke('upd:check'),
  installUpdate: () => ipcRenderer.invoke('upd:install'),
  on
});
