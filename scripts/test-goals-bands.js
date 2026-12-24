#!/usr/bin/env node
// test-goals-bands.js: the bands of the five pressure goals (goals.json,
// thresholdBy 'agent', coordinator 2026-12-24; docs/OPEN-QUESTIONS.md) judge
// what they say. Made-up runs stand on each edge and one step past it, read
// through the real measures and the real goals.json, so a moved band, a rule
// that stops looking, or a verdict given too early fails here.
// Usage: node scripts/test-goals-bands.js
'use strict';
const K = require('./godpath/lib.js'); // installs the mutation hook first
const SPEC = K.readJSON('scripts/goals.json');
const E = require('./goals-eval.js');
const T = K.reporter('goals-bands');
const G = id => SPEC.goals.find(g => g.id === id);
const M = (id, R) => E.MEASURE[id](R, G(id));
const n = (k, f) => Array.from({ length: k }, (_, i) => f(i));
const run = o => Object.assign({ alive: 10, hungry: 0, residentDays: 600, deathCauses: {}, communityLost: false, days: 200, over: false, day: 200, won: false, runEnd: null }, o);
const verdict = r => r.unknown ? 'unknown' : r.met ? 'met' : 'not met';
const is = (label, r, want) => T.ok(label + ' -> ' + want, verdict(r) === want, verdict(r) + ' ' + (r.note || '') + ' ' + JSON.stringify(r.metrics));

T.section('waves on the calendar');
const mid = { 2: 12, 3: 30, 4: 60, 5: 90 };
const wv = (arr, o) => run(Object.assign({ pressure: { waves: { arrivals: Object.assign({}, mid, arr), fought: {} } } }, o));
const waves = (a, b) => M('waves-on-calendar', { none: n(4, () => wv(a)), fightaverse: b || n(4, () => wv({})) });
for (const [w, lo, hi] of [[2, 10, 15], [3, 25, 35], [4, 50, 70], [5, 75, 105]]) {
  is(`wave ${w} on day ${lo}`, waves({ [w]: lo }), 'met');
  is(`wave ${w} on day ${hi}`, waves({ [w]: hi }), 'met');
  is(`wave ${w} on day ${lo - 1}`, waves({ [w]: lo - 1 }), 'not met');
  is(`wave ${w} on day ${hi + 1}`, waves({ [w]: hi + 1 }), 'not met');
}
const late = n(8, i => wv(i ? {} : { 4: 71 }));
is('one fight-averse run of eight meets wave 4 a day late', waves({}, late), 'not met');
is('a fight-averse run that ended before wave 4 was due', waves({}, n(8, i => i ? wv({}) : run({ over: true, day: 40, pressure: { waves: { arrivals: { 2: 12, 3: 30 }, fought: {} } } }))), 'met');
const fa = waves({}, late).metrics.fightAverseArrivals;
T.ok('the fight-averse arm\'s own arrival days are reported', fa && fa.wave4.first === 60 && fa.wave4.last === 71 && fa.wave4.runs === 8, JSON.stringify(fa));

T.section('pressure rises');
const pz = up => run({ over: true, day: 60, pressure: { waves: { arrivals: mid, fought: {}, foughtByDay: up ? { 5: 1, 50: 3 } : { 5: 3, 50: 1 } }, hpLostByDay: up ? { 5: 10, 40: 60 } : { 5: 60, 40: 10 } } });
is('8 runs of 16 rise', M('pressure-rises', { none: n(16, i => pz(i < 8)) }), 'met');
is('7 runs of 16 rise', M('pressure-rises', { none: n(16, i => pz(i < 7)) }), 'not met');
T.ok('judged on the play loop only', JSON.stringify(G('pressure-rises').policies) === '["playloop"]', JSON.stringify(G('pressure-rises').policies));
const lines = E.besideLines(G('pressure-rises'), { beside: { maker: M('pressure-rises', { none: n(16, i => pz(i < 4)) }) } });
T.ok('the other four bots are named beside it, each marked below', ['capable', 'maker', 'merchant', 'caregiver'].every(p => lines.some(l => l.startsWith(p + ': below it'))), JSON.stringify(lines));
T.ok('a bot measured today shows today\'s figure, not the recorded one', lines.some(l => l.startsWith('maker: below it today') && /"riseRunShare":0\.25/.test(l)), JSON.stringify(lines));

T.section('the dark side');
const walks = [{ road: 'light', outcome: 'died' }, { road: 'dark', outcome: 'died' }];
const dark = (runs, gone) => M('dark-side-tempts', { none: n(runs, i => run({ runEnd: i % 2 ? 'table-won' : 'village-lost', won: i % 2 === 1, pressure: { dark: { wentDark: i < gone ? 1 : 0, road: i < runs / 2 ? 'dark' : 'light', tableWalks: walks } } })) });
is('7 of 64 runs', dark(64, 7), 'met');
is('6 of 64 runs', dark(64, 6), 'not met');
is('22 of 64 runs', dark(64, 22), 'met');
is('23 of 64 runs', dark(64, 23), 'not met');
is('a good share on 63 runs', dark(63, 14), 'unknown');
T.ok('marked provisional', G('dark-side-tempts').provisional === true && /PROVISIONAL/.test(G('dark-side-tempts').band.wentDarkRunShareMin));

T.section('rivals');
const riv = k => M('rivals-matter', { none: n(20, i => run({ pressure: { rivals: { firsts: i < k ? [{ village: 'v', what: 'rung', day: 40 }] : [] } } })) });
is('8 runs of 20', riv(8), 'met');
is('7 runs of 20', riv(7), 'not met');
is('16 runs of 20', riv(16), 'met');
is('17 runs of 20', riv(17), 'not met');

T.section('food decisions');
const food = (k, gone, answers = 0) => M('food-decisions-matter', { none: n(k, () => run({})), nofood: n(k, i => run(Object.assign(i < gone ? { communityLost: true } : {}, answers === undefined ? {} : { foodAnswers: answers }))) });
is('3 more Havens lost of 16', food(16, 3), 'met');
is('2 more Havens lost of 16', food(16, 2), 'not met');
is('12 more of 64', food(64, 12), 'met');
is('11 more of 64', food(64, 11), 'not met');
is('an arm that answered one food decision a run', food(16, 6, 1), 'unknown');
is('an arm that does not say what it answered', M('food-decisions-matter', { none: n(16, () => run({})), nofood: n(16, i => run({ communityLost: i < 6 })) }), 'unknown');
T.done();
