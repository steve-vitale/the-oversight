// test-sim-deedparty-a.js — proof for deed-party companion
// supply (arm sim-deedparty-a): widened Haven-sensed pool
// (profile waived, trust floor 10) + 3-candidate fallback +
// armed pick for w5seek holders only; ask voice truthful
// <=1/day; DEEDPARTY=0 exact old; DEEDPARTY=1/W5SEEK=0
// inert; broken controls (distrusted, away, unarmed holder);
// analyzer verdict fixtures incl. broken controls.
// Usage: SEED=777101 node scripts/test-sim-deedparty-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'deedparty-analyze-20261206'));
const DRV = require(path.join(__dirname, 'deedparty-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777101', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'deedparty-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Stage: armed w5seek holder at Haven, stage party. Only
// `keep` companions remain eligible-pool members (everyone
// else trust 0); rank stubbed to roster order for determinism.
function stage(Game, keep) {
  const v = Game.state.village;
  const holder = v.roster.find(x => x !== Game.villagerId &&
    Game.npcRangeProfile(x) === 'explorer');
  v.trust = v.trust || {};
  for (const vid of v.roster) if (vid !== holder && keep.indexOf(vid) === -1) v.trust[vid] = 0;
  v.winPlan = v.winPlan || {};
  v.winPlan[holder] = { stage: 'party', target: null, needWave: 5, w5seek: true,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  arm(Game, holder);
  Game.companionRank = (vid, list) => list.map(id => ({ id }));
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  return { holder, says, plan: v.winPlan[holder], v };
}
function expedOf(Game, vid) {
  return ((((Game.state.village || {}).agency || {}).exped) || {})[vid] || null;
}
function widenedTarget(Game, holder) {
  // a Haven villager the OLD gates reject: non-ranger profile
  // or trust <15, but walkable (range>=1) and trust>=10.
  return Game.state.village.roster.find(x => x !== holder && x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1 &&
    ((Game.state.village.trust || {})[x] == null || Game.state.village.trust[x] >= 10) &&
    (Game.npcRangeProfile(x) !== 'wanderer' && Game.npcRangeProfile(x) !== 'explorer' ||
     ((Game.state.village.trust || {})[x] != null && Game.state.village.trust[x] < 15)));
}

(async () => {
  ok('flags: W5SEEK=1 both legs, DEEDPARTY 0/1, substrate asserted', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['DOORVOICE', 'DOORREACT', 'WAITFULL', 'CAPFIRST'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '1');
  });

  await aok('armed: widened-only companion (old gates reject) launches party of 2 armed + ask voice', async () => {
    process.env.W5SEEK = '1'; process.env.DEEDPARTY = '1';
    const Game = await fresh();
    const holder0 = Game.state.village.roster.find(x => x !== Game.villagerId &&
      Game.npcRangeProfile(x) === 'explorer');
    const target = widenedTarget(Game, holder0);
    assert.ok(target, 'widened target exists in fixture');
    const { holder, says, plan, v } = stage(Game, [target]);
    arm(Game, target);
    Game.winPlanHavenTick(holder, 4, 4);
    assert.ok(expedOf(Game, holder), 'holder out');
    assert.ok(expedOf(Game, target), 'companion out');
    assert.deepStrictEqual(plan.party, [target]);
    assert.strictEqual(plan.stage, 'hunt');
    const st = v.winPlanStats;
    assert.strictEqual(st.deedpartyLaunches, 1);
    assert.strictEqual(st.deedpartyWidened, 1);
    assert.strictEqual(st.deedpartyVoices, 1);
    const ask = says.filter(s => AN.ASK_RE.test(s));
    assert.strictEqual(ask.length, 1, JSON.stringify(says));
    const hn = Game.getPerson(holder).name.split(' ')[0];
    const cn = Game.getPerson(target).name.split(' ')[0];
    assert.ok(ask[0].includes(hn) && ask[0].includes(cn), ask[0]);
    console.log('  ask:', ask[0]);
  });

  await aok('identity: DEEDPARTY=0 exact old — widened-only companion never picked, holder waits', async () => {
    process.env.W5SEEK = '1'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const holder0 = Game.state.village.roster.find(x => x !== Game.villagerId &&
      Game.npcRangeProfile(x) === 'explorer');
    const target = widenedTarget(Game, holder0);
    const { holder, says, v } = stage(Game, [target]);
    arm(Game, target);
    Game.winPlanHavenTick(holder, 4, 4);
    assert.ok(!expedOf(Game, holder) && !expedOf(Game, target));
    assert.ok(!(v.winPlanStats || {}).deedpartyLaunches);
    assert.strictEqual(says.filter(s => AN.ASK_RE.test(s)).length, 0);
  });

  await aok('inert: DEEDPARTY=1 with W5SEEK=0 — widened pool never opens', async () => {
    process.env.W5SEEK = '0'; process.env.DEEDPARTY = '1';
    const Game = await fresh();
    const holder0 = Game.state.village.roster.find(x => x !== Game.villagerId &&
      Game.npcRangeProfile(x) === 'explorer');
    const target = widenedTarget(Game, holder0);
    const { holder, v } = stage(Game, [target]);
    arm(Game, target);
    Game.winPlanHavenTick(holder, 4, 4);
    assert.ok(!expedOf(Game, target));
    assert.ok(!(v.winPlanStats || {}).deedpartyLaunches);
  });

  await aok('broken controls: distrusted (<10) / away / unarmed holder never launch widened', async () => {
    process.env.W5SEEK = '1'; process.env.DEEDPARTY = '1';
    for (const mutate of [
      (G, holder, target) => { G.state.village.trust[target] = 5; },
      (G, holder, target) => { G.state.village.away = G.state.village.away || {}; G.state.village.away[target] = true; },
      (G, holder) => { const p = G.getPerson(holder); p.items = []; p.equipped = {}; },
    ]) {
      const Game = await fresh();
      const holder0 = Game.state.village.roster.find(x => x !== Game.villagerId &&
        Game.npcRangeProfile(x) === 'explorer');
      const target = widenedTarget(Game, holder0);
      const { holder } = stage(Game, [target]);
      arm(Game, target);
      mutate(Game, holder, target);
      Game.winPlanHavenTick(holder, 4, 4);
      assert.ok(!expedOf(Game, target), 'companion stays home');
    }
  });

  await aok('fallback: first candidate sick/unlaunchable, second widened candidate launches', async () => {
    process.env.W5SEEK = '1'; process.env.DEEDPARTY = '1';
    const Game = await fresh();
    const v0 = Game.state.village;
    const holder0 = v0.roster.find(x => x !== Game.villagerId &&
      Game.npcRangeProfile(x) === 'explorer');
    const pool = v0.roster.filter(x => x !== holder0 && x !== Game.villagerId &&
      Game.npcMaxDist(x) >= 1 &&
      ((v0.trust || {})[x] == null || v0.trust[x] >= 10));
    assert.ok(pool.length >= 2, 'two pool candidates');
    const [first, second] = pool;
    const { holder, v } = stage(Game, [first, second]);
    arm(Game, first); arm(Game, second);
    v.sick = v.sick || {}; v.sick[first] = true;
    Game.winPlanHavenTick(holder, 4, 4);
    assert.ok(expedOf(Game, second) && !expedOf(Game, first));
    assert.strictEqual(v.winPlanStats.deedpartyFallbacks, 1);
    assert.strictEqual(v.winPlanStats.deedpartyLaunches, 1);
  });

  await aok('supply-gap only: old-eligible companion exists -> dawn ask never fires', async () => {
    process.env.W5SEEK = '1'; process.env.DEEDPARTY = '1';
    const Game = await fresh();
    const v0 = Game.state.village;
    const holder0 = v0.roster.find(x => x !== Game.villagerId &&
      Game.npcRangeProfile(x) === 'explorer');
    const old = v0.roster.find(x => x !== holder0 && x !== Game.villagerId &&
      (Game.npcRangeProfile(x) === 'wanderer' || Game.npcRangeProfile(x) === 'explorer'));
    const { holder, v } = stage(Game, [old]);
    v.trust[old] = 20;
    arm(Game, old);
    Game.winPlanHavenTick(holder, 4, 4);
    assert.ok(!expedOf(Game, holder) && !expedOf(Game, old),
      'ordinary brain launch owns the day');
    assert.ok(!(v.winPlanStats || {}).deedpartyLaunches);
  });

  ok('analyzer verdict: GO fixture passes, faced-flat broken control NO-GOs', () => {
    const row = (o) => Object.assign({
      seatKind: 'lesser', subflags: [], nationalEver: true, regionalEver: true,
      lesserEver: true, fullEver: false, satEver: true, won: true, path: 'x',
      maxWave: 5, gameDays: 95, windowDays: 30, villageLost: false,
      vpDeaths: 4, starv: 0, deaths: 5, errors: 0,
      seek: { eligible: true, holderDays: 20, w5seekHolderDays: 15,
        partyStageDays: 10, huntStageDays: 5, directed: 1, incidental: 0,
        launches: 3, facedEnd: 1, voice: [], ask: [], askMaxPerDay: 0,
        dpLaunches: 0, dpWidened: 0, dpFallbacks: 0, dpVoices: 0,
        gateSeek: 0, gateW5seek: 0, gateAvoid: 0 },
    }, o || {});
    const control = Array.from({ length: 16 }, () => row());
    const armed = Array.from({ length: 16 }, (_, i) => {
      const r = row();
      r.seek = Object.assign({}, r.seek, {
        facedEnd: i < 8 ? 2 : 1, directed: 2, partyStageDays: 5,
        dpLaunches: 1, dpWidened: 1, dpVoices: i === 0 ? 1 : 0,
        ask: i === 0 ? [{ day: 80, line: 'x Walk with me' }] : [],
        askMaxPerDay: i === 0 ? 1 : 0 });
      return r;
    });
    // control directed-seeds 16 already; drop control directed on half
    control.forEach((r, i) => { if (i >= 8) r.seek.directed = 0; });
    const v = AN.verdict(control, armed);
    assert.ok(v.gate && v.primaryFaced && v.mechanism && v.voice &&
      v.identity && v.guardrails && v.go, JSON.stringify(v, null, 1));
    const flat = armed.map(r => { const c = row();
      c.seek = Object.assign({}, r.seek, { facedEnd: 1 }); return c; });
    const v2 = AN.verdict(control, flat);
    assert.ok(!v2.primaryFaced && !v2.go, 'activity without faced movement NO-GOs');
    const p = AN.pilotGate(control.slice(0, 8), armed.slice(0, 8));
    assert.ok(p.extend, 'pilot extension fixture');
  });

  console.log(pass + '/' + pass + ' proof checks passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
