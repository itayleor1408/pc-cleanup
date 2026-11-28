'use strict';
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const run = process.env.PCC_UI_RUN || Date.now().toString(), dir = path.resolve(__dirname, 'ui-data', run), fixtures = path.resolve(__dirname, 'ui-fixtures', run);
fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(fixtures, { recursive: true });
process.env.PCC_USER_DATA = dir;
app.setVersion(require('../package.json').version);
const report = path.join(fixtures, 'report.txt'), renamed = path.join(fixtures, 'report-renamed.txt');
fs.writeFileSync(report, 'Important report fixture');
const index = [];
for (let i = 0; i < 105; i++) { const p = path.join(fixtures, `file${String(i).padStart(3,'0')}.txt`); fs.writeFileSync(p, 'fixture '.repeat(i + 1)); const st = fs.statSync(p); index.push({ p, name: path.basename(p), size: st.size, mtime: st.mtimeMs, root: fixtures }); }
fs.mkdirSync(path.join(fixtures, 'nested'), { recursive: true });
const big = path.join(fixtures, 'nested', 'recent-large.mov'); fs.writeFileSync(big, Buffer.alloc(2e6, 1)); index.push({ p: big, name: path.basename(big), size: 2e6, mtime: Date.now(), root: fixtures });
index.push({ p: report, name: 'report.txt', size: fs.statSync(report).size, mtime: fs.statSync(report).mtimeMs, root: fixtures });
fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ roots: [fixtures], lang: 'en', hist: [{ a: 'keep', p: path.join(fixtures, 'file000.txt'), t: Date.now() }] }));
fs.writeFileSync(path.join(dir, 'scan-index.json'), JSON.stringify({ index, dirs: [{ p: path.join(fixtures, 'nested'), name: 'nested', size: 2e6, count: 1, isDir: true }], cards: [{ k: 'file', reason: 'single', items: [index[index.length-1]] }], summary: { t: Date.now(), roots: [fixtures], found: index.length, bytes: index.reduce((n,f)=>n+f.size,0), skipped: { unreadable: 1, excluded: 2 } } }));
const errors = []; let window;
app.on('browser-window-created', (_e, w) => { if (!window) window=w; w.webContents.on('console-message', event => { if (event.level === 'error' || event.level === 3) errors.push(event.message); }); });
require('../main');
const sleep = ms => new Promise(r => setTimeout(r,ms));
async function wait(fn, label) { for(let i=0;i<100;i++){if(await fn())return;await sleep(100);}throw new Error('Timeout: '+label); }
async function js(code) { return window.webContents.executeJavaScript(code, true); }
async function click(selector) { await js(`document.querySelector(${JSON.stringify(selector)}).click()`); }
async function view(name, marker) { await click(`[data-nav="${name}"]`); await wait(()=>js(`!!document.querySelector(${JSON.stringify(marker)})`),name); }
async function shot(name) { const out=path.resolve(__dirname,'screenshots');fs.mkdirSync(out,{recursive:true});await sleep(150);fs.writeFileSync(path.join(out,name+'.png'),(await window.webContents.capturePage()).toPNG()); }
app.whenReady().then(async()=>{
 try {
  await wait(()=>window&&js('!!document.getElementById("browseBig")'),'initial render');
  assert.equal(await js('window.api.version()'),'0.6.0'); await shot('overview');
  await view('explore','#filters'); assert.equal(await js('S.rows[0].name'),'recent-large.mov'); assert.equal(await js('S.rows.length'),100); await shot('largest-files');
  await click('#nextPage'); await wait(()=>js('S.offset===100 && S.rows.length===7'),'pagination');
  await js(`document.getElementById('search').value='report.txt';document.getElementById('filters').requestSubmit()`);await wait(()=>js('S.rows.length===1 && S.rows[0].name==="report.txt"'),'search');
  await click('[data-detail="0"]');await wait(()=>js('document.getElementById("localEvidence")?.textContent.includes("Personal")'),'local eye'); await shot('file-explanation');
  await click('#detailRename');await js(`document.getElementById('newName').value='report-renamed.txt'`);await click('#renameStage');await wait(()=>js('!!document.getElementById("executeReview")'),'review');
  assert.ok(fs.existsSync(report)); assert.ok(!fs.existsSync(renamed)); await shot('review');
  await click('#executeReview');await wait(()=>js('!!document.getElementById("confirmExecute")'),'confirmation');await click('#confirmExecute');await wait(()=>Promise.resolve(fs.existsSync(renamed)),'rename execution');
  await wait(()=>js('!S.working'),'operation finished');await view('recovery','[data-restore]');await shot('recovery');await click('[data-restore]');await wait(()=>Promise.resolve(fs.existsSync(report)&&!fs.existsSync(renamed)),'restore');
  await view('protected','[data-unprotect]');assert.ok((await js('window.api.getSettings()')).protected.some(x=>x.p.endsWith('file000.txt')));
  await view('settings','#provider');await shot('settings');await js(`document.getElementById('language').value='he';document.getElementById('language').dispatchEvent(new Event('change'))`);await wait(()=>js('document.documentElement.dir==="rtl"'),'Hebrew');
  window.setSize(800,700);await shot('hebrew-settings');await view('overview','#browseBig');await shot('hebrew-overview');
  assert.equal(await js('document.querySelectorAll("[data-nav]").length'),9);
  if(errors.length)throw new Error(errors.join('\n'));
  console.log('UI PASS: real Electron startup, largest-file ordering, pagination, search, local explanation, staged rename, confirmation, execution, recovery, legacy Keep migration, Hebrew RTL and narrow layout.');
  console.log('UI data:',dir); app.exit(0);
 }catch(e){console.error(e);if(window)await shot('failure');app.exit(1);}
});
