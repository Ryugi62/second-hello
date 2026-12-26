// What happens next. No browser here: a state is { at, runs }.
// at = the place in the browser history: view, picture index, run, and depth d (0 is home).
// runs = what each pass needs: { demo, who, dealt, picks }. Erased when the visitor goes home.
import { SETS, deal, fromCode } from './core.mjs';

/** Pages the candidate can see. They must never hold the code or hint at the deal. */
export const SHARED = ['consent', 'r1', 'gate1', 'ready', 'r2', 'gate2', 'skip'];
const FREE = ['home', 'rates', 'skip', 'skipNote', 'enter'];
const blank = () => Array(SETS).fill(null);

export const start = () => ({ at: { v: 'home', i: 0, run: 0, d: 0 }, runs: {} });
export const erase = () => start();
export const open = (at, runs) => ({ at, runs });
export const runOf = s => s.runs[s.at.run];
export const allowed = ({ at, runs }) => FREE.includes(at.v) || (at.v === 'consent' ? !!runs[at.run] : !!runs[at.run]?.dealt);

const to = (s, v, i = 0, run = s.at.run) => ({ ...s, at: { v, i, run, d: s.at.d + 1 } });
const edit = (s, change) => ({ ...s, runs: { ...s.runs, [s.at.run]: { ...runOf(s), ...change } } });
const fresh = (s, v, run) => {
  const id = Math.max(0, ...Object.keys(s.runs).map(Number)) + 1;
  return to({ ...s, runs: { ...s.runs, [id]: { demo: false, who: 'you', dealt: null, picks: blank(), ...run } } }, v, 0, id);
};

const ACTS = {
  demo: s => fresh(s, 'consent', { demo: true }),
  r1: s => fresh(s, 'consent'),
  r2: s => to(s, 'enter'),
  rates: s => to(s, 'rates'),
  skip: s => to(s, 'skip'),
  skipNote: s => to(s, 'skipNote'),
  deal: (s, dealt = deal()) => to(edit(s, { dealt, picks: blank() }), 'r1'),
  next1: s => s.at.i < SETS - 1 ? to(s, 'r1', s.at.i + 1) : to(s, runOf(s).demo ? 'wait' : 'gate1'),
  showCode: s => to(s, 'code'),
  code: (s, text) => { const dealt = fromCode(text); return dealt && fresh(s, 'ready', { dealt }); },
  start2: s => to(edit(s, { picks: blank() }), 'r2'),
  pick: (s, choice) => {
    const picks = runOf(s).picks.map((p, k) => k === s.at.i ? choice : p), next = edit(s, { picks });
    return s.at.i < SETS - 1 ? to(next, 'r2', s.at.i + 1) : to(next, runOf(s).demo ? 'result' : 'gate2');
  },
  result: s => to(s, 'result'),
  stand: (s, dealt = deal()) => fresh(s, 'r2', { demo: true, who: 'new', dealt }),
};
/** Returns the next state, or null when a code was refused. */
export const act = (s, name, value) => ACTS[name](s, value);
