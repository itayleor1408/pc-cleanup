// Scan worker. Read-only: it never moves, renames or writes user files.
'use strict';
const { parentPort, workerData } = require('worker_threads');
const fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto');

let paused = false, cancelled = false;
parentPort.on('message', m => { if (m === 'pause') paused = true; if (m === 'resume') paused = false; if (m === 'cancel') cancelled = true; });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function gate() { while (paused && !cancelled) await sleep(120); if (cancelled) throw new Error('cancelled'); }

const SKIP_DIRS = new Set(['node_modules', '.git', '$recycle.bin', 'system volume information', 'appdata', 'windows', 'program files', 'program files (x86)', 'programdata', '__pycache__', 'pc cleanup']);
const JUNK = new Set(['desktop.ini', 'thumbs.db', '.ds_store']);
const IMG_AUD = new Set(['jpg', 'jpeg', 'png', 'heic', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'raw', 'cr2', 'cr3', 'mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg']);
const INSTALLERS = new Set(['exe', 'msi', 'msix', 'appx']);
const ARCHIVES = new Set(['zip', 'rar', '7z']);
const PARTIAL = new Set(['crdownload', 'part', 'partial', 'download']);

const files = [], dirs = [];
let found = 0, bytes = 0, lastPost = 0, stage = 0;
function post(extra, force) {
  const n = Date.now(); if (!force && n - lastPost < 120) return; lastPost = n;
  parentPort.postMessage({ type: 'progress', stage, found, bytes, ...extra });
}
const ext = n => { const m = /\.([a-z0-9]+)$/i.exec(n); return m ? m[1].toLowerCase() : ''; };

async function walk(root) {
  const stack = [[root, 0]];
  while (stack.length) {
    await gate();
    const [d, depth] = stack.pop();
    let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { continue; }
    const rec = { p: d, root, depth, children: 0 }; dirs.push(rec);
    for (const e of ents) {
      const p = path.join(d, e.name), low = e.name.toLowerCase();
      if (e.isSymbolicLink()) continue; // never follow links or junctions
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(low) || e.name.startsWith('.') || e.name.startsWith('$')) continue;
        rec.children++; if (depth < 12) stack.push([p, depth + 1]); continue;
      }
      if (!e.isFile()) continue;
      rec.children++;
      if (JUNK.has(low) || e.name.startsWith('~$')) continue;
      let st; try { st = await fsp.stat(p); } catch { continue; }
      files.push({ p, name: e.name, size: st.size, mtime: st.mtimeMs, dir: d, root, depth: depth + 1 });
      found++; bytes += st.size; post({ cur: d });
    }
  }
}

async function partialHash(p, size) {
  const fd = await fsp.open(p, 'r');
  try {
    const h = crypto.createHash('sha1'), n = Math.min(65536, size), b = Buffer.alloc(n);
    await fd.read(b, 0, n, 0); h.update(b);
    if (size > 131072) { const b2 = Buffer.alloc(65536); await fd.read(b2, 0, 65536, size - 65536); h.update(b2); }
    return h.digest('hex');
  } finally { await fd.close(); }
}
function fullHash(p) {
  return new Promise((res, rej) => {
    const h = crypto.createHash('sha1');
    fs.createReadStream(p, { highWaterMark: 1 << 20 }).on('data', d => h.update(d)).on('end', () => res(h.digest('hex'))).on('error', rej);
  });
}

const COPY_RX = /(\(\d+\)|[\s_-]copy\b|^copy of |עותק| - copy)/i;
function keeperScore(f) {
  let s = 0;
  if (COPY_RX.test(f.name)) s += 100;
  if (/\\downloads(\\|$)/i.test(f.dir)) s += 20;
  if (/\\desktop(\\|$)/i.test(f.dir)) s += 10;
  s += f.name.length * 0.1;
  s += (f.mtime / 1e13); // older wins ties
  return s;
}

