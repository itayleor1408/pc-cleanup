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
const { createPolicy, discoverApps, within, norm } = require('./safety');
const { createOperations, moveVerified } = require('./operations');
const { createInvestigator } = require('./investigator');
const CACHES = require('./caches');
if (process.env.PCC_USER_DATA) app.setPath('userData', process.env.PCC_USER_DATA);
let INDEX = [], DIRS = [], APPS = [], CARDS = [], scanSummary = null, scanGeneration = 0;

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

function readJSON(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { try { return JSON.parse(fs.readFileSync(f + '.bak', 'utf8')); } catch { return d; } } }
function writeJSON(f, o) { fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(o)); if (fs.existsSync(f)) { try { JSON.parse(fs.readFileSync(f, 'utf8')); fs.copyFileSync(f, f + '.bak'); } catch { } } fs.renameSync(tmp, f); }
const patchSettings = patch => writeJSON(SETTINGS(), { ...readJSON(SETTINGS(), {}), ...patch });
let SET_CACHE = null, SET_MTIME = -1;
function policySettings() { let t = -2; try { t = fs.statSync(SETTINGS()).mtimeMs; } catch { } if (t !== SET_MTIME || !SET_CACHE) { SET_CACHE = readJSON(SETTINGS(), {}); SET_MTIME = t; } return SET_CACHE; }
const policy = createPolicy({ settings: policySettings, userData: UD(), fixed: ['desktop','documents','downloads','pictures','videos','music'].map(k => { try { return app.getPath(k); } catch { return null; } }), apps: () => APPS });
CACHES.setPolicy(policy);
const OPS = createOperations({ file: path.join(UD(), 'operations.json'), readJSON, writeJSON, policy, settings: () => readJSON(SETTINGS(), {}), writeSettings: patchSettings, caches: CACHES, legacyRecovery: readJSON(MANIFEST(), []) });
try { const saved = readJSON(path.join(UD(), 'scan-index.json'), null); if (saved) { INDEX = saved.index || []; DIRS = saved.dirs || []; CARDS = (saved.cards || []).filter(c => c.k !== 'cache'); scanSummary = saved.summary; } } catch { }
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
app.whenReady().then(async () => { createWindow(); setupUpdater(); APPS = await discoverApps(); send('apps:ready'); if (readJSON(SETTINGS(), {}).dropzone) DZ().open(); });
app.on('window-all-closed', () => app.quit());

/* ---------- settings ---------- */
ipcMain.handle('settings:get', () => readJSON(SETTINGS(), {}));
ipcMain.handle('settings:set', (_e, patch) => { const blocked = ['protected']; /* protection only changes through protection:set */ const clean = Object.fromEntries(Object.entries(patch || {}).filter(([k]) => !blocked.includes(k) && !k.startsWith('__'))); if (clean.aiProvider && !['gemini','openrouter','ollama','claude'].includes(clean.aiProvider)) throw new Error('Unsupported AI provider'); if (clean.roots && (!Array.isArray(clean.roots) || clean.roots.some(p => typeof p !== 'string' || !path.isAbsolute(p)))) throw new Error('Invalid scan roots'); patchSettings(clean); return readJSON(SETTINGS(), {}); });
ipcMain.handle('theme:set', (_e, dark) => { try { win.setTitleBarOverlay({ color: '#00000000', symbolColor: dark ? '#8a928e' : '#5d635f', height: 36 }); } catch { } });

