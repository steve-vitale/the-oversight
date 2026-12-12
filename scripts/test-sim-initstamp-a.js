// test-sim-initstamp-a.js — proof for initial w5seek stamp
// (arm sim-initstamp-a): stamp fires with no predecessor,
// voiced naming the person + truthful count; INITSTAMP=0
// exact old, unset default ON (pooled GO flip); fit
// holder / deed met / wave-5 locked
// no stamp; unarmed/unfit not stamped; no double stamp;
// unfit holder subsumed; analyzer verdict fixtures.
// Usage: node scripts/test-sim-initstamp-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'initstamp-analyze-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777201', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'initstamp-proof' });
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
// Stage: NO holder, NO predecessor memory; armed Haven
// candidates controlled (everyone else disarmed). Deed
// window staged: faced param, wave 5 released. Seat is
// deliberately NOT lesser — trigger has no seat gate.
function stage(Game, faced) {
  const v = Game.state.village;
  const walkers = v.roster.filter(x => x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1 && Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(walkers.length >= 3, 'need >=3 walkers, got ' + walkers.length);
  const a = walkers[0], b = walkers[1], c = walkers[2];
  for (const vid of v.roster) disarm(Game, vid);
  arm(Game, a); arm(Game, b); arm(Game, c);
  v.health = v.health || {}; v.sick = v.sick || {}; v.away = v.away || {};
  for (const vid of v.roster) { v.health[vid] = 100; delete v.sick[vid]; delete v.away[vid]; }
  v.winPlan = {};
  delete v.holderSuccMemory;
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.tableSeat = () => ({ seat: 'none', detail: { w5: faced || 0 } });
  Game.unlockedWave = () => 5;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  Game.npcNode = () => ({ nx: hx, ny: hy });
  Game.isEngaged = () => false;
  return { a, b, c, says, v, hx, hy };
}
function setEnv(initstamp) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  if (initstamp === undefined) delete process.env.INITSTAMP;
  else process.env.INITSTAMP = initstamp;
}
function stats(Game) { return Game.state.village.winPlanStats || {}; }
function stamped(Game, s) {
  return Object.keys(s.v.winPlan).map(vid => ({ vid, plan: s.v.winPlan[vid] }))
    .find(x => x.plan && x.plan.initStamp) || null;
}

