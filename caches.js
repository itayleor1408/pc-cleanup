// Known app and game caches. Only these exact places can ever be cleared, and only their contents.
'use strict';
const fs = require('fs'), fsp = fs.promises, path = require('path');
const { execFile } = require('child_process');

const DAY = 864e5;
function defs() {
  const L = process.env.LOCALAPPDATA, R = process.env.APPDATA;
  if (!L || !R) return [];
  const profiles = base => { try { return fs.readdirSync(base).filter(n => n === 'Default' || /^Profile \d+$/.test(n)).map(n => path.join(base, n)); } catch { return []; } };
  const browser = base => profiles(base).flatMap(p => [path.join(p, 'Cache'), path.join(p, 'Code Cache'), path.join(p, 'GPUCache')]);
  const aeDisk = () => { const b = path.join(L, 'Temp', 'Adobe'); const out = []; try { for (const n of fs.readdirSync(b)) { const p = path.join(b, n); if (/after effects/i.test(n)) { if (/disk cache/i.test(n)) out.push(p); else try { for (const m of fs.readdirSync(p)) if (/disk cache/i.test(m)) out.push(path.join(p, m)); } catch { } } } } catch { } return out; };
  return [
    { id: 'premiere', app: 'Premiere Pro', proc: ['adobe premiere pro.exe'], paths: [path.join(R, 'Adobe', 'Common', 'Media Cache Files'), path.join(R, 'Adobe', 'Common', 'Media Cache'), path.join(R, 'Adobe', 'Common', 'Peak Files')] },
    { id: 'aftereffects', app: 'After Effects', proc: ['afterfx.exe'], paths: aeDisk() },
    { id: 'chrome', app: 'Google Chrome', proc: ['chrome.exe'], closable: true, paths: browser(path.join(L, 'Google', 'Chrome', 'User Data')) },
    { id: 'edge', app: 'Microsoft Edge', proc: ['msedge.exe'], closable: true, paths: browser(path.join(L, 'Microsoft', 'Edge', 'User Data')) },
    { id: 'discord', app: 'Discord', proc: ['discord.exe'], closable: true, paths: ['Cache', 'Code Cache', 'GPUCache'].map(n => path.join(R, 'discord', n)) },
    { id: 'minecraft', app: 'Minecraft', proc: ['javaw.exe', 'minecraft.exe'], tier: 'warn', keep: ['latest.log'], paths: [path.join(R, '.minecraft', 'logs'), path.join(R, '.minecraft', 'crash-reports')] },
    { id: 'shaders', app: 'Graphics driver', proc: [], paths: [path.join(L, 'NVIDIA', 'DXCache'), path.join(L, 'NVIDIA', 'GLCache'), path.join(L, 'D3DSCache'), path.join(L, 'AMD', 'DxCache')] },
    { id: 'temp', app: 'Windows', proc: [], olderThan: 7 * DAY, paths: [path.join(L, 'Temp')], skip: ['adobe'] }
  ];
}

