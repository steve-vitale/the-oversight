// test-sim-wave5gate-a.js — proof for wave-5 unlock census
// (arm sim-wave5gate-a): flag pinning, classifier exhaustive
// on staged fixtures (every terminal class + residual),
// component/capped math vs standing.js on staged state,
// gate census non-perturbation (no state mutation, no RNG).
// Usage: node scripts/test-sim-wave5gate-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'wave5gate-analyze-20261212'));
const DR = require(path.join(__dirname, 'wave5gate-driver-20261212'));
const { loadGame, setupGame, quietLog } =
  require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777401', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

// gate row fixture: w3 met by default (day 60, ledger2 5)
function grow(over) {
  const o = over || {};
  const war = o.war != null ? o.war : 50;
  const dip = o.diplomacy != null ? o.diplomacy : 34;
  const plenty = o.plenty != null ? o.plenty : 40;
  const total = war + dip + plenty;
  const capped = war + dip + Math.min(plenty, 100);
  return {
    day: o.day != null ? o.day : 60,
    standing: { total, war, diplomacy: dip, plenty,
      warPts: war / 25, links: dip / 34, feasts: plenty / 20 },
    capped, gated: o.gated != null ? o.gated : Math.min(capped, 199),
    peak: 4, ledgerPts: { 1: 5, 2: o.ledger2 != null ? o.ledger2 : 5,
      3: 2, 4: 0, 5: 0 },
    engaged: { 3: 2, 4: o.engaged4 != null ? o.engaged4 : 1, 5: 0 },
    rd5: { ready: !!o.rd5ready, armored: 4, armed: 6, tricks: 3,
      veterans: o.rd5ready ? 2 : 1,
      short: o.rd5ready ? [] : ['veterans'], demand: null },
    defer5: { deferred: capped >= 200 && !o.rd5ready, grandfathered: false },
    bar2: 5, dayFloor: 25, t4: 100, t5: 200,
    unlockedWave: o.uw != null ? o.uw : 4,
    scaleRank: 'regional', nationalLive: false,
    linksTotal: 2, linksSeasoned: 1, linksRegional: 1,
    feastLogN: plenty / 20, feastMajorN: plenty / 20,
    w4KillersLiving: 1, w4KillersAll: 1,
  };
}

