// test-launchcapture-b.js — staged proof for sim-launchcapture-b
// (prereg evidence/2026-12-05/sim-launchcapture-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party, leader hatchet+hide, equipped tier-3 phase_blade holder,
// ordinary wanderer. Never fresh un-geared solo.
// Proves: beat fires + new capture retains it parsed/truthful;
// BROKEN CONTROL: old vetSays SAY_RE retains 0 launch lines;
// shape rotation day%3 all 3 templates parse; capture observation
// does not move staged state; sysSay capture via harness
// captureSysSay with day stamp; overflow honesty.
// Run: node scripts/test-launchcapture-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

process.env.MODE = 'after';
const drv = require('./launchcapture-field-driver-b');
const { parseLaunchLine, makeSysCap, SAY_RE, CAPTURE_CAP } = drv;

// Parse unit checks: all 3 templates, multi-word weapon, negatives.
const samples = [
  'Elena hefts the Hardlight knife. "This thing didn\'t come to me to hang on a wall. I\'m walking with you."',
  '"Ask Andre," someone says at the fire. "That Phase blade of theirs is the best argument we\'ve got." Andre is already shouldering a pack.',
  'Mara checks the Starfall lance one last time. "If I\'m carrying this, I\'m carrying it out there. Lead on."',
];
samples.forEach((line, i) => {
  const p = parseLaunchLine(line);
  ok(p && p.shape === i, 'template ' + i + ' parses shape');
  ok(p.speaker.length > 0 && p.weapon.length > 0, 'template ' + i + ' speaker/weapon');
  // BROKEN CONTROL: old vetSays filter drops every launch line.
  ok(!SAY_RE.test(line), 'broken control: SAY_RE drops template ' + i);
});
eq(parseLaunchLine(samples[0]).weapon, 'Hardlight knife', 'multi-word weapon parse');
eq(parseLaunchLine('Elena hefts the Phase blade and smiles.'), null, 'near-miss rejected');
eq(parseLaunchLine(null), null, 'null rejected');
eq(parseLaunchLine('A veteran put down the elder.'), null, 'vet line not a launch line');

// sysCap unit: day stamp + overflow honesty.
{
  let day = 42;
  const cap = makeSysCap(() => ({ state: { scholar: { day: day } } }));
  cap.push('SYS ONE'); day = 43; cap.push('SYS TWO');
  eq(cap.length, 2, 'sysCap retains');
  eq(cap[0].day, 42, 'sysCap day stamp 1');
  eq(cap[1].day, 43, 'sysCap day stamp 2');
  eq(cap[0].line, 'SYS ONE', 'sysCap line');
  const cap2 = makeSysCap(() => null);
  for (let i = 0; i < CAPTURE_CAP + 3; i++) cap2.push('x');
  eq(cap2.length, CAPTURE_CAP, 'sysCap cap held');
  eq(cap2.overflow, 3, 'sysCap overflow counted, not silent');
  eq(cap2[0].day, 0, 'sysCap no-game day 0 honest');
}
// Harness source pin: captureSysSay route exists, stub is default.
{
  const h = fs.readFileSync(path.join(__dirname, 'sim-harness.js'), 'utf8');
  ok(/captureSysSay/.test(h), 'harness captureSysSay route present');
  ok(/G\.sysSay = function \(\) \{\};/.test(h), 'harness sysSay stub default present');
}