async function dirSize(d, def, budget) {
  let size = 0, count = 0; const stack = [d];
  while (stack.length && budget.n > 0) {
    const cur = stack.pop(); let ents; try { ents = await fsp.readdir(cur, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      if (budget.n-- <= 0) break;
      const p = path.join(cur, e.name);
      if (cur === d && def.keep && def.keep.includes(e.name.toLowerCase())) continue;
      if (cur === d && def.skip && def.skip.includes(e.name.toLowerCase())) continue;
      if (e.isSymbolicLink()) continue;
      try {
        const st = await fsp.stat(p);
        if (cur === d && def.olderThan && Date.now() - st.mtimeMs < def.olderThan) continue;
        if (e.isDirectory()) stack.push(p); else { size += st.size; count++; }
      } catch { }
    }
  }
  return { size, count };
}

function runningProcs() {
  return new Promise(res => {
    if (process.platform !== 'win32') return res(new Set());
    execFile('tasklist', ['/fo', 'csv', '/nh'], { windowsHide: true, maxBuffer: 8e6 }, (err, out) => {
      if (err) return res(new Set());
      res(new Set(out.split(/\r?\n/).map(l => (l.split('","')[0] || '').replace(/^"/, '').toLowerCase()).filter(Boolean)));
    });
  });
}

let ALLOWED = new Map();
async function scanCaches() {
  const out = [], procs = await runningProcs(); ALLOWED = new Map();
  for (const def of defs()) {
    const items = [];
    for (const p of def.paths) {
      if (!fs.existsSync(p)) continue;
      const s = await dirSize(p, def, { n: 150000 });
      if (s.size > 0) items.push({ p, name: path.basename(p), size: s.size, count: s.count, isDir: true, mtime: 0 });
    }
    const total = items.reduce((a, x) => a + x.size, 0);
    if (total < 30e6) continue;
    const running = def.proc.find(n => procs.has(n));
    ALLOWED.set(def.id, def);
    out.push({ k: 'cache', root: 'caches', area: 'caches', cacheId: def.id, app: def.app, tier: def.tier || 'ok', running: running ? def.app : null, closable: !!def.closable, items });
  }
  return out;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const taskkill = (name, force) => new Promise(r => execFile('taskkill', ['/IM', name, '/T', ...(force ? ['/F'] : [])], { windowsHide: true }, () => r()));
// Only browsers and Discord can be closed for the user: they restore themselves and hold no unsaved work.
async function closeApp(def) {
  if (!def.closable || process.platform !== 'win32') return false;
  for (const n of def.proc) await taskkill(n, false);
  for (let i = 0; i < 10; i++) { await sleep(500); const p = await runningProcs(); if (!def.proc.some(n => p.has(n))) return true; }
  for (const n of def.proc) await taskkill(n, true);
  await sleep(800); const p = await runningProcs(); return !def.proc.some(n => p.has(n));
}
let cancelFlag = false;
function cancelClear() { cancelFlag = true; }
// Deletes the cache contents file by file, reporting progress, so the app never looks stuck.
async function clearCache(id, closeFirst, onProgress = () => {}) {
  const def = ALLOWED.get(id); if (!def) return { freed: 0, skipped: 0, error: 'unknown' };
  cancelFlag = false;
  let procs = await runningProcs();
  if (def.proc.some(n => procs.has(n))) {
    if (!closeFirst || !def.closable) return { freed: 0, skipped: 0, running: def.app };
    onProgress({ phase: 'closing', app: def.app });
    await closeApp(def); procs = await runningProcs();
    if (def.proc.some(n => procs.has(n))) return { freed: 0, skipped: 0, running: def.app };
  }
  // 1. list what will be removed
  onProgress({ phase: 'listing', app: def.app });
  const filesToDel = [], dirsToDel = []; let total = 0;
  for (const d of def.paths) {
    let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const low = e.name.toLowerCase(), p = path.join(d, e.name);
      if ((def.keep && def.keep.includes(low)) || (def.skip && def.skip.includes(low)) || e.isSymbolicLink()) continue;
      let st; try { st = await fsp.stat(p); } catch { continue; }
      if (def.olderThan && Date.now() - st.mtimeMs < def.olderThan) continue;
      if (!e.isDirectory()) { filesToDel.push([p, st.size]); total += st.size; continue; }
      dirsToDel.push(p); const stack = [p];
      while (stack.length) {
        const c = stack.pop(); let en; try { en = await fsp.readdir(c, { withFileTypes: true }); } catch { continue; }
        const stats = await Promise.all(en.map(x => x.isSymbolicLink() ? null : x.isDirectory() ? (stack.push(path.join(c, x.name)), null) : fsp.stat(path.join(c, x.name)).then(s2 => [path.join(c, x.name), s2.size]).catch(() => null)));
        for (const r of stats) if (r) { filesToDel.push(r); total += r[1]; }
      }
    }
  }
  // 2. delete in small parallel batches
  let freed = 0, skipped = 0, done = 0, last = 0;
  for (let i = 0; i < filesToDel.length && !cancelFlag; i += 24) {
    const batch = filesToDel.slice(i, i + 24);
    const res = await Promise.all(batch.map(([p, sz]) => fsp.unlink(p).then(() => sz).catch(() => -1)));
    for (const r of res) { if (r >= 0) freed += r; else skipped++; done++; }
    const now = Date.now(); if (now - last > 120) { last = now; onProgress({ phase: 'clearing', app: def.app, done, count: filesToDel.length, freed, total }); }
  }
  // 3. remove the now-empty folders (only ones inside the cache)
  for (const d of dirsToDel.reverse()) { try { await fsp.rm(d, { recursive: true, force: true, maxRetries: 0 }); } catch { } }
  onProgress({ phase: 'done', app: def.app, done, count: filesToDel.length, freed, total });
  return { freed, skipped, cancelled: cancelFlag };
}
module.exports = { scanCaches, clearCache, cancelClear };
