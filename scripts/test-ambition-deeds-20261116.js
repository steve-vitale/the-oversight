#!/usr/bin/env node
// DESIGN CHANGE ON PURPOSE (Steve 2026-11-17: "It's based on the build synergy, not any waves."): the bot works deeds only while deeds gate ascension (rules.capstone.deedGates). This test proves those rules in that mode (K.withDeedGates); the synergy draft is proven in test-ambition-synergy-draft-20261117.js.
// test-ambition-deeds-20261116.js — ambition.js A3 (the act deeds) and A6b
// (wave-4 veterans) on the live runtime (shared kit, seeded harness).
//
// Prepared scenes (a class named by the game's own recognizeClass, a fight
// opened by the kit), then the policy rule itself is called. Every case runs
// the rule twice: with the behaviour on, and with its control switch
// (AMBITION_DEEDS=0, AMBITION_VETS=0, AMBITION_UNWORKABLE=0), and asserts the
// difference, so the test fails if the new behaviour is removed.
//  1. death_refused: a ready refusal holds the line (capable's real
//     shouldFlee no longer flees at 10% health); the game's real Second Wind
//     receipt then forces the withdrawal and the lie-low day.
//  2. harvest_fed: the evening round puts 400+ kcal of the bearer's own
//     harvest into each present neighbor's intake record (the game's own
//     harvestIntake ledger), own food first in the pack.
//  3. apex_hunt: a fit hunter walks to the bigger beast (not the small one,
//     not the giant) and the solo route sends the party home.
//  4. veterans: wave 4 unlocked and the wave-5 bar short of veterans, the
//     bot goes back for the weakest wave-4 kind, committed.
//  5. A1: the lean steers off the forager path when its abilities are not held.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('test-ambition-deeds-20261116');
global.__policyRandom = K.H.mulberry32(1116);
const A = require('./policies/ambition');
const cap = require('./policies/capable');

function withEnv(name, value, fn) {
  const old = process.env[name];
  if (value == null) delete process.env[name]; else process.env[name] = value;
  try { return fn(); } finally { if (old == null) delete process.env[name]; else process.env[name] = old; }
}