async function findDuplicates() {
  stage = 2; post({}, true);
  const bySize = new Map();
  for (const f of files) { if (f.size < 1) continue; const a = bySize.get(f.size); a ? a.push(f) : bySize.set(f.size, [f]); }
  const cands = [...bySize.values()].filter(a => a.length > 1);
  const total = cands.reduce((a, g) => a + g.length, 0); let done = 0;
  const sets = [];
  for (const group of cands) {
    const byPart = new Map();
    for (const f of group) {
      await gate();
      try { const h = await partialHash(f.p, f.size); const a = byPart.get(h); a ? a.push(f) : byPart.set(h, [f]); } catch { }
      done++; post({ hashed: done, toHash: total });
    }
    for (const g of byPart.values()) {
      if (g.length < 2) continue;
      if (g[0].size <= 131072) { sets.push(g); continue; }
      const byFull = new Map();
      for (const f of g) { await gate(); try { const h = await fullHash(f.p); const a = byFull.get(h); a ? a.push(f) : byFull.set(h, [f]); } catch { } }
      for (const s of byFull.values()) if (s.length > 1) sets.push(s);
    }
  }
  return sets;
}

const DROP = new Set(['copy', 'copia', 'new', 'old', 'latest', 'backup', 'draft', 'edit', 'edited', 'fixed', 'final', 'ver', 'version', 'עותק', 'סופי', 'טיוטה', 'חדש', 'ישן', 'גרסה']);
function normName(n, isDir) {
  const e = isDir ? '/' : ext(n);
  const base = isDir ? n : n.slice(0, n.length - (e ? e.length + 1 : 0));
  const tokens = base.toLowerCase().split(/[\s_.\-()[\]]+/).filter(Boolean)
    .filter(t => !DROP.has(t) && !/^v\d+[a-z]?$/.test(t) && !/^final\d+$/.test(t) && !/^\d{1,2}$/.test(t) && !/^\d{8}$/.test(t) && !/^\d{4}-?\d{2}-?\d{2}$/.test(t));
  const b = tokens.join(' ');
  return b.length >= 3 ? b + '|' + e : '';
}

function deepStats(dirPath) {
  const pre = dirPath + path.sep; let count = 0, size = 0, mtime = 0; const rel = new Set();
  for (const f of files) if (f.p.startsWith(pre)) { count++; size += f.size; if (f.mtime > mtime) mtime = f.mtime; if (rel.size < 5000) rel.add(f.p.slice(pre.length).toLowerCase() + '|' + f.size); }
  return { count, size, mtime, rel };
}

