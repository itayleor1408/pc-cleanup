'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, nativeImage, Menu } = require('electron');
const path = require('path'), fs = require('fs'), fsp = fs.promises, os = require('os');
const { Worker } = require('worker_threads');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null, worker = null, updater = null, away = false;
const UD = () => app.getPath('userData');
const SETTINGS = () => path.join(UD(), 'settings.json');
const QDIR = () => path.join(UD(), 'Quarantine');
const MANIFEST = () => path.join(QDIR(), 'manifest.json');

function readJSON(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } }
function writeJSON(f, o) { fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(o)); fs.renameSync(tmp, f); }
const send = (ch, data) => { if (win && !win.isDestroyed()) win.webContents.send(ch, data); };

function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 820, minWidth: 760, minHeight: 600, backgroundColor: '#0e1011', show: false,
    title: 'PC Cleanup', icon: path.join(__dirname, 'build', 'icon.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#8a928e', height: 36 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.on('focus', () => { if (away) { away = false; send('app:back'); } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { createWindow(); setupUpdater(); });
app.on('window-all-closed', () => app.quit());

/* ---------- settings ---------- */
ipcMain.handle('settings:get', () => readJSON(SETTINGS(), {}));
ipcMain.handle('settings:set', (_e, patch) => { const s = { ...readJSON(SETTINGS(), {}), ...patch }; writeJSON(SETTINGS(), s); return s; });
ipcMain.handle('theme:set', (_e, dark) => { try { win.setTitleBarOverlay({ color: '#00000000', symbolColor: dark ? '#8a928e' : '#5d635f', height: 36 }); } catch { } });

/* ---------- folders and drives ---------- */
ipcMain.handle('folders:defaults', () => {
  const list = [['downloads', 'downloads'], ['desktop', 'desktop'], ['documents', 'documents'], ['pictures', 'pictures'], ['videos', 'videos']];
  return list.map(([k, n]) => { try { const p = app.getPath(n); return fs.existsSync(p) ? { key: k, p } : null; } catch { return null; } }).filter(Boolean);
});
ipcMain.handle('folders:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'multiSelections'] });
  return r.canceled ? [] : r.filePaths.filter(p => !isProtected(p));
});
ipcMain.handle('drives', async () => {
  const out = [];
  const letters = process.platform === 'win32' ? 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => l + ':\\') : ['/'];
  for (const d of letters) {
    try { if (!fs.existsSync(d)) continue; const s = await fsp.statfs(d); out.push({ p: d, total: s.blocks * s.bsize, free: s.bavail * s.bsize }); } catch { }
  }
  return out;
});

/* ---------- scanning ---------- */
function workerPath() { return path.join(__dirname, 'scanner.js').replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep); }
ipcMain.handle('scan:start', (_e, roots) => {
  if (worker) { try { worker.terminate(); } catch { } }
  const safe = (roots || []).filter(r => fs.existsSync(r) && !isProtected(r));
  worker = new Worker(workerPath(), { workerData: { roots: safe } });
  const w = worker; w.on('message', m => { send('scan:' + m.type, m); if (m.type !== 'progress') { w.terminate(); if (worker === w) worker = null; } });
  worker.on('error', e => { send('scan:error', { message: String(e.message || e) }); worker = null; });
  return true;
});
ipcMain.handle('scan:ctl', (_e, cmd) => { if (worker) worker.postMessage(cmd); return true; });

