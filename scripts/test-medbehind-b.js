// test-medbehind-b.js — substrate proof for sim-medbehind-b
// (prereg evidence/2026-12-19/sim-medbehind-b-prereg.md).
// Census verdict SUBSTRATE-MISSING (zero medicine doses in
// stash/pack/pantry on all 8 shaped seeds), so per prereg NO
// lever was built. This proof stages the average encounter
// context (sick villager + tender + proper medicine at Haven)
// to show the EXISTING administration channel works when supply
// exists — supply, not administration, is the binding blank —
// and pins its exact gaps: ease kinds never administered,
// scholar-pack medicine invisible, wrong medicine refused,
// non-duty tender administers nothing. MEDBEHIND env is inert
// (no such lever in code; identity by construction, checked).
// Real load via sim-harness (full src/js list, seeded first).
// Run: node scripts/test-medbehind-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
(async function () {
  // No MEDBEHIND lever exists in game code (substrate-missing:
  // nothing built, nothing to flip). Off identity is exact.
  const jsDir = path.join(__dirname, '..', 'src', 'js');
  const allSrc = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))
    .map(f => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');
  ok(!/MEDBEHIND/.test(allSrc), 'no MEDBEHIND lever in src/js (none built)');
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-medbehind-b.js'), '--selftest'], { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  delete process.env.MEDBEHIND;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'medbehind-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present');
  const medic = roster.find(id => Game.isMedicDutyEligible(id) &&
    !['triage', 'herbal_remedy', 'field_medicine'].some(a => Game.npcHasAbility(id, a)));
  ok(medic, 'occupation medic without healing ability present (seed 11 paramedic)');
  const patient = roster.find(id => id !== medic);
  const nm = id => { const p = Game.getPerson(id); return p ? String(p.name).split(' ')[0] : 'Someone'; };
  const says = [];
  const origSay = Game.say;
  Game.say = function (line) { if (typeof line === 'string') says.push(line); return origSay.apply(this, arguments); };
  const stage = (stashMeds, packMeds, duty) => {
    v.sick = { [patient]: { name: 'wound fever', severity: 2, daysLeft: 4 } };
    v.medicDuty = duty ? medic : null;
    v.medicDutyCures = { ability: 0, medicine: 0 };
    v.stash = { materials: {}, tools: [], weapons: [], armor: [], ledger: [],
      medicine: stashMeds.map(m => ({ itemId: 'med_' + m[0], name: m[0], medType: m[0], doses: m[1], units: 1 })) };
    Game.state.scholar.inventory = (packMeds || []).map(m =>
      ({ itemId: 'med_' + m[0], name: m[0], medType: m[0], doses: m[1], units: 1, kcalEach: 0, kg: 0.1 }));
    says.length = 0;
  };
  const doses = () => (v.stash.medicine[0] || {}).doses || 0;

  // Cure table canon (DISEASES.md 2026-11-11).
  eq(Game.cureEffectFor('wound_fever', 'antibiotics'), 'cure', 'antibiotics cure wound fever');
  eq(Game.cureEffectFor('wound_fever', 'bandage'), 'ease', 'bandage eases wound fever');
  eq(Game.cureEffectFor('disease', 'antimalarial'), 'cure', 'antimalarial cures fever');
  eq(Game.cureEffectFor('disease', 'cold_remedy'), 'ease', 'cold remedy eases fever');
  eq(Game.cureEffectFor('gutrot', 'ors'), 'ease', 'ORS eases gut rot');
  eq(Game.cureEffectFor('radiation_sickness', 'antibiotics'), 'no', 'no pill touches radiation');

  // Existing channel: duty tender + stash antibiotics -> cure,
  // dose consumed, voiced truthfully.
  stage([['antibiotics', 2]], [], true);
  eq(Game.medicDutyHolder(), medic, 'duty holder validated at Haven');
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'stash antibiotics: patient cured (record deleted)');
  eq(doses(), 1, 'stash antibiotics: exactly 1 dose consumed');
  eq(v.medicDutyCures.medicine, 1, 'medicine cure counted');
  ok(says.some(l => /gives .* the antibiotics from the pharmacy stores/.test(l) &&
    /wound fever breaks/.test(l)), 'cure voiced plainly: ' + says.join(' | '));

  // Gap 1: ease kind in stash is never administered to villagers.
  stage([['bandage', 2]], [], true);
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'bandage only: still sick (ease never administered)');
  eq(doses(), 2, 'bandage only: dose untouched');
  eq(v.sick[patient].daysLeft, 3, 'bandage only: ordinary tend daysLeft 4->3');
  eq(v.medicDutyCures.medicine, 0, 'bandage only: no medicine cure');

  // Gap 2: proper medicine in scholar pack is invisible.
  stage([], [['antibiotics', 3]], true);
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'pack antibiotics: still sick (pack invisible to tender)');
  eq(Game.state.scholar.inventory[0].doses, 3, 'pack antibiotics: doses untouched');

  // Wrong medicine: refused, dose not burned.
  stage([['antiparasitic', 2]], [], true);
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'wrong medicine: still sick');
  eq(doses(), 2, 'wrong medicine: dose not burned');

  // Gap 3: non-duty tender (occupation medic, no duty) administers
  // nothing even with stash cure medicine present.
  stage([['antibiotics', 2]], [], false);
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'no duty holder: still sick despite stash antibiotics');
  eq(doses(), 2, 'no duty holder: dose untouched');
  eq(v.sick[patient].daysLeft, 3, 'no duty holder: tend still happens (daysLeft 4->3)');

  // No medicine at all (the census substrate): tend only.
  stage([], [], true);
  Game.villagerCareTick(nm);
  ok(v.sick[patient] && v.sick[patient].daysLeft === 3,
    'no medicine: tend only, exactly the census villages');

  console.log('test-medbehind-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.message); process.exitCode = 1; });
