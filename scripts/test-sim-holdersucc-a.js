// test-sim-holdersucc-a.js — proof for holder succession
// (arm sim-holdersucc-a): death/unfit/sick successor stamp
// voiced naming predecessor+reason; HOLDERSUCC=0/unset exact
// old; no-eligible honesty; fit holder / no predecessor /
// deed-met / wave-5-locked no stamp; chain succession;
// analyzer verdict fixtures incl. broken controls.
// Usage: node scripts/test-sim-holdersucc-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'holdersucc-analyze-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777201', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'holdersucc-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
function disarm(Game, vid) {
  const p = Game.getPerson(vid);
  if (!p) return;
  p.items = (p.items || []).filter(i => {
    const id = i && (i.itemId || i.id || i);
    return id !== 'hunting_spear' && id !== 'bark_armor';
  });
  p.equipped = {};
}
// Stage: w5seek holder + armed Haven successor candidates;
// everyone else disarmed so eligibility is controlled.
// Deed window staged: lesser seat, faced 0, wave 5 released.
function stage(Game, faced) {
  const v = Game.state.village;
  const walkers = v.roster.filter(x => x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1 && Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(walkers.length >= 3, 'need >=3 walkers, got ' + walkers.length);
  const holder = walkers[0], succ = walkers[1], third = walkers[2];
  for (const vid of v.roster) disarm(Game, vid);
  arm(Game, holder); arm(Game, succ); arm(Game, third);
  v.health = v.health || {}; v.sick = v.sick || {}; v.away = v.away || {};
  for (const vid of v.roster) { v.health[vid] = 100; delete v.sick[vid]; delete v.away[vid]; }
  v.winPlan = {};
  v.winPlan[holder] = { stage: 'party', target: null, needWave: 5, w5seek: true,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  delete v.holderSuccMemory;
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.tableSeat = () => ({ seat: 'lesser', detail: { w5: faced || 0 } });
  Game.unlockedWave = () => 5;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  // Everyone sensed at Haven for the fixture.
  Game.npcNode = () => ({ nx: hx, ny: hy });
  Game.isEngaged = () => false;
  return { holder, succ, third, says, v, hx, hy };
}
function setEnv(holdersucc) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0';
  if (holdersucc === undefined) delete process.env.HOLDERSUCC;
  else process.env.HOLDERSUCC = holdersucc;
}
function stats(Game) { return Game.state.village.winPlanStats || {}; }
function succPlan(Game, s) {
  return Object.keys(s.v.winPlan).map(vid => ({ vid, plan: s.v.winPlan[vid] }))
    .find(x => x.plan && x.plan.holderSucc) || null;
}

(async () => {
  await aok('death: fit holder dies, successor stamped same tick, voiced', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    Game.winPlanBondsTick(s.hx, s.hy); // fit holder: memory only
    assert.strictEqual(stats(Game).holderSuccStamps || 0, 0);
    assert.ok(s.v.holderSuccMemory && s.v.holderSuccMemory.vid === s.holder);
    Game.getPerson(s.holder).dead = true;
    Game.winPlanOnVillagerDeath(s.holder);
    assert.ok(!s.v.winPlan[s.holder], 'plan deleted on death');
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = succPlan(Game, s);
    assert.ok(got, 'successor stamped');
    assert.strictEqual(got.plan.w5seek, true);
    assert.strictEqual(got.plan.needWave, 5);
    assert.strictEqual(got.plan.holderSucc.from, s.holder);
    assert.strictEqual(got.plan.holderSucc.reason, 'died');
    assert.strictEqual(stats(Game).holderSuccStamps, 1);
    assert.strictEqual(stats(Game).holderSuccVoices, 1);
    assert.strictEqual(s.says.length, 1);
    assert.ok(s.says[0].includes(Game.npcName(got.vid)), 'names successor: ' + s.says[0]);
    assert.ok(s.says[0].includes(Game.npcName(s.holder)), 'names predecessor');
    assert.ok(/dead/.test(s.says[0]), 'names reason');
    assert.ok(/Producer/.test(s.says[0]), 'names deed');
  });
  await aok('unfit: holder stamped at health 6, successor stamped, holder keeps plan', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    s.v.health[s.holder] = 6;
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = succPlan(Game, s);
    assert.ok(got, 'successor stamped');
    assert.strictEqual(got.plan.holderSucc.reason, 'hurt');
    assert.ok(s.v.winPlan[s.holder] && s.v.winPlan[s.holder].w5seek, 'old holder keeps plan');
    assert.ok(/hurt too badly/.test(s.says[0]), s.says[0]);
    // Second tick: fit successor exists, no double stamp.
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.strictEqual(stats(Game).holderSuccStamps, 1);
  });
  await aok('sick: sick holder, successor stamped reason sick', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    s.v.sick[s.holder] = true;
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = succPlan(Game, s);
    assert.ok(got && got.plan.holderSucc.reason === 'sick');
    assert.ok(/sick/.test(s.says[0]));
  });
  await aok('env-off identity: HOLDERSUCC=0 and unset, no stamp/voice/memory', async () => {
    for (const val of ['0', undefined]) {
      setEnv(val);
      const Game = await fresh(); const s = stage(Game);
      s.v.health[s.holder] = 6;
      Game.winPlanBondsTick(s.hx, s.hy);
      assert.ok(!succPlan(Game, s), 'no successor env=' + val);
      assert.strictEqual(stats(Game).holderSuccStamps || 0, 0);
      assert.strictEqual(s.says.length, 0);
      assert.ok(!s.v.holderSuccMemory, 'no memory write env=' + val);
    }
  });
  await aok('no eligible successor: honesty, no stamp no voice', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    for (const vid of s.v.roster) if (vid !== s.holder) {
      const p = Game.getPerson(vid); if (p) { p.items = []; p.equipped = {}; }
    }
    s.v.health[s.holder] = 6;
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!succPlan(Game, s));
    assert.strictEqual(stats(Game).holderSuccStamps || 0, 0);
    assert.strictEqual(s.says.length, 0);
  });
  await aok('fit holder exists: no succession', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!succPlan(Game, s));
    assert.strictEqual(s.says.length, 0);
  });
  await aok('no predecessor: initial stamping unchanged, no succession', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    delete s.v.winPlan[s.holder];
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!succPlan(Game, s));
    assert.strictEqual(stats(Game).holderSuccStamps || 0, 0);
  });
  await aok('deed met / wave5 locked: no succession', async () => {
    setEnv('1');
    let Game = await fresh(); let s = stage(Game, 2);
    s.v.health[s.holder] = 6;
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!succPlan(Game, s), 'deed met');
    Game = await fresh(); s = stage(Game);
    Game.unlockedWave = () => 4;
    s.v.health[s.holder] = 6;
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!succPlan(Game, s), 'uw4');
  });
  await aok('chain: successor dies, second successor stamped', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game);
    s.v.health[s.holder] = 6;
    Game.winPlanBondsTick(s.hx, s.hy);
    const first = succPlan(Game, s);
    assert.ok(first);
    Game.getPerson(first.vid).dead = true;
    Game.winPlanOnVillagerDeath(first.vid);
    s.v.health[s.holder] = 6; // predecessor still unfit
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.strictEqual(stats(Game).holderSuccStamps, 2);
    const second = succPlan(Game, s);
    assert.ok(second && second.vid !== first.vid, 'second successor is someone else');
  });
  // ---- analyzer fixtures ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true,
      facedEver: 0, deedMetAtSit: false, noFitRunway: 10,
      incidence: true, stamps: 0, voices: 0, succLines: [],
      starvation: 0, errors: 0 }, over || {});
  }
  ok('analyzer GO fixture', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', noFitRunway: 2,
      stamps: 1, voices: 1, succLines: [{ day: 70, line: 'x' }] })]);
    assert.strictEqual(v.verdict, 'GO');
  });
  ok('analyzer INSUFFICIENT when control incidence 0', () => {
    const v = AN.verdict([row({ noFitRunway: 0, incidence: false })],
      [row({ leg: 'armed', noFitRunway: 0, incidence: false })]);
    assert.strictEqual(v.verdict, 'INSUFFICIENT-DATA');
  });
  ok('analyzer NO-GO broken control: runway not down', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', noFitRunway: 10,
      stamps: 1, voices: 1, succLines: [{ day: 1, line: 'x' }] })]);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer NO-GO guardrail breach', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', noFitRunway: 0,
      stamps: 1, voices: 1, succLines: [{ day: 1, line: 'x' }], won: false })]);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('summarizeSeed no-fit runway counts lesser deed-unmet uw5 days only', () => {
    const daily = [60, 61, 62, 63].map(day => ({ day, nationalLive: true,
      seat: { seat: 'lesser', detail: { w5: 0 } },
      w5: { unlockedWave: 5, holders: day === 62
        ? [{ vid: 'a', health: 90, sick: false, dead: false }]
        : [{ vid: 'a', health: 6, sick: false, dead: false }],
        facedW5: [] } }));
    const r = AN.summarizeSeed({ seed: 1, leg: 'control', gameDays: 63,
      won: false, villageLost: false, daily, sitAttempts: [], says: [],
      deaths: [{ cause: 'starvation' }], stats: {}, instrumentErrors: [] });
    assert.strictEqual(r.noFitRunway, 3);
    assert.strictEqual(r.fitHolderDays, 1);
    assert.strictEqual(r.starvation, 1);
    assert.strictEqual(r.incidence, true);
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
