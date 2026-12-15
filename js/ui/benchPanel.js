// The instrument panel: multimeter, probes, oscilloscope and signal generator controls.
// Shared by the instrument pages (#/bench/...) and the sandbox. It drives a bench from sim/bench.js.
import { t, ltr, bidi } from '../i18n.js';
import { fmt } from '../sim/format.js';
import { SCOPE_TDIVS, SCOPE_VDIVS, METER_MODES } from '../sim/bench.js';
import { createScope } from './scope.js';

export const GEN_WAVES = ['square', 'sine', 'triangle'];
export const GEN_FREQS = [0.5, 1, 2, 10, 100, 1000];
export const GEN_VPP = [1, 2, 5, 9];
export const GEN_OFFSETS = [0, 2.5, 4.5];
const PROBES = ['red', 'black', 'a', 'b'];
const NEXT = { red: 'black', black: null, a: null, b: null };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmtT = s => (s >= 1 ? fmt(s, 's') : s >= 1e-3 ? `${parseFloat((s * 1e3).toPrecision(3))} ms` : fmt(s, 's'));

export function meterText(r) {
  if (r.value === null || r.value === undefined) return '- - -';
  if (r.mode === 'R') return r.value === Infinity ? 'OL' : fmt(r.value, 'Ω');
  const v = Math.abs(r.value) < (r.mode === 'A' ? 5e-7 : 5e-4) ? 0 : r.value;
  return fmt(v, r.mode === 'A' ? 'A' : 'V');
}

