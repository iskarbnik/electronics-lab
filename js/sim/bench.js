// The test bench: a multimeter (V, A, Ω), a two channel oscilloscope and the time stepping that a
// signal generator or a capacitor needs. Pure logic, no DOM: the instrument pages and the sandbox share it.
import { simulate, voltageBetween, clone } from './circuit.js';

export const METER_MODES = ['V', 'A', 'R'];
export const AMMETER_R = 0.1;        // the meter in A mode is almost a wire: a 0.1 Ω shunt
export const OHM_TEST_V = 0.2;       // the ohmmeter's own small test voltage, below any LED or diode
export const OHM_MAX = 40e6;         // above this the meter shows OL (the value is too large to show)
export const SCOPE_TDIVS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
export const SCOPE_VDIVS = [0.5, 1, 2, 5];
const MAX_STEPS = 900;               // solver steps per frame at most
const OHM_BAT_R = 0.5;               // the battery model's own resistance (see circuit.js)

const timed = c => c.comps.some(x => x.type === 'siggen' || x.type === 'capacitor');

// Resistance between two holes, measured the way a real meter does: power off (batteries and
// generators taken out), then a small test voltage across the probes. Infinity means open (OL).
export function ohmsBetween(circuit, a, b) {
  if (!a || !b || a === b) return a && a === b ? 0 : Infinity;
  const c = clone(circuit);
  c.comps = c.comps.filter(x => !['battery', 'siggen', 'uno', 'capacitor', 'gate'].includes(x.type));
  c.comps.push({ id: '__OHM', type: 'battery', pins: [a, b], props: { v: OHM_TEST_V }, burned: false });
  const s = simulate(c);
  const i = s.comps.__OHM.i;
  if (!(i > 0)) return Infinity;
  const r = OHM_TEST_V / i - OHM_BAT_R;
  return r > OHM_MAX ? Infinity : Math.max(0, r);
}

// The circuit as the solver sees it: in A mode with both probes in, the meter sits in the circuit.
export function withMeter(circuit, meter) {
  if (meter.mode !== 'A' || !meter.red || !meter.black) return circuit;
  return { comps: [...circuit.comps, { id: '__AM', type: 'resistor', pins: [meter.red, meter.black], props: { r: AMMETER_R }, burned: false }] };
}

export function createBench(getCircuit, init = {}) {
  const st = {
    meter: { mode: 'V', red: null, black: null, ...(init.meter || {}) },
    scope: { a: null, b: null, tdiv: 0.2, vdiv: 2, ...(init.scope || {}) },
  };
  let sim = null, t = 0, avg = null, events = [];
  const data = { t: [], a: [], b: [] };
  const clearTrace = () => { data.t.length = data.a.length = data.b.length = 0; };

  function sample(s) {
    const g = 'BAT-';
    const va = st.scope.a ? voltageBetween(s, st.scope.a, g) : null, vb = st.scope.b ? voltageBetween(s, st.scope.b, g) : null;
    const span = st.scope.tdiv * 10, last = data.t[data.t.length - 1];
    if (last === undefined || t - last >= span / 1200) { data.t.push(t); data.a.push(va); data.b.push(vb); }
    let k = 0;
    while (k < data.t.length && t - data.t[k] > span * 2.5) k++;
    if (k) { data.t.splice(0, k); data.a.splice(0, k); data.b.splice(0, k); }
    const m = st.meter;
    if (m.mode === 'V' && m.red && m.black) {
      const v = voltageBetween(s, m.red, m.black);
      avg = avg === null ? v : avg;
      return v;
    }
    if (m.mode === 'A' && s.comps.__AM) return s.comps.__AM.i;
    return null;
  }

  // Runs the circuit for `wallDt` seconds. Without a generator or capacitor it only solves when
  // something changed. Returns the latest solve.
  function tick(wallDt, dirty) {
    const circuit = getCircuit();
    const c = withMeter(circuit, st.meter);
    events = [];
    if (!timed(circuit)) {
      if (dirty || !sim) { sim = simulate(c); events.push(...sim.events); }
      const v = sample(sim); if (v !== null) avg = v;
      t += wallDt;
      return sim;
    }
    const gens = circuit.comps.filter(x => x.type === 'siggen');
    const fmax = Math.max(0, ...gens.map(g => g.props.f || 1));
    let h = Math.min(1e-3, wallDt, fmax ? 1 / (fmax * 40) : 1, st.scope.tdiv / 40);
    let n = Math.ceil(wallDt / h);
    if (n > MAX_STEPS) { n = MAX_STEPS; h = wallDt / n; }
    const tau = 0.25;   // the meter's display averages over about a quarter second, like a real DC meter
    for (let k = 0; k < n; k++) {
      sim = simulate(c, { dt: h, advance: true });
      events.push(...sim.events);
      t += h;
      const v = sample(sim);
      if (v !== null) avg = avg === null ? v : avg + (v - avg) * Math.min(1, h / tau);
    }
    return sim;
  }

  // Meter reading: { mode, value } with value null when the probes are not both in, Infinity for OL.
  function reading() {
    const m = st.meter;
    if (!m.red || !m.black) return { mode: m.mode, value: null };
    if (m.mode === 'R') return { mode: 'R', value: ohmsBetween(getCircuit(), m.red, m.black) };
    return { mode: m.mode, value: avg };
  }

  // Where the scope picture ends: the latest rising crossing of channel 1 through the middle of its
  // swing that still has a full screen after it (a trigger keeps a repeating wave still).
  function triggerEnd() {
    const span = st.scope.tdiv * 10, n = data.t.length;
    if (!n || !st.scope.a) return null;
    let lo = Infinity, hi = -Infinity;
    for (const v of data.a) if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    if (!(hi - lo > 0.05)) return null;
    const mid = (lo + hi) / 2, now = data.t[n - 1];
    for (let k = n - 1; k > 0; k--) {
      if (data.t[k] + span > now) continue;
      if (data.a[k - 1] < mid && data.a[k] >= mid) return data.t[k] + span / 2;   // the trigger point sits in the middle of the screen
    }
    return null;
  }

  return {
    state: st, data, tick, reading, triggerEnd,
    get sim() { return sim; },
    get events() { return events; },
    get time() { return t; },
    setMode(mode) { st.meter.mode = mode; avg = null; sim = null; },
    setProbe(k, hole) {
      if (k === 'red' || k === 'black') { st.meter[k] = hole; avg = null; sim = null; }
      else { st.scope[k] = hole; clearTrace(); }
    },
    setScope(patch) { Object.assign(st.scope, patch); clearTrace(); },
    clearProbes() { st.meter.red = st.meter.black = st.scope.a = st.scope.b = null; avg = null; sim = null; clearTrace(); },
    probes() { return { red: st.meter.red, black: st.meter.black, a: st.scope.a, b: st.scope.b }; },
    snapshot() { return { meter: { ...st.meter }, scope: { ...st.scope } }; },
  };
}
