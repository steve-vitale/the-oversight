'use strict';
// test-villager-magic.js: what a villager's held magic does to the food work,
// water, meals, healing, road and hearth they already have, through the one
// reader the player's cards use (src/js/villager-magic.js). Every part has a
// failing control: the same day without the card.
// Usage: node scripts/godpath/test-villager-magic.js   (SEED=n)
const K = require('./lib'), T = K.reporter('villager-magic');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const vid = (v.roster || []).find(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a living villager', !!vid);
  if (!vid) return T.done();
  v.npcAbilities = v.npcAbilities || {}; v.npcSynergies = v.npcSynergies || {};
  // Only this person holds anything, so nobody else's gift is read by mistake.
  const hold = (ids, syn) => { v.npcAbilities = { [vid]: ids || [] }; v.npcSynergies = { [vid]: syn || [] }; };
  const did = []; const effect = G.villagerAbilityEffect;
  G.villagerAbilityEffect = function (who, id, d) { did.push({ who, id, d }); return effect.apply(this, arguments); };

  T.section('one price: magic is paid for in food, by the player\'s rule');
  hold([]);
  T.ok('control: no magic, no price', G.magicPrice(vid) === 0 && G.magicBody(vid, 2000) === 2000);
  hold(['chitin_skin', 'fear_aura']);
  T.ok('a villager\'s price is the cards\' own daily cost, added up', G.magicPrice(vid) === 250, String(G.magicPrice(vid)));
  T.ok('...and it is in what they need to eat', G.magicBody(vid, 2000) === 2250, String(G.magicBody(vid, 2000)));
  {
    const keep = G.state.scholar.abilities;
    G.state.scholar.abilities = [{ id: 'chitin_skin' }, { id: 'fear_aura' }];
    T.ok('the player holding the same cards pays the same', G.magicPrice(G.villagerId) - 0 === G.metabolicDaily() && G.metabolicDaily() >= 250);
    G.state.scholar.abilities = keep;
  }
  {
    // the real meal: the same person on the same day, with and without it
    const p = G.getPerson(vid), n = G.npcNeeds(vid), calls = [];
    const body = G.magicBody;
    G.magicBody = function (w, need) { const r = body.apply(this, arguments); calls.push([w, need, r]); return r; };
    n.hunger = 40;
    G.villagerMealDay(vid, p, v, { cookId: null });
    G.magicBody = body;
    T.ok('the evening meal asks it (called from the game)', calls.some(c => c[0] === vid && c[2] - c[1] === 250), JSON.stringify(calls));
  }
  T.ok('a card\'s price is read when someone decides on it: a second stomach is worth less than the same card free',
    (() => { const o = { know: 3, noTarget: true }; hold([]); const a = G.buildScore(vid, 'extra_stomach', o); const c = G.data.abilities.find(x => x.id === 'extra_stomach'); const f = c.metabolic; c.metabolic = { daily: 0 }; G.data.abilities = G.data.abilities.slice(); const b = G.buildScore(vid, 'extra_stomach', o); c.metabolic = f; G.data.abilities = G.data.abilities.slice(); return b > 0 && b - a >= 1; })());

  T.section('food work and water');
  const P = v.px ?? 4, Q = v.py ?? 4;
  const trip = (role, roll) => { G.state.causeTally = {}; const t = G.tileAt(P + 1, Q); if (t && t.maxStock > 0) t.stock = t.maxStock; return G.foodTripCatch(vid, { nx: P + 1, ny: Q, role }, 2, roll == null ? 0.5 : roll).kcal; };
  hold([]); G.vbrainForageYield = () => 400;
  const plain = trip('gather');
  hold(['green_thumb']); did.length = 0;
  const thumb = trip('gather');
  T.ok('green_thumb brings half again from the same ground', plain > 0 && Math.abs(thumb / plain - 1.5) < 0.02, JSON.stringify({ plain, thumb }));
  T.ok('...and it is on record as theirs', did.some(x => x.who === vid && x.id === 'green_thumb' && x.d.kcal > 0));
  T.ok('...and they lean to gathering', (() => { const a = G.foodRoleLean(vid).gather; hold([]); const b = G.foodRoleLean(vid).gather; return a > b || b === 0; })());
  hold(['green_thumb', 'photosynthesis'], ['sun_garden']);
  T.ok('a pairing is worth more than the card alone (sun_garden x1.25 on top)', Math.abs(trip('gather') / plain - 1.875) < 0.03);
  hold(['squirrel_friend']);
  { const got = []; G.state.causeTally = {}; for (let i = 0; i < 8; i++) got.push(G.magicWork(vid, 'gather').gift > 0 ? 1 : 0);
    T.ok('gifts come as the card says, one trip in four, with no draw', got.reduce((a, b) => a + b, 0) === 2, got.join('')); }
  hold(['bloodhound']);
  T.ok('a hunter\'s nose finds more game', Math.abs(G.magicWork(vid, 'hunt').mult - 1.3) < 1e-9);
  T.ok('...and does nothing for gathering', G.magicWork(vid, 'gather').mult === 1);
  const cis = () => { v.water = { clean: 0, dirty: 5 }; v.away = {}; v.party = []; return G.magicWater(); };
  G.state.weather = 'rain'; hold(['rain_dancer']);
  T.ok('rain on Haven: the dancer catches the card\'s litre', cis().rain === 1);
  T.ok('...not while they are away', (() => { v.water = { clean: 0, dirty: 5 }; v.away = { [vid]: { purpose: 'forage' } }; const r = G.magicWater().rain; v.away = {}; return r === 0; })());
  G.state.weather = 'clear';
  T.ok('...and not under a clear sky', cis().rain === 0);
  hold(['symbiote']);
  T.ok('a gut-tenant cleans the card\'s litre from the dirty side', cis().cleaned === 1 && v.water.dirty === 4 && v.water.clean === 1);
  hold([]);
  T.ok('control: nobody\'s magic, the cistern does not move', (() => { const r = cis(); return !r.rain && !r.cleaned && v.water.dirty === 5; })());
  T.ok('the player\'s own forage carries the card\'s number once', G.data.abilities.find(a => a.id === 'green_thumb').modifiers.filter(m => m.target === 'forage.yield').length === 1 && !/thumbLvl >= 1 \? 1\.5/.test(K.readSrc('src/js/game.js')));

  T.section('the body and healing');
  G.state.weather = 'clear'; v.npcReserve = {};
  const fnd = G.havenFoodNeed; let short = 0.3; G.havenFoodNeed = () => short;
  hold(['photosynthesis']);
  T.ok('sun: three daylight parts at the card\'s 100, less the card\'s 150', G.magicBody(vid, 2000) === 1850, String(G.magicBody(vid, 2000)));
  hold(['cold_blooded']);
  T.ok('a warm day saves nothing and still costs', G.magicBody(vid, 2000) === 2025);
  G.state.weather = 'cold';
  T.ok('a cold day saves a fifth', G.magicBody(vid, 2000) === 1625, String(G.magicBody(vid, 2000)));
  G.state.weather = 'clear';
  hold(['deep_reserves']); v.npcReserve = {};
  short = 0; const fill = G.magicBody(vid, 2000), banked = v.npcReserve[vid];
  short = 0.8; const lean = G.magicBody(vid, 2000);
  T.ok('full stores: they eat ahead, and the extra is really eaten', fill === 4150 && banked === 2000, JSON.stringify({ fill, banked }));
  T.ok('thin stores: they live on it and leave the bins', lean === 150 && v.npcReserve[vid] === 0, JSON.stringify({ lean, left: v.npcReserve[vid] }));
  T.ok('...until it is gone: nothing comes from nowhere', G.magicBody(vid, 2000) === 2150);
  G.havenFoodNeed = fnd;
  hold([]); const patch = G.healerPatch(vid);
  hold(['the_touch']); did.length = 0;
  T.ok('the_touch closes more of the hurt', G.healerPatch(vid) === Math.round(patch * 1.3), JSON.stringify({ patch, now: G.healerPatch(vid) }));
  T.ok('...on record', did.some(x => x.id === 'the_touch' && x.d.hp > 0));
  {
    // what the bearer KNOWS of wounds is already in the patch; the reader adds only their magic
    const cx = G.state.codex.skills = G.state.codex.skills || {}, keep = cx.wound_care;
    delete cx.wound_care; const plain = G.healerPatch(G.villagerId);
    cx.wound_care = { level: 2, learnedDay: 1, via: 'test' }; const known = G.healerPatch(G.villagerId);
    T.ok('the bearer\'s knowledge of wounds counts once, not again as magic', known - plain === 5 && G.magicTarget(G.villagerId, 'healing.amount', 15) === 15, JSON.stringify({ plain, known }));
    if (keep) cx.wound_care = keep; else delete cx.wound_care;
  }

  T.section('someone hungry lets a gift lie');
  {
    const tier = G.villageFoodTier, day = G.state.scholar.day; const set = t => { G.villageFoodTier = () => t; v.npcRest = null; };
    const costly = G.data.abilities.filter(a => a.lane !== 'skill' && ((a.metabolic || {}).daily || 0) > 0);
    const heal = costly.find(a => (a.modifiers || []).some(m => m.target === 'healing.amount' && !m.condition)) || costly.find(a => a.id === 'night_eyes');
    hold([heal.id]); set('secure'); const paid = G.magicPrice(vid), on = G.magicTarget(vid, heal.modifiers[0].target, 10);
    set('starving'); const free = G.magicPrice(vid), off = G.magicTarget(vid, heal.modifiers[0].target, 10);
    T.ok('with under a day of food the gift costs nothing and does nothing', paid > 0 && free === 0 && off === 10, JSON.stringify({ id: heal.id, paid, on, free, off }));
    G.villageFoodTier = () => 'secure';
    T.ok('it stays as it was settled for the day, then comes back', G.magicPrice(vid) === 0 && (G.state.scholar.day = day + 1, G.magicPrice(vid) === paid)); G.state.scholar.day = day;
    hold(['green_thumb']); set('starving');
    T.ok('control: a gift that brings food in is kept up, and paid for', G.magicPrice(vid) === 50 && G.magicTarget(vid, 'forage.yield', 1) > 1, String(G.magicPrice(vid)));
    G.villageFoodTier = tier; v.npcRest = null;
  }
  {
    // the player, by the same rule, on their own body
    const s = G.state.scholar, was = { ab: s.abilities, bg: s.backgroundAbilities, kcal: s.kcal };
    const own = ids => { s.abilities = ids.map(id => ({ id, name: id, level: 1, xp: 0 })); s.backgroundAbilities = []; s.giftRest = false; G.recomputeActiveSynergies(); };
    const say = G.say, said = []; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
    const quiet = () => said.filter(t => /lies still/.test(t)).length, woke = () => said.filter(t => /turns over and wakes/.test(t)).length;
    own(['chitin_skin', 'night_eyes', 'green_thumb']);
    const all = G.metabolicDaily(), hard = G.modTarget('armor.flat', 0);
    s.day = 20; s.giftRestDay = 0; s.kcal = 499; const thin = G.settleGifts(true);
    T.ok('starving, the player\'s gift costs nothing and does nothing', thin && all === 230 && G.metabolicDaily() === 50 && hard > 0 && G.modTarget('armor.flat', 0) === 0 && G.magicTarget(G.villagerId, 'armor.flat', 0) === 0, JSON.stringify({ all, now: G.metabolicDaily(), hard }));
    T.ok('...nor what it does without a number', G.hasAbility('night_eyes') && !G.seesDark());
    T.ok('control: a gift that finds food is kept up', G.modTarget('forage.yield', 1) > 1);
    G.settleGifts(true);
    T.ok('it is said once, when it starts, and nothing was taken', quiet() === 1 && woke() === 0 && s.kcal === 499, JSON.stringify(said));
    s.kcal = 1500; G.settleGifts();
    T.ok('a meal at noon wakes it, and it takes the day\'s price then: 180', s.kcal === 1320 && G.metabolicDaily() === 230 && G.modTarget('armor.flat', 0) === hard && G.seesDark() && woke() === 1, JSON.stringify({ kcal: s.kcal, said }));
    G.settleGifts(); G.settleGifts();
    T.ok('...once a day', s.kcal === 1320);
    s.day = 21; s.kcal = 200; G.settleGifts(true); s.kcal = 900; G.settleGifts();
    T.ok('hungry at dawn and fed at noon, day after day, is paid for every day and not told again', s.kcal === 720 && !s.giftRest && quiet() === 1 && woke() === 1, JSON.stringify({ kcal: s.kcal, said }));
    s.day = 22; s.kcal = 2000; G.settleGifts(true);
    T.ok('fed at dawn it is paid for at dawn', s.kcal === 1820 && !s.giftRest);
    T.ok('no name and no number in either line', !said.some(t => /[0-9]|chitin|night.eyes|kcal/i.test(t)), JSON.stringify(said));
    own(['green_thumb']); s.kcal = 100; said.length = 0;
    T.ok('someone whose only gift finds food is told nothing', !G.settleGifts(true) && !said.length);
    own(['time_skip']); s.kcal = 100; G.settleGifts(true); // pressed by choice: still theirs
    T.ok('a power pressed by choice is still offered', G.metabolicDaily() === 0 && !!G.hasAbility('time_skip'));
    // the real night: the day's end settles it after the meal
    G.say = say; s.abilities = was.ab; s.backgroundAbilities = was.bg; s.kcal = was.kcal; s.health = 100; s.giftRest = false; G.recomputeActiveSynergies();
  }

  T.section('the road');
  hold([]); const w0 = G.waterCarryL(vid, 1), s0 = G.magicLoad(vid, 0.6);
  hold(['hollow_bones']);
  T.ok('a lighter back brings more water home', G.waterCarryL(vid, 1) > w0, JSON.stringify([w0, G.waterCarryL(vid, 1)]));
  T.ok('...and more of the carcass', s0 === 0.6 && G.magicLoad(vid, 0.6) > 0.8);
  hold(['second_skin']);
  T.ok('an easier mile leaves more of the day for the work', Math.abs(G.magicWork(vid, 'gather').mult - 1 / 0.85) < 1e-9);

  T.section('the hearth');
  v.away = {}; v.party = [];
  hold([]); const logs = G.havenHearthBurn().logs;
  hold(['pyrokinesis']);
  T.ok('a fire-tender at Haven keeps the same fire on less wood', Math.abs(G.havenHearthBurn().logs - logs / 1.25) < 1e-9 && G.havenHearthBurn().heat > 0);
  v.away = { [vid]: { purpose: 'forage' } };
  T.ok('...only while they are there', G.havenHearthBurn().logs === logs);
  v.away = {};
  G.villagerAbilityEffect = effect;

  T.section('the real dawn');
  {
    const s = G.state.scholar, own = ids => { s.abilities = ids.map(id => ({ id, name: id, level: 1, xp: 0 })); s.backgroundAbilities = []; s.giftRest = false; G.recomputeActiveSynergies(); };
    const say = G.say, said = []; G.say = function (x) { said.push(String(x)); return say.apply(this, arguments); };
    const quiet = () => said.filter(x => /lies still/.test(x)).length;
    {
      // two real mornings, the same but for the gift: its price is really taken
      const meal = G.villageMeal, morning = async ids => { own(ids); s.kcal = 4000; s.health = 100; await G.endDay(); return s.kcal; };
      G.villageMeal = () => {}; 
      const took = []; const sg = G.settleGifts; G.settleGifts = function (d) { const b = s.kcal, r = sg.apply(this, arguments); if (d) took.push(b - s.kcal); return r; };
      await morning([]); await morning(['chitin_skin']);
      G.settleGifts = sg; G.villageMeal = meal;
      T.ok('a fed body pays the card\'s price at the day\'s end, once', took.length === 2 && took[0] === 0 && took[1] === 150, JSON.stringify(took));
    }
    s.day += 5;
    own(['chitin_skin']); s.kcal = -4000; s.health = 100; said.length = 0;
    const meal = G.villageMeal; G.villageMeal = () => {}; // nothing in the bowl this morning
    await G.endDay(); G.villageMeal = meal;
    T.ok('the day\'s end does this by itself', !!s.giftRest === (s.kcal < 500) && s.giftRest && quiet() === 1, JSON.stringify({ kcal: s.kcal, rest: s.giftRest }));
    G.say = say;
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
