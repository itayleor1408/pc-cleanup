// Refines photo-moment candidates: groups shots that really look alike and picks the best one.
'use strict';
const { nativeImage } = require('electron');
const lum = (b, i) => b[i] * 0.114 + b[i + 1] * 0.587 + b[i + 2] * 0.299;

function analyze(p) {
  try {
    const img = nativeImage.createFromPath(p); if (img.isEmpty()) return null;
    const { width, height } = img.getSize();
    const tiny = img.resize({ width: 9, height: 8, quality: 'good' }).toBitmap();
    const bits = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits.push(lum(tiny, (y * 9 + x) * 4) > lum(tiny, (y * 9 + x + 1) * 4) ? 1 : 0);
    const m = img.resize({ width: 200, quality: 'good' }), mb = m.toBitmap(), ms = m.getSize(), row = ms.width * 4;
    let sum = 0, n = 0;
    for (let y = 1; y < ms.height - 1; y++) for (let x = 1; x < ms.width - 1; x++) {
      const i = (y * ms.width + x) * 4, c = lum(mb, i);
      const lap = 4 * c - lum(mb, i - 4) - lum(mb, i + 4) - lum(mb, i - row) - lum(mb, i + row); sum += lap * lap; n++;
    }
    return { bits, w: width, h: height, sharp: n ? sum / n : 0 };
  } catch { return null; }
}
const ham = (a, b) => a.reduce((s, v, i) => s + (v !== b[i] ? 1 : 0), 0);
const tick = () => new Promise(r => setImmediate(r));

async function refinePhotos(cards, onProgress) {
  const out = []; let budget = 400, done = 0;
  const total = cards.reduce((a, c) => a + c.items.length, 0);
  for (const c of cards) {
    const items = [];
    for (const it of c.items) {
      if (budget-- <= 0) break; await tick();
      const a = analyze(it.p); done++; if (onProgress) onProgress(done, total);
      if (a) items.push({ ...it, w: a.w || it.w, h: a.h || it.h, sharp: a.sharp, bits: a.bits });
    }
    const clusters = [];
    for (const it of items) { const cl = clusters.find(k => ham(k[0].bits, it.bits) <= 12); cl ? cl.push(it) : clusters.push([it]); }
    for (const cl of clusters) {
      if (cl.length < 2) continue;
      const maxSharp = Math.max(...cl.map(x => x.sharp)) || 1;
      cl.forEach(x => { x.blurry = x.sharp < maxSharp * 0.35; x.score = (x.sharp / maxSharp) * (1 + Math.log2((x.w * x.h) / 1e6 + 1)); delete x.bits; });
      let win = 0; cl.forEach((x, i) => { if (x.score > cl[win].score) win = i; });
      cl.forEach(x => delete x.score);
      out.push({ k: 'photos', root: c.root, area: c.area, items: cl, win: [win] });
    }
  }
  return out;
}
module.exports = { refinePhotos };