/* ---------- previews ---------- */
const iconCache = new Map();
ipcMain.handle('file:icon', async (_e, p, big) => {
  let isDir = false; try { isDir = fs.statSync(p).isDirectory(); } catch { }
  const e = path.extname(p).toLowerCase();
  const key = (isDir ? '<dir>' : ['.exe', '.lnk', '.ico', '.url', '.msi', ''].includes(e) ? p : e) + (big ? 'L' : 'S');
  if (iconCache.has(key)) return iconCache.get(key);
  try { const img = await app.getFileIcon(p, { size: big ? 'large' : 'normal' }); const u = img.toDataURL(); iconCache.set(key, u); return u; } catch { return null; }
});
ipcMain.handle('file:thumb', async (_e, p, w) => {
  try { const img = await nativeImage.createThumbnailFromPath(p, { width: w, height: w }); return img.isEmpty() ? null : img.toDataURL(); } catch { return null; }
});
ipcMain.handle('file:text', async (_e, p) => {
  try { const fd = await fsp.open(p, 'r'); const b = Buffer.alloc(6000); const { bytesRead } = await fd.read(b, 0, 6000, 0); await fd.close(); return b.slice(0, bytesRead).toString('utf8'); } catch { return null; }
});
ipcMain.handle('file:list', async (_e, d) => {
  try {
    const ents = (await fsp.readdir(d, { withFileTypes: true })).filter(x => !x.name.startsWith('.')).slice(0, 120);
    const out = [];
    for (const x of ents) { const p = path.join(d, x.name); let size = 0; if (x.isFile()) { try { size = (await fsp.stat(p)).size; } catch { } } out.push({ p, name: x.name, isDir: x.isDirectory(), size }); }
    return out.sort((a, b) => (b.isDir - a.isDir) || a.name.localeCompare(b.name));
  } catch { return []; }
});
ipcMain.handle('file:inuse', async (_e, p) => {
  try { const st = await fsp.stat(p); if (st.isDirectory()) return false; const fd = await fsp.open(p, 'r+'); await fd.close(); return false; }
  catch (e) { return ['EBUSY', 'EPERM', 'EACCES'].includes(e.code); }
});
ipcMain.handle('file:open', async (_e, p) => { away = true; const r = await shell.openPath(p); if (r) away = false; return r; });
ipcMain.handle('file:show', (_e, p) => { away = true; shell.showItemInFolder(p); return true; });

/* ---------- safety ---------- */
function isProtected(p) {
  const n = path.resolve(p).toLowerCase();
  const sys = [process.env.SystemRoot, process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.ProgramData, process.env.APPDATA, process.env.LOCALAPPDATA, UD()]
    .filter(Boolean).map(x => path.resolve(x).toLowerCase());
  if (path.parse(n).root === n) return true;
  if (/^[a-z]:\\?$/.test(n)) return true;
  return sys.some(s => n === s || n.startsWith(s + path.sep));
}
function insideRoots(p) {
  const roots = (readJSON(SETTINGS(), {}).roots || []).map(r => path.resolve(r).toLowerCase());
  const n = path.resolve(p).toLowerCase();
  return roots.some(r => n.startsWith(r + path.sep));
}
function freeName(p) { if (!fs.existsSync(p)) return p; const d = path.dirname(p), e = path.extname(p), b = path.basename(p, e); for (let i = 2; ; i++) { const q = path.join(d, `${b} (${i})${e}`); if (!fs.existsSync(q)) return q; } }
async function movePath(src, dst) {
  await fsp.mkdir(path.dirname(dst), { recursive: true });
  try { await fsp.rename(src, dst); }
  catch (e) {
    if (e.code !== 'EXDEV') throw e;
    await fsp.cp(src, dst, { recursive: true, errorOnExist: true, force: false, preserveTimestamps: true });
    await fsp.rm(src, { recursive: true });
  }
}
function destFor(key) {
  if (key === 'screenshots') return path.join(app.getPath('pictures'), 'Screenshots');
  return null;
}

