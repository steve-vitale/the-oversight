// test-medsupply-b.js — proof for sim-medsupply-b (prereg
// evidence/2026-12-19/sim-medsupply-b-prereg.md). MEDSUPPLY=1:
// a villager who personally stood in the ruin, with fever in
// the hall and the pharmacy bare, is offered the search errand,
// takes the medicine from the ruin loot, deposits it to the
// pharmacy, and the EXISTING duty channel administers it.
// Controls: flag absent/=0 exact identity (no notice write, no
// candidate, no search), no known ruin -> no trip (perception),
// pharmacy stocked -> no redundant trip, empty ruin -> honest
// empty-handed return + searched report, duty holder never
// searcher. Old-code-fails: medSupply* functions do not exist
// on master without this change (asserted below; verified
// against HEAD copy during the arm).
// Staged average encounter: full village roster (seed 11),
// sick villager + occupation-medic duty tender (no healing
// ability, so medicine is the only cure channel) + a ranging
// searcher from the same hall — never a fresh solo scholar.
// Run: node scripts/test-medsupply-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
(async function () {
  delete process.env.MEDSUPPLY;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'medsupply-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  ok(typeof Game.medSupplyOn === 'function' && typeof Game.medSupplyCandidate === 'function',
    'medSupply lever present (absent on old master: proof fails there)');
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present (average encounter, not solo)');
  const medic = roster.find(id => Game.isMedicDutyEligible(id) &&
    !['triage', 'herbal_remedy', 'field_medicine'].some(a => Game.npcHasAbility(id, a)));
  ok(medic, 'duty tender present (occupation medic, no healing ability)');
  // the home ruin tile
  let ruin = null;
  for (let y = 0; y < 9 && !ruin; y++) for (let x = 0; x < 9; x++) {
    const t = Game.tileAt(x, y);
    if (t && t.type === 'ruin') { ruin = { x, y, t }; break; }
  }
  ok(ruin, 'home ruin exists');
  const dist = Math.max(Math.abs(ruin.x - hx), Math.abs(ruin.y - hy));
  const searcher = roster.find(id => id !== medic && Game.npcMaxDist(id) >= dist);
  ok(searcher, 'ranging searcher present (maxD >= ruin dist ' + dist + ')');
  const patient = roster.find(id => id !== medic && id !== searcher);
  const stranger = roster.find(id => id !== medic && id !== searcher && id !== patient &&
    Game.npcMaxDist(id) >= dist);
  const nm = id => { const p = Game.getPerson(id); return p ? String(p.name).split(' ')[0] : 'Someone'; };
  const says = [];
  const origSay = Game.say;
  Game.say = function (line) { if (typeof line === 'string') says.push(line); return origSay.apply(this, arguments); };
  const stage = (loot, stashMeds) => {
    v.sick = { [patient]: { name: 'wound fever', severity: 2, daysLeft: 4 } };
    v.medicDuty = medic;
    v.medicDutyCures = { ability: 0, medicine: 0 };
    v.stash = { materials: {}, tools: [], weapons: [], armor: [], ledger: [],
      medicine: (stashMeds || []).map(m => ({ itemId: 'med_' + m[0], name: m[0], medType: m[0], doses: m[1], units: 1 })) };
    v.medSupplyKnown = {}; v.medSupplySearched = {}; v.medSupplyStats = null;
    v.objectives = {};
    ruin.t.loot = loot.slice();
    says.length = 0;
  };

  // --- flag absent: exact identity ---
  stage(['can_beans', 'med_antibiotics'], []);
  eq(Game.medSupplyOn(), false, 'flag absent: off');
  eq(Game.medSupplyNotice(searcher, ruin.x, ruin.y), null, 'flag absent: no notice');
  eq(Object.keys(v.medSupplyKnown).length, 0, 'flag absent: no perception write');
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'), null,
    'flag absent: no candidate');
  const o0 = Game.objOf(searcher); o0.kind = 'MEDSUPPLY'; o0.tx = ruin.x; o0.ty = ruin.y; o0.medSearched = false;
  eq(Game.medSupplySearchAt(searcher), null, 'flag absent: no search');
  eq(ruin.t.loot.join(','), 'can_beans,med_antibiotics', 'flag absent: loot untouched');
  process.env.MEDSUPPLY = '0';
  eq(Game.medSupplyNotice(searcher, ruin.x, ruin.y), null, 'flag =0: no notice (identity)');
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'), null,
    'flag =0: no candidate (identity)');

  // --- flag on: perception gate ---
  process.env.MEDSUPPLY = '1';
  stage(['can_beans', 'med_antibiotics'], []);
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'), null,
    'no known ruin: no trip (perception, never roster magic)');
  const entry = Game.medSupplyNotice(searcher, ruin.x, ruin.y);
  ok(entry && entry.x === ruin.x, 'standing in the ruin: site remembered personally');
  if (stranger) eq(Game.medSupplyCandidate(stranger, hx, hy, Game.npcMaxDist(stranger), 'heal'), null,
    'villager who never stood there: no trip (memory is personal)');
  eq(Game.medSupplyCandidate(medic, hx, hy, 6, 'heal'), null,
    'duty holder is never the searcher (duty stays) — also no personal memory');
  const cand = Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal');
  ok(cand && cand.kind === 'MEDSUPPLY' && cand.site.x === ruin.x && cand.w > 0,
    'sick hall + bare pharmacy + known ruin: candidate offered w=' + (cand && cand.w));

  // --- search + deposit + existing duty administration ---
  const o = Game.objOf(searcher);
  o.kind = 'MEDSUPPLY';
  Game.medSupplyFromSite(searcher, hx, hy, o, cand);
  o.state = 'out';
  Game.npcSetNode(searcher, ruin.x, ruin.y);
  const taken = Game.medSupplySearchAt(searcher);
  eq(taken.length, 1, 'search: one medicine bottle taken');
  eq(taken[0].medType, 'antibiotics', 'search: antibiotics found');
  eq(taken[0].doses, 3, 'search: 3 doses');
  eq(ruin.t.loot.join(','), 'can_beans', 'search: cans left where they lie');
  Game.npcSetNode(searcher, hx, hy);
  Game.objReturnEffect(searcher, 'medsupply');
  eq(v.stash.medicine.length, 1, 'deposit: bottle in pharmacy');
  eq(v.stash.medicine[0].doses, 3, 'deposit: 3 doses in pharmacy');
  eq(v.stash.medicine[0].medType, 'antibiotics', 'deposit: medType preserved');
  ok(says.some(l => /back from the ruin with/.test(l) && /pharmacy/.test(l)),
    'deposit voiced truthfully: ' + says.join(' | '));
  ok(v.medSupplySearched[ruin.x + ',' + ruin.y] != null, 'searched site reported to hall');
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'), null,
    'pharmacy stocked: no redundant trip');
  // existing duty channel administers the deposited dose
  eq(Game.medicDutyHolder(), medic, 'duty holder validated');
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'duty channel: patient cured with deposited medicine');
  eq(v.stash.medicine[0].doses, 2, 'duty channel: exactly 1 dose consumed');
  eq(v.medicDutyCures.medicine, 1, 'duty channel: medicine cure counted');
  ok(says.some(l => /gives .* the antibiotics from the pharmacy stores/.test(l)),
    'administration voiced by existing channel');

  // --- empty ruin: honest empty-handed return ---
  stage(['can_beans', 'can_corn'], []);
  Game.medSupplyNotice(searcher, ruin.x, ruin.y);
  const cand2 = Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'feed');
  ok(cand2, 'empty-ruin staging: candidate offered (contents unknown to searcher)');
  const o2 = Game.objOf(searcher); o2.kind = 'MEDSUPPLY';
  Game.medSupplyFromSite(searcher, hx, hy, o2, cand2);
  o2.state = 'out';
  const taken2 = Game.medSupplySearchAt(searcher);
  eq(taken2.length, 0, 'empty ruin: nothing taken');
  eq(ruin.t.loot.join(','), 'can_beans,can_corn', 'empty ruin: loot untouched');
  Game.objReturnEffect(searcher, 'medsupply');
  eq(v.stash.medicine.length, 0, 'empty ruin: nothing deposited');
  ok(says.some(l => /empty-handed/.test(l) && /No medicine left/.test(l)),
    'empty return voiced honestly: ' + says.join(' | '));
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'feed'), null,
    'searched-empty site: never re-searched');
  const st = v.medSupplyStats;
  ok(st && st.searches === 1 && st.emptySearches === 1 && st.dosesDeposited === 0,
    'stats: empty search recorded, zero deposited');
  ok(st.events.some(e => e.ev === 'search' && e.lootMedDoses === 0),
    'event row: loot held zero medicine doses (pool audit)');

  // --- stocked pharmacy blocks even with unknown contents ---
  stage(['med_antibiotics'], [['antibiotics', 1]]);
  Game.medSupplyNotice(searcher, ruin.x, ruin.y);
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'), null,
    'cure doses in pharmacy: no trip');
  // ease-only stock does not block (duty cannot use it)
  stage(['med_antibiotics'], [['bandage', 6]]);
  Game.medSupplyNotice(searcher, ruin.x, ruin.y);
  ok(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'),
    'ease-only stock: trip still offered (duty channel cannot use bandages)');
  // nobody sick: no trip
  v.sick = {};
  eq(Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal'), null,
    'nobody sick: no trip');

  delete process.env.MEDSUPPLY;
  console.log('test-medsupply-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exitCode = 1; });
