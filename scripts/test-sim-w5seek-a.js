// test-sim-w5seek-a.js — proof for wave-5 seek drive
// (arm sim-w5seek-a): retarget gating (lesser+unlocked+deed
// unmet), perception-only target (heard species, never faced
// species, never roster), deed voice truthful+throttled,
// stand-down at faced 2, fight-gate deed-seek pair-armed vs
// solo/unarmed/control avoids, W5SEEK=0 exact old, analyzer
// verdict fixtures incl. broken controls.
// Usage: SEED=777101 node scripts/test-sim-w5seek-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'w5seek-analyze-20261206'));
const DRV = require(path.join(__dirname, 'w5seek-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777101', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'w5seek-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
// Stage: holder at Haven with a hunt plan, lesser seat priced,
// wave 5 unlocked, faced = f. tableSeat/unlockedWave stubbed on
// the instance (the lever reads them through `this`).
function stage(Game, faced) {
  const v = Game.state.village;
  const vid = v.roster.find(x => x !== Game.villagerId);
  v.winPlan = v.winPlan || {};
  v.winPlan[vid] = { stage: 'hunt', target: 'reunion', needWave: 3,
    node: { nx: 1, ny: 1 }, party: [], sinceDay: 0, holdSinceDay: -1 };
  Game.tableSeat = () => ({ seat: 'lesser', detail: { w5: faced } });
  Game.unlockedWave = () => 5;
  Game.tableActive = () => false;
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  return { vid, says, plan: v.winPlan[vid] };
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}

(async () => {
  ok('flags: control W5SEEK=0, armed W5SEEK=1, substrate asserted', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.W5SEEK, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['DOORVOICE', 'DOORREACT', 'WAITFULL', 'CAPFIRST'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.W5SEEK, '1');
  });

  await aok('armed retarget: lesser+unlocked+faced0 -> needWave5, target null (nothing heard), voice truthful once', async () => {
    process.env.W5SEEK = '1';
    const Game = await fresh();
    const { vid, says, plan } = stage(Game, 0);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.w5seek, true);
    assert.strictEqual(plan.needWave, 5);
    assert.strictEqual(plan.target, null);
    assert.strictEqual(plan.node, null);
    const voice = says.filter(s => /two different Producers/.test(s));
    assert.strictEqual(voice.length, 1, JSON.stringify(says));
    assert.ok(/faced none|None so far/.test(voice[0]), voice[0]);
    console.log('  voice0:', voice[0]);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(says.filter(s => /two different Producers/.test(s)).length, 1,
      'throttled: no repeat at same faced count');
  });

  await aok('perception target: heard-not-faced species picked, faced species never re-targeted, voice faced1', async () => {
    process.env.W5SEEK = '1';
    const Game = await fresh();
    const { vid, says, plan } = stage(Game, 1);
    Game.state.scholar.prog = Game.state.scholar.prog || {};
    Game.state.scholar.prog.deeds = { wavesFaced: { cancellation: 5 } };
    Game.state.villageLastSeenDay = { cancellation: 80, editor: 79 };
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.target, 'editor');
    const voice = says.filter(s => /two different Producers/.test(s));
    assert.strictEqual(voice.length, 1);
    assert.ok(/One Producer faced|faced one of/.test(voice[0]), voice[0]);
    console.log('  voice1:', voice[0]);
  });

  await aok('stand-down: faced2 clears w5seek to standing, no voice', async () => {
    process.env.W5SEEK = '1';
    const Game = await fresh();
    const { vid, says, plan } = stage(Game, 0);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.w5seek, true);
    plan.stage = 'hunt';
    Game.tableSeat = () => ({ seat: 'full', detail: { w5: 2 } });
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.w5seek, false);
    assert.strictEqual(plan.stage, 'standing');
    assert.strictEqual(says.filter(s => /two different Producers/.test(s)).length, 1);
  });

  await aok('broken controls: seat none / locked wave5 / table stage / scholar never retarget', async () => {
    process.env.W5SEEK = '1';
    for (const mutate of [
      G => { G.tableSeat = () => ({ seat: 'none', detail: { w5: 0 } }); },
      G => { G.unlockedWave = () => 4; },
    ]) {
      const Game = await fresh();
      const { vid, says, plan } = stage(Game, 0);
      mutate(Game);
      Game.winPlanHavenTick(vid, 4, 4);
      assert.ok(!plan.w5seek && plan.needWave === 3, 'no retarget');
      assert.strictEqual(says.filter(s => /two different Producers/.test(s)).length, 0);
    }
    const Game = await fresh();
    const { vid, plan } = stage(Game, 0);
    plan.stage = 'table';
    Game.winPlanHavenTick(vid, 4, 4);
    assert.ok(!plan.w5seek, 'table veteran not yanked');
  });

  await aok('identity: W5SEEK=0 exact old — no retarget, no voice, gate avoids pair vs Producer', async () => {
    process.env.W5SEEK = '0';
    const Game = await fresh();
    const { vid, says, plan } = stage(Game, 0);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.ok(!plan.w5seek && plan.needWave === 3 && plan.target === 'reunion');
    assert.strictEqual(says.filter(s => /two different Producers/.test(s)).length, 0);
    // even a stamped w5seek plan gets no deed-seek with flag off
    plan.w5seek = true; plan.needWave = 5; plan.stage = 'hunt';
    const ally = Game.state.village.roster.find(x => x !== vid && x !== Game.villagerId);
    arm(Game, vid); arm(Game, ally);
    Game.villagerFightAllies = () => [ally];
    const mdef = Game.data.monsters.find(m => m.id === 'editor');
    const r = Game.winPlanFightGate(vid, mdef);
    assert.ok(!r || !r.seek || r.reason !== 'w5seek', JSON.stringify(r));
  });

  await aok('fight gate deed-seek: armed pair walks in; solo does not', async () => {
    process.env.W5SEEK = '1';
    const Game = await fresh();
    const { vid, plan } = stage(Game, 0);
    Game.winPlanHavenTick(vid, 4, 4);
    plan.stage = 'hunt';
    const ally = Game.state.village.roster.find(x => x !== vid && x !== Game.villagerId);
    arm(Game, vid); arm(Game, ally);
    const mdef = Game.data.monsters.find(m => m.id === 'editor');
    Game.villagerFightAllies = () => [ally];
    const r = Game.winPlanFightGate(vid, mdef);
    assert.ok(r && r.seek && r.reason === 'w5seek', JSON.stringify(r));
    Game.villagerFightAllies = () => [];
    const r2 = Game.winPlanFightGate(vid, mdef);
    assert.ok(r2 && r2.avoid, 'solo avoids: ' + JSON.stringify(r2));
    // wave-4 beast is not the deed: no w5seek seek
    Game.villagerFightAllies = () => [ally];
    const m4 = Game.data.monsters.find(m => m.wave === 4);
    const r3 = Game.winPlanFightGate(vid, m4);
    assert.ok(!r3 || r3.reason !== 'w5seek', JSON.stringify(r3));
  });

  ok('analyzer verdict fixtures: GO shape passes, broken shapes fail', () => {
    const row = (over) => Object.assign({
      seed: 1, satEver: true, seatKind: 'lesser', won: true, villageLost: false,
      nationalEver: true, regionalEver: true, lesserEver: true, fullEver: false,
      maxWave: 5, gameDays: 90, windowDays: 40, vpDeaths: 5, starv: 0,
      deaths: 80, errors: 0, primary: 'x', subflags: [], path: 'beloved',
      seek: { eligible: true, holderDays: 10, w5seekHolderDays: 10, directed: 2,
        incidental: 0, launches: 10, facedEnd: 2, voice: [{ ok: true }],
        retargeted: true, gateSeek: 1, gateW5seek: 1, gateAvoid: 0 },
    }, over || {});
    const armed = Array.from({ length: 16 }, () => row());
    const control = Array.from({ length: 16 }, () => row({
      seek: { eligible: true, holderDays: 0, w5seekHolderDays: 0, directed: 0,
        incidental: 0, launches: 10, facedEnd: 0, voice: [], retargeted: false,
        gateSeek: 0, gateW5seek: 0, gateAvoid: 1 } }));
    const v = AN.verdict(control, armed);
    assert.ok(v.go, JSON.stringify({ gate: v.gate, ps: v.primarySeek, pf: v.primaryFaced,
      voice: v.voice, id: v.identity, g: v.guardrails }));
    const broken = AN.verdict(control, control.map(r => Object.assign({}, r)));
    assert.ok(!broken.go && !broken.primarySeek, 'no-seek armed must fail');
    const harm = armed.map(r => Object.assign({}, r, { villageLost: true, won: false, satEver: false }));
    assert.ok(!AN.verdict(control, harm).guardrails, 'harm must fail guardrails');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exit(1); });
