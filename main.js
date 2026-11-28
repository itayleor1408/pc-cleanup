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
const { createOperations } = require('./operations');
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
const policy = createPolicy({ settings: () => readJSON(SETTINGS(), {}), userData: UD(), fixed: ['desktop','documents','downloads','pictures','videos','music'].map(k => { try { return app.getPath(k); } catch { return null; } }), apps: () => APPS });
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
ipcMain.handle('settings:set', (_e, patch) => { const allowed = ['lang','theme','roots','aiProvider','aiModels','aiConsent','allowPaidAI','dropzone']; const clean = Object.fromEntries(Object.entries(patch || {}).filter(([k]) => allowed.includes(k))); if (clean.aiProvider && !['gemini','openrouter','ollama','claude'].includes(clean.aiProvider)) throw new Error('Unsupported AI provider'); if (clean.roots && (!Array.isArray(clean.roots) || clean.roots.some(p => typeof p !== 'string' || !path.isAbsolute(p)))) throw new Error('Invalid scan roots'); patchSettings(clean); return readJSON(SETTINGS(), {}); });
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
    const items = c.items.filter(x => fs.existsSync(x.p) && !policy.reason(x.p, { descendants: !!x.isDir }) && !appFiles.has(x.p));
    return { ...c, items, win: c.win ? items.length ? [Math.min(c.win[0] || 0, items.length - 1)] : [] : undefined };
  }).filter(c => c.items.length && (!['dups','photos','versions'].includes(c.k) || c.items.length > 1));
}
ipcMain.handle('library:state', () => ({ summary: scanSummary, cards: visibleCards(), apps: APPS, operations: OPS.list() }));
ipcMain.handle('library:query', async (_e, o = {}) => {
  let list = o.mode === 'folders' ? DIRS : INDEX;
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
ipcMain.handle('cache:cancel', () => cancelClear());

/* ---------- previews ---------- */
const knownPath = p => typeof p === 'string' && [...INDEX, ...DIRS].some(f => norm(f.p) === norm(p));
const iconCache = new Map();
ipcMain.handle('file:icon', async (_e, p, big) => {
  let isDir = false; try { isDir = fs.statSync(p).isDirectory(); } catch { }
  const e = path.extname(p).toLowerCase();
  const key = (isDir ? '<dir>' : ['.exe', '.lnk', '.ico', '.url', '.msi', ''].includes(e) ? p : e) + (big ? 'L' : 'S');
  if (iconCache.has(key)) return iconCache.get(key);
  try { const img = await app.getFileIcon(p, { size: big ? 'large' : 'normal' }); const u = img.toDataURL(); iconCache.set(key, u); return u; } catch { return null; }
});
ipcMain.handle('file:thumb', async (_e, p, w) => {
  if (!knownPath(p)) return null;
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
async function destFor(key) {
  if (key === 'screenshots') return path.join(app.getPath('pictures'), 'Screenshots');
  if (key === 'private') return path.join(app.getPath('documents'), 'Private');
  return null;
}

/* All legacy entry points now stage work; execution is only through Review IDs. */
async function runSteps(steps) { const r = await OPS.add(steps); send('library:changed'); return { done: [], failed: r.failed, staged: r.added.length }; }
ipcMain.handle('act:apply', (_e, { action, paths, dest }) => runSteps(paths.map(p => ({ action, path: p, destination: destFor(dest) }))));
ipcMain.handle('act:rename', (_e, items) => runSteps(items.map(i => ({ action: 'rename', path: i.p, new_name: i.newName }))));
ipcMain.handle('act:undo', (_e, done) => OPS.restore((done || []).map(d => d.id).filter(Boolean)));
ipcMain.handle('q:info', () => { const list = OPS.list().journal.filter(d => d.hold && d.status === 'done' && d.available); return { n: list.length, size: list.reduce((n, d) => n + (d.size || 0), 0) }; });
ipcMain.handle('q:open', () => shell.openPath(UD()));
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
const KEYF = () => path.join(UD(), (readJSON(SETTINGS(), {}).aiProvider || 'openrouter') === 'claude' ? 'ai.key' : 'ai-' + (readJSON(SETTINGS(), {}).aiProvider || 'openrouter') + '.key');
function getKey() { if (readJSON(SETTINGS(), {}).aiProvider === 'ollama') return null; if (process.env.PCC_AI_KEY) return process.env.PCC_AI_KEY; try { const b = fs.readFileSync(KEYF()); return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : null; } catch { return null; } }
const AI = createAI({
  getIndex: () => INDEX.filter(f => !f.s && !policy.userReason(f.p)), canRead: p => !!p && INDEX.some(f => norm(f.p) === norm(p) && !f.s) && !policy.userReason(p) || !!p && DIRS.some(f => norm(f.p) === norm(p)) && !policy.userReason(p), stageSteps: steps => OPS.add(steps), getDirs: () => DIRS, getRoots: () => readJSON(SETTINGS(), {}).roots || [], send, runSteps, getKey,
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

const inspectFile = createInvestigator({ policy, settings: () => readJSON(SETTINGS(), {}), getKey, cacheFile: path.join(UD(), 'explanations.json'), readJSON, writeJSON, known: p => [...INDEX, ...DIRS].some(f => norm(f.p) === norm(p)) });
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
