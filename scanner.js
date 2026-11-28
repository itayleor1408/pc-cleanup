// Scan worker. Read-only: it never moves, renames or writes user files.
'use strict';
const { parentPort, workerData } = require('worker_threads');
const { appMarker, within } = require('./safety');
const fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto');

let paused = false, cancelled = false, skipDups = false;
parentPort.on('message', m => { if (m === 'pause') paused = true; if (m === 'resume') paused = false; if (m === 'cancel') cancelled = true; if (m === 'skipdups') skipDups = true; });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function gate() { while (paused && !cancelled) await sleep(120); if (cancelled) throw new Error('cancelled'); }

const SKIP_DIRS = new Set(['node_modules', '.git', '$recycle.bin', 'system volume information', 'appdata', 'windows', 'windows.old', 'programdata', '__pycache__', 'pc cleanup', 'pc cleanup holding', 'recovery', 'perflogs', 'config.msi', 'msocache', 'onedrivetemp', 'windowsapps', 'default', 'default user', 'all users']);
const JUNK = new Set(['desktop.ini', 'thumbs.db', '.ds_store', 'pagefile.sys', 'hiberfil.sys', 'swapfile.sys', 'dumpstack.log', 'dumpstack.log.tmp', 'ntuser.dat', 'ntuser.ini', 'bootmgr', 'bootnxt']);
const IMG_AUD = new Set(['jpg', 'jpeg', 'png', 'heic', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'raw', 'cr2', 'cr3', 'mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg']);
const INSTALLERS = new Set(['exe', 'msi', 'msix', 'appx']);
const ARCHIVES = new Set(['zip', 'rar', '7z']);
const PARTIAL = new Set(['crdownload', 'part', 'partial', 'download']);

const files = [], dirs = [];
const skipped = { unreadable: 0, excluded: 0, links: 0, depth: 0 };
let found = 0, bytes = 0, lastPost = 0, stage = 0;
function post(extra, force) {
  const n = Date.now(); if (!force && n - lastPost < 120) return; lastPost = n;
  parentPort.postMessage({ type: 'progress', stage, found, bytes, ...extra });
}
const HOME = workerData.home || '', HOMEL = HOME.toLowerCase();
function areaOf(p) {
  const lp = p.toLowerCase();
  if (HOMEL && lp.startsWith(HOMEL + path.sep)) { const rest = p.slice(HOME.length + 1).split(path.sep); return rest.length > 1 ? path.join(HOME, rest[0]) : HOME; }
  const root = path.parse(p).root; const rest = p.slice(root.length).split(path.sep).filter(Boolean);
  return rest.length > 1 ? path.join(root, rest[0]) : root;
}
const ext = n => { const m = /\.([a-z0-9]+)$/i.exec(n); return m ? m[1].toLowerCase() : ''; };

const APPS = new Map();
function isAppDir(d, ents) {
  const container = d.toLowerCase() === HOMEL || d === path.parse(d).root || (path.dirname(d).toLowerCase() === HOMEL && /^(documents|downloads|desktop|pictures|videos|music)$/i.test(path.basename(d)));
  return (!container && appMarker(d, ents)) || (workerData.apps || []).some(a => a.location && within(d, a.location));
}
async function walk(root) {
  const stack = [[root, 0, null]];
  while (stack.length) {
    await gate();
    let [d, depth, app] = stack.pop();
    let ents; try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { skipped.unreadable++; continue; }
    if (!app && isAppDir(d, ents)) { app = d; APPS.set(d, { p: d, root, count: 0, size: 0, mtime: 0 }); }
    const rec = { p: d, root, depth, children: 0, app }; dirs.push(rec);
    const toStat = [];
    for (const e of ents) {
      const p = path.join(d, e.name), low = e.name.toLowerCase();
      if (e.isSymbolicLink()) { skipped.links++; continue; } // never follow links or junctions
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(low) || e.name.startsWith('.') || e.name.startsWith('$')) { skipped.excluded++; continue; }
        rec.children++; if (depth < 64) stack.push([p, depth + 1, app]); else skipped.depth++; continue;
      }
      if (!e.isFile()) continue;
      rec.children++;
      if (JUNK.has(low) || e.name.startsWith('~$')) continue;
      toStat.push([p, e.name]);
    }
    for (let i = 0; i < toStat.length; i += 48) {
      const sts = await Promise.all(toStat.slice(i, i + 48).map(([p]) => fsp.stat(p).catch(() => null)));
      sts.forEach((st, j) => { if (!st) { skipped.unreadable++; return; } const [p, name] = toStat[i + j]; files.push({ p, name, size: st.size, mtime: st.mtimeMs, dir: d, root, depth: depth + 1, app }); found++; bytes += st.size; if (app) { const A = APPS.get(app); A.count++; A.size += st.size; if (st.mtimeMs > A.mtime) A.mtime = st.mtimeMs; } });
      post({ cur: d });
    }
  }
}


