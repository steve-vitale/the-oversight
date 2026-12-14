// test-holderlaunch-b.js — staged proof for arm sim-holderlaunch-b
// (holder-launch preference paired with GEARACCESS deposit;
// prereg evidence/2026-12-05/sim-holderlaunch-b-prereg.md).
// Encounter-gear fixture: geared scholar WITH party; leader in
// average encounter kit (hatchet + hide), a homebody holder with
// an equipped tier-3 phase_blade, a trusted wanderer with ordinary
// kit. Never fresh un-geared solo.
// Off-mode control: homebody holder is ineligible (profile gate +
// range 0), wanderer is picked, no holder voice/counter, scores
// byte-identical. On-mode: holder is asked first, launches with
// the party, and is voiced by name + weapon.
// Run: node scripts/test-holderlaunch-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// Source pins: lever present in all four files, env-gated.
for (const f of ['companion-score.js', 'villager-brain.js', 'win-plan.js', 'villager-agency.js']) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', f), 'utf8');
  ok(/HOLDERLAUNCH/.test(src), 'HOLDERLAUNCH present in ' + f);
}

(async function () {
  delete process.env.HOLDERLAUNCH;
  delete process.env.GEARACCESS;
  process.env.VETREENGAGE = '1';
  process.env.PARTYSIZE4 = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'holderlaunch-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need leader + holder + wanderer');
  const [leader, holder, wanderer] = roster;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;

  const said = [];
  const origSay = Game.say;
  Game.say = function (line) { said.push(String(line)); try { return origSay && origSay.call(Game, line); } catch (e) {} };

  function stage() {
    // Geared scholar with party (encounter gear, not fresh solo).
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = 60;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = [];
      p.dead = false;
    };
    kit(leader, 'hatchet', 'hide_armor');        // average encounter kit
    kit(holder, 'phase_blade', 'hide_armor');    // tier-3 holder
    kit(wanderer, 'hatchet', 'leather_jacket');  // ordinary trusted ranger
    const a = Game.agencyState();
    a.profiles = a.profiles || {};
    a.profiles[leader] = 'wanderer';
    a.profiles[holder] = 'homebody';
    a.profiles[wanderer] = 'wanderer';
    a.exped = {};
    v.away = {};
    v.sick = {};
    v.health = v.health || {};
    v.trust = v.trust || {};
    for (const id of [leader, holder, wanderer]) {
      v.health[id] = 100;
      v.trust[id] = id === wanderer ? 90 : 50;
      try { Game.npcSetNode(id, hx, hy); } catch (e) {}
    }
    // Nobody else may be picked: park the rest of the roster away.
    for (const id of roster.slice(3)) v.away[id] = { nx: hx, ny: hy, purpose: 'expedition', sinceDay: 60, duration: 8 };
    v.winPlan = {};
    v.winPlan[leader] = { stage: 'party', target: null, node: null, party: [],
      sinceDay: 55, holdSinceDay: -1, needWave: 4 };
    v.holderLaunchFires = 0;
    said.length = 0;
  }
  const expedOf = id => (Game.agencyState().exped || {})[id] || null;
  const holderLine = () => said.find(l => l.includes('Phase blade'));

  // ---- Off-mode control (old behavior inert) ----
  stage();
  eq(Game.npcMaxDist(holder), 0, 'off: homebody holder range 0');
  const scoreOff = Game.companionScore(leader, holder, { context: 'party' });
  const rankOff = Game.companionRank(leader, [holder, wanderer], { context: 'party' });
  let res;
  await quietLog(async () => { res = Game.winPlanDepart(leader, hx, hy, true); });
  eq(res, 'launch', 'off: party still launches (wanderer picked)');
  ok(expedOf(leader), 'off: leader launched');
  ok(expedOf(wanderer), 'off: wanderer companion launched');
  ok(!expedOf(holder), 'off: homebody holder stays home (the blank)');
  eq(v.holderLaunchFires, 0, 'off: no holder-launch fires');
  ok(!holderLine(), 'off: no holder voice line');

  // ---- On-mode: holder asked first, launches, voiced ----
  process.env.HOLDERLAUNCH = '1';
  stage();
  eq(Game.npcMaxDist(holder), 1, 'on: holder range floored at 1 (walk with party)');
  const scoreOn = Game.companionScore(leader, holder, { context: 'party' });
  eq(scoreOn, scoreOff + 12, 'on: party score +12 for equipped tier>1 holder');
  eq(Game.companionScore(leader, holder, { context: 'door' }), scoreOff,
    'on: door context untouched (no holder bonus)');
  eq(Game.companionScore(leader, wanderer, { context: 'party' }),
     Game.companionScore(leader, wanderer, { context: 'door' }),
    'on: non-holder party score unchanged');
  const rankOn = Game.companionRank(leader, [wanderer, holder], { context: 'party' });
  eq(rankOn[0].id, holder, 'on: holder ranks first for launch party');
  ok(rankOff[0].s <= rankOn[0].s, 'rank sanity');
  await quietLog(async () => { res = Game.winPlanDepart(leader, hx, hy, true); });
  eq(res, 'launch', 'on: party launches');
  ok(expedOf(leader), 'on: leader launched');
  ok(expedOf(holder), 'on: holder actually launches with the party');
  eq(expedOf(holder).tx, expedOf(leader).tx, 'on: holder shares party target x');
  eq(expedOf(holder).ty, expedOf(leader).ty, 'on: holder shares party target y');
  eq(v.holderLaunchFires, 1, 'on: holder-launch fire counted once');
  const line = holderLine();
  ok(line, 'on: holder voiced by weapon name: ' + JSON.stringify(said));
  const holderFirst = (Game.npcName ? Game.npcName(holder) : Game.displayName(holder)).split(' ')[0];
  ok(line.includes(holderFirst), 'on: voice line names the holder: ' + line);
  // Dedup: same plan/day beat again does not re-fire.
  await quietLog(async () => { Game.winPlanDepartLaunchBeat(leader, [holder]); });
  eq(v.holderLaunchFires, 1, 'on: launch beat dedup per plan per day');
  delete process.env.HOLDERLAUNCH;

  // ---- Off again after on: byte-identical score (no residue) ----
  stage();
  eq(Game.companionScore(leader, holder, { context: 'party' }), scoreOff,
    'off-after-on: score byte-identical to off control');
  eq(Game.npcMaxDist(holder), 0, 'off-after-on: range back to profile 0');

  Game.say = origSay;
  console.log('test-holderlaunch-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
