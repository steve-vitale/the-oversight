'use strict';
// The content gate's schema tells the truth about the data (agent decisions,
// lead rulings 2026-12-25): fields the game reads have real types, an
// out-of-range value is allowed only by name with its reason, an attack may
// be a tactic instead of a strike, a synergy may require any of several sets,
// events.json is read through its {events: [...]} wrapper, and the unlock
// types are the schema's own list. What is still left is a known list, and
// nothing new may join it.
const K = require('./lib'), T = K.reporter('validate-data schema');
const path = require('path');
const { spawnSync } = require('child_process');

// ---- the rules, on the gate's own functions
const src = K.readSrc('scripts/validate-data.js');
const grab = re => { const m = src.match(re); return m ? m[0] : ''; };
const fnSrc = [
  grab(/function checkType\(val, spec, where\) \{[\s\S]*?\r?\n\}\r?\n/),
  grab(/function excused\(schema, entry, fieldPath, val\) \{[\s\S]*?\r?\n\}\r?\n/),
  grab(/function validateEntry\(entry, schema, file, idx\) \{[\s\S]*?\r?\n\}\r?\n/),
].join('\n');
T.ok('checkType, excused and validateEntry are found in the gate', /function checkType/.test(fnSrc) && /function excused/.test(fnSrc) && /function validateEntry/.test(fnSrc));
const make = new Function(`const errors = []; const err = (f, m) => errors.push(m);\n${fnSrc}\nreturn { checkType, validateEntry, errors };`);
const run = (entry, schema) => { const g = make(); g.validateEntry(entry, schema, 'x.json', 0); return g.errors; };

const g0 = make();
T.ok('a union passes either part', g0.checkType(3, 'number|string') === true && g0.checkType('steady', 'number|string') === true);
T.ok('a union fails on neither part', g0.checkType(true, 'number|string') === false);
T.ok('object[] wants objects', g0.checkType([{ a: 1 }], 'object[]?') === true && g0.checkType([1], 'object[]?') === false);
T.ok('number[] wants numbers', g0.checkType([1, 2], 'number[]?') === true && g0.checkType(['a'], 'number[]?') === false);
T.ok('string[][] wants lists of strings', g0.checkType([['a', 'b'], ['c']], 'string[][]?') === true && g0.checkType([['a', 1]], 'string[][]?') === false);

const mon = { required: ['id'], types: { id: 'string', edible: { calories: 'number[0..8000]', note: 'string' } },
  exceptions: { bigboar: { 'edible.calories': { value: 22000, why: 'a whole boar' } } } };
T.ok('the cap still holds for everyone else', run({ id: 'other', edible: { calories: 22000, note: 'n' } }, mon).some(e => /edible\.calories/.test(e)));
T.ok('the named entry is allowed its exact value', run({ id: 'bigboar', edible: { calories: 22000, note: 'n' } }, mon).length === 0);
T.ok('the named entry is not allowed a different value', run({ id: 'bigboar', edible: { calories: 30000, note: 'n' } }, mon).some(e => /edible\.calories/.test(e)));
const noWhy = JSON.parse(JSON.stringify(mon)); noWhy.exceptions.bigboar['edible.calories'].why = '';
T.ok('an exception without a reason allows nothing', run({ id: 'bigboar', edible: { calories: 22000, note: 'n' } }, noWhy).some(e => /edible\.calories/.test(e)));

const atk = { types: { id: 'string', attacks: [{ $oneOf: ['name', 'tactic'], name: 'string?', tactic: 'string?', weight: 'number?' }] } };
T.ok('an attack may be a tactic with no name', run({ id: 'm', attacks: [{ tactic: 'withdraw', weight: 4 }] }, atk).length === 0);
T.ok('an attack with neither a name nor a tactic fails', run({ id: 'm', attacks: [{ weight: 4 }] }, atk).some(e => /needs one of 'name' or 'tactic'/.test(e)));
T.ok('$oneOf is a rule, not a field the entry must carry', !run({ id: 'm', attacks: [{ name: 'bite' }] }, atk).some(e => /\$oneOf/.test(e)));

const syn = { required: ['id'], requireOneOf: [['requires', 'requires_any']], types: { id: 'string', requires: 'string[]?', requires_any: 'string[][]?' } };
T.ok('a synergy may require any of several sets', run({ id: 's', requires_any: [['a', 'b'], ['c']] }, syn).length === 0);
T.ok('a synergy with neither requires nor requires_any fails', run({ id: 's' }, syn).some(e => /needs one of 'requires' or 'requires_any'/.test(e)));

const ab = { types: { id: 'string', unlock: { type: ['granted', 'learned'], detail: 'string?' } } };
T.ok('an unlock type in the schema list passes', run({ id: 'a', unlock: { type: 'learned' } }, ab).length === 0);
T.ok('an unlock type outside the schema list fails', run({ id: 'a', unlock: { type: 'bogus' } }, ab).some(e => /unlock\.type invalid/.test(e)));

// ---- the real data: only the known remainder is left
const r = spawnSync(process.execPath, [path.join(K.ROOT, 'scripts/validate-data.js')], { encoding: 'utf8', timeout: 110000 });
const out = String(r.stdout || '') + String(r.stderr || '');
const errs = out.split(/\r?\n/).filter(l => /^\s+✗ /.test(l));
T.ok('the gate reaches its verdict', /CONTENT GATE: (OK|\d+ error\(s\))/.test(out), out.slice(0, 200));
// Known and ruled on, all real faults handled elsewhere: plant forms outside
// the four (their own branch, with a paired measurement), and the tanuki's 'trickster' behavior (report only).
// The herald's eight were fixed with its announcing (w14 2026-12-26).
// The gate holds at exactly these 73: a new error fails here instead of
// joining the pile, and fixing one means lowering its count here.
const KNOWN = [
  { what: 'plant forms outside the four', n: 72, re: /^\s+✗ \[plants\.json\] plants\.json#\d+ \([a-z_0-9]+\): field 'form' value not in enum/ },
  { what: 'the herald\'s prose fields', n: 0, re: /^\s+✗ \[monsters\.json\] monsters\.json#\d+ \(herald\): / },
  { what: 'the herald\'s unknown biomes', n: 0, re: /^\s+✗ \[monsters\.json\] herald: dangling reference '(wastes|highlands)' -> biome/ },
  { what: 'the tanuki\'s trickster', n: 1, re: /^\s+✗ \[monsters\.json\] monsters\.json#\d+ \(drumbelly_tanuki\): field 'behavior' value not in enum/ },
];
const fresh = errs.filter(l => !KNOWN.some(k => k.re.test(l)));
T.ok('no error outside the known remainder', fresh.length === 0, fresh.slice(0, 5).join(' | '));
for (const k of KNOWN) {
  const got = errs.filter(l => k.re.test(l)).length;
  T.ok(`${k.what}: exactly ${k.n} left`, got === k.n, `found ${got}`);
}
T.ok('the gate holds at 73 errors', errs.length === 73, `found ${errs.length}`);
T.ok('the events wrapper is read, not refused', !errs.some(l => /events\.json.*top level must be an array/.test(l)));
T.ok('no unknown field is left anywhere', !errs.some(l => /unknown field/.test(l)), (errs.find(l => /unknown field/.test(l)) || '').trim());
T.done();
