'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const { request, config, messages } = require('../providers');
test('paid OpenRouter models and implicit Claude access are blocked', () => {
  assert.throws(() => config({ aiProvider: 'openrouter', aiModels: { openrouter: 'paid/model' } }), /free/);
  assert.throws(() => config({ aiProvider: 'claude' }), /paid/);
  assert.throws(() => config({ aiProvider: 'ollama', aiModels: { ollama: 'qwen:cloud' } }), /local/);
});
test('free routing includes tool schema and has no paid fallback or web plugin', async () => {
  let captured;
  const r = await request({ settings: {}, key: 'example', system: 's', conv: [{ role: 'user', content: 'hello' }], tools: [{ name: 'find', description: 'Find', input_schema: { type: 'object' } }], fetchImpl: async (url, opts) => { captured = { url, body: JSON.parse(opts.body) }; return { ok: true, json: async () => ({ choices: [{ message: { tool_calls: [{ id: 't', function: { name: 'find', arguments: '{"x":1}' } }] } }] }) }; } });
  assert.equal(captured.body.model, 'openrouter/free'); assert.equal(captured.body.models, undefined); assert.equal(captured.body.plugins, undefined); assert.equal(r.content[0].input.x, 1);
});
test('local provider uses loopback and sends no key without one configured', async () => {
  let captured; await request({ settings: { aiProvider: 'ollama' }, system: 's', conv: [], fetchImpl: async (url, opts) => { captured = { url, opts }; return { ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }] }) }; } });
  assert.match(captured.url, /^http:\/\/127\.0\.0\.1:11434\//); assert.equal(captured.opts.headers.authorization, undefined);
});
test('rate limit fails without retrying a paid provider', async () => {
  let calls = 0; await assert.rejects(request({ settings: {}, key: 'x', system: '', conv: [], fetchImpl: async () => { calls++; return { ok: false, status: 429, json: async () => ({}) }; } }), /no paid fallback/); assert.equal(calls, 1);
});
test('tool result IDs survive provider conversion', () => {
  const m = messages('s', [{ role: 'assistant', content: [{ type: 'tool_use', id: 't1', name: 'search', input: {} }] }, { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: 'found' }] }]);
  assert.equal(m[1].tool_calls[0].id, 't1'); assert.equal(m[2].tool_call_id, 't1');
});
test('Gemini tool-call signatures are retained for the following request', async () => {
  const raw = { id: 't', type: 'function', function: { name: 'search', arguments: '{}' }, extra_content: { google: { thought_signature: 'signature' } } };
  const r = await request({ settings: { aiProvider: 'gemini' }, key: 'key', system: '', conv: [], tools: [], fetchImpl: async () => ({ ok: true, json: async () => ({ choices: [{ message: { tool_calls: [raw] } }] }) }) });
  assert.deepEqual(messages('s', [{ role: 'assistant', content: r.content }])[1].tool_calls[0], raw);
});
