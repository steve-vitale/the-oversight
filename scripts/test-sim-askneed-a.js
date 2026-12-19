// test-sim-askneed-a.js — proof for need-screened
// ASKSWEEP+ASKGATE re-test (arm sim-askneed-a):
// selection rule (d/e/f) incl. old-code-fails control
// (vets>=2 binding village askscreen selects, askneed
// rejects), flags exactness on CAP-default-ON
// substrate, identity, judge bars. Selection fixtures
// are census-shaped (daily gate rows as driver emits);
// encounter-gear staging applies to game fixtures —
// this arm changes zero src, so no game fixture.
// Usage: node scripts/test-sim-askneed-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'askneed-analyze-20261219'));
const DR = require(path.join(__dirname, 'askneed-driver-20261219'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

// Census-shaped control seed: 10 consecutive binding
// dawns (d40-49), never-launch, addressable census
// note each binding dawn. opts bend one term at a time.
function seedJson(opts) {
  opts = opts || {};
  const daily = [];
  for (let day = 1; day <= 60; day++) {
    const binding = day >= 40 && day <= 49;
    daily.push({ day, nationalLive: opts.national !== false,
      seat: null, w5: { facedW5: [] },
      gate: { day, w4KillersLiving: opts.vets != null ? opts.vets : 1,
        unlockedWave: opts.unlocked != null ? opts.unlocked : 4,
        standing: { total: 300, war: 200,
          diplomacy: opts.diplomacy != null ? opts.diplomacy : 50,
          plenty: 50 },
        capped: 300, gated: 300, peak: 4, t5: 200,
        ledgerPts: { 4: 5 }, engaged: { 4: 3 },
        rd5: { ready: false, veterans: opts.vets != null ? opts.vets : 1,
          short: binding ? ['veterans'] : [] },
        defer5: { deferred: binding, grandfathered: false } } });
  }
  return { seed: 1, leg: 'control', gameDays: 60, won: false,
    villageLost: false, endReason: 'horizon', daily,
    sitAttempts: [], unlockBeats: [], deaths: [], says: [],
    instrumentErrors: [], havenTickByDay: {},
    launchCensus: { calls: 10, log: daily.filter(d =>
      d.day >= 40 && d.day <= 49).map(d =>
      ({ day: d.day, code: opts.code || 'no-initiator' })) },
    stats: { vetaskLaunches: opts.launches || 0 },
    flags: null };
}

ok('need village selected (vets1 binding, wave4, diplomacy>0)', () => {
  const r = AN.classify(seedJson());
  assert.strictEqual(r.askscreenSelected, true);
  assert.strictEqual(r.maxConsecNeedBinding, 10);
  assert.strictEqual(r.selected, true);
});
ok('OLD-CODE-FAILS: vets>=2 binding rejected (askscreen selects)', () => {
  const r = AN.classify(seedJson({ vets: 2 }));
  assert.strictEqual(r.askscreenSelected, true);
  assert.strictEqual(r.maxConsecNeedBinding, 0);
  assert.strictEqual(r.selected, false);
});
ok('wave5-released rejected even with need stretch', () => {
  const r = AN.classify(seedJson({ unlocked: 5 }));
  assert.strictEqual(r.wave5Released, true);
  assert.strictEqual(r.selected, false);
});
ok('diplomacy-bound national-miss rejected (276113 class)', () => {
  const r = AN.classify(seedJson({ national: false, diplomacy: 0 }));
  assert.strictEqual(r.diplomacyBound, true);
  assert.strictEqual(r.selected, false);
});
ok('national with diplomacy 0 stays eligible', () => {
  const r = AN.classify(seedJson({ national: true, diplomacy: 0 }));
  assert.strictEqual(r.diplomacyBound, false);
  assert.strictEqual(r.selected, true);
});
ok('national-miss with diplomacy>0 stays eligible', () => {
  const r = AN.classify(seedJson({ national: false, diplomacy: 10 }));
  assert.strictEqual(r.selected, true);
});
ok('launched / heard-none-only villages not selected', () => {
  assert.strictEqual(AN.classify(seedJson({ launches: 1 })).selected, false);
  assert.strictEqual(
    AN.classify(seedJson({ code: 'heard-none' })).selected, false);
  assert.strictEqual(
    AN.classify(seedJson({ code: 'pool-none' })).selected, false);
});
ok('driver flags: CAP trio + opt-ins unset, legs exact', () => {
  for (const leg of ['control', 'treatment', 'equiv', 'gatealone']) {
    process.env.CAPSPEND = '0'; process.env.ASKATWARM = '1';
    DR.setFlags(leg);
    for (const k of ['CAPSPEND', 'CAPRESERVE', 'CAPDAMP',
      'ASKATWARM', 'LEADRESTRAINT', 'OPINIONWARM', 'HEALHANDS'])
      assert.strictEqual(process.env[k], undefined, leg + ' ' + k);
    assert.strictEqual(process.env.ASKSWEEP,
      leg === 'treatment' ? '1' : '0');
    assert.strictEqual(process.env.ASKGATE,
      (leg === 'treatment' || leg === 'gatealone') ? '1' : '0');
    assert.strictEqual(process.env.LAUNCHCENSUS,
      leg === 'equiv' ? '0' : '1');
  }
});
function flags(leg) {
  const f = { launchcensus: leg === 'equiv' ? '0' : '1',
    asksweep: leg === 'treatment' ? '1' : '0',
    askgate: (leg === 'treatment' || leg === 'gatealone') ? '1' : '0',
    vetask: null, seekcontact: null, signweight: null,
    seekdecay: null, capvoice: null, capvoicetruth: null,
    capspend: null, capreserve: null, capdamp: null,
    askatwarm: null, leadrestraint: null, opinionwarm: null,
    healhands: null, fragilefloor: '0', chartercourt: '0',
    tradepeer: '0', vetpair: null, soleshort: '0',
    w5seek: null, deedparty: null, meetsupply: null,
    signscholar: null, firstcontact: null, holderbypass: null,
    askvoice: null, initstamp: null, signlaunch: '0',
    compwide: '0', holdersucc: '0', rangerstamp: '0',
    fragilesweep: '0', windowrestraint: '0', vetseek: '0',
    vettrick: '0', vetreengage: '0' };
  return f;
}
ok('flagsExact: CAP null passes, CAP=0 pin fails (substrate guard)', () => {
  assert.strictEqual(AN.flagsExact([{ flags: flags('control') }], 'control'), true);
  assert.strictEqual(AN.flagsExact([{ flags: flags('treatment') }], 'treatment'), true);
  const pinned = flags('control'); pinned.capspend = '0';
  assert.strictEqual(AN.flagsExact([{ flags: pinned }], 'control'), false);
  const warm = flags('control'); warm.askatwarm = '1';
  assert.strictEqual(AN.flagsExact([{ flags: warm }], 'control'), false);
});
ok('identity: equiv strip-census exact, gatealone exact, diff fails', () => {
  const c = seedJson(); c.flags = flags('control');
  const e = JSON.parse(JSON.stringify(c));
  e.leg = 'equiv'; e.flags = flags('equiv'); delete e.launchCensus;
  assert.strictEqual(AN.identityCheck(c, e, true), true);
  const g = JSON.parse(JSON.stringify(c));
  g.leg = 'gatealone'; g.flags = flags('gatealone');
  assert.strictEqual(AN.identityCheck(c, g, false), true);
  const d = JSON.parse(JSON.stringify(c)); d.gameDays = 61;
  assert.strictEqual(AN.identityCheck(c, d, false), false);
});
ok('judge: breadth miss fails even when launches pass (askscreen shape)', () => {
  const mk = (seed, launches, contacts) => {
    const j = seedJson({ launches });
    j.seed = seed; j.flags = flags(launches ? 'treatment' : 'control');
    j.stats.vetaskContacts = contacts || 0;
    return AN.classify(j);
  };
  const control = [1, 2, 3, 4, 5, 6, 7, 8].map(s => mk(s, 0));
  // 5 launches concentrated on 2 villages: never 8->6.
  const treat = [mk(1, 1, 1), mk(2, 4, 4), mk(3, 0), mk(4, 0),
    mk(5, 0), mk(6, 0), mk(7, 0), mk(8, 0)];
  treat.forEach(r => { r.flags = flags('treatment'); });
  const v = AN.judgeLever(control, treat, 'pilot');
  assert.strictEqual(v.bars.launches, true);
  assert.strictEqual(v.bars.neverLaunch, false);
  assert.strictEqual(v.verdict, 'NO-GO');
  const treat3 = [mk(1, 1, 1), mk(2, 1, 1), mk(3, 1, 1), mk(4, 0),
    mk(5, 0), mk(6, 0), mk(7, 0), mk(8, 0)];
  treat3.forEach(r => { r.flags = flags('treatment'); });
  assert.strictEqual(AN.judgeLever(control, treat3, 'pilot').verdict, 'GO');
});
console.log(pass + '/' + pass + ' askneed proof checks pass');
