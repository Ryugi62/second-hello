// Arithmetic, not a study of people. How often would the rule ask again, for a given chance of matching one picture?
import { writeFileSync } from 'node:fs'; import { askChance } from '../src/core.mjs';
const r = { note: 'computed from the rule; no people were tested', stranger: askChance(1 / 6), told_half: askChance(0.5 + 0.5 / 6), honest: Object.fromEntries([.5, .6, .7, .8, .9, .95].map(p => [p, askChance(p)])) };
writeFileSync(new URL('./rule.json', import.meta.url), JSON.stringify(r, null, 1)); console.log(r);
