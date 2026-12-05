// test-launchrepeat-b.js — staged proof for sim-launchrepeat-b
// (prereg evidence/2026-12-05/sim-launchrepeat-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party, leader hatchet+hide, TWO equipped tier>1 holders
// (tier-3 phase_blade, tier-2 hardlight_knife), ordinary wanderer.
// Never fresh un-geared solo.
// Proves observable effects: holder rotation (least-recently-
// spoken), line rotation (least-used per speaker, village last
// shape excluded), cross-plan same-day dedup (fires NOT
// incremented, stamp set, another holder may speak instead),
// LAUNCHREPEAT unset/=0 exact old first-holder + day%3 line + no
// memory (opt-in =1 only; pooled NO-GO enablement flip),
// BROKEN CONTROL (memory wiped per call => repetition returns),
// memory JSON round-trip, malformed memory never throws, RNG
// draws identical on/off, HOLDERLAUNCH off = no beat.
// Run: node scripts/test-launchrepeat-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// Source pins: lever + memory in win-plan.js, default-on shape.
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
  ok(/LAUNCHREPEAT/.test(src), 'LAUNCHREPEAT present in win-plan.js');
  ok(/launchrepeatOn/.test(src), 'launchrepeatOn gate present');
  ok(/holderBeatMemory/.test(src), 'holderBeatMemory present');
  ok(/process\.env\.LAUNCHREPEAT === '1'/.test(src), 'opt-in =1 shape (NO-GO enablement flip)');
}

process.env.MODE = 'after';
const { parseLaunchLine } = require('./launchrepeat-field-driver-b');

