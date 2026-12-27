#!/usr/bin/env node
// Purify past its first depth (2026-12-27): someone beside them, the water
// carried, and the creek water in Haven's cistern that no fire will reach.
// Each claim runs the game's own day's end or the bearer's own button; beside
// each is the same scene without the gift, or without the depth.
// Usage: node scripts/godpath/test-purify-water.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('purify-water');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  let s, v, me, id, id2, said, tele;
  const say0 = G.say, tele0 = G.tele;
  G.say = function (t) { if (said) said.push(String(t)); return say0.apply(this, arguments); };
  G.tele = function (k, d) { if (tele) tele.push(Object.assign({ k }, d)); return tele0.apply(this, arguments); };
  // creek: litres of creek water; wood: logs Haven can burn
  function fresh(level, creek, wood, who) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId; G.state.weather = 'clear';
    [id, id2] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    s.day = 40; s.health = 100; s.kcal = 3000; s.inventory = []; s.water = []; s.abilities = []; s.poisons = []; s.statuses = [];
    G.state.systemArrived = true; K.openSlots(G, 6);
    v.npcSynergies = {}; v.npcGifts = {}; v.npcGiftDays = {}; v.npcAbilities = {}; v.sick = {}; v.party = []; v.away = {}; v.purified = {}; v.purifyDay = {}; v.triageHygiene = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    G.havenFuelLogs = () => wood; G.havenBurnLogs = n => { wood -= n; return { stash: 0, branches: 0 }; };
    v.water = { clean: 0, dirty: creek };
    for (const x of v.roster) { if (x !== me) G.npcNeeds(x).hunger = 10; G.clearBodyLoad(x, 'water'); }
    if (level && who === 'p') s.abilities = [{ id: 'purify', name: 'Purify', level, xp: 0 }];
    else if (level) { v.npcAbilities[id] = ['purify']; v.npcGifts[id] = { purify: { level, xp: 0 } }; }
    said = []; tele = [];
  }
  const people = () => v.roster.filter(x => x !== me).length;
  const night = () => { s.day++; G.purifyDay(); G.hearthBoil(); G.villageDrinks(); G.villageSicknessTick(); };
  const rot = () => Object.values(v.sick).filter(r => r.name === 'gut rot').length;
  const paid = () => tele.filter(t => t.k === 'gift_fed' && t.ability === 'purify');
  const press = () => { const a = G.activatableAbilities().find(x => x.id === 'purify'); return a && a.available ? (G.activateAbility('purify'), a) : a; };

  T.section('A villager at Haven, and no wood');
  fresh(3, 90, 0); { G.purifyDay();
    T.ok('the third depth clears a cartload of the creek water, no more', v.water.clean === 60 && v.water.dirty === 30, JSON.stringify(v.water));
    T.ok('for one price of a use', paid().length === 1 && paid()[0].kcal === G.abilityKcalCost('purify', null, id) && paid()[0].kcal > 0 && G.burnOwed(id) === paid()[0].kcal, JSON.stringify(paid()));
    v.water.clean = 0; G.purifyDay(); T.ok('once a day, though they would drink creek water again', v.water.dirty === 30 && paid().length === 1);
    T.ok('Haven can see it was done, and it is not named', said.some(x => /cistern/.test(x)) && !said.some(x => /purify/i.test(x)), said.join(' | ')); }
  fresh(3, 400, 0); for (let i = 0; i < 6; i++) night();
  T.ok('six nights of creek water make nobody sick', rot() === 0, JSON.stringify(v.sick));
  fresh(0, 400, 0); for (let i = 0; i < 6; i++) night();
  T.ok('control: without the gift the same six nights do', rot() > 1, String(rot()));
  fresh(2, 400, 0); G.purifyDay();
  T.ok('control: the second depth does not reach the cistern', v.water.dirty === 400 && !paid().length);
  fresh(3, 90, 40); night();
  T.ok('with wood in the pile the fire does it and the gift is not spent', !paid().length && v.water.dirty === 0, JSON.stringify(v.water));
  fresh(3, 40, 1); { const fire = G.hearthCanBoil().litres; G.purifyDay();
    T.ok('with a little wood, the fire keeps its share and the gift does the rest', fire > 0 && fire < 2 * (people() - 1) && v.water.dirty === fire && v.water.clean === 40 - fire, JSON.stringify([fire, v.water])); }
  fresh(3, 90, 0); v.water.clean = 200; G.purifyDay();
  T.ok('nor when there is clean water enough for tonight', !paid().length && v.water.dirty === 90);
  fresh(3, 0, 0); G.purifyDay(); T.ok('an empty cistern: nothing cleared, nothing paid', !paid().length && v.water.clean === 0);
  fresh(3, 90, 0); G.npcNeeds(id).hunger = 95; G.purifyDay(); T.ok('too hungry to pay: the water stays as it was', v.water.dirty === 90 && !paid().length);
  fresh(3, 90, 0); v.away[id] = { purpose: 'forage', sinceDay: 39, duration: 4 }; G.purifyDay(); T.ok('away from Haven: the same', v.water.dirty === 90 && !paid().length);

  fresh(3, 90, 0); G.endDay(); { const did = tele.filter(t => t.k === 'purified');
    T.ok("the game's own day's end does it, before anyone drinks", did.length === 1 && did[0].what === 'cistern' && did[0].litres === 60 && rot() === 0, JSON.stringify([did, v.water])); }

  T.section('The cup that would have made them sick');
  const cup = (who, level) => { fresh(level, 400, 0); G.bodyLoad(who(), 'water').load = 0.95; night(); };
  cup(() => id, 1); T.ok('the first depth clears it from the one who holds it, and that is the lesson', !v.sick[id] && paid().length === 1 && (v.npcGifts[id].purify.xp || 0) === 1, JSON.stringify([v.sick, v.npcGifts[id]]));
  cup(() => id, 0); T.ok('control: without the gift they have gut rot', (v.sick[id] || {}).name === 'gut rot');
  cup(() => id2, 2); T.ok('the second depth clears it from someone beside them', !v.sick[id2] && paid().length === 1 && v.npcGifts[id].purify.xp === 1, JSON.stringify(v.sick));
  cup(() => id2, 1); T.ok('control: the first depth does not', (v.sick[id2] || {}).name === 'gut rot' && !paid().length && !v.npcGifts[id].purify.xp);
  fresh(1, 400, 0); G.bodyLoad(id, 'water').load = 0.5; night(); T.ok('a cup that would have done no harm costs nothing and teaches nothing', !paid().length && !v.npcGifts[id].purify.xp);

  T.section('Poison in someone');
  const ill = who => { v.sick[who] = { name: 'poisoned (toxin)', daysLeft: 4, severity: 2 }; };
  fresh(1, 0, 0); ill(id); G.purifyDay(); T.ok('a villager clears it from themselves', !v.sick[id] && paid().length === 1);
  fresh(1, 0, 0); ill(id2); G.purifyDay(); T.ok('not from another, at the first depth', !!v.sick[id2] && !paid().length);
  fresh(2, 0, 0); ill(id2); G.purifyDay(); T.ok('from another at the second', !v.sick[id2] && paid().length === 1);
  fresh(2, 0, 0); v.sick[id2] = { name: 'wound fever', daysLeft: 4, severity: 2 }; G.purifyDay(); T.ok('a fever is not poison', !!v.sick[id2] && !paid().length);

  T.section('On the road');
  const road = level => { fresh(level, 0, 0); v.party = [id]; s.water = [{ quality: 'risky', source: 'creek' }, { quality: 'risky', source: 'creek' }, { quality: 'risky', source: 'works', chemical: true }]; };
  road(2); G.purifyDay(); T.ok('a friend clears the creek water you carry, not the chemical kind', s.water.filter(b => b.quality === 'clean').length === 2 && s.water[2].quality === 'risky' && paid().length === 1);
  road(1); G.purifyDay(); T.ok('control: not at the first depth', s.water.every(b => b.quality === 'risky') && !paid().length);
  road(2); s.water.push({ quality: 'clean' }); G.purifyDay(); T.ok('with clean water still in the pack they leave it be', !paid().length);

  T.section('The bearer, one press');
  const kcal = () => { const k = s.kcal; const a = press(); return { a, cost: k - s.kcal }; };
  fresh(1, 90, 0, 'p'); s.water = [{ quality: 'risky' }]; ill(id); { const r = kcal(); T.ok('the first depth reaches only themselves', !r.a.available && r.cost === 0 && !!v.sick[id]); }
  fresh(2, 90, 0, 'p'); s.water = [{ quality: 'risky' }]; ill(id); { const r = kcal();
    T.ok('the second: a friend and the bottles in one use, for one price', r.a.available && !v.sick[id] && s.water[0].quality === 'clean' && r.cost === G.abilityKcalCost('purify') && v.water.dirty === 90, JSON.stringify([r.cost, v.water]));
    T.ok('and the button said what it would do', /creek water you carry/.test(r.a.desc) && !/cistern/.test(r.a.desc), r.a.desc); }
  fresh(3, 90, 0, 'p'); { const r = kcal(); T.ok('the third: a cartload in the cistern too', r.a.available && v.water.dirty === 30 && v.water.clean === 60, JSON.stringify(v.water));
    G.applyStatus('scholar', 'poison', { source: 'the toad' }); T.ok('and no poison takes hold again before dawn', !G.hasStatus('scholar', 'poison') && !s.poisons.length);
    s.day++; G.applyStatus('scholar', 'poison', { source: 'the toad' }); T.ok('control: the next day it does', G.hasStatus('scholar', 'poison'));
    said = []; press(); T.ok('clearing it says nothing of charcoal', !G.hasStatus('scholar', 'poison') && !said.some(x => /charcoal/i.test(x)), said.join(' | ')); }

  // Creek water in the bearer: what a villager's first depth does for itself.
  const ledger = () => [s.health, s.kcal, (s.abilities[0] || {}).xp || 0];
  const drink = (level, bottle) => { fresh(level, 90, 0, 'p'); s.hydration = 20; s.health = 80; G.bodyLoad('scholar', 'water').load = 0.95;
    if (bottle) { s.water = [Object.assign({ quality: 'risky', source: 'creek' }, bottle)]; G.drinkWater(); } else G.drinkCisternCreek(); };
  G.playerAtHaven = () => true; G.pantryInReach = () => true;
  drink(1); { const was = G.hasStatus('scholar', 'gutrot'), [hp, k, xp] = ledger(), r = kcal(), now = ledger();
    T.ok('creek water from the cistern makes them sick, and the first depth takes it out', was && r.a.available && !G.hasStatus('scholar', 'gutrot'), JSON.stringify([was, r.a]));
    T.ok('with the health it took, for one price, and it teaches them once', now[0] === hp + 5 && r.cost === G.abilityKcalCost('purify') && now[2] === xp + 1, JSON.stringify([[hp, k, xp], now]));
    T.ok('the button said so', /creek water in you/.test(r.a.desc) && !/poison/.test(r.a.desc), r.a.desc); }
  drink(1, {}); { press(); T.ok('from a bottle the same', !G.hasStatus('scholar', 'gutrot')); }
  drink(0); T.ok('control: without the gift they stay sick', G.hasStatus('scholar', 'gutrot') && !press());
  drink(1, { chemical: true }); { const r = kcal(); T.ok('not the chemical kind', G.hasStatus('scholar', 'gutrot') && !r.a.available && r.cost === 0); }
  drink(1); s.day++; { const r = kcal(); T.ok('nor the day after, when it has taken hold', G.hasStatus('scholar', 'gutrot') && !r.a.available && r.cost === 0); }
  drink(1); s.purifyDay = s.day; T.ok('nor twice in a day', !press().available);
  const nurse = level => { fresh(level, 400, 0, 'p'); G.bodyLoad(id, 'water').load = 0.95; night(); return !!v.sick[id]; };
  { const was = nurse(2), r = kcal(); T.ok('the second depth takes it out of someone beside them', was && r.a.available && !v.sick[id] && /creek water in /.test(r.a.desc), r.a.desc); }
  fresh(2, 400, 0, 'p'); G.bodyLoad(id, 'water').load = 0.95; G.endDay(); { const was = (v.sick[id] || {}).name, r = kcal(); T.ok("and in the morning after the game's own night", was === 'gut rot' && r.a.available && !v.sick[id], JSON.stringify([was, r.a.why, v.sick[id]])); }
  { const was = nurse(1), r = kcal(); T.ok('control: the first does not', was && !r.a.available && !!v.sick[id]); }
  { nurse(2); s.day += 2; T.ok('nor the second, a day late', !press().available); }

  T.section('Growth is announced where it gives something');
  T.ok('both depths, for the bearer and a villager', [2, 3].every(l => G.giftDepthGives('purify', l) && G.giftDepthGives('purify', l, id)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
