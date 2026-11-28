'use strict';
// Drop zone = a file holder. Drop files and folders on the circle (one at a time or many); they wait here
// without being moved. Click the circle to open the holder: select (click, Ctrl+click, Shift+click, or All),
// drag them out to any folder or app, or right-click for Open, Show in folder, Rename, Move to…, Delete, Remove.
{
const $ = id => document.getElementById(id);
const orb = $('orb'), inner = $('in'), panel = $('panel'), badge = $('badge');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FOLDER = '<svg width="22" height="22" viewBox="0 0 48 40"><path d="M3 8a3 3 0 0 1 3-3h12l4 4h20a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#e2a032"/><path d="M3 14h42v20a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#f6c453"/></svg>';
const FILE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>';
const T = {
  en: { title: 'Holder', empty: 'Drop files or folders on the circle. They wait here until you drag them somewhere.', all: 'All', none: 'None', clear: 'Clear', removeSel: 'Remove', clearHint: 'Takes items off the holder. Your files stay where they are.', close: 'Close', added: 'Added {n}', added1: 'Added 1', sel: '{n} selected', dragHint: 'Drag selected items out', moved: 'Moved to {d}', undo: 'Undo', back: 'Put back', cant: 'Couldn’t: in use or protected', renameBad: 'That name can’t be used', exists: 'A file with that name already exists', deleted: 'Moved to the Recycle Bin', items: '{n} items', items1: '1 item' },
  he: { title: 'מחזיק', empty: 'גררו קבצים או תיקיות לעיגול. הם יחכו כאן עד שתגררו אותם למקום אחר.', all: 'הכל', none: 'כלום', clear: 'ניקוי', removeSel: 'הסרה', clearHint: 'מוריד פריטים מהמחזיק. הקבצים נשארים במקומם.', close: 'סגירה', added: 'נוספו {n}', added1: 'נוסף 1', sel: '{n} נבחרו', dragHint: 'גררו את הנבחרים החוצה', moved: 'הועבר אל {d}', undo: 'ביטול', back: 'הוחזר', cant: 'לא הצלחתי: בשימוש או מוגן', renameBad: 'אי אפשר להשתמש בשם הזה', exists: 'כבר קיים קובץ בשם הזה', deleted: 'הועבר לסל המיחזור', items: '{n} פריטים', items1: 'פריט 1' }
};
let L = T.en, items = [], sel = new Set(), anchor = -1, expanded = false, open = false, dragging = false, toastT = 0;
window.drop.lang().then(l => { L = T[l] || T.en; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr'; refresh(); });
const tf = (k, o = {}) => { const key = o.n === 1 && L[k + '1'] ? k + '1' : k; return Object.entries(o).reduce((s, [a, b]) => s.split('{' + a + '}').join(b), L[key]); };
const fmt = b => { if (b == null) return ''; const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0, n = b; while (n >= 1000 && i < 4) { n /= 1000; i++; } return (i ? n.toFixed(n < 10 ? 1 : 0) : n) + ' ' + u[i]; };
const dirOf = p => { const i = Math.max(p.lastIndexOf('\\'), p.lastIndexOf('/')); return i > 0 ? p.slice(0, i) : p; };

async function setExpanded(on) { if (on === expanded) return; expanded = on; await window.drop.expand(on); }
async function refresh() { items = await window.drop.list(); sel = new Set([...sel].filter(p => items.some(x => x.p === p))); badge.textContent = items.length || ''; badge.style.display = items.length ? 'grid' : 'none'; if (open) render(); }
async function show() { open = true; await setExpanded(true); await refresh(); render(); panel.classList.add('on'); }
function hide() { open = false; panel.classList.remove('on'); setExpanded(false); }
function toast(t) { const el = $('htoast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3500); }

function render() {
  const n = sel.size;
  panel.innerHTML = `<div class="hh"><b>${L.title}</b><span class="cnt">${items.length ? tf('items', { n: items.length }) : ''}</span>
    <span class="sp"></span>${items.length ? `<button class="hb" id="hAll">${n === items.length ? L.none : L.all}</button><button class="hb" id="hClr" title="${L.clearHint}">${n ? L.removeSel : L.clear}</button>` : ''}<button class="hb x" id="hX" aria-label="${L.close}">✕</button></div>
    ${items.length ? `<div class="list" id="list">${items.map((f, i) => `<div class="it${sel.has(f.p) ? ' on' : ''}" draggable="true" data-i="${i}" title="${esc(f.p)}">
      <span class="ck">${sel.has(f.p) ? '✓' : ''}</span><span class="ic" data-ic="${f.isDir ? '' : esc(f.p)}">${f.isDir ? FOLDER : FILE}</span>
      <span class="nm"><b dir="auto">${esc(f.name)}</b><small>${esc(dirOf(f.p))}</small></span><span class="sz">${f.isDir ? '' : fmt(f.size)}</span></div>`).join('')}</div>
      <div class="ft">${n ? tf('sel', { n }) + ' · ' + L.dragHint : L.dragHint}</div>` : `<div class="empty">${L.empty}</div>`}
    <div class="htoast" id="htoast"></div>`;
  panel.querySelectorAll('.ic[data-ic]').forEach(async el => { const p = el.dataset.ic; if (!p) return; const u = await window.drop.icon(p); if (u && u !== 'folder' && el.isConnected) el.innerHTML = `<img src="${u}" alt="">`; });
  $('hX').onclick = hide;
  if ($('hAll')) $('hAll').onclick = () => { sel = n === items.length ? new Set() : new Set(items.map(x => x.p)); render(); };
  if ($('hClr')) $('hClr').onclick = async () => { const rm = sel.size ? [...sel] : items.map(x => x.p); items = await window.drop.remove(rm); sel.clear(); refresh(); };
  panel.querySelectorAll('.it').forEach(row => {
    const i = +row.dataset.i, f = items[i];
    row.onclick = e => {
      if (e.shiftKey && anchor >= 0) { const [a, b] = [Math.min(anchor, i), Math.max(anchor, i)]; if (!e.ctrlKey) sel.clear(); for (let k = a; k <= b; k++) sel.add(items[k].p); }
      else if (e.ctrlKey || e.metaKey || e.target.closest('.ck')) { sel.has(f.p) ? sel.delete(f.p) : sel.add(f.p); anchor = i; }
      else { sel = sel.size === 1 && sel.has(f.p) ? new Set() : new Set([f.p]); anchor = i; }
      render();
    };
    row.ondblclick = () => f.isDir ? window.drop.show(f.p) : window.drop.open(f.p);
    row.ondragstart = e => { e.preventDefault(); dragging = true; const paths = sel.has(f.p) ? [...sel] : [f.p]; window.drop.startDrag(paths); setTimeout(() => { dragging = false; refresh(); }, 1500); };
    row.oncontextmenu = async e => {
      e.preventDefault(); if (!sel.has(f.p)) { sel = new Set([f.p]); anchor = i; render(); }
      const paths = [...sel], act = await window.drop.menu(paths, paths.length === 1);
      if (act === 'open') window.drop.open(paths[0]);
      else if (act === 'show') window.drop.show(paths[0]);
      else if (act === 'rename') rename(paths[0]);
      else if (act === 'move') { const d = await window.drop.pick(); if (d) { const r = await window.drop.move(paths, d); toast(r.done && r.done.length ? tf('moved', { d: d.split(/[\\/]/).pop() }) : L.cant); refresh(); } }
      else if (act === 'del') { const r = await window.drop.trash(paths); sel.clear(); toast(r.done.length ? L.deleted : L.cant); refresh(); }
      else if (act === 'rm') { items = await window.drop.remove(paths); sel.clear(); refresh(); }
    };
  });
}
function rename(p) {
  const row = [...panel.querySelectorAll('.it')].find(r => items[+r.dataset.i]?.p === p); if (!row) return;
  const nm = row.querySelector('.nm b'), old = nm.textContent;
  nm.innerHTML = `<input class="rn" value="${esc(old)}" spellcheck="false" dir="auto">`; row.draggable = false;
  const inp = nm.querySelector('input'); inp.focus(); const dot = old.lastIndexOf('.'); inp.setSelectionRange(0, dot > 0 && !items.find(x => x.p === p)?.isDir ? dot : old.length);
  inp.onclick = e => e.stopPropagation();
  let done = false;
  const finish = async ok => { if (done) return; done = true; const v = inp.value.trim(); if (ok && v && v !== old) { const r = await window.drop.rename(p, v); if (!r.ok) toast(r.reason === 'exists' ? L.exists : r.reason === 'name' ? L.renameBad : L.cant); else { sel.delete(p); sel.add(r.to); } } refresh(); };
  inp.onkeydown = e => { if (e.key === 'Enter') finish(true); else if (e.key === 'Escape') { e.stopPropagation(); finish(false); } };
  inp.onblur = () => finish(true);
}

addEventListener('dragover', e => { e.preventDefault(); if (!dragging) orb.classList.add('over'); });
addEventListener('dragleave', e => { if (e.relatedTarget === null) orb.classList.remove('over'); });
addEventListener('drop', async e => {
  e.preventDefault(); orb.classList.remove('over'); if (dragging) return;
  const paths = [...e.dataTransfer.files].map(f => window.drop.pathOf(f)).filter(Boolean); if (!paths.length) return;
  const before = items.length; items = await window.drop.add(paths);
  orb.classList.add('ok'); setTimeout(() => orb.classList.remove('ok'), 700);
  if (!open) await show(); else await refresh();
  toast(tf('added', { n: Math.max(0, items.length - before) }));
});
inner.addEventListener('click', () => open ? hide() : show());
orb.addEventListener('dblclick', () => window.drop.openMain());
addEventListener('keydown', e => {
  if (e.key === 'Escape') hide();
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && open) { e.preventDefault(); sel = new Set(items.map(x => x.p)); render(); }
  else if (e.key === 'Delete' && open && sel.size) window.drop.trash([...sel]).then(r => { sel.clear(); toast(r.done.length ? L.deleted : L.cant); refresh(); });
  else if (e.key === 'F2' && open && sel.size === 1) rename([...sel][0]);
});
refresh();
}
