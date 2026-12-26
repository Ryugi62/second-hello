// The browser side: history, this tab's memory, clicks and keys. Nothing is sent anywhere.
import { start, act, allowed, open } from './flow.mjs';
import { page, title, noteText } from './view.mjs';

const KEY = 'second-hello', $ = s => document.querySelector(s), app = $('#app');
const context = () => ({ today: new Date(), address: location.origin + location.pathname });
const keep = runs => { try { Object.keys(runs).length ? sessionStorage.setItem(KEY, JSON.stringify(runs)) : sessionStorage.removeItem(KEY); } catch { /* a reload starts over */ } };
const kept = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) ?? {}; } catch { return {}; } };

let state = start();
function show(next) {
  state = next; keep(state.runs);
  app.innerHTML = page(state, context()); document.title = title(state);
  scrollTo(0, 0); app.querySelector(state.at.v === 'enter' ? '#cd' : 'h1').focus({ preventScroll: true });
}
function move(name, value) {
  const next = act(state, name, value);
  if (next) { history.pushState(next.at, ''); show(next); }
  return !!next;
}
/** Home is the bottom of the stack, so Back from home leaves the site instead of replaying a run. */
const home = () => state.at.d ? history.go(-state.at.d) : show(start());
function restore(at) {
  const next = at ? open(at, state.runs) : start();
  if (next.at.v === 'home') return show(start());
  if (allowed(next)) return show(next);
  state = open(next.at, {}); home();
}
addEventListener('popstate', e => restore(e.state));

const chosen = () => { const c = $('input[name=p]:checked'); return c ? +c.value : null; };
const HERE = {
  home,
  back: () => history.back(),
  leave: () => { if (['consent', 'ready', 'wait', 'skip'].includes(state.at.v) || confirm('Leave now? You’ll have to start over.')) home(); },
  next2: () => { const c = chosen(); if (c !== null) move('pick', c); },
  unsure: () => move('pick', null),
  theme: () => {
    const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', r.dataset.theme); } catch { /* not remembered */ }
  },
  peek: b => { const hidden = $('#cd').classList.toggle('m'); b.textContent = hidden ? 'Show' : 'Hide'; b.setAttribute('aria-pressed', !hidden); },
  copy: async () => {
    const say = t => { const st = $('#st'); if (st) st.textContent = t; };
    try { await navigator.clipboard.writeText(noteText(state, context())); say('Copied. Now paste it into your hiring notes.'); }
    catch { if ($('#nt')) getSelection().selectAllChildren($('#nt')); say('Couldn’t copy. The note is selected, so copy it by hand.'); }
  },
};
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const name = b.dataset.act; HERE[name] ? HERE[name](b) : move(name);
});
app.addEventListener('change', e => { if (e.target.name === 'p') $('[data-act=next2]').setAttribute('aria-disabled', 'false'); });
app.addEventListener('submit', e => {
  e.preventDefault(); const f = $('#cd');
  if (move('code', f.value)) return;
  $('#er').textContent = f.value.trim() ? 'That code doesn’t look right. Check it against your notes and try again.' : 'Enter the code from your hiring notes.';
  f.setAttribute('aria-invalid', 'true'); f.focus();
});
addEventListener('keydown', e => {
  if (state.at.v !== 'r2' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[1-6]$/.test(e.key)) { const r = app.querySelectorAll('[name=p]')[e.key - 1]; r.checked = true; r.focus(); r.dispatchEvent(new Event('change', { bubbles: true })); }
  else if (e.key === 'Enter' && !e.repeat && !e.target.closest('button')) { e.preventDefault(); HERE.next2(); }
});

state = open(start().at, kept());
if (!history.state) history.replaceState(start().at, '');
restore(history.state);
