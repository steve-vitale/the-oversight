#!/usr/bin/env node
// test-send-home-away.js: prepared exposures for the rebuilt send-home
// (party.js partyNoteMissedDawn .. sendHomeTripMade; havenLife.js the card's
// "Send them home to help" row). The verdict 16 (evidence/2026-12-26/
// w12-sendhome) showed the row never appears for bots that come home every
// night, so its effect had no proof (the lead, 2026-12-26). Here the clock
// runs for real (tickAction -> advancePart -> npcNodeTravel ->
// objMaybeDepart): a party kept out three days, a party home every night,
// and the only medic away while someone at Haven is sick.
//   - the row appears only after dawns really missed, with the card's words;
//   - sending home does what the row says: they leave you, owe the runs
//     they missed, refuse a new invitation in the same cause's words, make
//     the runs from Haven on their own, and then come along again;
//   - the medic is held while the patient is ill, and comes once they are well;
//   - a party home every night: no dawn missed, no row;
//   - failing control: with the dawn hook removed, the away party shows no
//     row, so it is that hook (and not this test's setup) that makes it.
'use strict';
const K = require('./lib');
const T = K.reporter('test-send-home-away');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const HX = v.px ?? 4, HY = v.py ?? 4;
  const day = () => s.day || 0;
  G.state.systemArrived = true; s.codexUnlocked = true; v.partyUnlocked = true;
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('residents to work with', people.length >= 4, String(people.length));
  v.trust = v.trust || {}; v.health = v.health || {}; v.sick = {};
  for (const id of people) { v.trust[id] = 80; v.health[id] = 100; }
  const goal0 = G.npcGoal; G.npcGoal = function (id) { return people.includes(id) ? 'belong' : goal0.call(this, id); };
  // nobody is a medic unless the case says so
  for (const id of people) { const p = G.getPerson(id); if (p) p.formerOccupation = 'clerk'; }
  v.medicDuty = null;
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const keepAlive = () => { s.health = 100; s.kcal = Math.max(s.kcal || 0, 3000); s.hydration = 100; s.energy = 100; if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } } G.over = false; };
  // the stores: kept full while the clock runs, unless a case wants them as they fall
  let keepStocked = true;
  const stock = () => { if (keepStocked && (G.pantryKcal ? G.pantryKcal() : 0) < 200000) G.stockPantry(400000, 'Foraged food', { foodKind: 'plant' }); };
  // run the real clock one part at a time until n dawns have passed
  const dawns = (n, where) => {
    let seen = 0, guard = 0, last = G.dayPart;
    while (seen < n && guard++ < 200) {
      keepAlive(); stock(); where();
      G.tickAction(G.TIME.TICKS_PER_BATCH);
      if (G.dayPart === 0 && last !== 0) seen++;
      last = G.dayPart;
    }
    // the last dawn is spent where it was crossed: departures for a part are
    // weighed as the clock runs in it, so the dawn part runs to its end there
    while (seen === n && G.dayPart === 0 && guard++ < 200) { keepAlive(); stock(); where(); G.tickAction(G.TIME.TICKS_PER_BATCH); }
    keepAlive();
    return seen;
  };
  const away = () => { if (G.map.px === HX && G.map.py === HY) K.standWild(G, (t, x, y) => Math.abs(x - HX) + Math.abs(y - HY) >= 2); };
  const home = () => { G.map.px = HX; G.map.py = HY; };
  const rowOf = id => (G.havenPersonActs(id) || []).find(a => a.id === 'sendhome') || null;
  // the work a person last set out to do is recorded as they set out
  const foodWork = id => { v.lastWork = v.lastWork || {}; v.lastWork[id] = { kind: 'FORAGE', day: day() }; };
  const reset = () => { v.party = []; v.followers = []; v.missedDawns = {}; v.sentHome = {}; home(); };
  const join = id => { const r = G.inviteToParty(id); return !!(r && r.ok) && G.inParty(id); };

  const [a, b, c, d] = people;

  T.section('1. a party home every night: no dawn missed, no row');
  reset(); foodWork(a);
  T.ok('they join', join(a));
  dawns(4, home);
  T.ok('four dawns at Haven: none missed', ((v.missedDawns || {})[a] || []).length === 0, JSON.stringify(v.missedDawns));
  T.ok('no row on their card', rowOf(a) === null, JSON.stringify(rowOf(a)));

  T.section('2. a forager kept out three days');
  reset(); foodWork(b);
  T.ok('they join', join(b));
  const n2 = dawns(3, away);
  T.ok('three dawns passed out in the wild', n2 === 3 && !(G.map.px === HX && G.map.py === HY), String(n2));
  const md = ((v.missedDawns || {})[b] || []).length;
  T.ok('each dawn out is counted as missed', md === 3, JSON.stringify(v.missedDawns));
  const row = rowOf(b);
  T.ok('the card shows "Send them home to help" with the work undone', !!row && /nobody goes foraging in their place/.test(row.sub || ''), JSON.stringify(row));
  // the stores run low before the press, and are left to the people from here
  keepStocked = false; v.pantry = []; G.stockPantry(20000, 'Foraged food', { foodKind: 'plant' });
  said.length = 0;
  const done = G.havenPersonDo(b, 'sendhome');
  const rec = (v.sentHome || {})[b] || {};
  T.ok('pressed: they leave you for home', !!(done && done.ok) && !G.inParty(b) && !(v.followers || []).includes(b), JSON.stringify(done));
  T.ok('they owe the runs they missed (three)', rec.need === 'food' && rec.owed === 3 && (rec.made || 0) === 0, JSON.stringify(rec));
  T.ok('they say so as they go', said.some(t => /send .* home to help/.test(t) && /pantry needs filling/.test(t)), JSON.stringify(said));
  said.length = 0;
  T.ok('asked along again: refused, in the cause\'s words', !join(b) && said.some(t => /three more runs to make for the pantry/.test(t)), JSON.stringify(said));
  // home, the clock runs; they go out on their own and their runs are counted from real departures
  const hold0 = G.sendHomeHoldWhy(b);
  const trips = []; const made0 = G.sendHomeTripMade;
  G.sendHomeTripMade = function (id, kind) { const r0 = ((v.sentHome || {})[id] || {}).made || 0; const res = made0.apply(this, arguments); if (id === b && (((v.sentHome || {})[id] || {}).made || 0) > r0) trips.push([day(), kind]); return res; };
  let guard = 0;
  while (G.sendHomeHoldWhy(b).holds && guard++ < 12) dawns(1, home);
  G.sendHomeTripMade = made0;
  const recEnd = (v.sentHome || {})[b];
  // the hold ends at the runs owed or when the stores read better to them than when they were sent, whichever first
  const nowDays = G.partyStoresDays(b);
  T.ok('they go out from Haven on their own, and the hold ends with its cause', !G.sendHomeHoldWhy(b).holds && hold0.runsLeft === 3 && trips.length >= 1 &&
    (trips.length >= 3 || (nowDays != null && recEnd && recEnd.storesDays != null && nowDays > recEnd.storesDays)), JSON.stringify([hold0, recEnd, trips, nowDays, guard]));
  T.ok('runs made (or stores read better): they come along again', join(b), JSON.stringify(said.slice(-3)));
  keepStocked = true;

  T.section('3. the only medic away while someone at Haven is sick');
  reset();
  // PREPARED: they are the only one at Haven who could tend (others in this
  // roster may know wound care); the rule under test is what follows from it
  G.getPerson(c).formerOccupation = 'nurse';
  const elig0 = G.isMedicDutyEligible;
  G.isMedicDutyEligible = function (id) { return id === c; };
  T.ok('they are the only one who could tend', G.isMedicDutyEligible(c) && people.filter(id => G.isMedicDutyEligible(id)).length === 1);
  T.ok('they join', join(c));
  dawns(1, away);
  v.sick = { [d]: { disease: 'fever', day: day() } }; v.health[d] = 60;
  const mrow = rowOf(c);
  T.ok('the card shows the row, naming the sickroom', !!mrow && /nobody keeps the sickroom/.test(mrow.sub || ''), JSON.stringify(mrow));
  T.ok('pressed: they go home for the sickroom', !!(G.havenPersonDo(c, 'sendhome') || {}).ok && ((v.sentHome || {})[c] || {}).need === 'sickroom');
  home(); said.length = 0;
  T.ok('asked along while the patient is ill: refused, naming the patient', !join(c) && said.some(t => /Not while .* still needs tending/.test(t)), JSON.stringify(said));
  v.sick = {}; v.health[d] = 100;
  T.ok('the patient well: they come along again', join(c));
  G.isMedicDutyEligible = elig0;

  T.section('4. failing control: no dawn hook, no row');
  reset(); foodWork(a);
  const hook0 = G.partyNoteMissedDawn;
  G.partyNoteMissedDawn = function () {};
  join(a);
  dawns(3, away);
  T.ok('control: three dawns out with the hook removed leave no row', rowOf(a) === null && ((v.missedDawns || {})[a] || []).length === 0, JSON.stringify([rowOf(a), v.missedDawns]));
  G.partyNoteMissedDawn = hook0;
  T.done ? T.done() : T.end();
})().catch(e => { console.error(e); process.exit(1); });
