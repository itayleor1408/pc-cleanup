'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), assert = require('assert/strict');
const sleep = ms => new Promise(r => setTimeout(r,ms));
const run = String(Date.now()), dir = path.resolve(__dirname,'ui-data','packaged-'+run), root = path.resolve(__dirname,'ui-fixtures','packaged-'+run);
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(root,{recursive:true});
const p = path.join(root,'test-report.txt');fs.writeFileSync(p,'Packaged app regression fixture');
fs.mkdirSync(path.join(root,'UE_5.5','Engine'),{recursive:true});fs.writeFileSync(path.join(root,'UE_5.5','Engine','core.dll'),'fake engine component');
fs.writeFileSync(path.join(root,'keep.txt'),'protected');fs.writeFileSync(path.join(dir,'settings.json'),JSON.stringify({lang:'en',roots:[root],protected:[{p:path.join(root,'keep.txt'),t:Date.now()}]}));
let processHandle, ws, requestId=0;const pending=new Map();
async function cdp(method,params={}){return new Promise((resolve,reject)=>{const id=++requestId;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
async function wait(fn,label){for(let i=0;i<300;i++){if(await fn())return;await sleep(100);}throw new Error('Timeout: '+label);}
(async()=>{try{
 const exe=path.resolve(__dirname,'../dist/win-unpacked/PC Cleanup.exe');
 const env={...process.env,PCC_USER_DATA:dir,LOCALAPPDATA:path.join(root,'cacheLocal'),APPDATA:path.join(root,'cacheRoaming')}; delete env.ELECTRON_RUN_AS_NODE;
 processHandle=spawn(exe,['--remote-debugging-port=19387'],{windowsHide:true,env,stdio:['ignore','pipe','pipe']});
 processHandle.stderr.on('data',b=>fs.appendFileSync(path.join(dir,'stderr.log'),b));
 let target;await wait(async()=>{try{const list=await(await fetch('http://127.0.0.1:19387/json/list')).json();target=list.find(t=>t.type==='page');return !!target;}catch{return false;}},'packaged debugger');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});ws.onmessage=event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(new Error(msg.error.message)):p.resolve(msg.result);}};
 await wait(()=>evaluate('!!document.querySelector("#rail [data-v]")'),'packaged preload');assert.equal(await evaluate('window.api.version()'),require('../package.json').version);
 await evaluate(`window.api.scan(${JSON.stringify([root])})`);await wait(async()=>!!(await evaluate('window.api.library()')).summary,'packaged scanner worker');
 const list=await evaluate('window.api.query({})');assert.equal(list.total,3);assert.ok(list.items.find(f=>f.name==='keep.txt').protection);assert.ok(list.items.find(f=>f.name==='core.dll').protection);
 const rejected=await evaluate(`window.api.stage([{action:'quarantine',path:${JSON.stringify(path.join(root,'UE_5.5'))}}])`);assert.equal(rejected.added.length,0);
 const staged=await evaluate(`window.api.stage([{action:'rename',path:${JSON.stringify(p)},new_name:'renamed-report.txt'}])`);assert.equal(staged.added.length,1);assert.ok(fs.existsSync(p));
 const done=await evaluate(`window.api.execute(${JSON.stringify(staged.added.map(q=>q.id))})`);assert.equal(done.done.length,1);assert.ok(fs.existsSync(path.join(root,'renamed-report.txt')));
 const restored=await evaluate(`window.api.recover(${JSON.stringify(done.done.map(q=>q.id))})`);assert.equal(restored.done.length,1);assert.ok(fs.existsSync(p));
 const out=await cdp('Page.captureScreenshot',{format:'png'});fs.mkdirSync(path.resolve(__dirname,'screenshots'),{recursive:true});fs.writeFileSync(path.resolve(__dirname,'screenshots','packaged-app.png'),Buffer.from(out.data,'base64'));
 console.log('PACKAGED PASS: v0.6.0 preload, unpacked scanner worker, Keep and Unreal protections, staged rename, execution, restore, and screenshot.');
 }catch(e){console.error(e);process.exitCode=1;}finally{if(ws)ws.close();if(processHandle)processHandle.kill();}})();
