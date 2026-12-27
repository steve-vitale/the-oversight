#!/usr/bin/env node
// Gifts whose deeper levels do something, but which had no way to be learned
// (2026-12-25), the ones about food: Cornucopia, Iron Stomach, Purify,
// Pyrokinesis, Harvest Table, Taste Vision, Sweetener. Each reaches its second depth here through the
// game's own gathering, meals, feasts, ruins and fights, and only on the
// occasions when what came of it was different because of the gift. The
// control beside each is the same person on days the gift changed nothing.
// Usage: node scripts/godpath/test-gift-roads-food.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('gift-roads-food');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const S = globalThis.Scattering, BA = S.buildarounds, GP = S.Godpath;
  let s, v, me, id;
  const rnd = Math.random;
  const roll = (n, fn) => { let c = 0; Math.random = () => { c++; return n; }; try { fn(); } finally { Math.random = rnd; } return c; };
  function fresh(held, who) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    id = v.roster.find(x => x !== me && G.npcAge(x) >= 18);
    s.day = 85; s.health = 100; s.kcal = 6000; s.inventory = []; s.equipped = {}; s.abilities = []; s.backgroundAbilities = []; s.activeSynergies = []; s.giftDays = {}; s.pendingEvolution = null; s.insideHaven = false;
    G.state.systemArrived = true; K.openSlots(G, 6);
    v.npcSynergies = {}; v.npcGifts = {}; v.npcGiftDays = {}; v.npcAbilities = { [id]: [] }; v.sick = {}; v.pantry = []; v.cornucopia = {}; v.health = Object.assign({}, v.health, { [id]: 100 });
    G.npcNeeds(id).hunger = 10; G.seasonFoodFactor = () => 1;
    if (who === 'p') s.abilities = held.map(h => ({ id: h, name: h, level: 1, xp: 0 })); else v.npcAbilities[id] = held.slice();
  }
  const seen = (who, g) => (who === 'p' ? G.abilityLevel(g) : G.npcAbilityLevel(id, g)) + '.' + (who === 'p' ? (s.abilities.find(a => a.id === g) || {}).xp || 0 : ((v.npcGifts[id] || {})[g] || {}).xp || 0);
  const SIX = '1.1 1.2 1.3 1.4 1.5 2.0';

  // ---- CORNUCOPIA ----
  T.section('Cornucopia');
  function patch() {
    G.map.px = 5; G.map.py = 4; s.mx = 4; s.my = 4; G.genDetail(5, 4); const t = G.playerTile();
    Object.assign(t, { type: 'grove', stock: 1000, maxStock: 1000, vigor: 100, modifiers: {}, detailRegrow: {}, plantSpecies: { '4,4': 'dandelion' }, detail: Array.from({ length: 9 }, () => Array(9).fill('grass')) });
    t.detail[4][4] = 'plant'; G.state.codex.plants.dandelion = { level: 2, prepKnown: true }; return t;
  }
  const sweep = () => { patch(); s.inventory = []; roll(0.5, () => G.doAction('forage')); return s.inventory.reduce((n, i) => n + (i.plantId === 'dandelion' ? i.units || 0 : 0), 0); };
  { fresh([], 'p'); const bare = sweep(); fresh(['cornucopia'], 'p'); const got = [], xs = [];
    for (let i = 0; i < 6; i++) { s.day++; const a = sweep(); if (i === 0) sweep(); got.push(a); xs.push(seen('p', 'cornucopia')); }
    T.ok('the bearer: a heavier gather teaches it, once a day; the sixth day deepens it', got.every(x => x > bare) && xs.join(' ') === SIX, JSON.stringify([bare, got, xs]));
    fresh(['cornucopia'], 'p'); for (let i = 0; i < 8; i++) { s.day++; const t = patch(); t.detail[4][4] = 'tree'; roll(0.5, () => G.doAction('forage')); }
    T.ok('control: the bearer, eight days of deadfall and no plants, learns nothing', seen('p', 'cornucopia') === '1.0', seen('p', 'cornucopia')); }
  const duty = () => roll(0.5, () => G.resolveOneAssignment(id, { task: 'forage' }));
  { fresh(['cornucopia'], 'v'); const xs = []; for (let i = 0; i < 6; i++) { s.day++; duty(); if (i === 0) duty(); xs.push(seen('v', 'cornucopia')); }
    T.ok('a villager on forage duty: the same', xs.join(' ') === SIX, xs.join(' '));
    fresh(['cornucopia'], 'v'); for (let i = 0; i < 8; i++) { s.day++; roll(0.5, () => G.resolveOneAssignment(id, { task: 'wood' })); }
    T.ok('control: a villager, eight days of cutting wood, learns nothing', seen('v', 'cornucopia') === '1.0'); }
  { fresh(['cornucopia'], 'v'); Object.assign(G.getPerson(id).personality, { sharing: 'generous', temperament: 'warm' });
    const hx = v.px ?? 4, hy = v.py ?? 4, engaged = G.isEngaged, trip = G.foodTripCatch;
    const back = role => { s.day++; G.npcSetNode(id, hx + 1, hy); v.away = { [id]: { purpose: 'forage', sinceDay: s.day - 2, sincePart: 0, duration: 1 } }; G.isEngaged = x => x !== id; G.foodTripCatch = () => ({ kcal: 400, kind: role === 'gather' ? 'greens' : 'meat', role });
      try { roll(0.5, () => G.npcNodeTravel()); } finally { G.isEngaged = engaged; G.foodTripCatch = trip; } };
    const xs = []; for (let i = 0; i < 6; i++) { back('gather'); xs.push(seen('v', 'cornucopia')); }
    T.ok('a villager home from the wilds with greens: the same', xs.join(' ') === SIX, xs.join(' '));
    fresh(['cornucopia'], 'v'); for (let i = 0; i < 8; i++) back('hunt');
    T.ok('control: home from hunting instead, learns nothing', seen('v', 'cornucopia') === '1.0'); }
  { const near = cell => { const t = patch(); t.detail[4][4] = cell; v.positions[id] = { mx: 3, my: 4 }; Object.assign(G.npcNeeds(id), { hunger: 90, energy: 100, fear: 0 }); roll(0.5, () => G.npcTakeAction(id, t.detail, { announced: 0 })); };
    fresh(['cornucopia'], 'v'); const xs = []; for (let i = 0; i < 6; i++) { s.day++; near('plant'); xs.push(seen('v', 'cornucopia')); }
    T.ok('a hungry villager picking what is beside them: the same', xs.join(' ') === SIX, xs.join(' ')); }
  { const bed = (held, who) => { const p = { pid: null, dead: false }; G.gardenPlant(p, 'lambs_quarters', s.day); G.map.tiles[4][4].plots = [p]; return p; };
    // The one who takes up the garden keeps it (posts3, the keeper's weighed
    // post): with the pantry emptied every day here, a keeper whose beds need
    // nothing reads Haven bare and goes for food, and a Cornucopia holder
    // home with greens learns from that gathering (game.js npcNodeTravel),
    // which is right but not what these lines test. So the player asks them
    // to keep the beds each day, the game's own ask (gardenKeeperStayToday's
    // record, keeperStayAsked), and they stay.
    const stay = () => { v.keeperStayAsked = { vid: id, day: s.day, yes: true }; };
    const crop = held => { fresh(held, 'v'); s.day = 5; G.state.codex.plants.lambs_quarters = { level: 1 }; G.exitBuilding(); const xs = [];
      for (let i = 0; i < 6; i++) { s.day += 1; stay(); s.inventory = []; s.kcal = 6000; G.npcNeeds(id).hunger = 10; v.pantry = []; const p = bed(); s.day++; stay(); G.cultivateGarden(id); p.magicGrowth = 5000; p.growDays = 5000; G.harvestGarden(); xs.push(seen('v', 'cornucopia')); }
      return xs; };
    const on = crop(['green_thumb', 'cornucopia']);
    T.ok('garden beds: the one whose Cornucopia made the crop heavier learns when it is lifted', on.join(' ') === SIX, on.join(' '));
    fresh(['green_thumb', 'cornucopia'], 'v'); s.day = 5; G.state.codex.plants.lambs_quarters = { level: 1 }; G.exitBuilding();
    for (let i = 0; i < 8; i++) { s.day++; stay(); s.inventory = []; v.pantry = []; const p = bed(); s.day++; stay(); p.magicGrowth = 5000; p.growDays = 5000; G.harvestGarden(); }
    T.ok('control: eight crops nobody worked magic on teach nothing', seen('v', 'cornucopia') === '1.0', seen('v', 'cornucopia'));
    fresh(['green_thumb', 'cornucopia'], 'v'); s.day = 5; G.exitBuilding(); const p = bed(); s.day++; const cast = G.cultivateGarden(id) && !!p.magicCorn; G.gardenPlant(p, 'lambs_quarters', s.day); G.gardenHarvestTaken(p, s.day);
    T.ok('control: a bed sown over since the casting teaches nothing', cast && seen('v', 'cornucopia') === '1.0'); }

  // ---- IRON STOMACH ----
  T.section('Iron Stomach');
  { const meal = (load, p) => { s.day++; v.sick = {}; G.clearBodyLoad(id, 'gut'); G.bodyLoad(id, 'gut').load = load; return G.villagerFoodPoisoning(v, id, { raw: [{ p, note: 'raw meat' }] }); };
    fresh(['iron_stomach'], 'v'); const xs = []; let ill = 0; for (let i = 0; i < 6; i++) { ill += meal(0.7, 0.35); xs.push(seen('v', 'iron_stomach')); }
    T.ok('a villager: a meal that would have made them sick, and did not, teaches it', ill === 0 && xs.join(' ') === SIX, JSON.stringify([ill, xs]));
    fresh(['iron_stomach'], 'v'); ill = 0; for (let i = 0; i < 8; i++) ill += meal(0.1, 0.35);
    T.ok('control: eight meals that would have done no harm teach nothing', ill === 0 && seen('v', 'iron_stomach') === '1.0');
    fresh(['iron_stomach'], 'v'); ill = 0; for (let i = 0; i < 8; i++) ill += meal(0.95, 0.35);
    T.ok('control: eight meals that made them sick anyway teach nothing', ill === 8 && seen('v', 'iron_stomach') === '1.0', JSON.stringify([ill, seen('v', 'iron_stomach')]));
    fresh([], 'v'); ill = 0; for (let i = 0; i < 6; i++) ill += meal(0.7, 0.35);
    T.ok('the same six meals make someone without it sick', ill === 6, ill); }

  // ---- PURIFY ----
  T.section('Purify, at the table');
  { const meal = (load, p) => { s.day++; v.sick = {}; G.clearBodyLoad(id, 'gut'); G.bodyLoad(id, 'gut').load = load; return G.villagerFoodPoisoning(v, id, { raw: [{ p, note: 'raw meat' }] }); };
    fresh(['purify'], 'v'); const xs = []; let ill = 0; for (let i = 0; i < 6; i++) { ill += meal(0.7, 0.35); xs.push(seen('v', 'purify')); }
    T.ok('a villager: a meal it cleared, that would have made them sick, teaches it', ill === 0 && xs.join(' ') === SIX, JSON.stringify([ill, xs]));
    fresh(['purify'], 'v'); ill = 0; for (let i = 0; i < 8; i++) ill += meal(0.1, 0.35);
    T.ok('control: eight meals that would have done no harm teach nothing', ill === 0 && seen('v', 'purify') === '1.0', seen('v', 'purify'));
    // Beside Iron Stomach (a quarter of the dose left, to Purify's half), only
    // the one they could not have done without learns.
    fresh(['purify', 'iron_stomach'], 'v'); ill = 0; for (let i = 0; i < 6; i++) ill += meal(0.8, 0.45);
    T.ok('both held: the one that made the difference learns, the other does not', ill === 0 && seen('v', 'iron_stomach') === '2.0' && seen('v', 'purify') === '1.0', JSON.stringify([ill, seen('v', 'iron_stomach'), seen('v', 'purify')])); }

  // ---- PYROKINESIS ----
  T.section('Pyrokinesis');
  { const night = wood => { s.day++; v.wood = wood; v.stash = []; if (v.hearth) { v.hearth.cold = false; v.hearth.owed = 0; } return G.havenUpkeepDay(); };
    fresh(['pyrokinesis'], 'v'); const xs = []; let logs = 0; for (let i = 0; i < 6; i++) { logs += night(200).burned; xs.push(seen('v', 'pyrokinesis')); }
    T.ok('a villager: each night the hearth burned on less wood teaches the one who tends it', logs > 0 && xs.join(' ') === SIX, JSON.stringify([logs, xs]));
    const heat = l => { v.npcGifts[id] = { pyrokinesis: { level: l, xp: 0 } }; return G.magicHearth().mult; };
    T.ok('the deeper it goes, the less wood it takes', heat(1) > heat(2) && heat(2) > heat(3) && heat(3) > 0.5, [heat(1), heat(2), heat(3)].join(' '));
    fresh(['pyrokinesis'], 'v'); const burn = G.havenBurnLogs; G.havenBurnLogs = () => ({ logs: 0, pile: 0, stash: 0, branches: 0 });
    try { for (let i = 0; i < 8; i++) night(0); } finally { G.havenBurnLogs = burn; }
    T.ok('control: eight nights with nothing to burn teach nothing', seen('v', 'pyrokinesis') === '1.0', seen('v', 'pyrokinesis'));
    fresh(['pyrokinesis'], 'v'); v.away = { [id]: { purpose: 'forage' } }; for (let i = 0; i < 8; i++) night(200);
    T.ok('control: away from Haven, its hearth teaches them nothing', seen('v', 'pyrokinesis') === '1.0', seen('v', 'pyrokinesis')); v.away = {};
    // The bearer's own fire, through the real press.
    const feed = held => { fresh(held, 'p'); const at = [], cx = 5, cy = 4; let more = 0;
      for (let i = 0; i < 6; i++) { s.day++; s.kcal = 6000; s.inventory = [{ id: 'log', kind: 'wood', name: 'log', units: 5, weightEach: 1 }];
        G.state.fires = [{ tx: G.map.px, ty: G.map.py, cx, cy, till: G._absTick() + 500, burn0: 500 }];
        const wood = G.feedFuel, spend = G.spendFireFuel, t0 = G.state.fires[0].till; G.feedFuel = () => ({ kind: 'wood', n: 1, burn: 192 }); G.spendFireFuel = () => {};
        try { G.feedFire(cx, cy); if (i === 0) G.feedFire(cx, cy); } finally { G.feedFuel = wood; G.spendFireFuel = spend; }
        more = (G.state.fires[0] || {}).till - t0; at.push(seen('p', 'pyrokinesis')); }
      return { at: at.join(' '), more }; };
    const own = feed(['pyrokinesis']), bare = feed(['chitin_skin']);
    T.ok('the bearer: feeding their own fire, longer than it would have lasted, is one lesson a day', own.more > bare.more && own.at === SIX, JSON.stringify([own, bare.more])); }

  // ---- HARVEST TABLE ----
  T.section('Harvest Table');
  { const feast = prog => { s.day += 10; v.sick = {}; s.prog = Object.assign({}, s.prog, prog); s.feastBuff = null; v.pantry = []; G.stockPantry(20000, 'test stock'); return G.hostFeast(); };
    fresh(['harvest_table'], 'p'); const xs = []; let ok = 0; for (let i = 0; i < 6; i++) { const r = feast({ feastSurge: false }); if (r && r.ok !== false) ok++; xs.push(seen('p', 'harvest_table')); }
    T.ok('the bearer: each feast it lifted teaches it; the sixth deepens it', ok === 6 && xs.join(' ') === SIX, JSON.stringify([ok, xs]));
    fresh(['harvest_table'], 'p'); ok = 0; for (let i = 0; i < 8; i++) { const r = feast({ feastSurge: 1.5 }); if (r && r.ok !== false) ok++; }
    T.ok('control: eight feasts a channeled keepsake had already lifted higher teach nothing', ok === 8 && seen('p', 'harvest_table') === '1.0', JSON.stringify([ok, seen('p', 'harvest_table')])); }

  // ---- TASTE VISION ----
  T.section('Taste Vision');
  { const CAN = 'can_beans';
    // The person newRun draws changes with the RNG's place in the stream, and
    // one drawn with a scavenging background holds the human Scrounger skill,
    // which takes a second can from every cupboard on its own. That is not
    // Taste Vision, so each person here starts without it.
    const clean = (held, who) => { fresh(held, who); if (G.state.codex.skills) delete G.state.codex.skills.scrounger; };
    const search = (r) => { s.day++; const t = patch(); Object.assign(t, { type: 'ruin', bookChecked: true, loot: [CAN, CAN, CAN] }); s.inventory = []; s.kcal = 6000; roll(r, () => G.doAction('forage')); return s.inventory.filter(i => i.plantId === CAN).length; };
    clean([], 'p'); const bare = search(0.35); clean(['taste_vision'], 'p'); const xs = [], got = []; for (let i = 0; i < 6; i++) { got.push(search(0.35)); xs.push(seen('p', 'taste_vision')); }
    T.ok('the bearer: a find they would have walked past teaches it; the sixth day deepens it', bare === 1 && got.every(x => x === 2) && xs.join(' ') === SIX, JSON.stringify([bare, got, xs]));
    clean(['taste_vision'], 'p'); const none = []; for (let i = 0; i < 7; i++) none.push(search(0.95));
    T.ok('control: seven searches with nothing more behind the wall teach nothing', none.every(x => x === 1) && seen('p', 'taste_vision') === '1.0', JSON.stringify(none));
    clean(['taste_vision'], 'p'); const mt = G.modTarget; G.modTarget = function (t, b, c) { return t === 'scavenge.find' ? 0.6 : mt.call(this, t, b, c); }; const old = []; try { for (let i = 0; i < 7; i++) old.push(search(0.3)); } finally { G.modTarget = mt; }
    T.ok('control: seven finds they would have made by knowing old houses teach nothing', old.every(x => x === 2) && seen('p', 'taste_vision') === '1.0', JSON.stringify([old, seen('p', 'taste_vision')])); }

  // ---- SWEETENER ----
  T.section('Sweetener');
  for (const [who, name] of [['p', 'the bearer'], ['v', 'a villager']]) {
    const paid = (mate) => { s.day++; s.kcal = 6000; s.health = 100; v.health[id] = 100; G.npcNeeds(id).hunger = 5; v.party = [id]; G.tbfight = null; const m = K.fight(G, 'hushwolf', { hp: 400, party: true, px: 1, py: 1, mx: 4, my: 4 }), f = G.tbfight; m.hp = m.maxHp = 400;
      for (const x of f.fighters) if (x.kind === 'monster' && x !== m) { x.alive = false; x.hp = 0; }
      const o = Object.assign({}, m, { key: 'm_x', mx: 6, my: 6, telegraph: null, hesitate: 0, blind: 0, stunned: 0, threatQueue: [], statuses: [] }); f.fighters.push(o); f.order.push(o.key);
      const p = G.tbFighter('p'), n = f.fighters.find(x => x.villagerId === id), h = who === 'p' ? p : n; h.mx = 3; h.my = 4; h.hp = 12; h.acted = false;
      const cast = who === 'p' ? G.useAbility('bribe', 'pay_off', m.key) : GP.villagerCast(G, h); const turned = m._turncoatTarget; if (!mate) { o.alive = false; o.hp = 0; }
      m._bound = 0; m.stunned = 0; m._frozen = 0; const hp = o.hp; try { G.tbMonsterTurn(m); } catch (e) { return { err: String(e) }; } return { cast, turned, bit: hp - o.hp }; };
    fresh(['bribe', 'sweetener'], who); const xs = [], rs = []; for (let i = 0; i < 6; i++) { rs.push(paid(true)); xs.push(seen(who, 'sweetener')); }
    T.ok(`${name}: a bribed beast's bite on its packmate teaches it, once a fight; the sixth deepens it`, rs.every(r => r.bit > 0) && xs.join(' ') === SIX, JSON.stringify([rs, xs]));
    fresh(['bribe', 'sweetener'], who); const no = []; for (let i = 0; i < 8; i++) no.push(paid(false));
    T.ok(`control: ${name}, eight turned beasts with nobody left to bite teach nothing`, no.every(r => r.turned && r.bit === 0) && seen(who, 'sweetener') === '1.0', JSON.stringify([no[0], seen(who, 'sweetener')]));
  }
  { const W = { ...G.data.monsters.find(m => m.id === 'hushwolf'), hp: [400, 400], pack: 2 }; fresh(['bribe', 'sweetener'], 'v'); G.stockPantry(20000, 'test stock'); const xs = [];
    for (let i = 0; i < 6; i++) { s.day++; v.health[id] = 100; G.npcNeeds(id).hunger = 5; G.fieldFight(id, W, null, { rng: () => 0.5 }); xs.push(seen('v', 'sweetener')); }
    T.ok('away from Haven: the same, once a fight', xs.join(' ') === SIX, xs.join(' '));
    fresh(['bribe', 'sweetener'], 'v'); G.stockPantry(20000, 'test stock'); let bribed = 0; for (let i = 0; i < 8; i++) { s.day++; v.health[id] = 100; G.npcNeeds(id).hunger = 5; G.fieldFight(id, { ...W, pack: 1, dmg: [30, 30] }, null, { rng: () => 0.5 }); } bribed = ((v.npcGifts[id] || {}).bribe || {}).xp || 0;
    T.ok('control: away, a beast alone has no packmate to bite, and teaches nothing', bribed > 0 && seen('v', 'sweetener') === '1.0', JSON.stringify([bribed, seen('v', 'sweetener')])); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
