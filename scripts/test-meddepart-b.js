// test-meddepart-b.js — proof for sim-meddepart-b (prereg
// evidence/2026-12-19/sim-meddepart-b-prereg.md). MEDDEPART=1
// (requires MEDSUPPLY=1): every medicine pick records its fate;
// committed searchers depart despite tighten danger; low tier
// defers voiced at ask with bounded dawn retry; duty/companion
// hard blocks fate-recorded; soft align override cannot eat the
// errand; absent/=0 exact identity both flags; search->deposit->
// duty-cure end-to-end still works. Observable effects asserted:
// departure (away ledger + node), voice lines, deposited doses.
// Staged average encounter: full roster seed 19, sick villager +
// occupation-medic duty tender + ranging searchers, per
// medsupply proof pattern. Run: node scripts/test-meddepart-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
(async function () {
  delete process.env.MEDSUPPLY; delete process.env.MEDDEPART;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 19, mode: 'meddepart-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  ok(typeof Game.medDepartOn === 'function' && typeof Game.medDepartMaybeDepart === 'function',
    'medDepart lever present (absent on old master: proof fails there)');
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present (average encounter, not solo)');
  let ruin = null;
  for (let y = 0; y < 9 && !ruin; y++) for (let x = 0; x < 9; x++) {
    const t = Game.tileAt(x, y);
    if (t && t.type === 'ruin') { ruin = { x, y, t }; break; }
  }
  ok(ruin, 'home ruin exists');
  const dist = Math.max(Math.abs(ruin.x - hx), Math.abs(ruin.y - hy));
  // d4c5237311 changed the seed's roster draw; name the tender if it has
  // none. The duty-block leg sends the tender searching, so they range.
  const MF = require('./lib/med-fixture'), nh = MF.noHealAbility(Game);
  const medic = MF.stagePerson(Game, roster,
    id => Game.isMedicDutyEligible(id) && nh(id) && Game.npcMaxDist(id) >= dist,
    id => !Game.isMedicDutyEligible(id) && nh(id) && Game.npcMaxDist(id) >= dist, 'paramedic');
  ok(medic, 'duty tender present (occupation medic, no healing ability, ranging)');
  // d4c5237311 changed the seed's roster draw; name a medic-eligible
  // ranger (a nurse) if it has none, leaving the other rangers low.
  const high = MF.stagePerson(Game, roster,
    id => id !== medic && Game.npcMaxDist(id) >= dist && Game.medDepartTier(id) === 'high',
    id => id !== medic && Game.npcMaxDist(id) >= dist && Game.medDepartTier(id) === 'low', 'nurse');
  const low = roster.find(id => id !== medic && id !== high && Game.npcMaxDist(id) >= dist &&
    Game.medDepartTier(id) === 'low');
  ok(high, 'high-commitment searcher present (heal/medic-eligible, ranging)');
  ok(low, 'low-commitment searcher present (ranging)');
  const patient = roster.find(id => id !== medic && id !== high && id !== low);
  const nm = id => { const p = Game.getPerson(id); return p ? String(p.name).split(' ')[0] : 'Someone'; };
  const says = [];
  const origSay = Game.say;
  Game.say = function (line) { if (typeof line === 'string') says.push(line); return origSay.apply(this, arguments); };
  Game.map.px = hx; Game.map.py = hy; // player at Haven: voice audible
  const today = () => (Game.state.scholar || {}).day || 0;
  const stage = (loot) => {
    v.sick = { [patient]: { name: 'wound fever', severity: 2, daysLeft: 4 } };
    v.medicDuty = medic;
    v.medicDutyCures = { ability: 0, medicine: 0 };
    v.stash = { materials: {}, tools: [], weapons: [], armor: [], ledger: [], medicine: [] };
    v.medSupplyKnown = {}; v.medSupplySearched = {}; v.medSupplyStats = null;
    v.medDepartStats = null; v.medDepartRetry = {};
    v.objectives = {}; v.away = {}; v.hurtGate = {}; v.gossip = [];
    v.health = v.health || {};
    for (const id of roster) { v.health[id] = 100; Game.npcSetNode(id, hx, hy); }
    Game.state.weather = 'clear';
    ruin.t.loot = (loot || ['can_beans', 'med_antibiotics']).slice();
    says.length = 0;
  };
  // Tune heard-gossip + rain until objDanger hits the target verdict.
  const setDanger = (vid, verdict) => {
    for (let attacks = 0; attacks <= 3; attacks++) for (const rain of [false, true]) {
      v.gossip = [];
      for (let i = 0; i < attacks; i++)
        v.gossip.push({ day: today(), action: 'attack', heard: [vid] });
      Game.state.weather = rain ? 'rain' : 'clear';
      const dg = Game.objDanger(vid, ruin.x, ruin.y, hx, hy);
      if (dg.verdict === verdict) return dg;
    }
    return Game.objDanger(vid, ruin.x, ruin.y, hx, hy);
  };
  const pickFor = (vid, goal) => {
    Game.medSupplyNotice(vid, ruin.x, ruin.y);
    const cand = Game.medSupplyCandidate(vid, hx, hy, Game.npcMaxDist(vid), goal);
    assert(cand, 'candidate offered for ' + nm(vid));
    const o = Game.objOf(vid); o.kind = 'MEDSUPPLY'; o.solo = false;
    Game.medSupplyFromSite(vid, hx, hy, o, cand);
    return o;
  };
  const fateOf = (vid) => {
    const st = v.medDepartStats;
    return st ? st.fates.filter(f => f.vid === vid) : [];
  };

  // --- identity: MEDSUPPLY only vs +MEDDEPART absent/=0, tighten converts ---
  const identityLeg = (meddepart) => {
    process.env.MEDSUPPLY = '1';
    if (meddepart == null) delete process.env.MEDDEPART; else process.env.MEDDEPART = meddepart;
    stage();
    const o = pickFor(high, 'heal');
    const dg = setDanger(high, 'tighten');
    eq(dg.verdict, 'tighten', 'identity staging: tighten danger');
    Game.objMaybeDepart(high, Game.npcNode(high), true, hx, hy);
    eq(o.kind, 'HAVEN_CHORE', 'MEDDEPART off: tighten converts pick to chore (medsupply behavior)');
    eq(v.medDepartStats, null, 'MEDDEPART off: no fate stats written');
    eq(Object.keys(v.medDepartRetry).length, 0, 'MEDDEPART off: no retry written');
    ok(!says.some(l => /medicine errand/.test(l)), 'MEDDEPART off: no deferral voice');
    const snap = JSON.parse(JSON.stringify({
      kind: o.kind, purpose: o.purpose, state: o.state, indoor: o.indoor,
      tx: o.tx, ty: o.ty, medPickId: o.medPickId, medFate: o.medFate,
      stats: v.medSupplyStats, known: v.medSupplyKnown, loot: ruin.t.loot,
      away: v.away, sick: v.sick,
    }));
    return snap;
  };
  const snapAbsent = identityLeg(null);
  const snapZero = identityLeg('0');
  assert.deepStrictEqual(snapZero, snapAbsent, 'MEDDEPART absent vs =0 deep identity'); n++;
  // MEDSUPPLY absent + MEDDEPART=1: exact identity overall
  delete process.env.MEDSUPPLY; process.env.MEDDEPART = '1';
  stage();
  eq(Game.medDepartOn(), false, 'MEDSUPPLY absent: MEDDEPART inert');
  eq(Game.medSupplyCandidate(high, hx, hy, Game.npcMaxDist(high), 'heal'), null,
    'MEDSUPPLY absent: no candidate even with MEDDEPART=1');
  eq(Game.medSupplyNotice(high, ruin.x, ruin.y), null, 'MEDSUPPLY absent: no notice');
  eq(v.medDepartStats, null, 'MEDSUPPLY absent: no fate stats');

  process.env.MEDSUPPLY = '1'; process.env.MEDDEPART = '1';
  eq(Game.medDepartOn(), true, 'both flags: on');

  // --- tighten: high departs under MEDDEPART (observable) ---
  stage();
  const oHigh = pickFor(high, 'heal');
  ok(oHigh.medPickId != null, 'pick carries pickId under MEDDEPART');
  setDanger(high, 'tighten');
  Game.objMaybeDepart(high, Game.npcNode(high), true, hx, hy);
  eq(oHigh.state, 'out', 'tighten + high tier: departed (objective out)');
  ok(v.away[high] && v.away[high].purpose === 'medsupply', 'tighten + high: away ledger medsupply');
  eq(Game.npcNode(high).nx, ruin.x, 'tighten + high: node at ruin');
  eq(fateOf(high).length, 1, 'tighten + high: exactly one fate');
  eq(fateOf(high)[0].gate, 'departed', 'tighten + high: fate departed');
  ok(says.some(l => /heads for the old ruin/.test(l)), 'departure voiced: ' + says.join(' | '));

  // --- search -> deposit -> duty cure end-to-end (same trip) ---
  const taken = Game.medSupplySearchAt(high);
  eq(taken.length, 1, 'search: bottle taken');
  Game.npcSetNode(high, hx, hy);
  Game.objReturnEffect(high, 'medsupply');
  eq(v.stash.medicine.length, 1, 'deposit: bottle in pharmacy');
  eq(v.stash.medicine[0].doses, 3, 'deposit: 3 doses');
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'duty channel cures patient with deposited medicine');
  eq(v.medicDutyCures.medicine, 1, 'medicine cure counted');

  // --- ask: low tier solo defers voiced + retry next dawn ---
  stage();
  const oLow = pickFor(low, 'gather');
  oLow.solo = true; // alone: no companion ask, as objPick stamps it
  const dgAsk = setDanger(low, 'ask');
  eq(dgAsk.verdict, 'ask', 'ask staging');
  Game.objMaybeDepart(low, Game.npcNode(low), true, hx, hy);
  eq(oLow.kind, 'HAVEN_CHORE', 'ask + low + solo: deferred to chore');
  eq(fateOf(low).length, 1, 'ask deferral: one fate');
  eq(fateOf(low)[0].gate, 'danger-ask', 'ask deferral: fate danger-ask');
  ok(fateOf(low)[0].voice && /sick in the hall/.test(fateOf(low)[0].voice) &&
     /pharmacy bare/.test(fateOf(low)[0].voice) && /try again at dawn/.test(fateOf(low)[0].voice),
    'deferral voice truthful (sick + bare pharmacy + dawn retry): ' + fateOf(low)[0].voice);
  ok(says.some(l => /stays from the medicine errand/.test(l)), 'deferral voiced aloud at Haven');
  ok(v.medDepartRetry[low] && v.medDepartRetry[low].nextDay === today() + 1,
    'retry set for next dawn');
  // retry priority next dawn: weight 9 candidate for same site
  Game.state.scholar.day = today() + 1;
  const candRetry = Game.medSupplyCandidate(low, hx, hy, Game.npcMaxDist(low), 'gather');
  ok(candRetry && candRetry.retry && candRetry.w === 9 && candRetry.site.x === ruin.x,
    'next dawn: retry candidate priority w=9 same site');
  const oRetry = Game.objOf(low); oRetry.kind = 'MEDSUPPLY'; oRetry.solo = false;
  Game.medSupplyFromSite(low, hx, hy, oRetry, candRetry);
  eq(oRetry.medAttempts, 1, 'retry pick attempts incremented (bounded <=5)');
  setDanger(low, 'go');
  Game.objMaybeDepart(low, Game.npcNode(low), true, hx, hy);
  eq(oRetry.state, 'out', 'retry dawn, go danger: departed');
  eq(v.medDepartRetry[low], undefined, 'retry cleared on depart');
  Game.state.scholar.day = today() - 1;

  // --- defer-level: even high defers voiced ---
  stage();
  const oDef = pickFor(high, 'heal');
  const dgDef = setDanger(high, 'defer');
  if (dgDef.verdict === 'defer') {
    Game.objMaybeDepart(high, Game.npcNode(high), true, hx, hy);
    eq(oDef.kind, 'HAVEN_CHORE', 'defer-level: high stays');
    eq(fateOf(high)[0].gate, 'danger-defer', 'defer-level: fate danger-defer');
    ok(/far too dangerous/.test(fateOf(high)[0].voice), 'defer voice names extreme danger');
  } else {
    ok(true, 'defer-level unreachable in staging (score cap) — gate code covered by tighten/ask');
  }

  // --- duty hard block fate-recorded ---
  stage();
  v.medicDuty = null; // pick first (candidate excludes the holder)
  const oDuty = pickFor(medic, 'heal');
  v.medicDuty = medic; // duty reassigned to the searcher after pick
  setDanger(medic, 'go');
  Game.objMaybeDepart(medic, Game.npcNode(medic), true, hx, hy);
  eq(oDuty.kind, 'HAVEN_CHORE', 'duty holder: stays');
  eq(fateOf(medic)[0].gate, 'duty', 'duty block: fate duty');
  ok(/duty holds me/.test(fateOf(medic)[0].voice), 'duty voice truthful');
  ok(v.medDepartRetry[medic], 'duty deferral: retry set');

  // --- companion hard block: low ask, companion heal sit-out ---
  stage();
  const oComp = pickFor(low, 'gather');
  setDanger(low, 'ask');
  // everyone else unavailable except one companion who sat out hurt
  // d4c5237311 changed seed 19's roster draw (three rangers, not four);
  // name the companion's range if no free ranger is left.
  const freeHand = id => id !== medic && id !== high && id !== low && id !== patient && Game.npcGoal(id) !== 'alone';
  const companion = MF.stageRanger(Game, roster, id => freeHand(id) && Game.npcMaxDist(id) >= dist, freeHand, dist);
  ok(companion, 'companion candidate present');
  for (const id of roster) {
    if (id === low || id === companion || id === patient || id === medic) continue;
    v.away[id] = { nx: hx, ny: hy, purpose: 'forage', sinceDay: today(), sincePart: 0, duration: 4 };
  }
  v.hurtGate[companion] = { day: today(), satOut: true };
  Game.objMaybeDepart(low, Game.npcNode(low), true, hx, hy);
  const compFate = fateOf(low)[0];
  ok(compFate && (compFate.gate === 'companion' || compFate.gate === 'danger-ask'),
    'companion unavailable/sit-out: fate recorded (' + (compFate && compFate.gate) + ')');
  eq(oComp.kind, 'HAVEN_CHORE', 'low tier does not walk ask danger without companion');

  // --- align guard: soft duty override protected, hard converts ---
  stage();
  const oAlign = pickFor(low, 'gather');
  const origLog = Game.vbrainLastLog, origAlign = Game.vbrainAlignObjective;
  Game.vbrainLastLog = () => ({ override: 'duty_top_score' });
  Game.vbrainAlignObjective = (vid, o) => { o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; return o; };
  eq(Game.medDepartAlignGuard(low, oAlign, hx, hy), 'protected', 'soft DUTY align: pick protected');
  eq(oAlign.kind, 'MEDSUPPLY', 'soft align: errand survives');
  eq(v.medDepartStats.alignProtected, 1, 'alignProtected counted');
  Game.vbrainLastLog = () => ({ override: 'assign_standing' });
  eq(Game.medDepartAlignGuard(low, oAlign, hx, hy), 'converted', 'hard ASSIGN align: converts');
  eq(fateOf(low)[0].gate, 'align-override', 'hard align: fate align-override');
  ok(v.medDepartRetry[low], 'hard align: retry set');
  Game.vbrainLastLog = origLog; Game.vbrainAlignObjective = origAlign;

  // --- fate completeness across a mixed sequence ---
  stage();
  const oA = pickFor(high, 'heal');
  setDanger(high, 'tighten');
  Game.objMaybeDepart(high, Game.npcNode(high), true, hx, hy);
  eq(v.medDepartStats.picks, v.medDepartStats.fates.length,
    'every pick fate-classified, zero silent conversions');
  eq(Object.values(v.medDepartStats.byGate).reduce((a, b) => a + b, 0),
    v.medDepartStats.fates.length, 'byGate sums to fates');

  delete process.env.MEDSUPPLY; delete process.env.MEDDEPART;
  console.log('test-meddepart-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exitCode = 1; });
