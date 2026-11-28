'use strict';
const fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto');
const { norm, within } = require('./safety');
const uid = () => crypto.randomUUID();
async function snapshot(p, policy, { cache = false } = {}) {
  const out = [], stack = [p]; let bytes = 0;
  while (stack.length) {
    const cur = stack.pop();
    if (out.length >= 100000) throw new Error('Folder is too large to verify in one action. Select a smaller folder.');
    const st = await fsp.lstat(cur);
    if (st.isSymbolicLink()) throw new Error('Links and junctions are protected');
    const why = policy.reason(cur, { descendants: st.isDirectory(), cache }); if (why) throw new Error(why);
    out.push([path.relative(p, cur), st.isDirectory() ? 'd' : 'f', st.size, st.mtimeMs, String(st.ino)]);
    if (st.isDirectory()) for (const e of await fsp.readdir(cur)) stack.push(path.join(cur, e));
    else bytes += st.size;
  }
  out.sort((a, b) => a[0].localeCompare(b[0]));
  return { signature: crypto.createHash('sha256').update(JSON.stringify(out)).digest('hex'), bytes, count: out.filter(x => x[1] === 'f').length, isDir: out[0]?.[1] === 'd' };
}
async function hash(p) {
  const h = crypto.createHash('sha256'); for await (const chunk of fs.createReadStream(p)) h.update(chunk); return h.digest('hex');
}
async function unique(p) {
  const ext = path.extname(p), base = p.slice(0, p.length - ext.length);
  for (let i = 1; ; i++) { const n = i === 1 ? p : `${base} (${i})${ext}`; try { await fsp.lstat(n); } catch (e) { if (e.code === 'ENOENT') return n; throw e; } }
}
async function assertNoLinks(p) {
  let cur = p;
  while (true) {
    try { if ((await fsp.lstat(cur)).isSymbolicLink()) throw new Error('Links and junctions cannot be changed'); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
    const parent = path.dirname(cur); if (parent === cur) break; cur = parent;
  }
}
async function moveVerified(from, to, policy) {
  await assertNoLinks(from); await assertNoLinks(to);
  await fsp.mkdir(path.dirname(to), { recursive: true });
  try { await fsp.rename(from, to); return; } catch (e) { if (e.code !== 'EXDEV') throw e; }
  const before = await snapshot(from, policy), files = [];
  const walk = async (a, b) => {
    const st = await fsp.lstat(a); if (st.isSymbolicLink()) throw new Error('Link encountered');
    if (st.isDirectory()) { await fsp.mkdir(b); for (const n of await fsp.readdir(a)) await walk(path.join(a, n), path.join(b, n)); await fsp.utimes(b, st.atime, st.mtime); }
    else { await fsp.copyFile(a, b, fs.constants.COPYFILE_EXCL); if (await hash(a) !== await hash(b)) throw new Error('Copy verification failed; original was kept'); await fsp.utimes(b, st.atime, st.mtime); files.push(a); }
  };
  await walk(from, to);
  if ((await snapshot(from, policy)).signature !== before.signature) throw new Error('Source changed while copying; original was kept');
  // Copy and content checks complete before any source is removed.
  for (const p of files) await fsp.unlink(p);
  const removeEmpty = async p => { if (!(await fsp.lstat(p)).isDirectory()) return; for (const n of await fsp.readdir(p)) await removeEmpty(path.join(p, n)); await fsp.rmdir(p); };
  if (before.isDir) await removeEmpty(from);
}
function createOperations({ file, readJSON, writeJSON, policy, settings, writeSettings, caches, legacyRecovery = [], holdingBase = p => path.join(path.parse(p).root, 'PC Cleanup Holding') }) {
  let state = readJSON(file, { version: 1, queue: [], journal: [] }), busy = false;
  const persist = () => writeJSON(file, state);
  // Keep entries from old releases independently of their bounded history.
  if (!state.migrated) {
    const s = settings(), protectedItems = s.protected || [];
    for (const h of s.hist || []) {
      if (h.a === 'keep' && !h.undone && h.p && !protectedItems.some(x => norm(x.p) === norm(h.p))) protectedItems.push({ p: h.p, t: h.t, source: 'Imported Keep decision' });
      for (const d of h.done || []) if ((d.to || d.mk) && !d.restored && !h.undone && !h.purged) state.journal.push({ ...d, id: uid(), t: h.t, action: h.a, status: 'done', legacy: true });
    }
    for (const d of legacyRecovery) if (d.to && d.from && !state.journal.some(x => x.to === d.to)) state.journal.push({ ...d, id: uid(), action: 'quarantine', status: 'done', legacy: true });
    writeSettings({ protected: protectedItems }); state.migrated = true; persist();
  }
  for (const d of state.journal) if (d.status === 'running') { d.status = 'interrupted'; d.error = 'Interrupted operation: inspect both locations before retrying.'; }
  persist();
  function guardSource(p) {
    if (!policy.inside(p)) throw new Error('Choose a file inside a scanned folder, not the scan root');
    const why = policy.reason(p, { descendants: true }); if (why) throw new Error(why);
  }
  async function add(steps) {
    if (busy) throw new Error('An operation is already running');
    busy = true;
    try {
    const added = [], failed = [];
    for (const input of (steps || []).slice(0, 300)) try {
      if (!['quarantine', 'move', 'rename', 'create_folder', 'cache'].includes(input.action)) throw new Error('Unsupported action');
      if (input.action === 'cache') {
        const c = caches.plan(input.cacheId); if (!c) throw new Error('Rescan caches first');
        if (state.queue.some(q => q.cacheId === input.cacheId)) continue;
        const q = { id: uid(), action: 'cache', cacheId: input.cacheId, p: c.app, bytes: c.total, count: c.count, signature: c.signature, reason: 'Known cache; permanently clears the reviewed files. They may rebuild.' }; state.queue.push(q); added.push(q); continue;
      }
      const p = path.resolve(input.path || input.p || ''); guardSource(p);
      if (state.queue.some(q => q.action !== 'cache' && (within(p, q.p) || within(q.p, p)))) throw new Error('Overlaps an item already in Review');
      let snap = null;
      if (input.action !== 'create_folder') snap = await snapshot(p, policy);
      else if (fs.existsSync(p)) throw new Error('Folder already exists');
      let destination;
      if (input.action === 'move') {
        if (!input.destination || !path.isAbsolute(input.destination)) throw new Error('Choose a destination folder');
        const d = path.resolve(input.destination), why = policy.reason(d); if (why) throw new Error(why);
        if (within(d, p)) throw new Error('Cannot move a folder into itself');
        destination = path.join(d, path.basename(p));
      } else if (input.action === 'rename') {
        const n = String(input.new_name || input.newName || '');
        if (!n || /[\\/:*?"<>|]/.test(n) || /[. ]$/.test(n) || n === '.' || n === '..' || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(n)) throw new Error('Invalid Windows file name');
        destination = path.join(path.dirname(p), n);
      }
      const q = { id: uid(), action: input.action, p, destination, ...snap, reason: String(input.reason || 'Selected by you. Review the full path and consequences.'), keeper: input.keeper || null };
      state.queue.push(q); added.push(q);
    } catch (e) { failed.push({ p: input.path || input.p || input.cacheId, reason: e.message }); }
    persist(); return { added, failed };
    } finally { busy = false; }
  }
  async function execute(ids, onProgress = () => {}) {
    if (busy) throw new Error('An operation is already running'); busy = true;
    const done = [], failed = [], selected = state.queue.filter(q => ids.includes(q.id));
    const retained = selected.filter(q => q.keeper).map(q => q.keeper);
    try { for (const q of selected) {
      let record;
      try {
        if (q.action !== 'cache' && retained.some(p => within(p, q.p))) throw new Error('This selection contains a duplicate copy that another reviewed action must keep');
        onProgress({ name: q.p, done: done.length + failed.length, total: selected.length });
        if (q.action === 'cache') {
          const c = caches.plan(q.cacheId); if (!c || c.signature !== q.signature) throw new Error('Cache preview changed; remove this item and rescan');
          record = { ...q, t: Date.now(), status: 'running', noUndo: true }; state.journal.push(record); persist();
          const r = await caches.clear(q.cacheId, onProgress);
          record.status = r.cancelled || r.skipped ? 'partial' : 'done'; record.bytes = r.freed; record.error = r.error || (r.cancelled ? 'Stopped; remaining files were kept' : r.skipped ? `${r.skipped} files were kept or changed` : null);
          done.push(record); state.queue = state.queue.filter(x => x.id !== q.id); persist(); continue;
        }
        guardSource(q.p);
        if (q.action !== 'create_folder' && (await snapshot(q.p, policy)).signature !== q.signature) throw new Error('Item changed since review. Remove it from Review and select it again.');
        if (q.keeper && (!fs.existsSync(q.keeper) || fs.statSync(q.keeper).isDirectory() || await hash(q.p) !== await hash(q.keeper))) throw new Error('The duplicate to keep is missing or changed');
        let to = q.destination;
        if (q.action === 'quarantine') to = path.join(holdingBase(q.p), uid(), path.basename(q.p));
        if (to) { if (q.action !== 'quarantine') { const why = policy.reason(to, { descendants: true }); if (why) throw new Error(why); } to = await unique(to); }
        record = { id: q.id, t: Date.now(), action: q.action, from: q.p, to, size: q.bytes || 0, status: 'running', hold: q.action === 'quarantine' }; state.journal.push(record); persist();
        if (q.action === 'create_folder') { await fsp.mkdir(q.p); record.mk = q.p; }
        else await moveVerified(q.p, to, policy);
        if (record.hold) record.heldSignature = (await snapshot(to, policy, { cache: true })).signature;
        record.status = 'done'; done.push(record); state.queue = state.queue.filter(x => x.id !== q.id); persist();
      } catch (e) {
        if (record) { record.status = record.to && fs.existsSync(record.to) && !fs.existsSync(record.from) ? 'interrupted' : 'failed'; record.error = e.message; }
        q.error = e.message; failed.push({ p: q.p, reason: e.message }); persist();
      }
    }} finally { busy = false; }
    return { done, failed };
  }
  async function restore(ids) {
    if (busy) throw new Error('An operation is already running'); busy = true;
    const done = [], failed = [];
    try { for (const id of ids) {
      const d = state.journal.find(x => x.id === id);
      if (!d || !['done', 'interrupted', 'partial'].includes(d.status) || d.noUndo) { failed.push({ id, reason: 'Not recoverable' }); continue; }
      try {
        if (d.mk) { await fsp.rmdir(d.mk); d.status = 'restored'; }
        else if (d.rb) { if (!await require('./recycle').restore(d)) throw new Error('Recycle Bin item is no longer available'); d.status = 'restored'; }
        else {
          if (!d.to || !fs.existsSync(d.to)) throw new Error('Recovery copy is missing');
          if (d.status === 'interrupted' && fs.existsSync(d.from)) throw new Error('Both copies exist; inspect them before recovery');
          let cur = path.dirname(d.from);
          while (true) { try { if (fs.lstatSync(cur).isSymbolicLink()) throw new Error('Restore destination contains a junction or link'); } catch (e) { if (e.code !== 'ENOENT') throw e; } const parent = path.dirname(cur); if (parent === cur) break; cur = parent; }
          const back = await unique(d.from); await moveVerified(d.to, back, { reason: () => null }); d.restoredTo = back; d.status = 'restored';
        }
        done.push(d); persist();
      } catch (e) { d.error = e.message; failed.push({ id, reason: e.message }); persist(); }
    }} finally { busy = false; }
    return { done, failed };
  }
  return { add, execute, restore, list: () => ({ queue: state.queue, journal: state.journal.map(d => ({ ...d, available: !d.noUndo && (d.mk ? fs.existsSync(d.mk) : !!d.to && fs.existsSync(d.to)) })), busy }),
    remove(ids) { if (busy) throw new Error('An operation is already running'); state.queue = state.queue.filter(q => !ids.includes(q.id)); persist(); },
    async purge(ids) {
      if (busy) throw new Error('An operation is already running'); busy = true; const done = [], failed = [];
      try { for (const d of state.journal.filter(d => ids.includes(d.id) && d.status === 'done' && d.hold && !d.legacy)) {
        try { const holding = holdingBase(d.to); if (!within(d.to, holding) || norm(d.to) === norm(holding)) throw new Error('Invalid recovery location');
          let cur = d.to; while (within(cur, holding)) { if (fs.lstatSync(cur).isSymbolicLink()) throw new Error('Recovery link cannot be deleted'); if (norm(cur) === norm(holding)) break; cur = path.dirname(cur); }
          const current = await snapshot(d.to, policy, { cache: true });
          if (!d.heldSignature || current.signature !== d.heldSignature) throw new Error('Recovery contents changed; inspect them instead of deleting this record');
          await fsp.rm(d.to, { recursive: true }); d.status = 'purged'; done.push(d); persist();
        } catch (e) { failed.push({ id: d.id, reason: e.message }); }
      }} finally { busy = false; } return { done, failed };
    }
  };
}
module.exports = { createOperations, snapshot, hash, moveVerified };
