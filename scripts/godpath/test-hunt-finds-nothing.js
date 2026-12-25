'use strict';
// A hunter who finds no game, or none they are fit to take, picks what grows on
// that ground with what is left of the day, and says so at home (foodStore.js
// foodTripCatch, game.js npcNodeTravel; w15 2026-12-25). Until then they came home with
// empty hands. What they remember of the ground is test-hunt-ground.js.
// Usage: node scripts/godpath/test-hunt-finds-nothing.js [seed]
const K = require('./lib');
(async () => {
  const T = K.reporter('hunt-finds-nothing'), G = await K.load({ seed: Number(process.argv[2]) || 7 });
  K.newRun(G); G.state.scholar.day = 5;
  const ok = (c, label, x) => T.ok(label, c, x === undefined ? '' : JSON.stringify(x));
  const v = G.state.village, vid = v.roster.find(x => x !== G.villagerId), p = G.vpOf(vid);
  const hx = v.px == null ? 4 : v.px, hy = v.py == null ? 4 : v.py;
  const X = hx > 4 ? hx - 2 : hx + 2, Y = Math.max(1, Math.min(7, hy));
  const said = []; G.say = t => said.push(String(t));
  const fishId = G.regionFish()[0], rabbit = 'cottontail_rabbit', name = id => G.data.animals.find(a => a.id === id).name;
  G.occHuntTier = () => 1; p.equipped = {}; v.health = v.health || {}; v.health[vid] = 100;
  for (const id of ['lion', 'african_buffalo', rabbit, fishId]) ok(!!G.data.animals.find(a => a.id === id), id + ' is in the data');
  // Fresh ground every time: the same tile, full, with only this on it.
  const ground = (wl, near) => {
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const t = G.tileAt(X + a, Y + b); if (!t || t.type === 'haven') continue;
      t.type = 'forest'; t.wildlife = Object.assign({}, a || b ? (near || {}) : wl); t.maxStock = 100; t.stock = 100;
    }
    v.vbrain = null; v.foodReturns = {};
  };
  const catchOf = (role, parts, roll) => G.foodTripCatch(vid, { purpose: 'forage', role, nx: X, ny: Y }, parts, roll == null ? 0.5 : roll);
  const mem = () => ((((v.vbrain || {}).places || {})[vid]) || {})[X + ',' + Y] || {};

  // 1. What they bring home. A gift their magic adds every few days is held off.
  G.magicWork = () => ({ mult: 1, gift: 0 });
  ground({}); const gather = catchOf('gather', 4).kcal;
  ground({}); const none = catchOf('hunt', 4);
  ok(none.kcal > 0 && none.role === 'gather' && none.kind === 'greens', 'no game: they bring home what grew there', none);
  const lost = G.data.characterGen.workFood.walkOnParts;
  ok(lost > 0 && Math.abs(none.kcal - gather * (4 - lost) / 4) <= 1, 'what they gather is a gatherer\'s haul for the time that was left, no more', { none: none.kcal, gather, lost });
  ok(none.none && none.none.role === 'hunt' && none.none.unfit.length === 0, 'and the trip still says it was a hunt that found nothing');
  ground({ lion: 2, african_buffalo: 1 }); const lions = catchOf('hunt', 4);
  ok(lions.kcal === none.kcal && lions.none.unfit.length === 2, 'only a lion and a buffalo: the same, and it names them', lions.none);
  ok(G.tileAt(X, Y).wildlife.lion === 2, 'nobody touched the lions');
  ground({ [rabbit]: 3 }); const got = catchOf('hunt', 6, 0.99);
  ok(got.kcal > 0 && got.role === 'hunt' && got.kind === 'meat' && !got.none, 'control: with game they can take it is a hunt', got);
  ground({ [rabbit]: 3 }); v.huntStalk = {}; const away = catchOf('hunt', 0.01, 0);
  ok(away.kcal === 0 && away.role === 'hunt' && !away.none, 'game that was there and got away is still an empty hunt, not a gathering', away);

  // 2. A lion is a beast on that ground to them, not game.
  ground({ lion: 2 }); G.vbrainNotePlace(vid, X, Y); let m = mem();
  ok(m.game === false && String(m.beasts) === 'lion', 'a lion seen: no game, and a beast there', m);
  catchOf('hunt', 4); m = mem();
  ok(m.game === false && String(m.beasts) === 'lion', 'and still so after a day there and the picking', m);

  // 3. Home: the real return, with you there.
  const told = [], tell = G.placeLoreVillagerHunt; G.placeLoreVillagerHunt = function (...a) { told.push(a); return tell.apply(this, a); };
  const back = (role, wl) => {
    ground(wl); said.length = 0; v.away = {}; v.pantry = []; G.map.px = hx; G.map.py = hy;
    for (const id of v.roster) if (id !== vid && id !== G.villagerId) v.away[id] = { purpose: 'explore', nx: 0, ny: 0, sinceDay: G.state.scholar.day, sincePart: G.dayPart, duration: 90 };
    v.away[vid] = { purpose: 'forage', role, nx: X, ny: Y, sinceDay: G.state.scholar.day - 1, sincePart: G.dayPart, duration: 4 };
    G.npcNodeTravel();
    return { line: said.find(s => /pantry|with nothing/.test(s)) || '', returns: (v.foodReturns || {})[vid] || {}, kcal: v.pantry.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0) };
  };
  let h = back('hunt', {});
  ok(/went out to hunt and found no game, so they picked what grew there/.test(h.line) && h.kcal > 0, 'at home: no game, and what they picked', h);
  ok(h.returns.hunt === 0 && h.returns.gather > 0, 'the hunt counts as a hunt that paid nothing, the picking as gathering', h.returns);
  ok(told.length === 1 && told[0][2] === 0 && told[0][1].x === X && told[0][1].y === Y, 'the fire hears that ground was hunted and gave nothing', told);
  h = back('hunt', { lion: 2 });
  ok(h.line.includes('found nothing they could take, only ' + name('lion')), 'at home: only a lion there', h.line);
  h = back('gather', {});
  ok(!/hunt/.test(h.line) && h.returns.hunt === undefined, 'control: a forager\'s return says nothing of hunting', h);
  told.length = 0; h = back('hunt', { [rabbit]: 3 });
  // (since w5 2026-12-25 a hunt that paid is told at the fire as a hunt too, with what it paid)
  ok(!/found/.test(h.line) && told.length === 1 && told[0][2] > 0, 'control: nor does a hunt with game there speak of finding none', { h, told });

  // 4. A fisher at empty water: as before they gather by the bank, a whole day of it, and now they remember the water paid nothing.
  told.length = 0; const wet = wl => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = G.tileAt(X + a, Y + b); if (t && t.type !== 'haven' && !(a || b)) t.type = 'creek'; } G.tileAt(X, Y).wildlife = wl; };
  const g0 = ground; ground({}); wet({}); const dry = catchOf('fish', 4), g = (g0({}), wet({}), catchOf('gather', 4));
  ok(dry.kcal === g.kcal && dry.kind === 'greens' && dry.none && dry.none.role === 'fish', 'empty water: a gatherer\'s haul for the whole day, and the trip says it was fishing', dry);
  const real = G.foodTripCatch; G.foodTripCatch = function (...a) { wet({}); return real.apply(this, a); };
  h = back('fish', {}); G.foodTripCatch = real;
  ok(/went out to fish and found the water empty, so they picked what grew there/.test(h.line) && h.returns.fish === 0 && h.returns.gather > 0 && told.length === 0, 'at home: the water was empty, and fishing is remembered as paying nothing', h);
  ground({}); wet({ [fishId]: 9 }); const wetCatch = catchOf('fish', 4, 0.99);
  ok(wetCatch.kcal > 0 && wetCatch.kind === 'fish' && !wetCatch.none, 'control: with fish there they bring fish', wetCatch);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
