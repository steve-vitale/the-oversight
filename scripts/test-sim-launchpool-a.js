// test-sim-launchpool-a.js — proof for launch-pool
// classifier (arm sim-launchpool-a). Staged fixtures, one
// per blocker class + precedence collisions. Run:
// node scripts/test-sim-launchpool-a.js
'use strict';
const assert = require('assert');
const { classifyDay, summarize } = require('./launchpool-analyze-20261211');

let n = 0;
function check(name, fn) { fn(); n++; console.log('ok ' + n + ' - ' + name); }
function base(over) {
  return Object.assign({ seed: 1, day: 80, faced5: 1, unlockedWave: 5,
    seat: 'lesser', living: 12, pantryKcal: 60000,
    freshUsable: [{ mid: 'spoiler', x: 5, y: 3, day: 78, source: 'ruby' }],
    freshHavenOnly: false, staleOnly: false, anySign: true,
    holders: [{ vid: 'aki', stage: 'party', party: 0, sick: false,
      health: 100, away: false, onExped: false, atHaven: true }],
    aims: [], directedLaunches: 0, deedExpeditions: 0,
    expeditions: [], departs: [] }, over || {});
}

check('directed success is pool, not a blocker', () => {
  const c = classifyDay(base({ directedLaunches: 1 }));
  assert.strictEqual(c.pool, true); assert.strictEqual(c.directed, true);
  assert.strictEqual(c.blocker, 'directed');
});
check('deed-met day is out of pool', () => {
  const c = classifyDay(base({ faced5: 2 }));
  assert.strictEqual(c.pool, false); assert.strictEqual(c.blocker, 'deed-met');
});
check('haven-tile-only funnel class', () => {
  const c = classifyDay(base({ freshUsable: [], freshHavenOnly: true }));
  assert.strictEqual(c.blocker, 'haven-tile-sign-only');
});
check('stale-only funnel class', () => {
  const c = classifyDay(base({ freshUsable: [], staleOnly: true }));
  assert.strictEqual(c.blocker, 'stale-sign-only');
});
check('no-sign funnel class', () => {
  const c = classifyDay(base({ freshUsable: [], anySign: false }));
  assert.strictEqual(c.blocker, 'no-sign');
});
check('1 aimed-but-not-credited, sign tile walked (homebody shape)', () => {
  const c = classifyDay(base({
    aims: [{ result: 'sign', sign: { mid: 'spoiler', x: 5, y: 3, day: 78 },
      members: [{ vid: 'aki', w5seek: true, needWave: 5 }] }],
    expeditions: [{ launched: true, tx: 5, ty: 3, vid: 'ruby' }] }));
  assert.strictEqual(c.blocker, 'aimed-but-not-credited');
  assert.ok(/homebody/.test(c.subclass));
});
check('1b aimed-but-not-credited, launch failed after aim', () => {
  const c = classifyDay(base({
    aims: [{ result: 'sign', sign: { mid: 'spoiler', x: 5, y: 3, day: 78 },
      members: [{ vid: 'aki', w5seek: true, needWave: 5 }] }] }));
  assert.strictEqual(c.blocker, 'aimed-but-not-credited');
  assert.strictEqual(c.subclass, 'launch-failed-after-aim');
});
check('2 sign-arrived-after-launch (stale at launch)', () => {
  const c = classifyDay(base({
    freshUsable: [{ mid: 'editor', x: 6, y: 2, day: 80, source: 'ruby' }],
    aims: [{ result: 'stale', sign: { mid: 'spoiler', x: 5, y: 3, day: 60 },
      members: [{ vid: 'aki', w5seek: true, needWave: 5 }] }] }));
  assert.strictEqual(c.blocker, 'sign-arrived-after-launch');
  assert.strictEqual(c.subclass, 'stale-at-launch');
});
check('3 launcher-unstamped-w5seek', () => {
  const c = classifyDay(base({
    aims: [{ result: 'null', sign: null,
      members: [{ vid: 'aki', w5seek: false, needWave: null },
        { vid: 'ruby', w5seek: false, needWave: 4 }] }] }));
  assert.strictEqual(c.blocker, 'launcher-unstamped-w5seek');
});
check('3b companion stamp counts (party is the unit)', () => {
  const c = classifyDay(base({
    aims: [{ result: 'null', sign: null,
      members: [{ vid: 'aki', w5seek: false, needWave: null },
        { vid: 'ruby', w5seek: true, needWave: 5 }] }] }));
  assert.strictEqual(c.blocker, 'other-named');
  assert.strictEqual(c.subclass, 'aim-null-despite-stamp-and-fresh-sign');
});
check('4 party-launched-undirected-aim-missed', () => {
  const c = classifyDay(base({ deedExpeditions: 1 }));
  assert.strictEqual(c.blocker, 'party-launched-undirected-aim-missed');
});
check('5 food-wound-gate (all holders sick/hurt)', () => {
  const c = classifyDay(base({ holders: [
    { vid: 'aki', stage: 'party', party: 0, sick: true, health: 90,
      away: false, onExped: false, atHaven: true }] }));
  assert.strictEqual(c.blocker, 'food-wound-gate');
});
check('5b food-wound-gate (pantry)', () => {
  const c = classifyDay(base({ pantryKcal: 12000, living: 12 }));
  assert.strictEqual(c.blocker, 'food-wound-gate');
  assert.ok(/pantry/.test(c.subclass));
});
check('6 party-too-small (party stage + depart hold)', () => {
  const c = classifyDay(base({ departs: [
    { fn: 'vbrainExecuteDepart', vid: 'aki', ret: 'hold',
      planPre: { stage: 'party', w5seek: true, needWave: 5, party: 0 } }] }));
  assert.strictEqual(c.blocker, 'party-too-small');
});
check('7 no-party-launched, holder away', () => {
  const c = classifyDay(base({ holders: [
    { vid: 'aki', stage: 'hunt', party: 1, sick: false, health: 100,
      away: true, onExped: true, atHaven: false }] }));
  assert.strictEqual(c.blocker, 'no-party-launched');
  assert.strictEqual(c.subclass, 'holder-away-on-expedition');
});
check('7b no-party-launched, no w5seek holder names seat/unlock', () => {
  const c = classifyDay(base({ holders: [], seat: 'none', unlockedWave: 4 }));
  assert.strictEqual(c.blocker, 'no-party-launched');
  assert.ok(/no-w5seek-holder\(seat=none,unlocked=4\)/.test(c.subclass));
});
check('7c no-party-launched, gear stage', () => {
  const c = classifyDay(base({ holders: [
    { vid: 'aki', stage: 'gear', party: 0, sick: false, health: 100,
      away: false, onExped: false, atHaven: true }] }));
  assert.strictEqual(c.subclass, 'holder-gear-stage');
});
check('precedence: aimed beats unstamped/undirected', () => {
  const c = classifyDay(base({ deedExpeditions: 1,
    aims: [{ result: 'sign', sign: { mid: 'spoiler', x: 5, y: 3, day: 78 },
      members: [{ vid: 'aki', w5seek: false, needWave: null }] }] }));
  assert.strictEqual(c.blocker, 'aimed-but-not-credited');
});
check('precedence: arrived-today beats unstamped', () => {
  const c = classifyDay(base({
    freshUsable: [{ mid: 'editor', x: 6, y: 2, day: 80, source: 'ruby' }],
    aims: [{ result: 'null', sign: null,
      members: [{ vid: 'aki', w5seek: false, needWave: null }] }] }));
  assert.strictEqual(c.blocker, 'sign-arrived-after-launch');
});
check('summarize GO rule: top>=40% and named>=80%', () => {
  const mk = cls => ({ cls, days: cls.map(c => ({ seed: 1, day: c.day,
    faced5: 1, unlockedWave: 5, seat: 'lesser', holders: [{}],
    anySign: true, aims: [] })),
    national: false, regional: false, lesserEver: true, fullEver: false,
    sat: false, won: false, lost: false, wave4Unlocked: true,
    wave5Unlocked: true, faced: 1, deedMet: false, gameDays: 90,
    deaths: 0, directedEvents: 0, meetDirectedStat: 0, aimCalls: 0,
    signsNoted: 0, errors: 0 });
  const cls = [];
  for (let i = 0; i < 5; i++) cls.push({ seed: 1, day: 70 + i, pool: true,
    directed: false, deedUnmet: true, blocker: 'no-party-launched' });
  for (let i = 0; i < 5; i++) cls.push({ seed: 1, day: 80 + i, pool: true,
    directed: false, deedUnmet: true, blocker: 'party-too-small' });
  const s = summarize([mk(cls)]);
  assert.strictEqual(s.topShare, 0.5); assert.strictEqual(s.go, true);
  const thin = summarize([mk(cls.slice(0, 3))]);
  assert.strictEqual(thin.go, true); // pool <5 = sign-supply verdict
});
console.log(n + '/' + n + ' launchpool classifier proof PASS');
