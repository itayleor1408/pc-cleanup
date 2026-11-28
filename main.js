'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, nativeImage, Menu } = require('electron');
const path = require('path'), fs = require('fs'), fsp = fs.promises, os = require('os');
const { Worker } = require('worker_threads');
const { refinePhotos } = require('./photos');
const { scanCaches, clearCache, cancelClear } = require('./caches');
const { createAI } = require('./ai');
const { createDropzone } = require('./dropzone');
const { safeStorage } = require('electron');
const RB = require('./recycle');
const toRecycle = () => (readJSON(SETTINGS(), {}).removeTo || 'recycle') === 'recycle';
let INDEX = [], DIRS = [];

// crash log, so problems on a user's PC can be found
const LOGF = () => { try { return path.join(app.getPath('userData'), 'main.log'); } catch { return path.join(os.tmpdir(), 'pc-cleanup-main.log'); } };
function log(...a) { const line = new Date().toISOString() + ' ' + a.map(x => x && x.stack ? x.stack : String(x)).join(' ') + '\n'; try { fs.appendFileSync(LOGF(), line); } catch { } if (process.env.PCC_LOG_STDOUT) process.stdout.write(line); }
process.on('uncaughtException', e => log('uncaught', e));
process.on('unhandledRejection', e => log('unhandled', e));
log('start', app.getVersion(), process.platform, process.versions.electron);
if (!app.requestSingleInstanceLock()) { log('second instance, quitting'); app.quit(); }
// If the graphics driver failed last time, start without GPU acceleration.
try { const st = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'settings.json'), 'utf8')); if (st.noGpu) { app.disableHardwareAcceleration(); log('gpu disabled by fallback'); } } catch { }
app.on('child-process-gone', (_e, d) => {
  log('child gone', d.type, d.reason, d.exitCode);
  if (d.type === 'GPU' && d.reason !== 'clean-exit') { try { const f = path.join(app.getPath('userData'), 'settings.json'); const st = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; if (!st.noGpu) { st.noGpu = true; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(st)); app.relaunch(); app.exit(0); } } catch (e) { log(e); } }
});

let win = null, worker = null, updater = null, away = false;
const UD = () => app.getPath('userData');
const SETTINGS = () => path.join(UD(), 'settings.json');
const QDIR = () => path.join(UD(), 'Quarantine');
const MANIFEST = () => path.join(QDIR(), 'manifest.json');

function readJSON(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } }
function writeJSON(f, o) { fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(o)); fs.renameSync(tmp, f); }
const send = (ch, data) => { if (win && !win.isDestroyed()) win.webContents.send(ch, data); };

