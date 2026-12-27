// test-cistern-creek.js — the bearer may drink what Haven's residents drink
// when the cistern holds no clean water: its unboiled creek water, by their
// own choice, at a resident's body load for the same litres (w8 2026-12-24, the lead's
// call after w13's seed 75901: a bearer at Haven went dehydrated for weeks
// beside 140-220 L of creek water the residents were drinking).
//
// Proves, on the shared kit, through the real hallCup, villageMeal,
// fillWater, drinkCisternCreek, drinkWater, villageDrinks and the evening's
// own rows (havenGatherings / havenGatherDo):
//   1. clean water first: the hall cup pours clean as before, no offer
//   2. no clean, creek water in: the meal's cup pours none of it and says so,
//      with the real reason (no wood / the woodlot in the beast's reach)
//   3. the choice: drinkCisternCreek drinks it, a litre for each 50 short,
//      from the creek side, at the residents' body load for the same
//      litres (one reader, cisternCupDose; residents' 0.10 a day unchanged),
//      while a bottle filled there keeps a risky bottle's 0.3 a drink
//   4. filling: refused unless chosen, then a risky (boilable) bottle
//   5. "The cistern is dry" only when it is
//   6. residents still drink it as before (villageDrinks)
//   7. the stores' rows: offered only with creek water and no clean, marked
//      risky, said plainly, and pressing them drinks / bottles it
//   8. CONTROL: without the choice a thirsty bearer at Haven cannot drink
//      the creek water the residents drink
//
// Run: node scripts/godpath/test-cistern-creek.js
'use strict';
const K = require('./lib');
const T0 = K.reporter('test-cistern-creek');
const T = Object.assign({}, T0, { ok: (l, c, e) => T0.ok(l, c, e == null || typeof e === 'string' ? e : JSON.stringify(e)) });