/* ---------- EXIF (JPEG) ---------- */
async function readExif(p) {
  let fd; try {
    fd = await fsp.open(p, 'r'); const b = Buffer.alloc(131072); const { bytesRead } = await fd.read(b, 0, b.length, 0);
    if (bytesRead < 12 || b[0] !== 0xFF || b[1] !== 0xD8) return null;
    let o = 2;
    while (o + 4 < bytesRead) {
      if (b[o] !== 0xFF) return null;
      const mk = b[o + 1], len = b.readUInt16BE(o + 2);
      if (mk === 0xE1 && b.toString('latin1', o + 4, o + 10) === 'Exif\0\0') return parseTiff(b, o + 10, bytesRead);
      if (mk === 0xDA) return null; o += 2 + len;
    }
  } catch { } finally { if (fd) await fd.close().catch(() => { }); }
  return null;
}
function parseTiff(b, t, end) {
  const le = b.toString('latin1', t, t + 2) === 'II';
  const u16 = o => le ? b.readUInt16LE(o) : b.readUInt16BE(o), u32 = o => le ? b.readUInt32LE(o) : b.readUInt32BE(o);
  const out = {};
  const str = (cnt, off) => { const at = cnt > 4 ? t + off : null; if (at === null || at + cnt > end) return ''; return b.toString('latin1', at, at + cnt).replace(/\0.*$/, '').trim(); };
  const ifd = (o, exif) => {
    if (o + 2 > end) return; const n = u16(o);
    for (let i = 0; i < n; i++) {
      const e = o + 2 + i * 12; if (e + 12 > end) return;
      const tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), val = u32(e + 8);
      if (tag === 0x0110) out.model = str(cnt, val);
      else if (tag === 0x8769) ifd(t + val, true);
      else if (exif && tag === 0x9003) out.taken = str(cnt, val);
      else if (exif && (tag === 0xA002 || tag === 0xA003)) out[tag === 0xA002 ? 'w' : 'h'] = type === 3 ? u16(e + 8) : val;
    }
  };
  try { ifd(t + u32(t + 4), false); } catch { }
  if (out.taken) { const m = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(out.taken); out.ts = m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : null; }
  return out;
}

