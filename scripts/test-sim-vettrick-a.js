// test-sim-vettrick-a.js — proof for trick-aware vetseek
// (arm sim-vettrick-a): preference picks trick-known heard
// wave-4 species over trick-unknown first-heard, exact-old
// fallback when none known, perception-clean (unheard
// trick-known never targeted, suburb never), VETTRICK=0
// exact old, steering pick only for vetseek plan with
// trick-known target, voice once-per-species truthful.
// Usage: node scripts/test-sim-vettrick-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const DRV = require(path.join(__dirname, 'vettrick-driver-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = 777301;
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'vettrick-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, torso: { itemId: 'bark_armor' } });
}
// Binding veterans=0, heard channels empty, no tricks known.
function stage(Game) {
  const v = Game.state.village;
  const vid = v.roster.find(x => x !== Game.villagerId);
  v.winPlan = v.winPlan || {};
  v.winPlan[vid] = { stage: 'party', target: null, needWave: null,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  Game.standingDeferral = w => ({ wave: w, deferred: w === 5, grandfathered: false });
  Game.waveUnlockReady = w => ({ wave: w, ready: false, veterans: 0,
    short: ['veterans'], demand: { veterans: 2 } });
  Game.tableActive = () => false;
  Game.state.villageSlain = {};
  Game.state.villageLastSeenDay = {};
  Game.state.villagerTricks = {};
  if (Game.state.scholar) { Game.state.scholar.prog = Game.state.scholar.prog || {}; Game.state.scholar.prog.deeds = { wavesFaced: {} }; }
  v.agency = v.agency || {}; v.agency.know = v.agency.know || {}; v.agency.know[vid] = { fought: [] };
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  return { vid, says, plan: v.winPlan[vid] };
}
const vtVoice = says => says.filter(s => /know the trick/i.test(s));
// heard order: know.fought reversed, so fought=[influencer,
// reunion] makes reunion first-heard, influencer second.
function heardPair(Game, vid) {
  Game.state.village.agency.know[vid].fought = ['influencer', 'reunion'];
}

(async () => {
  ok('flags: VETSEEK=1 both legs, VETTRICK only difference, substrate pinned', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.VETSEEK, '1');
    assert.strictEqual(process.env.VETTRICK, '0');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.SIGNSCHOLAR, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.SIGNLAUNCH, '0');
    DRV.setFlags('armed');
    assert.strictEqual(process.env.VETSEEK, '1');
    assert.strictEqual(process.env.VETTRICK, '1');
  });

  await aok('env-off exact old: VETTRICK=0 first-heard pick despite known trick, no voice/pref', async () => {
    process.env.VETSEEK = '1'; process.env.VETTRICK = '0';
    const Game = await fresh(); const { vid, says, plan } = stage(Game);
    heardPair(Game, vid);
    Game.state.villagerTricks = { influencer: true };
    assert.strictEqual(Game.villageKnowsTrick('influencer'), true);
    assert.strictEqual(Game.villageKnowsTrick('reunion'), false);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.vetseek, true);
    assert.strictEqual(plan.target, 'reunion', 'exact old first-heard');
    assert.strictEqual(vtVoice(says).length, 0);
    assert.ok(!((Game.state.village.winPlanStats || {}).vettrickPrefs));
  });

  await aok('preference: trick-known heard species wins over trick-unknown first-heard, voice once', async () => {
    process.env.VETSEEK = '1'; process.env.VETTRICK = '1';
    const Game = await fresh(); const { vid, says, plan } = stage(Game);
    heardPair(Game, vid);
    Game.state.villagerTricks = { influencer: true };
    arm(Game, vid);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.vetseek, true);
    assert.strictEqual(plan.needWave, 4);
    assert.strictEqual(plan.target, 'influencer');
    assert.strictEqual(Game.state.village.winPlanStats.vettrickPrefs, 1);
    assert.strictEqual(vtVoice(says).length, 1, JSON.stringify(says));
    console.log('  voice:', vtVoice(says)[0]);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(vtVoice(says).length, 1, 'no repeat');
    assert.strictEqual(Game.state.village.winPlanStats.vettrickPrefs, 1);
  });

  await aok('no preference invented: none trick-known -> exact old fallback, no voice', async () => {
    process.env.VETSEEK = '1'; process.env.VETTRICK = '1';
    const Game = await fresh(); const { vid, says, plan } = stage(Game);
    heardPair(Game, vid);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.target, 'reunion');
    assert.strictEqual(vtVoice(says).length, 0);
    assert.ok(!((Game.state.village.winPlanStats || {}).vettrickPrefs));
  });

  await aok('perception-clean: unheard trick-known never targeted; suburb never', async () => {
    process.env.VETSEEK = '1'; process.env.VETTRICK = '1';
    const Game = await fresh(); const { vid, plan } = stage(Game);
    Game.state.village.agency.know[vid].fought = ['reunion'];
    Game.state.villagerTricks = { influencer: true, suburb: true };
    Game.state.villageSlain = { suburb: 1 };
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.target, 'reunion', 'influencer unheard, suburb excluded');
  });

  await aok('steering: vetseek plan + trick-known target meets it ~p0.5; env-off no picks', async () => {
    const run = async (vt) => {
      process.env.VETSEEK = '1'; process.env.VETTRICK = vt;
      delete process.env.MEETSUPPLY; delete process.env.W5SEEK;
      const Game = await fresh(); const { vid, plan } = stage(Game);
      const v = Game.state.village;
      plan.stage = 'hunt'; plan.vetseek = true; plan.needWave = 4; plan.target = 'influencer';
      Game.state.villagerTricks = { influencer: true };
      v.agency.exped = {}; v.agency.exped[vid] = { tx: 2, ty: 2, encounters: [] };
      const pool = (Game.data.monsters || []).filter(m => (m.wave | 0) === 4);
      assert.ok(pool.length >= 8 && pool.some(m => m.id === 'influencer'));
      Game.monsterWavePool = () => pool;
      const met = [];
      Game.winPlanFightGate = (v2, mdef) => { met.push(mdef.id); return { avoid: true, reason: 'proof', party: [v2] }; };
      Game.winPlanNoteSighting = () => {};
      if (Game.isPostFleeResting) Game.isPostFleeResting = () => false;
      for (let i = 0; i < 60; i++) Game.expeditionMonster(vid, 2, true);
      return { met, picks: (v.winPlanStats || {}).vettrickPicks || 0 };
    };
    const armed = await run('1');
    const armedTarget = armed.met.filter(id => id === 'influencer').length;
    console.log('  armed target meets', armedTarget, '/60 picks', armed.picks);
    assert.strictEqual(armed.met.length, 60);
    assert.ok(armedTarget >= 15, 'steered well above uniform ~7: ' + armedTarget);
    assert.ok(armed.picks >= 10);
    const control = await run('0');
    console.log('  control target meets', control.met.filter(id => id === 'influencer').length, '/60 picks', control.picks);
    assert.strictEqual(control.picks, 0, 'env-off never steers');
  });

  await aok('gate chain: geared trio seeks trick-known target (vetseekContacts), trick-unknown held', async () => {
    process.env.VETSEEK = '1'; process.env.VETTRICK = '1'; delete process.env.VETREENGAGE;
    const Game = await fresh(); const { vid, plan } = stage(Game);
    const v = Game.state.village;
    const others = v.roster.filter(x => x !== vid && x !== Game.villagerId).slice(0, 2);
    [vid].concat(others).forEach(x => arm(Game, x));
    plan.stage = 'hunt'; plan.vetseek = true; plan.needWave = 4; plan.target = 'influencer';
    plan.party = others.slice();
    v.agency.exped = {};
    [vid].concat(others).forEach(x => { v.agency.exped[x] = { tx: 2, ty: 2 }; });
    Game.state._standingDeferBeat = { 5: 1 };
    Game.villagerFightAllies = () => others.slice();
    Game.state.villagerTricks = { influencer: true };
    const inf = (Game.data.monsters || []).find(m => m.id === 'influencer');
    const r = Game.winPlanFightGate(vid, inf);
    assert.ok(r && r.seek, 'trio seeks trick-known: ' + JSON.stringify(r));
    assert.strictEqual((v.winPlanStats || {}).vetseekContacts, 1);
    const reu = (Game.data.monsters || []).find(m => m.id === 'reunion');
    const r2 = Game.winPlanFightGate(vid, reu);
    assert.ok(!r2 || !r2.seek, 'trick-unknown not seek: ' + JSON.stringify(r2));
    assert.ok(((v.winPlanStats || {}).trickHolds || 0) >= 1);
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exit(1); });
