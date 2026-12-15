// Instruments: #/bench lists the ready-made instrument pages, #/bench/<id> opens one.
// A page is a small circuit you can probe and tune; "Open in sandbox" hands it to the sandbox,
// which uses the same panel (ui/benchPanel.js) and bench engine (sim/bench.js).
import { t, L, bidi, ltr, onLang } from '../i18n.js';
import { getComp } from '../sim/circuit.js';
import { nearestHole } from '../sim/board.js';
import { fmt } from '../sim/format.js';
import { createBench } from '../sim/bench.js';
import { createBoardView, hitComp, compBox, focusRect } from './boardView.js';
import { createBenchPanel } from './benchPanel.js';
import { INSTRUMENTS } from '../instruments.js';
import * as store from '../store.js';

const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const SANDBOX_KEY = 'elab.sandbox.current';
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

export function mountBenchIndex(root, opts = {}) {
  const el = document.createElement('div');
  el.className = 'lab toolspage benchindex';
  root.append(el);
  function build() {
    el.innerHTML = `<header class="lhead"><button class="iconbtn back" type="button" aria-label="${esc(t('lesson.homeAria'))}">${BACK}</button><div class="ltitle"><h1>${esc(t('bn.title'))}</h1></div></header>
      <div class="toolsbody"><p class="muted">${esc(t('bn.intro'))}</p><ol class="lessons">
      ${INSTRUMENTS.map(x => `<li><a class="lrow" href="#/bench/${x.id}"><span class="num">${esc(x.icon)}</span><span class="lbody"><b>${esc(L(x.title))}</b><span>${bidi(esc(L(x.summary)))}</span></span></a></li>`).join('')}
      <li><a class="lrow" href="#/sandbox"><span class="num">+</span><span class="lbody"><b>${esc(t('sb.title'))}</b><span>${esc(t('bn.sandboxSum'))}</span></span></a></li></ol></div>`;
    el.querySelector('.back').addEventListener('click', () => opts.onHome?.());
  }
  build();
  const off = onLang(build);
  return { destroy() { off(); el.remove(); } };
}

export function mountBenchPage(root, inst, opts = {}) {
  const el = document.createElement('div');
  el.className = 'lab benchpage';
  el.innerHTML = `
    <header class="lhead"><button class="iconbtn back" type="button">${BACK}</button><div class="ltitle"><h1></h1><span class="lstep"></span></div>
      <button class="btn small openb" type="button"></button></header>
    <div class="labbody">
      <section class="lableft">
        <div class="pane labboard sbboard"><div class="banner" hidden></div><div class="bhost"></div></div>
        <div class="guide bintro"></div>
      </section>
      <section class="labcol bcol"></section>
    </div>`;
  root.append(el);
  const q = s => el.querySelector(s);
  let circuit = inst.circuit(), dirty = true, last = performance.now();
  const bench = createBench(() => circuit, JSON.parse(JSON.stringify(inst.bench || {})));
  const changed = () => { dirty = true; };
  const panel = createBenchPanel(q('.bcol'), bench, { getCircuit: () => circuit, changed, order: inst.order, onProbes: () => { dirty = true; draw(); } });
  const view = createBoardView(q('.bhost'), {
    onPress(id, down) { const c = getComp(circuit, id); if (c?.type === 'button') { c.props.pressed = down; changed(); } },
    onTap: pt => onTap(pt),
  });
  function onTap(pt) {
      if (!pt) return;
      const hole = pt.hole || nearestHole(pt.x, pt.y, 10);
      if (hole && panel.tap(hole)) return;
      const id = pt.comp || (pt.hole ? null : hitComp(circuit, pt.x, pt.y, 10));
      const c = id && getComp(circuit, id);
      if (c?.type === 'switch') { c.props.on = !c.props.on; changed(); }
      if (c?.burned) { c.burned = false; changed(); }
  }

  function texts() {
    q('h1').textContent = L(inst.title);
    q('.lstep').textContent = t('bn.title');
    q('.back').setAttribute('aria-label', t('bn.back'));
    q('.openb').textContent = t('bn.open');
    q('.bintro').innerHTML = `<p class="gtext">${bidi(L(inst.text))}</p><ul class="btips">${inst.tips.map(x => `<li>${bidi(L(x))}</li>`).join('')}</ul>
      <div class="btnrow"><button class="btn small ghost resetb" type="button">${esc(t('bn.reset'))}</button></div>`;
    q('.resetb').addEventListener('click', () => { circuit = inst.circuit(); bench.clearProbes(); Object.assign(bench.state.meter, inst.bench?.meter || {}); bench.setScope({ ...(inst.bench?.scope || {}) }); dirty = true; panel.render(); });
    panel.render();
  }

  // Open in sandbox: the sandbox's current circuit is replaced, so ask first when it has parts.
  function openInSandbox() {
    let old = null;
    try { old = JSON.parse(lsGet(SANDBOX_KEY) || 'null'); } catch { /* ignore */ }
    const go = () => { lsSet(SANDBOX_KEY, JSON.stringify({ comps: circuit.comps, bench: bench.snapshot() })); opts.onSandbox?.(); };
    if (!old || !Array.isArray(old.comps) || old.comps.length <= 3) return go();
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="dialog" role="dialog" aria-modal="true"><p>${esc(t('bn.replace'))}</p>
      <div class="btnrow"><button class="btn primary yes" type="button">${esc(t('bn.replaceYes'))}</button><button class="btn ghost no" type="button">${esc(t('reset.no'))}</button></div></div>`;
    document.body.append(m);
    const close = () => m.remove();
    m.querySelector('.no').addEventListener('click', close);
    m.querySelector('.yes').addEventListener('click', () => { close(); go(); });
    m.addEventListener('click', e => { if (e.target === m) close(); });
    m.querySelector('.yes').focus();
  }

  function draw() {
    const sim = bench.sim;
    if (!sim) return;
    view.update({ circuit, sim, selected: null, tapped: [], guides: {}, probes: bench.probes() });
    const b = q('.banner');
    b.hidden = !sim.short;
    if (sim.short) b.innerHTML = t('banner.short', { i: ltr(fmt(sim.comps.BAT.i, 'A')) });
    panel.update();
  }
  function frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    bench.tick(dt, dirty);
    if (bench.events.length) store.setFlag('burned', true);
    dirty = false;
    draw();
  }
  const timer = setInterval(frame, 50);

  q('.back').addEventListener('click', () => opts.onBack?.());
  q('.openb').addEventListener('click', openInSandbox);
  const off = onLang(texts);
  texts();
  store.setFlag('bench', true);
  frame();
  const focus = focusRect(circuit.comps.filter(c => c.type !== 'battery' && !c.pins.some(h => h.startsWith('BAT'))).map(compBox));
  if (focus) view.setTarget(focus); else view.reset();
  return {
    destroy() { clearInterval(timer); off(); panel.destroy(); view.destroy(); el.remove(); },
    debug: { get circuit() { return circuit; }, bench, panel, tap: onTap, frame },
  };
}
