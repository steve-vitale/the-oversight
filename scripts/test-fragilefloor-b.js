// test-fragilefloor-b.js — proof for sim-fragilefloor-b
// (prereg evidence/2026-12-12/sim-fragilefloor-b-prereg.md).
// Gate spelling OPT-IN FRAGILEFLOOR=1 (unset/=0 exact old
// behavior: no stats write, no voice, no floor candidate),
// browser-guard form, fires only when believed stores fragile
// (perception: unknown belief fails closed, live pantry not
// read by lever), standdown when stores recover, character
// bend (feed/bold > cautious/homebody), voice truthful on
// floor picks only, traps knowledge gate kept, analyzer
// --selftest green. Equiv 8/8 is the driver equiv leg
// (FRAGILEFLOOR=0 vs unset), judged in evidence.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-fragilefloor-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
function setGate(v) {
  if (v === null) delete process.env.FRAGILEFLOOR;
  else process.env.FRAGILEFLOOR = v;
}
(async function () {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-objectives.js'), 'utf8');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR === '1'/.test(src),
    'gate uses house typeof-process guard, OPT-IN === 1 (browser-safe)');
  ok(!/(^|[^.\w])process\.env\.FRAGILEFLOOR/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR/g, '')),
    'no bare process.env.FRAGILEFLOOR outside the guard');
  console.log('fragilefloor spelling: OPT-IN (=== 1 only, no flip this arm)');

  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-fragilefloor-b.js'), '--selftest'], { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  setGate(null);
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'fragilefloor-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const vil = Game.state.village;
  const roster = (vil.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'village present');
  const vid = roster[0];
  const hx = vil.px != null ? vil.px : 4, hy = vil.py != null ? vil.py : 4;
  Game.state.scholar.day = 30;

  // Controlled seams: own-state reads + belief + candidate capture.
  // The lever's inputs are exactly these; everything else real.
  let belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };
  let goal = 'feed', temper = 'bold', prof = 'forager', hunger = 10;
  let captured = null;
  const orig = {};
  for (const k of ['objResourceBelief', 'npcGoal', 'npcTemper', 'npcRangeProfile',
    'npcNeeds', 'villagerWantsKnowledge', 'mapmemHaulCandidate', 'vbrainScorePick',
    'vbrainFeedExtras', 'vgoalBiasCands', 'objVisitTarget', 'objHuntCandidate']) {
    orig[k] = Game[k];
  }
  Game.objResourceBelief = () => belief;
  Game.npcGoal = () => goal;
  Game.npcTemper = () => temper;
  Game.npcRangeProfile = () => prof;
  Game.npcNeeds = () => ({ energy: 90, hunger, social: 40 });
  Game.villagerWantsKnowledge = () => null;
  Game.mapmemHaulCandidate = () => null;
  Game.vbrainFeedExtras = () => {};
  Game.vgoalBiasCands = () => {};
  Game.objVisitTarget = () => null;
  Game.objHuntCandidate = () => null;
  Game.vbrainScorePick = (v, cands) => {
    captured = JSON.parse(JSON.stringify(cands));
    return cands.find(c => c.kind === 'FORAGE') || cands[0];
  };
  const forageCand = () => (captured || []).find(c => c.kind === 'FORAGE');
  const pick = () => { captured = null; return Game.objPick(vid, hx, hy); };

  // Gate OFF (unset): fragile belief, no floor, no stats, no voice.
  delete vil.fragileFloorStats;
  let o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, 'unset: no floor candidate mark');
  eq(vil.fragileFloorStats, undefined, 'unset: no stats write');
  ok(!o.goalLine || !/bins|Stores are thin|Thin stores|forage now/.test(o.goalLine),
    'unset: no thin-stores voice');
  // Gate =0: same.
  setGate('0');
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, '=0: no floor candidate mark');
  eq(vil.fragileFloorStats, undefined, '=0: no stats write');

  // Gate ON, desperate belief (800/cap): floor fires, voice, stats.
  setGate('1');
  o = pick();
  ok(forageCand() && forageCand().fragileFloor === 800, 'on+desperate: floor candidate perCap 800');
  ok(forageCand().w >= 3.8, 'on+desperate: floor weight >= 3.8 base, got ' + (forageCand() && forageCand().w));
  eq(o.kind, 'FORAGE', 'floor pick chosen in capture seam');
  eq(o.fragileFloor, 800, 'objective carries floor mark');
  ok(/bins|Stores are thin|Thin stores|forage now/.test(o.goalLine || ''),
    'voice truthful thin-stores line: ' + o.goalLine);
  eq(vil.fragileFloorStats.floorPicks, 1, 'stats floorPicks 1');
  eq(vil.fragileFloorStats.desperatePicks, 1, 'stats desperatePicks 1');

  // Character bend: feed+bold forager > cautious homebody, same belief.
  const wFeedBold = forageCand().w;
  goal = 'belong'; temper = 'cautious'; prof = 'homebody';
  pick();
  const wCautHome = forageCand().w;
  ok(wFeedBold > wCautHome, 'bend: feed/bold ' + wFeedBold + ' > cautious/homebody ' + wCautHome);
  ok(wCautHome >= 1.2, 'bend floor minimum 1.2 kept, got ' + wCautHome);
  goal = 'feed'; temper = 'bold'; prof = 'forager';

  // Thin (1400/cap) fires lower than desperate; recovered stands down.
  belief = { pantryKcal: 16800, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };
  pick();
  const wThin = forageCand().w;
  ok(forageCand().fragileFloor === 1400 && wThin < wFeedBold,
    'thin 1400 fires below desperate weight (' + wThin + ' < ' + wFeedBold + ')');
  belief = { pantryKcal: 60000, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };
  const picksBefore = vil.fragileFloorStats.floorPicks;
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, 'recovered stores: standdown, no floor');
  eq(vil.fragileFloorStats.floorPicks, picksBefore, 'standdown: no new floor pick counted');
  ok(!o.goalLine || !/bins|Stores are thin|Thin stores|forage now/.test(o.goalLine),
    'standdown: no thin-stores voice');

  // Perception: unknown belief fails closed even if live pantry empty.
  vil.pantry = [];
  belief = { pantryKcal: null, rosterN: null, waterDays: null, unknown: true, fromLive: false };
  pick();
  ok(!forageCand() || forageCand().fragileFloor == null,
    'unknown belief: lever does not fire from live pantry');
  // Stale believed plenty + live empty: lever trusts belief, not live.
  belief = { pantryKcal: 60000, rosterN: 12, waterDays: 5, unknown: false, fromLive: false };
  pick();
  ok(!forageCand() || forageCand().fragileFloor == null,
    'stale believed plenty: no floor (perceived, not omniscient)');
  // Stale believed thin + live plenty: floor fires from belief.
  vil.pantry = [{ name: 'Stores', kcalEach: 1000, units: 200 }];
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: false };
  pick();
  ok(forageCand() && forageCand().fragileFloor === 800,
    'stale believed thin: floor fires from belief');

  // Traps: knowledge gate kept; floor raises weight only for knowers.
  const vp = Game.vpOf(vid);
  const hadSnare = vp.knowsSnare, hadPit = vp.knowsPit;
  vp.knowsSnare = false; vp.knowsPit = false;
  pick();
  ok(!(captured || []).find(c => c.kind === 'TRAPS'), 'no snare knowledge: no TRAPS candidate');
  vp.knowsSnare = true;
  pick();
  const traps = (captured || []).find(c => c.kind === 'TRAPS');
  ok(traps && traps.w === 2.4 && traps.fragileFloor === 800,
    'knower + fragile: TRAPS w 2.4 floor-marked');
  vp.knowsSnare = hadSnare; vp.knowsPit = hadPit;

  // Voice variants rotate by person/day (not one thermostat line).
  const lines = new Set();
  for (const id of roster.slice(0, 6)) {
    for (let d = 30; d < 34; d++) {
      Game.state.scholar.day = d;
      const oo = Game.objPick(id, hx, hy);
      if (oo.goalLine) lines.add(oo.goalLine);
    }
  }
  ok(lines.size >= 2, 'voice variants rotate: ' + lines.size + ' distinct lines');
  console.log('voice sample: ' + Array.from(lines).slice(0, 3).join(' | '));

  for (const k of Object.keys(orig)) Game[k] = orig[k];
  setGate(null);
  console.log('test-fragilefloor-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e); process.exit(1); });
