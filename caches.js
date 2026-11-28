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
    { id: 'premiere', app: 'Premiere Pro', proc: ['adobe premiere pro.exe', 'adobe media encoder.exe', 'afterfx.exe'], paths: [path.join(R, 'Adobe', 'Common', 'Media Cache Files'), path.join(R, 'Adobe', 'Common', 'Media Cache'), path.join(R, 'Adobe', 'Common', 'Peak Files')] },
    { id: 'aftereffects', app: 'After Effects', proc: ['afterfx.exe'], paths: aeDisk() },
    { id: 'chrome', app: 'Google Chrome', proc: ['chrome.exe'], closable: true, paths: browser(path.join(L, 'Google', 'Chrome', 'User Data')) },
    { id: 'edge', app: 'Microsoft Edge', proc: ['msedge.exe'], closable: true, paths: browser(path.join(L, 'Microsoft', 'Edge', 'User Data')) },
    { id: 'discord', app: 'Discord', proc: ['discord.exe'], closable: true, paths: ['Cache', 'Code Cache', 'GPUCache'].map(n => path.join(R, 'discord', n)) },
    { id: 'minecraft', app: 'Minecraft', proc: ['javaw.exe', 'minecraft.exe'], tier: 'warn', keep: ['latest.log'], paths: [path.join(R, '.minecraft', 'logs'), path.join(R, '.minecraft', 'crash-reports')] },
    { id: 'shaders', app: 'Graphics driver', proc: [], paths: [path.join(L, 'NVIDIA', 'DXCache'), path.join(L, 'NVIDIA', 'GLCache'), path.join(L, 'D3DSCache'), path.join(L, 'AMD', 'DxCache')] },
    { id: 'temp', app: 'Windows', proc: [], olderThan: 7 * DAY, paths: [path.join(L, 'Temp')], skip: ['adobe'] }
  ];
}


