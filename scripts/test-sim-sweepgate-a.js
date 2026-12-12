// test-sim-sweepgate-a.js — proof for sweep-gate census
// classifier (arm sim-sweepgate-a): one synthetic seed-day
// per bucket + gate-term sub-buckets, frozen in
// evidence/2026-12-12/sim-sweepgate-a-prereg.md. Synthetic
// perseed fixtures only — instrument is driver-side, no src
// behavior to stage. Usage: node scripts/test-sim-sweepgate-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'sweepgate-analyze-20261212'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

function cand(over) {
  return Object.assign({ vid: 'v1', scholar: false, dead: false, noPerson: false,
    sick: false, health: 100, away: false, exped: false, atHaven: true,
    node: { nx: 4, ny: 4 }, engaged: false, profile: 'wanderer', maxD: 3,
    armed: true, armored: true, trust: 40, planStage: 'party',
    w5seek: true, needWave: 5, indoorObj: false, dangerTrigger: false }, over || {});
}
function row(day, over) {
  return Object.assign({ day, nationalLive: true, seat: { seat: 'lesser' },
    w5: { unlockedWave: 5, holders: [{ vid: 'v1', dead: false, sick: false,
      health: 100, onExped: false }], facedW5: [] },
    faced5: 0, freshSign: null, candidates: [cand()],
    holderSet: { holders: ['v1'], fitHolders: ['v1'], seat: 'lesser',
      seatFacedW5: 0, uw: 5, faced5: 0 } }, over || {});
}
function tick(day, preOver, evOver) {
  const pre = Object.assign({ day, vid: 'v1', stage: 'party', w5seek: true,
    needWave: 5, tryDay: null, lastSweepDay: null, faced5: 0, uw: 5,
    freshSign: null, away: false, engaged: false, exped: false,
    dead: false, sick: false, health: 100,
    stats: { sweeps: 0, blocks: 0, noCompanion: 0, voices: 0, initStamps: 0 },
    pantryDays: 10,
    holderLaunch: { ok: true, reasons: [], armed: true, armored: true,
      health: 100, sick: false, maxD: 3 },
    companion: { candCount: 2, nonWidenedCount: 1, top3: ['v2'], eligibleId: 'v2' },
    maxD: 3, targetIsHaven: false }, preOver || {});
  return Object.assign({ pre, day, vid: 'v1', postStage: 'party',
    postW5seek: true, postNeedWave: 5, postTryDay: null, postExped: false,
    dSweeps: 0, dBlocks: 0, dNoCompanion: 0, dVoices: 0 }, evOver || {});
}
function seed(daily, gateEv, over) {
  return Object.assign({ seed: 1, gameDays: daily[daily.length - 1].day,
    won: false, villageLost: false, daily, sweepGateEv: gateEv || [],
    bondsEv: [], sitAttempts: [], unlockBeats: [{ day: daily[0].day, wave: 5 }],
    says: [], deaths: [], stats: {}, instrumentErrors: [] }, over || {});
}
function bucketOf(j, day) {
  const r = AN.classifySeed(j);
  const d = r.days.find(x => x.day === day);
  return d ? d.bucket + (d.sub ? '/' + d.sub : '') : 'no-day';
}

