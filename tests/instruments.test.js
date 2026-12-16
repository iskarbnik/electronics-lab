import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTRUMENTS } from '../js/ui/sandbox.js';
import { simulate, voltageBetween, getComp } from '../js/sim/circuit.js';

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test('multimeter page: the probes start on the divider and read about 3 V', () => {
  const m = INSTRUMENTS.meter, c = m.start();
  near(voltageBetween(simulate(c), m.probes.red, m.probes.black), 3, 0.05);
});

test('oscilloscope page: holding the button charges the capacitor, letting go empties it', () => {
  const s = INSTRUMENTS.scope, c = s.start();
  const v = () => voltageBetween(simulate(c), s.probes.red, s.probes.black);
  const run = sec => { for (let k = 0; k < sec / 0.01; k++) simulate(c, { dt: 0.01, advance: true }); };
  near(v(), 0, 0.01);
  getComp(c, 'S1').props.pressed = true;
  run(1);
  const charged = v();
  assert.ok(charged > 3, `charged to ${charged} V after 1 s`);
  getComp(c, 'S1').props.pressed = false;
  run(2);
  assert.ok(v() < charged / 2, `fell to ${v()} V after letting go`);
});
