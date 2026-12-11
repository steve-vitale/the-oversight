// test-sim-compwide-a.js — proof for sign+launch+widened
// companion (arm sim-compwide-a), layered on SIGNLAUNCH=1:
// fresh sign + deed-unmet + companion eligible ONLY under
// the widened rule (non-ranger profile, trust 12, present
// at Haven, armed with encounter gear) launches COMPWIDE=1
// and does not COMPWIDE=0/unset (exact old, broken
// control); COMPWIDE without SIGNLAUNCH inert; trust<10 /
// unarmed widened candidates still excluded; non-widened
// companion still preferred; ask + reason voice truthful;
// analyzer verdict fixtures incl. broken controls.
// Usage: SEED=777190 node scripts/test-sim-compwide-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'compwide-analyze-20261211'));
const DRV = require(path.join(__dirname, 'compwide-driver-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777190', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'compwide-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
// Encounter gear, not fresh solo: spear + bark armor both.
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
const isRanger = (Game, x) =>
  Game.npcRangeProfile(x) === 'wanderer' || Game.npcRangeProfile(x) === 'explorer';
// Stage: armed w5seek holder + ONE widened-only companion
// (non-ranger, trust 12) at Haven; everyone else trust 0,
// so no non-widened candidate exists. Wave 5 + pantry
// staged at deed-window conditions; fixtures override.
function stage(Game) {
  const v = Game.state.village;
  const holder = v.roster.find(x => x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1 && isRanger(Game, x));
  const companion = v.roster.find(x => x !== holder && x !== Game.villagerId &&
    !isRanger(Game, x) && Game.npcMaxDist(x) >= 1);
  assert.ok(holder && companion, 'holder+widened companion fixture');
  v.trust = v.trust || {};
  for (const vid of v.roster) v.trust[vid] = vid === companion ? 12 : 0;
  v.winPlan = v.winPlan || {};
  v.winPlan[holder] = { stage: 'party', target: null, needWave: 5, w5seek: true,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  arm(Game, holder); arm(Game, companion);
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.unlockedWave = () => 5;
  Game.pantryDaysEstimate = () => 10;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  return { holder, companion, says, v, hx, hy, plan: v.winPlan[holder] };
}
function expedOf(Game, vid) {
  return ((((Game.state.village || {}).agency || {}).exped) || {})[vid] || null;
}
function plantSign(Game, v, source, ageDays, hx, hy) {
  const day = Game.state.scholar.day;
  const x = hx <= 4 ? hx + 3 : hx - 3;
  v.meetSigns = [{ mid: 'editor', x, y: hy, day: day - ageDays, source, kind: 'met' }];
  return v.meetSigns[0];
}
function setEnv(compwide, signlaunch) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = signlaunch === undefined ? '1' : signlaunch;
  if (compwide === undefined) delete process.env.COMPWIDE;
  else process.env.COMPWIDE = compwide;
}

(async () => {
  ok('flags: SIGNLAUNCH=1 both legs, COMPWIDE only delta', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.SIGNLAUNCH, '1');
    assert.strictEqual(process.env.COMPWIDE, '0');
    assert.strictEqual(process.env.SIGNSCHOLAR, '1');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    for (const k of ['DOORVOICE', 'DOORREACT', 'WAITFULL', 'CAPFIRST'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.SIGNLAUNCH, '1');
    assert.strictEqual(process.env.COMPWIDE, '1');
  });

  await aok('COMPWIDE=1: widened-only companion launches directed pair, ask+reason voice truthful', async () => {
    setEnv('1');
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy, plan } = stage(Game);
    assert.ok(!isRanger(Game, companion), 'companion is widened-only by profile');
    assert.strictEqual(v.trust[companion], 12, 'and by trust<15');
    const sign = plantSign(Game, v, holder, 2, hx, hy);
    Game.winPlanHavenTick(holder, hx, hy);
    const ex = expedOf(Game, holder), exc = expedOf(Game, companion);
    assert.ok(ex && exc, 'pair out');
    assert.strictEqual(ex.tx, sign.x); assert.strictEqual(exc.tx, sign.x);
    assert.ok(ex.meetSign && exc.meetSign, 'both stamped directed');
    assert.strictEqual(plan.stage, 'hunt');
    assert.deepStrictEqual(plan.party, [companion]);
    const st = v.winPlanStats;
    assert.strictEqual(st.signLaunchLaunches, 1);
    assert.strictEqual(st.compWideLaunches, 1);
    assert.strictEqual(st.compWideVoices, 1);
    assert.strictEqual(st.signLaunchVoices, 1);
    assert.strictEqual(st.meetDirectedDeedUnmet, 1);
    const ask = says.filter(s => AN.COMPWIDE_RE.test(s));
    const reason = says.filter(s => AN.SIGNLAUNCH_RE.test(s));
    assert.strictEqual(ask.length, 1, JSON.stringify(says));
    assert.strictEqual(reason.length, 1, JSON.stringify(says));
    const hn = Game.getPerson(holder).name.split(' ')[0];
    const cn = Game.getPerson(companion).name.split(' ')[0];
    assert.ok(ask[0].includes(hn) && ask[0].includes(cn), ask[0]);
    assert.ok(/\bI met\b/.test(reason[0]), reason[0]);
    assert.ok(reason[0].includes('2 days ago'), reason[0]);
    assert.ok(!AN.SIGNLAUNCH_SELF_RE.test(reason[0]), reason[0]);
    console.log('  ask:', ask[0]);
    console.log('  reason:', reason[0]);
  });

  await aok('identity broken control: COMPWIDE=0/unset widened-only fixture = exact old (no launch)', async () => {
    for (const val of ['0', undefined]) {
      setEnv(val);
      const Game = await fresh();
      const s = stage(Game);
      plantSign(Game, s.v, s.holder, 2, s.hx, s.hy);
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.ok(!expedOf(Game, s.holder), 'holder stays val=' + val);
      assert.ok(!expedOf(Game, s.companion), 'companion stays val=' + val);
      assert.strictEqual(s.plan.stage, 'party');
      const st = s.v.winPlanStats || {};
      assert.ok(!st.signLaunchLaunches, 'no launch stat');
      assert.ok(!st.compWideLaunches && !st.compWideVoices, 'no compwide stats');
      assert.strictEqual(st.signLaunchNoCompanion, 1, 'old no-companion block');
      assert.strictEqual(s.says.filter(x => AN.COMPWIDE_RE.test(x)).length, 0);
      assert.strictEqual(s.says.filter(x => AN.SIGNLAUNCH_RE.test(x)).length, 0);
    }
  });

  await aok('inert + exclusions: no SIGNLAUNCH, trust<10, unarmed widened all stay home', async () => {
    // COMPWIDE=1 without SIGNLAUNCH
    setEnv('1', '0');
    let Game = await fresh();
    let s = stage(Game);
    plantSign(Game, s.v, s.holder, 2, s.hx, s.hy);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(!expedOf(Game, s.holder), 'inert without SIGNLAUNCH');
    assert.ok(!(s.v.winPlanStats || {}).compWideLaunches);
    // trust 9: actively distrusted, widened floor is 10
    setEnv('1');
    Game = await fresh();
    s = stage(Game);
    s.v.trust[s.companion] = 9;
    plantSign(Game, s.v, s.holder, 2, s.hx, s.hy);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(!expedOf(Game, s.holder), 'trust<10 excluded');
    assert.strictEqual(s.v.winPlanStats.signLaunchNoCompanion, 1);
    // unarmed + unarmored widened candidate: gear gate stands
    setEnv('1');
    Game = await fresh();
    s = stage(Game);
    const p = Game.getPerson(s.companion);
    p.items = []; p.equipped = {};
    Game.villagerGearUp = () => {}; // no stash rescue in fixture
    plantSign(Game, s.v, s.holder, 2, s.hx, s.hy);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(!expedOf(Game, s.holder), 'unarmed widened excluded, no solo');
    assert.ok(!(s.v.winPlanStats || {}).compWideLaunches);
    // trust-boundary 10 (default) launches
    setEnv('1');
    Game = await fresh();
    s = stage(Game);
    s.v.trust[s.companion] = 10;
    plantSign(Game, s.v, s.holder, 2, s.hx, s.hy);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(expedOf(Game, s.holder), 'trust=10 boundary launches');
    assert.strictEqual(s.v.winPlanStats.compWideLaunches, 1);
  });

  await aok('preference: non-widened companion present = ordinary pick, compwide silent', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game);
    const ranger = s.v.roster.find(x => x !== s.holder && x !== s.companion &&
      x !== Game.villagerId && isRanger(Game, x) && Game.npcMaxDist(x) >= 1);
    assert.ok(ranger, 'ranger fixture');
    s.v.trust[ranger] = 20;
    arm(Game, ranger);
    plantSign(Game, s.v, s.holder, 2, s.hx, s.hy);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(expedOf(Game, s.holder), 'launched');
    assert.deepStrictEqual(s.plan.party, [ranger], 'usual pool preferred');
    assert.ok(!(s.v.winPlanStats || {}).compWideLaunches, 'no widened pick');
    assert.strictEqual(s.says.filter(x => AN.COMPWIDE_RE.test(x)).length, 0);
  });

  ok('analyzer verdict fixtures: GO shape passes, deed-flat/mechanism/starvation broken controls NO-GO', () => {
    const row = (over) => Object.assign({
      nationalEver: true, regionalEver: true, lesserEver: true, fullEver: false,
      satEver: true, seatKind: 'lesser', won: true, maxWave: 5, gameDays: 90,
      villageLost: false, vpDeaths: 5, starv: 0, deaths: 80, errors: 0,
      path: 'beloved', primary: 'x', subflags: [],
      seek: { eligible: true, holderDays: 10, w5seekHolderDays: 10, partyStageDays: 5,
        huntStageDays: 5, directed: 2, incidental: 0, launches: 10, facedEnd: 1,
        voice: [], gateSeek: 0, gateW5seek: 0, gateAvoid: 0, ask: [], meetVoice: [],
        meetMaxPerDay: 0, signsEver: 0, meetSignsNoted: 0, meetDirected: 0,
        meetVoices: 0, meetStaleVoices: 0, meetSignGroundPicks: 0,
        meetEmptyReturns: 0, scholarSignsNoted: 0, scholarHavenSigns: 0,
        meetDirectedScholarSign: 0, meetDirectedDeedUnmet: 0,
        meetFirstPersonVoices: 0, selfThirdLines: 0, dpLaunches: 0,
        signLaunchLaunches: 0, signLaunchVoices: 0, signLaunchBlocks: 1,
        signLaunchNoCompanion: 1, signLaunchVoiceLines: 0,
        compWideLaunches: 0, compWideVoices: 0, compWideVoiceLines: 0 },
    }, over || {});
    const control = Array.from({ length: 16 }, () => row());
    const armedRow = () => { const r = row(); r.seek = Object.assign({}, r.seek, {
      facedEnd: 2, signLaunchLaunches: 1, signLaunchVoices: 1,
      signLaunchVoiceLines: 1, signLaunchBlocks: 0, signLaunchNoCompanion: 0,
      compWideLaunches: 1, compWideVoices: 1, compWideVoiceLines: 1 }); return r; };
    const armed = Array.from({ length: 16 }, armedRow);
    const v = AN.verdict(control, armed);
    assert.strictEqual(v.go, true, JSON.stringify({ gate: v.gate, primary: v.primaryFaced,
      mech: v.mechanism, voice: v.voice, id: v.identity, guard: v.guardrails }));
    const flat = Array.from({ length: 16 }, () => { const r = armedRow(); r.seek.facedEnd = 1; return r; });
    assert.strictEqual(AN.verdict(control, flat).primaryFaced, false);
    assert.strictEqual(AN.verdict(control, flat).go, false);
    const noMech = Array.from({ length: 16 }, (x, i) => {
      const r = armedRow();
      if (i >= 1) { r.seek.compWideLaunches = 0; r.seek.compWideVoices = 0; r.seek.compWideVoiceLines = 0; }
      return r;
    });
    assert.strictEqual(AN.verdict(control, noMech).mechanism, false,
      'compwide seeds 1/16 < 2 bar');
    const noReduce = Array.from({ length: 16 }, () => {
      const r = armedRow(); r.seek.signLaunchNoCompanion = 1; return r;
    });
    assert.strictEqual(AN.verdict(control, noReduce).mechanism, false,
      'no-companion blocks not reduced');
    const guard = Array.from({ length: 16 }, () => { const r = armedRow(); r.starv = 1; return r; });
    assert.strictEqual(AN.verdict(control, guard).guardrails, false, 'starvation up breaks guardrail');
  });

  console.log(pass + '/' + pass + ' compwide proof checks passed');
})().catch(e => { console.error(e); process.exit(1); });
