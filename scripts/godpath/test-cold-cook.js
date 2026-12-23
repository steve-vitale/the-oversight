'use strict';
// COOKING FROM THE PACK AT A COLD HEARTH (w11 2026-12-22, w6's finding).
// Form A (Steve 2026-12-21: "Warm work needs it but don't let this get
// tedious."): Haven's hearth is a fire only while it has fuel; nearFire
// skips Haven's own fire cells while it is cold (havenWork.js
// havenHearthLit, game.js havenHearthCellCold). game.js cookFood's legacy
// path (a raw item that is neither cleaned meat nor a disease-risk plant)
// scanned the grid for any 'fire' cell itself, so a bearer at a cold hearth
// still cooked from the pack. It reads nearFire now, one rule, and says why
// in the cold hearth's own words. Proven on the live runtime:
//  1. at a cold hearth the raw item is not cooked, nothing is spent, and the
//     refusal says the hearth is cold;
//  2. control: the same item at a lit hearth cooks;
//  3. control: away from any fire the old refusal stands.
const K = require('./lib'), T = K.reporter('cold-cook');

(async () => {
  const G = await K.load({ seed: 20261222 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  G.map.px = hx; G.map.py = hy;
  const mats = G.stashState().materials;
  const raw = () => ({ id: 't_rawroot', name: 'Raw root', rawKcal: 300, kcalEach: 0, units: 1, spoilDay: s.day + 9 });
  const tryCook = () => {
    s.inventory = [raw()];
    s.water = Array.from({ length: 6 }, () => ({ quality: 'clean', source: 'test' }));
    heard.length = 0;
    const t0 = s.dayTicks || 0;
    const r = G.cookFood(0);
    const it = s.inventory[0];
    return { r, cooked: !!(it && !it.rawKcal), it, ticks: (s.dayTicks || 0) - t0, water: s.water.length, heard: heard.slice() };
  };
  T.ok('Haven has a fire cell for the hearth', (() => { const d = G.genDetail(hx, hy); return d.some(row => row && row.includes('fire')); })());

  T.section('1. a cold hearth');
  v.hearth = { cold: true, owed: 0 }; v.wood = 0; mats.wood = 0; mats.branch = 0;
  T.ok('the hearth is cold and nearFire says so', G.havenHearthCold() && !G.nearFire());
  const cold = tryCook();
  T.ok('nothing is cooked, no time or water spent', cold.r === null && !cold.cooked && cold.ticks === 0 && cold.water === 6, JSON.stringify(cold));
  T.ok('the refusal says the hearth is cold, in its own words', cold.heard.some(t => /The hearth is cold: nothing cooks at Haven until there is wood\./.test(t)) && !cold.heard.some(t => /^Need a fire to cook/.test(t)), JSON.stringify(cold.heard));

  T.section('2. control: a lit hearth');
  v.hearth = { cold: false, owed: 0 }; v.wood = 10;
  const lit = tryCook();
  T.ok('the same raw item cooks at a lit hearth', lit.cooked && lit.ticks > 0, JSON.stringify(lit));

  T.section('3. control: no fire at all');
  // A tile with no fire cell, away from Haven.
  let away = null;
  for (let y = 0; y < G.map.tiles.length && !away; y++) for (let x = 0; x < (G.map.tiles[y] || []).length; x++) {
    if (Math.abs(x - hx) + Math.abs(y - hy) < 3) continue;
    const d = G.genDetail(x, y);
    if (d && !d.some(row => row && row.includes('fire'))) { away = [x, y]; break; }
  }
  G.map.px = away[0]; G.map.py = away[1];
  const none = tryCook();
  T.ok('away from any fire: not cooked, the old refusal', none.r === null && !none.cooked && none.heard.some(t => /^Need a fire to cook\./.test(t)), JSON.stringify(none.heard));
  G.map.px = hx; G.map.py = hy;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
