import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { start, act, allowed, open, erase } from '../src/flow.mjs';
import { page, title } from '../src/view.mjs';
import { toCode, askChance, toldChance } from '../src/core.mjs';
import { PICTURES } from '../src/pictures.mjs';

const A = [3, 1, 0, 4, 2, 5], B = [0, 0, 1, 1, 0, 0];
const ctx = { today: new Date(2026, 11, 26), address: 'https://example.test/' };
const html = s => page(s, ctx);
const run = (s, ...steps) => steps.reduce((x, a) => Array.isArray(a) ? act(x, a[0], a[1]) : act(x, a), s);
const next1 = Array(6).fill('next1');
const picks = p => p.map(x => ['pick', x]);
const second = d => run(start(), 'r2', ['code', toCode(d)], 'start2');

test('first interview ends in the code for the deal', () => {
  const s = run(start(), 'r1', ['deal', A], ...next1, 'showCode');
  assert.equal(s.at.v, 'code'); assert.ok(html(s).includes(toCode(A)));
  assert.ok(html(s).includes('26 Dec 2026')); assert.ok(html(s).includes('https://example.test/'));
});
test('pages the candidate sees before the code never hold it', () => {
  let s = run(start(), 'r1', ['deal', A]);
  for (let i = 0; i < 6; i++) { assert.ok(!html(s).includes(toCode(A))); s = act(s, 'next1'); }
  assert.equal(s.at.v, 'gate1'); assert.ok(!html(s).includes(toCode(A)));
});
test('second-interview shared pages are the same whatever was dealt', () => {
  let a = second(A), b = second(B);
  for (let i = 0; i < 6; i++) { assert.equal(a.at.i, i); assert.equal(html(a), html(b)); assert.equal(title(a), title(b)); a = act(a, 'pick', 1); b = act(b, 'pick', 1); }
  assert.equal(a.at.v, 'gate2'); assert.equal(html(a), html(b));
});
test('two outcomes, and a real result does not show which pictures', () => {
  const go = run(second(A), ...picks(A), 'result'); assert.match(html(go), /Carry on with the interview/); assert.ok(!html(go).includes('Your picks'));
  const ask = run(second(A), ...picks([3, 1, null, null, null, null]), 'result'); assert.match(html(ask), /Ask one more question first/); assert.match(html(ask), /2 of 6/);
});
test('skipping shows the candidate nothing meant for the interviewer until sharing stops', () => {
  for (const s of [run(start(), 'r1', 'skip'), run(start(), 'r2', ['code', toCode(A)], 'skip')]) {
    assert.match(html(s), /stop sharing your screen first/); assert.doesNotMatch(html(s), /Another way|ran the first interview/);
    const n = act(s, 'skipNote'); assert.match(html(n), /Another way, if you still want one/); assert.ok(allowed(open(n.at, {})));
  }
});
test('the demo result names every picture in words', () => {
  const h = html(run(start(), 'demo', ['deal', A], ...next1, 'start2', ...picks(B))), [first, mine] = h.split('Your picks');
  PICTURES.forEach((p, k) => { assert.ok(first.includes(p.items[A[k]][0])); assert.ok(mine.includes(p.items[B[k]][0]), p.items[B[k]][0]); });
});
test('a wrong code is refused', () => assert.equal(act(act(start(), 'r2'), 'code', 'AAAAA'), null));
test('reload keeps the place; home erases the run', () => {
  const s = run(start(), 'r1', ['deal', A], 'next1');
  const again = open(JSON.parse(JSON.stringify(s.at)), JSON.parse(JSON.stringify(s.runs)));
  assert.equal(html(again), html(s));
  const gone = open(s.at, erase(s).runs); assert.equal(allowed(gone), false); assert.equal(html(erase(s)), html(start()));
});
test('going back keeps earlier answers', () => {
  const s = run(second(A), ['pick', 2], ['pick', 4]);
  assert.match(html(open({ ...s.at, i: 1, d: s.at.d - 1 }, s.runs)), /value="4" checked/);
});
test('back from the stand-in demo shows the first result unchanged', () => {
  const first = run(start(), 'demo', ['deal', A], ...next1, 'start2', ...picks(A));
  assert.equal(first.at.v, 'result');
  const stand = run(first, ['stand', B], ['pick', 0]);
  assert.equal(html(open(first.at, stand.runs)), html(first));
});
test('every rate comes from the rule', () => {
  const h = html(act(start(), 'rates'));
  const got = [...h.matchAll(/<td>([\d.]+%)/g)].map(m => m[1]);
  assert.deepEqual(got, [0, 1, 2, 3].map(toldChance).concat([.9, .8, .7, .6].map(p => askChance(p))).map(x => (x * 100).toFixed(1) + '%'));
});
const everyPage = () => {
  const out = [start()]; const add = (s, ...l) => { for (const x of l) { s = Array.isArray(x) ? act(s, ...x) : act(s, x); out.push(s); } return s; };
  add(start(), 'rates'); add(start(), 'r1', 'skip', 'skipNote'); add(start(), 'r1', ['deal', A], ...next1, 'showCode');
  add(start(), 'demo', ['deal', A], ...next1, 'start2', ...picks(A), ['stand', B], ...picks(B)); add(second(A), ...picks(B), 'result'); add(second(A), ...picks(A), 'result');
  add(start(), 'demo', ['deal', A], ...next1, 'start2', ...picks(A), ['stand', B], ...picks(A)); add(start(), 'r2', ['code', toCode(A)]);
  return out;
};
test('no page uses a word that judges the person, and none has undefined in it', () => {
  for (const s of everyPage()) { const h = html(s); assert.doesNotMatch(h.replace(/<[^>]*>/g, ' '), /\b(fail\w*|fake\w*|fraud\w*|scor\w*|suspicious)\b/i); assert.doesNotMatch(h, /undefined|NaN/); }
});
test('tab titles never name a picture', () => {
  const names = PICTURES.flatMap(s => s.items.map(i => i[0]));
  for (const s of everyPage()) assert.ok(!names.some(n => title(s).includes(n)), title(s));
});
test('inner files do not import outer ones', () => {
  const order = ['core', 'pictures', 'flow', 'view', 'app'];
  order.forEach((f, i) => { for (const m of readFileSync(new URL(`../src/${f}.mjs`, import.meta.url), 'utf8').matchAll(/from '\.\/(\w+)\.mjs'/g)) assert.ok(order.indexOf(m[1]) < i, `${f} imports ${m[1]}`); });
});
test('thirty-six pictures, first letters differ inside a set', () => {
  assert.equal(PICTURES.length, 6); for (const s of PICTURES) { assert.equal(s.items.length, 6); assert.equal(new Set(s.items.map(i => i[0][0])).size, 6); }
});
