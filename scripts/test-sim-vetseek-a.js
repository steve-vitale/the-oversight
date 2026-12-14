// test-sim-vetseek-a.js — proof for vetseek wave-4-seek party
// (arm sim-vetseek-a): perception-clean stamp (heard wave-4
// only, never suburb, never roster), binding gate (deferral +
// veterans short), voice once-per-state truthful, stand-down,
// trio pick only for stamped plans, fight-gate seek for geared
// trio / avoid for pair, VETSEEK=0 exact old.
// Usage: node scripts/test-sim-vetseek-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const DRV = require(path.join(__dirname, 'vetseek-driver-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = 777201;
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'vetseek-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Stage: holder at Haven, binding veterans=vets, heard channels empty.
function stage(Game, vets) {
  const v = Game.state.village;
  const vid = v.roster.find(x => x !== Game.villagerId);
  v.winPlan = v.winPlan || {};
  v.winPlan[vid] = { stage: 'party', target: null, needWave: null,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  Game.standingDeferral = w => ({ wave: w, deferred: w === 5, grandfathered: false });
  Game.waveUnlockReady = w => ({ wave: w, ready: false, veterans: vets,
    short: ['veterans'], demand: { veterans: 2 } });
  Game.tableActive = () => false;
  Game.state.villageSlain = {};
  Game.state.villageLastSeenDay = {};
  if (Game.state.scholar) { Game.state.scholar.prog = Game.state.scholar.prog || {}; Game.state.scholar.prog.deeds = { wavesFaced: {} }; }
  v.agency = v.agency || {}; v.agency.know = v.agency.know || {}; v.agency.know[vid] = { fought: [] };
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  return { vid, says, plan: v.winPlan[vid] };
}
const voiceOf = says => says.filter(s => /blood|three strong|hunt in three/i.test(s));

(async () => {
  ok('flags: control VETSEEK=0, armed VETSEEK=1, substrate pinned', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.VETSEEK, '0');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.SIGNSCHOLAR, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.SIGNLAUNCH, '0');
    DRV.setFlags('armed');
    assert.strictEqual(process.env.VETSEEK, '1');
  });

  await aok('perception-clean: binding but nothing heard -> no stamp, no voice', async () => {
    process.env.VETSEEK = '1';
    const Game = await fresh(); const { vid, says, plan } = stage(Game, 0);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.ok(!plan.vetseek && plan.needWave == null);
    assert.strictEqual(voiceOf(says).length, 0);
  });

  await aok('suburb-only heard -> no stamp (leave-counter never a kill target)', async () => {
    process.env.VETSEEK = '1';
    const Game = await fresh(); const { vid, plan } = stage(Game, 0);
    Game.state.village.agency.know[vid].fought = ['suburb'];
    Game.state.villageSlain = { suburb: 1 };
    Game.winPlanHavenTick(vid, 4, 4);
    assert.ok(!plan.vetseek);
  });

  await aok('know.fought wave-4 -> stamp needWave4 target, voice truthful once per state', async () => {
    process.env.VETSEEK = '1';
    const Game = await fresh(); const { vid, says, plan } = stage(Game, 0);
    Game.state.village.agency.know[vid].fought = ['reunion'];
    arm(Game, vid);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.vetseek, true);
    assert.strictEqual(plan.needWave, 4);
    assert.strictEqual(plan.target, 'reunion');
    assert.strictEqual(plan.stage, 'party');
    assert.strictEqual(voiceOf(says).length, 1, JSON.stringify(says));
    assert.ok(/Nobody living|none of the blood/i.test(voiceOf(says)[0]), voiceOf(says)[0]);
    console.log('  voice0:', voiceOf(says)[0]);
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(voiceOf(says).length, 1, 'no repeat at same veterans count');
    // veterans 0 -> 1: new state voices once, truthful count
    Game.waveUnlockReady = w => ({ wave: w, ready: false, veterans: 1, short: ['veterans'], demand: { veterans: 2 } });
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(voiceOf(says).length, 2);
    assert.ok(/One of us is blooded|One blooded/i.test(voiceOf(says)[1]), voiceOf(says)[1]);
    console.log('  voice1:', voiceOf(says)[1]);
  });

  await aok('villageSlain-only heard -> stamp (fire knowledge)', async () => {
    process.env.VETSEEK = '1';
    const Game = await fresh(); const { vid, plan } = stage(Game, 1);
    Game.state.villageSlain = { influencer: 1 };
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.vetseek, true);
    assert.strictEqual(plan.target, 'influencer');
  });

  await aok('not binding (standing not clearing / veterans met) -> no stamp; stand-down clears', async () => {
    process.env.VETSEEK = '1';
    const Game = await fresh(); const { vid, plan } = stage(Game, 0);
    Game.state.village.agency.know[vid].fought = ['reunion'];
    Game.standingDeferral = w => ({ wave: w, deferred: false, grandfathered: false });
    Game.winPlanHavenTick(vid, 4, 4);
    assert.ok(!plan.vetseek, 'no deferral, no stamp');
    Game.standingDeferral = w => ({ wave: w, deferred: w === 5, grandfathered: false });
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.vetseek, true);
    Game.waveUnlockReady = w => ({ wave: w, ready: true, veterans: 2, short: [], demand: { veterans: 2 } });
    Game.winPlanHavenTick(vid, 4, 4);
    assert.strictEqual(plan.vetseek, false, 'stand-down at veterans>=2');
  });

  await aok('env-off identity: VETSEEK=0 no stamp/voice/trio-pick', async () => {
    process.env.VETSEEK = '0'; delete process.env.VETREENGAGE;
    const Game = await fresh(); const { vid, says, plan } = stage(Game, 0);
    Game.state.village.agency.know[vid].fought = ['reunion'];
    Game.winPlanHavenTick(vid, 4, 4);
    assert.ok(!plan.vetseek && plan.needWave == null);
    assert.strictEqual(voiceOf(says).length, 0);
    plan.vetseek = true; plan.needWave = 4;
    assert.strictEqual(Game.winPlanSecondCompanion(vid, 4, 4, null), null);
  });

  await aok('trio pick: vetseek-stamped plan gets second companion, unstamped does not', async () => {
    process.env.VETSEEK = '1'; delete process.env.VETREENGAGE;
    const Game = await fresh(); const { vid, plan } = stage(Game, 0);
    const v = Game.state.village;
    v.trust = v.trust || {}; v.roster.forEach(x => { v.trust[x] = 50; });
    v.away = {}; v.sick = {};
    Game.isEngaged = () => false;
    Game.npcMaxDist = () => 3;
    if (v.agency) v.agency.exped = {};
    plan.needWave = 4; plan.vetseek = true;
    const c2 = Game.winPlanSecondCompanion(vid, 4, 4, null);
    assert.ok(c2 && c2 !== vid && c2 !== Game.villagerId, 'second companion picked: ' + c2);
    plan.vetseek = false;
    assert.strictEqual(Game.winPlanSecondCompanion(vid, 4, 4, null), null);
  });

  await aok('fight gate: geared vetseek trio seeks wave-4 (counted), pair avoids outmatched', async () => {
    process.env.VETSEEK = '1'; delete process.env.VETREENGAGE;
    const Game = await fresh(); const { vid, plan } = stage(Game, 0);
    const v = Game.state.village;
    const others = v.roster.filter(x => x !== vid && x !== Game.villagerId).slice(0, 2);
    assert.strictEqual(others.length, 2);
    [vid].concat(others).forEach(x => arm(Game, x));
    plan.stage = 'hunt'; plan.vetseek = true; plan.needWave = 4; plan.target = 'reunion';
    plan.party = others.slice();
    v.agency = v.agency || {}; v.agency.exped = {};
    [vid].concat(others).forEach(x => { v.agency.exped[x] = { tx: 2, ty: 2 }; });
    Game.state._standingDeferBeat = { 5: 1 };
    Game.villageKnowsTrick = () => true;
    const mdef = (Game.data.monsters || []).find(m => m.id === 'reunion');
    assert.ok(mdef && (mdef.wave | 0) === 4);
    const r = Game.winPlanFightGate(vid, mdef);
    assert.ok(r && r.seek, 'trio seeks: ' + JSON.stringify(r));
    assert.ok(r.party.length >= 3 && others.every(x => r.party.includes(x)), 'party carries trio: ' + r.party);
    assert.strictEqual((v.winPlanStats || {}).vetseekContacts, 1);
    // pair: co-tasked party of 2 -> outmatched avoid preserved
    plan.party = [others[0]];
    delete v.agency.exped[others[1]];
    Game.villagerFightAllies = () => [others[0]];
    const r2 = Game.winPlanFightGate(vid, mdef);
    assert.ok(r2 && r2.avoid && r2.reason === 'outmatched', 'pair avoids: ' + JSON.stringify(r2));
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exit(1); });
