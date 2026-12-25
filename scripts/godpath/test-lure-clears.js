'use strict';
// The plotter's lure passes (party.js lureCheck, lead 2026-12-24): v.lure
// was never cleared, so a run saw one lure at most. Now it clears at the next
// dawn or when the one who asked is no longer with you. Each no makes them
// warier: they wait twice as long, and after the third no they stop asking
// (lead 2026-12-24, after one plotter asked 38 times in a run). The words
// name no place the player cannot go, and the line after it is plain.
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
  // Told no: each dawn you stayed at Haven, they wait twice as long (a
  // steady one: 3 days, then 6, then 12); after the third no they stop
  // asking and think it over. A starving week does not shorten the wait.
  s.day += 1;
  G.npcNeeds(a).hunger = 95;
  const forced = []; const bi0 = G.betrayalIntent; G.betrayalIntent = function (vid, force) { if (force) forced.push(vid); return bi0.apply(this, arguments); };
  const run = days(40);
  G.betrayalIntent = bi0; G.npcNeeds(a).hunger = 10;
  const asked = [...new Set(run.filter(d => d != null))];
  T.ok('told no, they wait twice as long each time: asked again after 6 days, then 12, even starving', JSON.stringify(asked) === JSON.stringify([day0 + 8, day0 + 20]), JSON.stringify(asked));
  T.ok('after the third no they stop asking and think it over (betrayalIntent re-read)', bs.lureNos === 3 && bs.lureDone === true && forced.includes(a), JSON.stringify({ nos: bs.lureNos, done: bs.lureDone, forced }));
  const again = said.filter(l => /asks again if you'll come out alone/.test(l));
  T.ok('asked again, the line lets you notice it, and names no plot', again.length === 2 && again.every(l => /^\(\S+ asks again if you'll come out alone\. Go with \S+, or stay at Haven\.\)$/.test(l)) && !said.some(l => /plot|trap|betray/i.test(l)), again.join(' | '));
  // Going out alone with them is not a no; out with the whole party around
  // you ("Just us" was the ask) still is. Real betrayalOpportunity: the
  // people on your tile are its witnesses.
  const outWith = (others) => { ps.betray = {}; delete ps.lure; const b2 = G.partyBetrayalState(a); b2.intent = true; b2.lureDays = 2; b2.lureDay = s.day - 1;
    G.lureCheck();
    const pos0 = v.positions; v.positions = { [a]: { mx: 1, my: 1 } }; for (const o of others) v.positions[o] = { mx: 2, my: 2 };
    const tile0 = G.playerTile; G.playerTile = () => ({ type: 'forest' }); G.lureCheck(); G.playerTile = tile0; v.positions = pos0;
    s.day += 1; G.lureCheck(); return b2; };
  { const b2 = outWith([]);
    T.ok('going out alone with them that day is not a no: no warier, no count', !ps.lure && !b2.lureNos && b2.lureWait === 3, JSON.stringify(b2)); }
  { const crowd = v.roster.filter(id => id !== G.villagerId && id !== a).slice(0, 2);
    const b3 = outWith(crowd);
    T.ok('out with two others around you is still a no: warier, counted', crowd.length === 2 && !ps.lure && b3.lureNos === 1 && b3.lureWait === 6, JSON.stringify({ crowd, b3 })); }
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
