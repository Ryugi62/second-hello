// Round one deals one picture from each of six sets. Round two asks which one was dealt.
export const SETS = 6, CHOICES = 6, ASK_AT = 2;
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0, 1, I, O
const TOTAL = CHOICES ** SETS;
const check = n => (n * 7919 + 131) % 509;

function below(limit, bytes) {
  const top = 2 ** 32 - (2 ** 32 % limit);
  for (;;) { const n = bytes(); if (n < top) return n % limit; }
}
const cryptoU32 = () => crypto.getRandomValues(new Uint32Array(1))[0];

export const deal = (rand = cryptoU32) => Array.from({ length: SETS }, () => below(CHOICES, rand));

export function toCode(dealt) {
  if (dealt?.length !== SETS || dealt.some(d => !Number.isInteger(d) || d < 0 || d >= CHOICES)) throw new Error('bad deal');
  const n = dealt.reduce((a, d) => a * CHOICES + d, 0);
  let v = n * 512 + check(n), s = '';
  for (let i = 0; i < 5; i++) { s = ABC[v % 32] + s; v = Math.floor(v / 32); }
  return s;
}
/** Returns the deal, or null when the code was mistyped. */
export function fromCode(text) {
  const s = String(text).toUpperCase().replace(/[\s-]/g, '');
  if (s.length !== 5 || [...s].some(c => !ABC.includes(c))) return null;
  const v = [...s].reduce((a, c) => a * 32 + ABC.indexOf(c), 0);
  let n = Math.floor(v / 512);
  if (n >= TOTAL || v % 512 !== check(n)) return null;
  const out = Array(SETS);
  for (let i = SETS - 1; i >= 0; i--) { out[i] = n % CHOICES; n = Math.floor(n / CHOICES); }
  return out;
}
/** picks: an index per set, or null for "not sure". Never a verdict on a person: 'continue' or 'ask'. */
export function compare(dealt, picks) {
  if (picks?.length !== SETS) throw new Error('six answers needed');
  const matched = dealt.filter((d, i) => picks[i] === d).length;
  return { matched, of: SETS, next: matched <= ASK_AT ? 'ask' : 'continue' };
}
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
/** Chance of matching ASK_AT or fewer when each picture is matched with probability p. */
export const askChance = (p, n = SETS, k = ASK_AT) =>
  Array.from({ length: k + 1 }, (_, i) => choose(n, i) * p ** i * (1 - p) ** (n - i)).reduce((a, b) => a + b, 0);
/** Chance a stand-in is asked again when they were told `told` of the pictures and guess every other one. */
export const toldChance = told => askChance(1 / CHOICES, SETS - told, ASK_AT - told);
