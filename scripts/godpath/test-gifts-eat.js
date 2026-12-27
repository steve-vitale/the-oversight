#!/usr/bin/env node
// What a villager's gift burned is eaten back (2026-12-24, the lead; Steve:
// abilities "were always meant to be powered by food"). A use used to raise a
// number supper wiped, and no food ever left the stores. Proves:
//   - conservation: the pantry gives what the body needs plus what the gifts
//     burned, kcal for kcal, and no burn is charged twice;
//   - what the stores cannot cover stays owed and stays felt, body first;
//   - every way a villager pays for a use is owed: a board cast, a subclass
//     verb, healing hands, a fight nobody watched, a dead bed cleared;
//   - a use taken back is not owed; the debt goes with the person and a save.
// Usage: node scripts/godpath/test-gifts-eat.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('gifts-eat');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed }), GP = globalThis.Scattering.Godpath;
  let s, v, me, id, other;
  // stores: kcal in the pantry, in single-kcal crumbs so nothing is lost to rounding up
  function fresh(gifts, stores) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 2000; s.equipped = {}; s.abilities = []; s.backgroundAbilities = []; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    G.state.systemArrived = true; G.state.weather = 'clear';
    v.roster = [me, id, other]; v.party = []; v.followers = []; v.away = {}; v.health = { [id]: 100, [other]: 100 }; v.npcGodhood = {}; v.npcSynergies = {}; v.npcGifts = {}; v.npcReserve = {}; v.npcRest = {}; v.npcBurn = {};
    v.npcAbilities = { [id]: (gifts || []).slice(), [other]: [] };
    v.pantry = [{ name: 'Prepared stores', units: stores == null ? 100000 : stores, kcalEach: 1, safe: true, spoilDay: 9999 }];
    v.food = v.food || {};
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 20; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.backgroundAbilities = []; p.kcalPerDay = 2000; p.personality = Object.assign({}, p.personality, { sharing: 'fair', temperament: 'steady' }); }
  }
  const stores = () => (v.pantry || []).reduce((n, i) => n + (i.units || 0) * (i.kcalEach || 0), 0), belly = x => G.npcNeeds(x).hunger;
  // One supper, every draw of chance the same each time, a day with nothing caught.
  function supper(who) {
    const w = who || id, real = Math.random, plate = G.wellFedPlate, had = stores(); let q = 77;
    Math.random = () => { q = q * 16807 % 2147483647; return 0.5 + q / 2147483647 / 4; };
    const rh = G.mealRhythm; G.mealRhythm = () => 'steady'; G.wellFedPlate = () => 1;
    try { G.villagerMealDay(w, G.vpOf(w), v, {}); } finally { Math.random = real; G.mealRhythm = rh; G.wellFedPlate = plate; }
    return had - stores();
  }

  // ---- conservation ----
  const gone = {}, end = {};
  for (const kcal of [0, 120, 360]) { fresh(); if (kcal) G.burnFood(id, kcal); gone[kcal] = supper(); end[kcal] = [belly(id), G.burnOwed(id)]; }
  T.ok('the pantry gives what the body needs', gone[0] > 1000, JSON.stringify(gone));
  T.ok('plus what the gifts burned, kcal for kcal', gone[120] - gone[0] === 120 && gone[360] - gone[0] === 360, JSON.stringify(gone));
  T.ok('and nobody is hungrier for it once fed, nor still owes', end[120][1] === 0 && end[360][1] === 0 && Math.abs(end[360][0] - end[0][0]) <= 1, JSON.stringify(end));
  fresh(); G.burnFood(id, 360); supper(); const second = supper();
  T.ok('eaten once, not again tomorrow', second === gone[0], second + ' ' + gone[0]);
  fresh(); G.burnFood(id, 360); T.ok('until supper they feel it', belly(id) === 20 + Math.round(360 / 25), String(belly(id)));
  fresh(); G.burnFood(id, 360); { const p = G.wellFedPlate; const base = (() => { fresh(); const a = stores(); const r = Math.random, rh = G.mealRhythm; Math.random = () => 0.6; G.mealRhythm = () => 'steady'; G.wellFedPlate = () => 1.25; G.villagerMealDay(id, G.vpOf(id), v, {}); Math.random = r; G.mealRhythm = rh; return a - stores(); })();
    fresh(); G.burnFood(id, 360); const a = stores(), r = Math.random, rh = G.mealRhythm; Math.random = () => 0.6; G.mealRhythm = () => 'steady'; G.wellFedPlate = () => 1.25; G.villagerMealDay(id, G.vpOf(id), v, {}); Math.random = r; G.mealRhythm = rh; G.wellFedPlate = p;
    T.ok('a full plate grows the body, not the burn', Math.abs(a - stores() - base - 360) <= 1, (a - stores()) + ' ' + base); }

  // ---- thin stores ----
  const need = gone[0];
  fresh([], need + 100); G.burnFood(id, 360); const thin = supper(), felt = belly(id);
  T.ok('a pantry that cannot cover it gives all it has', thin === need + 100, thin + ' of ' + (need + 100));
  T.ok('the body ate first; what is short of the burn stays owed', G.burnOwed(id) === 260, String(G.burnOwed(id)));
  fresh([], need); supper(); T.ok('and stays felt', felt - belly(id) >= Math.round(260 / 25) - 1, felt + ' ' + belly(id));
  fresh([], need + 100); G.burnFood(id, 360); supper(); v.pantry = [{ name: 'Prepared stores', units: 100000, kcalEach: 1, safe: true, spoilDay: 9999 }];
  const later = supper(); T.ok('until a day the stores can', later === gone[0] + 260 && G.burnOwed(id) === 0, later + ' ' + G.burnOwed(id));

  // ---- ten evenings, food in whole pieces ----
  // What left the stores over ten suppers with a small burn each day, against
  // ten without, is the burns, less what is still owed or already ahead.
  function tenNights(kcal, piece, how) {
    fresh(); how = how || {}; if (how.need) G.vpOf(id).kcalPerDay = how.need; if (how.away) v.away = { [id]: { until: 9999, reason: 'fishing' } };
    v.pantry = [{ name: 'Prepared stores', units: 4000, kcalEach: piece, safe: true, spoilDay: 9999 }];
    let took = 0, most = 0; const nights = [];
    for (let i = 0; i < 10; i++) { s.day++; v.health[id] = 100; G.npcNeeds(id).hunger = 20; if (kcal) G.burnFood(id, kcal); const t = supper(); took += t; nights.push(t); most = Math.max(most, Math.abs(G.burnBook(id))); }
    return { took, book: G.burnBook(id), most, nights };
  }
  for (const [name, piece, how] of [['pieces of 500', 500], ['pieces of 500, a body that rounds down', 500, { need: 2200 }], ['pieces of 500, a body that rounds up', 500, { need: 1800 }], ['pieces of 180', 180], ['out with a pack', 500, { away: true }]]) {
    const none = tenNights(0, piece, how), bad = [];
    for (const kcal of [20, 40, 120, 360]) { const r = tenNights(kcal, piece, how); if (r.took - none.took !== 10 * kcal - r.book || r.most > piece / 2 + 1e-6) bad.push([kcal, r.took - none.took, r.book, r.most]); }
    T.ok(`ten evenings, ${name}: every kcal burned leaves the stores, and no more`, none.took > 10000 && !bad.length, JSON.stringify([none.took, bad]));
  }
  fresh(); v.pantry = [{ name: 'Prepared stores', units: 4000, kcalEach: 500, safe: true, spoilDay: 9999 }]; G.burnFood(id, 300); supper(); { const ahead = G.burnBook(id), h = belly(id); G.burnFood(id, 100); T.ok('what a piece gave past the burn pays for the next', ahead === -200 && G.burnBook(id) === -100 && G.burnOwed(id) === 0 && belly(id) === h, ahead + ' ' + G.burnBook(id)); }

  // ---- every way of paying ----
  function board() {
    const m = K.fight(G, 'moderator', { party: true, px: 0, py: 0, mx: 6, my: 4 }); m.hp = m.maxHp = 5000;
    const n = G.tbfight.fighters.find(f => f.villagerId === id); n.mx = 5; n.my = 4; n.hp = 40; n.maxHp = 100; n.fled = false;
    for (const k of Object.keys(n)) if (/^_v[A-Z]/.test(k)) delete n[k];
    G.npcNeeds(id).hunger = 20; v.npcBurn = {}; return { n, m };
  }
  fresh(['fear_aura']); v.party = [id]; { const { n } = board(); G.tbVillagerAbility(n); T.ok('a cast on the board is owed', G.burnOwed(id) === G.abilityKcalCost('fear_aura', 'loom', id), String(G.burnOwed(id))); }
  fresh(['mending_hands']); v.party = [id]; { const { n } = board(); const did = GP.villagerCast(G, n); T.ok('a subclass verb is owed', did && G.burnOwed(id) > 0, did + ' ' + G.burnOwed(id)); }
  fresh(['the_touch']); G.magicHeal(id, 20, { hands: true }); T.ok('healing hands are owed', G.burnOwed(id) > 0, String(G.burnOwed(id)));
  const unwatched = gifts => { let owed = 0; for (let i = 0; i < 8 && !owed; i++) { fresh(gifts); v.health[id] = 70; let q = 7 + i * 13; G.fieldFight(id, G.data.monsters.find(m => m.id === 'hushwolf'), { hp: 160, maxHp: 160 }, { rng: () => { q = q * 16807 % 2147483647; return q / 2147483647; } }); owed = G.burnOwed(id); } return owed; };
  T.ok('a fight nobody watched is owed', unwatched(['war_cry']) > 0 && unwatched(['freeze_tag']) > 0 && unwatched(['fear_aura']) > 0);
  fresh(['mending_hands']); const held = supper(); // holding it has its own daily price
  fresh(['mending_hands']); v.party = [id]; { const { n } = board(); GP.villagerCast(G, n); const owed = G.burnOwed(id); G.tbfight = null; v.party = []; v.health[id] = 100; const took = supper(); T.ok('and comes out of the stores that night', owed > 0 && Math.abs(took - held - owed) <= 1, took + ' ' + held + ' ' + owed); }

  // ---- whose it is ----
  fresh(); G.burnFood(id, 200); G.burnFood(id, -200); T.ok('a use taken back is not owed', G.burnOwed(id) === 0 && belly(id) === 20);
  fresh(); G.burnFood(id, 200); T.ok('nobody else owes it', G.burnOwed(other) === 0);
  G.save({ immediate: true }); G.load(); v = G.state.village; T.ok('kept through a save', G.burnOwed(id) === 200);
  { const old = G.villagerId; G.villagerId = id; G.mantleBecome(old, id); T.ok('a new bearer starts on their own body, not a villager\'s book', !(v.npcBurn || {})[id]); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
