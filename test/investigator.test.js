'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { createInvestigator } = require('../investigator');
test('eye explanation omits full path and contents, caches answers, and invalidates a new protection rule', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, 'pcc-test-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const p = path.join(dir, 'clip.txt'); fs.writeFileSync(p, 'PRIVATE FILE CONTENTS'); let protectedReason = null, calls = 0, outgoing;
  const inspect = createInvestigator({ policy: { owner: () => null, reason: () => protectedReason }, settings: () => ({ aiConsent: true }), getKey: () => 'key', cacheFile: '', readJSON: () => ({}), writeJSON() {}, known: x => x === p,
    requestAI: async input => { calls++; outgoing = input; return { content: [{ type: 'text', text: 'Review before removal' }] }; } });
  await inspect(p, { ai: true }); const serialized = JSON.stringify(outgoing); assert.ok(!serialized.includes('PRIVATE FILE CONTENTS')); assert.ok(!serialized.includes(dir.replace(/\\/g, '\\\\')));
  assert.equal((await inspect(p, { ai: true })).cached, true); assert.equal(calls, 1); protectedReason = 'Keep rule'; await inspect(p, { ai: true }); assert.equal(calls, 2);
});
test('cloud investigation requires consent and keeps private-looking files local', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, 'pcc-test-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); const p = path.join(dir, 'passwords.txt'); fs.writeFileSync(p, 'private'); let consent = false;
  const inspect = createInvestigator({ policy: { owner: () => null, reason: () => null }, settings: () => ({ aiConsent: consent }), getKey: () => '', cacheFile: '', readJSON: () => ({}), writeJSON() {}, known: () => true, requestAI: async () => { throw new Error('Must not call cloud'); } });
  await assert.rejects(inspect(p, { ai: true }), /sharing/); consent = true; await assert.rejects(inspect(p, { ai: true }), /stay local/); assert.equal((await inspect(p)).mode, 'local');
});