(async () => {
  const G = K.withDeedGates(await K.load({ seed: Number(process.env.SEED || 7) }));
  let s, v;
  function fresh(ids) {
    G.tbfight = null; G.over = false; G.won = false; K.newRun(G); s = G.state.scholar; v = G.state.village;
    G.state.systemArrived = true; s.day = 40; s.kcal = 3000;
    s.backgroundAbilities = []; s.equipped = {}; s.godhood = { active: [], recognized: {} };
    s.abilities = ids.map(id => ({ id, level: 1 })); s.activeSynergies = [];
    G.recognizeClass('player');
  }

  // ---------- 1. death_refused ----------
  T.section('1. death_refused: hold the line, then live to the dawn');
  const undying = ['second_wind', 'survivor', 'symbiote', 'back_from_the_brink'];
  for (const arm of ['on', 'control']) {
    fresh(undying);
    const env = arm === 'on' ? null : '0';
    T.ok(`[${arm}] the game names the survivalist class`, (G.godpathClass('player') || {}).path === 'survivalist');
    K.fight(G, 'hushwolf');
    const f = G.tbfight, ctx = {};
    withEnv('AMBITION_DEEDS', env, () => A.deedFight(G, ctx));
    const p = G.tbFighter('p'), mons = f.fighters.filter(x => x.kind === 'monster');
    const st = cap.fightState(G, ctx, f); st.turn = 4; p.hp = Math.round(p.maxHp * 0.1);
    const flees = cap.shouldFlee(G, ctx, st, f, p, mons);
    if (arm === 'on') {
      T.ok('[on] a ready Second Wind holds the line: no low-health flee at 10%', !flees && ctx._capLowHpFlee === 0 && ctx._capLowHpFleeFight === f, JSON.stringify({ flees, k: ctx._capLowHpFlee }));
      T.ok('[on] the hold is counted', (ctx.ambRefusalHeldLine | 0) === 1 && (ctx.ambDeedTry || {}).death_refused === 1);
    } else T.ok('[control] AMBITION_DEEDS=0: capable flees at 10% as before', flees && ctx._capLowHpFlee == null);
    // the real refusal (game code), then the next prelude
    s.health = Math.max(1, s.health); G.hurtVillager(G.villagerId, 999, 'contest');
    const receipt = !!((v.godpathDeeds || {})[G.villagerId] || {}).death_refused;
    T.ok(`[${arm}] the game records the bearer's own refusal`, receipt);
    withEnv('AMBITION_DEEDS', env, () => A.deedFight(G, ctx));
    const st2 = cap.fightState(G, ctx, f); st2.fleeing = false;
    const flees2 = cap.shouldFlee(G, ctx, st2, f, Object.assign({}, p, { hp: p.maxHp }), mons);
    if (arm === 'on') {
      T.ok('[on] after the refusal the fight is left at once (forced flee, even at full health)', flees2 && ctx._ambForceFlee === f && st2.why === 'deed');
      T.ok('[on] the day is lived low (no hunts until the dawn)', ctx._ambLieLow === s.day && (ctx.ambRefusalWithdrawals | 0) === 1);
    } else T.ok('[control] no forced withdrawal, no lie-low', !flees2 && ctx._ambForceFlee == null && ctx._ambLieLow == null);
    try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; }
  }

  // ---------- 2. harvest_fed ----------
  T.section('2. harvest_fed: the evening round of own harvest');
  const forager = ['green_thumb', 'rain_dancer', 'photosynthesis', 'green_whisper'];
  const fedBy = (vid) => ((((v.harvestIntake || {})[s.day] || {})[vid] || {}).harvestKcal || {})[G.villagerId] || 0;
  for (const arm of ['on', 'control']) {
    fresh(forager);
    T.ok(`[${arm}] the game names the forager class`, (G.godpathClass('player') || {}).path === 'forager');
    const me = G.villagerId;
    const nb = (v.roster || []).filter(id => id !== me).slice(0, 2);
    v.roster = [me].concat(nb); v.away = {};
    s.inventory = [
      { name: 'Trail ration', kcalEach: 150, units: 4, safe: true, edible: true, spoilDay: s.day + 20 },
      { name: 'Wild onion', kcalEach: 160, units: 12, safe: true, edible: true, spoilDay: s.day + 3, harvestShares: { [me]: 1 } },
    ];
    const atHaven = G.playerAtHaven();
    const ctx = {};
    withEnv('AMBITION_DEEDS', arm === 'on' ? null : '0', () => A.harvestFeed(G, ctx));
    const got = nb.map(fedBy);
    if (arm === 'on') {
      T.ok('[on] at Haven with two present neighbors', atHaven && nb.length === 2);
      T.ok('[on] each neighbor ate 400+ kcal of the bearer\'s own harvest today (game ledger)', got.every(k => k >= 400), JSON.stringify(got));
      T.ok('[on] the foreign ration was stowed, not gifted as harvest', (ctx.ambHarvestStowed | 0) >= 1 && (ctx.ambHarvestPeopleFed | 0) === 2);
    } else T.ok('[control] AMBITION_DEEDS=0: no gift, no harvest intake', got.every(k => k === 0) && !ctx.ambHarvestGifts);
  }

  // ---------- 3. apex_hunt ----------
  T.section('3. apex_hunt: the bigger beast, fit, alone');
  const hunter = ['lucky_rock', 'night_eyes', 'bloodhound', 'static_toss'];
  for (const arm of ['on', 'control']) {
    fresh(hunter);
    T.ok(`[${arm}] the game names the hunter class`, (G.godpathClass('player') || {}).path === 'hunter');
    s.health = G.maxHealth(); s.kcal = 3000; G.dayPart = 0;
    const px = G.map.px, py = G.map.py;
    const mons = [{ id: 'hushwolf', tx: px + 1, ty: py }, { id: 'gallowdeer', tx: px + 2, ty: py }, { id: 'audit', tx: px + 1, ty: py }];
    const origWM = G.worldMonsters, origTile = G.tileAt;
    G.worldMonsters = () => mons; G.tileAt = () => ({ type: 'meadow' });
    const ctx = {}; const walked = [];
    const stub = (Game, c, m) => { walked.push(m.id); return 'gone'; };
    try { withEnv('AMBITION_DEEDS', arm === 'on' ? null : '0', () => A.deedUpkeep(G, ctx, stub)); }
    finally { G.worldMonsters = origWM; G.tileAt = origTile; }
    if (arm === 'on') {
      T.ok('[on] walks to the beast over the bar (gallowdeer), not the small one or the giant', walked.join() === 'gallowdeer', walked.join());
      T.ok('[on] counted as an apex_hunt attempt, party kept home', (ctx.ambDeedTry || {}).apex_hunt === 1 && ctx._ambNoParty === 1);
    } else T.ok('[control] AMBITION_DEEDS=0: no deed hunt', walked.length === 0 && !ctx.ambDeedTry);
  }

  // ---------- 4. veterans ----------
  T.section('4. veterans: back for a wave-4 kill');
  for (const arm of ['on', 'control']) {
    fresh(undying);
    s.health = G.maxHealth(); s.kcal = 3000; G.dayPart = 0;
    const px = G.map.px, py = G.map.py;
    const saved = { uw: G.unlockedWave, rd: G.waveUnlockReady, wm: G.worldMonsters, ta: G.tileAt };
    G.unlockedWave = () => 4;
    G.waveUnlockReady = (w) => (w === 5 ? { wave: 5, ready: false, veterans: 0, short: ['veterans'] } : saved.rd.call(G, w));
    G.worldMonsters = () => [{ id: 'congregation', tx: px + 1, ty: py }, { id: 'herald', tx: px + 2, ty: py }, { id: 'hushwolf', tx: px, ty: py + 1 }];
    G.tileAt = () => ({ type: 'meadow' });
    const ctx = {}; const walked = [];
    try { withEnv('AMBITION_VETS', arm === 'on' ? null : '0', () => A.vetHunt(G, ctx, (Game, c, m) => { walked.push(m.id); return 'gone'; })); }
    finally { G.unlockedWave = saved.uw; G.waveUnlockReady = saved.rd; G.worldMonsters = saved.wm; G.tileAt = saved.ta; }
    if (arm === 'on') T.ok('[on] walks to the weakest wave-4 kind (herald), counted', walked.join() === 'herald' && ctx.ambVetHunts === 1, walked.join());
    else T.ok('[control] AMBITION_VETS=0: no veteran hunt', walked.length === 0 && !ctx.ambVetHunts);
  }

  // ---------- 5. A1 ----------
  T.section('5. A1: the lean steers off a path the bot cannot work');
  fresh([]);
  const jobs = G.holderJobPaths;
  G.holderJobPaths = () => ['forager'];
  G.godpathClass = ((orig) => () => null)(G.godpathClass);
  try {
    const on = A.choosePath(G, {}), off = withEnv('AMBITION_UNWORKABLE', '0', () => A.choosePath(G, {}));
    T.ok('[on] an old forager job with no forager ability leans elsewhere', on && on.path !== 'forager', on && on.path);
    T.ok('[control] AMBITION_UNWORKABLE=0: the job path, as before', off && off.path === 'forager', off && off.path);
  } finally { G.holderJobPaths = jobs; }

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
