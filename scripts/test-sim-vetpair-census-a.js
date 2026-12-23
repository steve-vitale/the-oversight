// test-sim-vetpair-census-a: classifier proof on staged fixtures
// (every frozen prereg class + unclassified detection).
// NOTE: scripts/test-sim-vetpair-a.js already exists (prior
// VETPAIR lever proof, 863e84df4) — not overwritten.
'use strict';
const { classifySeed } = require('./vetpair-classify-a');
let pass = 0, fail = 0;
const eq = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log(`FAIL ${name}: got ${g} want ${w}`); } };
const ok = (name, cond) => eq(name, !!cond, true);
function row(day, over) {
  return Object.assign({ day, scholarVid: 'sch', roster: [
      { vid: 'sch', name: 'Scholar', dead: false },
      { vid: 'ana', name: 'Ana', dead: false },
      { vid: 'bo', name: 'Bo', dead: false }],
    livingVetIds: [], livingVetCount: 0, payableIds: [],
    capstoneVeterans: 0, capstonePayable: 0, readiness5Veterans: 0,
    seat: 'lesser', tableDone: false, rank: 'national',
    deedW4: 0, deedW5: 0, unlockedWaveDerived: 4, popAlive: 3 }, over || {});
}
function base(over) {
  return Object.assign({
    daily: [row(40), row(60), row(90, { tableDone: true })],
    fullpriceDaily: [{ day: 35, seat: 'lesser', rank: 'regional', deed: { w4: 0 }, unlockedWaveDerived: 4 },
      { day: 90, seat: 'lesser', rank: 'national', tableDone: true, deed: { w4: 0 }, unlockedWaveDerived: 4 }],
    waveKillLog: [], scholarVidsByDay: { 50: 'sch', 55: 'sch', 70: 'sch' },
    deaths: [], finalRoster: [{ vid: 'sch' }, { vid: 'ana' }, { vid: 'bo' }], endDay: 90,
  }, over || {});
}
const kill = (d, by, via, w) => ({ d, mid: 'herald', w: w || 4, by, via: via || 'companion' });
const pairRow = (day, over) => row(day, Object.assign({ livingVetIds: ['sch', 'ana'], livingVetCount: 2,
  payableIds: ['ana'], capstoneVeterans: 2, capstonePayable: 1, readiness5Veterans: 2, deedW4: 2 }, over || {}));

let c = classifySeed(base({
  daily: [row(40), pairRow(56), pairRow(90, { tableDone: true })],
  waveKillLog: [kill(50, 'sch', 'player'), kill(55, 'ana')],
}));
eq('pair-achieved class', c.class, 'pair-achieved');
eq('pair first day', c.pairFirstDay, 56); eq('pair days', c.pairDays, 2);
ok('pair payable short tag', c.tags.includes('pair-payable-short'));
ok('scholar killer tag', c.tags.includes('scholar-killer'));
ok('villager killer tag', c.tags.includes('villager-killer'));
ok('pair classified', !c.unclassified);

c = classifySeed(base({ waveKillLog: [kill(50, 'ana'), kill(95, 'bo')],
  daily: [row(40), row(90, { tableDone: true, livingVetIds: ['ana'], livingVetCount: 1, payableIds: ['ana'], capstoneVeterans: 1, capstonePayable: 1, readiness5Veterans: 1, deedW4: 1 })] }));
eq('window-truncated class', c.class, 'window-truncated-by-lesser-sat');

c = classifySeed(base({ daily: [row(40, { unlockedWaveDerived: null }), row(90, { tableDone: true, unlockedWaveDerived: null })],
  fullpriceDaily: [{ day: 35, seat: 'lesser', rank: 'regional', deed: { w4: 0 }, unlockedWaveDerived: null }] }));
eq('never-unlocked', c.class, 'wave4-never-unlocked');
eq('unlocked-never-faced', classifySeed(base()).class, 'wave4-unlocked-never-faced');
c = classifySeed(base({ daily: [row(40, { deedW4: 2 }), row(90, { tableDone: true, deedW4: 2 })] }));
eq('faced-no-kill', c.class, 'wave4-faced-no-kill');

c = classifySeed(base({ waveKillLog: [kill(50, null), kill(55, 'village_9_p1')] }));
eq('nonroster-only', c.class, 'kills-unattributed-or-nonroster-only');
eq('nonroster kills total', c.killsTotal, 2); eq('nonroster distinct', c.distinctKillers, 0);

c = classifySeed(base({ waveKillLog: [kill(50, 'ana')],
  deaths: [{ vid: 'ana', name: 'Ana', day: 70, cause: 'the wild' }],
  finalRoster: [{ vid: 'sch' }, { vid: 'bo' }] }));
eq('one-killer-only', c.class, 'one-killer-only');
eq('killer fate died', c.killers[0].fate, 'died');
eq('killer death cause', c.killers[0].deathCause, 'the wild');
eq('survived after kill', c.killers[0].survivedAfterFirstKillDays, 20);

c = classifySeed(base({ waveKillLog: [kill(50, 'ana'), kill(70, 'ana', 'companion', 5)] }));
eq('same-killer-repeat', c.class, 'same-killer-repeat');
eq('w5 kill counted', c.killsW5, 1); eq('distinct one', c.distinctKillers, 1);

c = classifySeed(base({ waveKillLog: [kill(50, 'ana'), kill(70, 'bo')],
  deaths: [{ vid: 'ana', name: 'Ana', day: 60, cause: 'combat' }],
  finalRoster: [{ vid: 'sch' }, { vid: 'bo' }] }));
eq('killers-died-before-pair', c.class, 'killers-died-before-pair');

c = classifySeed(base({ waveKillLog: [kill(50, 'ana'), kill(55, 'bo')] }));
eq('coexistence class', c.class, 'coexistence-not-counted');
ok('coexistence unexplained unclassified', c.unclassified);

c = classifySeed(base({ waveKillLog: [kill(50, 'ana'), kill(55, 'bo')],
  deaths: [{ vid: 'ana', name: 'Ana', day: 55, cause: 'combat' }],
  finalRoster: [{ vid: 'sch' }, { vid: 'bo' }] }));
eq('same-day death class', c.class, 'killers-died-before-pair');
ok('same-day classified', !c.unclassified);
// snapshot-gap: pair interval d55-56 contains no daily row (rows 40/60/90)
c = classifySeed(base({ waveKillLog: [kill(50, 'ana'), kill(55, 'bo')],
  deaths: [{ vid: 'ana', name: 'Ana', day: 56, cause: 'combat' }],
  finalRoster: [{ vid: 'sch' }, { vid: 'bo' }] }));
eq('snapshot-gap reason', c.reason, 'snapshot-gap-pair-interval');
ok('snapshot-gap classified', !c.unclassified);

c = classifySeed(base({ daily: [row(40, { livingVetCount: 1, livingVetIds: ['ana'], capstoneVeterans: 0, readiness5Veterans: 1 })] }));
ok('identity mismatch unclassified', c.unclassified);
eq('identity mismatch count', c.identityMismatch, 1);

ok('no rows unclassified', classifySeed({}).unclassified);
ok('row error unclassified', classifySeed(base({ daily: [{ day: 40, err: 'x' }] })).unclassified);

c = classifySeed(base({ waveKillLog: [kill(50, 'ana')] }));
eq('lesser priced day', c.lesserPricedDay, 35);
eq('sat day', c.satDay, 90);
ok('squeeze tag', c.tags.includes('first-kill-to-sat:40d'));
console.log(`test-sim-vetpair-census-a: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
