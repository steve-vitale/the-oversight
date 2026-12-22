#!/usr/bin/env node
'use strict';
// Triage is the tender's skill (src/js/safetynets.js triageTender, _triageRun;
// havenLife.js relief ask; coordinator 2026-12-18: "Triage's effect comes
// from the tender's healing skill, and does nothing without a tender"). The
// tents used to shorten every fever and stitch every wound the same whoever
// was at Haven, the speaker's name standing in for a nurse. Claims, on the
// real game through the shared harness:
//   1. with nobody at Haven who can tend, the card's triage row is closed and
//      says why; answering it spends nothing, changes no fever and leaves
//      the choice open;
//   2. a natural tender (a teacher: villagerCompetence 'tend' 1.2) runs the
//      tents, is named on the card, and gives part of the care: fevers a day
//      sooner, wounds partly stitched, the severe not stepped back;
//   3. a trained healer (a nurse, 1.4) gives the whole care: fevers two days
//      sooner, wounds +25, and the worst-first tents step the severe back;
//   4. the tender is the one at Haven with the most skill, the same every
//      time; the away and the sick do not tend.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

async function main() {
  const seed = Number(process.env.SEED || 7);
  const { Game: G } = await loadGame({ seed, mode: 'test-survival-triage' });
  await quietLog(() => setupGame(G));
  console.log(`Triage is the tender's skill (seed ${seed})`);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const said = [];
  const say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const want = 8;
  for (const c of (G.data.background_survivors || [])) {
    if (v.roster.filter(id => id !== G.villagerId).length >= want) break;
    if (v.roster.includes(c.id)) continue;
    v.roster.push(c.id);
    try { G.ensureRosterPerson(c.id, { id: c.id, name: c.name, formerOccupation: c.formerOccupation, charId: c.id }); } catch (e) { console.warn('hire', e && e.message); }
    try { G.npcSetNode(c.id, hx, hy); } catch (e) { console.warn('node', e && e.message); }
  }
  const people = v.roster.filter(id => id !== G.villagerId);
  ok(people.length >= want, `${people.length} people at Haven`);
  // Everyone an accountant of steady temper, no healing ability, no medic
  // duty: nobody at Haven can tend until the test says so.
  const rec = id => (G.data.villagers || []).find(x => x.id === id) || (G.data.background_survivors || []).find(x => x.id === id);
  const setJob = (id, job) => {
    const r = rec(id); if (r) { r.formerOccupation = job; r.personality = Object.assign({}, r.personality || {}, { temperament: 'steady' }); }
    const p = G.getPerson(id); if (p) p.formerOccupation = job;
  };
  for (const id of people) setJob(id, 'accountant');
  const npcHas0 = G.npcHasAbility;
  G.npcHasAbility = function (id, ab) { return /triage|field_medicine|herbal_remedy/.test(ab) ? false : (npcHas0 ? npcHas0.apply(this, arguments) : false); };
  const has0 = G.hasAbility;
  G.hasAbility = function (ab) { return /triage|field_medicine|herbal_remedy/.test(ab) ? false : has0.apply(this, arguments); };
  G.medicDutyHolder = () => null;
  G.villagerPracticeSteps = () => 0;
  v.away = {}; v.assignments = {};
  v.health = v.health || {};
  const [s1, s2, sev, hurt, teacher, nurse, awayNurse, sickNurse] = people;
  const stage = () => {
    for (const id of people) v.health[id] = 100;
    v.health[hurt] = 50;
    v.sick = { [s1]: { severity: 1, daysLeft: 6 }, [s2]: { severity: 1, daysLeft: 6 }, [sev]: { severity: 2, daysLeft: 8 } };
    v.away = {};
    G.state.relief = null;
    G.raiseRelief('sickness');
    said.length = 0;
  };
  const card = () => (G.havenAsks() || []).find(a => a.kind === 'relief');
  const row = () => { const k = card(); return k && k.choices.find(c => c.id === 'triage'); };
  G.stockPantry(20000, 'test stores');

  // ---- 1. no tender ----
  stage();
  let t = G.triageTender();
  ok(t && !t.ok && /tend/.test(t.why || ''), `nobody can tend: no tender (${t && t.why})`);
  let r = row();
  ok(r && r.ok === false && /tend/.test(r.why), `the card's triage row is closed and says why (${r && r.why})`);
  let pk0 = G.pantryKcal();
  let out = G.answerRelief('triage');
  ok(out === 'notender', `answered anyway: refused (${out})`);
  ok(G.pantryKcal() === pk0, 'nothing paid');
  ok(v.sick[s1].daysLeft === 6 && v.sick[sev].daysLeft === 8 && v.health[hurt] === 50, 'no fever shortened, no wound stitched');
  ok(!G.state.relief.used.triage, 'the choice stays open');
  ok(!v.triageHygiene || v.triageHygiene.until < G.state.scholar.day, 'no tents, no boiled water');

  // ---- 2. a natural tender: part of the care ----
  setJob(teacher, 'teacher');
  stage();
  t = G.triageTender();
  ok(t.ok && t.vid === teacher && Math.abs(t.skill - 1.2) < 1e-9 && t.k > 0 && t.k < 1, `the teacher tends (skill ${t.skill}, k ${t.k && t.k.toFixed(2)})`);
  r = row();
  ok(r && r.ok && r.sub.indexOf(t.name) === 0 && /a day sooner/.test(r.sub), `the card names the tender and the care (${r && r.sub})`);
  pk0 = G.pantryKcal();
  out = G.answerRelief('triage');
  ok(out === 'triage' && pk0 - G.pantryKcal() === 800, `the tents go up for 800 kcal (${out}, ${pk0 - G.pantryKcal()})`);
  ok(v.sick[s1].daysLeft === 5 && v.sick[sev].daysLeft === 7, `a natural's tending takes a day off each fever (${v.sick[s1].daysLeft}, ${v.sick[sev].daysLeft})`);
  ok(v.health[hurt] > 50 && v.health[hurt] < 75, `the wound partly stitched (${v.health[hurt]})`);
  ok(v.triageHygiene && v.triageHygiene.tender === teacher, 'the tents\' boiled water is the tender\'s');
  ok(said.some(s => s.indexOf(t.name) >= 0 && /Triage tents go up/.test(s)) && said.some(s => /not all of it/.test(s)), 'the fire names who runs the tents and that the care goes as far as their hands');
  stage();
  G.answerRelief('triage-worst');
  ok(v.sick[sev].severity === 2, 'worst-first under a natural: the severe are not stepped back from the brink');

  // ---- 3. a trained healer: the whole care ----
  setJob(nurse, 'nurse');
  stage();
  t = G.triageTender();
  ok(t.ok && t.vid === nurse && t.k === 1, `the nurse tends, not the teacher (skill ${t.skill})`);
  r = row();
  ok(r && r.ok && /2 days sooner/.test(r.sub), `the card: ${r && r.sub}`);
  G.answerRelief('triage');
  ok(v.sick[s1].daysLeft === 4 && v.sick[sev].daysLeft === 6, `a healer's tending takes two days off each fever (${v.sick[s1].daysLeft}, ${v.sick[sev].daysLeft})`);
  ok(v.health[hurt] === 75, `the wound fully stitched (+25: ${v.health[hurt]})`);
  stage();
  G.answerRelief('triage-worst');
  ok(v.sick[sev].severity === 1 && v.sick[sev].daysLeft === 4, `worst-first under a healer: the severe step back and mend four days sooner (sev ${v.sick[sev].severity}, ${v.sick[sev].daysLeft}d)`);

  // ---- 4. who tends ----
  setJob(awayNurse, 'doctor'); setJob(sickNurse, 'midwife');
  stage();
  v.away[nurse] = { nx: hx, ny: hy, purpose: 'visit', sinceDay: G.state.scholar.day, sincePart: 0, duration: 99 };
  v.sick[awayNurse] = { severity: 1, daysLeft: 3 };
  v.health[sickNurse] = 20;
  t = G.triageTender();
  const again = G.triageTender();
  ok(t.ok && t.vid === teacher && again.vid === t.vid, `with the healers away, sick or down, the teacher tends again, the same every time (${t.vid})`);

  console.log(`\nsurvival-triage: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
