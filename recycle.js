// Windows Recycle Bin with a reliable undo: after Windows moves a file to the bin we find its
// $R entry by reading the matching $I record (which stores the original path), so we can put it back.
'use strict';
const { shell } = require('electron');
const fs = require('fs'), fsp = fs.promises, path = require('path');
const { execFile } = require('child_process');

let SID = null;
function sid() {
  if (SID !== null) return Promise.resolve(SID);
  return new Promise(res => {
    if (process.platform !== 'win32') { SID = ''; return res(SID); }
    execFile('whoami', ['/user', '/fo', 'csv', '/nh'], { windowsHide: true }, (e, out) => { const m = /"(S-1-[0-9-]+)"/.exec(out || ''); SID = m ? m[1] : ''; res(SID); });
  });
}
async function binDir(p) { const s = await sid(); if (!s) return null; const d = path.join(path.parse(path.resolve(p)).root, '$Recycle.Bin', s); return fs.existsSync(d) ? d : null; }
function readOrig(buf) {
  try {
    const ver = buf.readUInt32LE(0);
    if (ver === 2) { const len = buf.readUInt32LE(24); return buf.toString('utf16le', 28, 28 + len * 2).replace(/\0+$/, ''); }
    return buf.toString('utf16le', 24, Math.min(buf.length, 24 + 520)).replace(/\0.*$/, '');
  } catch { return ''; }
}
async function listI(dir) { try { return new Set((await fsp.readdir(dir)).filter(n => n.startsWith('$I'))); } catch { return new Set(); } }

// Move paths to the Recycle Bin. Returns done entries {from, to, iPath, size, rb:true} and skipped.
async function recycle(paths, sizes = {}) {
  const done = [], skipped = [];
  const byDrive = new Map();
  for (const p of paths) { const k = path.parse(path.resolve(p)).root.toLowerCase(); (byDrive.get(k) || byDrive.set(k, []).get(k)).push(p); }
  for (const [, list] of byDrive) {
    const dir = await binDir(list[0]); const before = dir ? await listI(dir) : new Set();
    const ok = [];
    for (const p of list) { try { await shell.trashItem(p); ok.push(p); } catch (e) { skipped.push({ p, reason: 'locked' }); } }
    const map = new Map();
    if (dir) for (const n of await listI(dir)) { if (before.has(n)) continue; try { const orig = readOrig(await fsp.readFile(path.join(dir, n))); if (orig) map.set(orig.toLowerCase(), n); } catch { } }
    for (const p of ok) {
      const n = map.get(path.resolve(p).toLowerCase());
      done.push(n ? { from: p, to: path.join(dir, '$R' + n.slice(2)), iPath: path.join(dir, n), size: sizes[p] || 0, rb: true } : { from: p, to: null, size: sizes[p] || 0, rb: true });
    }
  }
  return { done, skipped };
}
async function freeName(p) { if (!fs.existsSync(p)) return p; const d = path.dirname(p), e = path.extname(p), b = path.basename(p, e); for (let i = 2; ; i++) { const q = path.join(d, `${b} (${i})${e}`); if (!fs.existsSync(q)) return q; } }
async function restore(d) {
  if (!d.to || !fs.existsSync(d.to)) return false;
  await fsp.mkdir(path.dirname(d.from), { recursive: true });
  await fsp.rename(d.to, await freeName(d.from));
  if (d.iPath) await fsp.unlink(d.iPath).catch(() => { });
  return true;
}
async function purge(d) {
  if (!d.to || !fs.existsSync(d.to)) return false;
  await fsp.rm(d.to, { recursive: true, force: true }); if (d.iPath) await fsp.unlink(d.iPath).catch(() => { });
  return true;
}
module.exports = { recycle, restore, purge };
