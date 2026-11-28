'use strict';
{
const $ = id => document.getElementById(id);
const orb = $('orb'), inner = $('in'), panel = $('panel');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FOLDER = '<svg width="22" height="22" viewBox="0 0 48 40"><path d="M3 8a3 3 0 0 1 3-3h12l4 4h20a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#e2a032"/><path d="M3 14h42v20a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#f6c453"/></svg>';
const T = { en: { files: '{n} files', choose: 'Choose folder…', cancel: 'Cancel', moved: 'Moved to {d}', undo: 'Undo', back: 'Put back', none: 'Couldn’t move: in use or protected' },
  he: { files: '{n} קבצים', choose: 'לבחור תיקייה…', cancel: 'ביטול', moved: 'הועבר אל {d}', undo: 'ביטול', back: 'הוחזר', none: 'לא הצלחתי להעביר: בשימוש או מוגן' } };
let L = T.en, paths = [], timer = 0, expanded = false;
window.drop.lang().then(l => { L = T[l] || T.en; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr'; });
const tf = (k, o) => Object.entries(o || {}).reduce((s, [a, b]) => s.split('{' + a + '}').join(b), L[k]);

async function setExpanded(on) { if (on === expanded) return; expanded = on; await window.drop.expand(on); }
function collapse() { clearTimeout(timer); panel.classList.remove('on'); setExpanded(false); orb.classList.remove('ok'); }

addEventListener('dragover', e => { e.preventDefault(); orb.classList.add('over'); });
addEventListener('dragleave', e => { if (e.relatedTarget === null) orb.classList.remove('over'); });
addEventListener('drop', async e => {
  e.preventDefault(); orb.classList.remove('over');
  paths = [...e.dataTransfer.files].map(f => window.drop.pathOf(f)).filter(Boolean); if (!paths.length) return;
  const sug = await window.drop.suggest(paths); const ic = await window.drop.icon(paths[0]);
  const name = paths.length > 1 ? tf('files', { n: paths.length }) : paths[0].split(/[\\/]/).pop();
  panel.innerHTML = `<div class="hd">${ic ? `<img src="${ic}" alt="">` : ''}<b dir="auto">${esc(name)}</b></div>` +
    sug.map((d, i) => `<button class="d${i ? '' : ' first'}" data-d="${esc(d.p)}">${FOLDER}<span><b dir="auto">${esc(d.name)}</b><small>${esc(d.p)}</small></span></button>`).join('') +
    `<div class="row"><button id="pick">${L.choose}</button><button id="cx">${L.cancel}</button></div>`;
  await setExpanded(true); panel.classList.add('on');
  panel.querySelectorAll('[data-d]').forEach(b => b.onclick = () => go(b.dataset.d));
  $('pick').onclick = async () => { const d = await window.drop.pick(); if (d) go(d); };
  $('cx').onclick = collapse;
  const f = panel.querySelector('.d'); if (f) f.focus();
  clearTimeout(timer); timer = setTimeout(collapse, 20000);
});
async function go(dest) {
  const r = await window.drop.move(paths, dest);
  if (r.staged) { panel.innerHTML = `<div class="msg">Added to Review in PC Cleanup</div>`; window.drop.openMain(); timer = setTimeout(collapse, 3000); return; }
  if (!r.done.length) { panel.innerHTML = `<div class="msg">${L.none}</div>`; timer = setTimeout(collapse, 2500); return; }
  orb.classList.add('ok');
  panel.innerHTML = `<div class="msg"><span>${esc(tf('moved', { d: dest.split(/[\\/]/).pop() }))}</span><button id="u">${L.undo}</button></div>`;
  $('u').onclick = async () => { await window.drop.undo(r.done); panel.innerHTML = `<div class="msg">${L.back}</div>`; clearTimeout(timer); timer = setTimeout(collapse, 1200); };
  clearTimeout(timer); timer = setTimeout(collapse, 6000);
}
addEventListener('keydown', e => { if (e.key === 'Escape') collapse(); });
orb.addEventListener('dblclick', () => window.drop.openMain());
}
