#!/usr/bin/env node
// The fun tools (docs/EVALUATION.md, "Fun or tedious: four measurements";
// scripts/lib/fun-tools.js, fun-branch.js, fun-tension.js, fun-tedium.js).
// Steve 2027-01-01 chose all four tools to judge fun against tedium. Proves,
// each with a failing control:
//   1 branching: options that all converge are a chore; one option best on
//     every measure is a fake; a split with a tradeoff is real; one person is
//     a difference; a difference inside the noise floor is not; a single
//     played option is unknown; the report tallies by day and type
//   2 tension: a run far from trouble is flat, one near it is pinned, the
//     rise/release cycles count only full swings (jitter at a line is none);
//     the nearest lane binds; the chart draws one line per run
//   3 tedium and novelty: presses that move nothing are dead; a day that
//     repeats an earlier day's presses is a repeat; repeated lines; the
//     dry-up day is the start of the final quiet stretch, a record still
//     busy at its end never dried; the browser log's dead taps
// and on real runs (separate processes, the shared harness): a branch that
// forces the policy's own option ends exactly where the unforced run did, a
// forced other option is the one taken, and the tension and tedium
// observers leave the whole saved state unchanged.
// Usage: node scripts/test-fun-tools.js
'use strict';
const path = require('path');
const cp = require('child_process');
const FT = require('./lib/fun-tools');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const J = JSON.stringify;
const V = (o) => Object.assign({ havenUp: 1, people: 10, bearerAlive: 0, food: 0.8, water: 90, hp: 100, pantry: 40000, prog: 30, rel: 20 }, o || {});
const thr = FT.branchThresholds([]);

// ---------------------------------------------------------------- 1. branching
{
  const chore = FT.classifyDecision({ a: V(), b: V({ pantry: 41000, food: 0.85 }), c: V({ rel: 21 }) }, thr);
  ok('1a every option converging (inside the smallest felt difference) is a chore', chore.cls === 'chore', J(chore));
  const fake = FT.classifyDecision({ a: V({ pantry: 50000, prog: 33 }), b: V(), c: V({ rel: 20.5 }) }, thr);
  ok('1b one option at least as good on every measure is a fake, and it is named', fake.cls === 'fake' && fake.dominant === 'a', J(fake));
  const real = FT.classifyDecision({ a: V({ pantry: 50000 }), b: V({ people: 11 }) }, thr);
  ok('1c a split with a tradeoff (food against a person) is real', real.cls === 'real' && J(real.differ) === J(['people', 'pantry']), J(real));
  const person = FT.classifyDecision({ a: V(), b: V({ people: 11 }) }, thr);
  ok('1d one more person is a difference (a fake here, not a chore)', person.cls === 'fake' && person.dominant === 'b', J(person));
  const noisy = FT.branchThresholds([{ pantry: 9000 }, { pantry: 11000 }, { pantry: 10000 }]);
  ok('1e the noise floor raises a threshold above the smallest felt difference', noisy.pantry === 10000 && noisy.people === 1, J(noisy));
  const inNoise = FT.classifyDecision({ a: V({ pantry: 48000 }), b: V() }, noisy);
  ok('1f a difference inside the noise floor is a chore', inNoise.cls === 'chore', J(inNoise));
  const one = FT.classifyDecision({ a: V(), b: null }, thr);
  ok('1g a single played option is unknown', one.cls === 'unknown' && one.played === 1, J(one));
  const rep = FT.branchReport([
    { day: 1, type: 'day', own: 'a', options: ['a', 'b'], results: { a: V(), b: V() } },
    { day: 1, type: 'day', own: 'a', options: ['a', 'b'], results: { a: V({ pantry: 50000 }), b: V({ people: 11 }) } },
    { day: 2, type: 'place', own: 'b', options: ['a', 'b'], results: { a: V({ prog: 35 }), b: V() } },
    { day: 2, type: 'place', own: 'b', options: ['a', 'b'], results: { a: V(), b: null } },
  ]);
  ok('1h the report tallies per day and per type, unknowns outside the shares', rep.perDay[1].realShare === 0.5 && rep.perDay[1].chore === 1 && rep.perType.place.fake === 1 && rep.perType.place.unknown === 1 && rep.perType.place.realShare === 0, J({ d: rep.perDay, t: rep.perType }));
  ok('1i the top fakes name the dominant option and whether the policy took it', rep.top.place.fakes[0].what === 'a/b -> a (not taken)', J(rep.top.place));
}

