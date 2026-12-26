import test from 'node:test'; import assert from 'node:assert/strict';
import { deal, toCode, fromCode, compare, askChance, toldChance } from '../src/core.mjs';
const each = f => { for (let n = 0; n < 6 ** 6; n++) f(Array.from({ length: 6 }, (_, i) => Math.floor(n / 6 ** i) % 6)); };
test('every deal survives the code, and codes are unique', () => { const s = new Set(); each(d => { const c = toCode(d); s.add(c); assert.deepEqual(fromCode(c), d); }); assert.equal(s.size, 46656); });
test('lower case, spaces and dashes are accepted', () => { const d = [5, 0, 3, 2, 1, 4], c = toCode(d); assert.deepEqual(fromCode(` ${c.slice(0, 2).toLowerCase()}-${c.slice(2)} `), d); });
test('one mistyped letter is mostly refused', () => { const L = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; let bad = 0, all = 0; for (let k = 0; k < 400; k++) { const c = toCode(deal()); for (let i = 0; i < 5; i++) for (const x of L) if (x !== c[i]) { all++; if (fromCode(c.slice(0, i) + x + c.slice(i + 1))) bad++; } } assert.ok(bad / all < 0.01, `${bad}/${all}`); });
test('junk is refused', () => { for (const x of ['', 'AAAA', 'AAAAAA', 'IO01!', null]) assert.equal(fromCode(x), null); });
test('two or fewer asks, three continues, not sure is a miss', () => { const d = [0, 1, 2, 3, 4, 5]; assert.equal(compare(d, [0, 1, null, null, null, null]).next, 'ask'); assert.equal(compare(d, [0, 1, 2, null, null, null]).next, 'continue'); });
test('deal is even', () => { const c = Array(6).fill(0); for (let i = 0; i < 20000; i++) for (const d of deal()) c[d]++; for (const n of c) assert.ok(Math.abs(n / 120000 - 1 / 6) < 0.006); });
test('chance formula agrees with counting every guess', () => { let ask = 0; const d = [1, 2, 3, 4, 5, 0]; each(p => { if (compare(d, p).next === 'ask') ask++; }); assert.ok(Math.abs(ask / 46656 - askChance(1 / 6)) < 1e-12); });
test('a stand-in who was told some pictures: formula agrees with counting every other guess', () => {
  const d = [1, 2, 3, 4, 5, 0];
  for (const told of [0, 1, 2, 3, 4, 5, 6]) { let ask = 0; each(p => { if (compare(d, d.map((x, i) => i < told ? x : p[i])).next === 'ask') ask++; }); assert.ok(Math.abs(ask / 46656 - toldChance(told)) < 1e-12, String(told)); }
  assert.equal(toldChance(3), 0);
});