(async () => {
  await aok('no predecessor: stamp fires, voiced naming person + count', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = stamped(Game, s);
    assert.ok(got, 'stamped with no predecessor');
    assert.strictEqual(got.plan.w5seek, true);
    assert.strictEqual(got.plan.needWave, 5);
    assert.strictEqual(got.plan.initStamp.faced, 0);
    assert.strictEqual(stats(Game).initStamps, 1);
    assert.strictEqual(stats(Game).initVoices, 1);
    assert.strictEqual(s.says.length, 1);
    assert.ok(s.says[0].includes(Game.npcName(got.vid)), 'names person: ' + s.says[0]);
    assert.ok(/two different Producers/.test(s.says[0]), 'truthful count faced=0');
    assert.ok(!s.v.holderSuccMemory, 'no holdersucc memory written');
    // Second tick: fit holder exists, no double stamp.
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.strictEqual(stats(Game).initStamps, 1);
    assert.strictEqual(s.says.length, 1);
  });
  await aok('faced=1: voice says one faced, one to meet', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 1);
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(stamped(Game, s));
    assert.ok(/one Producer faced, one still to meet|one more Producer faced/.test(s.says[0]), s.says[0]);
  });
  await aok('env-off identity: INITSTAMP=0 exact old; unset default ON', async () => {
    setEnv('0');
    let Game = await fresh(); let s = stage(Game, 0);
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'no stamp INITSTAMP=0');
    assert.strictEqual(stats(Game).initStamps || 0, 0);
    assert.strictEqual(s.says.length, 0);
    assert.strictEqual(Object.keys(s.v.winPlan).length, 0, 'no plan created INITSTAMP=0');
    setEnv(undefined);
    Game = await fresh(); s = stage(Game, 0);
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(stamped(Game, s), 'unset stamps (default ON after pooled GO)');
  });
  await aok('fit holder exists: no stamp', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    s.v.winPlan[s.a] = { stage: 'party', target: null, needWave: 5, w5seek: true,
      node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s));
    assert.strictEqual(s.says.length, 0);
  });
  await aok('unfit existing holder: fit candidate stamped (succession shape)', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    s.v.winPlan[s.a] = { stage: 'party', target: null, needWave: 5, w5seek: true,
      node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
    s.v.health[s.a] = 6;
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = stamped(Game, s);
    assert.ok(got && got.vid !== s.a, 'someone fit stamped');
    assert.ok(s.v.winPlan[s.a].w5seek, 'unfit holder keeps plan');
  });
  await aok('deed met / wave5 locked: no stamp', async () => {
    setEnv('1');
    let Game = await fresh(); let s = stage(Game, 2);
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'deed met');
    assert.strictEqual(s.says.length, 0);
    Game = await fresh(); s = stage(Game, 0);
    Game.unlockedWave = () => 4;
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'uw4');
    assert.strictEqual(s.says.length, 0);
  });
  await aok('unarmed/unfit not stamped: no eligible, honesty', async () => {
    setEnv('1');
    let Game = await fresh(); let s = stage(Game, 0);
    for (const vid of s.v.roster) { const p = Game.getPerson(vid); if (p) { p.items = []; p.equipped = {}; } }
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'all unarmed');
    assert.strictEqual(s.says.length, 0);
    Game = await fresh(); s = stage(Game, 0);
    for (const vid of s.v.roster) s.v.health[vid] = 50;
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'armed but health<70');
    Game = await fresh(); s = stage(Game, 0);
    for (const vid of s.v.roster) s.v.sick[vid] = true;
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'armed but sick');
    assert.strictEqual(stats(Game).initStamps || 0, 0);
  });
  await aok('not Haven-sensed: no stamp (perception law)', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.npcNode = () => ({ nx: s.hx + 3, ny: s.hy + 3 });
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(Game, s), 'nobody sensed at Haven');
    assert.strictEqual(s.says.length, 0);
  });
  // ---- analyzer fixtures ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true,
      facedEver: 0, deedMetAtSit: false, noFitRunway: 10,
      incidence: true, stamps: 0, voices: 0, succLines: [],
      starvation: 0, deaths: 0, errors: 0 }, over || {});
  }
  ok('analyzer GO fixture', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', noFitRunway: 2,
      stamps: 1, voices: 1, succLines: [{ day: 70, line: 'x' }] })]);
    assert.strictEqual(v.verdict, 'GO');
  });
  ok('analyzer INSUFFICIENT when control no-fit pooled 0', () => {
    const v = AN.verdict([row({ noFitRunway: 0, incidence: false })],
      [row({ leg: 'armed', noFitRunway: 0, incidence: false })]);
    assert.strictEqual(v.verdict, 'INSUFFICIENT-DATA');
  });
  ok('analyzer NO-GO broken control: runway not down', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', noFitRunway: 10,
      stamps: 1, voices: 1, succLines: [{ day: 1, line: 'x' }] })]);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer NO-GO guardrail breach (median down)', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', noFitRunway: 0,
      stamps: 1, voices: 1, succLines: [{ day: 1, line: 'x' }], gameDays: 90 })]);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('summarizeSeed no-fit counts uw5 deed-unmet days, no seat gate', () => {
    const daily = [60, 61, 62, 63].map(day => ({ day, nationalLive: true,
      seat: { seat: day === 60 ? 'none' : 'lesser', detail: { w5: day === 63 ? 2 : 0 } },
      w5: { unlockedWave: 5, holders: day === 62
        ? [{ vid: 'a', health: 90, sick: false, dead: false }]
        : [{ vid: 'a', health: 6, sick: false, dead: false }],
        facedW5: [] } }));
    const r = AN.summarizeSeed({ seed: 1, leg: 'control', gameDays: 63,
      won: false, villageLost: false, daily, sitAttempts: [], says: [],
      deaths: [{ cause: 'starvation' }], stats: {}, instrumentErrors: [] });
    assert.strictEqual(r.noFitRunway, 2, 'd60 none-seat + d61; d62 fit, d63 deed met');
    assert.strictEqual(r.fitHolderDays, 1);
    assert.strictEqual(r.starvation, 1);
    assert.strictEqual(r.incidence, true);
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
