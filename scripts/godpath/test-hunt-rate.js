'use strict';
// How much a day's hunting brings (foodStore.js huntRate, takeGameNear; the lead
// 2026-12-25): one rule for a hunt they chose and one they were asked for. A day adds
// part of an animal by how hard it is, the hunter's trade, weapon and tracking; what is
// short of a whole one is kept for that animal (huntTrail) and counts next time. Nothing is
// rolled. Until then a chosen hunt took half an animal a part, a hare or a warthog alike.
// Usage: node scripts/godpath/test-hunt-rate.js [seed]
const K = require('./lib');
(async () => {
  const T = K.reporter('hunt-rate'), G = await K.load({ seed: Number(process.argv[2]) || 7 });
  K.newRun(G); G.state.scholar.day = 5;
  const ok = (c, label, x) => T.ok(label, c, x === undefined ? '' : JSON.stringify(x));
  const v = G.state.village, vid = v.roster.find(x => x !== G.villagerId), p = G.vpOf(vid);
  const hx = v.px == null ? 4 : v.px, hy = v.py == null ? 4 : v.py, X = hx > 4 ? hx - 2 : hx + 2, Y = Math.max(1, Math.min(7, hy));
  const H = G.data.characterGen.workFood.hunt, animal = id => G.data.animals.find(a => a.id === id);
  const hare = 'cape_hare', hog = 'warthog', gazelle = 'dorcas_gazelle';
  ok(animal(hare).difficulty === 'easy' && animal(hog).difficulty === 'medium' && animal(gazelle).difficulty === 'hard', 'a hare is easy, a warthog medium, a gazelle hard');
  let tier = 1, weapon = 0;
  G.occHuntTier = () => tier; const E = globalThis.Scattering.equipment; E.weaponBonusOf = () => weapon;
  G.knowTarget = (t, d) => d; G.npcHasAbility = () => false; G.workerBody = () => 1; G.seasonFoodFactor = () => 1; G.curveValue = (k, d) => d; G.huntSnareMult = () => 1;
  G.carryRoomKcal = () => 1e6; G.magicWork = () => ({ mult: 1, gift: 0 });
  const ground = (id, n) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = G.tileAt(X + a, Y + b); if (t && t.type !== 'haven') { t.type = 'forest'; t.wildlife = a || b || !id ? {} : { [id]: n || 99 }; } } };
  const said = []; G.say = t => said.push(String(t));
  // Days of three parts on the same ground, as trips of their own.
  const days = (id, n, roll, parts) => { v.huntStalk = {}; const out = []; for (let i = 0; i < n; i++) { ground(id); out.push(G.takeGameNear(vid, X, Y, 'hunt', parts || 3, roll == null ? 0.5 : roll, 1).takes); } return out; };
  const sum = a => a.reduce((x, y) => x + y, 0);

  // 1. By how hard the animal is.
  weapon = 1; const w = 0.01;
  const nHare = sum(days(hare, 20)), nHog = sum(days(hog, 20));
  ok(nHare === Math.floor(20 * (H.perDay.easy + w) + 1e-9) && nHog === Math.floor(20 * (H.perDay.medium + w) + 1e-9), 'twenty days bring the animals their difficulty says, no more', { nHare, nHog });
  ok(nHare > nHog, 'a hare comes home oftener than a warthog', { nHare, nHog });
  tier = 1.4; const nGaz = sum(days(gazelle, 20)), nTrade = sum(days(hog, 20));
  ok(nGaz < nTrade && nTrade === Math.floor(20 * (H.perDay.medium + H.trade + w) + 1e-9), 'a hunting trade brings more, and a gazelle is harder still', { nGaz, nTrade });
  tier = 1; weapon = 30; ok(sum(days(hog, 20)) > nHog, 'so does a better weapon');
  weapon = 1; G.knowTarget = (t, d) => (t === 'hunt.find_chance' ? 1.5 : d); ok(sum(days(hog, 20)) > nHog, 'and knowing how to track'); G.knowTarget = (t, d) => d;
  tier = 1.4; weapon = 100; ok(sum(days(hare, 20)) <= Math.ceil(20 * H.most), 'nobody is sure of one every day', sum(days(hare, 20))); tier = 1; weapon = 1;

  // 2. Empty days, and what they were worth.
  const hogs = days(hog, 5);
  ok(hogs[0] === 0 && hogs.filter(n => !n).length >= 2 && sum(hogs) === 2, 'somebody after warthog comes home empty more than every other day', hogs);
  v.huntStalk = {}; ground(hog); G.takeGameNear(vid, X, Y, 'hunt', 3, 0.5, 1);
  ok(Math.abs(G.huntTrail(vid, hog) - (H.perDay.medium + w)) < 1e-9, 'an empty day is kept: they are that much closer', v.huntStalk[vid]);
  ok(JSON.stringify(days(hog, 5, 0.01)) === JSON.stringify(days(hog, 5, 0.99)), 'nothing is rolled: the draw a trip carries changes nothing');
  const rnd = Math.random; let draws = 0; Math.random = () => { draws++; return rnd(); }; days(hog, 5); Math.random = rnd; ok(draws === 0, 'and no die is touched', draws);
  ok(sum(days(hog, 15, 0.5, 1)) === sum(days(hog, 5, 0.5, 3)), 'three short days are worth one whole one');
  v.huntStalk = {}; ground(); G.takeGameNear(vid, X, Y, 'hunt', 3, 0.5, 1);
  ok(!v.huntStalk[vid], 'control: ground with no game brings nobody closer to anything', v.huntStalk);

  // The trail is their own, that animal's, and fades.
  const at = d => { G.state.scholar.day = d; return G.huntTrail(vid, hog); }, other = v.roster.find(x => x !== vid && x !== G.villagerId);
  v.huntStalk = {}; ground(hog); G.takeGameNear(vid, X, Y, 'hunt', 3, 0.5, 1); const n0 = at(5), n1 = at(6), n4 = at(9), n9 = at(5 + 1 + H.trailDays);
  ok(n0 > 0 && n1 === n0 && n4 > 0 && n4 < n0 && n9 === 0, 'left alone it fades, and after some days there is nothing of it', { n0, n1, n4, n9 }); G.state.scholar.day = 5;
  ok(G.huntTrail(other, hog) === 0 && G.huntTrail(vid, hare) === 0, 'it is theirs alone, and a warthog\'s trail is no hare\'s');
  v.huntStalk = { [vid]: { [hare]: { n: 0.99, day: 5 } } }; ground(hog); const hogDay = G.takeGameNear(vid, X, Y, 'hunt', 3, 0.5, 1);
  ok(hogDay.takes === 0 && G.huntTrail(vid, hare) === 0.99, 'work on hares brings nobody a warthog', hogDay.takes);
  const both = (n, m) => { ground(hog, n); G.tileAt(X, Y).wildlife[hare] = m; };
  v.huntStalk = { [vid]: { [hog]: { n: 0.7, day: 5 } } }; both(3, 40); const kept = G.takeGameNear(vid, X, Y, 'hunt', 3, 0.5, 1);
  ok(kept.takes === 1 && kept.ids[0] === hog, 'they finish the hunt they are closest to, with commoner game about', kept.ids);
  v.huntStalk = {}; both(3, 40); G.takeGameNear(vid, X, Y, 'hunt', 3, 0.5, 1); ok(G.huntTrail(vid, hare) > 0 && !G.huntTrail(vid, hog), 'control: with no trail they go after the commonest');
  G.npcHasAbility = (id, a) => a === 'tracker'; const nTrack = sum(days(hog, 20)); G.npcHasAbility = () => false;
  ok(nTrack === Math.floor(20 * (H.perDay.medium + H.tracker + w) + 1e-9), 'the tracker\'s gift is worth what it was on the asked hunt', nTrack);

  // 3. One rule for a chosen hunt and an asked one.
  const chosen = days(hog, 5), asked = [];
  v.huntStalk = {}; G.villagerGearUp = () => {}; G.vbrainSpatialTarget = () => ({ tx: X, ty: Y, dist: 2, why: '' }); v.health = v.health || {};
  for (let d = 0; d < 5; d++) { ground(hog); G.state.scholar.day = 10 + d; v.away = {}; v.workedToday = {}; v.health[vid] = 100; for (G.dayPart = 0; G.dayPart < 3; G.dayPart++) G.resolveOneAssignment(vid, { task: 'hunt' }); asked.push(((v.dutyTrip[vid] || {}).got || {}).ids.length); }
  ok(JSON.stringify(chosen) === JSON.stringify(asked), 'asked or not, the same five days bring the same animals', { chosen, asked });

  // 4. What is said of an empty day, by how close they are, and what they make of hunting after it.
  const back = near => {
    ground(hog); said.length = 0; v.away = {}; v.pantry = []; v.foodReturns = {}; v.huntStalk = { [vid]: { [hog]: { n: near, day: G.state.scholar.day - 1 } } }; G.map.px = hx; G.map.py = hy; G.dayPart = 1;
    for (const id of v.roster) if (id !== vid && id !== G.villagerId) v.away[id] = { purpose: 'explore', nx: 0, ny: 0, sinceDay: G.state.scholar.day, sincePart: G.dayPart, duration: 90 };
    v.away[vid] = { purpose: 'forage', role: 'hunt', nx: X, ny: Y, sinceDay: G.state.scholar.day - 1, sincePart: G.dayPart, duration: 3 };
    G.npcNodeTravel(); return { line: said.find(s => /Warthog/.test(s)) || '', worth: ((v.foodReturns || {})[vid] || {}).hunt };
  };
  const far = back(0), close = back(0.3);
  ok(/stalks a Warthog/.test(far.line) && /another day/.test(far.line), 'home from an empty hunt of their own, they say what they learned', far.line);
  ok(/on to dusk/.test(close.line) && /same water/.test(close.line), 'and nearer the kill they say so', close.line);
  ok(!/found no game/.test(far.line + close.line), 'nobody says there was no game when there was');
  ok(far.worth > 1000, 'a day that brought a warthog closer is not remembered as a day for nothing', far.worth);
  const kill = back(0.9); ok(/returns from hunting \(Warthog\)/.test(kill.line) && Math.abs(kill.worth - far.worth) < 2, 'control: the day of the kill says so, and is remembered for its own work, not all the days before', kill);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