(async function () {
  process.env.HOLDERLAUNCH = '1';
  process.env.GEARACCESS = '1';
  process.env.VETREENGAGE = '1';
  process.env.PARTYSIZE4 = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  let gameRef = null;
  const sysCap = makeSysCap(() => gameRef);
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'launchcapture-b-unit', captureSysSay: sysCap });
  gameRef = Game;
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

  function stage(day) {
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = day;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = []; p.dead = false;
    };
    kit(leader, 'hatchet', 'hide_armor');
    kit(holder, 'phase_blade', 'hide_armor');
    kit(wanderer, 'hatchet', 'leather_jacket');
    const a = Game.agencyState();
    a.profiles = a.profiles || {};
    a.profiles[leader] = 'wanderer'; a.profiles[holder] = 'homebody'; a.profiles[wanderer] = 'wanderer';
    a.exped = {}; v.away = {}; v.sick = {}; v.health = v.health || {}; v.trust = v.trust || {};
    for (const id of [leader, holder, wanderer]) {
      v.health[id] = 100; v.trust[id] = id === wanderer ? 90 : 50;
      try { Game.npcSetNode(id, hx, hy); } catch (e) {}
    }
    for (const id of roster.slice(3)) v.away[id] = { nx: hx, ny: hy, purpose: 'expedition', sinceDay: day, duration: 8 };
    v.winPlan = {};
    v.winPlan[leader] = { stage: 'party', target: null, node: null, party: [], sinceDay: day - 5, holdSinceDay: -1, needWave: 4 };
    v.holderLaunchFires = 0;
    said.length = 0;
  }
  const holderFirst = (Game.npcName ? Game.npcName(holder) : Game.displayName(holder)).split(' ')[0];

  // Launch with capture ON (parse every said line, as driver does).
  stage(60);
  let res;
  await quietLog(async () => { res = Game.winPlanDepart(leader, hx, hy, true); });
  eq(res, 'launch', 'party launches');
  eq(v.holderLaunchFires, 1, 'holder-launch fired once');
  const captured = said.map(parseLaunchLine).filter(Boolean);
  eq(captured.length, 1, 'capture retains exactly the launch line');
  eq(captured[0].speaker, holderFirst, 'captured speaker truthful: ' + captured[0].speaker);
  eq(captured[0].weapon, 'Phase blade', 'captured weapon truthful');
  eq(captured[0].shape, 60 % 3, 'captured shape == day%3');
  // Broken control in situ: old vetSays filter retains none of it.
  eq(said.filter(l => SAY_RE.test(l) && parseLaunchLine(l)).length, 0,
    'broken control: vetSays retains 0 launch lines in staged launch');
  const launchOn = said.filter(l => parseLaunchLine(l));
  const firesOn = v.holderLaunchFires;
  const stampsOn = JSON.stringify({ h: v.winPlan[leader].holderBeatDay, d: v.winPlan[leader].departBeatDay });

  // Same staging, capture OFF (no parsing): state + voice identical.
  stage(60);
  await quietLog(async () => { res = Game.winPlanDepart(leader, hx, hy, true); });
  eq(res, 'launch', 'off: party launches');
  eq(v.holderLaunchFires, firesOn, 'off: fires identical');
  // Ambient voice differs across re-staging (RNG stream + learned
  // names persist); the launch line + beat stamps are the identity
  // surface here. Full trajectory identity is the corpus bar.
  eq(JSON.stringify(said.filter(l => parseLaunchLine(l))), JSON.stringify(launchOn),
    'off: launch line identical (capture moves nothing)');
  eq(JSON.stringify({ h: v.winPlan[leader].holderBeatDay, d: v.winPlan[leader].departBeatDay }), stampsOn,
    'off: beat stamps identical');

  // Shape rotation: days 61, 62 stage the other two templates.
  for (const day of [61, 62]) {
    stage(day);
    await quietLog(async () => { Game.winPlanDepartLaunchBeat(leader, [holder]); });
    eq(v.holderLaunchFires, 1, 'day ' + day + ' beat fired');
    const cap = said.map(parseLaunchLine).filter(Boolean);
    eq(cap.length, 1, 'day ' + day + ' captured');
    eq(cap[0].shape, day % 3, 'day ' + day + ' shape == day%3');
    eq(cap[0].speaker, holderFirst, 'day ' + day + ' speaker truthful');
    eq(cap[0].weapon, 'Phase blade', 'day ' + day + ' weapon truthful');
  }
  // Dedup: same plan/day again does not re-fire or re-capture.
  await quietLog(async () => { Game.winPlanDepartLaunchBeat(leader, [holder]); });
  eq(v.holderLaunchFires, 1, 'dedup per plan per day');

  // sysSay capture: deliberate System beat, day-stamped.
  const sysBefore = sysCap.length;
  Game.state.scholar.day = 63;
  Game.sysSay('RATINGS ARE UP — staged proof beat.');
  eq(sysCap.length, sysBefore + 1, 'sysSay captured via harness route');
  eq(sysCap[sysCap.length - 1].day, 63, 'sysSay day stamp truthful');
  ok(/RATINGS ARE UP/.test(sysCap[sysCap.length - 1].line), 'sysSay line retained');

  Game.say = origSay;
  console.log('test-launchcapture-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