const crypto = require('crypto');
let plans = new Map(), cancelFlag = false, clearing = false, policy = { reason: () => null };
function setPolicy(p) { policy = p; }
// Running-process list. tasklist can be slow on busy PCs, so allow time and fall back to PowerShell.
// Returns null only when Windows can't tell us at all.
function listWith(cmd, args, parse) {
  return new Promise(resolve => execFile(cmd, args, { windowsHide: true, timeout: 45000, maxBuffer: 3e7 }, (err, out) => resolve(err || !out ? null : parse(out))));
}
async function runningProcs() {
  if (process.platform !== 'win32') return new Set();
  return await listWith('tasklist', ['/fo', 'csv', '/nh'], out => new Set(out.split(/\r?\n/).map(l => (l.split('","')[0] || '').replace(/^"/, '').toLowerCase()).filter(Boolean)))
    || await listWith('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-Process | ForEach-Object { $_.ProcessName + ".exe" }'], out => new Set(out.split(/\r?\n/).map(l => l.trim().toLowerCase()).filter(Boolean)));
}
async function noLinks(p) {
  let cur = p;
  while (true) { try { if ((await fsp.lstat(cur)).isSymbolicLink()) return false; } catch { return false; }
    const parent = path.dirname(cur); if (parent === cur) return true; cur = parent;
  }
}
async function scanCaches() {
  if (clearing) throw new Error('Cache cleanup is running');
  const next = new Map(), out = [], procs = await runningProcs();
  for (const def of defs()) {
    const files = [], dirs = [], items = []; let total = 0, inspected = 0, incomplete = false;
    for (const root of def.paths) {
      if (!await noLinks(root) || policy.reason(root, { cache: true })) continue;
      const stack = [root]; let rootSize = 0, count = 0;
      while (stack.length) {
        const d = stack.pop(); if (inspected >= 150000) { incomplete = true; break; }
        let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { incomplete = true; continue; }
        for (const e of ents) {
          if (inspected >= 150000) { incomplete = true; break; }
          inspected++; const p = path.join(d, e.name), low = e.name.toLowerCase();
          if (e.isSymbolicLink() || policy.reason(p, { cache: true }) || (def.keep || []).includes(low) || (def.skip || []).includes(low)) continue;
          let st; try { st = await fsp.lstat(p); } catch { incomplete = true; continue; }
          if (st.isSymbolicLink()) continue;
          if (st.isDirectory()) { dirs.push(p); stack.push(p); }
          else if (st.isFile() && (!def.olderThan || Date.now() - st.mtimeMs >= def.olderThan)) { files.push({ p, size: st.size, mtime: st.mtimeMs, ino: String(st.ino) }); rootSize += st.size; count++; }
        }
      }
      if (count) items.push({ p: root, name: path.basename(root), isDir: true, size: rootSize, count }); total += rootSize;
    }
    if (!files.length) continue;
    const signature = crypto.createHash('sha256').update(JSON.stringify(files)).digest('hex');
    next.set(def.id, { def, files, dirs, total, count: files.length, signature, app: def.app });
    out.push({ k: 'cache', root: 'caches', area: 'caches', cacheId: def.id, app: def.app, tier: 'warn', running: procs && def.proc.some(n => procs.has(n)) ? def.app : null, items, incomplete, signature });
  }
  plans = next; return out;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function cancelClear() { cancelFlag = true; }
function taskkill(n, force) { return new Promise(r => require('child_process').execFile('taskkill', ['/IM', n, ...(force ? ['/F'] : []), '/T'], { windowsHide: true }, () => r())); }
async function closeApp(def) {
  if (!def.closable || process.platform !== 'win32') return false;
  for (const n of def.proc) await taskkill(n, false);
  for (let i = 0; i < 10; i++) { await sleep(500); const p = await runningProcs(); if (!p || !def.proc.some(n => p.has(n))) return true; }
  for (const n of def.proc) await taskkill(n, true);
  await sleep(800); const p = await runningProcs(); return !p || !def.proc.some(n => p.has(n));
}
// Old one-button flow: optionally close the app, then clear. Never throws: always returns the v0.5 result shape,
// so the progress window can close. Browsers like Edge relaunch background processes ("startup boost"),
// so when the user chose "close & clear" we close again if it comes back mid-way, and stop safely if it keeps returning.
async function clearCache(id, closeFirst, onProgress = () => {}) {
  try {
    onProgress({ phase: 'listing', app: (defs().find(d => d.id === id) || {}).app || '' });
    await scanCaches(); // re-list now: cache files change constantly, a list from the scan would be mostly stale
    const plan = plans.get(id);
    if (!plan) return { freed: 0, skipped: 0, nothing: true };
    const isOpen = p => p && plan.def.proc.some(n => p.has(n));
    let procs = await runningProcs();
    if (isOpen(procs) || (!procs && !closeFirst)) {
      if (!closeFirst || !plan.def.closable) return { freed: 0, skipped: 0, running: plan.def.app };
      onProgress({ phase: 'closing', app: plan.def.app });
      await closeApp(plan.def); procs = await runningProcs();
      if (isOpen(procs)) return { freed: 0, skipped: 0, running: plan.def.app };
    }
    // Files the app still holds open simply fail to delete and are kept.
    return await clear(id, onProgress, closeFirst && plan.def.closable ? () => closeApp(plan.def) : null, !procs);
  } catch (e) { return { freed: 0, skipped: 0, error: String(e.message || e) }; }
}
async function clear(id, onProgress = () => {}, reclose = null, unknownOk = false) {
  if (clearing) throw new Error('Another cache cleanup is running');
  const plan = plans.get(id); if (!plan) throw new Error('Rescan caches first');
  clearing = true; cancelFlag = false; let freed = 0, skipped = 0, done = 0, lastProgress = 0;
  try {
    let procs = await runningProcs(); if ((!procs && !unknownOk) || (procs && plan.def.proc.some(n => procs.has(n)))) { if (!reclose || !await reclose()) return { freed: 0, skipped: 0, running: plan.app }; }
    for (const item of plan.files) {
      if (cancelFlag) break;
      if (done % 24 === 0 && done) { procs = await runningProcs(); if ((!procs && !unknownOk) || (procs && plan.def.proc.some(n => procs.has(n)))) { if (!reclose || !await reclose()) { skipped += plan.files.length - done; break; } } }
      try {
        const st = await fsp.lstat(item.p);
        if (st.isSymbolicLink() || !st.isFile() || !await noLinks(path.dirname(item.p)) || policy.reason(item.p, { cache: true }) || st.size !== item.size || st.mtimeMs !== item.mtime || String(st.ino) !== item.ino) { skipped++; }
        else { await fsp.unlink(item.p); freed += item.size; }
      } catch { skipped++; }
      done++; if (Date.now() - lastProgress > 100 || done === plan.files.length) { lastProgress = Date.now(); onProgress({ phase: 'clearing', app: plan.app, done, count: plan.files.length, freed, total: plan.total }); }
      // Let Stop events run even for fast local filesystems.
      await new Promise(r => setImmediate(r));
    }
    // Never recursively delete leftovers. Cancellation does not touch directories.
    if (!cancelFlag) for (const d of [...plan.dirs].sort((a, b) => b.length - a.length)) {
      if (cancelFlag) break;
      if (!policy.reason(d, { cache: true }) && await noLinks(d)) try { await fsp.rmdir(d); } catch { }
    }
    return { freed, skipped, cancelled: cancelFlag };
  } finally { clearing = false; plans.delete(id); }
}
module.exports = { scanCaches, clear, clearCache, cancelClear, setPolicy, plan: id => plans.get(id) };
