import test from 'node:test';
import assert from 'node:assert/strict';
import * as ai from '../js/ai.js';
import { newCircuit, addComp, simulate } from '../js/sim/circuit.js';

const okBody = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '', signature: 'sig' }, { type: 'text', text: 'Use a resistor.' }] };
const fakeFetch = (status, body, seen) => async (url, init) => {
  if (seen) seen.push({ url, init });
  return { ok: status >= 200 && status < 300, status, json: async () => body };
};

test('key is kept, trimmed and removed', () => {
  ai.clearKey();
  assert.equal(ai.hasKey(), false);
  assert.equal(ai.setKey('  sk-test  '), 'sk-test');
  assert.equal(ai.getKey(), 'sk-test');
  ai.clearKey();
  assert.equal(ai.getKey(), '');
});

test('request has the documented headers and body', () => {
  const { url, init } = ai.buildRequest('sk-test', { lang: 'he', circuitText: '- R1 (resistor)', messages: [{ role: 'user', content: 'hi' }] });
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(init.method, 'POST');
  assert.equal(init.headers.authorization, 'Bearer sk-test');
  assert.equal(init.headers['anthropic-version'], '2026-10-21');
  assert.equal(init.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.equal(init.headers['anthropic-beta'], 'server-side-fallback-2026-07-01');
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.fallbacks, 'default');
  assert.deepEqual(body.output_config, { effort: 'low' });
  assert.ok(!('thinking' in body) && !('temperature' in body));
  assert.match(body.system, /Answer in Hebrew/);
  assert.match(body.system, /R1 \(resistor\)/);
  assert.ok(!/[—–]/.test(ai.systemPrompt('en', 'x') + ai.systemPrompt('he', 'x')), 'no em dash in the prompt');
});

test('ask returns the text and the full content, and maps errors', async () => {
  ai.clearKey();
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(200, okBody) })).error, 'nokey');
  ai.setKey('sk-test');
  const seen = [];
  const r = await ai.ask({ lang: 'en', circuitText: '', messages: [{ role: 'user', content: 'q' }], fetchFn: fakeFetch(200, okBody, seen) });
  assert.equal(r.ok, true);
  assert.equal(r.text, 'Use a resistor.');
  assert.equal(r.content.length, 2, 'thinking block kept for the next turn');
  assert.equal(seen.length, 1);
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(401, {}) })).error, 'auth');
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(429, {}) })).error, 'rate');
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(529, {}) })).error, 'overloaded');
  const e500 = await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(500, {}) });
  assert.equal(e500.error, 'http'); assert.equal(e500.status, 500);
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: async () => { throw new TypeError('offline'); } })).error, 'network');
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(200, { stop_reason: 'refusal', content: [] }) })).error, 'refusal');
  assert.equal((await ai.ask({ lang: 'en', messages: [], fetchFn: fakeFetch(200, { stop_reason: 'end_turn', content: [] }) })).error, 'empty');
  ai.clearKey();
});

test('circuit description lists parts, values and readings', () => {
  const c = newCircuit();
  addComp(c, { id: 'WP', type: 'wire', pins: ['BAT+', 'p+1'] });
  addComp(c, { id: 'WN', type: 'wire', pins: ['BAT-', 'p-1'] });
  addComp(c, { id: 'W1', type: 'wire', pins: ['p+5', 'a5'] });
  addComp(c, { id: 'R1', type: 'resistor', pins: ['c5', 'c9'], props: { r: 470 } });
  addComp(c, { id: 'D1', type: 'led', pins: ['d9', 'd10'] });
  addComp(c, { id: 'W2', type: 'wire', pins: ['a10', 'p-10'] });
  const text = ai.describeCircuit(c, simulate(c));
  assert.match(text, /R1 \(resistor\) pins c5, c9; r=470/);
  assert.match(text, /D1 \(led\).*lit/);
  assert.equal(ai.describeCircuit(null, null), '');
});