(async () => {
  ok('flags: every stack flag pinned 0, INITSTAMP unset, substrate exact', () => {
    DR.setFlags();
    for (const k of ['W5SEEK', 'MEETSUPPLY', 'SIGNSCHOLAR', 'SIGNLAUNCH',
      'FIRSTCONTACT', 'HOLDERBYPASS', 'DEEDPARTY', 'HOLDERSUCC',
      'RANGERSTAMP', 'FRAGILESWEEP', 'WINDOWRESTRAINT'])
      assert.strictEqual(process.env[k], '0', k);
    assert.strictEqual(process.env.INITSTAMP, undefined);
    assert.strictEqual(process.env.COURT_SHAPE, 'host');
    assert.strictEqual(process.env.DOORCHOICE, '1');
  });
  ok('class A unlocked (census row + beat fallback)', () => {
    const a = AN.classifyGate([grow({ uw: 5, war: 125, diplomacy: 68, plenty: 20, gated: 213 })], {});
    assert.strictEqual(a.cls, 'A-unlocked');
    assert.strictEqual(a.unlockDay, 60);
    const b = AN.classifyGate([grow({})], { unlockBeatDay: 61 });
    assert.strictEqual(b.cls, 'A-unlocked');
    assert.strictEqual(b.unlockDay, 61);
  });
  ok('class D-w3 (ledger2 short all rows)', () => {
    const r = AN.classifyGate([grow({ ledger2: 2, war: 125, diplomacy: 68, plenty: 20 })], {});
    assert.strictEqual(r.cls, 'D-w3');
  });
  ok('class B1 readiness-held (capped>=200, faced, rd5 short veterans)', () => {
    const r = AN.classifyGate([grow({ war: 100, diplomacy: 68, plenty: 40 })], {});
    assert.strictEqual(r.cappedMax, 208);
    assert.strictEqual(r.cls, 'B1-readiness-held');
    assert.deepStrictEqual(r.rd5ShortAtMax, ['veterans']);
    assert.strictEqual(r.defer5Days, 1);
  });
  ok('class B2 plenty-cap-held (raw>=200, capped<200, faced)', () => {
    const r = AN.classifyGate([grow({ war: 25, diplomacy: 34, plenty: 160 })], {});
    assert.strictEqual(r.rawMax, 219);
    assert.strictEqual(r.cappedMax, 159);
    assert.strictEqual(r.cls, 'B2-plenty-cap-held');
    assert.strictEqual(r.capBindDays, 1);
  });
  ok('class C w4-never-faced (capped-met and cap-held subs)', () => {
    const a = AN.classifyGate([grow({ war: 100, diplomacy: 68, plenty: 40, engaged4: 0 })], {});
    assert.strictEqual(a.cls, 'C-w4-never-faced');
    assert.strictEqual(a.sub, 'capped-met');
    const b = AN.classifyGate([grow({ war: 25, diplomacy: 34, plenty: 160, engaged4: 0 })], {});
    assert.strictEqual(b.cls, 'C-w4-never-faced');
    assert.strictEqual(b.sub, 'cap-held');
  });
  ok('class B standing-short (faced, raw<200, shortfall priced)', () => {
    const r = AN.classifyGate([grow({})], {});
    assert.strictEqual(r.cls, 'B-standing-short');
    assert.strictEqual(r.cappedMax, 124);
    assert.strictEqual(r.shortfall, 76);
  });
  ok('class D both-incomplete (raw<200, never faced)', () => {
    const r = AN.classifyGate([grow({ engaged4: 0 })], {});
    assert.strictEqual(r.cls, 'D-both-incomplete');
  });
  ok('residual: no census + capped/faced/ready contradiction', () => {
    assert.strictEqual(AN.classifyGate([], {}).cls, 'residual');
    assert.strictEqual(AN.classifyGate([null, {}], {}).cls, 'residual');
    const r = AN.classifyGate([grow({ war: 100, diplomacy: 68, plenty: 40, rd5ready: true })], {});
    assert.strictEqual(r.cls, 'residual');
    assert.ok(/ready/.test(r.residualWhy));
  });
  ok('precedence exhaustive: every fixture exactly one known class', () => {
    const cases = [
      grow({ uw: 5 }), grow({ ledger2: 0 }),
      grow({ war: 100, diplomacy: 68, plenty: 40 }),
      grow({ war: 25, diplomacy: 34, plenty: 160 }),
      grow({ war: 100, diplomacy: 68, plenty: 40, engaged4: 0 }),
      grow({}), grow({ engaged4: 0 }), grow({ war: 200, diplomacy: 0, plenty: 0 }),
    ];
    for (const c of cases) {
      const r = AN.classifyGate([c], {});
      assert.ok(AN.CLASSES.includes(r.cls), r.cls);
    }
    // war-only 200 faced unready = B1, not B
    assert.strictEqual(AN.classifyGate([cases[7]], {}).cls, 'B1-readiness-held');
  });
  ok('verdict bars: residual/contact/flags bite', () => {
    const mk = cls => ({ seed: 1, gameDays: 90, censusDays: 90,
      expectedDays: 90, gate: { cls, usableRows: 90, shortfall: 10,
        rawMax: 190, cappedMax: 190, rd5ShortDays: {}, capBindDays: 0,
        defer5Days: 0, atMax: { standing: { war: 0, diplomacy: 0, plenty: 0 } } },
      flags: { w5seek: '0', deedparty: '0', meetsupply: '0', signscholar: '0',
        firstcontact: '0', holderbypass: '0', signlaunch: '0', holdersucc: '0',
        rangerstamp: '0', fragilesweep: '0', windowrestraint: '0', initstamp: null },
      initStamps: 0, sweeps: 0, deedpartyLaunches: 0, holderBypassTicks: 0,
      national: true, sat: true, fullEver: false, won: true, wave4: true,
      wave5: cls === 'A-unlocked', lost: false, starvation: 0,
      personDeaths: 5, monsterDeaths: 70, peopleCauses: {}, errors: 0 });
    const good = Array.from({ length: 16 }, (_, i) =>
      mk(i < 9 ? 'B-standing-short' : 'A-unlocked'));
    assert.strictEqual(AN.verdict(good, 16).verdict, 'GO');
    const noContact = Array.from({ length: 16 }, () => mk('A-unlocked'));
    assert.strictEqual(AN.verdict(noContact, 16).verdict, 'INSUFFICIENT-DATA');
    const resid = good.slice(); resid[0] = mk('residual');
    assert.strictEqual(AN.verdict(resid, 16).verdict, 'NO-GO');
    const badFlags = good.slice(); badFlags[0] = mk('B-standing-short');
    badFlags[0].flags = Object.assign({}, badFlags[0].flags, { w5seek: '1' });
    assert.strictEqual(AN.verdict(badFlags, 16).verdict, 'NO-GO');
  });
  await aok('staged state: components sum, capped math = standingPlentyCappedTotal, gate census pure', async () => {
    DR.setFlags();
    const { Game } = await loadGame({ seed: SEED, mode: 'wave5gate-proof' });
    await quietLog(async () => { await setupGame(Game); });
    // stage plenty past the cap: 8 major feasts = 160 plenty
    Game.state.feastLog = Array.from({ length: 8 },
      () => ({ quality: 1, day: 1 }));
    const s = Game.villageStanding();
    assert.strictEqual(s.plenty, 160, JSON.stringify(s));
    assert.strictEqual(s.total, s.war + s.diplomacy + s.plenty);
    assert.strictEqual(s.war, s.warPts * 25);
    assert.strictEqual(s.diplomacy, s.links * 34);
    const cappedMine = s.war + s.diplomacy + Math.min(s.plenty, 100);
    assert.strictEqual(Game.standingPlentyCappedTotal(), cappedMine);
    // gate census non-perturbation: state + RNG untouched
    const snap = { unlock: DR.unlockCensus(Game, { standing: 0 }),
      w5: { unlockedWave: 4 }, unlockedWave: 4,
      scaleRank: 'village', nationalLive: false };
    const before = JSON.stringify(Game.state);
    let draws = 0;
    const origRandom = Math.random;
    Math.random = function () { draws++; return origRandom(); };
    let gate;
    try { gate = DR.gateCensus(Game, snap); } finally { Math.random = origRandom; }
    assert.strictEqual(draws, 0, 'gate census drew RNG');
    assert.strictEqual(JSON.stringify(Game.state), before,
      'gate census mutated state');
    assert.strictEqual(gate.standing.plenty, 160);
    assert.strictEqual(gate.capped, cappedMine);
    assert.strictEqual(gate.feastMajorN, 8);
    assert.ok(gate.rd5 && Array.isArray(gate.rd5.short));
    console.log('  staged standing ' + JSON.stringify(s) +
      ' capped ' + cappedMine + ' rd5short ' +
      JSON.stringify(gate.rd5.short));
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
