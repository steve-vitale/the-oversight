#!/usr/bin/env node
// A legacy press says whether it fired (w10 2026-12-27). Game.activateAbility
// used to return null for every plain-id ability (blood_magic, dowsing,
// field_medicine...), so the ability_used row read ok:false, the party never
// witnessed a legacy press, and the observers counted none. A refusal after
// the food burn told the player a success ("Field Medicine: restored 0 HP",
// with a 100 kcal bill it never took).
// PREPARED: a fresh run, the press made directly; the controls are the same
// press refused.
// Usage: node scripts/godpath/test-activate-fired.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('activate-fired');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const said = [], rows = [], seen = [];
  const say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  const tele = G.tele; G.tele = function (type, data) { if (type === 'ability_used') rows.push(Object.assign({}, data)); return tele.apply(this, arguments); };
  let s;
  function fresh(id) {
    K.newRun(G);
    s = G.state.scholar; s.day = 20; s.kcal = 2400; s.health = 80;
    if (!G.hasAbility(id)) (s.abilities = s.abilities || []).push({ id, name: id, level: 1, xp: 0 });
    G.npcWitnessAbility = (aid) => seen.push(aid);
    G.partyMembers = () => ['someone'];
    said.length = 0; rows.length = 0; seen.length = 0;
  }

  T.section('a press that fires says so');
  fresh('blood_magic'); s.kcal = 800;
  const kcal0 = s.kcal, hp0 = s.health, r1 = G.activateAbility('blood_magic');
  T.ok('the Blood Price fired and returns true', r1 === true && s.kcal > kcal0 && s.health < hp0, JSON.stringify({ r1, kcal0, kcal: s.kcal, hp: s.health }));
  T.ok('its ability_used row reads ok', rows.length === 1 && rows[0].id === 'blood_magic' && rows[0].ok === true, JSON.stringify(rows));
  T.ok('the party beside you witnessed it', seen.includes('blood_magic'), JSON.stringify(seen));

  T.section('control: the same press refused');
  fresh('blood_magic'); s.health = 5;
  const kcal1 = s.kcal, r2 = G.activateAbility('blood_magic');
  T.ok('too weak: it returns false, and nothing was gained', r2 === false && s.kcal === kcal1, JSON.stringify({ r2 }));
  T.ok('its row reads not ok', rows.length === 1 && rows[0].ok === false, JSON.stringify(rows));
  T.ok('nobody witnessed a press that did nothing', !seen.length, JSON.stringify(seen));

  T.section('a refused press burns no food');
  fresh('field_medicine'); s.health = 40;
  G.activateAbility('field_medicine');
  T.ok('the first treatment fires and is told as healing', s.health > 40 && /Field Medicine: restored [1-9]\d* HP/.test(said.join(' | ')), said.join(' | '));
  said.length = 0; rows.length = 0;
  const kcal2 = s.kcal, hp2 = s.health, r3 = G.activateAbility('field_medicine');
  T.ok('the second in the same day part is refused and returns false', r3 === false && s.health === hp2, JSON.stringify({ r3 }));
  T.ok('...and costs no food', s.kcal === kcal2, JSON.stringify({ kcal2, kcal: s.kcal }));
  T.ok('it is not told as a treatment, and no bill is told', !said.some(l => /restored|food becomes|kcal spent/.test(l)), said.join(' | '));
  fresh('herbal_remedy'); s.diseases = [];
  const kcal3 = s.kcal, r4 = G.activateAbility('herbal_remedy');
  T.ok('herbal remedy when not sick: refused, and the food stays', r4 === false && s.kcal === kcal3 && said.some(l => /Not sick/.test(l)), JSON.stringify({ r4, kcal3, kcal: s.kcal, said }));

  T.section('control: dowsing on dry ground still pays, as designed');
  fresh('dowsing');
  for (const row of G.map.tiles) for (const t of row) if (t.type !== 'haven') t.type = 'grove';
  const kcal4 = s.kcal, r5 = G.activateAbility('dowsing'), bill = kcal4 - s.kcal;
  T.ok('nothing found: false, the food is spent, and the line says exactly that', r5 === false && bill > 0 && said.some(l => l === `(\u2212${bill} kcal spent.)`) && !said.some(l => /food becomes/.test(l)), JSON.stringify({ r5, bill, said }));

  T.section('the play loop is told a refusal as a refusal');
  fresh('dowsing');
  for (const row of G.map.tiles) for (const t of row) if (t.type !== 'haven') t.type = 'grove';
  const offered = G.placeSkillActions().find(a => a.id === 'dowsing');
  const p1 = G.placeSkillDo('dowsing');
  T.ok('a press that does not take returns not ok', !!offered && offered.available && p1.ok === false && p1.why === 'refused', JSON.stringify({ offered, p1 }));
  fresh('dowsing'); G.tileAt(G.map.px + 1, G.map.py).type = 'creek';
  const p2 = G.placeSkillDo('dowsing');
  T.ok('control: one that takes returns ok and ran', p2.ok === true && p2.ran === true, JSON.stringify(p2));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