(async () => {
  const G = await K.load({ seed: 64402, narration: true });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const said = K.captureSays(G);
  const h = G.favorHomePoint ? G.favorHomePoint() : null;
  if (h) { G.map.px = h.x; G.map.py = h.y; }
  G.playerAtHaven = () => true;
  G.pantryInReach = () => true;
  const water = (clean, dirty) => { v.water = { clean, dirty }; };
  const load = () => ((G.bodyLoad('scholar', 'water') || {}).load || 0);
  const resetLoad = () => { G.clearBodyLoad('scholar', 'water'); };
  const last = () => said[said.length - 1] || '';
  const rows = () => (G.havenGatherings() || []).filter(r => /^creek/.test(r.id));
  s.water = [];
  G.canCarry = () => true;

  T.section('1. clean water first: the hall cup pours clean, no offer');
  {
    water(10, 100); s.hydration = 0; said.length = 0;
    const cup = G.hallCup();
    T.ok('two litres of clean water', cup.litres === 2 && v.water.clean === 8 && v.water.dirty === 100, { cup, w: v.water });
    T.ok('thirst is met', s.hydration === 100, s.hydration);
    T.ok('no creek offer while clean water is there', G.cisternOffer().open === false && rows().length === 0);
  }

  T.section('2. no clean water: the meal pours none of the creek water, and says why');
  {
    water(0, 150); s.hydration = 0; s.kcal = 0;
    v.pantry = []; G.stockPantry(50000, 'test stores', { pieceKcal: 50 });
    G.havenFuelLogs = () => 0; G.havenWoodlotOpen = () => false;
    said.length = 0; G.villageMeal();
    T.ok('the meal pours nothing unasked', s.hydration === 0 && v.water.dirty === 150, { h: s.hydration, w: v.water });
    const line = said.find(l => /Village meal/.test(l)) || '';
    T.ok('the meal\'s line names unboiled creek water and the choice', /only unboiled creek water/.test(line) && /drink it from the stores/.test(line) && /can make you sick/.test(line), line);
    T.ok('and the real reason: no wood, the woodlot in reach of the beast', /no wood to boil it, and the woodlot is in the beast's reach/.test(line), line);
    T.ok('it never says the cistern is dry', !/dry/.test(line), line);
    G.havenWoodlotOpen = () => true;
    T.ok('with the woodlot open and no wood: "no wood to boil it"', G.cisternWhy() === 'no wood to boil it', G.cisternWhy());
    G.havenFuelLogs = () => 4;
    T.ok('with wood: not boiled yet', G.cisternWhy() === 'the hearth has not boiled it yet', G.cisternWhy());
    G.havenFuelLogs = () => 0;
    const o = G.cisternOffer();
    T.ok('the offer is open, with two litres to drink', o.open && o.canDrink && o.litres === 2, o);
  }

  T.section('3. the choice: drink the creek water, at a resident\'s body load for the same litres');
  {
    water(0, 150); s.hydration = 0; resetLoad(); said.length = 0;
    const l0 = load();
    const r = G.drinkCisternCreek();
    T.ok('two litres from the creek side', r && r.litres === 2 && r.creek && v.water.dirty === 148, { r, w: v.water });
    T.ok('thirst is met', s.hydration === 100, s.hydration);
    T.ok('the line says unboiled creek water', said.some(l => /unboiled creek water from the cistern/.test(l)), said.slice(-3));
    const creekDose = load() - l0;
    // A resident's day on the creek side, through the residents' own tick.
    const rid = (v.roster || []).find(id => id !== G.villagerId);
    v.sick = {}; v.health = v.health || {}; v.health[rid] = 100; delete v.triageHygiene;
    if (v.warded) delete v.warded[rid];
    G.clearBodyLoad(rid, 'water');
    const r0 = G.bodyLoad(rid, 'water').load;
    water(0, 150); v.drankDirty = true;
    G.villageSicknessTick();
    const resDose = G.bodyLoad(rid, 'water').load - r0;
    T.ok('the residents\' number is unchanged: 0.10 for a day on the creek side', Math.abs(resDose - 0.10) < 1e-9, { resDose });
    T.ok('the bearer\'s two litres load the same as a resident\'s day (the same cup)', Math.abs(creekDose - resDose) < 1e-9, { creekDose, resDose });
    // A third litre the same day begins a second cup.
    s.hydration = 40; const l1 = load();
    G.drinkCisternCreek();
    T.ok('a third litre the same day is a second cup (one more dose)', Math.abs((load() - l1) - 0.10) < 1e-9, { d: load() - l1, cup: s.creekCup });
    // A bottle is a bottle: two risky bottles load 0.3 each, as before.
    resetLoad(); s.hydration = 0; G.bodyLoad('scholar', 'water').load = 0; const b0 = load();
    s.water = [{ liters: 1, quality: 'risky', source: 'test' }, { liters: 1, quality: 'risky', source: 'test' }];
    G.drinkWater(); G.drinkWater();
    T.ok('two risky bottles still load 0.3 each (the bottle\'s number, unchanged)', Math.abs((load() - b0) - 0.6) < 1e-9, { bottles: load() - b0 });
    s.water = []; resetLoad();
    s.hydration = 98; said.length = 0; const dNow = v.water.dirty;
    T.ok('not thirsty: nothing drunk', G.drinkCisternCreek() === null && v.water.dirty === dNow, v.water);
    // a full load sickens through the bearer's gut-rot path
    s.hydration = 0; resetLoad(); s.creekCup = null; G.bodyLoad('scholar', 'water').load = 0.95;
    const hp0 = s.health; said.length = 0;
    const r2 = G.drinkCisternCreek();
    T.ok('a full load sickens through the same path (gut rot, -5)', r2.sick === true && G.hasStatus('scholar', 'gutrot') && s.health <= hp0 - 5 && said.some(l => /creek water from the cistern\. Stomach cramps/.test(l)), { r2, hp0, hp: s.health, said: said.slice(-3) });
  }

  T.section('4. filling a bottle: only by choosing it, and it stays unboiled');
  {
    water(0, 20); s.water = []; said.length = 0;
    T.ok('unchosen: refused, nothing taken', G.fillWater() === null && s.water.length === 0 && v.water.dirty === 20, { w: v.water, n: s.water.length });
    T.ok('and the line names the creek water, not a dry cistern', /only unboiled creek water/.test(last()) && !/dry/.test(last()), last());
    G.fillWater({ unboiled: true });
    const b = s.water[0] || {};
    T.ok('chosen: one risky bottle, from the creek side', s.water.length === 1 && b.quality === 'risky' && /unboiled/.test(b.source) && v.water.dirty === 19, { b, w: v.water });
    T.ok('a risky bottle is what boiling cleans (boilWater counts risky)', b.quality === 'risky' && !b.chemical);
    water(5, 20); s.water = [];
    G.fillWater({ unboiled: true });
    T.ok('clean water first, even when unboiled is allowed', (s.water[0] || {}).quality === 'clean' && v.water.clean === 4 && v.water.dirty === 20, { b: s.water[0], w: v.water });
    s.water = [];
  }

  T.section('5. "The cistern is dry" only when it is');
  {
    water(0, 0); s.hydration = 0; said.length = 0;
    G.fillWater();
    T.ok('fill: dry', /The cistern is dry/.test(last()), last());
    const cup = G.hallCup();
    T.ok('cup: dry', cup.litres === 0 && /The cistern is dry/.test(cup.line), cup);
    T.ok('no offer from an empty cistern', !G.cisternOffer().open && rows().length === 0);
  }

  T.section('6. residents drink as before');
  {
    water(0, 100); v.drankDirty = false;
    G.villageDrinks();
    T.ok('the residents drank creek water (villageDrinks unchanged)', v.water.dirty < 100 && v.drankDirty === true, v.water);
  }

  T.section('7. the stores\' rows: offered, plain, risky, and pressed for real');
  {
    water(0, 150); s.hydration = 0; s.water = [];
    const rs = rows();
    const drink = rs.find(r => r.id === 'creekdrink'), fill = rs.find(r => r.id === 'creekfill');
    T.ok('both rows, in the stores, marked risky', !!(drink && fill) && drink.group === 'stores' && fill.group === 'stores' && drink.risky && fill.risky, rs);
    T.ok('each says unboiled and that it can make you sick', /unboiled/i.test(drink.label) && /make you sick/.test(drink.sub) && /unboiled/.test(fill.label) && /make you sick/.test(fill.sub), rs);
    const r = G.havenGatherDo('creekdrink');
    T.ok('pressing Drink drinks it', r.ok && s.hydration === 100 && v.water.dirty === 148, { r, h: s.hydration, w: v.water });
    T.ok('not thirsty: the drink row goes, the fill row stays', !rows().some(x => x.id === 'creekdrink') && rows().some(x => x.id === 'creekfill'), rows());
    const f = G.havenGatherDo('creekfill');
    T.ok('pressing Fill bottles it unboiled', f.ok && (s.water[0] || {}).quality === 'risky' && v.water.dirty === 147, { f, b: s.water[0], w: v.water });
    G.canCarry = () => false;
    const full = rows().find(x => x.id === 'creekfill');
    T.ok('a full pack: the fill row says why instead', full && full.ok === false && /pack is full/.test(full.why), full);
    G.canCarry = () => true;
    s.water = [];
  }

  T.section('8. CONTROL: without the choice the bearer cannot drink what residents drink');
  {
    water(0, 150); s.hydration = 0; s.water = [];
    G.hallCup(); G.fillWater();
    T.ok('CONTROL: the cup and an unchosen fill leave the bearer dry beside 150 L', s.hydration === 0 && s.water.length === 0 && v.water.dirty === 150, { h: s.hydration, w: v.water });
    G.drinkCisternCreek();
    T.ok('the choice is what lets them drink', s.hydration === 100, s.hydration);
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