/* ---------- Hebrew name repair ---------- */
const CP1252_SPECIAL = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8A, '‹': 0x8B, 'Œ': 0x8C, 'Ž': 0x8E, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9A, '›': 0x9B, 'œ': 0x9C, 'ž': 0x9E, 'Ÿ': 0x9F };
const CP437_HI = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢';
const HEB = /[א-ת]/;
function fixHebrew(n) {
  if (HEB.test(n)) return null;
  if (/×./.test(n)) {
    try {
      const bytes = [...n].map(ch => { const c = ch.charCodeAt(0); if (c < 256) return c; if (CP1252_SPECIAL[ch] !== undefined) return CP1252_SPECIAL[ch]; throw 0; });
      const s = Buffer.from(bytes).toString('utf8');
      if (HEB.test(s) && !s.includes('�')) return s;
    } catch { }
  }
  const letters = n.replace(/[\s\d._\-()[\]]/g, '');
  const a = n.match(/[à-ú]/g);
  if (a && a.length >= 3 && a.length >= letters.length * 0.6) return n.replace(/[à-ú]/g, c => String.fromCharCode(0x05D0 + c.charCodeAt(0) - 0xE0));
  const h = [...n].filter(c => { const i = CP437_HI.indexOf(c); return i >= 0 && i <= 0x1A; });
  if (h.length >= 3 && h.length >= letters.length * 0.6) return [...n].map(c => { const i = CP437_HI.indexOf(c); return i >= 0 && i <= 0x1A ? String.fromCharCode(0x05D0 + i) : c; }).join('');
  return null;
}

