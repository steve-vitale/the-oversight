#!/usr/bin/env node
// test-death-news.js (w9 2026-12-25, the lead's call; ours under Steve's
// "If you don't know, it doesn't show"): a death is real at once, but Haven
// hears of it only when word comes home, and the bearer's screen shows it
// only once the bearer knows. Two questions kept apart: havenKnowsDeath
// (grief, the first grave, gossip, the death row) and bearerKnowsDeath (the
// headcount, People, the roll, the stores header, the codex page, the
// departure line, the card).
//   1. an expedition death, nobody there, the bearer at Haven: nothing
//      village-side happens, nothing on screen shows it, they are still a
//      mouth in the stores header and listed away in People; the mechanics
//      already lost them (truth roster);
//   2. overdue past the errand's own length: Haven worries, once;
//   3. given up past it: Haven gives them up, grieves, the first grave
//      comes, the bearer at Haven is told; now the screen shows it, the
//      codex page and the departure line among it;
//   4. a witness carries it home on foot: Haven hears when they arrive, in
//      their words;
//   5. a companion dies beside the bearer, away: the bearer knows at once
//      (the screen shows it), Haven does not; the bearer comes home and
//      tells it at the fire;
//   6. a death at Haven while the bearer is out: Haven knows at once, the
//      bearer does not; at home they are told;
//   7. a resident who comes on the body becomes a carrier;
//   8. given up, then the bearer finds the body: found, with its own words;
//   9. no record (older saves): both know;
//  10. the tick rides advancePart (wiring);
//  11. the end reads the truth: no one left, and it says who was not out.
//  Case 1-3 also hold the garden caretaker, the relay office, the fair-share
//  days and the pantry trend beside the header until word comes.
// Prepared scenes on non-goal seed 64064. Usage: node scripts/test-death-news.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 64064 });
  K.newRun(Game);
  const v = Game.state.village;
  Game.state.systemArrived = true;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok('scene: residents', roster.length >= 9, J(roster.length));
  const hav = Game.havenNodeXY();
  const said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const since = (n) => said.slice(n).join(' | ');
  let grief = 0; const ve0 = Game.villageEvent; Game.villageEvent = function (k) { if (k === 'death') grief++; return ve0.apply(this, arguments); };
  const crises = () => Object.keys(Game.progState().crises || {});
  const bearerTo = (x, y) => { Game.map.px = x; Game.map.py = y; };
  const headcount = () => Game._fullStatus.call(Game).rosterCount;
  const rollHas = (vid) => Game.memorialRoll().some(r => r.villagerId === vid);
  const departures = () => Game.departuresTake(null, 'night').join(' ');
  const tick = (n) => { for (let i = 0; i < (n || 1); i++) { if (Game.deathNewsTick) Game.deathNewsTick(); } };
  // Read through guards, so today's code (no death news) fails on what it shows, not on a missing name.
  const hk = (id) => Game.havenKnowsDeath ? Game.havenKnowsDeath(id) : true;
  const bk = (id) => Game.bearerKnowsDeath ? Game.bearerKnowsDeath(id) : true;
  const dn = (id) => (Game.deathNewsOf ? Game.deathNewsOf(id) : null) || { carriers: [], due: 0, overdue: 0, giveUp: 0 };
  const setPart = (p) => { Game.state.scholar.day = Math.floor(p / 4); Game.dayPart = p % 4; };
    const nameOf = (id) => String(Game.displayName(id));
  bearerTo(hav.x, hav.y);
  Game.takeRosterSnapshot('test');

  // 1. Expedition death, nobody there, the bearer at Haven.
  const A = roster[0], far = { x: hav.x, y: hav.y + 3 };
  Game.npcSetNode(A, far.x, far.y);
  v.away = v.away || {}; v.away[A] = { nx: far.x, ny: far.y, purpose: 'expedition', sinceDay: Game.state.scholar.day, sincePart: Game.dayPart || 0, duration: 8 };
  const st = Game.agencyState ? Game.agencyState() : null; if (st) { st.exped = st.exped || {}; st.exped[A] = { tx: far.x, ty: far.y, legs: 0, duration: 8, finds: [], encounters: [] }; }
  // A's standing chores: the garden's caretaker and the relay office.
  v.gardenKeeper = A; v.gardenKeeperDeclined = false;
  Game.state.switchboard = { holderId: A, appointedDay: Game.state.scholar.day, stage: 'village relay', routed: 0, delayed: 0, edited: 0, skimmed: 0, log: [], mootVoiceLost: false, lastLeadDay: -1 };
  const share0 = Game.fairShareNote();
  const h0 = headcount(), g0 = grief, n0 = said.length, food0 = Game._fullStatus.call(Game).pantryDays;
  Game.expedDeath(A, 'a Black Bear', nameOf(A), true, null);
  const rA = dn(A);
  ok('expedition: the mechanics lost them (truth roster)', !(v.roster || []).includes(A), J(v.roster.includes(A)));
  ok('expedition: Haven has not heard', !hk(A), J(rA));
  ok('expedition: the bearer does not know', !bk(A), J(rA && rA.bearer));
  ok('expedition: no grief yet', grief === g0, J([g0, grief]));
  ok('expedition: no first grave yet', crises().indexOf('first-grave') < 0, J(crises()));
  ok('expedition: no word-comes-back line yet', !/Word comes back|is dead/.test(since(n0)), since(n0));
  ok('expedition: the codex page is not closed yet (named leak)', !/No more pages/.test(since(n0)), since(n0));
  ok('expedition: the headcount still counts them', headcount() === h0, J([h0, headcount()]));
  ok('expedition: the departure line is not said yet (named leak)', !departures().includes(nameOf(A)), 'said');
  ok('expedition: not on the roll', !rollHas(A), 'on roll');
  const cA = (Game.corpses() || []).find(c => c.villagerId === A);
  ok('expedition: nobody mourns yet (the grief talk reads this)', !!cA && (Game.deathMournDay ? Game.deathMournDay(cA) : cA.dayDied) === null, J(cA && (Game.deathMournDay ? Game.deathMournDay(cA) : cA.dayDied)));
  Game.takeRosterSnapshot('test');
  const eA = (Game.officeRoster().entries || []).find(e => e.id === A);
  ok('expedition: People lists them, away', !!eA && eA.away === true && eA.health > 0, J(eA && [eA.away, eA.health]));
  ok('expedition: the stores header does not jump', Game._fullStatus.call(Game).pantryDays <= food0, J([food0, Game._fullStatus.call(Game).pantryDays]));
  ok('expedition: the fair-share days still count them (named leak)', Game.fairShareNote().daysLeft === share0.daysLeft, J([share0.daysLeft, Game.fairShareNote().daysLeft]));
  ok('expedition: the garden reads them as out, not free (named leak)', Game.gardenKeeperWhy(A) !== 'no longer at Haven', J(Game.gardenKeeperWhy(A)));
  Game.gardenKeeperTurn();
  ok('expedition: Haven does not hand their beds on before it hears', v.gardenKeeper === A, J(v.gardenKeeper));
  let n0b = said.length; Game.commsTick();
  ok('expedition: the relay office is still held, no retire line (named leak)', !!Game.state.switchboard && Game.state.switchboard.holderId === A && !/out of the relay/.test(since(n0b)), since(n0b));

  // 2. Overdue past the errand's own length: worry, once.
  ok('timing: overdue and give-up follow the errand\'s length', rA.overdue === rA.due + 4 && rA.giveUp === rA.due + 16, J([rA.due, rA.overdue, rA.giveUp]));
  let n1 = said.length;
  setPart(rA.overdue - 1); tick();
  ok('before overdue: nothing said', !/should be back/.test(since(n1)), since(n1));
  setPart(rA.overdue); tick(); tick();
  // The pantry trend beside the header: the unheard dead still a mouth, as the forecast counts them.
  v.burnHistory = [20000, 20000]; v.pantryHist = [300000, 280000, 260000];
  const tr = Game.pantryTrend(), un = Game.unheardDraw ? Game.unheardDraw() : 0, nb = Math.round(Game.pantryNetBurn() || 0);
  ok('trend: the net draw counts them as the forecast does (named leak)', un > 0 && tr.net === Math.round(nb + un) && tr.change === Math.round(-20000 - un), J([tr, nb, un]));
  const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
  ok('trend and forecast agree', Game.pantryDaysShown() === (tr.net > 0 ? Math.floor(pk / tr.net) : 999), J([Game.pantryDaysShown(), pk, tr.net]));
  v.burnHistory = []; v.pantryHist = [];
  ok('overdue: Haven worries, once', (since(n1).match(/should be back by now/g) || []).length === 1 && !hk(A), since(n1));

  // 3. Given up.
  n1 = said.length; const g1 = grief;
  setPart(rA.giveUp); tick();
  ok('given up: Haven gives them up', /stops setting a place/.test(since(n1)) && hk(A), since(n1));
  ok('given up: Haven grieves', grief === g1 + 1, J([g1, grief]));
  ok('given up: the bearer at Haven is told', bk(A) && /At the fire they tell you/.test(since(n1)), since(n1));
  ok('given up: the codex page closes now', /No more pages/.test(since(n1)), since(n1));
  ok('given up: the first grave comes, with the away words', crises().indexOf('first-grave') >= 0 && /out where they fell/.test(since(n1)), J(crises()));
  ok('given up: the headcount drops', headcount() === h0 - 1, J([h0, headcount()]));
  ok('given up: the departure line is said now', departures().includes(nameOf(A)), 'missing');
  ok('given up: on the roll', rollHas(A), 'not on roll');
  Game.gardenKeeperTurn();
  ok('given up: Haven gives the beds to someone else now', v.gardenKeeper !== A, J(v.gardenKeeper));
  n1 = said.length; Game.commsTick();
  ok('given up: the relay retire line is said now', !Game.state.switchboard && /out of the relay/.test(since(n1)), since(n1));
  ok('given up: mourned from the day Haven heard', (Game.deathMournDay ? Game.deathMournDay(cA) : -1) === Game.state.scholar.day, J([Game.deathMournDay && Game.deathMournDay(cA), Game.state.scholar.day]));

  // 4. A witness carries it home on foot.
  const B = roster[1], W = roster[2], errand = { x: hav.x - 1, y: hav.y + 1 };
  Game.npcSetNode(B, errand.x, errand.y); Game.npcSetNode(W, errand.x, errand.y);
  const g2 = grief;
  Game.registerDeath({ kind: 'villager', villagerId: B, name: nameOf(B), cause: 'a Black Bear', witnesses: [W] });
  try { Game.removeVillager(B, 'killed'); } catch (e) { console.log('remove ' + e.message); }
  tick();
  ok('timing: a death with no errand of its own waits the floors (overdue 2 parts, given up 16 parts: four days)', dn(B).overdue === dn(B).due + 2 && dn(B).giveUp === dn(B).due + 16, J([dn(B).due, dn(B).overdue, dn(B).giveUp]));
  ok('witness out: Haven has not heard', !hk(B) && grief === g2, J(dn(B)));
  n1 = said.length;
  Game.npcSetNode(W, hav.x, hav.y); tick();
  ok('witness home: Haven hears, in their words', hk(B) && since(n1).includes(nameOf(W) + ' comes home with word'), since(n1));
  ok('witness home: grief now', grief === g2 + 1, J([g2, grief]));

  // 5. A companion dies beside the bearer, away.
  const C = roster[3], out = { x: hav.x + 2, y: hav.y };
  bearerTo(out.x, out.y); v.party = [C];
  const h5 = headcount(), g5 = grief;
  Game.hurtVillager(C, 500, 'monster');
  ok('beside you: the bearer knows at once', bk(C), J(dn(C)));
  ok('beside you: the screen shows it at once', headcount() === h5 - 1, J([h5, headcount()]));
  ok('beside you: Haven has not heard', !hk(C) && grief === g5, J(dn(C)));
  v.party = [];
  n1 = said.length;
  bearerTo(hav.x, hav.y); tick();
  ok('beside you: home, the bearer tells it at the fire', hk(C) && /You tell them at the fire/.test(since(n1)) && grief === g5 + 1, since(n1));

  // 6. A death at Haven while the bearer is out.
  const D = roster[4];
  bearerTo(out.x, out.y);
  const h6 = headcount(), g6 = grief;
  Game.hurtVillager(D, 500, 'sickness');
  ok('at Haven, bearer out: Haven knows at once', hk(D) && grief === g6 + 1, J(dn(D)));
  ok('at Haven, bearer out: the bearer does not', !bk(D) && headcount() === h6, J([h6, headcount()]));
  n1 = said.length;
  bearerTo(hav.x, hav.y); tick();
  ok('at Haven, bearer home: told at the fire', bk(D) && /At the fire they tell you/.test(since(n1)), since(n1));

  // 7. A resident who comes on the body becomes a carrier.
  const E = roster[5], F = roster[6], spot = { x: hav.x + 1, y: hav.y + 2 };
  Game.npcSetNode(E, spot.x, spot.y);
  Game.registerDeath({ kind: 'villager', villagerId: E, name: nameOf(E), cause: 'a fall' });
  try { Game.removeVillager(E, 'killed'); } catch (e) { console.log('remove ' + e.message); }
  tick();
  ok('nobody near: unheard', !hk(E), J(dn(E)));
  Game.npcSetNode(F, spot.x, spot.y); tick();
  ok('a resident comes on the body: they carry it', (dn(E).carriers || []).includes(F) && !hk(E), J(dn(E).carriers));
  Game.npcSetNode(F, hav.x, hav.y); tick();
  ok('they come home: Haven hears', hk(E), J(dn(E)));

  // 8. Given up, then the bearer finds the body.
  const H = roster[7], lost = { x: hav.x - 2, y: hav.y - 2 };
  Game.npcSetNode(H, lost.x, lost.y);
  Game.registerDeath({ kind: 'villager', villagerId: H, name: nameOf(H), cause: 'a Black Bear' });
  try { Game.removeVillager(H, 'killed'); } catch (e) { console.log('remove ' + e.message); }
  const rH = dn(H);
  setPart(rH.giveUp); tick();
  ok('lost: given up', rH.givenUp && hk(H) && bk(H), J(rH));
  n1 = said.length;
  bearerTo(lost.x, lost.y); tick();
  ok('lost, then found: its own words', /gave .* up for lost; this is where/.test(since(n1)), since(n1));
  const cH = (Game.corpses() || []).find(c => c.villagerId === H);
  ok('lost, then found: the body is there to bury', !!cH && !cH.buried && cH.node.x === lost.x && cH.node.y === lost.y, J(cH && cH.node));
  bearerTo(hav.x, hav.y);

  // 9. No record (older saves): both know.
  ok('older saves: no record, both know', hk('someone_long_dead') && bk('someone_long_dead'), 'unknown');

  // 10. Wiring: advancePart runs the tick.
  let ticked = 0; const t0 = Game.deathNewsTick || (() => null); Game.deathNewsTick = function () { ticked++; return t0.apply(this, arguments); };
  try { Game.advancePart(); } catch (e) { console.log('advance ' + e.message); }
  Game.deathNewsTick = t0;
  ok('wiring: advancePart runs the death news tick', ticked >= 1, J(ticked));

  // 11. The end reads the truth, and says it: the last bearer dies while
  //     the bearer still thought someone was out.
  const Z = roster[8];
  Game.npcSetNode(Z, hav.x + 3, hav.y + 3);
  Game.registerDeath({ kind: 'villager', villagerId: Z, name: nameOf(Z), cause: 'a Black Bear' });
  try { Game.removeVillager(Z, 'killed'); } catch (e) { console.log('remove ' + e.message); }
  ok('the end: the bearer still thinks they are out', !bk(Z), J(dn(Z)));
  const keep = v.roster.slice();
  v.roster = [Game.villagerId];
  n1 = said.length;
  try { Game.playerDeath('a fall'); } catch (e) { console.log('death ' + e.message); }
  ok('the end: no one is left (the truth)', /No one is left to pick up the Codex/.test(since(n1)) && Game.over, since(n1).slice(0, 300));
  ok('the end: it says they were not out', since(n1).includes(nameOf(Z) + ' was not out.'), since(n1).slice(0, 400));
  v.roster = keep;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
