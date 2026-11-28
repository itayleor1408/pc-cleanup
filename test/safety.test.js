'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), os = require('os');
const { createPolicy } = require('../safety'), { createOperations } = require('../operations');
const { Worker } = require('worker_threads');
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(__dirname, 'pcc-test-')), root = path.join(dir, 'data'); fs.mkdirSync(root);
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let settings = { roots: [root], protected: [] };
  const policy = createPolicy({ settings: () => settings, userData: path.join(dir, 'user'), apps: () => [] });
  const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f)); } catch { return d; } };
  const writeJSON = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o)); };
  const make = () => createOperations({ file: path.join(dir, 'operations.json'), readJSON, writeJSON, policy, settings: () => settings, writeSettings: p => settings = { ...settings, ...p }, caches: {}, holdingBase: () => path.join(dir, 'PC Cleanup Holding') });
  const file = (name, text = 'data') => { const p = path.join(root, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); return p; };
  return { dir, root, policy, make, file, settings: () => settings };
}
test('Keep prevents changing descendants and deleting their parent, including after restart', async t => {
  const f = fixture(t), p = f.file('project/important.txt'); f.settings().protected.push({ p });
  for (const q of [p, path.dirname(p)]) assert.match((await f.make().add([{ action: 'quarantine', path: q }])).failed[0].reason, /Keep/);
  assert.equal(fs.readFileSync(p, 'utf8'), 'data');
});
test('a new Keep rule blocks an already reviewed operation', async t => {
  const f = fixture(t), p = f.file('keep.txt'), ops = f.make(), r = await ops.add([{ action: 'quarantine', path: p }]);
  f.settings().protected.push({ p }); const done = await ops.execute(r.added.map(x => x.id));
  assert.equal(done.done.length, 0); assert.equal(done.failed.length, 1); assert.ok(fs.existsSync(p));
});
test('application markers protect the selected root and nested files', async t => {
  const f = fixture(t), p = f.file('UE_5.5/Engine/core.dll'); assert.match(f.policy.reason(p), /protected/i);
  const r = await f.make().add([{ action: 'quarantine', path: path.join(f.root, 'UE_5.5') }]); assert.equal(r.added.length, 0);
});
test('queue persists, changed files fail closed, and failed actions remain in Review', async t => {
  const f = fixture(t), p = f.file('old.txt'), ops = f.make(); await ops.add([{ action: 'quarantine', path: p }]);
  const reopened = f.make(); assert.equal(reopened.list().queue.length, 1); fs.appendFileSync(p, ' changed');
  const r = await reopened.execute(reopened.list().queue.map(x => x.id)); assert.equal(r.failed.length, 1); assert.equal(reopened.list().queue.length, 1); assert.ok(fs.existsSync(p));
});
test('recoverable removal and restore preserve contents and never overwrite a replacement', async t => {
  const f = fixture(t), p = f.file('clip.txt', 'original'), ops = f.make(), q = await ops.add([{ action: 'quarantine', path: p }]);
  const r = await ops.execute(q.added.map(x => x.id)); assert.equal(r.done.length, 1); assert.ok(!fs.existsSync(p)); assert.equal(fs.readFileSync(r.done[0].to, 'utf8'), 'original');
  fs.writeFileSync(p, 'replacement'); const restored = await f.make().restore(r.done.map(x => x.id)); assert.equal(restored.done.length, 1);
  assert.equal(fs.readFileSync(p, 'utf8'), 'replacement'); assert.equal(fs.readFileSync(restored.done[0].restoredTo, 'utf8'), 'original');
});
test('missing recovery copy does not become restored', async t => {
  const f = fixture(t), p = f.file('clip.txt'), ops = f.make(), q = await ops.add([{ action: 'quarantine', path: p }]);
  const r = await ops.execute(q.added.map(x => x.id)); fs.unlinkSync(r.done[0].to);
  assert.equal((await ops.restore(r.done.map(x => x.id))).failed.length, 1); assert.equal(ops.list().journal[0].status, 'done');
});
test('overlapping selections are rejected rather than counted twice', async t => {
  const f = fixture(t), p = f.file('group/a.txt'), ops = f.make(), q = await ops.add([{ action: 'quarantine', path: path.dirname(p) }, { action: 'quarantine', path: p }]);
  assert.equal(q.added.length, 1); assert.equal(q.failed.length, 1);
});
test('a protected descendant added after preview blocks its parent operation', async t => {
  const f = fixture(t), p = f.file('group/a.txt'), ops = f.make(), q = await ops.add([{ action: 'quarantine', path: path.dirname(p) }]);
  f.settings().protected.push({ p }); assert.equal((await ops.execute(q.added.map(x => x.id))).done.length, 0); assert.ok(fs.existsSync(p));
});
test('duplicate removal rechecks the surviving copy by content', async t => {
  const f = fixture(t), p = f.file('a.txt', 'identical'), keeper = f.file('b.txt', 'identical'), ops = f.make();
  const q = await ops.add([{ action: 'quarantine', path: p, keeper }]); fs.writeFileSync(keeper, 'changed');
  assert.equal((await ops.execute(q.added.map(x => x.id))).failed.length, 1); assert.ok(fs.existsSync(p));
});
test('invalid rename and scan root actions are rejected', async t => {
  const f = fixture(t), p = f.file('a.txt'), ops = f.make();
  assert.equal((await ops.add([{ action: 'rename', path: p, new_name: '..' }, { action: 'quarantine', path: f.root }])).failed.length, 2);
});
test('the surviving duplicate cannot also be removed in the same review batch', async t => {
  const f = fixture(t), a = f.file('a.txt', 'same'), b = f.file('b.txt', 'same'), ops = f.make();
  const q = await ops.add([{ action: 'quarantine', path: a, keeper: b }, { action: 'quarantine', path: b }]);
  const r = await ops.execute(q.added.map(x => x.id)); assert.equal(r.done.length, 1); assert.equal(r.failed.length, 1); assert.ok(fs.existsSync(b));
});
test('permanent deletion rejects a modified recovery folder', async t => {
  const f = fixture(t), a = f.file('folder/a.txt'), ops = f.make();
  const q = await ops.add([{ action: 'quarantine', path: path.dirname(a) }]); const r = await ops.execute(q.added.map(x => x.id));
  fs.writeFileSync(path.join(r.done[0].to, 'new.txt'), 'new personal data');
  const p = await ops.purge(r.done.map(x => x.id)); assert.equal(p.done.length, 0); assert.equal(p.failed.length, 1); assert.ok(fs.existsSync(path.join(r.done[0].to, 'new.txt')));
});
test('cross-volume moves verify contents before removal and preserve modified time', async t => {
  const f = fixture(t), src = f.file('source.txt', 'verified data'), dst = path.join(f.root, 'destination.txt'), fsp = fs.promises;
  const old = new Date('2020-01-01T00:00:00Z'); fs.utimesSync(src, old, old);
  const rename = fsp.rename; fsp.rename = async (a,b) => { if(a === src) { const e = new Error('Cross-device'); e.code='EXDEV'; throw e; } return rename(a,b); };
  try { await require('../operations').moveVerified(src, dst, f.policy); }
  finally { fsp.rename = rename; }
  assert.ok(!fs.existsSync(src)); assert.equal(fs.readFileSync(dst,'utf8'),'verified data'); assert.equal(fs.statSync(dst).mtimeMs, old.getTime());
});
test('explicit Unreal scan root is identified as an application, not disposable installers', async t => {
  const f = fixture(t), p = f.file('UE_5.5/RockstarLauncher.exe');
  const m = await new Promise((resolve, reject) => { const w = new Worker(path.resolve(__dirname, '../scanner.js'), { workerData: { roots: [path.dirname(p)], home: f.root } }); w.on('error', reject); w.on('message', m => { if (m.type === 'done' || m.type === 'error') { w.terminate(); resolve(m); } }); });
  assert.equal(m.type, 'done'); assert.ok(m.index[0].app); assert.ok(!m.cards.some(c => c.reason === 'executable' || c.reason === 'installer'));
});