function createWindow() {
  log('creating window');
  win = new BrowserWindow({
    width: 1240, height: 820, minWidth: 760, minHeight: 600, backgroundColor: '#0e1011', show: false,
    title: 'PC Cleanup', icon: path.join(__dirname, 'build', 'icon.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#8a928e', height: 36 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  const reveal = why => { if (win && !win.isDestroyed() && !win.isVisible()) { log('show window:', why); win.show(); win.focus(); } };
  win.once('ready-to-show', () => reveal('ready'));
  setTimeout(() => reveal('timeout fallback'), 2500);
  win.webContents.on('did-fail-load', (_e, code, desc) => log('load failed', code, desc));
  win.webContents.on('render-process-gone', (_e, d) => { log('renderer gone', d.reason); if (d.reason !== 'clean-exit' && win && !win.isDestroyed()) win.reload(); });
  win.on('focus', () => { if (away) { away = false; send('app:back'); } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
}

app.on('second-instance', () => { log('second-instance'); if (win && !win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } else if (app.isReady()) createWindow(); });
app.whenReady().then(() => { createWindow(); setupUpdater(); if (readJSON(SETTINGS(), {}).dropzone) DZ().open(); });
app.on('window-all-closed', () => app.quit());

/* ---------- settings ---------- */
ipcMain.handle('settings:get', () => readJSON(SETTINGS(), {}));
ipcMain.handle('settings:set', (_e, patch) => { const s = { ...readJSON(SETTINGS(), {}), ...patch }; writeJSON(SETTINGS(), s); return s; });
ipcMain.handle('theme:set', (_e, dark) => { try { win.setTitleBarOverlay({ color: '#00000000', symbolColor: dark ? '#8a928e' : '#5d635f', height: 36 }); } catch { } });

/* ---------- folders and drives ---------- */
ipcMain.handle('folders:defaults', () => {
  const list = [['downloads', 'downloads'], ['desktop', 'desktop'], ['documents', 'documents'], ['pictures', 'pictures'], ['videos', 'videos']];
  const home = path.resolve(os.homedir()).toLowerCase();
  return list.map(([k, n]) => { try { const p = app.getPath(n); return fs.existsSync(p) && path.resolve(p).toLowerCase() !== home ? { key: k, p } : null; } catch { return null; } }).filter(Boolean);
});
ipcMain.handle('folders:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'multiSelections'] });
  return r.canceled ? [] : r.filePaths.filter(p => !isSystem(p));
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
  let safe = [...new Set((roots || []).map(r => path.resolve(r)))].filter(r => fs.existsSync(r) && !isSystem(r));
  safe = safe.filter(r => !safe.some(o => o !== r && r.toLowerCase().startsWith(o.toLowerCase() + path.sep))); // skip folders already inside another chosen folder
  worker = new Worker(workerPath(), { workerData: { roots: safe, home: os.homedir() } });
  const w = worker; w.on('message', async m => {
    if (m.type === 'progress') { send('scan:progress', m); return; }
    w.terminate(); if (worker === w) worker = null;
    if (m.type !== 'done') { send('scan:' + m.type, m); return; }
    INDEX = m.index || []; DIRS = m.dirIndex || [];
    const cand = m.cards.filter(c => c.k === 'photosCand'); let cards = m.cards.filter(c => c.k !== 'photosCand');
    send('scan:progress', { stage: 3, found: m.found, bytes: m.bytes, cur: '' });
    let photos = []; try { photos = await refinePhotos(cand, (d, t) => send('scan:progress', { stage: 3, found: m.found, bytes: m.bytes, cur: '', hashed: d, toHash: t })); } catch { }
    let caches = []; try { caches = await scanCaches(); } catch { }
    const order = { cache: 0, dups: 1, empty: 2, partial: 3, hebfix: 4, photos: 6, versions: 7 };
    cards = [...caches, ...photos, ...cards].sort((a, b) => (order[a.k] ?? (a.reason === 'sensitive' ? 5 : 8)) - (order[b.k] ?? (b.reason === 'sensitive' ? 5 : 8)));
    cards.forEach((c, i) => { c.id = 'c' + Date.now().toString(36) + i; });
    send('scan:done', { cards, found: m.found, bytes: m.bytes, files: INDEX.length });
  });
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
function isSystem(p) {
  const n = path.resolve(p).toLowerCase();
  const sys = [process.env.SystemRoot, process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.ProgramData, process.env.APPDATA, process.env.LOCALAPPDATA, UD()]
    .filter(Boolean).map(x => path.resolve(x).toLowerCase());
  return sys.some(s => n === s || n.startsWith(s + path.sep));
}
// Places that may be scanned but never moved or removed themselves (their contents can be).
function isProtected(p) {
  const n = path.resolve(p).toLowerCase();
  if (isSystem(p)) return true;
  if (path.parse(n).root === n || /^[a-z]:\\?$/.test(n)) return true;
  const home = path.resolve(os.homedir()).toLowerCase();
  const fixed = [home, path.dirname(home)];
  for (const k of ['desktop', 'documents', 'downloads', 'pictures', 'videos', 'music']) { try { fixed.push(path.resolve(app.getPath(k)).toLowerCase()); } catch { } }
  return fixed.includes(n);
}
function insideRoots(p) {
  const roots = (readJSON(SETTINGS(), {}).roots || []).map(r => path.resolve(r).toLowerCase());
  const n = path.resolve(p).toLowerCase();
  return roots.some(r => n.startsWith(r.endsWith(path.sep) ? r : r + path.sep));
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
  if (key === 'private') return path.join(app.getPath('documents'), 'Private');
  return null;
}

/* ---------- actions: quarantine, move, undo ---------- */
const BIG = 4e9; // Windows may delete things this big for good instead of recycling them, so they go to a holding folder on the same drive
ipcMain.handle('act:apply', async (_e, { action, paths, dest, sizes: known }) => {
  if (action === 'quarantine' && toRecycle()) {
    const ok = [], skipped = [], sizes = {}, done = [], manifest = readJSON(MANIFEST(), []), day = new Date().toISOString().slice(0, 10);
    for (const src of paths) {
      if (!fs.existsSync(src)) { skipped.push({ p: src, reason: 'missing' }); continue; }
      if (isProtected(src) || !insideRoots(src)) { skipped.push({ p: src, reason: 'protected' }); continue; }
      try { const st = await fsp.stat(src); sizes[src] = st.isDirectory() ? ((known && known[src]) || 0) : st.size; } catch { }
      if ((sizes[src] || 0) > BIG) {
        try { const to = path.join(path.parse(path.resolve(src)).root, 'PC Cleanup Holding', day, Date.now().toString(36) + Math.random().toString(36).slice(2, 6), path.basename(src)); await movePath(src, to); done.push({ from: src, to, size: sizes[src], hold: true }); manifest.push({ from: src, to, size: sizes[src], t: Date.now(), hold: true }); }
        catch (e) { skipped.push({ p: src, reason: 'locked' }); }
        continue;
      }
      ok.push(src);
    }
    writeJSON(MANIFEST(), manifest);
    const r = await RB.recycle(ok, sizes); return { done: [...done, ...r.done], skipped: [...skipped, ...r.skipped] };
  }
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
ipcMain.handle('act:rename', async (_e, items) => {
  const done = [], skipped = [];
  for (const it of items || []) {
    try {
      if (!fs.existsSync(it.p) || isProtected(it.p) || !insideRoots(it.p)) { skipped.push({ p: it.p, reason: 'protected' }); continue; }
      const nn = String(it.newName || '').replace(/[\\/:*?"<>|]/g, '_').trim(); if (!nn) { skipped.push({ p: it.p, reason: 'name' }); continue; }
      const to = freeName(path.join(path.dirname(it.p), nn)); await fsp.rename(it.p, to); done.push({ from: it.p, to, size: 0 });
    } catch (e) { skipped.push({ p: it.p, reason: 'locked' }); }
  }
  return { done, skipped };
});
ipcMain.handle('act:purge', async (_e, done, labels) => {
  const items = (done || []).filter(d => d.to && !d.mk && fs.existsSync(d.to) && (d.rb || d.hold || d.to.startsWith(QDIR())));
  if (!items.length) return { removed: 0, none: true };
  const size = items.reduce((a, d) => a + (d.size || 0), 0);
  const r = await dialog.showMessageBox(win, { type: 'warning', buttons: [labels.del, labels.cancel], defaultId: 1, cancelId: 1, title: labels.title, message: labels.msg.replace('{n}', items.length).replace('{s}', (size / 1e6).toFixed(1) + ' MB'), detail: labels.detail });
  if (r.response !== 0) return { removed: 0 };
  let removed = 0; const manifest = readJSON(MANIFEST(), []);
  for (const d of items) { try { if (d.rb) { if (await RB.purge(d)) removed++; } else { await fsp.rm(path.dirname(d.to), { recursive: true, force: true }); removed++; const i = manifest.findIndex(m => m.to === d.to); if (i >= 0) manifest.splice(i, 1); } } catch { } }
  writeJSON(MANIFEST(), manifest); return { removed };
});
ipcMain.handle('q:toRecycle', async () => {
  const m = readJSON(MANIFEST(), []); let moved = 0; const keep = [];
  for (const x of m) { if (x.hold) { keep.push(x); continue; } try { if (fs.existsSync(x.to)) { await shell.trashItem(x.to); moved++; try { const parent = path.dirname(x.to); if (!(await fsp.readdir(parent)).length) await fsp.rmdir(parent); } catch { } } } catch { keep.push(x); } }
  writeJSON(MANIFEST(), keep); return moved;
});
ipcMain.handle('cache:clear', async (_e, id, closeFirst) => clearCache(id, !!closeFirst, p => send('cache:progress', p)));
ipcMain.handle('cache:cancel', () => cancelClear());
ipcMain.handle('act:undo', async (_e, done) => {
  let ok = 0; const manifest = readJSON(MANIFEST(), []);
  for (const d of [...(done || [])].reverse()) {
    if (d.mk) { try { if (!(await fsp.readdir(d.mk)).length) { await fsp.rmdir(d.mk); ok++; } } catch { } continue; }
    if (d.rb) { try { if (await RB.restore(d)) ok++; } catch { } continue; }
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

/* ---------- plan executor (AI plans and drop zone) ---------- */
function allowedSource(p) { if (isProtected(p)) return false; const n = path.resolve(p).toLowerCase(); return insideRoots(p) || n.startsWith(path.resolve(os.homedir()).toLowerCase() + path.sep); }
async function runSteps(steps) {
  const done = [], failed = []; const manifest = readJSON(MANIFEST(), []); const day = new Date().toISOString().slice(0, 10);
  for (const s of steps) {
    const src = s.path ? path.resolve(s.path) : '';
    try {
      if (s.action === 'create_folder') {
        if (isProtected(src)) { failed.push({ path: s.path, reason: 'protected place' }); continue; }
        if (!fs.existsSync(src)) { await fsp.mkdir(src, { recursive: true }); done.push({ mk: src }); }
        continue;
      }
      if (!fs.existsSync(src)) { failed.push({ path: s.path, reason: 'not found' }); continue; }
      if (!allowedSource(src)) { failed.push({ path: s.path, reason: 'protected place' }); continue; }
      let to = null, size = 0; try { const st = await fsp.stat(src); size = st.isDirectory() ? 0 : st.size; } catch { }
      if (s.action === 'move') {
        const dest = path.resolve(s.destination || ''); if (!s.destination || isProtected(dest)) { failed.push({ path: s.path, reason: 'bad destination' }); continue; }
        if (dest.toLowerCase().startsWith(src.toLowerCase() + path.sep)) { failed.push({ path: s.path, reason: 'cannot move into itself' }); continue; }
        if (!fs.existsSync(dest)) { await fsp.mkdir(dest, { recursive: true }); done.push({ mk: dest }); }
        to = freeName(path.join(dest, path.basename(src)));
      } else if (s.action === 'rename') {
        const nn = String(s.new_name || '').replace(/[\\/:*?"<>|]/g, '_').trim(); if (!nn) { failed.push({ path: s.path, reason: 'bad name' }); continue; }
        to = freeName(path.join(path.dirname(src), nn));
      } else if (s.action === 'quarantine' && toRecycle()) {
        const r = await RB.recycle([src], { [src]: size }); if (r.done.length) done.push(r.done[0]); else failed.push({ path: s.path, reason: 'in use or locked' }); continue;
      } else if (s.action === 'quarantine') {
        to = path.join(QDIR(), day, Date.now().toString(36) + Math.random().toString(36).slice(2, 6), path.basename(src));
      } else { failed.push({ path: s.path, reason: 'unknown action' }); continue; }
      await movePath(src, to); done.push({ from: src, to, size });
      if (s.action === 'quarantine') manifest.push({ from: src, to, size, t: Date.now() });
    } catch (e) { failed.push({ path: s.path, reason: ['EBUSY', 'EPERM', 'EACCES'].includes(e.code) ? 'in use or locked' : 'error' }); }
  }
  writeJSON(MANIFEST(), manifest);
  return { done, failed };
}

/* ---------- drop zone ---------- */
let dz = null;
const DZ = () => dz || (dz = createDropzone({
  preload: path.join(__dirname, 'preload-drop.js'), html: path.join(__dirname, 'renderer', 'drop.html'),
  readSettings: () => readJSON(SETTINGS(), {}), writeSettings: p => writeJSON(SETTINGS(), { ...readJSON(SETTINGS(), {}), ...p }), isProtected,
  moveFiles: async (paths, dest) => {
    const res = await runSteps(paths.map(p => ({ action: 'move', path: p, destination: dest })));
    if (res.done.some(d => !d.mk)) {
      const st = readJSON(SETTINGS(), {}); const hist = st.hist || [];
      hist.push({ id: Date.now().toString(36) + 'd', t: Date.now(), a: 'drop', label: paths.length > 1 ? paths.length + ' files → ' + path.basename(dest) : path.basename(paths[0]) + ' → ' + path.basename(dest), p: paths[0], bytes: 0, xp: 5, done: res.done, undone: false });
      writeJSON(SETTINGS(), { ...st, hist: hist.slice(-400) }); send('hist:changed');
    }
    return res;
  }
}));
ipcMain.handle('drop:suggest', (_e, paths) => DZ().suggest(paths));
ipcMain.handle('drop:move', (_e, paths, dest) => DZ().move(paths, dest));
ipcMain.handle('drop:pick', () => DZ().pick());
ipcMain.handle('drop:expand', (_e, on) => DZ().expand(on));
ipcMain.handle('dropzone:set', (_e, on) => { writeJSON(SETTINGS(), { ...readJSON(SETTINGS(), {}), dropzone: !!on }); if (on) DZ().open(); else DZ().close(); return on; });
ipcMain.handle('app:uninstall', () => shell.openExternal('ms-settings:appsfeatures'));
ipcMain.handle('app:focus', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });

/* ---------- AI assistant ---------- */
const KEYF = () => path.join(UD(), 'ai.key');
function getKey() { if (process.env.PCC_AI_KEY) return process.env.PCC_AI_KEY; try { const b = fs.readFileSync(KEYF()); return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : null; } catch { return null; } }
const AI = createAI({
  getIndex: () => INDEX, getDirs: () => DIRS, getRoots: () => readJSON(SETTINGS(), {}).roots || [], send, runSteps, getKey,
  readSettings: () => readJSON(SETTINGS(), {}), writeSettings: p => writeJSON(SETTINGS(), { ...readJSON(SETTINGS(), {}), ...p }),
  folders: () => { const o = {}; for (const n of ['desktop', 'documents', 'downloads', 'pictures', 'videos', 'music']) { try { o[n] = app.getPath(n); } catch { } } return o; }
});
ipcMain.handle('ai:key:set', (_e, k) => { if (!safeStorage.isEncryptionAvailable()) return { ok: false, reason: 'encryption' }; const key = String(k || '').trim(); if (!/^sk-ant-/.test(key)) return { ok: false, reason: 'format' }; fs.mkdirSync(UD(), { recursive: true }); fs.writeFileSync(KEYF(), safeStorage.encryptString(key)); return { ok: true }; });
ipcMain.handle('ai:key:has', () => !!getKey());
ipcMain.handle('ai:key:clear', () => { try { fs.unlinkSync(KEYF()); } catch { } return true; });
ipcMain.handle('ai:send', (_e, text, ctx) => { if (AI.isBusy()) return false; AI.reset(); let msg = String(text || '').slice(0, 4000); if (ctx) msg = '[What the user sees in the app right now: ' + JSON.stringify(ctx).slice(0, 6000) + ']\n\n' + msg; return AI.send(msg); });
ipcMain.handle('ai:answer', (_e, id, data) => AI.answer(id, data));
ipcMain.handle('ai:reset', () => AI.reset());
ipcMain.handle('ai:indexed', () => INDEX.length);
// Mic: starts Windows voice typing (same as pressing Win+H) in the focused text box.
ipcMain.handle('voice:start', () => new Promise(res => {
  if (process.platform !== 'win32') return res(false);
  const ps = "$s='[DllImport(\"user32.dll\")] public static extern void keybd_event(byte b, byte s, uint f, UIntPtr e);';$k=Add-Type -MemberDefinition $s -Name K -Namespace W -PassThru;$z=[UIntPtr]::Zero;$k::keybd_event(0x5B,0,0,$z);$k::keybd_event(0x48,0,0,$z);$k::keybd_event(0x48,0,2,$z);$k::keybd_event(0x5B,0,2,$z)";
  require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps], { windowsHide: true }, err => res(!err));
}));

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
