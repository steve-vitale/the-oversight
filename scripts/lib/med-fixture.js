// med-fixture.js — name the person a live med proof stages, when the
// seeded roster no longer holds one. The live proofs found an occupation
// medic (and, for meddepart, a medic-eligible ranger) in the seed's own
// roster. The conversion's adults-only rule (d4c5237311, Steve: "There
// aren't supposed to be kids.") changed what those seeds draw, so the
// person is named instead: the first roster member that fits `fit` takes
// the occupation `occ`, and the game's own isMedicDutyEligible rule must
// then accept them. A natural match is always preferred.
'use strict';
function stagePerson(Game, roster, want, fit, occ) {
  const natural = roster.find(want);
  if (natural) return natural;
  for (const id of roster) {
    if (!fit(id)) continue;
    const p = Game.getPerson(id);
    if (!p) continue;
    p.formerOccupation = occ;
    if (want(id)) { console.log('fixture: ' + id + ' is a ' + occ + ' (seed roster has none)'); return id; }
  }
  return null;
}
const HEAL = ['triage', 'herbal_remedy', 'field_medicine'];
const noHealAbility = Game => id => !HEAL.some(a => Game.npcHasAbility(id, a));
// An occupation medic without a healing ability (the duty tender).
function occupationMedic(Game, roster) {
  const nh = noHealAbility(Game);
  return stagePerson(Game, roster, id => Game.isMedicDutyEligible(id) && nh(id),
    id => nh(id) && !Game.isMedicDutyEligible(id), 'paramedic');
}
// A ranger for a leg that needs one more: the first roster member that
// fits `fit` gets the range profile the game caches for them
// (agencyState().profiles, read by npcRangeProfile/npcMaxDist).
function stageRanger(Game, roster, want, fit, dist) {
  const natural = roster.find(want);
  if (natural) return natural;
  const prof = dist > 3 ? 'explorer' : 'wanderer';
  for (const id of roster) {
    if (!fit(id)) continue;
    Game.agencyState().profiles[id] = prof;
    if (want(id)) { console.log('fixture: ' + id + ' ranges as ' + prof + ' (seed roster too few rangers)'); return id; }
  }
  return null;
}
module.exports = { stagePerson, occupationMedic, noHealAbility, stageRanger };
