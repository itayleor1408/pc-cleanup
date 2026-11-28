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
