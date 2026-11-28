// A small always-on-top circle. Drop files on it and it moves them where they belong.
'use strict';
const { BrowserWindow, screen, app, dialog } = require('electron');
const path = require('path'), fs = require('fs');

const ext = n => { const m = /\.([a-z0-9]+)$/i.exec(n || ''); return m ? m[1].toLowerCase() : ''; };
const T = {
  img: new Set(['jpg', 'jpeg', 'png', 'heic', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'cr2', 'cr3', 'raw', 'psd']), vid: new Set(['mp4', 'mov', 'mkv', 'avi', 'm4v', 'webm', 'mxf']),
  aud: new Set(['mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg']), doc: new Set(['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'md']),
  inst: new Set(['exe', 'msi', 'msix']), arc: new Set(['zip', 'rar', '7z']), proj: new Set(['prproj', 'aep', 'drp', 'blend', 'fig', 'ai'])
};

function candidates(p) {
  const P = n => app.getPath(n); const n = path.basename(p), e = ext(n);
  const c = [];
  if (/^(screenshot|screen shot|צילום מסך|snip)/i.test(n)) c.push(path.join(P('pictures'), 'Screenshots'));
  if (/invoice|receipt|חשבונית|קבלה/i.test(n)) c.push(path.join(P('documents'), 'Invoices'));
  if (T.img.has(e)) c.push(P('pictures')); if (T.vid.has(e)) c.push(P('videos')); if (T.aud.has(e)) c.push(P('music'));
  if (T.doc.has(e)) c.push(P('documents')); if (T.proj.has(e)) c.push(path.join(P('documents'), 'Projects'));
  if (T.inst.has(e)) c.push(path.join(P('downloads'), 'Installers')); if (T.arc.has(e)) c.push(path.join(P('downloads'), 'Archives'));
  c.push(P('documents'), P('desktop'));
  return c;
}

function createDropzone({ preload, html, readSettings, writeSettings, moveFiles, isProtected }) {
  let win = null;
  const S = () => readSettings();
  function open() {
    if (win && !win.isDestroyed()) return win;
    const wa = screen.getPrimaryDisplay().workArea; const pos = S().dropPos || { x: wa.x + wa.width - 130, y: wa.y + wa.height - 150 };
    win = new BrowserWindow({ x: pos.x, y: pos.y, width: 96, height: 96, frame: false, transparent: true, resizable: false, alwaysOnTop: true, skipTaskbar: true, hasShadow: false, focusable: true, show: false,
      webPreferences: { preload, contextIsolation: true, sandbox: false, nodeIntegration: false } });
    win.setAlwaysOnTop(true, 'floating'); win.loadFile(html); win.once('ready-to-show', () => win.showInactive());
    win.on('moved', () => { if (small) return; const [x, y] = win.getPosition(); writeSettings({ dropPos: { x, y } }); });
    win.on('closed', () => { win = null; });
    return win;
  }
  function close() { if (win && !win.isDestroyed()) win.close(); win = null; }
  let small = null;
  function expand(on) {
    if (!win) return;
    if (on) { if (small) return; small = win.getBounds(); const wa = screen.getDisplayMatching(small).workArea;
      win.setBounds({ x: Math.max(wa.x, small.x - 224), y: Math.max(wa.y, small.y - 214), width: 320, height: 310 }); }
    else if (small) { win.setBounds(small); small = null; }
  }
  function suggest(paths) {
    const rules = S().dropRules || {}; const first = paths[0]; const e = ext(first);
    const list = []; if (rules[e]) list.push(rules[e]);
    for (const c of candidates(first)) if (!list.includes(c)) list.push(c);
    return list.filter(d => !isProtected(d)).slice(0, 3).map(d => ({ p: d, name: path.basename(d) }));
  }
  async function move(paths, dest) {
    const ok = paths.filter(p => fs.existsSync(p) && !isProtected(p));
    const res = await moveFiles(ok, dest);
    const e = ext(paths[0]); if (e && res.done.length) { const r = S().dropRules || {}; r[e] = dest; writeSettings({ dropRules: r }); }
    return res;
  }
  async function pick() { const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0]; }
  return { open, close, expand, suggest, move, pick, isOpen: () => !!(win && !win.isDestroyed()) };
}
module.exports = { createDropzone };
