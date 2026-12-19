// test-medadminconfirm-b.js — proof for sim-medadminconfirm-b (prereg
// evidence/2026-12-19/sim-medadminconfirm-b-prereg.md). MEDADMIN=1:
// administration pass over all sick villagers before tenders
// tend — duty/medic/folk administrator at Haven, cure before
// ease, ease-only kinds given, cure-capable kinds reserved
// at sev1, wrong kind never burned, ability-cure saves the
// dose, matched patient behind sicker mismatched reached,
// daysLeft==1 cure attempted. Absent/=0 exact identity.
// Staged average encounter (seed 11 roster, sick villager +
// deposited pharmacy dose at Haven). Real load via
// sim-harness (full src/js list, seeded first).
// Run: node scripts/test-medadminconfirm-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
(async function () {
  const self = execFileSync(process.execPath,
    [require('path').join(__dirname, 'analyze-medadminconfirm-b.js'), '--selftest'], { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  delete process.env.MEDADMIN;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 11, mode: 'medadminconfirm-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present');
  ok(typeof Game.medAdminPass === 'function' && typeof Game.medAdminOn === 'function',
    'medAdmin functions present (old code fails here)');
  const medic = roster.find(id => Game.isMedicDutyEligible(id) &&
    !['triage', 'herbal_remedy', 'field_medicine'].some(a => Game.npcHasAbility(id, a)));
  ok(medic, 'occupation medic without healing ability present (seed 11)');
  const patient = roster.find(id => id !== medic);
  const patient2 = roster.find(id => id !== medic && id !== patient);
  const nm = id => { const p = Game.getPerson(id); return p ? String(p.name).split(' ')[0] : 'Someone'; };
  const says = [];
  const origSay = Game.say;
  Game.say = function (line) { if (typeof line === 'string') says.push(line); return origSay.apply(this, arguments); };
  const savedOcc = {};
  for (const id of roster) { const p = Game.getPerson(id); if (p) savedOcc[id] = p.formerOccupation; }
  const savedSkills = v.npcSkills, savedAbilities = v.npcAbilities;
  const stage = (sickMap, stashMeds, duty) => {
    v.sick = JSON.parse(JSON.stringify(sickMap));
    v.medicDuty = duty || null;
    v.medicDutyCures = { ability: 0, medicine: 0 };
    delete v.medAdminStats;
    v.stash = { materials: {}, tools: [], weapons: [], armor: [], ledger: [],
      medicine: stashMeds.map(m => ({ itemId: 'med_' + m[0], name: m[0], medType: m[0], doses: m[1], units: 1 })) };
    Game.state.scholar.inventory = [];
    says.length = 0;
  };
  const dosesOf = kind => ((v.stash.medicine.find(m => m.medType === kind) || {}).doses) || 0;
  const wound = (sev, days) => ({ name: 'wound fever', severity: sev, daysLeft: days });
  const tick = (sev, days) => ({ name: 'tick fever', severity: sev, daysLeft: days });

  // Cure table canon pins.
  eq(Game.cureEffectFor('wound_fever', 'antibiotics'), 'cure', 'antibiotics cure wound fever');
  eq(Game.cureEffectFor('disease', 'antibiotics'), 'ease', 'antibiotics ease fever');
  eq(Game.cureEffectFor('disease', 'antiparasitic'), 'no', 'antiparasitic does not touch tick fever');
  eq(Game.cureEffectFor('wound_fever', 'bandage'), 'ease', 'bandage eases wound fever');

  // Absent: no duty holder + deposited antibiotics = cabinet
  // 253187 exactly — nothing administered, tend only, no stats.
  delete process.env.MEDADMIN;
  eq(Game.medAdminOn(), false, 'absent: medAdminOn false');
  stage({ [patient]: wound(2, 4) }, [['antibiotics', 3]], null);
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'absent: still sick (253187 gate)');
  eq(dosesOf('antibiotics'), 3, 'absent: doses untouched');
  eq(v.medAdminStats, undefined, 'absent: no stats object');
  eq(v.sick[patient].daysLeft, 3, 'absent: ordinary tend daysLeft 4->3');

  // =0: byte-exact same staging.
  process.env.MEDADMIN = '0';
  eq(Game.medAdminOn(), false, '=0: medAdminOn false');
  stage({ [patient]: wound(2, 4) }, [['antibiotics', 3]], null);
  Game.villagerCareTick(nm);
  ok(v.sick[patient] && dosesOf('antibiotics') === 3 && !v.medAdminStats,
    '=0: identical to absent');

  // ON, no duty holder (non-duty medic present): cure given.
  process.env.MEDADMIN = '1';
  eq(Game.medAdminOn(), true, '=1: medAdminOn true');
  stage({ [patient]: wound(2, 4) }, [['antibiotics', 3]], null);
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'on/no-duty: patient cured');
  eq(dosesOf('antibiotics'), 2, 'on/no-duty: exactly 1 dose consumed');
  eq(v.medAdminStats.administrations, 1, 'on/no-duty: 1 administration');
  eq(v.medAdminStats.cures, 1, 'on/no-duty: 1 cure');
  eq(v.medicDutyCures.medicine, 1, 'on/no-duty: medicine cure counted');
  ok(says.some(l => /gives .* the antibiotics from the pharmacy stores/.test(l) &&
    /wound fever breaks/.test(l)), 'on/no-duty: voiced truthfully: ' + says.join(' | '));

  // ON, folk administrator (no eligible villager at all — the
  // full 253187 shape): label-reading voice, cure lands.
  for (const id of roster) { const p = Game.getPerson(id); if (p) p.formerOccupation = 'farmer'; }
  v.npcSkills = {}; v.npcAbilities = {};
  ok(!roster.some(id => Game.isMedicDutyEligible(id)), 'folk staging: nobody eligible');
  stage({ [patient]: wound(2, 4) }, [['antibiotics', 3]], null);
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'folk: patient cured with no medic in village');
  eq(dosesOf('antibiotics'), 2, 'folk: 1 dose consumed');
  eq(v.medAdminStats.byAdminTier.folk, 1, 'folk: administrator tier folk');
  ok(says.some(l => /reads the label twice, then gives .* the antibiotics/.test(l)),
    'folk: label voice truthful: ' + says.join(' | '));
  for (const id of roster) { const p = Game.getPerson(id); if (p) p.formerOccupation = savedOcc[id]; }
  v.npcSkills = savedSkills; v.npcAbilities = savedAbilities;

  // Ease-only kind administered (bandage), dose consumed,
  // ease effect, no cure claimed.
  stage({ [patient]: wound(2, 5) }, [['bandage', 2]], null);
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'bandage: still sick (ease, not cure)');
  eq(dosesOf('bandage'), 1, 'bandage: 1 dose consumed');
  eq(v.medAdminStats.eases, 1, 'bandage: 1 ease administration');
  ok(v.sick[patient].daysLeft <= 2, 'bandage: daysLeft eased (5->' + v.sick[patient].daysLeft + ' incl tend)');
  ok(says.some(l => /gives .* the bandage from the pharmacy stores/.test(l) &&
    /takes the edge off/.test(l)), 'bandage: ease voiced, no cure claim');

  // Stewardship: antibiotics vs sev1 tick fever reserved.
  stage({ [patient]: tick(1, 4) }, [['antibiotics', 3]], null);
  Game.villagerCareTick(nm);
  eq(dosesOf('antibiotics'), 3, 'reserve: sev1 tick fever does not burn antibiotics');
  ok(!v.medAdminStats, 'reserve: no administration recorded');

  // Stewardship release: antibiotics vs sev2 tick fever eased.
  stage({ [patient]: tick(2, 5) }, [['antibiotics', 3]], null);
  Game.villagerCareTick(nm);
  eq(dosesOf('antibiotics'), 2, 'sev2 ease: antibiotics given');
  eq(v.medAdminStats.eases, 1, 'sev2 ease: counted as ease');
  eq(v.medicDutyCures.medicine, 0, 'sev2 ease: not counted as medicine cure');

  // Wrong kind never burned (253109 shape).
  stage({ [patient]: tick(1, 4) }, [['antiparasitic', 3]], medic);
  Game.villagerCareTick(nm);
  eq(dosesOf('antiparasitic'), 3, 'wrong kind: antiparasitic untouched vs tick fever');
  ok(v.sick[patient], 'wrong kind: still sick, tend only');

  // Matched patient behind sicker mismatched patient reached;
  // cure allocation before ease.
  stage({ [patient]: tick(2, 6), [patient2]: wound(2, 4) }, [['antibiotics', 1]], null);
  Game.villagerCareTick(nm);
  eq(v.sick[patient2], undefined, 'allocation: sole dose cures wound fever, not eases tick fever');
  eq(dosesOf('antibiotics'), 0, 'allocation: dose consumed once');
  eq(v.medAdminStats.cures, 1, 'allocation: cure counted');

  // daysLeft==1 cure attempted (last chance).
  stage({ [patient]: wound(2, 1) }, [['antibiotics', 2]], null);
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'last chance: daysLeft 1 cure attempted and lands');

  // Ability priority: duty holder with healing ability cures,
  // dose saved. Grant herbal_remedy via skill store if needed.
  v.npcAbilities = JSON.parse(JSON.stringify(savedAbilities || {}));
  v.npcAbilities[medic] = (v.npcAbilities[medic] || []).concat(['herbal_remedy']);
  ok(Game.npcHasAbility(medic, 'herbal_remedy'), 'ability staging: duty holder holds herbal_remedy');
  stage({ [patient]: wound(2, 4) }, [['antibiotics', 3]], medic);
  Game.villagerCareTick(nm);
  eq(v.sick[patient], undefined, 'ability priority: patient cured by hands');
  eq(dosesOf('antibiotics'), 3, 'ability priority: dose saved');
  eq(v.medicDutyCures.ability, 1, 'ability priority: ability cure counted');
  eq(v.medicDutyCures.medicine, 0, 'ability priority: no medicine cure');
  v.npcAbilities = savedAbilities;

  // Pack medicine still invisible (deposit-is-consent).
  stage({ [patient]: wound(2, 4) }, [], null);
  Game.state.scholar.inventory = [{ itemId: 'med_antibiotics', name: 'antibiotics', medType: 'antibiotics', doses: 3, units: 1, kcalEach: 0, kg: 0.1 }];
  Game.villagerCareTick(nm);
  ok(v.sick[patient], 'pack: still sick (pack not raided)');
  eq(Game.state.scholar.inventory[0].doses, 3, 'pack: doses untouched');

  delete process.env.MEDADMIN;
  console.log('test-medadminconfirm-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exitCode = 1; });
