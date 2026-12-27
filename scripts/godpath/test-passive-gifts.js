#!/usr/bin/env node
// A gift nobody presses learns when it changed what came of the work
// (2026-12-24, villager-magic.js giftWorked). It used to stay as it came for
// a whole run, whoever held it. Proves, through the real work:
//   - gathering, a meal, water and wounds: the bearer and a villager alike;
//   - once an occasion, however often it acted inside it;
//   - only when the same sum without the gift comes out different;
//   - never for a gift at rest, a gift only held, or a human skill;
//   - it goes as deep, no further, and nobody is told a number or a name;
//   - Green Thumb learns by this one road and not twice.
// Usage: node scripts/godpath/test-passive-gifts.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('passive-gifts');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed });
  let s, v, me, id, other;
  // The same gifts, held by both.
  function fresh(...gifts) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    Object.assign(s, { day: 85, health: 50, kcal: 1500, hydration: 100, abilities: [], backgroundAbilities: [], equipped: {}, activeSynergies: [], inventory: [], water: [], giftRest: false });
    G.state.systemArrived = true; G.state.weather = 'clear';
    v.roster = [me, id, other]; v.party = []; v.followers = []; v.away = {}; v.health = { [id]: 100, [other]: 50 };
    v.npcSynergies = {}; v.npcGifts = {}; v.npcAbilities = { [id]: gifts.slice(), [other]: [] };
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 0; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.backgroundAbilities = []; }
    for (const g of gifts) K.giveAbility(G, g);
    for (const a of s.abilities) { a.level = 1; a.xp = 0; }
  }
  const total = r => !r ? 0 : (r.level >= 3 ? 18 : r.level === 2 ? 6 + (r.xp || 0) : (r.xp || 0));
  const mineAt = g => s.abilities.concat(s.backgroundAbilities).find(a => a.id === g || a.evolvedFrom === g);
  const mine = g => total(mineAt(g));
  const theirs = g => total(((v.npcGifts || {})[id] || {})[g]);
  const both = g => mine(g) + ',' + theirs(g);

  // A real sweep of ground with something on it: how much food came of it.
  function sweep() {
    for (const [px, py] of [[4, 6], [6, 4], [2, 4], [4, 2], [6, 6], [2, 2]]) { G.map.px = px; G.map.py = py; const n = patch(); if (n) return n; }
    return 0;
  }
  function patch() {
    const t = G.playerTile();
    for (let y = 1; y < 9; y += 3) for (let x = 1; x < 9; x += 3) {
      t.detailRegrow = {}; s.inventory = []; s.mx = x; s.my = y; s.kcal = 2000; s.energy = 100;
      G.doAction('forage');
      const n = s.inventory.reduce((k, i) => k + (i.plantId || i.lump ? 1 : 0), 0);
      if (n) return n;
    }
    return 0;
  }
  const trip = () => { const wm = G.magicWork(id, 'gather'); G.magicWorkDone(id, 'gather', Math.round(1800 * wm.mult) + wm.gift, wm); };

  // ---- gathering ----
  fresh('green_thumb'); const found = sweep(); trip();
  T.ok('a day\'s gathering a gift made better is practice, for both', found > 0 && both('green_thumb') === '1,1', found + ' ' + both('green_thumb'));
  sweep(); trip(); trip();
  T.ok('one day, one lesson, however many times they went out', both('green_thumb') === '1,1', both('green_thumb'));
  s.day++; sweep(); trip();
  T.ok('the next day is another', both('green_thumb') === '2,2', both('green_thumb'));
  fresh('iron_stomach'); sweep(); trip();
  T.ok('control: a gift with no part in it learns nothing', both('iron_stomach') === '0,0', both('iron_stomach'));

  // ---- only when it made the difference ----
  fresh('lucky_rock');
  T.ok('a gift counts when the same sum without it comes out different', G.giftsThatCounted('player', 'luck.global', 1, x => Math.round(100 * x)).join() === 'lucky_rock' && G.giftsThatCounted(id, 'luck.global', 1, x => Math.round(100 * x)).join() === 'lucky_rock');
  T.ok('control: not when it comes out the same', !G.giftsThatCounted('player', 'luck.global', 1, x => Math.round(3 * x)).length && !G.giftsThatCounted(id, 'luck.global', 1, x => Math.round(3 * x)).length);
  { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); };
    try { G.giftWorked('player', 'gather', [['luck.global', 1, x => Math.round(100 * x)]]); G.giftWorked(id, 'gather', [['luck.global', 1, x => Math.round(100 * x)]]); } finally { Math.random = R; }
    T.ok('nothing is rolled to find out', n === 0 && both('lucky_rock') === '1,1', n + ' ' + both('lucky_rock')); }

  // ---- the hunt, read off its causes ----
  // The real hunt. A hard shot lands when the animal's tally (state.causeTally)
  // and the shot's chance reach 1 (encounters.js encStrike; no throw since
  // hunt-read). The tally is set so the nose's chance reaches 1 and the plain
  // chance does not; so both do; so neither does.
  {
    const deer = G.data.animals.find(a => a.difficulty === 'medium');
    let nth = -1; fresh();
    const go = (nose, tally) => {
      s.abilities = []; s.giftDays = {}; s.day++; s.inventory = []; if (nose) K.giveAbility(G, 'bloodhound'); // one person throughout
      s.mx = 4; s.my = 4; s.animal = { id: deer.id, mx: 4, my: 4, aware: 0, stamina: 3, pstate: 'graze', edgeTurns: 0 };
      const CT = G.state.causeTally = G.state.causeTally || {}; CT.hunt = CT.hunt || {};
      if (tally == null) delete CT.hunt[deer.id]; else CT.hunt[deer.id] = tally;
      const R = Math.random, pr = G.encStrikeReact, lr = G.luckRoll, xb = G.encHuntXPBonus; let chance = null, n = 0;
      G.encHuntXPBonus = () => 0; // each hunt teaches the hunter; hold that still
      G.encStrikeReact = () => false; // it does not bolt first
      G.luckRoll = function (k, c) { if (k === 'hunt') { chance = c; nth = n; } return lr ? lr.apply(this, arguments) : undefined; };
      Math.random = () => { n++; return 0.999; }; // no dice decide it; nothing else happens
      try { G.huntAnimal(); } finally { Math.random = R; G.encStrikeReact = pr; G.luckRoll = lr; G.encHuntXPBonus = xb; }
      return { chance, learned: mine('bloodhound') };
    };
    const plain = go(false, 0).chance, withNose = go(true, 0).chance; // tally 0: a hard shot misses, and its chance is read
    const hard = c => c > 0.1 && c < 0.7; // between the sure miss and the clean shot (encStrikeBand)
    const made = go(true, 1 - (withNose + plain) / 2).learned, anyway = go(true, 1 - plain + 0.001).learned, miss = go(true, 0).learned;
    T.ok('the nose and plain shots are both hard shots, so the tally decides', hard(plain) && hard(withNose), JSON.stringify({ plain, withNose }));
    T.ok('a catch the nose made is practice', withNose > plain && made === 1, JSON.stringify({ withNose, plain, made }));
    T.ok('control: a catch they would have had anyway is not, nor a miss', anyway === 0 && miss === 0, JSON.stringify({ anyway, miss }));
  }

  // ---- a meal ----
  // a cold day is one whose coming dawn freezes, not the weather word (lead 2026-12-27)
  fresh('photosynthesis', 'cold_blooded'); G.state.weather = 'cold'; { const af0 = G.airFreezes; G.airFreezes = () => true; try { G.magicBody(id, 2000, false); } finally { G.airFreezes = af0; } }
  T.ok('a villager\'s day of eating teaches each gift that eased it, once', theirs('photosynthesis') === 1 && theirs('cold_blooded') === 1, JSON.stringify(v.npcGifts));
  fresh('extra_stomach'); G.state.weather = 'clear'; { const cap = G.kcalCap(); s.kcal = Math.round(cap * 0.95); G.settleGifts('player', s.kcal, 2200); const deep = mine('extra_stomach');
    fresh('extra_stomach'); s.kcal = 1500; G.settleGifts('player', s.kcal, 2200);
    T.ok('the bearer\'s: a belly holding more than a plain one could, and not otherwise', deep === 1 && mine('extra_stomach') === 0, deep + ' ' + mine('extra_stomach')); }

  // ---- water ----
  fresh('symbiote'); s.water = [{ quality: 'risky', liters: 1 }]; v.water = { clean: 0, dirty: 5 };
  G.magicWater(); const w1 = theirs('symbiote'); fresh('symbiote'); v.water = { clean: 0, dirty: 0 }; G.magicWater();
  T.ok('water made clean is practice, and no water is none', w1 === 1 && theirs('symbiote') === 0, w1 + ' ' + theirs('symbiote'));

  // ---- a night, all the way through ----
  fresh('symbiote', 'photosynthesis'); s.water = [{ quality: 'risky', liters: 1, l: 1 }]; s.kcal = 1800; G.endDay();
  T.ok('the bearer\'s gut-tenant learns in the night it cleaned water', mine('symbiote') === 1, both('symbiote'));

  // ---- wounds ----
  fresh('the_touch');
  for (const who of [me, id]) { s.kcal = 2000; G.magicHeal(who, 15, { hands: true, room: 50 }); G.magicHeal(who, 15, { hands: true, room: 50 }); }
  T.ok('each wound tended is an occasion', both('the_touch') === '2,2', both('the_touch'));
  for (const who of [me, id]) { s.kcal = 2000; G.magicHeal(who, 15, { hands: true, room: 10 }); }
  T.ok('control: closed no more than plain hands would have, no lesson', both('the_touch') === '2,2', both('the_touch'));
  for (const who of [me, id]) { s.health = 50; G.magicHeal(who, 15, { room: 50 }); G.magicHeal(who, 15, { room: 50 }); }
  T.ok('their own mending counts once a day', both('the_touch') === '3,3', both('the_touch'));

  fresh('the_touch'); s.health = 50; s.kcal = 2000; G.doAction('rest'); G.doAction('rest');
  T.ok('a day\'s resting closes more, and counts once', s.health > 50 && mine('the_touch') === 1, s.health + ' ' + mine('the_touch'));
  fresh('the_touch'); s.health = 50; s.inventory = [{ id: 'first_aid', name: 'First aid kit', units: 2 }]; G.useItem(0); const kit = mine('the_touch');
  T.ok('a kit in those hands is a wound tended', s.health > 50 && kit === 1, s.health + ' ' + kit);

  // ---- at rest ----
  fresh('extra_stomach'); v.npcRest = { [id]: 1 }; s.giftRest = true;
  T.ok('a gift lying still learns nothing', !G.giftsThatCounted(id, 'food.eat_target_mult', 1).length && !G.giftsThatCounted('player', 'food.eat_target_mult', 1).length);

  // ---- how deep, and what is said ----
  // Green Thumb does more at its second depth; one that does not is silent there (test-growth-felt.js)
  fresh('green_thumb'); const asks = [['forage.yield', 1, x => Math.round(100 * x)]], heard = K.captureSays(G), home = G.playerAtHaven; G.playerAtHaven = () => true;
  const when = { p: [], v: [] };
  for (let d = 0; d < 20; d++) {
    s.day++; const a = G.abilityLevel('green_thumb'), b = G.npcAbilityLevel(id, 'green_thumb');
    G.giftWorked('player', 'gather', asks); G.giftWorked(id, 'gather', asks);
    if (G.abilityLevel('green_thumb') > a) when.p.push(d + 1); if (G.npcAbilityLevel(id, 'green_thumb') > b) when.v.push(d + 1);
  }
  heard.restore(); G.playerAtHaven = home;
  T.ok('the same days take both to the same depth', when.p.join() === '6,18' && when.v.join() === '6,18', JSON.stringify(when));
  const own = heard.filter(l => !/evolv|becom|choose/i.test(l));
  T.ok('it is felt, with no name, count or level', own.length >= 2 && own.every(l => !/green thumb|level|\bL[23]\b|\d|XP|abilit|gift/i.test(l)), JSON.stringify(heard));

  fresh('green_thumb'); s.deedDay = {}; s.abilityUseLog = [{ id: 'green_thumb', day: s.day }]; mineAt('green_thumb').xp = 5; v.wellFedCarry = { player: 5 };
  { const cfg = G.wellFedCfg, h = K.captureSays(G); G.wellFedCfg = () => Object.assign(cfg.call(G), { on: true, plate: 2 });
    try { G.wellFedGrow('player', 2, s.day); } finally { G.wellFedCfg = cfg; h.restore(); }
    T.ok('grown by a full plate, it is felt the same way', G.abilityLevel('green_thumb') === 2 && h.length > 0 && h.every(l => !/thumb|level|deepen|\bL[23]\b|XP/i.test(l)), JSON.stringify(h)); }

  // ---- Green Thumb: one number at each depth, whoever holds it ----
  fresh('green_thumb'); const thumb = lv => { mineAt('green_thumb').level = lv; v.npcGifts = { [id]: { green_thumb: { level: lv, xp: 0 } } };
    const other = G.mods().filter(m => m.target === 'forage.yield' && m.gift !== 'green_thumb').reduce((n, m) => n * m.value, 1);
    return [G.modTarget('forage.yield', 1) / other, G.magicTarget(id, 'forage.yield', 1), G.magicWork(id, 'gather').mult].map(x => Math.round(x * 100) / 100).join(); };
  const by = [1, 2, 3].map(thumb);
  T.ok('Green Thumb is half again, then double, for the bearer and a villager', by.join(' ') === '1.5,1.5,1.5 2,2,2 2,2,2', JSON.stringify(by));
  const says = lv => globalThis.Scattering.modifiers.describe(G.data.abilities.find(a => a.id === 'green_thumb').modifiers[0], lv);
  T.ok('and the number on its card is the number it gives', says(1) !== says(2) && says(2) === globalThis.Scattering.modifiers.describe({ target: 'forage.yield', op: 'multiply', value: 2 }, 1), says(1) + ' / ' + says(2));

  // ---- it keeps ----
  fresh('green_thumb'); G.giftWorked('player', 'gather', asks); G.giftWorked(id, 'gather', asks); G.save(); const ok = G.load(G.state.runKey); s = G.state.scholar; v = G.state.village;
  G.giftWorked('player', 'gather', asks); G.giftWorked(id, 'gather', asks);
  T.ok('Continue does not hand out the same day twice', ok && both('green_thumb') === '1,1', both('green_thumb'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
