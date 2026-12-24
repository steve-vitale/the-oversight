// test-meddedup-b.js — proof for sim-meddedup-b (prereg
// evidence/2026-12-19/sim-meddedup-b-prereg.md).
// MEDSUPPLY double-depart dedup: while searcher 1 is on the
// RETURNING leg (searched, medicine carried, pharmacy not
// yet stocked, site not yet reported to the hall), villager
// 2 who personally knows the same ruin must NOT be offered
// the errand — pre-fix they were, departed, and searched
// the emptied ruin (medadminconfirm honesty NO-GO on
// 288231/288239/288344). Observable counts, not just
// assertions: picks/searches/deposits in medSupplyStats.
// Controls: MEDSUPPLY absent/=0 exact identity; after
// deposit the stocked gate blocks; after empty return the
// searched registry blocks the same site but a different
// known site is offered again (dedup is not a permanent
// supply shutdown); a dead returning holder does not block
// forever. Red-before: the returning-leg candidate assert
// fails on pre-fix code (candidate offered, second search
// counted). Staged average encounter: full village roster
// (seed 11), sick villager + duty tender + two ranging
// searchers from the same hall — never a solo scholar.
// Run: node scripts/test-meddedup-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
(async function () {
  delete process.env.MEDSUPPLY;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'meddedup-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  ok(typeof Game.medSupplyCandidate === 'function', 'medSupply lever present');
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present (average encounter, not solo)');
  // d4c5237311 changed the seed's roster draw; name the tender if it has none.
  const medic = require('./lib/med-fixture').stagePerson(Game, roster, id => Game.isMedicDutyEligible(id),
    id => !Game.isMedicDutyEligible(id), 'paramedic');
  ok(medic, 'duty tender present');
  let ruin = null;
  for (let y = 0; y < 9 && !ruin; y++) for (let x = 0; x < 9; x++) {
    const t = Game.tileAt(x, y);
    if (t && t.type === 'ruin') { ruin = { x, y, t }; break; }
  }
  ok(ruin, 'home ruin exists');
  const dist = Math.max(Math.abs(ruin.x - hx), Math.abs(ruin.y - hy));
  const ranging = roster.filter(id => id !== medic && Game.npcMaxDist(id) >= dist);
  ok(ranging.length >= 2, 'two ranging searchers present (' + ranging.length + ')');
  const searcher1 = ranging[0], searcher2 = ranging[1];
  const patient = roster.find(id => id !== medic && id !== searcher1 && id !== searcher2);
  ok(patient, 'patient present in hall');
  // staged second site (fixture): a building tile near haven
  // that searcher2 personally knows, for the other-site leg.
  const annex = { x: hx + 1, y: hy, t: Game.tileAt(hx + 1, hy) };
  ok(annex.t && !(annex.x === ruin.x && annex.y === ruin.y), 'annex tile distinct from ruin');
  annex.t.type = 'building'; annex.t.loot = ['med_antimalarial'];
  const says = [];
  const origSay = Game.say;
  Game.say = function (line) { if (typeof line === 'string') says.push(line); return origSay.apply(this, arguments); };
  const stage = (loot) => {
    v.sick = { [patient]: { name: 'wound fever', severity: 2, daysLeft: 4 } };
    v.medicDuty = medic;
    v.stash = { materials: {}, tools: [], weapons: [], armor: [], ledger: [], medicine: [] };
    v.medSupplyKnown = {}; v.medSupplySearched = {}; v.medSupplyStats = null;
    v.objectives = {};
    ruin.t.loot = loot.slice();
    annex.t.loot = ['med_antimalarial'];
    says.length = 0;
  };
  const departAndSearch = (vid, cand) => {
    const o = Game.objOf(vid); o.kind = 'MEDSUPPLY';
    Game.medSupplyFromSite(vid, hx, hy, o, cand);
    o.state = 'out';
    Game.npcSetNode(vid, cand.site.x, cand.site.y);
    return Game.medSupplySearchAt(vid);
  };

  // --- flag absent / =0: exact identity ---
  stage(['can_beans', 'med_antibiotics']);
  eq(Game.medSupplyOn(), false, 'flag absent: off');
  eq(Game.medSupplyNotice(searcher1, ruin.x, ruin.y), null, 'flag absent: no notice');
  eq(Object.keys(v.medSupplyKnown).length, 0, 'flag absent: no perception write');
  eq(Game.medSupplyCandidate(searcher1, hx, hy, Game.npcMaxDist(searcher1), 'heal'), null,
    'flag absent: no candidate');
  const o0 = Game.objOf(searcher1); o0.kind = 'MEDSUPPLY'; o0.tx = ruin.x; o0.ty = ruin.y; o0.medSearched = false;
  eq(Game.medSupplySearchAt(searcher1), null, 'flag absent: no search');
  eq(ruin.t.loot.join(','), 'can_beans,med_antibiotics', 'flag absent: loot untouched');
  eq(v.medSupplyStats, null, 'flag absent: no stats write');
  process.env.MEDSUPPLY = '0';
  eq(Game.medSupplyNotice(searcher1, ruin.x, ruin.y), null, 'flag =0: no notice (identity)');
  eq(Game.medSupplyCandidate(searcher1, hx, hy, Game.npcMaxDist(searcher1), 'heal'), null,
    'flag =0: no candidate (identity)');
  eq(Game.medSupplySearchAt(searcher1), null, 'flag =0: no search (identity)');
  eq(ruin.t.loot.join(','), 'can_beans,med_antibiotics', 'flag =0: loot untouched (identity)');

  // --- flag on: searcher1 searches, returning leg blocks searcher2 ---
  process.env.MEDSUPPLY = '1';
  stage(['can_beans', 'med_antibiotics']);
  Game.medSupplyNotice(searcher1, ruin.x, ruin.y);
  Game.medSupplyNotice(searcher2, ruin.x, ruin.y);
  const cand1 = Game.medSupplyCandidate(searcher1, hx, hy, Game.npcMaxDist(searcher1), 'heal');
  ok(cand1 && cand1.site.x === ruin.x && cand1.site.y === ruin.y, 'searcher1 offered their known ruin');
  // ready leg already blocked pre-fix (existing guard, kept)
  const o1 = Game.objOf(searcher1); o1.kind = 'MEDSUPPLY';
  Game.medSupplyFromSite(searcher1, hx, hy, o1, cand1);
  eq(Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'heal'), null,
    'ready leg: second villager not offered (one trip at a time)');
  o1.state = 'out';
  eq(Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'heal'), null,
    'out leg: second villager not offered');
  Game.npcSetNode(searcher1, ruin.x, ruin.y);
  const taken1 = Game.medSupplySearchAt(searcher1);
  eq(taken1.length, 1, 'searcher1: one bottle taken');
  eq(o1.state, 'returning', 'searcher1: returning leg after search');
  eq(v.medSupplyStats.searches, 1, 'observable: exactly 1 search so far');
  eq(v.stash.medicine.length, 0, 'pharmacy still bare on returning leg (deposit not yet)');
  // THE DEDUP ASSERT (red pre-fix): returning leg must block.
  const cand2 = Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'heal');
  if (cand2) { // pre-fix path: second pick + second (empty) search, counted
    departAndSearch(searcher2, cand2);
  }
  eq(cand2, null, 'returning leg: second villager NOT offered the same ruin (dedup)');
  eq(v.medSupplyStats.searches, 1, 'observable: still exactly 1 search (no double search)');
  eq(v.medSupplyStats.picks, 1, 'observable: exactly 1 pick (no double-depart)');
  eq(v.medSupplyStats.emptySearches, 0, 'observable: zero empty searches');
  // deposit on return, then stocked gate blocks
  Game.npcSetNode(searcher1, hx, hy);
  Game.objReturnEffect(searcher1, 'medsupply');
  eq(v.stash.medicine.length, 1, 'deposit: bottle in pharmacy on return');
  eq(v.medSupplyStats.dosesDeposited, 3, 'deposit: 3 doses = found (no dose from nowhere)');
  ok(v.medSupplySearched[ruin.x + ',' + ruin.y] != null, 'searched site reported to hall on return');
  eq(Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'heal'), null,
    'pharmacy stocked: no redundant trip after deposit');

  // --- empty return: same site never re-searched, other site offered ---
  stage(['can_beans', 'can_corn']);
  Game.medSupplyNotice(searcher1, ruin.x, ruin.y);
  Game.medSupplyNotice(searcher2, ruin.x, ruin.y);
  Game.medSupplyNotice(searcher2, annex.x, annex.y);
  const candE = Game.medSupplyCandidate(searcher1, hx, hy, Game.npcMaxDist(searcher1), 'feed');
  ok(candE && candE.site.x === ruin.x, 'empty staging: searcher1 offered ruin');
  const takenE = departAndSearch(searcher1, candE);
  eq(takenE.length, 0, 'empty ruin: nothing taken');
  eq(Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'feed'), null,
    'returning empty-handed: second villager still not offered (one trip until home)');
  Game.npcSetNode(searcher1, hx, hy);
  Game.objReturnEffect(searcher1, 'medsupply');
  ok(says.some(l => /empty-handed/.test(l)), 'empty return voiced honestly');
  const candNext = Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'feed');
  ok(candNext && candNext.site.x === annex.x && candNext.site.y === annex.y,
    'after empty report: different known site offered (supply not shut down), searched site skipped');

  // --- dead returning holder does not block forever ---
  stage(['med_antibiotics']);
  Game.medSupplyNotice(searcher1, ruin.x, ruin.y);
  Game.medSupplyNotice(searcher2, annex.x, annex.y);
  const candD = Game.medSupplyCandidate(searcher1, hx, hy, Game.npcMaxDist(searcher1), 'heal');
  departAndSearch(searcher1, candD);
  eq(Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'heal'), null,
    'returning alive: blocked');
  const p1 = Game.vpOf(searcher1); p1.dead = true;
  const candAfterDeath = Game.medSupplyCandidate(searcher2, hx, hy, Game.npcMaxDist(searcher2), 'heal');
  ok(candAfterDeath && candAfterDeath.site.x === annex.x,
    'returning holder dead: hall can send another searcher (no permanent block)');
  p1.dead = false;

  delete process.env.MEDSUPPLY;
  console.log('test-meddedup-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exitCode = 1; });