/* ---------- sensitive names ---------- */
const SENS = [/passport|דרכון/i, /(^|[^a-z])id[\s_-]?(card|scan)|ת\.?ז\.?(\s|_|-|$)|תעודת[\s_-]?זהות/i, /bank[\s_-]?statement|account[\s_-]?statement|דף[\s_-]?חשבון|עו"ש/i, /password|passwd|סיסמ|credentials|login[\s_-]?details/i, /payslip|pay[\s_-]?stub|תלוש[\s_-]?(שכר|משכורת)|טופס[\s_-]?106|tax[\s_-]?return/i, /credit[\s_-]?card|כרטיס[\s_-]?אשראי/i];
const SENS_EXT = new Set(['kdbx', 'pem', 'key', 'pfx', 'p12', 'ovpn']);
const isSensitive = f => SENS_EXT.has(ext(f.name)) || SENS.some(r => r.test(f.name));

const allZero = b => { for (let i = 0; i < b.length; i += 97) if (b[i] !== 0) return false; return b.every(x => x === 0); };
async function partialHash(p, size) {
  const fd = await fsp.open(p, 'r');
  try {
    const h = crypto.createHash('sha1'), n = Math.min(65536, size), b = Buffer.alloc(n);
    const { bytesRead } = await fd.read(b, 0, n, 0); if (bytesRead < n || allZero(b)) return null; h.update(b);
    if (size > 131072) { const b2 = Buffer.alloc(65536); await fd.read(b2, 0, 65536, size - 65536); h.update(b2); }
    return h.digest('hex');
  } finally { await fd.close(); }
}
// Files up to 64 MB are hashed completely. Bigger ones (videos etc.) are compared on 16 evenly spread
// 64 KB samples plus their exact size, which is fast and in practice never matches two different files.
async function fullHash(p) { return new Promise((res, rej) => { const h = crypto.createHash('sha256'); fs.createReadStream(p, { highWaterMark: 1 << 20 }).on('data', d => h.update(d)).on('end', () => res(h.digest('hex'))).on('error', rej); }); }
async function contentHashUnused(p, size) {
  if (size <= 64e6) return new Promise((res, rej) => { const h = crypto.createHash('sha1'); fs.createReadStream(p, { highWaterMark: 1 << 20 }).on('data', d => h.update(d)).on('end', () => res(h.digest('hex'))).on('error', rej); });
  const fd = await fsp.open(p, 'r');
  try { const h = crypto.createHash('sha1'), b = Buffer.alloc(65536); for (let i = 0; i < 16; i++) { const pos = Math.floor((size - 65536) * i / 15); await fd.read(b, 0, 65536, pos); h.update(b); } h.update(String(size)); return 's' + h.digest('hex'); }
  finally { await fd.close(); }
}
async function pool(items, n, fn) { let i = 0; const run = async () => { while (i < items.length && !skipDups) { const k = i++; await fn(items[k], k); } }; await Promise.all(Array.from({ length: n }, run)); }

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

const MIN_DUP = 256e3; // tiny files free almost nothing; everything above this is checked byte for byte
async function findDuplicates() {
  stage = 2; post({}, true);
  const bySize = new Map();
  for (const f of files) { if (f.size < MIN_DUP || f.app) continue; const a = bySize.get(f.size); a ? a.push(f) : bySize.set(f.size, [f]); }
  const cands = [...bySize.values()].filter(a => a.length > 1 && a.length < 500);
  const flat = cands.flat(); const total = flat.length; let done = 0;
  const part = new Map();
  await pool(flat, 8, async f => { await gate(); try { f._ph = await partialHash(f.p, f.size); } catch { } done++; post({ hashed: done, toHash: total }); });
  const sets = [];
  for (const group of cands) {
    if (skipDups) break;
    const byPart = new Map();
    for (const f of group) if (f._ph) { const a = byPart.get(f._ph); a ? a.push(f) : byPart.set(f._ph, [f]); }
    for (const g of byPart.values()) {
      if (g.length < 2 || skipDups) continue;
      // every byte must match, and the type must match
      const byFull = new Map();
      await pool(g, 3, async f => { await gate(); try { const h = await fullHash(f.p); const a = byFull.get(h); a ? a.push(f) : byFull.set(h, [f]); } catch { } });
      for (const s2 of byFull.values()) {
        if (s2.length < 2) continue;
        const byExt = new Map(); for (const f of s2) { const e = ext(f.name); const x = byExt.get(e); x ? x.push(f) : byExt.set(e, [f]); }
        for (const g2 of byExt.values()) {
          if (g2.length < 2) continue;
          // the same physical file reached through two paths (links, OneDrive) is not a copy
          const seen = new Map(), uniq = [];
          for (const f of g2) { let key = f.p; try { const st = await fsp.stat(f.p, { bigint: true }); if (st.ino) key = st.dev + ':' + st.ino; } catch { } if (!seen.has(key)) { seen.set(key, 1); uniq.push(f); } }
          if (uniq.length > 1) sets.push(uniq);
        }
      }
    }
  }
  for (const f of flat) delete f._ph;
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

let TREE = null;
function tree() {
  if (TREE) return TREE;
  const filesIn = new Map(), subdirs = new Map();
  for (const f of files) { const k = f.dir; const a = filesIn.get(k); a ? a.push(f) : filesIn.set(k, [f]); }
  for (const d of dirs) { const parent = path.dirname(d.p); const a = subdirs.get(parent); a ? a.push(d.p) : subdirs.set(parent, [d.p]); }
  return (TREE = { filesIn, subdirs });
}
function deepStats(dirPath) {
  const { filesIn, subdirs } = tree(); let count = 0, size = 0, mtime = 0; const rel = new Set(); const pre = dirPath + path.sep;
  const stack = [dirPath];
  while (stack.length) {
    const d = stack.pop();
    for (const f of filesIn.get(d) || []) { count++; size += f.size; if (f.mtime > mtime) mtime = f.mtime; if (rel.size < 5000) rel.add(f.p.slice(pre.length).toLowerCase() + '|' + f.size); }
    for (const sd of subdirs.get(d) || []) stack.push(sd);
  }
  return { count, size, mtime, rel };
}

function buildCards(dupSets) {
  stage = 3; post({}, true);
  const used = new Set(), cards = [];
  for (const f of files) if (f.app) used.add(f.p);
  for (const A of APPS.values()) cards.push({ k: 'file', reason: 'app', sug: 'keep', root: A.root, items: [{ p: A.p, name: path.basename(A.p), isDir: true, size: A.size, mtime: A.mtime, count: A.count }] });
  const item = (f, extra) => ({ p: f.p, name: f.name, size: f.size, mtime: f.mtime, isDir: false, ...extra });

  // 1. exact duplicates: one card per set, showing the original next to its copies
  for (const set of dupSets) {
    const sorted = [...set].sort((a, b) => keeperScore(a) - keeperScore(b));
    sorted.forEach(f => used.add(f.p));
    cards.push({ k: 'dups', root: sorted[0].root, items: sorted.map(f => item(f, { root: f.root })), win: [0] });
  }
  const byRoot = (arr) => arr.reduce((m, x) => { const a = areaOf(x.p); (m[a] = m[a] || []).push(x); return m; }, {});
  // 2. empty files and folders
  const empties = [];
  for (const f of files) if (f.size === 0 && !used.has(f.p)) { empties.push(item(f, { root: f.root })); used.add(f.p); }
  for (const d of dirs) if (d.children === 0 && d.depth > 0 && !d.app) empties.push({ p: d.p, name: path.basename(d.p), size: 0, mtime: 0, isDir: true, root: d.root });
  for (const [root, arr] of Object.entries(byRoot(empties))) cards.push({ k: 'empty', root, items: arr });

  // 3. unfinished downloads
  const parts = files.filter(f => PARTIAL.has(ext(f.name)) && !used.has(f.p)).map(f => { used.add(f.p); return item(f, { root: f.root }); });
  for (const [root, arr] of Object.entries(byRoot(parts))) cards.push({ k: 'partial', root, items: arr });

  // 3b. broken Hebrew names (files and folders)
  const heb = [];
  for (const f of files) { if (f.app) continue; const fx = fixHebrew(f.name); if (fx) heb.push({ p: f.p, name: f.name, newName: fx, size: f.size, mtime: f.mtime, isDir: false, root: f.root }); }
  for (const d of dirs) if (d.depth > 0 && !d.app) { const nm = path.basename(d.p), fx = fixHebrew(nm); if (fx) heb.push({ p: d.p, name: nm, newName: fx, size: 0, mtime: 0, isDir: true, root: d.root }); }
  for (const [root, arr] of Object.entries(byRoot(heb))) cards.push({ k: 'hebfix', root, items: arr.slice(0, 300) });

  // 3c. sensitive-looking files that are lying around
  for (const f of files) {
    if (used.has(f.p) || !isSensitive(f) || /private|secure|personal|אישי|פרטי/i.test(f.dir)) continue;
    f.sens = true; used.add(f.p);
    cards.push({ k: 'file', reason: 'sensitive', sug: 'move', dest: 'private', root: f.root, items: [item(f)] });
  }

  // 3d. photo moment candidates (refined with image similarity in the main process)
  const photos = files.filter(f => !used.has(f.p) && f.exif && f.ts).sort((a, b) => a.ts - b.ts);
  let cur = [];
  const flush = () => { if (cur.length >= 2 && cur.length <= 12) cards.push({ k: 'photosCand', root: cur[0].root, items: cur.map(f => item(f, { model: f.exif.model || '', w: f.exif.w || 0, h: f.exif.h || 0, ts: f.ts, root: f.root })) }); cur = []; };
  for (const f of photos) { if (cur.length && (f.ts - cur[cur.length - 1].ts > 60000 || cur.length >= 12)) flush(); cur.push(f); }
  flush();

  // 4. version families (folders, projects, documents, archives, videos)
  const kids = new Map();
  const addKid = (dir, x) => { const a = kids.get(dir); a ? a.push(x) : kids.set(dir, [x]); };
  for (const f of files) if (!used.has(f.p) && !IMG_AUD.has(ext(f.name))) addKid(f.dir, { f, isDir: false, name: f.name });
  for (const d of dirs) if (d.depth > 0 && !d.app) addKid(path.dirname(d.p), { d, isDir: true, name: path.basename(d.p) });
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
      if (k && s && s.has(k.split('|')[0])) { singles.push({ k: 'file', reason: 'extracted', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
    }
    if (INSTALLERS.has(e)) { singles.push({ k: 'file', reason: 'executable', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
    if (/^(screenshot|screen shot|צילום מסך|snip|capture)/i.test(f.name) && /^(png|jpg|jpeg)$/.test(e) && !/screenshots/i.test(f.dir)) { singles.push({ k: 'file', reason: 'screenshot', sug: 'move', dest: 'screenshots', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
    if (f.size >= 300e6 && now - f.mtime > 180 * DAY) { singles.push({ k: 'file', reason: 'bigold', root: f.root, items: [item(f)] }); used.add(f.p); continue; }
  }
  cards.push(...singles);

  // 6. everything else, folder by folder: files sitting directly in each area, and the area's subfolders
  const perArea = {};
  for (const f of files) { if (used.has(f.p)) continue; const a = areaOf(f.p); if (f.dir.toLowerCase() !== a.toLowerCase()) continue; (perArea[a] = perArea[a] || []).push(f); }
  for (const arr of Object.values(perArea)) for (const f of arr.sort((a, b) => b.size - a.size).slice(0, 300)) cards.push({ k: 'file', reason: 'single', root: f.root, items: [item(f)] });
  const folderCards = {};
  for (const d of dirs) {
    if (d.children === 0 || used.has(d.p) || d.app) continue;
    const parent = path.dirname(d.p), a = areaOf(d.p);
    if (parent.toLowerCase() !== a.toLowerCase()) continue;
    if (a === path.parse(a).root || a.toLowerCase() === HOMEL || /^users$/i.test(path.basename(a))) continue;
    (folderCards[a] = folderCards[a] || []).push(d);
  }
  for (const arr of Object.values(folderCards)) for (const d of arr.slice(0, 150)) { const s = deepStats(d.p); delete s.rel; cards.push({ k: 'file', reason: 'folder', root: d.root, items: [{ p: d.p, name: path.basename(d.p), isDir: true, size: s.size, mtime: s.mtime, count: s.count }] }); }

  cards.forEach(c => { c.area = areaOf(c.items[0].p); });
  cards.forEach((c, i) => { c.id = 'c' + i; });
  return cards;
}

(async () => {
  try {
    const roots = workerData.roots;
    stage = 0; post({}, true);
    for (const r of roots) await walk(r);
    stage = 1; post({}, true);
    let ex = 0;
    for (const f of files) {
      if (ex >= 6000) break; const e = ext(f.name);
      if ((e === 'jpg' || e === 'jpeg') && !/^(screenshot|צילום מסך)/i.test(f.name)) { await gate(); const x = await readExif(f.p); ex++; if (x) { f.exif = x; f.ts = x.ts; } post({ cur: f.dir }); }
    }
    const sets = await findDuplicates();
    const cards = buildCards(sets);
    stage = 4;
    const index = files.map(f => ({ p: f.p, name: f.name, size: f.size, mtime: f.mtime, root: f.root, app: f.app || null, s: isSensitive(f) ? 1 : 0 }));
    const aggregates = new Map(dirs.map(d => [d.p, { size: 0, count: 0, mtime: 0 }]));
    for (const f of files) { const a = aggregates.get(f.dir); if (a) { a.size += f.size; a.count++; a.mtime = Math.max(a.mtime, f.mtime); } }
    for (const d of [...dirs].sort((a, b) => b.depth - a.depth)) { const a = aggregates.get(d.p), parent = aggregates.get(path.dirname(d.p)); if (parent && parent !== a) { parent.size += a.size; parent.count += a.count; parent.mtime = Math.max(parent.mtime, a.mtime); } }
    const dirIndex = dirs.map(d => ({ p: d.p, name: path.basename(d.p), root: d.root, depth: d.depth, isDir: true, app: d.app || null, ...aggregates.get(d.p) }));
    parentPort.postMessage({ type: 'done', cards, found, bytes, index, dirIndex, skipped });
  } catch (e) {
    parentPort.postMessage({ type: e.message === 'cancelled' ? 'cancelled' : 'error', message: String(e && e.message || e) });
  }
})();
