// Optional AI tutor: the learner may paste their own Claude API key. It is kept only in this
// browser (localStorage, separate from progress) and sent only to api.anthropic.com.
// No SDK: the app has no build step and no dependencies, so this is a plain fetch to the Messages API.
// Request shape checked against platform.claude.com/docs/en/api/overview (headers),
// .../build-with-claude/refusals-and-fallback (fallbacks), and the official TypeScript SDK source
// (the browser header that `dangerouslyAllowBrowser` adds).

const KEY_STORE = 'elab.apikey';
export const API_URL = 'https://api.anthropic.com/v1/messages';
export const MODEL = 'claude-opus-5-5';
export const API_VERSION = '2026-10-21';

let memKey = '';
export function getKey() {
  try { return globalThis.localStorage.getItem(KEY_STORE) || ''; } catch { return memKey; }
}
export function setKey(k) {
  const v = String(k || '').trim();
  memKey = v;
  try { if (v) globalThis.localStorage.setItem(KEY_STORE, v); else globalThis.localStorage.removeItem(KEY_STORE); } catch { /* memory only */ }
  return v;
}
export const clearKey = () => setKey('');
export const hasKey = () => !!getKey();

export function systemPrompt(lang, circuitText) {
  return [
    'You are the tutor inside Electronics Lab, an app where beginners learn electronics on a simulated breadboard with a 9 V battery, resistors, LEDs, buttons, switches, potentiometers, diodes, capacitors, NPN transistors, logic gates, and Arduino Uno and ESP32 boards.',
    lang === 'he'
      ? 'Answer in Hebrew. Use the term "רב-מודד" for a multimeter. Write numbers with their units after them, such as 9 V or 20 mA.'
      : 'Answer in English.',
    'Use plain, short, simple words, as for a beginner. Explain any technical term the first time you use it. Keep answers short: a few sentences, or a short list when steps help.',
    'Write plain text only: no Markdown headings, tables or code fences, unless the learner asks for Arduino code.',
    'Never use em dashes.',
    'If you are not sure of something, say so instead of guessing.',
    'Stay on electronics, this app and learning. If the question is about something else, say briefly that you can only help with electronics.',
    circuitText ? `What the learner has on the board right now, from the simulator:\n${circuitText}` : 'The learner has nothing on the board right now.',
  ].join('\n\n');
}

// A short text picture of the board for the model: parts, values and simulated readings.
export function describeCircuit(circuit, sim, num = n => String(+n.toPrecision(3))) {
  if (!circuit) return '';
  const lines = [];
  for (const c of circuit.comps) {
    const s = sim?.comps?.[c.id] || {};
    const props = Object.entries(c.props || {}).filter(([k, v]) => ['number', 'string', 'boolean'].includes(typeof v) && k !== 'code').map(([k, v]) => `${k}=${v}`).join(' ');
    const read = [];
    if (Number.isFinite(s.v)) read.push(`V=${num(s.v)} V`);
    if (Number.isFinite(s.i)) read.push(`I=${num(s.i)} A`);
    if (s.lit) read.push('lit'); if (c.burned) read.push('burned'); if (s.hot) read.push('overheating');
    if (s.state) read.push(`state=${s.state}`);
    lines.push(`- ${c.id} (${c.type}) pins ${c.pins.join(', ')}${props ? `; ${props}` : ''}${read.length ? `; ${read.join(', ')}` : ''}`);
  }
  if (sim?.short) lines.push('- WARNING: the simulator reports a short circuit.');
  return lines.join('\n');
}

export function buildRequest(key, { lang, circuitText, messages }) {
  return {
    url: API_URL,
    init: {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${key}`,
        'anthropic-version': API_VERSION,
        'anthropic-beta': 'server-side-fallback-2026-07-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: 'low' },
        fallbacks: 'default',
        system: systemPrompt(lang, circuitText),
        messages,
      }),
    },
  };
}

// Sends the conversation. Returns { ok: true, text, content } or { ok: false, error } where error is
// one of: nokey, auth, rate, overloaded, network, refusal, empty, http.
export async function ask({ lang, circuitText, messages, fetchFn = globalThis.fetch }) {
  const key = getKey();
  if (!key) return { ok: false, error: 'nokey' };
  const { url, init } = buildRequest(key, { lang, circuitText, messages });
  let res;
  try { res = await fetchFn(url, init); } catch { return { ok: false, error: 'network' }; }
  if (!res.ok) {
    const error = res.status === 401 || res.status === 403 ? 'auth' : res.status === 429 ? 'rate' : res.status === 529 ? 'overloaded' : 'http';
    return { ok: false, error, status: res.status };
  }
  let data;
  try { data = await res.json(); } catch { return { ok: false, error: 'http', status: res.status }; }
  if (data.stop_reason === 'refusal') return { ok: false, error: 'refusal' };
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  if (!text) return { ok: false, error: 'empty' };
  return { ok: true, text, content: data.content, truncated: data.stop_reason === 'max_tokens' };
}