// opts: getCircuit(), changed() after a generator edit, order: ['meter','scope','gen'], startArmed
export function createBenchPanel(host, bench, opts = {}) {
  const el = document.createElement('div');
  el.className = 'bench';
  const order = opts.order || ['meter', 'scope', 'gen'];
  const sec = {
    meter: `<section class="bpanel meterp"><h3 class="bh"></h3><div class="chips modes"></div><div class="mread" dir="ltr" aria-live="polite"></div><p class="bnote mnote"></p><p class="bwarn mwarn" hidden></p></section>`,
    scope: `<section class="bpanel scopep"><h3 class="bh"></h3><div class="scopehost"></div><div class="scoperead" dir="ltr"><span class="c0"></span><span class="c1"></span></div>
      <div class="bctl"><span class="bl tdl"></span><div class="chips tdivs"></div></div><div class="bctl"><span class="bl vdl"></span><div class="chips vdivs"></div></div><div class="bctl"><span class="bl zl"></span><div class="chips zpos"></div></div><p class="bnote snote"></p></section>`,
    gen: `<section class="bpanel genp"><h3 class="bh"></h3><div class="bctl"><span class="bl wl"></span><div class="chips waves"></div></div><div class="bctl"><span class="bl fl"></span><div class="chips freqs"></div></div>
      <div class="bctl"><span class="bl al"></span><div class="chips vpps"></div></div><div class="bctl"><span class="bl ol"></span><div class="chips offs"></div></div><p class="bnote gnote"></p></section>`,
  };
  el.innerHTML = `<section class="bpanel probep"><h3 class="bh ph"></h3><div class="chips pbtns"></div><p class="bnote pnote" role="status"></p></section>` + order.map(k => sec[k]).join('');
  host.append(el);
  const q = s => el.querySelector(s);
  const scope = createScope(q('.scopehost'));
  let armed = opts.startArmed ?? null, zero = 'low';

  const gen = () => opts.getCircuit().comps.find(c => c.type === 'siggen');
  function chips(box, list, cur, label, pick) {
    box.innerHTML = '';
    for (const v of list) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip' + (v === cur ? ' on' : ''); b.setAttribute('aria-pressed', String(v === cur));
      b.innerHTML = label(v);
      b.addEventListener('click', () => pick(v));
      box.append(b);
    }
  }
  const probeName = k => t('bn.probe.' + k);

  function render() {
    const st = bench.state;
    q('.ph').textContent = t('bn.probes');
    chips(q('.pbtns'), [...PROBES, 'clear'], armed, k => k === 'clear' ? esc(t('bn.probe.clear')) : `<i class="pdot ${k}"></i>${esc(probeName(k))}`, k => {
      if (k === 'clear') { bench.clearProbes(); armed = null; } else armed = armed === k ? null : k;
      render(); opts.onProbes?.();
      if (armed) opts.onArm?.();
    });
    q('.pnote').textContent = armed ? t('bn.tapHole', { p: probeName(armed) }) : t('bn.pickProbe');
    if (q('.meterp')) {
      q('.meterp .bh').textContent = t('sb.meter');
      chips(q('.modes'), METER_MODES, st.meter.mode, m => esc(t('bn.mode.' + m)), m => { bench.setMode(m); render(); opts.onProbes?.(); });
      q('.mnote').textContent = t('bn.note.' + st.meter.mode);
    }
    if (q('.scopep')) {
      q('.scopep .bh').textContent = t('bn.scope');
      q('.tdl').textContent = t('bn.tdiv'); q('.vdl').textContent = t('bn.vdiv'); q('.zl').innerHTML = bidi(t('bn.zero'));
      chips(q('.tdivs'), SCOPE_TDIVS, st.scope.tdiv, v => ltr(fmtT(v)), v => { bench.setScope({ tdiv: v }); render(); });
      chips(q('.vdivs'), SCOPE_VDIVS, st.scope.vdiv, v => ltr(fmt(v, 'V')), v => { bench.setScope({ vdiv: v }); render(); });
      chips(q('.zpos'), ['low', 'mid'], zero, v => esc(t('bn.zero.' + v)), v => { zero = v; render(); });
      q('.snote').textContent = t('bn.note.scope');
    }
    if (q('.genp')) {
      const g = gen();
      q('.genp').hidden = !g;
      q('.genp .bh').textContent = t('bn.gen');
      if (g) {
        const set = (k, v) => { g.props[k] = v; render(); opts.changed?.(); };
        q('.wl').textContent = t('bn.wave'); q('.fl').textContent = t('bn.freq'); q('.al').textContent = t('bn.vpp'); q('.ol').textContent = t('bn.offset');
        chips(q('.waves'), GEN_WAVES, g.props.wave, w => esc(t('bn.wave.' + w)), w => set('wave', w));
        chips(q('.freqs'), GEN_FREQS, g.props.f, f => ltr(f < 1 ? `${f} Hz` : fmt(f, 'Hz')), f => set('f', f));
        chips(q('.vpps'), GEN_VPP, g.props.vpp, v => ltr(fmt(v, 'V')), v => set('vpp', v));
        chips(q('.offs'), GEN_OFFSETS, g.props.offset, v => ltr(fmt(v, 'V')), v => set('offset', v));
        q('.gnote').innerHTML = bidi(t('bn.note.gen', { lo: ltr(fmt(g.props.offset - g.props.vpp / 2, 'V')), hi: ltr(fmt(g.props.offset + g.props.vpp / 2, 'V')) }));
      }
    }
  }

  // Called every frame after bench.tick().
  function update() {
    const st = bench.state;
    if (q('.meterp')) {
      const r = bench.reading();
      q('.mread').textContent = meterText(r);
      const big = r.mode === 'A' && r.value !== null && Math.abs(r.value) > 1;
      q('.mwarn').hidden = !big;
      if (big) q('.mwarn').textContent = t('bn.warn.A');
    }
    if (q('.scopep')) {
      const vd = st.scope.vdiv, vmin = zero === 'low' ? -vd : -2.5 * vd, vmax = vmin + 5 * vd;
      scope.draw(bench.data, st.scope.tdiv, bench.triggerEnd(), vmax, vmin);
      const span = st.scope.tdiv * 10, d = bench.data, now = d.t[d.t.length - 1] ?? 0;
      ['a', 'b'].forEach((ch, ci) => {
        const out = q('.c' + ci);
        if (!st.scope[ch]) { out.textContent = ''; return; }
        let lo = Infinity, hi = -Infinity;
        for (let k = 0; k < d.t.length; k++) if (now - d.t[k] <= span && d[ch][k] !== null) { lo = Math.min(lo, d[ch][k]); hi = Math.max(hi, d[ch][k]); }
        out.textContent = hi >= lo ? `${ch === 'a' ? 'CH1' : 'CH2'}: ${fmt(lo, 'V')} … ${fmt(hi, 'V')}` : '';
      });
    }
  }

  // A tap on a hole. Returns true when a probe took it.
  function tap(hole) {
    if (!armed || !hole) return false;
    bench.setProbe(armed, hole);
    armed = NEXT[armed];
    render(); opts.onProbes?.();
    return true;
  }

  render();
  return {
    el, render, update, tap,
    get armed() { return armed; },
    arm(k) { armed = k; render(); },
    destroy() { scope.destroy(); el.remove(); },
  };
}
