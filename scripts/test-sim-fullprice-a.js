// test-sim-fullprice-a: classifier proof on staged fixtures.
'use strict';
const { blockingTerms, classifyVillage } = require('./fullprice-classify-a');
let pass = 0, fail = 0;
const eq = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; } else { fail++; console.log(`FAIL ${name}: got ${g} want ${w}`); } };
const ok = (name, cond) => eq(name, !!cond, true);
function row(over) {
  const base = { day: 90, rank: 'global', seat: 'lesser', tableDone: false, won: false,
    deed: { ok: false, waves: false, contests: true, crises: true, scale: true, stageOk: true,
      foodDeeds: true, stage: 3, w1: 6, w2: 6, w3: 5, w4: 3, w5: 0, contestsN: 4, crisesN: 4, rank: 'global' },
    ladder: { stage: 3, peakStage: 3, counted: 44 },
    capstones: { military_tribute: { ready: false, reason: 'delivered', delivered: 'military_tribute' },
      trade_charter: { ready: false, reason: 'delivered' }, feast_embassy: { ready: false, reason: 'delivered' } },
    delivered: 'military_tribute', unlockedWaveDerived: 4,
    standing: { gatedDerived: 199 } };
  const r = Object.assign(base, over || {});
  r.blocking = blockingTerms(r); return r;
}
// r378 shape: tribute delivered, global, lesser priced, full not priced (w5 deed short)
const r378 = [row({ day: 60 }), row({ day: 90 }), row({ day: 120, tableDone: true, won: true })];
eq('r378 blocking terms', r378[0].blocking, ['deed-w5-short', 'wave5-locked', 'wave5-unfaced']);
const c1 = classifyVillage(r378);
eq('r378 verdict dominant', c1.verdict, 'deed-w5-short');
ok('r378 eligible', c1.eligible); ok('r378 classified', !c1.unclassified);
eq('r378 stall199', c1.stall199Days, 3); eq('r378 delivered kind', c1.delivered.kind, 'military_tribute');
// full priced + sat: all terms met
const full = row({ seat: 'full', unlockedWaveDerived: 5,
  deed: { ok: true, waves: true, contests: true, crises: true, scale: true, stageOk: true, foodDeeds: true, stage: 3, w1: 5, w2: 5, w3: 4, w4: 3, w5: 2, contestsN: 3, crisesN: 3, rank: 'national' },
  standing: { gatedDerived: 210 } });
eq('full blocking empty', full.blocking, []);
const c2 = classifyVillage([full, row({ day: 95, seat: 'full', tableDone: true, won: true, unlockedWaveDerived: 5, deed: full.deed, standing: { gatedDerived: 210 } })]);
eq('full sat verdict', c2.verdict, 'priced-full-sat');
// bundle incomplete naming
const bundle = row({ delivered: null, capstones: {
  military_tribute: { ready: false, reason: 'veterans-short', veterans: 1, payable: 1, need: 2 },
  trade_charter: { ready: false, reason: 'no-sealed-charter', charteredLinks: 0 },
  feast_embassy: { ready: false, reason: 'no-bundle-feast', bundle: false } } });
ok('bundle tribute term', bundle.blocking.includes('bundle-incomplete:military_tribute:veterans-short'));
ok('bundle feast term', bundle.blocking.includes('bundle-incomplete:feast_embassy:no-bundle-feast'));
ok('capstone undelivered term', bundle.blocking.includes('capstone-undelivered'));
// ready but undelivered (delivery/policy gap)
const ready = row({ delivered: null, capstones: {
  military_tribute: { ready: true, reason: 'ready', veterans: 2, payable: 2 },
  trade_charter: { ready: false, reason: 'no-sealed-charter' },
  feast_embassy: { ready: false, reason: 'no-bundle-feast' } } });
ok('ready-undelivered term', ready.blocking.includes('capstone-ready-undelivered:military_tribute'));
// ladder + scale short
const lad = row({ rank: 'regional', ladder: { stage: 2, peakStage: 2, counted: 31 },
  deed: { ok: false, contests: true, crises: true, scale: false, stageOk: true, foodDeeds: true, w1: 5, w2: 5, w3: 4, w4: 3, w5: 2, contestsN: 3, crisesN: 3, rank: 'regional' },
  unlockedWaveDerived: 5 });
ok('ladder-peak-short', lad.blocking.includes('ladder-peak-short'));
ok('deed-scale-short', lad.blocking.includes('deed-scale-short'));
// unclassified detection: seat not full but no blocking terms (instrument gap)
const gap = row({ seat: 'lesser', unlockedWaveDerived: 5,
  deed: { ok: true, scale: true, stageOk: true, foodDeeds: true, w1: 5, w2: 5, w3: 4, w4: 3, w5: 2, contestsN: 3, crisesN: 3, rank: 'global' } });
eq('gap blocking empty', gap.blocking, []);
ok('gap unclassified', classifyVillage([gap]).unclassified);
// missing fields + no rows
ok('missing fields unclassified', blockingTerms({ day: 1 })[0].startsWith('unclassified'));
ok('no rows unclassified', classifyVillage([]).unclassified);
// never-eligible still classified
const never = row({ rank: 'village', seat: 'none', delivered: null,
  deed: { ok: false, scale: false, stageOk: false, foodDeeds: false, w1: 2, w2: 0, w3: 0, w4: 0, w5: 0, contestsN: 0, crisesN: 1, rank: 'village' },
  ladder: { stage: 0, peakStage: 0, counted: 3 }, unlockedWaveDerived: null,
  capstones: { military_tribute: { ready: false, reason: 'veterans-short' },
    trade_charter: { ready: false, reason: 'no-sealed-charter' },
    feast_embassy: { ready: false, reason: 'no-bundle-feast' } } });
const c3 = classifyVillage([never]);
ok('never-eligible verdict', c3.verdict.startsWith('never-eligible:'));
ok('never-eligible classified', !c3.unclassified);
console.log(`test-sim-fullprice-a: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
