// test-courtprice-b.js — proof for national-cost
// separation measurement (arm sim-courtprice-b).
// Prereg: evidence/2026-12-18/sim-courtprice-b-prereg.md.
// Zero src/js, zero policy edits: this proves the
// instrument (bands, extension rule, mechanism pricing,
// flag discipline, broken controls), not the game.
// Usage: node scripts/test-courtprice-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const A = require(path.join(__dirname, 'analyze-courtprice-b'));
const DRV = require(path.join(__dirname, 'courtprice-b-driver'));

let pass = 0;
function ok(name, f) { f(); pass++; console.log('ok ' + pass + ' - ' + name); }

ok('driver flag discipline: sole delta OPINIONWARM', () => {
  DRV.setFlags('control');
  assert.strictEqual(process.env.TRADEPEER, '1');
  assert.strictEqual(process.env.CHARTERCOURT, '1');
  assert.strictEqual(process.env.COURTWARM, '1');
  assert.strictEqual(process.env.OPINIONWARM, undefined);
  DRV.setFlags('treatment');
  assert.strictEqual(process.env.OPINIONWARM, '1');
  assert.strictEqual(process.env.TRADEPEER, '1');
  DRV.setFlags('control');
  assert.strictEqual(process.env.OPINIONWARM, undefined);
});

ok('decision band edges frozen', () => {
  assert.strictEqual(A.band(-3, -1), 'COST-CONFIRMED');
  assert.strictEqual(A.band(-3, 0), 'INCONCLUSIVE');
  assert.strictEqual(A.band(-2, -2), 'INCONCLUSIVE');
  assert.strictEqual(A.band(-1, -3), 'NOISE/CEILING');
  assert.strictEqual(A.band(1, 0), 'NOISE/CEILING');
});

const flags = leg => ({ tradepeer: '1', chartercourt: '1', courtwarm: '1',
  courtprice: leg === 'treatment' ? '1' : null, vetask: null, vetpair: null,
  soleshort: '0', w5seek: null, deedparty: null, meetsupply: null,
  signscholar: null, firstcontact: null, holderbypass: null, askvoice: null,
  initstamp: null, signlaunch: '0', compwide: '0', holdersucc: '0',
  rangerstamp: '0', fragilesweep: '0', windowrestraint: '0', vetseek: '0',
  vettrick: '0', vetreengage: '0' });
const rec = (leg, over) => Object.assign({
  seed: 277101, leg, gameDays: 100, endReason: 'won', won: true,
  villageLost: false, flags: flags(leg), stats: {},
  sitAttempts: [{ day: 95, ret: { ok: true } }],
  daily: [{ day: 90, nationalLive: true,
    gate: { day: 90, standing: { total: 250 }, unlockedWave: 5,
      capped: 250, gated: 250, t5: 200, engaged: { 4: 1 },
      ledgerPts: { 2: 9 }, bar2: 5, dayFloor: 25 },
    seat: { seat: 'full' }, w5: { facedW5: [] },
    trade: { bonds: 0, seasoned: 0, chartered: 0, charterReady: false,
      eligible: [], rank: 'regional', leadLinks: 2, villages: [],
      bondList: [] } }],
  ctx: {}, calls: { proposeTrade: [] }, says: [], deaths: [],
  instrumentErrors: [], unlockBeats: [{ wave: 5, day: 80 }],
}, over || {});

ok('extension earned despite national collapse (GATE+SENSE only)', () => {
  const c = Array.from({ length: 8 }, () => A.classify(rec('control')));
  const t = Array.from({ length: 8 }, () => {
    const j = rec('treatment'); j.daily[0].nationalLive = false;
    return A.classify(j);
  });
  const v = A.judge(c, t, 8);
  assert.strictEqual(v.nationalDelta, -8);
  assert.strictEqual(v.pilotExtend, true);
});

ok('broken controls stop extension: sense + gate', () => {
  const c = Array.from({ length: 8 }, () => A.classify(rec('control')));
  const tSense = Array.from({ length: 8 }, (_, i) => {
    const j = rec('treatment');
    if (i === 0) j.ctx = { courtWarmLog: [{ day: 10, id: 'a',
      opinionBefore: 0, opinionAfter: 5, arrived: true, giftKcal: 0,
      studied: true, trustAtStudy: 2, trustAfter: 12 }] };
    return A.classify(j);
  });
  assert.strictEqual(A.judge(c, tSense, 8).pilotExtend, false);
  const tGate = Array.from({ length: 8 }, (_, i) => {
    const j = rec('treatment');
    if (i === 0) j.flags = Object.assign({}, j.flags, { courtprice: null });
    return A.classify(j);
  });
  assert.strictEqual(A.judge(c, tGate, 8).gate, false);
  assert.strictEqual(A.judge(c, tGate, 8).pilotExtend, false);
  // control voiced regard line breaks GATE (off != identity)
  const cVoiced = Array.from({ length: 8 }, (_, i) => {
    const j = rec('control');
    if (i === 0) j.says = [{ day: 10, line:
      "Ashford's regard for Haven warms — x (Opinion +2, now 2.)" }];
    return A.classify(j);
  });
  const t = Array.from({ length: 8 }, () => A.classify(rec('treatment')));
  assert.strictEqual(A.judge(cVoiced, t, 8).gate, false);
});

ok('trustAtStudy audit: crater passes, missing flagged', () => {
  const mk = entry => {
    const j = rec('treatment');
    j.ctx = { courtWarmLog: [Object.assign({ day: 10, id: 'a',
      opinionBefore: 0, opinionAfter: 5, arrived: true, giftKcal: 0,
      studied: true }, entry)] };
    return A.classify(j).trade;
  };
  assert.strictEqual(mk({ trustAtStudy: 12, trustAfter: 2 }).cwSenseBad, 0);
  assert.ok(mk({ trustAfter: 12 }).cwSenseBad >= 1);
});

ok('mechanism pricing: extra cost + ladder timing', () => {
  const c = [A.classify(rec('control'))];
  const j = rec('treatment');
  j.daily[0].nationalLive = false;
  j.ctx = { courtWarmLog: [
    { day: 10, id: 'a', opinionBefore: 0, opinionAfter: 2, arrived: true, giftKcal: 300 },
    { day: 10, id: 'b', opinionBefore: 0, opinionAfter: 0, arrived: false, giftKcal: 0 },
    { day: 12, id: 'a', opinionBefore: 2, opinionAfter: 4, arrived: true, giftKcal: 0 }] };
  const t = [A.classify(j)];
  const m = A.mechanism(c, t);
  assert.strictEqual(m.rows[0].discordant, true);
  assert.strictEqual(m.rows[0].extraAttempts, 3);
  assert.strictEqual(m.rows[0].extraArrived, 2);
  assert.strictEqual(m.rows[0].extraGiftKcal, 300);
  assert.strictEqual(m.rows[0].extraCourtingDays, 2); // distinct days
  assert.strictEqual(m.rows[0].treatment.firstRegionalDay, 90);
  assert.strictEqual(m.rows[0].treatment.dayLead2, 90);
  assert.strictEqual(m.discordant.meanExtraAttempts, 3);
  assert.strictEqual(m.rest.n, 0);
});

ok('flagsExact rejects doctored substrate', () => {
  const rows = [A.classify(rec('treatment'))];
  assert.strictEqual(A.flagsExact(rows, 'treatment'), true);
  const bad = rec('treatment');
  bad.flags = Object.assign({}, bad.flags, { courtwarm: null });
  assert.strictEqual(A.flagsExact([A.classify(bad)], 'treatment'), false);
});

console.log('PROOF PASS ' + pass + '/' + pass);
