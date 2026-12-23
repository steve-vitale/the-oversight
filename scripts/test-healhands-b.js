// test-healhands-b.js — proof for sim-healhands-b
// (prereg evidence/2026-12-18/sim-healhands-b-prereg.md).
// HEALHANDS=1 layered on FRAGILEFLOOR=3: A heal-hand pull when
// bins fed + sick present + fresh belief; B capped folk tender
// under guard conditions. Unset/=0/without-=3 exact identity.
// Real load via sim-harness. Run: node scripts/test-healhands-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const PULL_RE = /Bins can spare me|kin are burning up|feverish needs watching/;
const FOLK_RE = /can't doctor|keep the sick company|healer's training/;
(async function () {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-objectives.js'), 'utf8');
  ok(/process\.env\.HEALHANDS === '1'/.test(src), 'HEALHANDS opt-in === 1 spelling');
  ok(!/(^|[^.\w])process\.env\.HEALHANDS/.test(
    src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.HEALHANDS/g, '')),
    'no bare process.env.HEALHANDS outside guard');
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-healhands-b.js'), '--selftest'], { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  delete process.env.FRAGILEFLOOR; delete process.env.HEALHANDS;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'healhands-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const vil = Game.state.village;
  const roster = (vil.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present');
  const vid = roster[0];
  const hx = vil.px != null ? vil.px : 4, hy = vil.py != null ? vil.py : 4;
  let belief = { pantryKcal: 36000, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; // 3000/cap fed
  let goal = 'feed', temper = 'bold', prof = 'forager';
  let healCapable = false, chooseKind = 'HAVEN_CHORE';
  let captured = null;
  Game.objResourceBelief = () => belief;
  Game.npcGoal = () => goal;
  Game.npcTemper = () => temper;
  Game.npcRangeProfile = () => prof;
  Game.npcNeeds = () => ({ energy: 90, hunger: 10, social: 40 });
  Game.villagerWantsKnowledge = () => null;
  Game.mapmemHaulCandidate = () => null;
  Game.vbrainFeedExtras = () => {};
  Game.vgoalBiasCands = () => {};
  Game.objVisitTarget = () => null;
  Game.objHuntCandidate = () => null;
  Game.isMedicDutyEligible = () => healCapable;
  Game.vbrainScorePick = (v, cands) => {
    captured = JSON.parse(JSON.stringify(cands));
    return cands.find(c => c.kind === chooseKind && c.sickCare) ||
      cands.find(c => c.kind === chooseKind) || cands[0];
  };
  // Work food (cfeccd4afa) adds food-role candidates (a cook HAVEN_CHORE
  // tagged foodRole) beside the hall chore; the care floor lives on the
  // hall chore, so the lookup skips food-role work.
  const cand = (kind) => (captured || []).find(c => c.kind === kind && !(kind === 'HAVEN_CHORE' && c.foodRole));
  const pick = (id) => { captured = null; return Game.objPick(id || vid, hx, hy); };
  const setDay = (d) => { Game.state.scholar.day = d; };
  const warm = (id, day) => { Game.objOf(id).ffThinDays = [{ day: day - 2, perCap: 800 }, { day: day - 1, perCap: 800 }]; };
  const fed = () => { belief = { pantryKcal: 36000, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; };
  const thin = () => { belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; };
  process.env.FRAGILEFLOOR = '3';

  // OFF identity: fed + sick + heal-capable, HH unset then =0.
  vil.sick = { [roster[5]]: { severity: 1, daysLeft: 3 } };
  healCapable = true; fed(); setDay(30);
  delete vil.fragileFloorStats; delete Game.objOf(vid).ffThinDays;
  let o = pick();
  const candsUnset = JSON.stringify(captured);
  ok(!cand('HAVEN_CHORE').sickCare, 'HH unset: no care mark fed+sick+heal');
  ok(cand('HAVEN_CHORE').w < 3.6, 'HH unset: chore not floored');
  eq(vil.fragileFloorStats, undefined, 'HH unset: no stats write');
  process.env.HEALHANDS = '0';
  o = pick();
  eq(JSON.stringify(captured), candsUnset, 'HH=0 candidates identical to unset');
  eq(vil.fragileFloorStats, undefined, 'HH=0: no stats write');

  // A pull: HH=1 fed + sick + heal.
  process.env.HEALHANDS = '1';
  o = pick();
  eq(cand('HAVEN_CHORE').sickCare, 'pull', 'A: chore marked pull');
  ok(cand('HAVEN_CHORE').w >= 3.6, 'A: care floor 3.6');
  eq(o.sickCare, 'pull', 'A: heal hand picks care (fixture)');
  ok(PULL_RE.test(o.goalLine || ''), 'A voice truthful: ' + o.goalLine);
  eq(vil.fragileFloorStats.hhPulls, 1, 'A hhPulls 1');
  eq(vil.fragileFloorStats.hhCarePicks, 1, 'A hhCarePicks 1');
  eq(vil.fragileFloorStats.carePicks, undefined, 'A: old carePicks untouched');

  // A gates: non-heal gentle fed -> no pull; no sick -> none;
  // stale belief -> none; self-sick heal -> none.
  healCapable = false; temper = 'gentle';
  delete vil.fragileFloorStats; o = pick();
  ok(!cand('HAVEN_CHORE').sickCare, 'A: folk fed gets no pull (folk is thin-only)');
  eq(vil.fragileFloorStats, undefined, 'A folk-fed: no stats');
  healCapable = true; temper = 'bold'; vil.sick = {};
  o = pick();
  ok(!cand('HAVEN_CHORE').sickCare, 'A: no sick, no pull');
  vil.sick = { [roster[5]]: { severity: 1, daysLeft: 3 } };
  belief = { pantryKcal: 36000, rosterN: 12, waterDays: 5, unknown: false, fromLive: false };
  o = pick();
  ok(!cand('HAVEN_CHORE').sickCare, 'A: stale belief fails closed (perception)');
  fed(); vil.sick = { [vid]: { severity: 1, daysLeft: 3 } };
  o = pick();
  ok(!cand('HAVEN_CHORE').sickCare, 'A: self-sick heal hand not pulled');
  vil.sick = { [roster[5]]: { severity: 1, daysLeft: 3 } };

  // Inert without FRAGILEFLOOR=3.
  process.env.FRAGILEFLOOR = '2'; fed(); healCapable = true;
  delete vil.fragileFloorStats; o = pick();
  ok(!cand('HAVEN_CHORE').sickCare, 'HH=1 with FF=2 inert');
  delete process.env.FRAGILEFLOOR; o = pick();
  ok(!cand('HAVEN_CHORE').sickCare, 'HH=1 with FF unset inert');
  process.env.FRAGILEFLOOR = '3';

  // B folk tender: thin sustained + sick + gentle non-heal.
  thin(); healCapable = false; temper = 'gentle'; goal = 'feed'; prof = 'forager';
  delete vil.fragileFloorStats; warm(vid, 40); setDay(40);
  o = pick();
  eq(cand('HAVEN_CHORE').sickCare, 'folk', 'B: chore marked folk');
  ok(cand('HAVEN_CHORE').w >= 3.6, 'B: care floor 3.6');
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null, 'B: folk exempt from food floor');
  eq(o.sickCare, 'folk', 'B: folk tender picks care (fixture)');
  ok(FOLK_RE.test(o.goalLine || ''), 'B voice honest, no doctor claim: ' + o.goalLine);
  eq(vil.fragileFloorStats.hhFolkExemptions, 1, 'B hhFolkExemptions 1');
  eq(vil.fragileFloorStats.hhFolkCarePicks, 1, 'B hhFolkCarePicks 1');

  // B cap: 2 folk exemptions per village-day; third keeps floor.
  for (const id of [roster[1], roster[2]]) { warm(id, 40); pick(id); }
  // roster[1] was 2nd folk exemption; roster[2] third -> floored
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800, 'B cap: third folk hand keeps food floor');
  ok(!cand('HAVEN_CHORE').sickCare, 'B cap: third gets no care mark');
  eq(vil.fragileFloorStats.hhFolkExemptions, 2, 'B cap holds at 2/day');
  // Next day cap resets.
  warm(roster[2], 41); setDay(41); o = pick(roster[2]);
  eq(cand('HAVEN_CHORE').sickCare, 'folk', 'B cap resets next day');

  // B eligibility: bold feed forager (not heal-fit) keeps floor.
  temper = 'bold'; warm(roster[3], 41); o = pick(roster[3]);
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800, 'B: non-heal-fit keeps floor');
  ok(!cand('HAVEN_CHORE').sickCare, 'B: non-heal-fit no care mark');
  // Homebody profile qualifies.
  prof = 'homebody'; warm(roster[4], 42); setDay(42); o = pick(roster[4]);
  eq(cand('HAVEN_CHORE').sickCare, 'folk', 'B: homebody heal-fit');
  prof = 'forager';
  // Heal-capable under guard still old heal path, not folk/pull.
  healCapable = true; warm(roster[6], 42); o = pick(roster[6]);
  eq(cand('HAVEN_CHORE').sickCare, 'heal', 'guard heal path unchanged under HH');
  ok(vil.fragileFloorStats.sickExemptions >= 1, 'old sickExemptions still counted');

  console.log('test-healhands-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.message); process.exitCode = 1; });
