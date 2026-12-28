#!/usr/bin/env node
// test-feed-ability.js: Feed it (agent decision on parked Q29, 2026-12-16;
// Steve 2026-12-15: "Places that find a great food solution gain quite a
// bit of power whether they are physical or magic build." and the power
// test "does this let you skip dinner?"). On the real engine:
// 1. At Haven with fresh food above the plenty line, the bearer can feed a
//    held ability a level; the food comes from the pantry, not their body,
//    and the ability rises exactly one level.
// 2. Once a day per person.
// 3. Below the plenty line (or away from Haven, or hungry) nothing feeds.
// 4. Winter first: with a hard season ahead the pantry feeds nobody until
//    what is put by covers the lean reserve.
// 5. A keeper feeds their growth from their own store above a few days of
//    their own meals (all of it held with a hard season ahead); Haven's
//    pantry is not touched. A sharer feeds from the pantry's plenty.
// 6. At night the pantry feeds every resident whose own gate allows it while
//    the plenty line holds; the line, not a count, stops it (2026-12-28).
// 8. A villager's food can deepen a gift of theirs by the same rule and prices.
// 7. The state survives a save's JSON round trip (fed today stays fed).
// Each claim is broken by a mutant in scripts/mutants.json (feed-*).
// Usage: node scripts/test-feed-ability.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, F = G.data.tracks.feed;
  ok('Feed it is data: step prices, the plenty line, the lean reserve', F && F.abilityStepKcal && F.abilityStepKcal['1'] > 0 && F.plentyDays > 0 && F.leanReserveDays > 0);
  const day = () => s.day || 0;
  // A plentiful Haven: 30 000 kcal fresh, Haven eats 1 500 a day.
  const plenty = (kcal) => {
    v.pantry = []; v._surplusRemainder = 0;
    if (kcal > 0) G.stockPantry(kcal, 'Stored food');
    v.eatHistory = [1500, 1500, 1500]; v.burnHistory = [1500, 1500, 1500];
    G.progState().hungryStreak = 0;
  };
  const noWinter = () => { G.hardSeasonAhead = () => null; };
  const realHard = G.hardSeasonAhead;
  noWinter();
  v.fedDay = {};
  s.abilities = s.abilities || [];
  if (!s.abilities.length) s.abilities.push({ id: 'test_ability', name: 'Test Ability', level: 1, xp: 0 });
  const ab = s.abilities.find(a => !a.latent && (a.level || 1) < 3);
  ab.level = 1; ab.xp = 0;
  s.kcal = Math.max(1500, s.kcal || 0);
  G.playerAtHaven = () => true;

  // 1. The bearer feeds a held ability from the pantry's plenty.
  plenty(30000);
  const g = G.feedGate('player');
  ok('plenty at Haven: the bearer may feed', g.ok && g.from === 'pantry' && g.room > 0, JSON.stringify(g));
  const opt = G.feedOptions('player').find(o => o.id === ab.id);
  ok('one step of a level-1 ability costs abilityStepKcal[1]', opt && opt.kcal === F.abilityStepKcal['1'], JSON.stringify(opt));
  const p0 = G.pantryKcal(), k0 = s.kcal;
  const r = await quietLog(() => G.feedIt('player', ab.id));
  const p1 = G.pantryKcal();
  ok('feeding works', r && r.ok, JSON.stringify(r));
  ok('the ability rises exactly one level', ab.level === 2, String(ab.level));
  ok('the pantry pays the price', Math.abs((p0 - p1) - F.abilityStepKcal['1']) <= 200, JSON.stringify({ p0, p1 }));
  ok('not the bearer\'s own body (no dinner skipped)', s.kcal === k0, JSON.stringify({ k0, k: s.kcal }));

  // 2. Once a day.
  const r2 = await quietLog(() => G.feedIt('player', ab.id));
  ok('once a day per person', !r2.ok && ab.level === 2, JSON.stringify(r2));

  // 3. Below the plenty line, away from Haven, or hungry: nothing feeds.
  v.fedDay = {};
  plenty(F.plentyDays * 1500 + 500);
  const gLine = G.feedGate('player');
  ok('only food above the plenty line is spare', !gLine.ok || gLine.room <= 600, JSON.stringify(gLine));
  ok('so a step costing more than that is refused', !(await quietLog(() => G.feedIt('player', ab.id))).ok && ab.level === 2);
  plenty(F.plentyDays * 1500 - 500);
  ok('under the plenty line nothing feeds', !G.feedGate('player').ok);
  plenty(30000);
  G.playerAtHaven = () => false;
  ok('only at Haven', !G.feedGate('player').ok);
  G.playerAtHaven = () => true;
  G.progState().hungryStreak = 5;
  ok('never during a hunger stretch', !G.feedGate('player').ok, JSON.stringify(G.feedGate('player')));
  G.progState().hungryStreak = 0;

  // 4. Winter first.
  G.hardSeasonAhead = () => ({ inDays: 5, food: 0.8, from: 1.3 });
  plenty(30000);
  ok('a hard season ahead with nothing put by: no feeding', !G.feedGate('player').ok, JSON.stringify(G.feedGate('player')));
  v.pantry.push({ name: 'Smoked meat', kcalEach: 500, units: Math.ceil(F.leanReserveDays * 1500 / 500) + 2, foodKind: 'meat', foodState: 'preserved', spoilDay: day() + 60, safe: true, kg: 0.2 });
  ok('with the lean reserve put by, the plenty feeds again', G.feedGate('player').ok, JSON.stringify({ g: G.feedGate('player'), pres: G.pantryPreservedKcal() }));
  noWinter();

  // 5. A keeper feeds from their own store; a sharer from the plenty.
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const kid = ids[0], sid = ids[1];
  const keeper = G.getPerson(kid), sharer = G.getPerson(sid);
  keeper.personality.sharing = 'hoarder'; sharer.personality.sharing = G.data.characterGen.sharingPot.pot[0];
  v.trust = v.trust || {}; v.trust[kid] = 80; v.trust[sid] = 80;
  v.away = {};
  const needs = id => { const n = G.npcNeeds(id); if (n) n.hunger = 10; };
  needs(kid); needs(sid);
  v.ownStores = {}; v.ownRemainder = {};
  G.ownStoreAdd(kid, 3000, G.catchKindNamed('meat'));
  ok('a keeper keeps ownKeepDays of their own meals back', !G.feedGate(kid).ok, JSON.stringify({ g: G.feedGate(kid), own: G.ownStoreKcal(kid) }));
  G.ownStoreAdd(kid, 15000, G.catchKindNamed('meat'));
  G.hardSeasonAhead = () => ({ inDays: 5, food: 0.8, from: 1.3 });
  ok('and holds all of it with a hard season ahead', !G.feedGate(kid).ok, JSON.stringify(G.feedGate(kid)));
  noWinter();
  const realLevel = G.havenHungerLevel;
  G.havenHungerLevel = () => 1;
  ok('and spends none of it on growth while Haven goes hungry', !G.feedGate(kid).ok, JSON.stringify(G.feedGate(kid)));
  G.havenHungerLevel = realLevel;
  plenty(1500 * 4);
  ok('and grows from it only in a Haven of plenty (4 fresh days, under the plenty line)', G.havenHungerLevel() === 0 && !G.feedGate(kid).ok, JSON.stringify({ lvl: G.havenHungerLevel(), g: G.feedGate(kid) }));
  plenty(30000);
  const trackOpt = G.feedOptions(kid)[0];
  ok('a villager may feed their build track', trackOpt && trackOpt.kind === 'track' && trackOpt.kcal === F.trackStepKcal, JSON.stringify(trackOpt));
  const xp0 = (G.npcXp(kid) || {})[trackOpt.id] || 0;
  const own0 = G.ownStoreKcal(kid), pk0 = G.pantryKcal();
  const rk = await quietLog(() => G.feedIt(kid, trackOpt.id));
  ok('a keeper feeds from their own store', rk.ok && rk.from === 'own' && own0 - G.ownStoreKcal(kid) >= F.trackStepKcal * 0.9, JSON.stringify({ rk, own0, own1: G.ownStoreKcal(kid) }));
  ok('and Haven\'s pantry is not touched', G.pantryKcal() === pk0, JSON.stringify({ pk0, pk1: G.pantryKcal() }));
  ok('their track grows by trackStepXp', ((G.npcXp(kid) || {})[trackOpt.id] || 0) - xp0 === F.trackStepXp, JSON.stringify({ xp0, xp1: (G.npcXp(kid) || {})[trackOpt.id] }));
  v.ownStores = {};
  v.fedDay = {};
  ok('a keeper with nothing kept cannot feed from Haven', !G.feedGate(kid).ok, JSON.stringify(G.feedGate(kid)));
  const gs = G.feedGate(sid);
  ok('a sharer feeds from the pantry\'s plenty', gs.ok && gs.from === 'pantry', JSON.stringify(gs));

  // 6. At night the pantry feeds every resident whose own gate allows it,
  // while the plenty line holds (the lead 2026-12-28: no flat one-a-night count).
  v.fedDay = {}; v.ownStores = {};
  for (const id of ids) { const p = G.getPerson(id); p.personality.sharing = G.data.characterGen.sharingPot.pot[0]; v.trust[id] = 80; needs(id); }
  ok('Feed it has no flat per-night count in its data', !('pantryPerNight' in F));
  plenty(60000);
  const pkN = G.pantryKcal();
  const nFed = await quietLog(() => G.villageFeedTick());
  ok('with plenty for all, more than one resident is fed in one night: every one whose gate allows it', ids.length > 1 && nFed === ids.length && ids.every(id => v.fedDay[id] === day()), JSON.stringify({ nFed, residents: ids.length, drawn: pkN - G.pantryKcal() }));
  ok('each of them paid once, from the stores', pkN - G.pantryKcal() >= nFed * F.trackStepKcal * 0.9 && pkN - G.pantryKcal() <= nFed * F.abilityStepKcal['2'] + 200, JSON.stringify({ nFed, drawn: pkN - G.pantryKcal() }));
  // The plenty line still stops it: room above the line for two steps only.
  v.fedDay = {};
  const line = F.plentyDays * 1500;
  plenty(line + 2 * F.trackStepKcal + 600);
  for (const id of ids) { v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[id] = []; }
  const nTwo = await quietLog(() => G.villageFeedTick());
  ok('room above the plenty line for two steps feeds two, and the line stops the rest', ids.length > 2 && nTwo === 2 && ids.filter(id => v.fedDay[id] === day()).length === 2, JSON.stringify({ nTwo, residents: ids.length }));
  ok('and the fresh food left stays on the plenty line', G.pantryFreshKcal() >= line, JSON.stringify({ fresh: G.pantryFreshKcal(), line }));
  ok('control: under the plenty line nobody is fed at night', (v.fedDay = {}, plenty(line - 500), (await quietLog(() => G.villageFeedTick())) === 0));

  // 8. A villager's food deepens a gift, at the bearer's own prices.
  {
    for (const id of ids) { v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[id] = []; }
    v.npcGifts = {}; v.fedDay = {}; v.ownStores = {}; plenty(60000);
    v.npcAbilities[sid] = ['night_eyes', 'cornucopia'];
    G.practiceGift(sid, 'cornucopia', 1, 'food');
    const names = () => G.feedOptions(sid).map(o => o.kind === 'track' ? 'trade' : o.id).join(' ');
    ok('a villager wants the gift they use fed first, then their trade, then one they never used', names() === 'cornucopia trade night_eyes', names());
    const o1 = G.feedOptions(sid)[0], was = G.pantryKcal();
    ok('it costs them what it costs the bearer', o1.kcal === F.abilityStepKcal['1'], JSON.stringify(o1));
    const f1 = await quietLog(() => G.feedIt(sid, 'cornucopia'));
    ok('fed, it goes one step deeper and the stores pay', f1.ok && G.npcAbilityLevel(sid, 'cornucopia') === 2 && Math.abs(was - G.pantryKcal() - o1.kcal) <= 200, JSON.stringify([f1, G.npcAbilityLevel(sid, 'cornucopia'), was - G.pantryKcal()]));
    ok('once a day, like anyone', !(await quietLog(() => G.feedIt(sid, 'cornucopia'))).ok && G.npcAbilityLevel(sid, 'cornucopia') === 2);
    ok('the next step costs the bearer\'s next price', G.feedOptions(sid)[0].kcal === F.abilityStepKcal['2'], JSON.stringify(G.feedOptions(sid)[0]));
    v.fedDay = {}; plenty(F.plentyDays * 1500 - 500);
    ok('control: with the stores under the plenty line it stays as it was', !(await quietLog(() => G.feedIt(sid, 'cornucopia'))).ok && G.npcAbilityLevel(sid, 'cornucopia') === 2);
    // The night's own feeding, with nobody pressing anything.
    v.fedDay = {}; plenty(60000); await quietLog(() => G.villageFeedTick());
    const deep = () => ids.filter(id => G.npcAbilityLevel(id, 'cornucopia') === 3).length;
    for (const id of ids) if (id !== sid) v.npcAbilities[id] = [];
    for (let i = 0; i < ids.length + 1 && !deep(); i++) { v.fedDay = {}; for (const id of ids) if (id !== sid) v.fedDay[id] = day(); plenty(60000); await quietLog(() => G.villageFeedTick()); }
    ok('Haven\'s evening plenty does it without being asked, down to the bottom', deep() === 1, String(G.npcAbilityLevel(sid, 'cornucopia')));
    ok('and at the bottom there is nothing left of it to feed', !G.feedOptions(sid).some(o => o.id === 'cornucopia'), names());
    v.fedDay = {}; plenty(60000); v.npcAbilities[sid] = []; v.npcGifts = {};
    ok('someone with no gift still feeds their trade', names() === 'trade');
  }

  // 7. Save and load.
  G.hardSeasonAhead = realHard;
  v.ownStores = {}; G.ownStoreAdd(kid, 3000, G.catchKindNamed('fish'));
  const storeBefore = G.ownStoreKcal(kid);
  v.fedDay = { player: day() };
  // a save is JSON.stringify of the state (engine/state.js save/load)
  G.state = JSON.parse(JSON.stringify(G.state));
  const v2 = G.state.village;
  ok('a keeper\'s store survives a save', G.ownStoreKcal(kid) === storeBefore && (v2.ownStores[kid] || []).every(i => i.keptBy === kid), JSON.stringify({ storeBefore, after: G.ownStoreKcal(kid) }));
  ok('fed today stays fed after a load', v2.fedDay && v2.fedDay.player === day());

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
