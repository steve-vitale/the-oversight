// test-sim-rangerstamp-a.js — proof for ranger-preferring
// INITSTAMP ranking (arm sim-rangerstamp-a): armed prefers
// wanderer/explorer over forager even against hasPlan;
// fallback stamps forager with truthful voice; unset/=0
// exact old ranking + voice; analyzer verdict fixtures.
// Fixtures stage encounter gear (armed+armored, party
// stage) as a wave-5 village holder would carry.
// Usage: node scripts/test-sim-rangerstamp-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'rangerstamp-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777201', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'rangerstamp-proof' });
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
// Stage three armed+armored Haven candidates with forced
// profiles: forager (hasPlan), wanderer, explorer.
function stage(Game, profiles) {
  const v = Game.state.village;
  const alive = v.roster.filter(x => x !== Game.villagerId &&
    Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(alive.length >= 3, 'need >=3 alive, got ' + alive.length);
  const ids = alive.slice(0, 3);
  const a = Game.agencyState();
  ids.forEach((vid, i) => { a.profiles[vid] = profiles[i]; });
  for (const vid of v.roster) {
    disarm(Game, vid);
    if (!ids.includes(vid)) { const p = Game.getPerson(vid); if (p) { p.items = []; p.equipped = {}; } }
  }
  ids.forEach(vid => arm(Game, vid));
  v.health = v.health || {}; v.sick = v.sick || {}; v.away = v.away || {};
  for (const vid of v.roster) { v.health[vid] = 100; delete v.sick[vid]; delete v.away[vid]; }
  v.winPlan = {};
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.tableSeat = () => ({ seat: 'none', detail: { w5: 0 } });
  Game.unlockedWave = () => 5;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  Game.npcNode = () => ({ nx: hx, ny: hy });
  Game.isEngaged = () => false;
  return { ids, says, v, hx, hy };
}
function setEnv(rangerstamp) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  process.env.FIRSTCONTACT = '1';
  delete process.env.INITSTAMP;
  if (rangerstamp === undefined) delete process.env.RANGERSTAMP;
  else process.env.RANGERSTAMP = rangerstamp;
}
function stamped(s) {
  return Object.keys(s.v.winPlan).map(vid => ({ vid, plan: s.v.winPlan[vid] }))
    .find(x => x.plan && x.plan.initStamp) || null;
}

(async () => {
  await aok('armed: wanderer beats forager even when forager hasPlan', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, ['forager', 'wanderer', 'forager']);
    s.v.winPlan[s.ids[0]] = { stage: 'gear', target: null, node: null,
      party: [], sinceDay: 0, holdSinceDay: -1 };
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = stamped(s);
    assert.ok(got, 'stamped');
    assert.strictEqual(got.vid, s.ids[1], 'wanderer stamped, got ' + got.vid);
    assert.strictEqual(Game.npcRangeProfile(got.vid), 'wanderer');
    assert.strictEqual(s.says.length, 1);
    assert.ok(s.says[0].includes(Game.npcName(got.vid)), s.says[0]);
    assert.ok(/two different Producers/.test(s.says[0]), 'truthful count');
  });
  await aok('armed: explorer beats forager; old keys order rangers', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, ['forager', 'explorer', 'wanderer']);
    // both ranger + armored; health key (old order) picks
    // the healthier wanderer over the explorer.
    s.v.health[s.ids[1]] = 80;
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = stamped(s);
    assert.ok(got && got.vid === s.ids[2], 'healthier wanderer, got ' + (got && got.vid));
  });
  await aok('armed fallback: only foragers eligible, stamp fires, voice truthful', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, ['forager', 'forager', 'homebody']);
    Game.winPlanBondsTick(s.hx, s.hy);
    const got = stamped(s);
    assert.ok(got, 'fallback stamp fires (holder existence)');
    assert.strictEqual(Game.npcRangeProfile(got.vid), 'forager');
    assert.strictEqual(s.says.length, 1);
    assert.ok(!/going out to meet|I'll go\.|fit to walk/.test(s.says[0]),
      'no solo-ranging claim: ' + s.says[0]);
    assert.ok(/carry|party|together/.test(s.says[0]), s.says[0]);
    assert.ok(/two different Producers/.test(s.says[0]), 'truthful count');
  });
  await aok('control =0 and unset: exact old ranking (hasPlan forager wins) + old voice', async () => {
    for (const env of ['0', undefined]) {
      setEnv(env);
      const Game = await fresh();
      const s = stage(Game, ['forager', 'wanderer', 'forager']);
      s.v.winPlan[s.ids[0]] = { stage: 'gear', target: null, node: null,
        party: [], sinceDay: 0, holdSinceDay: -1 };
      Game.winPlanBondsTick(s.hx, s.hy);
      const got = stamped(s);
      assert.ok(got && got.vid === s.ids[0],
        'old ranking env=' + env + ', got ' + (got && got.vid));
      assert.ok(!/carry it --|hold the errand|range far alone/.test(s.says[0]),
        'old voice env=' + env + ': ' + s.says[0]);
    }
  });
  await aok('armed: no eligible candidate, no stamp no voice', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, ['forager', 'wanderer', 'explorer']);
    for (const vid of s.v.roster) { const p = Game.getPerson(vid); if (p) { p.items = []; p.equipped = {}; } }
    Game.winPlanBondsTick(s.hx, s.hy);
    assert.ok(!stamped(s));
    assert.strictEqual(s.says.length, 0);
  });
  // ---- analyzer fixtures ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true,
      unlockDay: 60, sitDay: 95, sat: true, facedEver: 2, facedAtSit: 2,
      deedMetAtSit: true, deedMetDay: 70, windowDays: 36,
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 11, residual: 0 },
      subs: {}, days: [], fitHolderDays: 30, zeroFitHolder: false,
      sweeps: 1, voices: 1, blocks: 1, noCompanion: 0, initStamps: 1,
      sweepLines: [], stampLines: [{ day: 60, line: 'x' }],
      starvation: 0, deaths: 80, villageDeaths: 80, personDeaths: 5,
      holderProfiles: { a: 'forager' }, errors: 0, errorList: [] }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed',
      buckets: { 'deed-met': 25, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 6, residual: 0 },
      holderProfiles: { a: 'wanderer' } }, over || {}));
  }
  ok('analyzer GO fixture (never-asked 11 -> 6)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false);
  });
  ok('analyzer NO-GO never-asked not down 40%', () => {
    const v = AN.verdict([row()], [armedRow({
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 9, residual: 0 } })]);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.primary, false);
  });
  ok('analyzer INSUFFICIENT control never-asked <10', () => {
    const v = AN.verdict([row({
      buckets: { 'deed-met': 30, 'sweep-fired': 0, 'no-fit-holder': 0,
        'fresh-sign': 0, 'sweep-blocked': 0, 'gate-never-asked': 5, residual: 0 } })],
      [armedRow()]);
    assert.strictEqual(v.verdict, 'INSUFFICIENT-DATA');
  });
  ok('analyzer deaths breach village definition = NO-GO + pilotKill', () => {
    const v = AN.verdict([row()], [armedRow({ deaths: 82, villageDeaths: 82 })]);
    assert.strictEqual(v.deathsVillage, false);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer residual = INVALID', () => {
    const v = AN.verdict([row()], [armedRow({
      buckets: { 'deed-met': 25, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 6, residual: 1 } })]);
    assert.strictEqual(v.verdict, 'INVALID');
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