function buildCards(dupSets) {
  stage = 3; post({}, true);
  const used = new Set(), cards = [];
  const item = (f, extra) => ({ p: f.p, name: f.name, size: f.size, mtime: f.mtime, isDir: false, ...extra });

  // 1. exact duplicates: one card per root folder
  const dupItems = [];
  for (const set of dupSets) {
    const sorted = [...set].sort((a, b) => keeperScore(a) - keeperScore(b)); const keep = sorted[0];
    used.add(keep.p);
    for (const f of sorted.slice(1)) { dupItems.push(item(f, { keeper: keep.p, root: f.root })); used.add(f.p); }
  }
  const byRoot = (arr) => arr.reduce((m, x) => { (m[x.root] = m[x.root] || []).push(x); return m; }, {});
  for (const [root, arr] of Object.entries(byRoot(dupItems))) cards.push({ k: 'dups', root, items: arr.sort((a, b) => b.size - a.size) });

  // 2. empty files and folders
  const empties = [];
  for (const f of files) if (f.size === 0 && !used.has(f.p)) { empties.push(item(f, { root: f.root })); used.add(f.p); }
  for (const d of dirs) if (d.children === 0 && d.depth > 0) empties.push({ p: d.p, name: path.basename(d.p), size: 0, mtime: 0, isDir: true, root: d.root });
  for (const [root, arr] of Object.entries(byRoot(empties))) cards.push({ k: 'empty', root, items: arr });

  // 3. unfinished downloads
  const parts = files.filter(f => PARTIAL.has(ext(f.name)) && !used.has(f.p)).map(f => { used.add(f.p); return item(f, { root: f.root }); });
  for (const [root, arr] of Object.entries(byRoot(parts))) cards.push({ k: 'partial', root, items: arr });

  // 4. version families (folders, projects, documents, archives, videos)
  const kids = new Map();
  const addKid = (dir, x) => { const a = kids.get(dir); a ? a.push(x) : kids.set(dir, [x]); };
  for (const f of files) if (!used.has(f.p) && !IMG_AUD.has(ext(f.name))) addKid(f.dir, { f, isDir: false, name: f.name });
  for (const d of dirs) if (d.depth > 0) addKid(path.dirname(d.p), { d, isDir: true, name: path.basename(d.p) });
  let fam = 0;
  for (const [, arr] of kids) {
    const groups = new Map();
    for (const x of arr) { const k = normName(x.name, x.isDir); if (!k) continue; const g = groups.get(k); g ? g.push(x) : groups.set(k, [x]); }
    for (const g of groups.values()) {
      if (g.length < 2 || g.length > 12 || fam >= 60) continue;
      const items = g.map(x => {
        if (x.isDir) { const s = deepStats(x.d.p); return { p: x.d.p, name: x.name, isDir: true, size: s.size, mtime: s.mtime, count: s.count, rel: s.rel, root: x.d.root }; }
        return item(x.f, { root: x.f.root });
      }).filter(it => !it.isDir || it.count > 0).sort((a, b) => a.mtime - b.mtime);
      if (items.length < 2) continue;
      items.forEach((it, i) => {
        if (!it.isDir) { it.uniq = null; return; }
        const others = new Set(); items.forEach((o, j) => { if (j !== i && o.rel) for (const r of o.rel) others.add(r); });
        let u = 0; for (const r of it.rel) if (!others.has(r)) u++; it.uniq = u;
      });
      items.forEach(it => { delete it.rel; used.add(it.p); });
      let win = 0; items.forEach((it, i) => { const sc = (it.uniq > 0 ? 1e15 : 0) + it.mtime, cur = items[win]; if (sc >= (cur.uniq > 0 ? 1e15 : 0) + cur.mtime) win = i; });
      cards.push({ k: 'versions', root: items[0].root, items, win: [win] }); fam++;
    }
  }

  // 5. singles with a clear reason
  const now = Date.now(), DAY = 864e5;
  const dirNames = new Map();
  for (const d of dirs) { const parent = path.dirname(d.p); const k = normName(path.basename(d.p), true); if (!k) continue; const s = dirNames.get(parent) || new Set(); s.add(k.split('|')[0]); dirNames.set(parent, s); }
  const singles = [];
  for (const f of files) {
    if (used.has(f.p)) continue;
    const e = ext(f.name);
    if (ARCHIVES.has(e)) {
      const k = normName(f.name, false); const s = dirNames.get(f.dir);
      if (k && s && s.has(k.split('|')[0])) { singles.push({ k: 'file', reason: 'extracted', sug: 'bin', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
    }
    if (INSTALLERS.has(e) && now - f.mtime > 3 * DAY) { singles.push({ k: 'file', reason: 'installer', sug: 'bin', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
    if (/^(screenshot|screen shot|צילום מסך|snip|capture)/i.test(f.name) && /^(png|jpg|jpeg)$/.test(e) && !/screenshots/i.test(f.dir)) { singles.push({ k: 'file', reason: 'screenshot', sug: 'move', dest: 'screenshots', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
    if (f.size >= 300e6 && now - f.mtime > 180 * DAY) { singles.push({ k: 'file', reason: 'bigold', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
  }
  cards.push(...singles);

  // 6. everything else at the top of each chosen folder, biggest first
  const rest = files.filter(f => !used.has(f.p) && f.depth === 1).sort((a, b) => b.size - a.size).slice(0, 400);
  for (const f of rest) cards.push({ k: 'file', reason: 'single', root: f.root, items: [item(f)] });
  const topDirs = dirs.filter(d => d.depth === 1 && d.children > 0 && !used.has(d.p));
  for (const d of topDirs.slice(0, 150)) { const s = deepStats(d.p); delete s.rel; cards.push({ k: 'file', reason: 'folder', root: d.root, items: [{ p: d.p, name: path.basename(d.p), isDir: true, size: s.size, mtime: s.mtime, count: s.count }] }); }

  cards.forEach((c, i) => { c.id = 'c' + i; });
  return cards;
}

(async () => {
  try {
    const roots = workerData.roots;
    stage = 0; post({}, true);
    for (const r of roots) await walk(r);
    stage = 1; post({}, true);
    const sets = await findDuplicates();
    const cards = buildCards(sets);
    stage = 4;
    parentPort.postMessage({ type: 'done', cards, found, bytes });
  } catch (e) {
    parentPort.postMessage({ type: e.message === 'cancelled' ? 'cancelled' : 'error', message: String(e && e.message || e) });
  }
})();
