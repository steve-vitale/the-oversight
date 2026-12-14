// test-fragilescreen-b.js — proof for sim-fragilescreen-b
// (prereg evidence/2026-12-12/sim-fragilescreen-b-prereg.md).
// Gate spellings: unset/=0 exact old behavior (no floor, no
// stats, no history, no voice); =1 fragilefloor one-day trigger
// unchanged, no history write; =2 sustained-thinness (fires only
// on >=3 thin believed sample-days in [today-6,today] incl today,
// or >=2 empty-ish; transient dip never fires; standdown on
// recovery with the recovered sample recorded; unknown belief
// fails closed, no sample; stale believed thin trusted; traps
// knowledge gate; sustained voice truthful on floor picks only).
// Analyzer --selftest green. Equiv =0 vs screen control is the
// driver equiv leg, judged in evidence.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-fragilescreen-b.js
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
const SUSTAINED_RE = /thin for days|stores stay low|stay thin all week|too many mornings/;
const ANY_FF_RE = /bins|Stores are thin|Thin stores|forage now|thin for days|stores stay low|stay thin all week|too many mornings/;
(async function () {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-objectives.js'), 'utf8');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR === '1'/.test(src) &&
     /typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR === '2'/.test(src),
    'gate uses house typeof-process guard, OPT-IN === 1 / === 2 (browser-safe)');
  ok(!/(^|[^.\w])process\.env\.FRAGILEFLOOR/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR/g, '')),
    'no bare process.env.FRAGILEFLOOR outside the guard');
  console.log('fragilescreen spelling: OPT-IN (=1 one-day unchanged, =2 sustained, no flip this arm)');

  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-fragilescreen-b.js'), '--selftest'], { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  setGate(null);
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'fragilescreen-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const vil = Game.state.village;
  const roster = (vil.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 4, 'village present');
  const vid = roster[0];
  const hx = vil.px != null ? vil.px : 4, hy = vil.py != null ? vil.py : 4;

  // Controlled seams: own-state reads + belief + candidate capture.
  let belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; // 800/cap desperate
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
  const pick = (id) => { captured = null; return Game.objPick(id || vid, hx, hy); };
  const setDay = (d) => { Game.state.scholar.day = d; };

  // Gate OFF (unset then =0): desperate belief, no floor/stats/history/voice.
  delete vil.fragileFloorStats;
  setDay(30);
  let o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, 'unset: no floor candidate mark');
  eq(vil.fragileFloorStats, undefined, 'unset: no stats write');
  eq(o.ffThinDays, undefined, 'unset: no history write');
  ok(!o.goalLine || !ANY_FF_RE.test(o.goalLine), 'unset: no thin-stores voice');
  setGate('0');
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, '=0: no floor candidate mark');
  eq(vil.fragileFloorStats, undefined, '=0: no stats write');
  eq(o.ffThinDays, undefined, '=0: no history write');

  // =1 unchanged: one-day desperate fire, NO history write.
  setGate('1');
  o = pick();
  ok(forageCand() && forageCand().fragileFloor === 800, '=1 one-day: floor fires immediately');
  ok(/bins|Stores are thin|Thin stores|forage now/.test(o.goalLine || '') && !SUSTAINED_RE.test(o.goalLine || ''),
    '=1 voice is the one-day line, not sustained: ' + o.goalLine);
  eq(o.ffThinDays, undefined, '=1: no history write');
  eq(vil.fragileFloorStats.floorPicks, 1, '=1 stats floorPicks 1');
  eq(vil.fragileFloorStats.sustainedPicks, undefined, '=1: no sustainedPicks field');

  // =2 transient: first and second thin mornings never fire.
  setGate('2');
  delete vil.fragileFloorStats;
  setDay(30);
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, '=2 day30 first thin morning: no floor');
  eq(vil.fragileFloorStats, undefined, '=2 transient: no stats');
  ok(!o.goalLine || !ANY_FF_RE.test(o.goalLine), '=2 transient: no voice');
  eq(o.ffThinDays.length, 1, '=2: one believed sample recorded');
  eq(o.ffThinDays[0].perCap, 800, '=2 sample perCap 800');
  // Same-day second lottery pick: still one sample that day.
  o = pick();
  eq(o.ffThinDays.length, 1, '=2 same-day re-pick: still one sample');
  setDay(31);
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, '=2 day31 second thin morning: no floor yet');
  eq(o.ffThinDays.length, 2, '=2: two samples');
  // Third thin morning in window: fires, sustained voice + stats.
  setDay(32);
  o = pick();
  ok(forageCand() && forageCand().fragileFloor === 800, '=2 day32 third thin morning: floor fires');
  ok(forageCand().w >= 3.8, '=2 desperate floor weight >= 3.8 base, got ' + forageCand().w);
  eq(o.kind, 'FORAGE', '=2 floor pick chosen in capture seam');
  eq(o.fragileFloor, 800, '=2 objective carries floor mark');
  ok(SUSTAINED_RE.test(o.goalLine || ''), '=2 sustained voice truthful: ' + o.goalLine);
  eq(vil.fragileFloorStats.floorPicks, 1, '=2 stats floorPicks 1');
  eq(vil.fragileFloorStats.sustainedPicks, 1, '=2 stats sustainedPicks 1');
  eq(vil.fragileFloorStats.desperatePicks, 1, '=2 stats desperatePicks 1');

  // Standdown on recovery; recovered sample recorded.
  belief = { pantryKcal: 60000, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; // 5000/cap
  setDay(33);
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, '=2 recovered: standdown, no floor');
  eq(vil.fragileFloorStats.floorPicks, 1, '=2 standdown: no new floor pick');
  ok(!o.goalLine || !ANY_FF_RE.test(o.goalLine), '=2 standdown: no voice');
  ok(o.ffThinDays.some(s => s.day === 33 && s.perCap === 5000), '=2 recovered sample recorded');

  // Unknown belief fails closed: no fire, no sample, live ignored.
  vil.pantry = [];
  belief = { pantryKcal: null, rosterN: null, waterDays: null, unknown: true, fromLive: false };
  const histLen = o.ffThinDays.length;
  setDay(34);
  o = pick();
  ok(!forageCand() || forageCand().fragileFloor == null, '=2 unknown belief: no floor from live pantry');
  eq(o.ffThinDays.length, histLen, '=2 unknown belief: no sample recorded');

  // =2 empty-ish two-morning path (fresh villager, 400/cap).
  const vid2 = roster[1];
  belief = { pantryKcal: 4800, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; // 400/cap
  setDay(40);
  o = pick(vid2);
  ok(!forageCand() || forageCand().fragileFloor == null, '=2 empty-ish first morning: no floor');
  setDay(41);
  o = pick(vid2);
  ok(forageCand() && forageCand().fragileFloor === 400, '=2 empty-ish second morning: floor fires');
  ok(SUSTAINED_RE.test(o.goalLine || ''), '=2 empty-ish sustained voice: ' + o.goalLine);

  // Stale believed thin trusted (live plenty, belief thin 3 mornings).
  const vid3 = roster[2];
  vil.pantry = [{ name: 'Stores', kcalEach: 1000, units: 200 }];
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: false };
  setDay(50); pick(vid3);
  setDay(51); pick(vid3);
  setDay(52);
  o = pick(vid3);
  ok(forageCand() && forageCand().fragileFloor === 800,
    '=2 stale believed thin: floor fires from belief, not live plenty');

  // Traps knowledge gate under sustained fire (vid3 history warm).
  const vp = Game.vpOf(vid3);
  const hadSnare = vp.knowsSnare, hadPit = vp.knowsPit;
  vp.knowsSnare = false; vp.knowsPit = false;
  setDay(53);
  pick(vid3);
  ok(!(captured || []).find(c => c.kind === 'TRAPS'), '=2 no snare knowledge: no TRAPS candidate');
  vp.knowsSnare = true;
  pick(vid3);
  const traps = (captured || []).find(c => c.kind === 'TRAPS');
  ok(traps && traps.w === 2.4 && traps.fragileFloor === 800,
    '=2 knower + sustained: TRAPS w 2.4 floor-marked');
  vp.knowsSnare = hadSnare; vp.knowsPit = hadPit;

  // Sustained voice variants rotate by person/day (warm histories
  // seeded as fixture state; mechanism proven organically above).
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };
  const lines = new Set();
  for (const id of roster.slice(0, 6)) {
    const oo0 = Game.objOf(id);
    oo0.ffThinDays = [{ day: 57, perCap: 800 }, { day: 58, perCap: 800 }];
    for (let d = 60; d < 64; d++) {
      setDay(d);
      const oo = Game.objPick(id, hx, hy);
      if (oo.goalLine && SUSTAINED_RE.test(oo.goalLine)) lines.add(oo.goalLine);
      oo0.ffThinDays = [{ day: d - 2, perCap: 800 }, { day: d - 1, perCap: 800 }];
    }
  }
  ok(lines.size >= 2, 'sustained voice variants rotate: ' + lines.size + ' distinct lines');
  console.log('sustained voice sample: ' + Array.from(lines).slice(0, 3).join(' | '));

  for (const k of Object.keys(orig)) Game[k] = orig[k];
  setGate(null);
  console.log('test-fragilescreen-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e); process.exit(1); });
