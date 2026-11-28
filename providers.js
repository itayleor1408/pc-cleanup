'use strict';
const DEFAULTS = { gemini: 'gemini-3.1-flash-lite', openrouter: 'openrouter/free', ollama: 'qwen3:8b', claude: 'claude-sonnet-5-5' };
function config(s) {
  const provider = s.aiProvider || 'openrouter';
  if (!Object.hasOwn(DEFAULTS, provider)) throw new Error('Choose a supported AI provider');
  const model = s.aiModels?.[provider] || DEFAULTS[provider];
  if (provider === 'openrouter' && model !== 'openrouter/free' && !model.endsWith(':free')) throw new Error('Only OpenRouter free models are allowed');
  if (provider === 'ollama' && /cloud/i.test(model)) throw new Error('Choose a downloaded local model, not a cloud model');
  if (provider === 'claude' && !s.allowPaidAI) throw new Error('Claude is paid. Enable paid AI explicitly in Settings or choose a free provider.');
  return { provider, model };
}
function messages(system, conv) {
  const out = [{ role: 'system', content: system }];
  for (const m of conv) {
    if (typeof m.content === 'string') { out.push(m); continue; }
    const results = m.content.filter(b => b.type === 'tool_result');
    if (results.length) { for (const b of results) out.push({ role: 'tool', tool_call_id: b.tool_use_id, content: b.content }); continue; }
    const text = m.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    const toolCalls = m.content.filter(b => b.type === 'tool_use').map(b => b.rawCall || ({ id: b.id, type: 'function', function: { name: b.name, arguments: JSON.stringify(b.input) } }));
    out.push({ role: m.role, content: text || null, ...(toolCalls.length ? { tool_calls: toolCalls } : {}) });
  }
  return out;
}
async function request({ settings, key, system, conv, tools = [], fetchImpl = fetch, signal = null }) {
  const { provider, model } = config(settings);
  if (provider !== 'ollama' && !key) throw new Error('Add your API key in Settings → AI');
  const url = { gemini: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', openrouter: 'https://openrouter.ai/api/v1/chat/completions', ollama: 'http://127.0.0.1:11434/v1/chat/completions', claude: 'https://api.anthropic.com/v1/messages' }[provider];
  const headers = { 'content-type': 'application/json' };
  let body;
  if (provider === 'claude') { headers['x-api-key'] = key; headers['anthropic-version'] = '2023-06-01'; body = { model, max_tokens: 2048, system, messages: conv, ...(tools.length ? { tools } : {}) }; }
  else {
    if (key) headers.authorization = 'Bearer ' + key;
    body = { model, messages: messages(system, conv), max_tokens: 4096, stream: false,
      ...(tools.length ? { tools: tools.map(t => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.input_schema } })) } : {}) };
    // Never add web plugins or a paid fallback model.
    if (provider === 'openrouter') body.provider = { require_parameters: !!tools.length };
  }
  const r = await fetchImpl(url, { method: 'POST', headers, body: JSON.stringify(body), signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(90000)]) : AbortSignal.timeout(90000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(r.status === 429 ? 'Free quota or rate limit reached. Try later; no paid fallback was used.' : String(j.error?.message || `Provider returned HTTP ${r.status}`).slice(0, 500));
  if (provider === 'claude') return j;
  const m = j.choices?.[0]?.message; if (!m) throw new Error('The model returned no answer. Check the model ID in Settings.');
  const content = []; if (m.content) content.push({ type: 'text', text: m.content });
  for (const [i, t] of (m.tool_calls || []).entries()) { let input; try { input = typeof t.function.arguments === 'string' ? JSON.parse(t.function.arguments) : t.function.arguments; } catch { throw new Error('Invalid tool arguments from model; nothing was changed'); }
    content.push({ type: 'tool_use', id: t.id || 'call_' + i, name: t.function.name, input, rawCall: { ...t, id: t.id || 'call_' + i } }); }
  return { content, stop_reason: content.some(x => x.type === 'tool_use') ? 'tool_use' : 'end_turn', usage: { input_tokens: j.usage?.prompt_tokens || 0, output_tokens: j.usage?.completion_tokens || 0 } };
}
module.exports = { request, config, DEFAULTS, messages };