// ---------------------------------------------------------------- 2. tension
{
  const flat = FT.tensionShape([0.9, 0.95, 0.8, 0.9, 1, 0.85]);
  ok('2a a run far from trouble throughout is flat, with no cycle', flat.shape === 'flat' && flat.flat === 1 && flat.cycles === 0, J(flat));
  const pinned = FT.tensionShape([0.1, 0.2, 0.05, 0.3, 0.1, 0.0]);
  ok('2b a run near trouble most of the time is pinned', pinned.shape === 'pinned' && pinned.pinned >= 0.8, J(pinned));
  const waves = FT.tensionShape([0.9, 0.5, 0.2, 0.7, 0.9, 0.1, 0.4, 0.8, 0.15]);
  ok('2c full swings count: down to near trouble and back to far, twice', waves.cycles === 2 && waves.rises === 3 && waves.shape === 'waves', J(waves));
  const jitter = FT.tensionShape([0.5, 0.24, 0.3, 0.2, 0.35, 0.22, 0.5]);
  ok('2d jitter at the near line that never climbs back to far is no cycle', jitter.cycles === 0, J(jitter));
  const m = FT.margins({ food: 0.9, water: 100, hp: 100, havenDays: 7, fight: false, creature: true });
  ok('2e the margin is the nearest lane to trouble, and that lane binds', m.binding === 'threat' && m.margin === 0.5 && m.lanes.food === 0.867, J(m));
  const m2 = FT.margins({ food: 1, water: 100, hp: 100, havenDays: null, winterHave: null });
  ok('2f a lane with no reading is left out, not read as trouble', !('stores' in m2.lanes) && !('winter' in m2.lanes) && m2.margin === 1, J(m2));
  const runs = [{ seed: 1, policy: 'p', samples: [{ day: 1, part: 0, food: 1, water: 100, hp: 100 }, { day: 1, part: 2, food: 0.3, water: 90, hp: 100 }, { day: 2, part: 0, food: 1, water: 100, hp: 100 }] },
    { seed: 2, policy: 'p', samples: [{ day: 1, part: 0, food: 0.2, water: 100, hp: 100 }, { day: 2, part: 0, food: 0.2, water: 100, hp: 100 }] }];
  const rep = FT.tensionReport(runs).p;
  ok('2g the report counts shapes per run and the body lane alone', rep.runs === 2 && rep.shapes.pinned === 1 && rep.lanes.body.runs === 2, J(rep.shapes));
  const svg = FT.tensionSvg(runs, { title: 'x' });
  ok('2h the chart draws one thin line per run and one median line', (svg.match(/stroke-opacity="0.35"/g) || []).length === 2 && /stroke-width="2.5"/.test(svg) && svg.startsWith('<svg'), svg.slice(0, 80));
}