/* ---------- folders and drives ---------- */
ipcMain.handle('folders:defaults', () => {
  const list = [['downloads', 'downloads'], ['desktop', 'desktop'], ['documents', 'documents'], ['pictures', 'pictures'], ['videos', 'videos']];
  const home = path.resolve(os.homedir()).toLowerCase();
  return list.map(([k, n]) => { try { const p = app.getPath(n); return fs.existsSync(p) && path.resolve(p).toLowerCase() !== home ? { key: k, p } : null; } catch { return null; } }).filter(Boolean);
});
ipcMain.handle('folders:pick', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'multiSelections'] });
  return r.canceled ? [] : r.filePaths;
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
ipcMain.handle('scan:start', async (_e, roots) => {
  if (OPS.list().busy) throw new Error('Wait for the current operation to finish');
  const generation = ++scanGeneration;
  if (worker) { await worker.terminate(); worker = null; }
  let safe = [...new Set((roots || []).filter(p => typeof p === 'string' && path.isAbsolute(p)).map(r => path.resolve(r)))].filter(r => fs.existsSync(r) && !policy.userReason(r));
  safe = safe.filter(r => !safe.some(o => o !== r && within(r, o)));
  if (!safe.length) throw new Error('Choose at least one available, unprotected scan folder');
  for (const r of safe) if (fs.lstatSync(r).isSymbolicLink()) throw new Error('Choose a real folder, not a link or junction');
  patchSettings({ roots: safe }); APPS = await discoverApps(); if (generation !== scanGeneration) return false;
  worker = new Worker(workerPath(), { workerData: { roots: safe, home: os.homedir(), apps: APPS } });
  const w = worker;
  w.on('message', async m => {
    if (generation !== scanGeneration) return;
    if (m.type === 'progress') { send('scan:progress', m); return; }
    w.terminate(); if (worker === w) worker = null;
    if (m.type !== 'done') { send('scan:' + m.type, m); return; }
    const index = m.index || [], dirs = m.dirIndex || [];
    let photos = [], caches = [];
    try { photos = await refinePhotos(m.cards.filter(c => c.k === 'photosCand')); } catch { }
    try { caches = await scanCaches(); } catch (e) { log('cache scan:', e.message); }
    if (generation !== scanGeneration) return;
    INDEX = index; DIRS = dirs;
    CARDS = [...caches, ...photos, ...m.cards.filter(c => c.k !== 'photosCand')].map((c, i) => ({ ...c, id: 'c' + i }));
    scanSummary = { t: Date.now(), roots: safe, found: m.found, bytes: m.bytes, skipped: m.skipped };
    writeJSON(path.join(UD(), 'scan-index.json'), { index: INDEX, dirs: DIRS, cards: CARDS.filter(c => c.k !== 'cache'), summary: scanSummary });
    send('scan:done', { ...scanSummary, cards: visibleCards() });
  });
  w.on('error', e => { if (generation === scanGeneration) { send('scan:error', { message: e.message }); worker = null; } }); return true;
});
ipcMain.handle('scan:ctl', async (_e, cmd) => { if (cmd === 'cancel') { scanGeneration++; if (worker) await worker.terminate(); worker = null; send('scan:cancelled'); } else if (worker) worker.postMessage(cmd); return true; });
const decorated = f => ({ ...f, protection: f.app ? 'Application components are protected' : policy.reason(f.p, { descendants: !!f.isDir }), owner: policy.owner(f.p)?.name || (f.app ? path.basename(f.app) : null) });
function visibleCards() {
  const appFiles = new Set(INDEX.filter(f => f.app).map(f => f.p));
  return CARDS.map(c => {
    if (c.k === 'cache') return c;
    if (c.reason === 'app') return c.items.every(x => fs.existsSync(x.p)) && !(readJSON(SETTINGS(), {}).protected || []).some(x => norm(x.p) === norm(c.items[0].p)) ? c : { ...c, items: [] }; // program cards offer Uninstall, never Recycle
    const items = c.items.filter(x => fs.existsSync(x.p) && !policy.reason(x.p, { descendants: !!x.isDir }) && !appFiles.has(x.p));
    return { ...c, items, win: c.win ? items.length ? [Math.min(c.win[0] || 0, items.length - 1)] : [] : undefined };
  }).filter(c => c.items.length && (!['dups','photos','versions'].includes(c.k) || c.items.length > 1));
}
ipcMain.handle('library:state', () => ({ summary: scanSummary, cards: visibleCards(), apps: APPS, operations: OPS.list() }));
// "Hide protected" over a whole-drive scan: check each folder once (memo) instead of every file walking up
// the disk, work in slices so the window stays responsive, and remember the answer until the scan or the
// protection list changes, so paging is instant.
let HIDE_MEMO = null;
async function withoutProtected(list, folders) {
  const st = policySettings(), key = JSON.stringify(st.protected || []) + '|' + list.length + '|' + folders;
  if (HIDE_MEMO && HIDE_MEMO.list === list && HIDE_MEMO.key === key) return HIDE_MEMO.out;
  const { PROGRAM_NAMES } = require('./safety'), dirMemo = new Map(), keep = (st.protected || []).map(x => x.p);
  const dirReason = d => { if (!dirMemo.has(d)) dirMemo.set(d, policy.reason(d)); return dirMemo.get(d); };
  const out = [];
  for (let i = 0; i < list.length;) {
    const until = Date.now() + 25;
    for (let j = i; j < list.length; j++, i = j) { if ((j & 1023) === 0 && j > i && Date.now() > until) break;
      const f = list[j];
      const hidden = folders ? !!policy.reason(f.p, { descendants: true })
        : keep.some(k => within(f.p, k)) || PROGRAM_NAMES.test(f.name || path.basename(f.p)) || !!dirReason(path.dirname(f.p));
      if (!hidden) out.push(f);
    }
    await new Promise(r => setImmediate(r));
  }
  HIDE_MEMO = { list, key, out }; return out;
}
ipcMain.handle('library:query', async (_e, o = {}) => {
  let list = o.mode === 'folders' ? DIRS : INDEX;
  if (o.hideProtected) list = await withoutProtected(list, o.mode === 'folders'); // first, on the full list, so the answer is reused while paging and filtering
  const q = String(o.q || '').toLowerCase(); if (q) list = list.filter(f => f.p.toLowerCase().includes(q));
  if (o.under) list = list.filter(f => within(f.p, o.under));
  if (o.type) { const types = { video: /\.(mp4|mov|mxf|mkv|avi|braw|r3d)$/i, image: /\.(jpg|jpeg|png|psd|exr|heic|tiff?)$/i, audio: /\.(wav|mp3|aiff?|flac|m4a)$/i, software: /\.(exe|dll|msi|msix|sys)$/i, project: /\.(prproj|aep|blend|drp)$/i, archive: /\.(zip|7z|rar|iso)$/i }; if (types[o.type]) list = list.filter(f => types[o.type].test(f.name)); }
  if (Number(o.minMB) > 0) list = list.filter(f => f.size >= Number(o.minMB) * 1e6);
  list = [...list].sort((a, b) => o.sort === 'name' ? a.name.localeCompare(b.name) : o.sort === 'newest' ? b.mtime - a.mtime : o.sort === 'oldest' ? a.mtime - b.mtime : b.size - a.size);
  const offset = Math.max(0, Number(o.offset) || 0), limit = Math.min(200, Math.max(1, Number(o.limit) || 100));
  return { total: list.length, bytes: list.reduce((n, f) => n + f.size, 0), items: await require('./allocated').allocation(list.slice(offset, offset + limit).map(decorated)) };
});
ipcMain.handle('protection:set', (_e, p, on) => {
  if (OPS.list().busy) throw new Error('Wait for the running operation to finish');
  if (!p || !path.isAbsolute(p)) throw new Error('Invalid path');
  const s = readJSON(SETTINGS(), {}), entries = (s.protected || []).filter(x => norm(x.p) !== norm(p));
  if (on) entries.push({ p: path.resolve(p), t: Date.now(), source: 'Keep rule' }); patchSettings({ protected: entries }); return entries;
});
function reconcile(records, restoring = false) {
  const roots = readJSON(SETTINGS(), {}).roots || [];
  for (const d of records) {
    const from = restoring ? d.to : d.from, to = restoring ? (d.restoredTo || d.from) : d.to;
    if (!from) continue;
    const targetRoot = to && roots.find(r => within(to, r));
    const canRetain = targetRoot && !/\\PC Cleanup Holding\\/i.test(to);
    const remap = list => list.flatMap(f => {
      if (!within(f.p, from)) return [f];
      if (!canRetain) return [];
      const p = path.join(to, path.relative(from, f.p)); return [{ ...f, p, name: path.basename(p), root: targetRoot }];
    });
    INDEX = remap(INDEX); DIRS = remap(DIRS);
    if (restoring && canRetain && fs.existsSync(to) && !INDEX.some(f => norm(f.p) === norm(to))) {
      const st = fs.statSync(to); if (st.isFile()) INDEX.push({ p: to, name: path.basename(to), root: targetRoot, size: st.size, mtime: st.mtimeMs, s: 1 });
    }
  }
  const byDir = new Map(DIRS.map(d => [norm(d.p), { ...d, size: 0, count: 0, mtime: 0 }]));
  for (const f of INDEX) { let cur = path.dirname(f.p); while (true) { const d = byDir.get(norm(cur)); if (d) { d.size += f.size; d.count++; d.mtime = Math.max(d.mtime, f.mtime); } const parent = path.dirname(cur); if (parent === cur) break; cur = parent; } }
  DIRS = [...byDir.values()];
  if (scanSummary) { scanSummary = { ...scanSummary, stale: true, found: INDEX.length, bytes: INDEX.reduce((n, f) => n + f.size, 0) }; writeJSON(path.join(UD(), 'scan-index.json'), { index: INDEX, dirs: DIRS, cards: CARDS.filter(c => c.k !== 'cache'), summary: scanSummary }); }
}
ipcMain.handle('review:add', async (_e, steps) => OPS.add(steps));
ipcMain.handle('review:remove', (_e, ids) => OPS.remove(ids));
ipcMain.handle('review:execute', async (_e, ids) => { const r = await OPS.execute(ids, p => send('operation:progress', p)); reconcile(r.done); send('library:changed'); return r; });
ipcMain.handle('recovery:restore', async (_e, ids) => { const r = await OPS.restore(ids); reconcile(r.done, true); send('library:changed'); return r; });
ipcMain.handle('recovery:purge', async (_e, ids) => {
  const items = OPS.list().journal.filter(d => ids.includes(d.id) && d.hold && d.status === 'done' && !d.legacy);
  if (!items.length) return { done: [], failed: [] };
  const he = readJSON(SETTINGS(), {}).lang === 'he';
  const r = await dialog.showMessageBox(win, { type: 'warning', buttons: he ? ['למחוק לצמיתות', 'ביטול'] : ['Delete permanently', 'Cancel'], defaultId: 1, cancelId: 1,
    title: he ? 'מחיקה לצמיתות' : 'Permanent deletion', message: he ? `למחוק לצמיתות ${items.length} פריטים?` : `Permanently delete ${items.length} recovery items?`, detail: he ? 'לא ניתן לבטל פעולה זו.' : 'This removes the recovery copies. You cannot undo this operation.' });
  if (r.response !== 0) return { done: [], failed: [] }; const result = await OPS.purge(items.map(d => d.id)); send('library:changed'); return result;
});
ipcMain.handle('cache:rescan', async () => { const cards = await scanCaches(); CARDS = [...CARDS.filter(c => c.k !== 'cache'), ...cards]; return cards; });
ipcMain.handle('cache:preview', (_e, id, offset = 0) => { const p = CACHES.plan(id); if (!p) throw new Error('Rescan caches first'); const start = Math.max(0, Number(offset) || 0); return { app: p.app, count: p.count, total: p.total, files: p.files.slice(start, start + 100) }; });

