// test-sickconfirm-b.js — proof for sim-sickconfirm-b
// (prereg evidence/2026-12-12/sim-sickconfirm-b-prereg.md).
// Gate spellings: unset/=0 exact old behavior; =1 one-day floor
// unchanged, no history; =2 sustained floor unchanged INCLUDING
// sick-present (no guard, no sick stats); =3 sustained PLUS
// sickness-aware guard — no sickness == =2 exactly (candidates,
// pick, voice class, stats shape); sick-present + fresh belief:
// feverish + heal-capable exempt from floor with HAVEN_CHORE
// care floor 3.6 and truthful staying voice, non-exempt floor
// unchanged with division voice; stale belief fails closed to
// =2; unknown belief closed; standdown on recovery.
// Analyzer --selftest green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-sickconfirm-b.js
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
const DIVISION_RE = /fever in the hall|kin are sick|fever besides|sickness too/;
const CARE_HEAL_RE = /fever needs hands|sickness in the hall|sit with the feverish|sick kin/;
const CARE_SELF_RE = /feverish and the bins|Fever's got me|Sick as I am/;
const ANY_FF_RE = /bins|Stores are thin|Thin stores|forage now|thin for days|stores stay low|stay thin all week|too many mornings|fever|sick/i;
(async function () {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-objectives.js'), 'utf8');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR === '1'/.test(src) &&
     /typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR === '2'/.test(src) &&
     /typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR === '3'/.test(src),
    'gate uses house typeof-process guard, OPT-IN === 1 / === 2 / === 3 (browser-safe)');
  ok(!/(^|[^.\w])process\.env\.FRAGILEFLOOR/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.FRAGILEFLOOR/g, '')),
    'no bare process.env.FRAGILEFLOOR outside the guard');
  console.log('sickconfirm spelling (lever unchanged, confirm arm): OPT-IN (=1 one-day, =2 sustained, =3 sustained+sickness guard, no flip)');

  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-sickconfirm-b.js'), '--selftest'], { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  setGate(null);
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'sickconfirm-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const vil = Game.state.village;
  const roster = (vil.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 6, 'village present');
  const vid = roster[0];
  const hx = vil.px != null ? vil.px : 4, hy = vil.py != null ? vil.py : 4;

  // Controlled seams: own-state reads + belief + candidate capture.
  let belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true }; // 800/cap
  let goal = 'feed', temper = 'bold', prof = 'forager', hunger = 10;
  let healCapable = false, chooseKind = 'FORAGE';
  let captured = null;
  const orig = {};
  for (const k of ['objResourceBelief', 'npcGoal', 'npcTemper', 'npcRangeProfile',
    'npcNeeds', 'villagerWantsKnowledge', 'mapmemHaulCandidate', 'vbrainScorePick',
    'vbrainFeedExtras', 'vgoalBiasCands', 'objVisitTarget', 'objHuntCandidate',
    'isMedicDutyEligible']) {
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
  Game.isMedicDutyEligible = () => healCapable;
  Game.vbrainScorePick = (v, cands) => {
    captured = JSON.parse(JSON.stringify(cands));
    return cands.find(c => c.kind === chooseKind && (chooseKind !== 'HAVEN_CHORE' || c.sickCare)) ||
      cands.find(c => c.kind === chooseKind) || cands[0];
  };
  const cand = (kind) => (captured || []).find(c => c.kind === kind);
  const pick = (id) => { captured = null; return Game.objPick(id || vid, hx, hy); };
  const setDay = (d) => { Game.state.scholar.day = d; };
  const warm = (id, day) => {
    Game.objOf(id).ffThinDays = [{ day: day - 2, perCap: 800 }, { day: day - 1, perCap: 800 }];
  };
  vil.sick = {};

  // Gate OFF (unset then =0): desperate belief, no floor/stats/history/voice.
  delete vil.fragileFloorStats;
  setDay(30);
  let o = pick();
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null, 'unset: no floor candidate mark');
  eq(vil.fragileFloorStats, undefined, 'unset: no stats write');
  eq(o.ffThinDays, undefined, 'unset: no history write');
  ok(!o.goalLine || !ANY_FF_RE.test(o.goalLine), 'unset: no thin-stores voice');
  setGate('0');
  o = pick();
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null, '=0: no floor candidate mark');
  eq(vil.fragileFloorStats, undefined, '=0: no stats write');
  eq(o.ffThinDays, undefined, '=0: no history write');

  // =1 unchanged: one-day desperate fire, NO history write.
  setGate('1');
  o = pick();
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800, '=1 one-day: floor fires immediately');
  ok(/bins|Stores are thin|Thin stores|forage now/.test(o.goalLine || '') && !SUSTAINED_RE.test(o.goalLine || ''),
    '=1 voice is the one-day line, not sustained: ' + o.goalLine);
  eq(o.ffThinDays, undefined, '=1: no history write');
  eq(vil.fragileFloorStats.floorPicks, 1, '=1 stats floorPicks 1');

  // =2 sustained: transient mornings never fire, third fires.
  setGate('2');
  delete vil.fragileFloorStats;
  delete Game.objOf(vid).ffThinDays;
  setDay(30);
  o = pick();
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null, '=2 first thin morning: no floor');
  eq(vil.fragileFloorStats, undefined, '=2 transient: no stats');
  setDay(31);
  o = pick();
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null, '=2 second thin morning: no floor yet');
  setDay(32);
  o = pick();
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800, '=2 third thin morning: floor fires');
  ok(SUSTAINED_RE.test(o.goalLine || ''), '=2 sustained voice truthful: ' + o.goalLine);
  eq(vil.fragileFloorStats.sustainedPicks, 1, '=2 stats sustainedPicks 1');

  // =2 sick-present heal-capable: NO guard — floor still pulls,
  // no sick stats (the fragilescreen behavior, unchanged).
  vil.sick = { [roster[5]]: { severity: 1, daysLeft: 3 } };
  healCapable = true;
  delete vil.fragileFloorStats;
  warm(vid, 40); setDay(40);
  o = pick();
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800,
    '=2 sick-present heal-capable: floor still fires (no guard in =2)');
  ok(!DIVISION_RE.test(o.goalLine || '') && SUSTAINED_RE.test(o.goalLine || ''),
    '=2 sick-present voice is plain sustained: ' + o.goalLine);
  eq(vil.fragileFloorStats.sickExemptions, undefined, '=2: no sick stats written');
  eq(vil.fragileFloorStats.sickDays, undefined, '=2: no sickDays written');

  // =3 no sickness == =2 exactly: candidates, pick, voice, stats.
  vil.sick = {};
  healCapable = false;
  delete vil.fragileFloorStats;
  warm(vid, 50); setDay(50);
  setGate('2');
  o = pick();
  const cands2 = JSON.stringify(captured);
  const line2 = o.goalLine, stats2 = JSON.stringify(vil.fragileFloorStats);
  delete vil.fragileFloorStats;
  warm(vid, 50); setDay(50);
  setGate('3');
  o = pick();
  eq(JSON.stringify(captured), cands2, '=3 no-sick: candidate list identical to =2');
  eq(o.goalLine, line2, '=3 no-sick: voice identical to =2');
  eq(JSON.stringify(vil.fragileFloorStats), stats2, '=3 no-sick: stats identical to =2');
  ok(!o.sickCare, '=3 no-sick: no care mark');

  // =3 sick-present, heal-capable: exempt + care floor + voice.
  vil.sick = { [roster[5]]: { severity: 2, daysLeft: 3 } };
  healCapable = true;
  chooseKind = 'HAVEN_CHORE';
  delete vil.fragileFloorStats;
  const vp = Game.vpOf(vid);
  const hadSnare = vp.knowsSnare, hadPit = vp.knowsPit;
  vp.knowsSnare = true; vp.knowsPit = false;
  warm(vid, 60); setDay(60);
  const lineWeight0 = Game.homeLineWeight; let ordinary = 0;
  Game.homeLineWeight = function () { return (ordinary = lineWeight0.apply(this, arguments)); };
  o = pick();
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null,
    '=3 heal-capable sick-present: floor suppressed');
  // Haven's line is weighed as food work now (villager-objectives.js, w5
  // 2026-12-27): the ordinary pull is that weight, no longer a fixed 1.6.
  Game.homeLineWeight = lineWeight0;
  ok(ordinary > 0 && cand('TRAPS').w === ordinary && cand('TRAPS').fragileFloor == null,
    '=3 exempt traps back to their ordinary pull ' + ordinary + ', got ' + (cand('TRAPS') && cand('TRAPS').w));
  const chore = (captured || []).find(c => c.kind === 'HAVEN_CHORE' && c.sickCare);
  ok(chore && chore.w >= 3.6 && chore.sickCare === 'heal',
    '=3 care floor: HAVEN_CHORE w>=3.6 marked heal, got ' + JSON.stringify(chore));
  eq(o.kind, 'HAVEN_CHORE', '=3 exempt care pick chosen in capture seam');
  eq(o.sickCare, 'heal', '=3 objective carries care mark');
  ok(CARE_HEAL_RE.test(o.goalLine || ''), '=3 heal care voice truthful: ' + o.goalLine);
  eq(vil.fragileFloorStats.sickExemptions, 1, '=3 stats sickExemptions 1');
  eq(vil.fragileFloorStats.carePicks, 1, '=3 stats carePicks 1');
  ok(vil.fragileFloorStats.sickDays && vil.fragileFloorStats.sickDays[60] === 1,
    '=3 stats sickDays records day 60');
  eq(vil.fragileFloorStats.floorPicks, 0, '=3 exempt pick is not a floor pick');
  vp.knowsSnare = hadSnare; vp.knowsPit = hadPit;

  // =3 goal 'heal' without eligibility: also exempt.
  healCapable = false; goal = 'heal';
  delete vil.fragileFloorStats;
  warm(vid, 61); setDay(61);
  o = pick();
  ok((captured || []).some(c => c.kind === 'HAVEN_CHORE' && c.sickCare === 'heal'),
    "=3 goal 'heal' exempt even without medic eligibility");
  goal = 'feed';

  // =3 sick-self: exempt, self voice, self stat.
  const vidSelf = roster[1];
  vil.sick = { [vidSelf]: { severity: 1, daysLeft: 2 } };
  delete vil.fragileFloorStats;
  warm(vidSelf, 62); setDay(62);
  o = pick(vidSelf);
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null,
    '=3 sick-self: floor suppressed');
  eq(o.sickCare, 'self', '=3 sick-self care mark');
  ok(CARE_SELF_RE.test(o.goalLine || ''), '=3 sick-self voice truthful: ' + o.goalLine);
  eq(vil.fragileFloorStats.sickSelfExemptions, 1, '=3 stats sickSelfExemptions 1');
  eq(vil.fragileFloorStats.carePicks, 1, '=3 sick-self care pick counted');

  // =3 non-exempt sick-present: floor unchanged + division voice.
  vil.sick = { [roster[5]]: { severity: 1, daysLeft: 3 } };
  healCapable = false; chooseKind = 'FORAGE';
  delete vil.fragileFloorStats;
  warm(vid, 63); setDay(63);
  o = pick();
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800 && cand('FORAGE').w >= 3.8,
    '=3 non-exempt: floor fires at =2 weight');
  ok(DIVISION_RE.test(o.goalLine || ''), '=3 division voice truthful: ' + o.goalLine);
  eq(vil.fragileFloorStats.sickFloorPicks, 1, '=3 stats sickFloorPicks 1');
  eq(vil.fragileFloorStats.sickExemptions, undefined, '=3 non-exempt: no exemption counted');

  // =3 stale belief (fromLive false) sick-present heal-capable:
  // fails closed to plain =2 — floor fires, sustained voice, no
  // sick stats (no live sick read from the field).
  healCapable = true;
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: false };
  delete vil.fragileFloorStats;
  warm(vid, 64); setDay(64);
  o = pick();
  ok(cand('FORAGE') && cand('FORAGE').fragileFloor === 800,
    '=3 stale belief: floor fires as =2 (guard closed)');
  ok(SUSTAINED_RE.test(o.goalLine || '') && !DIVISION_RE.test(o.goalLine || ''),
    '=3 stale belief voice plain sustained: ' + o.goalLine);
  eq(vil.fragileFloorStats.sickDays, undefined, '=3 stale belief: no sick stats');
  healCapable = false;
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };

  // =3 unknown belief fails closed: no floor, no sample, no guard.
  vil.pantry = [];
  belief = { pantryKcal: null, rosterN: null, waterDays: null, unknown: true, fromLive: false };
  delete vil.fragileFloorStats;
  const histBefore = JSON.stringify(Game.objOf(vid).ffThinDays || []);
  setDay(65);
  o = pick();
  ok(!cand('FORAGE') || cand('FORAGE').fragileFloor == null, '=3 unknown belief: no floor');
  eq(JSON.stringify(Game.objOf(vid).ffThinDays || []), histBefore, '=3 unknown belief: no sample');
  eq(vil.fragileFloorStats, undefined, '=3 unknown belief: no stats');
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };

  // =3 standdown on recovery even with sick present: no guard.
  belief = { pantryKcal: 60000, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };
  healCapable = true; chooseKind = 'HAVEN_CHORE';
  delete vil.fragileFloorStats;
  warm(vid, 66); setDay(66);
  o = pick();
  ok(!(captured || []).some(c => c.sickCare), '=3 recovered bins: no care floor');
  eq(vil.fragileFloorStats, undefined, '=3 recovered bins: no stats');
  ok(!o.goalLine || !ANY_FF_RE.test(o.goalLine), '=3 recovered bins: no floor/care voice');
  healCapable = false; chooseKind = 'FORAGE';
  belief = { pantryKcal: 9600, rosterN: 12, waterDays: 5, unknown: false, fromLive: true };

  // Care voice variants rotate by person/day.
  vil.sick = { [roster[5]]: { severity: 1, daysLeft: 3 } };
  healCapable = true; chooseKind = 'HAVEN_CHORE';
  const lines = new Set();
  for (const id of roster.slice(0, 4)) {
    for (let d = 70; d < 74; d++) {
      warm(id, d); setDay(d);
      const oo = pick(id);
      if (oo.goalLine && CARE_HEAL_RE.test(oo.goalLine)) lines.add(oo.goalLine);
    }
  }
  ok(lines.size >= 2, 'care voice variants rotate: ' + lines.size + ' distinct lines');
  console.log('care voice sample: ' + Array.from(lines).slice(0, 3).join(' | '));

  vil.sick = {};
  for (const k of Object.keys(orig)) Game[k] = orig[k];
  setGate(null);

  // Driver leg guards (confirm design): screen refuses any
  // FRAGILEFLOOR spelling (shipped defaults only) and wrong
  // horizon; paired legs refuse wrong spelling. Refusals exit
  // before any sim runs.
  const { spawnSync } = require('child_process');
  const driver = path.join(__dirname, 'sickconfirm-field-driver-b.js');
  const baseEnv = { PATH: process.env.PATH, HOME: process.env.HOME,
    RUN: 'sickconfirm-b', SECONDLINK_CENSUS: '1', SEEDS: '253101',
    OUTDIR: 'perseed-sickconfirm-b-screen' };
  const refuse = (extra, re, msg) => {
    const r = spawnSync(process.execPath, [driver],
      { env: Object.assign({}, baseEnv, extra), encoding: 'utf8', timeout: 60000 });
    ok(r.status === 2 && re.test(r.stderr || ''), msg + ' (exit ' + r.status + ')');
  };
  refuse({ MODE: 'screen', DAYS: '60', FRAGILEFLOOR: '2' },
    /screen leg requires FRAGILEFLOOR UNSET/, 'screen refuses FRAGILEFLOOR=2');
  refuse({ MODE: 'screen', DAYS: '150' },
    /screen DAYS must be 60/, 'screen refuses DAYS=150');
  refuse({ MODE: 'before', DAYS: '150', FRAGILEFLOOR: '3' },
    /before\/control leg requires FRAGILEFLOOR=2/, 'control refuses =3 spelling');
  refuse({ MODE: 'after', DAYS: '150', FRAGILEFLOOR: '2' },
    /after\/treatment leg requires FRAGILEFLOOR=3/, 'treatment refuses =2 spelling');
  refuse({ MODE: 'screen', DAYS: '60', BOGUS_LEVER: '1' },
    /outside organic allowlist/, 'env allowlist refuses leaked lever');
  console.log('test-sickconfirm-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e); process.exit(1); });
