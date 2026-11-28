'use strict';
// Classic-UI smoke test: real Electron, real main process, the swipe-card interface from v0.5
// plus the v0.6 engine (durable Keep protection, largest files, explanations, provider settings).
const { app } = require('electron'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const run = process.env.PCC_UI_RUN || Date.now().toString(), dir = path.resolve(__dirname, 'ui-data', run), fixtures = path.resolve(__dirname, 'ui-fixtures', run);
fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(fixtures, { recursive: true });
process.env.PCC_USER_DATA = dir;
app.setVersion(require('../package.json').version);
const keepMe = path.join(fixtures, 'keep-me.txt'), binMe = path.join(fixtures, 'bin-me.txt'), big = path.join(fixtures, 'nested', 'big-video.mov');
fs.writeFileSync(keepMe, 'keep this'); fs.writeFileSync(binMe, 'remove this');
fs.mkdirSync(path.dirname(big), { recursive: true }); fs.writeFileSync(big, Buffer.alloc(3e6, 1));
for (let i = 0; i < 5; i++) fs.writeFileSync(path.join(fixtures, `small${i}.txt`), 'x'.repeat(100 + i));
fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ roots: [fixtures], sel: { [fixtures]: 1 }, lang: 'en', removeTo: 'quarantine', hist: [{ id: 'old1', a: 'bin', t: Date.now() - 1000, label: 'old entry', p: binMe, bytes: 0, xp: 10, done: [] }], xp: 40 }));
const errors = []; let window;
app.on('browser-window-created', (_e, w) => { if (!window) window = w; w.webContents.on('console-message', (event, level, message) => { const l = event.level ?? level, m = event.message ?? message; if (l === 'error' || l === 3) errors.push(m); }); });
require('../main');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function wait(fn, label, n = 150) { for (let i = 0; i < n; i++) { if (await fn()) return; await sleep(100); } throw new Error('Timeout: ' + label); }
const js = code => window.webContents.executeJavaScript(code, true);
async function shot(name) { const out = path.resolve(__dirname, 'screenshots'); fs.mkdirSync(out, { recursive: true }); await sleep(250); fs.writeFileSync(path.join(out, name + '.png'), (await window.webContents.capturePage()).toPNG()); }
app.whenReady().then(async () => {
  try {
    await wait(() => window && js('!!document.querySelector("#rail [data-v]")'), 'classic rail');
    assert.equal(await js('window.api.version()'), require('../package.json').version);
    assert.equal(await js('document.querySelectorAll("#rail [data-v]").length'), 5, 'home, play, largest files, history, settings');
    assert.ok(await js('!!document.getElementById("fab") && !!document.getElementById("fx")'), 'assistant button and effects canvas are back');
    await shot('classic-home');
    // settings save everything the classic UI needs (history, XP, preferences)
    await js(`window.api.setSettings({ fx: 2, sound: false, xp: 55 })`);
    const st = await js('window.api.getSettings()'); assert.equal(st.fx, 2); assert.equal(st.xp, 55); assert.equal(st.hist.length, 1);
    // scan with the real worker
    await js(`window.api.scan(${JSON.stringify([fixtures])})`);
    await wait(async () => !!(await js('window.api.library()')).summary, 'scan finished');
    // durable Keep: protect survives, card filtering hides it
    await js(`window.api.protect(${JSON.stringify(keepMe)}, true)`);
    const lib = await js('window.api.library()');
    assert.ok(!JSON.stringify(lib.cards).includes('keep-me.txt'), 'protected file is not offered as a card');
    // instant Recycle-style action (classic swipe) refuses protected files and moves others with undo
    const refused = await js(`window.api.apply({ action: 'quarantine', paths: [${JSON.stringify(keepMe)}] })`);
    assert.equal(refused.done.length, 0); assert.ok(fs.existsSync(keepMe));
    const done = await js(`window.api.apply({ action: 'quarantine', paths: [${JSON.stringify(binMe)}] })`);
    assert.equal(done.done.length, 1); assert.ok(!fs.existsSync(binMe));
    assert.equal(await js(`window.api.undo(${JSON.stringify(done.done)})`), 1); assert.ok(fs.existsSync(binMe), 'undo brings it back');
    // largest files screen
    await js(`document.querySelector('#rail [data-v="big"]').click()`);
    await wait(() => js('!!document.querySelector("#big .bigi")'), 'largest files list');
    assert.ok((await js('document.querySelector("#big .bigi b").textContent')).includes('big-video.mov'), 'biggest file first');
    await shot('classic-largest-files');
    await js(`document.querySelector('#big [data-bk="mode"] [data-i="1"]').click()`);
    await wait(() => js('!!document.querySelector("#big .bigi")'), 'folders list');
    assert.ok(await js('!!document.querySelector("#big .bigi .fti svg")'), 'folders show a folder icon, not a Windows drive icon');
    assert.ok(await js('[...document.querySelectorAll("#big .bigi")].every(r=>!r.querySelector(".fti img"))'), 'no system icon images on folder rows');
    await shot('classic-largest-folders');
    await js(`document.querySelector('#big [data-bk="mode"] [data-i="0"]').click()`);
    await wait(() => js('!!document.querySelector("#big .bigi")'), 'files list again');
    const prot = await js(`(()=>{const s=[...document.querySelectorAll('#big .bigi .small')].find(x=>x.textContent.includes('Protected'));if(!s)return null;const a=s.querySelector('svg').getBoundingClientRect(),b=s.getBoundingClientRect();return Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)<4&&b.height<24})()`);
    assert.equal(prot, true, 'shield and Protected are on one line');
    await js(`document.getElementById('bigH').click()`);
    await wait(() => js('!!document.querySelector("#bigH.on") && ![...document.querySelectorAll("#big .bigi")].some(r=>r.textContent.includes("keep-me.txt"))'), 'hide protected');
    assert.equal((await js('window.api.getSettings()')).bigHide, true, 'choice is remembered');
    await shot('classic-hide-protected');
    await js(`document.getElementById('bigH').click()`); await wait(() => js('[...document.querySelectorAll("#big .bigi")].some(r=>r.textContent.includes("keep-me.txt"))'), 'show protected again');
    // a file protected only because its folder is protected: clicking its shield explains and unprotects the folder
    await js(`window.api.protect(${JSON.stringify(path.dirname(big))}, true)`); await js(`document.querySelector('#rail [data-v="big"]').click()`);
    await wait(() => js('(document.querySelector("#big .bigi")?.textContent||"").includes("Protected")'), 'video shows protected via folder');
    await js(`document.querySelector('#big [data-bp="0"]').click()`);
    await wait(() => js('document.getElementById("sim").classList.contains("on") && (document.getElementById("simb").textContent||"").includes("nested")'), 'explains the folder rule');
    await shot('classic-protected-by-folder');
    await js(`document.querySelector('#simb [data-y]').click()`);
    await wait(() => js('!(document.querySelector("#big .bigi")?.textContent||"").includes("Protected")'), 'video no longer protected');
    assert.ok(!(await js('window.api.getSettings()')).protected.some(x => x.p === path.dirname(big)), 'folder rule removed');
    // why-is-this-here (local explanation, no AI)
    await js(`document.querySelector('#big [data-bw="0"]').click()`);
    await wait(() => js('!!document.querySelector("#whyB .notice")'), 'local explanation');
    await shot('classic-why');
    await js(`document.getElementById('whyX').click()`);
    // settings: protected list and provider choice
    await js(`document.querySelector('#rail [data-v="settings"]').click()`);
    await wait(() => js('!!document.querySelector("#settings .cats")'), 'settings');
    await js(`document.querySelector('#settings [data-c="2"]').click()`); await wait(() => js('!!document.querySelector("[data-unp]")'), 'protected list');
    await shot('classic-settings-safety');
    await js(`document.querySelector('#settings [data-c="4"]').click()`); await wait(() => js('!!document.querySelector(".seg[data-k=aiProv]")'), 'AI providers');
    await js(`document.querySelector('.seg[data-k=aiProv] [data-i="2"]').click()`); await wait(async () => (await js('window.api.getSettings()')).aiProvider === 'ollama', 'choose Ollama');
    await shot('classic-settings-ai');
    // assistant end-to-end with a fake slow local model (stands in for Ollama): live step, file count, timer, Stop
    const http = require('http'); let calls = 0;
    const srv = http.createServer((req, res) => { let b = ''; req.on('data', c => b += c); req.on('end', () => { calls++;
      const msg = calls === 1 ? { role: 'assistant', content: null, tool_calls: [{ id: 'c1', type: 'function', function: { name: 'summarize', arguments: '{}' } }] } : { role: 'assistant', content: 'Your biggest item is big-video.mov.' };
      setTimeout(() => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ choices: [{ message: msg }] })); }, 2500); }); });
    await new Promise(r => srv.listen(11434, '127.0.0.1', r));
    await js(`document.getElementById('fab').click()`); await sleep(300);
    await js(`document.querySelector('#aip [data-chip]').click()`);
    await wait(() => js('!!document.getElementById("aiStop") && /\\d:\\d\\d/.test(document.getElementById("aiStatT")?.textContent||"")'), 'timer and Stop while waiting');
    assert.ok(/Working · 0:0\d/.test(await js('document.getElementById("aiStatT").textContent')), 'timer counts from 0:00');
    await shot('classic-ai-working');
    await wait(() => js('(document.getElementById("aip").textContent||"").includes("biggest item")'), 'answer after summarizing', 200);
    assert.ok(await js('!document.getElementById("aiStop")'), 'Stop disappears when done');
    await shot('classic-ai-answer');
    // Stop during a slow answer
    calls = 0; await js(`document.querySelector('#aip [data-chip]')?.click() || (document.getElementById('aiIn').value='again', document.getElementById('cin').requestSubmit())`);
    await wait(() => js('!!document.getElementById("aiStop")'), 'busy again');
    await js(`document.getElementById('aiStop').click()`); await wait(() => js('!document.getElementById("aiStop")'), 'stopped');
    await sleep(3000); assert.ok(await js('!document.getElementById("aiStop")'), 'a stopped run does not come back');
    srv.close(); await js(`document.getElementById('fab').click()`); await sleep(200);
    // drop zone holder: hold files and folders without moving them, list (6 visible, scroll), select, rename, remove
    const { BrowserWindow } = require('electron');
    await js(`window.api.setDropzone(true)`); let dz;
    await wait(() => { dz = BrowserWindow.getAllWindows().find(w => w.webContents.getURL().endsWith('drop.html')); return !!dz && !dz.webContents.isLoading(); }, 'drop zone window');
    const dj = c => dz.webContents.executeJavaScript(c, true);
    await wait(() => dj('!!window.drop && !!document.getElementById("orb")'), 'drop zone ready');
    const held = [keepMe, binMe, path.dirname(big), ...Array.from({ length: 5 }, (_, i) => path.join(fixtures, `small${i}.txt`))];
    await dj(`window.drop.add(${JSON.stringify(held)})`);
    assert.ok(fs.existsSync(keepMe) && fs.existsSync(path.dirname(big)), 'holding never moves anything');
    await dj(`document.getElementById('in').click()`); await wait(() => dj('document.querySelectorAll("#panel .it").length === 8'), 'holder lists 8 items');
    assert.equal(await dj('document.getElementById("badge").textContent'), '8');
    const box = await dj(`(()=>{const l=document.getElementById('list');return [l.clientHeight,l.scrollHeight]})()`); assert.ok(box[0] < box[1] && box[0] <= 310, 'about 6 rows visible, the rest scrolls');
    assert.ok(await dj('!!document.querySelector("#panel .it .ic svg path[fill]")'), 'folder shows a folder icon');
    await dj(`document.getElementById('hAll').click()`); assert.equal(await dj('document.querySelectorAll("#panel .it.on").length'), 8, 'select all');
    await dj(`document.getElementById('hAll').click()`);
    const before = await dz.webContents.capturePage(); fs.writeFileSync(path.resolve(__dirname, 'screenshots', 'dropzone-holder.png'), before.toPNG());
    const r = await dj(`window.drop.rename(${JSON.stringify(binMe)}, 'renamed-in-holder.txt')`); assert.ok(r.ok && fs.existsSync(path.join(fixtures, 'renamed-in-holder.txt')), 'rename from holder');
    await dj(`window.drop.rename(${JSON.stringify(path.join(fixtures, 'renamed-in-holder.txt'))}, 'bin-me.txt')`);
    assert.equal((await dj(`window.drop.rename(${JSON.stringify(keepMe)}, 'x.txt')`)).ok, false, 'protected items cannot be renamed');
    const left = await dj(`window.drop.remove([${JSON.stringify(keepMe)}])`); assert.equal(left.length, 7); assert.ok(fs.existsSync(keepMe), 'remove from holder keeps the file');
    await js(`window.api.setDropzone(false)`);
    // Hebrew right-to-left
    await js(`document.querySelector('#settings [data-c="0"]').click()`); await sleep(200);
    await js(`document.querySelector('.seg[data-k=lang] [data-i="1"]').click()`); await wait(() => js('document.documentElement.dir==="rtl"'), 'Hebrew');
    await shot('classic-hebrew');
    if (errors.length) throw new Error(errors.join('\n'));
    console.log('UI PASS: classic interface, settings persistence, scan, durable Keep, protected refusal, recycle + undo, largest files, explanation, protected list, AI provider, Hebrew.');
    app.exit(0);
  } catch (e) { console.error(e); if (window) await shot('failure'); app.exit(1); }
});
