// test-sim-w5contact-a.js — proof for wave-5 supply-vs-contact
// census classifier (arm sim-w5contact-a). Pure unit checks
// over planted window facts + planted seed records, incl.
// broken controls: unclassifiable -> residual-unclassified.
// Usage: node scripts/test-sim-w5contact-a.js
'use strict';
const { classifyWindow, classifySeed, isSeek } = require('./w5contact-analyze-20261206');
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('ok', name); }
  else { fail++; console.log('FAIL', name, extra != null ? JSON.stringify(extra) : ''); }
}
function facts(over) {
  return Object.assign({ hasWindow: true, facedAtSit: 0,
    supplyAvailable: true, seeks: 0, evadeOnly: false,
    unlockedInWindow: true, supplyOutsideWindow: false }, over || {});
}
// 1. Planted no-supply, never unlocked.
let c = classifyWindow(facts({ supplyAvailable: false, unlockedInWindow: false }));
check('no-supply never-unlocked', c.primary === 'no-supply' &&
  c.subflags.includes('never-unlocked-in-window'), c);
// 2. Planted no-supply, unlocked but nothing spawned/cast.
c = classifyWindow(facts({ supplyAvailable: false, supplyOutsideWindow: true }));
check('no-supply unlocked-no-spawn', c.primary === 'no-supply' &&
  c.subflags.includes('unlocked-no-spawn-or-cast') &&
  c.subflags.includes('supply-only-outside-window'), c);
// 3. Planted supply-no-seek.
c = classifyWindow(facts({}));
check('supply-no-seek', c.primary === 'supply-no-seek', c);
// 4. Planted seek-no-contact.
c = classifyWindow(facts({ seeks: 2 }));
check('seek-no-contact', c.primary === 'seek-no-contact' && !c.subflags.length, c);
// 5. Seek-no-contact evade-only subflag.
c = classifyWindow(facts({ seeks: 1, evadeOnly: true }));
check('seek-no-contact evade-only', c.primary === 'seek-no-contact' &&
  c.subflags.includes('evade-only'), c);
// 6. Planted contact-insufficient (faced exactly 1).
c = classifyWindow(facts({ facedAtSit: 1, seeks: 3 }));
check('contact-insufficient', c.primary === 'contact-insufficient', c);
// 7. Contact-insufficient wins over no-supply/no-seek, subflags kept.
c = classifyWindow(facts({ facedAtSit: 1, supplyAvailable: false }));
check('contact-insufficient subflags', c.primary === 'contact-insufficient' &&
  c.subflags.includes('no-supply-in-window') &&
  c.subflags.includes('no-seek-in-window'), c);
// 8. Planted w5-deed-met is named other, not residual.
c = classifyWindow(facts({ facedAtSit: 2 }));
check('w5-deed-met named', c.primary === 'other-named:w5-deed-met', c);
// 9. BROKEN CONTROL: missing window -> residual-unclassified.
c = classifyWindow(facts({ hasWindow: false }));
check('unclassifiable -> residual', c.primary === 'residual-unclassified', c);
// 10. BROKEN CONTROL: missing faced count -> residual.
c = classifyWindow(facts({ facedAtSit: null }));
check('snapshot-less -> residual', c.primary === 'residual-unclassified', c);
// 11. isSeek: plan-target w5 / needWave 5 / monster-at-target w5 only.
check('isSeek plan target', isSeek({ launched: true, planTargetWave: 5 }));
check('isSeek needWave', isSeek({ launched: true, planNeedWave: 5 }));
check('isSeek monster at target', isSeek({ launched: true, monsterWaveAtTarget: 5 }));
check('generic launch not seek', !isSeek({ launched: true, planTargetWave: 4, planNeedWave: 4, monsterWaveAtTarget: 3 }));
check('unlaunched not seek', !isSeek({ launched: false, planTargetWave: 5 }));
// 12. Planted seed record end-to-end: supply in window, generic
// launches only -> supply-no-seek; window bounds honored
// (w5 spawn before offer does not count as window supply,
// but census alive day in window does).
function price(w5) {
  return { day: 95, rank: 'national',
    deed: { ok: false, w: [5, 5, 4, 3, w5], contestsN: 3, crisesN: 3,
      scale: true, stageOk: true, foodDeeds: true },
    ladder: { stage: 3, peakStage: 3, counted: 40, nationalCounted: 50 },
    capstoneDelivered: null,
    capstone: { military_tribute: { ready: false, veterans: 1, payable: 1 },
      trade_charter: { ready: false }, feast_embassy: { ready: false } } };
}
function dailyRow(day, seat, w5aliveN, unlocked) {
  return { day, scaleRank: 'national', nationalLive: true,
    seat: { seat }, price: price(0),
    pg: { tableDone: false },
    w5: { unlockedWave: unlocked, w5alive: Array.from({ length: w5aliveN }, () => ({ id: 'x' })),
      facedW5: [], slainW5: {}, lastSeenW5: {}, knowW5Holders: 0,
      planTargetW5: 0, plans: [], poolW5: ['a', 'b'] } };
}
const seedRec = { seed: 1, gameDays: 95, endReason: 'won', won: true,
  villageLost: false, maxWave: 5, tableDone: true,
  ctx: { sitverbSeatKind: 'lesser', sitverbSeatDay: 95, sitverbPath: 'beloved' },
  daily: [dailyRow(40, 'lesser', 0, 4), dailyRow(60, 'lesser', 1, 5), dailyRow(95, 'lesser', 0, 5)],
  sitAttempts: [{ day: 95, before: price(0), ret: { ok: true } }],
  spawns: [{ day: 30, id: 'pre', wave: 5 }], casts: [],
  expeditionsEv: [
    { day: 70, vid: 'a', launched: true, planTargetWave: 4, planNeedWave: 4, monsterWaveAtTarget: null },
    { day: 71, vid: 'b', launched: false, planTargetWave: 5 }],
  deedFights: [], fieldFightsEv: [], killsEv: [], deaths: [],
  doorWalks: [{ sitterName: 'Test' }], calls: {}, says: [], instrumentErrors: [] };
let r = classifySeed(seedRec);
check('planted seed supply-no-seek', r.primary === 'supply-no-seek' &&
  r.supplyAvailable && r.supplyCensusDays === 1 && r.seeksWin === 0 &&
  r.genericLaunchesWin === 1 && r.unlockDay === 60, r);
// 13. Same record with a w5-directed launch -> seek-no-contact.
const seedRec2 = JSON.parse(JSON.stringify(seedRec));
seedRec2.expeditionsEv.push({ day: 72, vid: 'c', launched: true, tx: 1, ty: 1,
  planTarget: 'the_editor', planTargetWave: 5, monsterWaveAtTarget: null, nearestW5Dist: 3 });
r = classifySeed(seedRec2);
check('planted seed seek-no-contact', r.primary === 'seek-no-contact' && r.seeksWin === 1, r);
// 14. Same record, no alive census day + spawn only pre-offer -> no-supply.
const seedRec3 = JSON.parse(JSON.stringify(seedRec));
seedRec3.daily[1].w5.w5alive = [];
r = classifySeed(seedRec3);
check('planted seed no-supply window bounds', r.primary === 'no-supply' &&
  r.subflags.includes('unlocked-no-spawn-or-cast') &&
  r.subflags.includes('supply-only-outside-window'), r);
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
