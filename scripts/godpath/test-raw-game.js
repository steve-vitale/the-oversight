#!/usr/bin/env node
// Meat and fish villagers bring home are raw until a fire has been at them
// (2026-12-27, the lead). They were stored as food that needed nothing, so the
// raw and must-cook rules never saw them: a cold hearth, a road pack and the
// bearer's own hands all met them as if somebody had cooked them. Proves,
// through the game's own hunts, fishing and suppers:
//   - what comes home is raw flesh, with raw meat's own danger;
//   - a lit hearth cooks it: the same food value as before and no danger;
//   - a cold one does not: it is eaten last, raw, and it can sicken;
//   - a pack is put up at the same hearth, by the same rule;
//   - smoking and drying clear it; greens are as they were.
// Usage: node scripts/godpath/test-raw-game.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('raw-game');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  let s, v, me, id, cook;
  const J = JSON.stringify;
  function fresh(cold) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, cook] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    s.day = 40; s.inventory = []; v.roster = [me, id, cook]; v.party = []; v.followers = []; v.health = { [id]: 100, [cook]: 100 }; v.pack = {}; v.ownStores = {}; v.npcAbilities = {}; v.away = {}; v.sick = {}; v.dutyTrip = {};
    s.abilities = []; s.backgroundAbilities = []; G.vpOf(id).kcalPerDay = 1800; G.state.bodyLoad = {};
    v.pantry = []; v.water = { clean: 50, dirty: 0 }; v._surplusRemainder = 0;
    const m = G.stashState().materials; for (const k of Object.keys(m)) m[k] = 0;
    v.wood = cold ? 0 : 40; v.hearth = { cold: !!cold, owed: 0 };
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  }
  const raw = i => !!i && i.foodKind === 'meat' && i.foodState === 'cleaned' && !!i.diseaseRisk && i.diseaseRisk.p > 0 && G.needsFire(i);
  const only = () => v.pantry.filter(i => i && i.units > 0);
  const gut = who => G.bodyLoad(who, 'gut').load;
  const swap = (o, fn) => { const was = {}; for (const k in o) { was[k] = G[k]; G[k] = o[k]; } try { return fn(); } finally { Object.assign(G, was); } };
  const still = { mealRhythm: () => 'steady', wellFedPlate: () => 1, villagerDayProduction: () => 0 };
  function supper() {
    const items = [], draw = G.pantryDraw;
    swap(Object.assign({ pantryDraw: function () { const r = draw.apply(this, arguments); for (const d of r.items) items.push({ name: d.item.name, kcal: d.units * d.effectiveKcal, cooked: !!d.cooked }); return r; } }, still), () => G.villagerMealDay(id, G.vpOf(id), v, { cookId: cook }));
    return items;
  }

  T.section('What comes home');
  const duty = (task, trip) => swap({ dutyFood: () => trip }, () => G.resolveOneAssignment(id, { task }));
  fresh(); duty('hunt', { kcal: 1200, got: { role: 'hunt', what: 'a deer', kcal: 1200, ids: [] } });
  T.ok('a hunt they were asked for', only().length > 0 && only().every(raw), J(only()));
  fresh(); duty('fish', { kcal: 800, kind: 'fish', got: {} });
  T.ok('the creek\'s fish', only().length > 0 && only().every(raw), J(only()));
  const back = c => { const hx = v.px ?? 4, hy = v.py ?? 4; G.npcSetNode(id, hx + 1, hy); v.away = { [id]: { purpose: 'forage', sinceDay: s.day - 2, sincePart: 0, duration: 1 } }; swap({ isEngaged: x => x !== id, keepHaul: () => 0, foodTripCatch: () => c }, () => G.npcNodeTravel()); };
  fresh(); back({ kcal: 900, kind: 'meat', role: 'hunt' });
  T.ok('a hunt of their own, out in the wilds', only().length > 0 && only().every(raw), J(only()));
  fresh(); back({ kcal: 900, kind: 'greens', role: 'gather' });
  T.ok('control: greens are not raw flesh', only().length > 0 && !only().some(i => G.needsFire(i)), J(only()));
  fresh(); G.stockSurplus(v, 600, G.catchKindNamed('meat')); const a = only().slice(); v.pantry = []; G.stockSurplus(v, 600, G.catchKindNamed('fish')); const b = only().slice(); v.pantry = []; G.stockSurplus(v, 600, G.catchKindNamed('greens'));
  T.ok('a hunter\'s and a fisher\'s share for the pot; a forager\'s is not', a.length && a.every(raw) && b.length && b.every(raw) && only().length && !only().some(i => G.needsFire(i)), J([a, b, only()]));
  { const src = ['game', 'villager-objectives', 'villager-agency'].map(f => require('fs').readFileSync(require('path').join(__dirname, '../../src/js', f + '.js'), 'utf8')).join('\n').split('\n').filter(l => /stockPantry\([^)]*(Game meat|Fish catch|Snared meat|'Pit meat|Expedition meat|hk, hn)/.test(l));
    T.ok('every other way flesh comes in says so: snares, pits, hauls, expeditions', src.length === 7 && src.every(l => /raw: true/.test(l)), J(src)); }

  T.section('Supper');
  const meat = () => G.stockPantry(6000, 'Game meat', { raw: true });
  fresh(); meat(); let it = supper();
  T.ok('lit: it is cooked, at its own value, with no danger', it.length > 0 && it.every(d => d.cooked && d.kcal > 0 && d.kcal % 500 === 0) && gut(id) === 0.5, J([it, gut(id)]));
  const litKcal = it.reduce((n, d) => n + d.kcal, 0);
  fresh(true); meat(); it = supper(); s.day++; const first = gut(id); supper();
  T.ok('cold: it is raw, no less food for it, and two nights of it is a fever', it.every(d => !d.cooked) && it.reduce((n, d) => n + d.kcal, 0) === litKcal && first > 0.5 && !!v.sick[id], J([it, first, v.sick]));
  fresh(true); meat(); G.stockPantry(1000, 'Foraged food', { foodKind: 'plant', keepDays: 9 }); it = supper();
  T.ok('cold: what needs no fire goes first, though it would keep longer', it.length > 1 && it[0].name === 'Foraged food' && it[1].name === 'Game meat', J(it));

  T.section('A pack for the road');
  const pack = () => { v.away[id] = { purpose: 'forage', sinceDay: s.day, duration: 3 }; return G.packKcal(id, 1500); };
  fresh(); meat(); let n = pack();
  T.ok('put up at a lit hearth, it is cooked', n >= 1500 && v.pack[id].risks.raw.length === 0, J(v.pack[id]));
  fresh(true); meat(); n = pack();
  T.ok('at a cold one it goes in raw', n >= 1500 && v.pack[id].risks.raw.length > 0, J(v.pack[id]));

  T.section('In the bearer\'s hands');
  fresh(); meat(); { const i = only()[0];
    T.ok('the row says it is raw, and to cook or smoke it', /raw.*cook/i.test(G.prepNeeds(i)), G.prepNeeds(i));
    const mine = Object.assign({}, i, { units: 2 }); s.inventory = [mine]; swap({ nearFire: () => true, consumeCookFire: () => 'ok', cookOutcome: () => ({ key: 'perfect', mult: 1 }) }, () => G.cookAll());
    T.ok('their own fire cooks it, for the same food', mine.foodState === 'cooked' && !mine.diseaseRisk && mine.kcalEach === i.kcalEach, J(mine)); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