// ---------------------------------------------------------------- 3. tedium and novelty
{
  const P = (k, c) => ({ key: k, changed: c });
  const t = FT.tedium([
    { day: 1, presses: [P('a', true), P('b', true), P('c', false), P('d', true)], lines: ['hello', 'dusk'] },
    { day: 2, presses: [P('a', true), P('b', true), P('c', false), P('d', true)], lines: ['dusk', 'new'] },
    { day: 3, presses: [P('x', false), P('y', false)], lines: [] },
  ]);
  ok('3a presses that move nothing are dead; presses per change', t.deadPresses === 0.4 && t.pressesPerChange === 1.67, J({ d: t.deadPresses, p: t.pressesPerChange }));
  ok('3b a day repeating an earlier day\'s presses is a repeat day; its 3-grams repeat', t.repeatDay === 0.333 && t.per[1].repeatDay === true && t.per[1].repeat3 === 1 && t.per[2].repeatDay === false, J(t.per));
  ok('3c a line shown before is a repeated line', t.repeatLines === 0.25 && t.topLines[0].text === 'dusk', J({ r: t.repeatLines, top: t.topLines }));
  const n = FT.novelty([1, 2, 3, 4, 5, 6, 7, 8].map((d, i) => ({ day: d, new: { creature: [5, 4, 3, 2, 0, 0, 0, 0][i], item: [2, 2, 2, 2, 2, 2, 2, 2][i], line: [50, 50, 50, 50, 50, 50, 50, 50][i] } })));
  ok('3d the dry-up day is where the final quiet stretch starts (rolling mean under a third a day)', n.creature.dryUp === 7, J(n.creature));
  ok('3e a group still busy at the end of the record never dried up', n.item.dryUp === null && n.item.total === 16, J(n.item));
  const n2 = FT.novelty([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d, i) => ({ day: d, new: { place: [0, 0, 0, 3, 3, 3, 0, 0, 0, 0][i] } })));
  ok('3i a quiet start followed by new content is not the dry-up: only the final quiet stretch counts', n2.place.dryUp === 9, J(n2.place));
  ok('3f all content leaves the lines of text out', n.all.total === 30 && n.line.total === 400, J({ all: n.all.total, line: n.line.total }));
  const b = FT.browserTedium([
    { stage: '01', taps: 0, t: 0, map: [4, 4], me: [1, 1], kcal: 2000, td: {} },
    { stage: '02', taps: 2, t: 8, map: [4, 5], me: [1, 1], kcal: 1990, td: {} },
    { stage: '03', taps: 3, t: 8, map: [4, 5], me: [1, 1], kcal: 1990, td: {} },
    { stage: '04', taps: 5, t: 20, map: [4, 5], me: [2, 1], kcal: 1950, td: { card: true } },
  ]);
  ok('3g the browser log: a stage that moved nothing cost its taps for nothing', b.taps === 5 && b.changes === 2 && b.deadTaps === 1 && b.tapsPerChange === 2.5, J(b));
  const bw = FT.browserTedium({ log: [{ stage: '01', taps: 0, t: 0 }, { stage: '02', taps: 4, t: 0 }], taps: 4 });
  ok('3h the driver\'s own {log, taps} file reads the same way', bw.taps === 4 && bw.deadTaps === 4, J(bw));
}

// ---------------------------------------------------------------- real runs
const node = (args) => {
  const out = cp.execFileSync(process.execPath, args, { cwd: path.resolve(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
  return out.split('\n').filter(l => l.startsWith('{')).pop();
};
{
  const br = (spec) => JSON.parse(node([path.join(__dirname, 'fun-branch.js'), '__child', J(Object.assign({ seed: 91003, policy: 'playloop', horizon: 1 }, spec))]))['fun-branch'];
  const en = br({ mode: 'enum', days: 2 });
  const d = en.decisions.find(x => x.type === 'day' && x.options.length >= 3);
  ok('R1 the enumeration sees decisions with their options', !!d && en.decisions.length >= 3, J(en.decisions.slice(0, 3)));
  if (d) {
    const target = { k: d.k, day: d.day, type: d.type, own: d.own };
    const own = br({ mode: 'branch', target: Object.assign({ option: d.own }, target) });
    const at = en.samples.find(s => s.day >= d.day + 1) || en.final;
    const strip = (v) => { const c = Object.assign({}, v); delete c.ended; return J(c); };
    ok('R2 forcing the policy\'s own option replays the same run to the same dawn (identity)', own.at && own.at.match && strip(own.end) === strip(at), J({ own: own.end, at }));
    const other = d.options.find(o => o !== d.own && o !== 'stay');
    const alt = br({ mode: 'branch', target: Object.assign({ option: other }, target) });
    ok('R3 a forced other option is the one the observer saw taken', alt.at && alt.at.match && alt.applied && alt.taken === other, J({ other, taken: alt.taken, applied: alt.applied, why: alt.why }));
    const noise = br({ mode: 'branch', target: Object.assign({ option: d.own, noise: true }, target) });
    ok('R4 the noise run takes the policy\'s own option (other dice after it)', noise.at && noise.at.match && noise.taken === d.own, J({ taken: noise.taken }));
  }
  for (const tool of ['fun-tension', 'fun-tedium']) {
    const h = (obs) => JSON.parse(node([path.join(__dirname, tool + '.js'), '__child', J({ seed: 91004, policy: 'playloop', days: 3, observer: obs })]));
    const a = h(true), b = h(false);
    ok(`R5 ${tool}: the observer leaves the whole saved state unchanged, and records`, a.hash === b.hash && (a.samples || a.perDay).length > 0, a.hash + ' vs ' + b.hash);
  }
}
const FTn = require('./fun-tension');
ok('R6 the runners refuse the goal and confirmation seeds', FTn.FORBIDDEN(5001) && FTn.FORBIDDEN(50130) && FTn.FORBIDDEN(27016) && !FTn.FORBIDDEN(99101));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
