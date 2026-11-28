'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
function fixture() {
  const temp = path.resolve('VIRTUAL', 'Local', 'Temp'), sub = path.join(temp, 'old-folder');
  let unlinked = [], removedDirs = [], keep = null, changed = null;
  const directory = name => ({ name, isSymbolicLink: () => false, isDirectory: () => true });
  const entry = name => ({ name, isSymbolicLink: () => false, isDirectory: () => false });
  const mock = { readdirSync: () => [], promises: {
    readdir: async p => p === temp ? [directory('old-folder')] : p === sub ? [...Array.from({ length: 48 }, (_, i) => entry('f' + i)), entry('recent')] : [],
    lstat: async p => ({ isSymbolicLink: () => false, isDirectory: () => !/^f\d+$|^recent$/.test(path.basename(p)), isFile: () => /^f\d+$|^recent$/.test(path.basename(p)), size: 1e6, mtimeMs: path.basename(p) === 'recent' ? Date.now() : p === changed ? Date.now() : 0, ino: 1 }),
    unlink: async p => unlinked.push(p), rmdir: async p => removedDirs.push(p)
  } };
  const context = { module: { exports: {} }, require: n => n === 'fs' ? mock : n === 'child_process' ? { execFile() { throw new Error('No process killing allowed'); } } : require(n), process: { platform: 'linux', env: { LOCALAPPDATA: path.resolve('VIRTUAL', 'Local'), APPDATA: path.resolve('VIRTUAL', 'Roaming') } }, setImmediate, setTimeout, Date, Set, Map };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../caches.js'), 'utf8'), context);
  const api = context.module.exports; api.setPolicy({ reason: p => p === keep ? 'Keep' : null });
  return { api, sub, unlinked, removedDirs, change: p => changed = p, protect: p => keep = p };
}
test('Stop never recursively removes remaining cache files or their directories', async () => {
  const f = fixture(); await f.api.scanCaches(); const r = await f.api.clear('temp', () => f.api.cancelClear());
  assert.equal(r.cancelled, true); assert.equal(f.unlinked.length, 1); assert.equal(f.removedDirs.length, 0);
});
test('fresh descendants in old temp folders are excluded', async () => {
  const f = fixture(); await f.api.scanCaches(); const plan = f.api.plan('temp');
  assert.equal(plan.files.length, 48); assert.ok(!plan.files.some(x => path.basename(x.p) === 'recent'));
});
test('newly protected and modified cache files survive an already prepared cleanup', async () => {
  const f = fixture(); await f.api.scanCaches(); const a = path.join(f.sub, 'f0'), b = path.join(f.sub, 'f1'); f.protect(a); f.change(b);
  const r = await f.api.clear('temp'); assert.equal(r.skipped, 2); assert.ok(!f.unlinked.includes(a)); assert.ok(!f.unlinked.includes(b));
});

