import test from 'node:test';
import assert from 'node:assert/strict';
import { newCircuit, addComp, simulate, sigValue, SIG_R } from '../js/sim/circuit.js';
import { createBench, ohmsBetween, withMeter } from '../js/sim/bench.js';
import { parseHole } from '../js/sim/board.js';
import { INSTRUMENTS } from '../js/instruments.js';
import { STRINGS } from '../js/i18n.js';
import { meterText } from '../js/ui/benchPanel.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} is not near ${b}`);
const inst = id => INSTRUMENTS.find(x => x.id === id);

test('signal generator waves', () => {
  const p = { wave: 'square', f: 1, vpp: 5, offset: 2.5 };
  near(sigValue(p, 0.1), 5, 1e-9); near(sigValue(p, 0.6), 0, 1e-9);
  near(sigValue({ ...p, wave: 'sine' }, 0.25), 5, 1e-9); near(sigValue({ ...p, wave: 'sine' }, 0.75), 0, 1e-9);
  near(sigValue({ ...p, wave: 'triangle' }, 0), 0, 1e-9); near(sigValue({ ...p, wave: 'triangle' }, 0.5), 5, 1e-9);
  near(sigValue({ ...p, offset: 0, f: 10 }, 0.07), -2.5, 1e-9);
});

test('the generator has 50 ohms inside and its time moves only when time advances', () => {
  const c = newCircuit(9);
  addComp(c, { id: 'G', type: 'siggen', pins: ['a3', 'a8'], props: { wave: 'square', f: 1, vpp: 5, offset: 2.5 } });
  addComp(c, { id: 'R', type: 'resistor', pins: ['b3', 'b8'], props: { r: 50 } });
  let s = simulate(c);
  near(s.comps.R.v, 5 * 50 / (50 + SIG_R), 1e-3, 'half the voltage on a 50 ohm load');
  assert.equal(c.comps[1].props.t, 0);
  for (let k = 0; k < 600; k++) s = simulate(c, { dt: 1e-3, advance: true });
  near(c.comps[1].props.t, 0.6, 1e-9);
  near(s.comps.R.v, 0, 1e-6, 'second half of the square wave is 0 V');
});

test('ohmmeter: resistors in series, open circuit is OL, the battery is taken out', () => {
  const c = inst('meter').circuit();
  near(ohmsBetween(c, 'a3', 'a7'), 1000, 2, 'R1 alone (the other path is open while the battery is out)');
  near(ohmsBetween(c, 'a3', 'a11'), 3000, 3);
  assert.equal(ohmsBetween(c, 'a19', 'a21'), Infinity, 'gap reads OL');
  assert.equal(meterText({ mode: 'R', value: Infinity }), 'OL');
});

test('multimeter page: voltmeter on the divider, ammeter across the gap lights the LED', () => {
  const p = inst('meter');
  let c = p.circuit();
  const b = createBench(() => c, JSON.parse(JSON.stringify(p.bench)));
  b.tick(0.05, true);
  near(b.reading().value, 6, 0.05, 'middle of a 1k/2k divider on 9 V');
  assert.equal(b.sim.comps.D1.lit, false);
  b.setMode('A'); b.setProbe('red', 'e19'); b.setProbe('black', 'e21');
  assert.equal(withMeter(c, b.state.meter).comps.at(-1).id, '__AM');
  b.tick(0.05, true);
  const i = b.reading().value;
  assert.ok(i > 0.013 && i < 0.016, 'about (9 - 2) / 470 A: ' + i);
  assert.equal(b.sim.comps.D1.lit, true);
  // across the battery the ammeter is a short
  b.setProbe('red', 'p+5'); b.setProbe('black', 'p-5'); b.tick(0.05, true);
  assert.ok(b.reading().value > 1 && b.sim.short);
});

test('scope page: the capacitor follows the square wave slowly, the trigger holds the picture', () => {
  const p = inst('scope');
  const c = p.circuit();
  const b = createBench(() => c, JSON.parse(JSON.stringify(p.bench)));
  for (let k = 0; k < 200; k++) b.tick(0.05, k === 0);   // 10 seconds, so the buffer holds only the steady swing
  const d = b.data;
  assert.ok(d.t.length > 100);
  const a = d.a.filter(v => v !== null), cap = d.b.filter(v => v !== null);
  near(Math.max(...a), 5 * 1e3 / (1e3 + 50), 0.3, 'CH1 high');
  near(Math.min(...a), 0, 0.25, 'CH1 low (the 50 Ω inside lifts it a little while the capacitor empties)');
  const hi = Math.max(...cap), lo = Math.min(...cap);
  assert.ok(hi < 4.6 && hi > 3 && lo > 0.3 && lo < 2, `the capacitor swings less than the generator: ${lo}..${hi}`);
  assert.ok(b.triggerEnd() !== null, 'trigger found a rising edge');
});

test('generator page: the LED blinks with the square wave', () => {
  const p = inst('gen');
  const c = p.circuit();
  const b = createBench(() => c, {});
  const lit = [];
  for (let k = 0; k < 40; k++) { b.tick(0.05, k === 0); lit.push(b.sim.comps.D1.lit); }
  assert.ok(lit.includes(true) && lit.includes(false));
});

test('instrument pages are complete in both languages and their holes exist', () => {
  for (const p of INSTRUMENTS) {
    for (const o of [p.title, p.summary, p.text, ...p.tips]) { assert.ok(o.he && o.en, p.id); assert.ok(!/—/.test(o.he + o.en), 'no em dash'); }
    for (const comp of p.circuit().comps) for (const h of comp.pins) if (!h.startsWith('BAT')) assert.ok(parseHole(h) || /^[pq][+-]\d+$/.test(h), h);
    const pr = { ...p.bench.meter, ...p.bench.scope };
    for (const k of ['red', 'black', 'a', 'b']) if (pr[k]) assert.ok(parseHole(pr[k]) || /^[pq][+-]\d+$/.test(pr[k]), pr[k]);
  }
  for (const [k, v] of Object.entries(STRINGS)) if (k.startsWith('bn.')) assert.ok(v[0] && v[1], k);
});
