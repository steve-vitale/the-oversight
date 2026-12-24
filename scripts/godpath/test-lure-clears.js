'use strict';
// The plotter's lure passes (party.js lureCheck, lead 2026-12-24): v.lure
// was never cleared, so a run saw one lure at most. Now it clears at the next
// dawn or when the one who asked is no longer with you, and the same person
// asks again only after waiting at least as long as the first time. The
// words name no place the player cannot go, and the line after it is plain.
// Real lureCheck; its inputs (Haven's tile, the party, temperament) set.
const K = require('./lib'), T = K.reporter('lure clears');
(async () => {
  const G = await K.load({ seed: 9101 });
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const [a, b] = v.roster.filter(id => id !== G.villagerId);
  let party = [a];
  G.travelingWith = () => party.slice();
  G.playerTile = () => ({ type: 'haven' });
  G.npcTemper = () => 'steady';
  G.npcDark = () => null;
  G.pantryDaysEstimate = () => 30;
  G.npcNeeds(a).hunger = 10;
  const said = []; const say0 = G.say; G.say = function (m) { said.push(String(m)); return say0.apply(this, arguments); };
  const ps = G.partyState();
  ps.betray = {}; delete ps.lure;
  const bs = G.partyBetrayalState(a); bs.intent = true;
  const day0 = s.day;
  const days = (n) => { const out = []; for (let i = 0; i < n; i++) { G.lureCheck(); out.push(ps.lure ? ps.lure.day : null); s.day += 1; } return out; };

  // First lure on the third day at Haven (a steady one's patience).
  days(2);
  G.lureCheck();
  T.ok('the first lure, on the third day at Haven', !!ps.lure && ps.lure.vid === a && ps.lure.day === day0 + 2);
  const line = said.filter(l => /^\u{1FAA4}/u.test(l)).pop() || '';
  T.ok('the invitation names no place the player cannot go', /found something in the woods\. Come see\? Just us\./.test(line) && !/North/.test(line), line);
  T.ok('the line after it is plain: go out with them, or stay', said.some(l => /^\(Go out with \S+, or stay at Haven\.\)$/.test(l)) && !said.some(l => /isolated|shape of it/.test(l)), said.slice(-2).join(' | '));
  G.lureCheck();
  T.ok('the same day: still that one lure', ps.lure && ps.lure.day === day0 + 2);
  // The next dawn clears it; they wait at least as long again before asking.
  s.day += 1;
  const after = days(3);
  T.ok('the next dawn clears it, and no new lure for two more days', after[0] === null && after[1] === null, JSON.stringify(after));
  T.ok('they ask again only once they have waited as long as the first time', after[2] === day0 + 5, JSON.stringify(after));
  // A hungrier day does not shorten the wait below the first.
  s.day += 1; G.npcNeeds(a).hunger = 95;
  const hungry = days(2);
  T.ok('a starving day later does not make it a two-day timer', hungry[0] === null && hungry[1] === null, JSON.stringify(hungry));
  G.npcNeeds(a).hunger = 10;
  // Leaving the party clears it the same day.
  ps.betray = {}; delete ps.lure; const bs2 = G.partyBetrayalState(a); bs2.intent = true; bs2.lureDays = 2; bs2.lureDay = s.day - 1;
  G.lureCheck();
  T.ok('a fresh lure', !!ps.lure && ps.lure.day === s.day);
  party = [b];
  G.lureCheck();
  T.ok('the one who asked left the party: the lure is gone the same day', !ps.lure);
  T.ok('control: with them still here the same day, it stays', (() => { party = [a]; ps.lure = { vid: a, day: s.day }; G.lureCheck(); return !!ps.lure && ps.lure.day === s.day; })());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
