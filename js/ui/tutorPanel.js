// The tutor overlay: a live diagnosis of the circuit plus a small question box.
// Questions are answered offline from a glossary, or by Claude when the learner saved their own API key.
import { t, L, bidi, onLang, getLang } from '../i18n.js';
import { diagnose, answer } from '../tutor.js';
import * as store from '../store.js';
import * as ai from '../ai.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const KEY_URL = 'https://platform.claude.com/docs/en/get-api-key';
const MAX_TURNS = 8; // past question/answer pairs sent back to Claude

// Model text is untrusted: escape it, then keep paragraphs and line breaks.
const aiHtml = text => text.split(/\n{2,}/).map(p => `<p>${bidi(esc(p.trim()).replace(/\n/g, '<br>'))}</p>`).join('');

// getState() -> { circuit, sim }. host is a positioned element the panel covers the bottom of.
export function createTutor(host, getState, opts = {}) {
  const el = document.createElement('div');
  el.className = 'tutor';
  el.hidden = true;
  el.innerHTML = `<div class="thead"><b class="ttitle"></b><button class="iconbtn sm tclose" type="button">${X}</button></div>
    <div class="tbody"><h3 class="tsee"></h3><ul class="tdiag"></ul><h3 class="task"></h3>
    <form class="tform"><input class="tq" type="text" autocomplete="off"><button class="btn small tsend" type="submit"></button></form>
    <div class="tans" aria-live="polite"></div>
    <details class="tai"><summary class="taisum"></summary><div class="taibody"></div></details>
    <p class="tnote"></p></div>`;
  host.append(el);
  const q = s => el.querySelector(s);
  let asked = '', reply = null, busy = false, chat = [];

  function renderAi() {
    const on = ai.hasKey();
    q('.taisum').textContent = on ? t('tutor.ai.on') : t('tutor.ai.title');
    q('.taibody').innerHTML = on
      ? `<p class="muted">${esc(t('tutor.ai.privacy'))}</p><button class="btn small danger tairm" type="button">${esc(t('tutor.ai.remove'))}</button>`
      : `<p>${esc(t('tutor.ai.help'))} <a class="tailink" href="${KEY_URL}" target="_blank" rel="noopener noreferrer">${esc(t('tutor.ai.link'))}</a></p>
         <p class="muted">${esc(t('tutor.ai.privacy'))}</p>
         <form class="taiform"><input class="taikey" type="password" autocomplete="off" spellcheck="false" dir="ltr" aria-label="${esc(t('tutor.ai.ph'))}" placeholder="${esc(t('tutor.ai.ph'))}"><button class="btn small primary" type="submit">${esc(t('tutor.ai.save'))}</button></form>`;
    q('.tairm')?.addEventListener('click', () => { ai.clearKey(); chat = []; reply = null; render(); });
    q('.taiform')?.addEventListener('submit', e => {
      e.preventDefault();
      if (ai.setKey(q('.taikey').value)) { chat = []; reply = null; q('.tai').open = false; render(); renderAi(); }
    });
  }

  function renderAnswer() {
    if (busy) { q('.tans').innerHTML = `<p class="muted tbusy">${esc(t('tutor.ai.wait'))}</p>`; return; }
    if (reply?.ok) { q('.tans').innerHTML = `<p class="tfrom">${esc(t('tutor.ai.from'))}</p>${aiHtml(reply.text)}`; return; }
    const offline = asked ? answer(asked) : null;
    const off = offline === null ? '' : offline.length ? offline.map(x => `<p>${bidi(L(x))}</p>`).join('') : `<p class="muted">${esc(t('tutor.none'))}</p>`;
    const err = reply && !reply.ok ? `<p class="terr">${esc(t('tutor.err.' + reply.error, { status: reply.status ?? '' }))}</p>${off ? `<p class="muted">${esc(t('tutor.err.offline'))}</p>` : ''}` : '';
    q('.tans').innerHTML = err + off;
  }

  function render() {
    q('.ttitle').textContent = t('tutor.title'); q('.tsee').textContent = t('tutor.check'); q('.task').textContent = t('tutor.ask');
    q('.tq').placeholder = t('tutor.ph'); q('.tq').setAttribute('aria-label', t('tutor.ask')); q('.tsend').textContent = t('tutor.send');
    q('.tsend').disabled = busy;
    q('.tnote').textContent = ai.hasKey() ? t('tutor.noteAi') : t('tutor.note'); q('.tclose').setAttribute('aria-label', t('card.close'));
    const { circuit, sim } = getState();
    q('.tdiag').innerHTML = diagnose(circuit, sim).map(d => `<li class="${d.sev}">${bidi(L(d.text))}</li>`).join('');
    renderAnswer();
    if (!el.querySelector('.taikey') || document.activeElement !== el.querySelector('.taikey')) renderAi();
  }

  async function askClaude(question) {
    const { circuit, sim } = getState();
    const messages = [...chat, { role: 'user', content: question }];
    busy = true; reply = null; render();
    const res = await ai.ask({ lang: getLang(), circuitText: ai.describeCircuit(circuit, sim), messages, fetchFn: opts.fetchFn });
    busy = false;
    if (res.ok) {
      // Keep Claude's full reply, thinking blocks included, so later turns pass it back unchanged.
      chat = [...messages, { role: 'assistant', content: res.content }].slice(-MAX_TURNS * 2);
      if (chat[0]?.role !== 'user') chat = chat.slice(1);
    }
    reply = res;
    if (!el.hidden) render();
  }

  q('.tform').addEventListener('submit', e => {
    e.preventDefault();
    if (busy) return;
    asked = q('.tq').value.trim(); store.setFlag('tutor', true); reply = null;
    if (asked && ai.hasKey()) { askClaude(asked); return; }
    render();
  });
  q('.tclose').addEventListener('click', () => { el.hidden = true; });
  const off = onLang(() => { if (!el.hidden) render(); });
  return {
    toggle() { el.hidden = !el.hidden; if (!el.hidden) { store.setFlag('tutor', true); render(); } },
    refresh() { if (!el.hidden && !busy) { const { circuit, sim } = getState(); q('.tdiag').innerHTML = diagnose(circuit, sim).map(d => `<li class="${d.sev}">${bidi(L(d.text))}</li>`).join(''); } },
    get open() { return !el.hidden; },
    destroy() { off(); el.remove(); },
  };
}