// Edge "startup boost" relaunches msedge.exe right after it is closed. The classic "close & clear"
// button must keep working and must never leave the progress window waiting forever.
function edgeFixture({ relaunch = 1 } = {}) {
  const L = path.resolve('VIRTUAL', 'Local'), cache = path.join(L, 'Microsoft', 'Edge', 'User Data', 'Default', 'Cache');
  let running = true, relaunches = relaunch, deleted = 0;
  const file = name => ({ name, isSymbolicLink: () => false, isDirectory: () => false });
  const mock = {
    readdirSync: p => p === path.join(L, 'Microsoft', 'Edge', 'User Data') ? ['Default'] : [],
    promises: {
      readdir: async p => p === cache ? Array.from({ length: 60 }, (_, i) => file('c' + i)) : [],
      lstat: async p => ({ isSymbolicLink: () => false, isDirectory: () => !/^c\d+$/.test(path.basename(p)), isFile: () => /^c\d+$/.test(path.basename(p)), size: 1000, mtimeMs: 1, ino: 1 }),
      unlink: async () => { deleted++; if (deleted === 30 && relaunches-- > 0) running = true; }, rmdir: async () => {}
    }
  };
  const cp = { execFile(cmd, args, opts, cb) { cb = cb || opts; if (cmd === 'tasklist') return cb(null, running ? '"msedge.exe","1"\r\n' : '"explorer.exe","2"\r\n'); if (cmd === 'taskkill') { running = relaunch === Infinity; return cb(null); } cb(null, ''); } };
  const context = { module: { exports: {} }, require: n => n === 'fs' ? mock : n === 'child_process' ? cp : require(n), process: { platform: 'win32', env: { LOCALAPPDATA: L, APPDATA: path.resolve('VIRTUAL', 'Roaming') } }, setTimeout: (f) => setImmediate(f), setImmediate, Date, Promise, JSON, Map, Set, String, Number, Math, Array, Object, Error, Buffer };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../caches.js'), 'utf8'), context);
  const api = context.module.exports; api.setPolicy({ reason: () => null });
  return { api, deleted: () => deleted };
}
test('close & clear finishes when Edge relaunches itself mid-way', async () => {
  const f = edgeFixture({ relaunch: 1 }); await f.api.scanCaches();
  const r = await f.api.clearCache('edge', true);
  assert.equal(r.error, undefined); assert.equal(r.running, undefined); assert.equal(f.deleted(), 60); assert.equal(r.freed, 60000);
});
test('close & clear never throws or hangs when Edge keeps coming back', async () => {
  const f = edgeFixture({ relaunch: Infinity }); await f.api.scanCaches();
  const r = await f.api.clearCache('edge', true);
  assert.equal(r.running, 'Microsoft Edge'); assert.equal(f.deleted(), 0);
});
test('a cache that is not running clears without closing anything', async () => {
  const f = edgeFixture({ relaunch: 0 }); await f.api.scanCaches();
  const r = await f.api.clearCache('edge', false);
  assert.equal(r.running, 'Microsoft Edge'); // still open and the user did not choose close & clear
});
test('close & clear still works when Windows cannot list running programs', async () => {
  const f = edgeFixture({ relaunch: 0 }); const ctxExec = f.api; // rebuild with a failing process list
  const L = path.resolve('VIRTUAL', 'Local'), cache = path.join(L, 'Microsoft', 'Edge', 'User Data', 'Default', 'Cache'); let deleted = 0;
  const file = name => ({ name, isSymbolicLink: () => false, isDirectory: () => false });
  const mock = { readdirSync: p => p === path.join(L, 'Microsoft', 'Edge', 'User Data') ? ['Default'] : [], promises: {
    readdir: async p => p === cache ? Array.from({ length: 30 }, (_, i) => file('c' + i)) : [],
    lstat: async p => ({ isSymbolicLink: () => false, isDirectory: () => !/^c\d+$/.test(path.basename(p)), isFile: () => /^c\d+$/.test(path.basename(p)), size: 10, mtimeMs: 1, ino: 1 }),
    unlink: async () => { deleted++; }, rmdir: async () => {} } };
  const cp = { execFile(cmd, args, opts, cb) { cb = cb || opts; if (cmd === 'tasklist' || cmd === 'powershell.exe') return cb(new Error('timed out')); cb(null, ''); } };
  const context = { module: { exports: {} }, require: n => n === 'fs' ? mock : n === 'child_process' ? cp : require(n), process: { platform: 'win32', env: { LOCALAPPDATA: L, APPDATA: path.resolve('VIRTUAL', 'Roaming') } }, setTimeout: f2 => setImmediate(f2), setImmediate, Date, Promise, JSON, Map, Set, String, Number, Math, Array, Object, Error, Buffer };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../caches.js'), 'utf8'), context);
  const api = context.module.exports; api.setPolicy({ reason: () => null });
  const cards = await api.scanCaches(); assert.equal(cards.find(c => c.cacheId === 'edge').running, null, 'a failed check is not shown as "running"');
  const r = await api.clearCache('edge', true); assert.equal(r.running, undefined); assert.equal(deleted, 30);
  void ctxExec;
});