ok('deed-met entering day', () => {
  const j = seed([row(10, { faced5: 2 }), row(11, { faced5: 2 })]);
  assert.strictEqual(bucketOf(j, 11), 'deed-met');
});
ok('sweep-fired', () => {
  const j = seed([row(10)], [tick(10, {}, { dSweeps: 1, dVoices: 1, postTryDay: 10, postStage: 'hunt' })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-fired');
});
ok('no-fit-holder unfit candidate', () => {
  const r = row(10, { candidates: [cand({ health: 40, w5seek: false })],
    holderSet: { holders: [], fitHolders: [], seatFacedW5: 0 },
    w5: { unlockedWave: 5, holders: [], facedW5: [] } });
  assert.strictEqual(bucketOf(seed([r]), 10), 'no-fit-holder/candidate-unfit-hp-sick');
});
ok('no-fit-holder absent candidate', () => {
  const r = row(10, { candidates: [cand({ away: true, atHaven: false, w5seek: false })],
    holderSet: { holders: [], fitHolders: [], seatFacedW5: 0 },
    w5: { unlockedWave: 5, holders: [], facedW5: [] } });
  assert.strictEqual(bucketOf(seed([r]), 10), 'no-fit-holder/candidate-absent-Haven');
});
ok('no-fit-holder no alive candidate', () => {
  const r = row(10, { candidates: [cand({ dead: true, w5seek: false })],
    holderSet: { holders: [], fitHolders: [], seatFacedW5: 0 },
    w5: { unlockedWave: 5, holders: [], facedW5: [] } });
  assert.strictEqual(bucketOf(seed([r]), 10), 'no-fit-holder/no-stamp-candidate-alive');
});
ok('no-fit-holder seat-detail absent', () => {
  const r = row(10, { holderSet: { holders: [], fitHolders: [], seatFacedW5: null },
    w5: { unlockedWave: 5, holders: [], facedW5: [] } });
  assert.strictEqual(bucketOf(seed([r]), 10), 'no-fit-holder/other-named:seat-detail-absent');
});
ok('fresh-sign directed path', () => {
  const sign = { mid: 'x', x: 1, y: 1, day: 9, age: 1, source: 'v2' };
  const j = seed([row(10, { freshSign: sign })], [tick(10, { freshSign: sign })]);
  assert.strictEqual(bucketOf(j, 10), 'fresh-sign');
});
ok('blocked stage', () => {
  const j = seed([row(10)], [tick(10, { stage: 'gear' }, { postStage: 'gear' })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/stage');
});
ok('blocked cooldown', () => {
  const j = seed([row(10)], [tick(10, { lastSweepDay: 8 })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/cooldown');
});
ok('blocked holder-busy', () => {
  const j = seed([row(10)], [tick(10, { engaged: true })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/holder-busy');
});
ok('blocked food', () => {
  const j = seed([row(10)], [tick(10, { pantryDays: 1 }, { postTryDay: 10, dBlocks: 1 })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/food');
});
ok('blocked wound unarmed', () => {
  const hl = { ok: true, reasons: [], armed: false, armored: true, health: 100, sick: false, maxD: 3 };
  const j = seed([row(10)], [tick(10, { holderLaunch: hl }, { postTryDay: 10, dBlocks: 1 })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/wound:unarmed');
});
ok('blocked companion', () => {
  const comp = { candCount: 3, nonWidenedCount: 0, top3: [], eligibleId: null };
  const j = seed([row(10)], [tick(10, { companion: comp }, { postTryDay: 10, dBlocks: 1, dNoCompanion: 1 })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/companion');
});
ok('blocked start-failed named', () => {
  const j = seed([row(10)], [tick(10, {}, { postTryDay: 10, dBlocks: 1 })]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/other-named:start-failed');
});
ok('gate-never-asked on expedition', () => {
  const r = row(10, { candidates: [cand({ exped: true, away: true, atHaven: false })] });
  assert.strictEqual(bucketOf(seed([r]), 10), 'gate-never-asked/on-expedition');
});
ok('gate-never-asked profile', () => {
  const r = row(10, { candidates: [cand({ profile: 'forager' })] });
  assert.strictEqual(bucketOf(seed([r]), 10), 'gate-never-asked/profile');
});
ok('residual missing census', () => {
  const j = seed([row(10), row(12)]);
  assert.strictEqual(bucketOf(j, 11), 'residual/missing-census');
});
ok('tryday deferral keeps first stop', () => {
  const comp = { candCount: 0, nonWidenedCount: 0, top3: [], eligibleId: null };
  const j = seed([row(10)], [
    tick(10, { companion: comp }, { postTryDay: 10, dBlocks: 1 }),
    tick(10, { tryDay: 10 }, { postTryDay: 10 }),
  ]);
  assert.strictEqual(bucketOf(j, 10), 'sweep-blocked/companion');
});
ok('pooled GO arithmetic', () => {
  const rows = [AN.classifySeed(seed([row(10)],
    [tick(10, {}, { dSweeps: 1, postTryDay: 10, postStage: 'hunt' })]))];
  const p = AN.pooled(rows);
  assert.strictEqual(p.verdict, 'GO');
  assert.strictEqual(p.residual, 0);
  assert.strictEqual(p.buckets['sweep-fired'], 1);
});
ok('candidate gates order', () => {
  const g = AN.candidateGates(cand({ armed: false, maxD: 0 }));
  assert.strictEqual(g.firstFail, 'range');
});
console.log(pass + '/' + pass + ' pass');