(async function () {
  process.env.HOLDERLAUNCH = '1';
  process.env.GEARACCESS = '1';
  process.env.VETREENGAGE = '1';
  process.env.PARTYSIZE4 = '1';
  process.env.DEPARTBEAT = '0'; // isolate holder beat from ordinary depart beat
  process.env.LAUNCHREPEAT = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'launchrepeat-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 4, 'need leader + 2 holders + wanderer');
  const [leader, holderA, holderB, wanderer] = roster;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const said = [];
  const origSay = Game.say;
  Game.say = function (line) { said.push(String(line)); try { return origSay && origSay.call(Game, line); } catch (e) {} };

  function stage(day, keepMemory) {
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
    kit(holderA, 'phase_blade', 'hide_armor');      // tier-3 holder
    kit(holderB, 'hardlight_knife', 'hide_armor');  // tier-2 holder
    kit(wanderer, 'hatchet', 'leather_jacket');
    const a = Game.agencyState();
    a.profiles = a.profiles || {};
    a.profiles[leader] = 'wanderer'; a.profiles[holderA] = 'homebody';
    a.profiles[holderB] = 'homebody'; a.profiles[wanderer] = 'wanderer';
    a.exped = {}; v.away = {}; v.sick = {}; v.health = v.health || {}; v.trust = v.trust || {};
    for (const id of [leader, holderA, holderB, wanderer]) {
      v.health[id] = 100; v.trust[id] = 50;
      try { Game.npcSetNode(id, hx, hy); } catch (e) {}
    }
    for (const id of roster.slice(4)) v.away[id] = { nx: hx, ny: hy, purpose: 'expedition', sinceDay: day, duration: 8 };
    v.winPlan = {};
    for (const id of [leader, wanderer, holderB]) {
      v.winPlan[id] = { stage: 'party', target: null, node: null, party: [], sinceDay: day - 5, holdSinceDay: -1, needWave: 4 };
    }
    v.holderLaunchFires = 0;
    if (!keepMemory) delete v.holderBeatMemory;
    said.length = 0;
  }
  // One beat call; returns parsed launch lines it added.
  function beat(day, vid, launched) {
    Game.state.scholar.day = day;
    const before = said.length;
    Game.winPlanDepartLaunchBeat(vid, launched);
    return said.slice(before).map(parseLaunchLine).filter(Boolean);
  }

  // ---- ON: holder rotation + shape rotation across speakers ----
  stage(60);
  let lines = beat(60, leader, [holderA, holderB]);
  eq(lines.length, 1, 'on d60: one launch line');
  eq(lines[0].weapon, 'Phase blade', 'on d60: fresh memory picks first holder (party order)');
  eq(v.holderLaunchFires, 1, 'on d60: fires 1');
  ok(v.holderBeatMemory && typeof v.holderBeatMemory === 'object', 'on: memory written on village state');
  lines = beat(61, leader, [holderA, holderB]);
  eq(lines.length, 1, 'on d61: one launch line');
  eq(lines[0].weapon, 'Hardlight knife', 'on d61: rotation picks least-recently-spoken holder');
  const shape61 = lines[0].shape;
  lines = beat(62, leader, [holderA, holderB]);
  eq(lines[0].weapon, 'Phase blade', 'on d62: rotation alternates back');
  ok(lines[0].shape !== shape61, 'on d62: shape differs from village last-spoken shape');
  eq(v.holderLaunchFires, 3, 'on: fires 3 after 3 launches');

  // ---- ON: same speaker, line rotation (single-holder party) ----
  stage(70);
  const shapes = [], texts = [];
  for (const day of [70, 71, 72, 73]) {
    const ls = beat(day, leader, [holderA]);
    eq(ls.length, 1, 'on d' + day + ': single holder speaks');
    eq(ls[0].weapon, 'Phase blade', 'on d' + day + ': same holder (only eligible)');
    shapes.push(ls[0].shape); texts.push(ls[0].line || said[said.length - 1]);
  }
  eq(new Set(shapes.slice(0, 3)).size, 3, 'on: same speaker cycles all 3 shapes (least-used)');
  ok(shapes[3] !== shapes[2], 'on: 4th line shape != 3rd (no back-to-back repeat)');
  eq(new Set(texts.slice(0, 3)).size, 3, 'on: same speaker 3 distinct lines, no exact repeat');

  // ---- ON: cross-plan same-day dedup ----
  stage(80);
  lines = beat(80, leader, [holderA]);
  eq(lines.length, 1, 'dedup: first plan voices holder A');
  eq(v.holderLaunchFires, 1, 'dedup: fires 1');
  lines = beat(80, wanderer, [holderA]);
  eq(lines.length, 0, 'dedup: second plan same day, same speaker+weapon suppressed');
  eq(v.holderLaunchFires, 1, 'dedup: fires NOT incremented for deduped beat');
  eq(v.winPlan[wanderer].holderBeatDay, 80, 'dedup: plan stamped (no retry today)');
  lines = beat(80, holderB, [holderA, holderB]);
  eq(lines.length, 1, 'dedup: another holder in party may speak instead');
  eq(lines[0].weapon, 'Hardlight knife', 'dedup: substitute speaker is holder B');
  eq(v.holderLaunchFires, 2, 'dedup: substitute fire counted');
  // Next day the same holder may voice again.
  lines = beat(81, leader, [holderA]);
  eq(lines.length, 1, 'dedup: next day holder A voices again');

  // ---- OFF (LAUNCHREPEAT unset, post-NO-GO default): exact old ----
  delete process.env.LAUNCHREPEAT;
  stage(81);
  lines = beat(81, leader, [holderA, holderB]);
  eq(lines.length, 1, 'off d81: one line');
  eq(lines[0].weapon, 'Phase blade', 'off: first holder in party order (no rotation)');
  eq(lines[0].shape, 81 % 3, 'off: shape == day%3');
  lines = beat(82, leader, [holderA, holderB]);
  eq(lines[0].weapon, 'Phase blade', 'off d82: same first holder again (repetition intact)');
  eq(lines[0].shape, 82 % 3, 'off d82: shape == day%3');
  eq(v.holderBeatMemory, undefined, 'off: no memory written');
  // Old same-day cross-plan duplicate speaks verbatim.
  stage(84);
  const l1 = beat(84, leader, [holderA]);
  const t1 = said[said.length - 1];
  const l2 = beat(84, wanderer, [holderA]);
  eq(l1.length, 1, 'off same-day: first plan speaks');
  eq(l2.length, 1, 'off same-day: second plan speaks too (old dedup is per-plan only)');
  eq(said[said.length - 1], t1, 'off same-day: exact identical line twice (the measured defect)');
  eq(v.holderLaunchFires, 2, 'off same-day: both counted');
  process.env.LAUNCHREPEAT = '0';
  stage(84);
  lines = beat(84, leader, [holderA, holderB]);
  eq(lines[0].shape, 84 % 3, 'off =0: shape == day%3');
  eq(v.holderBeatMemory, undefined, 'off =0: no memory written');
  process.env.LAUNCHREPEAT = '1';

  // ---- BROKEN CONTROL: memory wiped per call => repetition returns ----
  stage(90);
  lines = beat(90, leader, [holderA, holderB]);
  eq(lines[0].weapon, 'Phase blade', 'broken d90: holder A');
  delete v.holderBeatMemory;
  lines = beat(91, leader, [holderA, holderB]);
  eq(lines[0].weapon, 'Phase blade', 'broken d91: memory gone => same first holder repeats');
  stage(92);
  beat(92, leader, [holderA]);
  const bt = said[said.length - 1];
  delete v.holderBeatMemory;
  lines = beat(92, wanderer, [holderA]);
  eq(lines.length, 1, 'broken same-day: dedup memory gone => duplicate speaks');
  ok(said[said.length - 1].includes('Phase blade'), 'broken same-day: same speaker+weapon again: ' + bt);

  // ---- Memory JSON round-trip (save/load shape) ----
  stage(100);
  beat(100, leader, [holderA, holderB]);
  const memJson = JSON.stringify(v.holderBeatMemory);
  ok(memJson && memJson.length > 2, 'memory is plain JSON');
  v.holderBeatMemory = JSON.parse(memJson);
  lines = beat(101, leader, [holderA, holderB]);
  eq(lines[0].weapon, 'Hardlight knife', 'round-trip: rotation survives save/load shape');

  // ---- Malformed memory never throws ----
  stage(110);
  v.holderBeatMemory = { seq: 'x', lastSeq: [], lineCounts: {}, lastLine: 9, voicedDay: 'x', voiced: [] };
  v.holderBeatMemory.lineCounts[holderA] = 'junk';
  lines = beat(110, leader, [holderA, holderB]);
  eq(lines.length, 1, 'malformed memory: beat still fires');
  stage(111);
  v.holderBeatMemory = 'junk string';
  lines = beat(111, leader, [holderA]);
  eq(lines.length, 1, 'junk memory: beat still fires');
  eq(v.holderLaunchFires, 1, 'junk memory: fire counted once');

  // ---- RNG draws identical on/off ----
  const countDraws = (fn) => {
    const orig = Math.random; let c = 0;
    Math.random = function () { c++; return orig(); };
    try { fn(); } finally { Math.random = orig; }
    return c;
  };
  stage(120);
  const drawsOn = countDraws(() => beat(120, leader, [holderA, holderB]));
  delete process.env.LAUNCHREPEAT;
  stage(120);
  const drawsOff = countDraws(() => beat(120, leader, [holderA, holderB]));
  process.env.LAUNCHREPEAT = '1';
  eq(drawsOn, drawsOff, 'RNG draws identical on/off (' + drawsOn + ')');

  // ---- HOLDERLAUNCH off: no beat at all ----
  delete process.env.HOLDERLAUNCH;
  stage(130);
  lines = beat(130, leader, [holderA, holderB]);
  eq(lines.length, 0, 'holderlaunch off: no holder line');
  eq(v.holderLaunchFires, 0, 'holderlaunch off: no fires');
  process.env.HOLDERLAUNCH = '1';

  Game.say = origSay;
  console.log('test-launchrepeat-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