/* ---------- actions: quarantine, move, undo ---------- */
ipcMain.handle('act:apply', async (_e, { action, paths, dest }) => {
  const done = [], skipped = [];
  const manifest = readJSON(MANIFEST(), []);
  const day = new Date().toISOString().slice(0, 10);
  for (const src of paths) {
    try {
      if (!fs.existsSync(src)) { skipped.push({ p: src, reason: 'missing' }); continue; }
      if (isProtected(src) || !insideRoots(src)) { skipped.push({ p: src, reason: 'protected' }); continue; }
      let to;
      if (action === 'quarantine') to = path.join(QDIR(), day, Date.now().toString(36) + Math.random().toString(36).slice(2, 6), path.basename(src));
      else if (action === 'move') { const d = destFor(dest); if (!d) { skipped.push({ p: src, reason: 'dest' }); continue; } to = freeName(path.join(d, path.basename(src))); }
      else continue;
      let size = 0; try { const st = await fsp.stat(src); size = st.isDirectory() ? 0 : st.size; } catch { }
      await movePath(src, to);
      done.push({ from: src, to, size });
      if (action === 'quarantine') manifest.push({ from: src, to, size, t: Date.now() });
    } catch (e) {
      skipped.push({ p: src, reason: ['EBUSY', 'EPERM', 'EACCES'].includes(e.code) ? 'locked' : 'error', msg: String(e.message || e) });
    }
  }
  writeJSON(MANIFEST(), manifest);
  return { done, skipped };
});
ipcMain.handle('act:undo', async (_e, done) => {
  let ok = 0; const manifest = readJSON(MANIFEST(), []);
  for (const d of done || []) {
    try {
      if (!fs.existsSync(d.to)) continue;
      const back = freeName(d.from);
      await movePath(d.to, back); ok++;
      const i = manifest.findIndex(m => m.to === d.to); if (i >= 0) manifest.splice(i, 1);
      try { const parent = path.dirname(d.to); if (parent.startsWith(QDIR()) && !(await fsp.readdir(parent)).length) await fsp.rmdir(parent); } catch { }
    } catch { }
  }
  writeJSON(MANIFEST(), manifest);
  return ok;
});
ipcMain.handle('q:info', () => { const m = readJSON(MANIFEST(), []).filter(x => fs.existsSync(x.to)); return { n: m.length, size: m.reduce((a, x) => a + (x.size || 0), 0), dir: QDIR() }; });
ipcMain.handle('q:open', () => { fs.mkdirSync(QDIR(), { recursive: true }); shell.openPath(QDIR()); });
ipcMain.handle('q:empty', async (_e, days, labels) => {
  const cut = Date.now() - days * 864e5; const m = readJSON(MANIFEST(), []);
  const old = m.filter(x => x.t < cut && fs.existsSync(x.to));
  if (!old.length) return { removed: 0, none: true };
  const size = old.reduce((a, x) => a + (x.size || 0), 0);
  const r = await dialog.showMessageBox(win, { type: 'warning', buttons: [labels.del, labels.cancel], defaultId: 1, cancelId: 1, title: labels.title, message: labels.msg.replace('{n}', old.length).replace('{s}', (size / 1e9).toFixed(2) + ' GB'), detail: labels.detail });
  if (r.response !== 0) return { removed: 0 };
  let removed = 0;
  for (const x of old) { try { await fsp.rm(path.dirname(x.to), { recursive: true, force: true }); removed++; } catch { } }
  writeJSON(MANIFEST(), m.filter(x => !old.includes(x)));
  return { removed };
});

/* ---------- updates ---------- */
function setupUpdater() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoDownload = true; autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.on('update-available', i => send('upd', { s: 'available', v: i.version }));
    autoUpdater.on('download-progress', p => send('upd', { s: 'progress', p: Math.round(p.percent) }));
    autoUpdater.on('update-downloaded', i => send('upd', { s: 'ready', v: i.version }));
    autoUpdater.on('update-not-available', () => send('upd', { s: 'none' }));
    autoUpdater.on('error', e => send('upd', { s: 'error', m: String(e && e.message || e) }));
    updater = autoUpdater;
    setTimeout(() => autoUpdater.checkForUpdates().catch(() => { }), 5000);
  } catch { }
}
ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('upd:check', async () => { if (!updater) { send('upd', { s: 'dev' }); return; } try { await updater.checkForUpdates(); } catch (e) { send('upd', { s: 'error', m: String(e.message || e) }); } });
ipcMain.handle('upd:install', () => { if (updater) updater.quitAndInstall(); });