/* ---------- previews ---------- */
const knownPath = p => typeof p === 'string' && [...INDEX, ...DIRS].some(f => norm(f.p) === norm(p));
const iconCache = new Map();
ipcMain.handle('file:icon', async (_e, p, big) => {
  let isDir = false; try { isDir = fs.statSync(p).isDirectory(); } catch { }
  if (isDir) return 'folder'; // drawn by the app; Windows returns drive icons for roots, which leaked onto every folder
  const e = path.extname(p).toLowerCase();
  const key = (isDir ? '<dir>' : ['.exe', '.lnk', '.ico', '.url', '.msi', ''].includes(e) ? p : e) + (big ? 'L' : 'S');
  if (iconCache.has(key)) return iconCache.get(key);
  try { const img = await app.getFileIcon(p, { size: big ? 'large' : 'normal' }); const u = img.toDataURL(); iconCache.set(key, u); return u; } catch { return null; }
});
ipcMain.handle('file:thumb', async (_e, p, w) => {
  if (!knownPath(p)) return null;
  try { if (fs.statSync(p).isDirectory()) return null; } catch { return null; } // folders use the app's folder icon
  try { const img = await nativeImage.createThumbnailFromPath(p, { width: Math.min(1200, Math.max(1, Number(w) || 200)), height: Math.min(1200, Math.max(1, Number(w) || 200)) }); return img.isEmpty() ? null : img.toDataURL(); } catch { return null; }
});
ipcMain.handle('file:text', async (_e, p) => {
  if (!knownPath(p) || !/\.(txt|md|log|json|csv|srt)$/i.test(p)) return null;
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
function isProtected(p) { return !!policy.reason(p, { descendants: true }); }
function insideRoots(p) { return policy.inside(p); }
function freeName(p) { if (!fs.existsSync(p)) return p; const d = path.dirname(p), e = path.extname(p), b = path.basename(p, e); for (let i = 2; ; i++) { const q = path.join(d, `${b} (${i})${e}`); if (!fs.existsSync(q)) return q; } }
function destFor(key) {
  if (key === 'screenshots') return path.join(app.getPath('pictures'), 'Screenshots');
  if (key === 'private') return path.join(app.getPath('documents'), 'Private');
  return null;
}

const toRecycle = () => (readJSON(SETTINGS(), {}).removeTo || 'recycle') === 'recycle';
const BIG = 4e9; // Windows may delete things this big for good instead of recycling them, so they go to a holding folder on the same drive
// Verified move from the new engine: copies across drives are hash-checked before the original is removed.
const movePath = (src, dst) => moveVerified(src, dst, { reason: () => null });
function allowedSource(p) { if (isProtected(p)) return false; const n = path.resolve(p).toLowerCase(); return insideRoots(p) || n.startsWith(path.resolve(os.homedir()).toLowerCase() + path.sep); }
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
ipcMain.handle('drop:move', async (_e, paths, dest) => { const r = await DZ().move(paths, dest); for (const d of r.done || []) if (d.from && d.to) DZ().shelfReplace(d.from, d.to); return r; });
ipcMain.handle('drop:pick', () => DZ().pick());
/* ---------- drop zone holder ---------- */
ipcMain.handle('shelf:list', () => DZ().shelfList());
ipcMain.handle('shelf:add', (_e, paths) => DZ().shelfAdd((paths || []).filter(p => typeof p === 'string' && path.isAbsolute(p))));
ipcMain.handle('shelf:remove', (_e, paths) => DZ().shelfRemove(paths || []));
ipcMain.on('shelf:drag', (e, paths) => { DZ().startDrag(e.sender, (paths || []).filter(p => typeof p === 'string')); });
ipcMain.handle('shelf:menu', (e, paths, single) => new Promise(resolve => {
  const L = readJSON(SETTINGS(), {}).lang === 'he' ? { open: 'פתיחה', show: 'הצגה בתיקייה', rename: 'שינוי שם', move: 'העברה ל…', del: 'מחיקה (לסל המיחזור)', rm: 'הסרה מהמחזיק' } : { open: 'Open', show: 'Show in folder', rename: 'Rename', move: 'Move to…', del: 'Delete (Recycle Bin)', rm: 'Remove from holder' };
  const { Menu } = require('electron'); let picked = null;
  const it = (id, label, enabled = true) => ({ label, enabled, click: () => { picked = id; } });
  const menu = Menu.buildFromTemplate([it('open', L.open, single), it('show', L.show, single), { type: 'separator' }, it('rename', L.rename, single), it('move', L.move), it('del', L.del), { type: 'separator' }, it('rm', L.rm)]);
  menu.popup({ window: BrowserWindow.fromWebContents(e.sender), callback: () => resolve(picked) });
}));
ipcMain.handle('shelf:rename', async (_e, p, name) => {
  const n = String(name || '').trim();
  if (!n || /[\\/:*?"<>|]/.test(n) || /[. ]$/.test(n) || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(n)) return { ok: false, reason: 'name' };
  if (!fs.existsSync(p) || isProtected(p)) return { ok: false, reason: 'protected' };
  const to = path.join(path.dirname(p), n); if (fs.existsSync(to)) return { ok: false, reason: 'exists' };
  try { await fsp.rename(p, to); DZ().shelfReplace(p, to); return { ok: true, to }; } catch { return { ok: false, reason: 'locked' }; }
});
ipcMain.handle('shelf:trash', async (_e, paths) => {
  const done = [], skipped = [];
  for (const p of paths || []) { if (!fs.existsSync(p) || isProtected(p)) { skipped.push(p); continue; } try { await shell.trashItem(p); done.push(p); } catch { skipped.push(p); } }
  DZ().shelfRemove(done); return { done, skipped };
});
ipcMain.handle('drop:expand', (_e, on) => DZ().expand(on));
ipcMain.handle('dropzone:set', (_e, on) => { writeJSON(SETTINGS(), { ...readJSON(SETTINGS(), {}), dropzone: !!on }); if (on) DZ().open(); else DZ().close(); return on; });
ipcMain.handle('app:uninstall', () => shell.openExternal('ms-settings:appsfeatures'));
ipcMain.handle('app:focus', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });

/* ---------- AI assistant ---------- */
const KEYF = () => path.join(UD(), (readJSON(SETTINGS(), {}).aiProvider || 'openrouter') === 'claude' ? 'ai.key' : 'ai-' + (readJSON(SETTINGS(), {}).aiProvider || 'openrouter') + '.key');
function getKey() { if (readJSON(SETTINGS(), {}).aiProvider === 'ollama') return null; if (process.env.PCC_AI_KEY) return process.env.PCC_AI_KEY; try { const b = fs.readFileSync(KEYF()); return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : null; } catch { return null; } }
const AI = createAI({
  getIndex: aiIndex, canRead: p => { if (!p) return false; const f = knownMap().get(norm(p)); return !!f && !f.s && !policy.userReason(p); }, stageSteps: steps => OPS.add(steps), getDirs: () => DIRS, getRoots: () => readJSON(SETTINGS(), {}).roots || [], send, runSteps, getKey,
  readSettings: () => readJSON(SETTINGS(), {}), writeSettings: p => writeJSON(SETTINGS(), { ...readJSON(SETTINGS(), {}), ...p }),
  folders: () => { const o = {}; for (const n of ['desktop', 'documents', 'downloads', 'pictures', 'videos', 'music']) { try { o[n] = app.getPath(n); } catch { } } return o; }
});
ipcMain.handle('ai:key:set', (_e, k) => { if (!safeStorage.isEncryptionAvailable()) return { ok: false, reason: 'encryption' }; const key = String(k || '').trim(); if (key.length < 12 || /\s/.test(key)) return { ok: false, reason: 'format' }; fs.mkdirSync(UD(), { recursive: true }); fs.writeFileSync(KEYF(), safeStorage.encryptString(key)); return { ok: true }; });
ipcMain.handle('ai:key:has', () => (readJSON(SETTINGS(), {}).aiProvider === 'ollama') || !!getKey());
ipcMain.handle('ai:key:clear', () => { try { fs.unlinkSync(KEYF()); } catch { } return true; });
ipcMain.handle('ai:send', (_e, text, ctx) => { const st = readJSON(SETTINGS(), {}); if (st.aiProvider !== 'ollama' && !st.aiConsent) throw new Error('Enable metadata sharing in AI Settings first'); if (AI.isBusy()) return false; let msg = String(text || '').slice(0, 4000); if (ctx) msg = '[What the user sees in the app right now: ' + JSON.stringify(ctx).slice(0, 6000) + ']\n\n' + msg; return AI.send(msg); });
ipcMain.handle('ai:answer', (_e, id, data) => AI.answer(id, data));
ipcMain.handle('ai:reset', () => AI.reset());
ipcMain.handle('ai:indexed', () => INDEX.length);
// Mic: starts Windows voice typing (same as pressing Win+H) in the focused text box.
ipcMain.handle('voice:start', () => new Promise(res => {
  if (process.platform !== 'win32') return res(false);
  const ps = "$s='[DllImport(\"user32.dll\")] public static extern void keybd_event(byte b, byte s, uint f, UIntPtr e);';$k=Add-Type -MemberDefinition $s -Name K -Namespace W -PassThru;$z=[UIntPtr]::Zero;$k::keybd_event(0x5B,0,0,$z);$k::keybd_event(0x48,0,0,$z);$k::keybd_event(0x48,0,2,$z);$k::keybd_event(0x5B,0,2,$z)";
  require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps], { windowsHide: true }, err => res(!err));
}));

const inspectFile = createInvestigator({ policy, settings: () => readJSON(SETTINGS(), {}), getKey, cacheFile: path.join(UD(), 'explanations.json'), readJSON, writeJSON, known: p => knownSet().has(norm(p)) });
// Fast lookup of scanned paths, rebuilt only when the scan results change (was a full pass over every file per check).
let KNOWN = null, KNOWN_FOR = null, KNOWN_N = -1;
function knownMap() { if (KNOWN_FOR !== INDEX || KNOWN_N !== INDEX.length + DIRS.length) { KNOWN_N = INDEX.length + DIRS.length; KNOWN = new Map(); for (const f of INDEX) KNOWN.set(norm(f.p), f); for (const f of DIRS) KNOWN.set(norm(f.p), f); KNOWN_FOR = INDEX; } return KNOWN; }
function knownSet() { return knownMap(); }
// Files the assistant may see: not private-looking, not under a Keep rule. Cached until the scan or Keep rules change.
let AI_IDX = null;
function aiIndex() { const keep = (policySettings().protected || []).map(x => x.p), key = keep.join('|'); if (AI_IDX && AI_IDX.list === INDEX && AI_IDX.key === key && AI_IDX.n === INDEX.length) return AI_IDX.out; const out = INDEX.filter(f => !f.s && !keep.some(k => within(f.p, k))); AI_IDX = { list: INDEX, key, n: INDEX.length, out }; return out; }
ipcMain.handle('file:explain', (_e, p, options) => inspectFile(p, options));
ipcMain.handle('ai:test', async () => { const s = readJSON(SETTINGS(), {}); if (s.aiProvider !== 'ollama' && !s.aiConsent) throw new Error('Enable metadata sharing first'); const r = await require('./providers').request({ settings: s, key: getKey(), system: 'Reply briefly.', conv: [{ role: 'user', content: 'Reply: Connection working' }] }); return r.content.filter(b => b.type === 'text').map(b => b.text).join(' '); });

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
