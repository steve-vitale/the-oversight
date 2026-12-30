// @ontology
// system: villager-magic
// description: HELD MAGIC, ONE READER (w6 2026-12-23, agent design; Steve, On parity: "when in doubt we treat them the same way"). What a person's held abilities and found synergies do to a number, asked the same way for the player and for a villager. The numbers are the cards' own (abilities.json, synergies.json modifiers), and the price is the card's own (metabolic.daily). Before this, only fights read a villager's magic: the food, water, body, road and fire cards did nothing in their hands.
// provides:
//   - magicTarget(who, target, base) -> a number after the magic that person holds (their abilities and found synergies, the player's too; what the player knows or wears is not magic and is modTarget's)
//   - villagerMaxHealth(who) -> 100 and what their gifts add to it: where healing stops, and their body in a fight
//   - magicBy(who, target) -> the held abilities and synergies that move that number
//   - magicDid(who, target, data) -> puts on record that a villager's cards changed something
//   - magicFight(who, {foes, allies, first}) -> {strike, taken}: what their pairings do to a blow given and a blow taken; magicFights(who) says whether any do; magicFightTold puts it on record
//   - magicPrice(who) -> kcal a day that person's magic eats (abilities.json metabolic.daily, every held ability, one rule)
//   - magicResting(who) -> true on a day someone lets a gift lie because there is too little food: it costs nothing and does nothing (a gift that brings food in is kept up)
//   - settleGifts(who, ate, need) -> when the day's eating is done: whether they went hungry and their paid gifts that find no food lie still, unpaid, until a day finds them fed; the player is told when it starts and ends
//   - npcAbilityLevel(who, id) -> how deep a villager's held gift has grown (1-3; 0 when not held)
//   - giftWorked(who, work, asks, kind) -> gifts nobody presses learn when they changed what came of a piece of food, water or healing work; giftsThatCounted(who, target, base, read) -> which did; giftFelt(ab, how) -> the bearer feels a gift settle, unnamed and uncounted; giftDepthGives(id, level, who) -> does that depth change what it does, or what it does beside the bearer's other gifts; giftAhead(id, level) -> before a meal is spent on it, what a player may expect of the next step, '' when it will show
//   - giftTaught(who, id, work, kind) -> the day's one lesson from one kind of work, for a gift the caller saw change the result (Cornucopia, Iron Stomach, Harvest Table)
//   - withoutGift(who, id, target, base, ctx) -> what their gifts come to with that one left out; pure
//   - practiceGift(who, id, amount) -> a villager used a gift: it deepens on the bearer's thresholds (game.js advanceAbilityPractice), and is felt, never named
//   - giftsToFeed(who) -> the gifts food could still deepen for a villager, most used first; feedGift(who, id) -> one deepened a step by food
//   - giftUseKind(who, id) -> strike, guard, food or table: what a use was for, read off the moment
//   - noteGiftHow(ab, kind) -> the bearer's gift keeps what it was used for (ab.how), as a villager's record does (rec.how)
//   - giftTurns(who, id, rec) -> the bearer's third-level choice, made by the villager who holds it: what they used it for, their trade, their temperament (evolutions.json leans, leanWeights); no draw
//   - giftEvolution(who, id) -> the evolution a villager's gift has taken, or null; villagerTurned(flag) in a fight -> the villagers up and fighting whose evolution carries that flag
//   - giftTurnsSeen(who) -> the change in them, felt when the bearer is there to see it (a gift's turning or a skill's)
//   - leanPick(who, choices, how) -> {e, score}: the evolution a villager takes from a choice, by leans; no draw
//   - npcSkillTopsOut(vid, sid) -> a villager's human skill at its top by use opens its family's evolution, one per family, theirs by leanPick (state.village.npcSkillEvo)
//   - giftPractice(who, day) -> {rec, n}: the gift they used most that day, for a full plate to grow (foodStore.js wellFedPractice)
//   - giftOn(id, who) -> they hold it and it is awake today (for gifts whose work is always on; a power pressed by choice asks hasAbility)
//   - magicWork(who, role) -> {mult, gift}: what magic does to a day of gathering, hunting or fishing
//   - magicWorkDone(who, role, kcal, magic) -> what it added, on record and now and then felt
//   - magicLean(who, role) -> how far a gift tips someone toward a kind of food work
//   - magicWater() -> {rain, cleaned}: rain caught and water cleaned at Haven's cistern this morning
//   - purifyCreek() -> true when creek water made the bearer sick today and it can still be taken out of them; purifyBeside() -> {vid, name, creek}|null: someone beside the bearer who is poisoned, or fell sick last night from creek water; purifyReach() -> what one press of the bearer's Purify could clear now {self, creek, beside, bottles, cistern}; purifyUse() -> does it, one use for all of it
//   - purifyDay() -> villagers with Purify, once a day each: poison in them or (second depth) beside them, the bearer's risky bottles on the road, and (third) the creek water Haven would drink that its fire cannot boil
//   - purifyCup(vid) -> true when a gift took the creek water out of them before it made them sick; the lesson is the gut rot it prevented
//   - purifyHolds(who) -> cleared at the third depth: nothing of the kind takes hold in them until dawn
//   - magicBody(who, need, away) -> what a villager must eat today after their magic and its price
//   - (magicWork reads travel.cost_mult; magicLoad reads carry.weight_mult)
//   - magicHeal(who, hp, {hands}) -> healing after their gifts; with hands (laid on another's wound) the use burns food, and too hungry leaves hp as it was
//   - giftUsePrice(who, target) -> kcal one use of their unpriced gifts for that work burns; giftCanUse(who, target) -> have they the food for it
//   - magicLoad(who, load) -> how much a person brings home in one trip
//   - magicHearthTold(h, logs) -> the hearth's saving on a night it burned: on record, a lesson for whoever tended it, now and then felt; fireTaught(burn) -> the same lesson from the bearer's own fires
//   - magicHearth() -> {vid, mult}: the best fire-tender at Haven, and the part of the wood the hearth then burns
// consumes:
//   - Game.data.abilities, Game.data.synergies, Game.data.plants
//   - scholar.giftRest (written by settleGifts, read by metabolicDaily and engine/modifiers.js)
//   - state.village.npcAbilities, npcGifts, npcSynergies, npcReserve, npcRest, water, away, party, roster, state.weather
//   - _buildOwned, metabolicDaily, tallyCause, villagerAbilityEffect, skillFelt, cisternRoomL, havenFoodNeed, wentHungry, vpOf
// rules:
//   - one_reader: every use asks magicTarget; no ability is named in this file (code: magicTarget)
//   - fuel_is_real: a villager eats for their magic every day, as the player does (code: magicPrice, magicBody)
//   - a_use_burns_food: a gift with no daily price that is laid on another's wound burns the price of a use, bearer and villager alike (code: magicHeal, giftUsePrice)
//   - hungry_people_rest_a_gift: a day on under 60% of what the body needs and a person's paid gifts that bring no food are off until a day finds them fed, price and effect together; villagers and the bearer by the same rule, asked when the day's eating is done (code: settleGifts, magicResting, held, giftOn, engine/modifiers.js giftRests)
//   - no_dice: a chance on a card adds up in the cause tally (code: magicWork)
//   - only_where_it_is: someone away from Haven changes nothing at Haven (code: atHome)
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;
  const _warned = {};
  function warn(msg, e) {
    if (_warned[msg]) return;
    _warned[msg] = true;
    console.warn('[villager-magic] ' + msg + (e ? ': ' + (e.message || e) : ''));
  }
  const isPlayer = (g, who) => who === 'player' || (!!who && who === g.villagerId);
  // THEIR OWN BOOKS (game.js personBooks; Steve 2026-12-30: "Of course other
  // participants in this alien game show have the same opportunities."): a
  // foreign person's gifts are kept on their own fire's record, by the same
  // keys, and read by the same rules as Haven's people's.
  const books = (g, who) => (g.personBooks ? g.personBooks(who) : (g.state && g.state.village)) || {};
  const abroad = (g, who) => !!(g.isForeign && g.isForeign(who));
  // The magic cards by id, read once from the loaded data.
  let _src = null, _cards = null;
  function cards(g) {
    const d = g.data || {};
    if (_src !== d.abilities) {
      _src = d.abilities; _cards = {};
      for (const a of (d.abilities || [])) if (a && a.lane !== 'skill') _cards[a.id] = a;
      for (const c of (d.synergies || [])) if (c) _cards['syn:' + c.id] = c;
    }
    return _cards;
  }
  function held(g, vid) {
    const v = books(g, vid), C = cards(g);
    if (isPlayer(g, vid)) {
      const own = g._buildOwned ? g._buildOwned('player') : [], still = g.magicResting('player');
      return own.map(id => C[id]).filter(c => c && !(still && rests(c))).concat(combos(g, (((g.state || {}).scholar || {}).activeSynergies || []), still));
    }
    const rest = g.magicResting(vid);
    return ((v.npcAbilities || {})[vid] || []).map(id => C[id]).filter(c => c && !(rest && rests(c) && !empty(g, c)))
      .flatMap(c => { const e = turned(g, vid, c.id); return e ? [c, { id: c.id, modifiers: e.modifiers }] : [c]; })
      .concat(skillTurned(g, vid).map(e => ({ id: e.id, modifiers: e.modifiers || [] })))
      .concat(combos(g, ((v.npcSynergies || {})[vid] || []), rest));
  }
  // A person's found combinations as they work now (C37, engine/modifiers.js
  // combinationCard): the family's strength, a day price as an ability's,
  // lying still with their gifts on a hungry day.
  function combos(g, ids, still) {
    const C = cards(g), M = S.modifiers || {};
    return ids.map(id => C['syn:' + id]).filter(Boolean).map(c => M.combinationCard ? M.combinationCard(c) : c).filter(c => !(still && rests(c)));
  }
  // What a villager's skills at their top turned into (npcSkillTopsOut).
  function skillTurned(g, vid) {
    const mine = ((books(g, vid).npcSkillEvo || {})[vid]) || {};
    const all = ((g.data || {}).evolutions || {}).evolutions || [];
    return Object.keys(mine).map(f => all.find(e => e.id === (mine[f] || {}).evo)).filter(Boolean);
  }
  // The evolution on a villager's own record of the gift, whoever asks.
  function turned(g, vid, id) {
    const rec = (((books(g, vid).npcGifts || {})[vid]) || {})[id];
    return rec && rec.evo ? (((g.data || {}).evolutions || {}).evolutions || []).find(e => e.id === rec.evo) || null : null;
  }
  // what they turned into treats others for nothing, bearer or villager
  const treatsFree = (g, who) => isPlayer(g, who) ? !!(g.hasEvoFlag && g.hasEvoFlag('treat_free'))
    : (((books(g, who).npcAbilities || {})[who] || []).some(e => ((g.giftEvolution(who, (e && e.id) || e) || {}).flags || []).includes('treat_free'))
      || skillTurned(g, who).some(e => (e.flags || []).includes('treat_free')));
  const priceOf = c => Number((c.metabolic || {}).daily) || 0;
  // In a villager's hands a gift that does nothing eats nothing.
  const empty = (g, c) => !!(g.villagerGiftEmpty && g.villagerGiftEmpty(c.id));
  // A gift that brings food or water in earns its price on a thin day too.
  const FEEDS = ['forage.yield', 'forage.gift_chance', 'luck.global', 'hunt.find_chance', 'hunt.success', 'fishing.yield', 'body.sun_kcal', 'body.cold_need', 'water.rain_catch', 'water.purify'];
  const feeds = c => (c.modifiers || []).some(m => m && !m.condition && FEEDS.indexOf(m.target) >= 0);
  // A gift that lies still on a hungry day: it has a price and finds no food.
  const rests = c => !!c && c.lane !== 'skill' && priceOf(c) > 0 && !feeds(c);
  if (S.modifiers) S.modifiers.giftRests = rests;
  // One line for going hungry: game.js wentHungry (agent/w5-gift 053f20b311)
  // where it is in; the same 60% until then. Drop the fallback once merged.
  const hungry = (g, ate, need) => g.wentHungry ? g.wentHungry(ate, need) : ate < need * 0.6;
  const modsOn = (card, target) => (card.modifiers || []).filter(m => m && m.target === target && !m.condition);
  // A deepened gift's number: the card's own level scaling (engine/modifiers.js).
  const atLevel = (g, who, card, m) => {
    if (m.scale !== 'level' && !m.at) return m;
    const lv = isPlayer(g, who) ? g.abilityLevel(card.id) : g.npcAbilityLevel(who, card.id);
    return lv > 1 ? Object.assign({}, m, { value: S.modifiers.scaledValue(m, lv) }) : m;
  };
  // Haven can tell a gift has grown in someone; no one can say what it is.
  const GROWN = {
    2: [n => `${n} has stopped flinching at the strange thing in them. It comes when they reach for it now.`,
      n => `Whatever is in ${n}, it has settled. They move like someone who knows where the step is in the dark.`],
    3: [n => `${n} does not reach for it any more. It is there, like a hand is there. People leave them a little more room at the table.`,
      n => `Something in ${n} has gone quiet and very deep. "It isn't getting stronger," they say. "I'm getting out of its way."`],
  };
  const OWN_GROWN = ['You notice you have stopped noticing it. It has been working all day, and you only thought of your hands.',
    'The strange part of you is easier to carry than it was. It leans when you lean.',
    'You wait for the small wrongness that always came with it. It does not come.'];
  // One reached for on purpose, and one fed from the stores.
  // GROWS: the depths at which the code itself does more for a gift, by verb
  // (godpath.js kit, abilities.json actions.do) or by gift. test-growth-felt.js
  // checks this against every place a depth is read.
  // Some of the bearer's pairings ask for a depth (synergies.json minLevel).
  // It counts once they hold the rest of the pairing; a villager's ask for none.
  const opensPairing = (g, id, level) => (g.data.synergies || []).some(y => (y.minLevel || 1) === level && (y.requires_any || [y.requires || []]).some(p => p.includes(id) && p.every(l => {
    const [kind, k] = String(l).includes(':') ? l.split(':') : ['', l], cx = g.state.codex || {};
    return l === id || (kind === 'tech' ? !!(cx.techniques || {})[k] : kind === 'skill' ? !!(cx.skills || {})[k] : kind ? false : g.synergyLegLevel(l) > 0 || (g.state.scholar.synergies || []).includes(l));
  })));
  const GROWS = {
    purify: [2, 3], aegis: [2], wall: [2, 3], pull: [2, 3], push: [2, 3], pack: [2, 3], heal: [2, 3], blink: [2, 3], swap: [2], foresee: [2],
    broadcast: [2, 3], command: [2, 3], empower: [2, 3], guard: [2, 3], bribe: [3], feed_camp: [3],
    battlefield_grace: [2, 3], lifeline: [2, 3], last_rites: [2, 3], misdirection: [2], prophecy: [2], ember_heart: [2, 3],
    cheese_wheel: [2, 3], turncoat: [2, 3], freeze_tag: [2, 3], retribution: [2, 3], trophy_room: [2, 3], nowhere_man: [2, 3],
    back_from_the_brink: [2, 3], rally_aura: [2, 3], sweetener: [2], harvest_table: [2, 3], green_thumb: [2, 3], green_whisper: [2, 3], cornucopia: [2, 3], // the last three: the beds they work (gardenCultivation.js)
  };
  // what a depth changes in a villager's hands only
  const GROWS_THEIRS = { eyes_in_back: [2], translator: [2] };
  const OWN_REACHED = ['You reached for it, and it was already there. You are not sure which of you moved first.',
    'It used to take a breath to find it. You did not take the breath.',
    'Your hands shook afterward, every time. You look down at them now. They are still.',
    'For a moment you could not tell where you stopped. Then it settled, further in than before.',
    'It came when you called, and it came easily, like a word you have finally stopped translating.',
    'It cost what it cost. But it did not fight you, and you notice how long it had been fighting you.'];
  const OWN_FED = ['You eat past full, and past that, and it takes what you give it. It sits warmer in you afterward.',
    'The meal goes somewhere that is not your stomach. When it is gone you feel wide awake, and larger on the inside.',
    'You feed it until it stops asking. In the quiet you can hear how close it is.'];
  const sees = (g, who) => !abroad(g, who) && !!((g.playerAtHaven && g.playerAtHaven()) || (g.tbfight && (g.tbfight.fighters || []).some(f => f.villagerId === who)));
  function atHome(g) {
    const v = (g.state && g.state.village) || {};
    return (v.roster || []).filter(id => {
      if (!id || isPlayer(g, id) || (v.away || {})[id] || (v.party || []).indexOf(id) >= 0) return false;
      const p = g.vpOf ? g.vpOf(id) : null;
      return !!p && !p.dead;
    });
  }
  function nameOf(g, vid) {
    try { return (g.firstRef ? g.firstRef(vid) : null) || g.displayName(vid) || 'Someone'; }
    catch (e) { warn('name', e); return 'Someone'; }
  }
  // What each kind of food work asks the cards (on a base of 1).
  const WORK = {
    gather: ['forage.yield', 'luck.global'],
    hunt: ['hunt.find_chance', 'hunt.success', 'luck.global'],
    fish: ['fishing.yield', 'luck.global'],
  };

  // The pairings' fight numbers, on the player's own terms (abilityActions.js
  // _applyAbilityActionMods, game.js tbStrike).
  const FIGHT = ['combat.vs_beast_damage', 'combat.outnumbered_bonus', 'combat.solo_damage', 'hunt.first_shot_damage', 'combat.damage_taken'];

  const methods = {
    // ---------- a fight ----------
    magicFights(who) { return FIGHT.some(t => this.magicBy(who, t).length > 0); },
    // s: {foes, allies, first} as the fight stands. strike multiplies what
    // they deal, taken what they take.
    magicFight(who, s) {
      const at = (t, b) => this.magicTarget(who, t, b);
      let strike = at('combat.vs_beast_damage', 1);
      if (s.foes >= 2) strike *= 1 + at('combat.outnumbered_bonus', 0);
      else if (!s.allies) strike *= at('combat.solo_damage', 1);
      if (s.first) strike *= at('hunt.first_shot_damage', 1);
      return { strike, taken: at('combat.damage_taken', 1) };
    },
    magicFightTold(who, line) {
      for (const t of FIGHT) this.magicDid(who, t, { kind: line });
    },
    magicTarget(who, target, base) {
      try {
        if (!who) return base;
        const mods = [];
        for (const c of held(this, who)) for (const m of modsOn(c, target)) mods.push(atLevel(this, who, c, m));
        return mods.length ? S.modifiers.resolve(base, target, mods, {}) : base;
      } catch (e) { warn('magicTarget', e); return base; }
    },
    // THE BIGGER BODY (health.max_add: the bearer's maxHealth, for a villager).
    // What heals them stops here, and it is the size of their body in a fight.
    villagerMaxHealth(who) { return 100 + Math.max(0, Math.round(this.magicTarget(who, 'health.max_add', 0))); },
    magicBy(who, target) {
      try { return isPlayer(this, who) ? [] : held(this, who).filter(c => modsOn(c, target).length).map(c => c.id); }
      catch (e) { warn('magicBy', e); return []; }
    },
    magicDid(who, target, data) {
      for (const id of this.magicBy(who, target)) this.villagerAbilityEffect(who, id, Object.assign({ target }, data));
    },
    magicPrice(who) {
      try {
        if (isPlayer(this, who)) return this.metabolicDaily();
        return held(this, who).reduce((n, c) => n + (empty(this, c) ? 0 : priceOf(c)), 0);
      } catch (e) { warn('magicPrice', e); return 0; }
    },
    // SOMEONE HUNGRY LETS A GIFT LIE (the lead, 2026-12-23; the bearer by
    // parity). One rule at one moment for everyone: when the day's eating is
    // done, before the night burns it, did they go hungry (wentHungry: under
    // 60% of what the body needed, their magic's price in it)? Then their paid
    // gifts that find no food lie still, unpaid, until a day finds them fed.
    // Never read at dawn: a well-fed body wakes near empty. This is not the
    // "eat first" line (scholar.kcal < 500, foodPower.js): that asks whether
    // there is fuel in the belly now for a power pressed now.
    magicResting(who) {
      if (isPlayer(this, who)) return !!(this.state.scholar || {}).giftRest;
      return !!((books(this, who).npcRest || {})[who]);
    },
    // settleGifts(who, ate, need): 'player' at bedtime (game.js endDay), a
    // villager when their meal is settled (villagerMealDay).
    settleGifts(who, ate, need) {
      try {
        if (!isPlayer(this, who) && sees(this, who)) this.giftTurnsSeen(who); // it happened while you were elsewhere
        const s = this.state.scholar, me = isPlayer(this, who), v = me ? (this.state.village || {}) : books(this, who), C = cards(this);
        const own = me ? (s.abilities || []).concat(s.backgroundAbilities || []) : ((v.npcAbilities || {})[who] || []);
        if (me && this.kcalCap) { // food the bank held that a plain belly could not have
          const at = t => this.modTarget(t, 1), b = at('food.bank_mult'), e = at('food.eat_target_mult'), plain = this.kcalCap() / Math.max(0.01, b * e);
          this.giftWorked('player', 'meal', [['food.bank_mult', 1, x => Math.min(ate, plain * e * x)], ['food.eat_target_mult', 1, x => Math.min(ate, plain * b * x)]]);
        }
        if (me) this.nextEvolution(); // a gift that came or went: whichever choice is oldest is open
        const found = combos(this, me ? (s.activeSynergies || []) : ((v.npcSynergies || {})[who] || []), false);
        const holds = own.some(e => { const c = C[(e && e.id) || e]; return rests(c) && (me || !empty(this, c)); }) || found.some(rests), was = this.magicResting(who);
        const still = holds && hungry(this, ate, need);
        if (still === was) return still;
        if (!me) { v.npcRest = v.npcRest || {}; if (still) v.npcRest[who] = 1; else delete v.npcRest[who]; return still; }
        s.giftRest = still;
        if (this.settleBodyCaps) this.settleBodyCaps();
        if (still) this.say('You reach for the strange part of yourself and it does not reach back. There is too little in you to feed it. It lies still, and takes nothing.');
        else if (holds) this.say('Food in you, and the strange part of you turns over and wakes. It is hungry too. It takes its share and goes back to work.');
        return still;
      } catch (e) { warn('settleGifts', e); return false; }
    },
    // ---------- a gift deepens with use ----------
    // The bearer's keeps its level on its own record (scholar.abilities);
    // a villager's kit is plain ids, so theirs is kept beside it, by person
    // and id (village.npcGifts). An old save's record in the kit still counts.
    npcAbilityLevel(who, id) {
      try {
        const v = books(this, who), own = ((v.npcAbilities || {})[who] || []);
        const rec = own.find(e => e && typeof e === 'object' && (e.id === id || e.evolvedFrom === id));
        if (rec) return rec.level || 1;
        if (!own.includes(id)) return this.npcHasAbility(who, id) ? 1 : 0;
        return (((v.npcGifts || {})[who] || {})[id] || {}).level || 1;
      } catch (e) { warn('npcAbilityLevel', e); return 1; }
    },
    giftRecord(who, held) {
      if (typeof held === 'object') return held;
      const v = books(this, who), all = v.npcGifts = v.npcGifts || {}, mine = all[who] = all[who] || {};
      return mine[held] = mine[held] || { level: 1, xp: 0 };
    },
    // giftsToFeed(who): the gifts of theirs food could still deepen, the most
    // used first. Pure read. feedGift(who, id): a whole step at once, for the
    // food Feed it has already taken (foodStore.js), as the bearer's is.
    giftsToFeed(who) {
      const v = books(this, who), mine = (v.npcGifts || {})[who] || {};
      return ((v.npcAbilities || {})[who] || []).filter(e => e && !(this.isSkillLane && this.isSkillLane(e.id || e))).map(e => {
        const id = e.evolvedFrom || e.id || e, rec = typeof e === 'object' ? e : mine[e] || {};
        const c = (this.data.abilities || []).find(a => a.id === id);
        return { id, name: (c && c.name) || id, level: rec.level || 1, used: Object.values(rec.how || {}).reduce((n, x) => n + x, 0) };
      }).filter(g => g.level < 3).sort((a, b) => (b.used - a.used) || (a.id < b.id ? -1 : 1));
    },
    feedGift(who, id) {
      const held = ((books(this, who).npcAbilities || {})[who] || []).find(e => e === id || (e && typeof e === 'object' && (e.id === id || e.evolvedFrom === id)));
      return !!held && this.giftGrows(who, id, this.giftRecord(who, held), Infinity);
    },
    practiceGift(who, id, amount, kind) {
      try {
        const v = books(this, who), own = ((v.npcAbilities || {})[who] || []);
        if (!who || isPlayer(this, who)) return false;
        const held = own.find(e => e === id || (e && typeof e === 'object' && (e.id === id || e.evolvedFrom === id)));
        if (!held || (this.isSkillLane && this.isSkillLane(id))) return false; // a skill deepens as a skill (villager-learning.js)
        const rec = this.giftRecord(who, held);
        const day = (this.state.scholar || {}).day || 0;
        if (rec.day !== day) { rec.day = day; rec.uses = 0; }
        rec.uses++;
        const how = rec.how = rec.how || {}, k = kind || this.giftUseKind(who, id);
        how[k] = (how[k] || 0) + 1;
        if (rec.level >= 3) return this.giftTurns(who, id, rec); // an old save's gift, at its bottom before anyone could choose
        return this.giftGrows(who, id, rec, amount || 1);
      } catch (e) { warn('practiceGift', e); return false; }
    },
    // ---------- a gift nobody presses ----------
    // Some gifts only ever change what comes of the work. Such a gift learns
    // when it changed the result, the bearer's and a villager's alike: once an
    // occasion, however often it acted inside it. An occasion is one kind of
    // work in a day, one day's meals, one night's water, one day's own
    // mending, or one wound tended.
    // giftsThatCounted reads the same sum again without each gift. No roll.
    giftMods(who, target) {
      const list = isPlayer(this, who) ? this.mods()
        : held(this, who).flatMap(c => modsOn(c, target).map(m => Object.assign({}, atLevel(this, who, c, m), { gift: c.id })));
      return list.filter(m => m && m.target === target);
    },
    giftsThatCounted(who, target, base, read) {
      const mods = this.giftMods(who, target), R = l => (read || (x => x))(S.modifiers.resolve(base, target, l, {}));
      const ids = [...new Set(mods.map(m => m.gift).filter(id => id && cards(this)[id]))];
      if (!ids.length) return ids;
      const all = R(mods);
      return ids.filter(id => R(mods.filter(m => m.gift !== id)) !== all);
    },
    // The number one person's gifts come to with one of them left out, for work
    // that reads its own sum. It changes nothing and draws nothing.
    withoutGift(who, id, target, base, ctx) {
      return S.modifiers.resolve(base, target, this.giftMods(who, target).filter(m => m.gift !== id), ctx || {});
    },
    // asks: [target, base, read] for each number the work asked for.
    giftWorked(who, work, asks, kind) {
      try {
        const ids = new Set(), me = isPlayer(this, who), s = this.state.scholar || {};
        for (const [t, base, read] of asks) for (const id of this.giftsThatCounted(who, t, base, read)) ids.add(id);
        for (const id of ids) {
          const own = me ? (s.abilities || []).concat(s.backgroundAbilities || []).find(a => a && (a.id === id || a.evolvedFrom === id)) : null;
          if (me && !own) continue;
          if (work === 'wound') this.giftLesson(who, id, work, kind || 'food');
          else this.giftTaught(who, id, work, kind);
        }
      } catch (e) { warn('giftWorked', e); }
    },
    // The day's one lesson from one kind of work, for a gift the caller has
    // seen change what came of it.
    giftTaught(who, id, work, kind) {
      try {
        const me = isPlayer(this, who), s = this.state.scholar || {}, v = me ? (this.state.village || {}) : books(this, who);
        if (!me && (!this.npcHasAbility(who, id) || (this.vpOf(who) || {}).dead)) return false;
        const at = me ? (s.giftDays = s.giftDays || {}) : ((v.npcGiftDays = v.npcGiftDays || {})[who] = (v.npcGiftDays || {})[who] || {});
        const mine = at[id] = at[id] || {};
        if (mine[work] === (s.day || 0)) return false;
        mine[work] = s.day || 0;
        return this.giftLesson(who, id, work, kind || 'food');
      } catch (e) { warn('giftTaught', e); return false; }
    },
    // One lesson for a gift that changed what came of something, the bearer's
    // and a villager's alike. Whoever calls has checked that it did.
    giftLesson(who, id, work, kind) {
      const me = isPlayer(this, who), s = this.state.scholar || {};
      const own = me ? (s.abilities || []).concat(s.backgroundAbilities || []).find(a => a && (a.id === id || a.evolvedFrom === id)) : null;
      if (me && !own) return false;
      this.tele('gift_worked', { who: me ? 'player' : who, ability: id, work });
      if (me) { this.noteGiftHow(own, kind || this.giftUseKind('player', id)); return this.bearerGiftGrows(own); }
      return this.practiceGift(who, id, 1, kind);
    },
    // The bearer feels it settle. Nothing is counted or named to them; what a
    // gift becomes at its bottom is theirs to choose, as it always was.
    bearerGiftGrows(ab, amount) {
      if (!this.advanceAbilityPractice(ab, amount || 1)) return false;
      this.tele('bearer_gift_deepened', { ability: ab.id, level: ab.level });
      if (ab.level >= 3 && !ab.evolution && this.evolutionChoicesFor(ab.id).length) this.stageEvolution(ab);
      else this.giftFelt(ab);
      return true;
    },
    // giftDepthGives(id, level): does reaching this depth change anything the
    // gift does? Read from the card's own numbers and actions, and from GROWS
    // for what the code reads by hand. A depth that gives nothing is not
    // announced (the lead, 2026-12-24); the choice at the bottom speaks for itself.
    giftDepthGives(id, level, who) {
      if (!(level > 1)) return false;
      if ((!who || isPlayer(this, who)) && opensPairing(this, id, level)) return true;
      const c = (this.data.abilities || []).find(a => a.id === id); if (!c) return false;
      const V = S.modifiers.scaledValue;
      if ((c.modifiers || []).some(m => V(m, level) !== V(m, level - 1))) return true;
      if ((c.triggers || []).some(t => t.if && t.if.minLevel === level)) return true;
      if ((c.actions || []).some(a => a.rangeUp === level || (GROWS[a.do] || []).includes(level))) return true;
      if (who && !isPlayer(this, who) && (GROWS_THEIRS[id] || []).includes(level)) return true;
      return (GROWS[id] || []).includes(level);
    },
    // giftAhead(id, level): said before the food is spent. A step that changes
    // nothing still leads to the choice at the bottom, so the card says so.
    giftAhead(id, level) {
      const next = (level || 1) + 1;
      if (next > 3 || this.giftDepthGives(id, next)) return '';
      const more = this.evolutionChoicesFor(id).length > 0 || (next < 3 && this.giftDepthGives(id, 3));
      if (!more) return "It has nothing more to show you.";
      return next < 3 ? "It's still a long way down. You may not feel this one." : 'You can almost touch the bottom. Something waits there.';
    },
    // giftFelt(ab, how): what the bearer notices when a gift has settled in
    // them. how: 'reached' (they pressed it), 'fed', or its own work. No name,
    // no level, no count. Which line is the gift's own and moves with depth.
    giftFelt(ab, how) {
      if (!this.giftDepthGives(ab.id, ab.level || 1)) { if (how === 'fed') this.say('🍲 You feed it. It takes the food and is quiet. If anything has changed, you can\'t feel it.'); return; }
      const L = how === 'reached' ? OWN_REACHED : how === 'fed' ? OWN_FED : OWN_GROWN;
      let n = ab.level || 1; for (const c of String(ab.id)) n += c.charCodeAt(0);
      this.say((how === 'fed' ? '🍲 ' : '') + L[n % L.length]);
    },
    giftGrows(who, id, rec, amount) {
      if (!this.advanceAbilityPractice(rec, amount)) return false;
      this.tele('villager_gift_deepened', { who, ability: id, level: rec.level });
      const lines = GROWN[rec.level] || GROWN[3], name = nameOf(this, who);
      if (rec.level >= 3 && this.giftTurns(who, id, rec)) return true; // the change in them is what is seen
      if (sees(this, who) && this.giftDepthGives(id, rec.level, who)) this.say(lines[name.length % lines.length](name));
      return true;
    },
    // noteGiftHow(ab, kind): what the bearer used a gift for, kept on the
    // gift as a villager's record keeps it (practiceGift's rec.how): the
    // same tally, read by the same leans when it turns. Villagers and
    // players are treated the same (lead 2026-12-26).
    noteGiftHow(ab, kind) {
      if (!ab || typeof ab !== 'object' || !kind) return;
      const how = ab.how = ab.how || {};
      how[kind] = (how[kind] || 0) + 1;
    },
    giftUseKind(who, id) {
      const f = this.tbfight, me = f && (f.fighters || []).find(x => x.villagerId === who || (isPlayer(this, who) && x.kind === 'player'));
      if (!me) return 'strike';
      const low = x => x && x.alive && !x.fled && (x.hp || 0) <= (x.maxHp || 100) / 2;
      return f.fighters.some(x => (x.kind === 'player' || x.kind === 'villager' || x.kind === 'ally') && low(x)) ? 'guard' : 'strike';
    },
    giftTurns(who, id, rec) {
      try {
        if (rec.evo || rec.evolution || !(rec.level >= 3)) return false;
        const best = this.leanPick(who, this.evolutionChoicesFor(id), rec.how || {});
        if (!best) return false;
        // An old save's record in the kit is the bearer's shape: keep it so.
        const bk = books(this, who), all = bk.npcGifts = bk.npcGifts || {};
        const mine = all[who] = all[who] || {}, own = mine[id] = mine[id] || rec;
        own.evo = best.e.id; own.untold = 1;
        this.tele('ability_evolved', { from: id, to: best.e.id, who });
        // Theirs to bring up, or not (convoTopics.js t2LatelyEvent).
        if (this.remember && !abroad(this, who)) this.remember(who, 'not_as_before', best.e.said, { sticky: true });
        if (sees(this, who)) this.giftTurnsSeen(who);
        return true;
      } catch (e) { warn('giftTurns', e); return false; }
    },
    // leanPick(who, choices, how): the choice a villager makes, from what
    // they did with it (how), their trade and their temperament
    // (evolutions.json leans, leanWeights); no draw. {e, score, use, nature}.
    leanPick(who, choices, how) {
      const D = this.data.evolutions || {}, W = D.leanWeights || {}, p = this.vpOf ? this.vpOf(who) : null;
      const trade = (this.occupationLean && this.occupationLean(p && p.occupationId)) || {};
      const temper = this.npcTemper ? this.npcTemper(who) : ((p || {}).personality || {}).temperament;
      const share = (o, keys) => { const all = Object.values(o).reduce((n, x) => n + x, 0); return all > 0 ? (keys || []).reduce((n, k) => n + (o[k] || 0), 0) / all : 0; };
      let best = null;
      for (const e of choices || []) {
        const L = e.leans; if (!L) continue;
        const use = share(how || {}, L.use), nature = (L.nature || []).includes(temper) ? 1 : 0;
        const score = (W.use || 0) * use + (W.trade || 0) * share(trade, L.trade) + (W.nature || 0) * nature;
        // Even: what they did with it decides, then who they are.
        if (!best || score > best.score || (score === best.score && (use > best.use || (use === best.use && nature > best.nature)))) best = { e, score, use, nature };
      }
      return best;
    },
    // npcSkillTopsOut(vid, sid): a villager's human skill reached its top by
    // use (villager-learning.js npcSkillUse). Its family's evolution, one per
    // family, theirs by leanPick (one left: that one). Same rule as the
    // bearer's skillTopsOut; felt when the bearer is there to see it.
    npcSkillTopsOut(vid, sid) {
      try {
        const v = books(this, vid); if (!v || !vid || isPlayer(this, vid)) return false;
        const all = ((this.data.evolutions || {}).evolutions) || [];
        const mine = (v.npcSkillEvo = v.npcSkillEvo || {})[vid] = (v.npcSkillEvo[vid] || {});
        const held = new Set(skillTurned(this, vid).map(e => e.id));
        const gifts = (v.npcGifts || {})[vid] || {};
        for (const id of Object.keys(gifts)) if (gifts[id] && gifts[id].evo) held.add(gifts[id].evo);
        let any = false;
        for (const { family, root } of (this.skillEvoFamilies ? this.skillEvoFamilies(sid) : [])) {
          if (mine[family]) continue;
          const choices = all.filter(e => e.family === family && !held.has(e.id));
          if (!choices.length) continue;
          const best = choices.length === 1 ? { e: choices[0] } : this.leanPick(vid, choices, {});
          if (!best) continue;
          mine[family] = { evo: best.e.id, from: sid, root, untold: 1, day: ((this.state.scholar || {}).day) || 0 };
          held.add(best.e.id);
          this.tele('ability_evolved', { from: root, to: best.e.id, who: vid, route: 'skill', skill: sid });
          if (this.remember && best.e.said && !abroad(this, vid)) this.remember(vid, 'not_as_before', best.e.said, { sticky: true });
          any = true;
        }
        if (any && sees(this, vid)) this.giftTurnsSeen(vid);
        return any;
      } catch (e) { warn('npcSkillTopsOut', e); return false; }
    },
    giftEvolution(who, id) { return isPlayer(this, who) || !this.giftOn(id, who) ? null : turned(this, who, id); },
    villagerTurned(flag) {
      const giftsOf = id => ((books(this, id).npcGifts || {})[id]);
      return ((this.tbfight || {}).fighters || []).filter(f => f.kind === 'villager' && f.alive && !f.fled && giftsOf(f.villagerId) &&
        Object.keys(giftsOf(f.villagerId)).some(id => giftsOf(f.villagerId)[id].evo && ((this.giftEvolution(f.villagerId, id) || {}).flags || []).includes(flag))
        || skillTurned(this, f.villagerId).some(e => (e.flags || []).includes(flag)));
    },
    giftTurnsSeen(who) {
      const mine = (books(this, who).npcGifts || {})[who] || {};
      for (const id of Object.keys(mine)) {
        if (!mine[id].untold) continue;
        delete mine[id].untold;
        const e = turned(this, who, id);
        if (e && e.felt) this.say(e.felt.split('{name}').join(nameOf(this, who)));
      }
      const sk = (books(this, who).npcSkillEvo || {})[who] || {};
      for (const f of Object.keys(sk)) {
        if (!sk[f] || !sk[f].untold) continue;
        delete sk[f].untold;
        const e = (((this.data.evolutions || {}).evolutions) || []).find(x => x.id === sk[f].evo);
        if (e && e.felt) this.say(e.felt.split('{name}').join(nameOf(this, who)));
      }
    },
    giftPractice(who, day) {
      const v = books(this, who), mine = (v.npcGifts || {})[who] || {};
      let out = null;
      for (const id of ((v.npcAbilities || {})[who] || [])) {
        const rec = typeof id === 'string' ? mine[id] : null;
        if (rec && rec.day === day && (rec.level || 1) < 3 && rec.uses > (out ? out.n : 0)) out = { id, rec, n: rec.uses };
      }
      return out;
    },
    giftOn(id, who) {
      const me = !who || isPlayer(this, who);
      const e = me ? S.hasAbility(this.state.scholar, id) : this.npcHasAbility(who, id) ? id : null;
      if (!e) return false;
      return !(rests(cards(this)[e.id || e]) && this.magicResting(me ? 'player' : who));
    },
    // ---------- food work and water ----------
    magicWork(who, role) {
      const out = { mult: 1, gift: 0 };
      try {
        for (const t of (WORK[role] || [])) out.mult *= this.magicTarget(who, t, 1);
        // A mile that costs less leaves more of the day for the work.
        out.mult /= Math.max(0.1, this.magicTarget(who, 'travel.cost_mult', 1));
        if (role === 'gather') {
          // two handfuls of nuts, as the player finds them (game.js forage)
          const c = this.magicTarget(who, 'forage.gift_chance', 0);
          const nut = c > 0 ? (this.data.plants || []).find(p => p.id === 'hickory_nut') : null;
          if (nut && this.tallyCause('magicGift', who, c)) out.gift = 2 * (nut.caloriesPerUnit || 0);
        }
      } catch (e) { warn('magicWork', e); }
      return out;
    },
    // magicLean: how far a gift tips someone toward a kind of food work
    // (foodStore.js foodRoleLean). A read only: the gift tally is not touched.
    magicLean(who, role) { return (WORK[role] || []).reduce((m, t) => m * this.magicTarget(who, t, 1), 1); },
    magicWorkDone(who, role, kcal, magic) {
      try {
        if (!magic || !(kcal > 0) || !(magic.mult > 1 || magic.gift > 0)) return;
        const added = Math.round(kcal - (kcal - magic.gift) / magic.mult);
        if (!(added > 0)) return;
        const asked = (WORK[role] || []).concat(magic.gift > 0 ? ['forage.gift_chance'] : []).concat(['travel.cost_mult']);
        for (const t of asked) this.magicDid(who, t, { role, kcal: added });
        const bare = (kcal - magic.gift) / magic.mult;
        this.giftWorked(who, role, (WORK[role] || []).map(t => [t, 1, x => Math.round(bare * x)])
          .concat([['travel.cost_mult', 1, x => Math.round(bare / Math.max(0.1, x))]])
          .concat(magic.gift > 0 ? [['forage.gift_chance', 0]] : []));
        if (added < 400 || abroad(this, who)) return; // another fire's day is not felt here
        const n = nameOf(this, who);
        this.skillFelt('magic_' + role, role === 'hunt' ? `${n} went straight to where the game was, as if someone had told them.`
          : role === 'fish' ? `${n} stood in the shallows until the water made sense, and came home loaded.`
          : `${n} came home with both arms full, from ground everyone else had walked past.`);
      } catch (e) { warn('magicWorkDone', e); }
    },
    // fire: another fire's cistern, by the same rule, its own living people
    // at its own hearth (nothing of it is told here).
    magicWater(fire) {
      const out = { rain: 0, cleaned: 0 };
      try {
        const v = fire || this.state.village || {};
        const w = v.water = v.water || { clean: 0, dirty: 0 };
        const people = fire ? (fire.roster || []).filter(p => p && p.alive !== false).map(p => p.id) : atHome(this);
        for (const id of people) {
          if (this.state.weather === 'rain') {
            const l = Math.min(Math.round(this.magicTarget(id, 'water.rain_catch', 0)), this.cisternRoomL ? (fire ? this.cisternRoomL(fire) : this.cisternRoomL()) : 0);
            if (l > 0) {
              w.clean = (w.clean || 0) + l; out.rain += l;
              this.magicDid(id, 'water.rain_catch', { litres: l });
              this.giftWorked(id, 'water', [['water.rain_catch', 0, x => Math.min(Math.round(x), l)]]);
              if (!fire) this.skillFelt('magic_rain', `Rain on the yard, and ${nameOf(this, id)} is out dancing in it. Every pail along the wall fills.`);
            }
          }
          const n = Math.min(Math.floor(w.dirty || 0), Math.round(this.magicTarget(id, 'water.purify', 0)));
          if (n > 0) { w.dirty -= n; w.clean = (w.clean || 0) + n; out.cleaned += n; this.magicDid(id, 'water.purify', { litres: n }); this.giftWorked(id, 'water', [['water.purify', 0, x => Math.min(Math.round(x), n)]]); }
        }
      } catch (e) { warn('magicWater', e); }
      return out;
    },
    // ---------- PURIFY ----------
    // (w6 2026-12-27, the lead's calls; agent decisions, docs/OPEN-QUESTIONS.md)
    // One use a day clears everything in its reach, for one price of a use, the
    // bearer's and a villager's alike. First depth: themselves. Second: someone
    // beside them too, and risky water carried. Third: the creek water in
    // Haven's cistern, a cartload at a time, and what they clear cannot take
    // hold again before dawn. The hearth boils first: a villager reaches into
    // the cistern only for water people would drink that the fire cannot do.
    // Creek water that sickened them today can still be taken back out. The
    // bearer's first depth does for them what a villager's does for itself.
    purifyCreek() {
      const s = this.state.scholar, c = s.creekSick;
      return !!c && c.day === (s.day || 0) && this.hasStatus('scholar', 'gutrot');
    },
    purifyLitres() { return Number(((((this.data.havenWork || {}).kit || {}).cart || {}).carry || [])[1]) || 0; },
    purifyBeside() {
      const v = this.state.village || {}, home = this.playerAtHaven && this.playerAtHaven() ? atHome(this) : [];
      const sick = (v.party || []).concat(home).filter(id => { const r = (v.sick || {})[id] || {}; return (/^poisoned/.test(r.name || '') || r.creekDay >= (this.state.scholar.day || 0) - 1) && !(this.vpOf(id) || {}).dead; });
      const worst = sick.sort((a, b) => v.sick[b].daysLeft - v.sick[a].daysLeft)[0];
      return worst ? { vid: worst, name: nameOf(this, worst), creek: !/^poisoned/.test(v.sick[worst].name) } : null;
    },
    purifyBottles() { return (((this.state || {}).scholar || {}).water || []).filter(b => b && b.quality === 'risky' && !b.chemical); },
    purifyReach() {
      const s = this.state.scholar, w = (this.state.village || {}).water || {}, lv = this.abilityLevel('purify');
      return { self: (s.poisons || []).length > 0, creek: this.purifyCreek(), beside: lv >= 2 ? this.purifyBeside() : null, bottles: lv >= 2 ? this.purifyBottles().length : 0,
        cistern: lv >= 3 && this.pantryInReach() && !s.joinedVillage ? Math.min(Math.floor(w.dirty || 0), this.purifyLitres()) : 0 };
    },
    purifyUse() {
      const s = this.state.scholar, r = this.purifyReach();
      if (!Object.values(r).some(Boolean)) return false;
      s.purifyDay = s.day;
      if (r.self) this.cureStatus('scholar', 'poison', 'purify');
      if (r.creek) {
        this.cureStatus('scholar', 'gutrot', 'purify');
        this.addHealth(s.creekSick.hp || 0); delete s.creekSick;
        this.tele('purified', { who: 'player', what: 'cup', vid: 'player' });
        this.say('Cold goes down through your belly, and the creek water is out of you.');
      }
      if (r.beside) this.purifyPerson('player', r.beside.vid, r.beside.creek ? `You put a hand flat on ${r.beside.name}'s belly and leave it there until the cramps let go.` : `You lay your hand on ${r.beside.name}'s brow, and the poison comes away into it like cold out of a stone. You shake it off your fingers.`);
      if (r.bottles) { this.purifyCarried('player'); this.say('The creek water you carry goes clear, from the bottom of the bottle up.'); }
      if (r.cistern) { this.purifyCistern('player', r.cistern); this.say('You put both arms into the cistern to the elbow. The creek water goes still, then clear. You can count the stones at the bottom.'); }
      if (this.abilityLevel('purify') >= 3) this.purifyKeep('player');
      return true;
    },
    purifyKeep(who) { const v = this.state.village; (v.purified = v.purified || {})[isPlayer(this, who) ? 'player' : who] = this.state.scholar.day || 0; },
    purifyHolds(who) { return ((this.state.village || {}).purified || {})[isPlayer(this, who) ? 'player' : who] === (this.state.scholar.day || 0); },
    purifyPerson(by, vid, line) {
      delete this.state.village.sick[vid];
      const lv = isPlayer(this, by) ? this.abilityLevel('purify') : this.npcAbilityLevel(by, 'purify');
      if (lv >= 3) this.purifyKeep(vid);
      this.tele('purified', { who: isPlayer(this, by) ? 'player' : by, what: 'person', vid });
      if (line) this.say(line);
    },
    purifyCarried(by) {
      const got = this.purifyBottles();
      for (const b of got) b.quality = 'clean';
      this.tele('purified', { who: isPlayer(this, by) ? 'player' : by, what: 'bottles', litres: got.length });
    },
    purifyCistern(by, litres) {
      const w = this.state.village.water;
      w.dirty -= litres; w.clean = (w.clean || 0) + litres;
      this.tele('purified', { who: isPlayer(this, by) ? 'player' : by, what: 'cistern', litres });
    },
    // Whoever can use it now, among these, at that depth or past it.
    purifier(ids, depth) {
      const v = this.state.village, day = this.state.scholar.day || 0;
      return (ids || []).find(id => this.giftOn('purify', id) && this.npcAbilityLevel(id, 'purify') >= depth && (v.purifyDay || {})[id] !== day && this.canFeedUse(id, 'purify')) || null;
    },
    purifySpend(id, did) {
      const v = this.state.village;
      if (!this.feedUse(id, 'purify')) return false;
      (v.purifyDay = v.purifyDay || {})[id] = this.state.scholar.day || 0;
      this.villagerAbilityEffect(id, 'purify', did);
      return true;
    },
    purifyDay() {
      try {
        const v = this.state.village || {}, sick = v.sick || {}, home = atHome(this), road = (v.party || []).filter(id => !(this.vpOf(id) || {}).dead);
        const poisoned = id => /^poisoned/.test((sick[id] || {}).name || '');
        for (const place of [home, road]) for (const id of place.filter(poisoned)) {
          const by = this.purifier([id], 1) || this.purifier(place, 2);
          if (!by || !this.purifySpend(by, { person: id })) continue;
          this.purifyPerson(by, id);
          this.giftTaught(by, 'purify', 'poison', 'food');
          this.skillFelt('purify_person', by === id ? `${nameOf(this, id)} was grey at noon with something they ate. By dark they have sweated it out, and they are asking what there is.`
            : `${nameOf(this, by)} sat with a hand on ${nameOf(this, id)}'s brow until the grey went out of it. "Cold," they say, and shake the hand as if it were wet.`);
        }
        // on the road: nothing clean left to drink, and water that is not
        if (this.purifyBottles().length && !(this.state.scholar.water || []).some(b => b && b.quality === 'clean')) {
          const by = this.purifier(road, 2);
          if (by && this.purifySpend(by, { bottles: true })) { this.purifyCarried(by); this.say(`${nameOf(this, by)} holds each of your bottles up to the light a while before handing it back. The creek water in them has gone clear.`); }
        }
        // at home: what people would drink tonight past the clean and past what the fire can boil
        const w = v.water || {}, left = Math.floor(w.dirty || 0) - this.hearthCanBoil().litres, drink = 2 * home.length;
        if (left > 0 && Math.floor(w.clean || 0) + this.hearthCanBoil().litres < drink) {
          const by = this.purifier(home, 3), n = Math.min(left, this.purifyLitres());
          if (by && n > 0 && this.purifySpend(by, { litres: n })) {
            this.purifyCistern(by, n);
            this.skillFelt('purify_cistern', `No fire for the water, so ${nameOf(this, by)} knelt at the cistern and put both arms in. When they stood up you could count the stones at the bottom.`);
          }
        }
      } catch (e) { warn('purifyDay', e); }
    },
    // The cup that would have been the one too many. Whoever drank it clears it
    // themselves; a deeper gift clears it from someone beside them.
    purifyCup(vid) {
      const home = atHome(this), by = this.purifier([vid], 1) || (home.includes(vid) ? this.purifier(home, 2) : null);
      if (!by || !this.purifySpend(by, { cup: vid })) return false;
      this.tele('purified', { who: by, what: 'cup', vid });
      this.giftTaught(by, 'purify', 'water', 'food');
      this.skillFelt('purify_cup', by === vid ? `${nameOf(this, vid)} went pale over the creek water, bent double, then stood up straight. "It's out of me," they say.`
        : `${nameOf(this, by)} put a hand flat on ${nameOf(this, vid)}'s belly after the creek water and left it there. The cramps never came.`);
      return true;
    },
    // ---------- the body ----------
    magicBody(who, need, away) {
      try {
        if (isPlayer(this, who)) return need;
        const v = books(this, who), far = abroad(this, who);
        let n = need;
        const fed = []; // what their gifts changed about today's food
        // The air, not the weather word, as the bearer's cold_blooded refund
        // (lead 2026-12-27): read at the evening meals after endDay rolls the
        // coming day, so the coming day is cold when its dawn freezes.
        let coldAhead = false;
        try { coldAhead = !!(this.airFreezes && this.airFreezes(((this.state.scholar || {}).day || 1) + 1, 0)); } catch (eCA) { console.warn('[magic] cold day ahead', eCA); }
        if (coldAhead) {
          const c = Math.round(n * this.magicTarget(who, 'body.cold_need', 1));
          if (c < n) { this.magicDid(who, 'body.cold_need', { kcal: n - c }); fed.push(['body.cold_need', 1, (b => x => Math.round(b * x))(n)]); n = c; }
        }
        // three of the day's four parts are daylight (game.js advance)
        const sun = Math.min(n, 3 * this.magicTarget(who, 'body.sun_kcal', 0));
        if (sun > 0) {
          fed.push(['body.sun_kcal', 0, (b => x => Math.min(b, 3 * x))(n)]);
          n -= sun; this.magicDid(who, 'body.sun_kcal', { kcal: sun });
          if (!far) this.skillFelt('magic_sun', `${nameOf(this, who)} sat out in the sun through the meal and never came in for the bowl. "I've eaten," they say.`);
        }
        n += this.magicPrice(who) + (this.burnOwed ? this.burnOwed(who) : 0); // what it takes to hold them, and what using them burned
        if (!far && this.magicResting(who) && ((v.npcAbilities || {})[who] || []).some(id => { const c = cards(this)[id]; return rests(c) && !empty(this, c); })) this.skillFelt('magic_rest', `${nameOf(this, who)} has gone quiet and ordinary since the bins ran down. "It eats too," they say. "It can wait until we have."`);
        // THE BANK (food.bank_mult, food.eat_target_mult, as the player's
        // bankMult): with the stores full they eat ahead; with the stores
        // thin they live on it and leave the bins to the others.
        const R = v.npcReserve = v.npcReserve || {}, have = R[who] || 0;
        const bank = this.magicTarget(who, 'food.bank_mult', 1) * this.magicTarget(who, 'food.eat_target_mult', 1);
        if (bank > 1 || have > 0) {
          // how short their own fire is (havenFoodNeed reads any fire's store)
          const short = this.havenFoodNeed ? (far ? this.havenFoodNeed(v.pantryKcal, v) : this.havenFoodNeed()) : 0;
          const cap = (bank - 1) * need;
          if (have > 0 && short >= 0.5) {
            const drew = Math.min(have, Math.round(n));
            R[who] = have - drew; n -= drew;
            this.magicDid(who, 'food.bank_mult', { kcal: drew }); this.magicDid(who, 'food.eat_target_mult', { kcal: drew });
            if (drew > 0) fed.push(['food.bank_mult', 1], ['food.eat_target_mult', 1]);
            if (drew > 400 && !far) this.skillFelt('magic_bank', `${nameOf(this, who)} pushes the bowl back across the table. "Give it to someone who needs it. I'm still full from last week."`);
          } else if (!away && short <= 0 && have < cap) {
            const add = Math.min(cap - have, need);
            R[who] = have + add; n += add;
          }
        }
        if (fed.length) this.giftWorked(who, 'meal', fed);
        return Math.max(1, Math.round(n));
      } catch (e) { warn('magicBody', e); return need; }
    },
    // opts.hands: laid on somebody else's wound. That is a use of the gift, and
    // a use burns food (foodPower.js abilityKcalCost, the one price of a use).
    // Too hungry to pay: only what they know without it.
    magicHeal(who, hp, opts) {
      const r = Math.round(this.magicTarget(who, 'healing.amount', hp));
      if (r <= hp) return r;
      const kcal = opts && opts.hands ? this.giftUsePrice(who, 'healing.amount') : 0;
      if (kcal > 0) {
        if (!this.giftCanUse(who, 'healing.amount')) return hp;
        if (isPlayer(this, who)) this.state.scholar.kcal -= kcal;
        else this.burnFood(who, kcal);
      }
      this.magicDid(who, 'healing.amount', { hp: r - hp, kcal });
      const room = opts && opts.room != null ? opts.room : Infinity;
      this.giftWorked(who, opts && opts.hands ? 'wound' : 'rest', [['healing.amount', hp, x => Math.min(room, Math.round(x))]], 'guard');
      return r;
    },
    giftUsePrice(who, target) {
      // hands that have learned perfect economy (evolutions.json treat_free) tend another for nothing
      if (target === 'healing.amount' && treatsFree(this, who)) return 0;
      return held(this, who).filter(c => c.lane && priceOf(c) === 0 && modsOn(c, target).length)
        .reduce((n, c) => n + this.abilityKcalCost(c.id, null, isPlayer(this, who) ? undefined : who), 0);
    },
    giftCanUse(who, target) {
      const kcal = this.giftUsePrice(who, target);
      if (isPlayer(this, who)) return this.foodPowerGate().ok && (this.state.scholar.kcal || 0) >= kcal;
      return this.villagerBodyCanCast(who);
    },
    // ---------- the road ----------
    magicLoad(who, load) { return load / Math.max(0.1, this.magicTarget(who, 'carry.weight_mult', 1)); },
    // ---------- the hearth ----------
    // Told once the night's fire has burned: logs is what it took. A cold
    // hearth saved nobody any wood, and teaches nothing.
    magicHearthTold(h, logs) {
      if (!h || !h.vid || !(logs > 0)) return;
      this.magicDid(h.vid, 'fire.heat', { wood: Math.round(100 * (1 - h.mult)) });
      this.giftWorked(h.vid, 'fire', [['fire.heat', 0]]);
      if (!abroad(this, h.vid)) this.skillFelt('magic_fire', `${nameOf(this, h.vid)} banked the hearth last night with their bare hands. It is still going this morning, and the woodpile has hardly moved.`);
    },
    // fireTaught(burn): the bearer's own fire, lit or fed, and how long its
    // fuel would have lasted anybody else. A day's fires are one lesson.
    fireTaught(burn) { this.giftWorked('player', 'fire', [['fire.heat', 0, x => Math.round(burn * (1 + 0.25 * x))]]); },
    // fire.heat: each point is a quarter more burn from the same wood
    // (game.js, the player's own fires).
    magicHearth(fire) {
      const out = { vid: null, mult: 1 };
      try {
        const people = fire ? (fire.roster || []).filter(p => p && p.alive !== false).map(p => p.id) : atHome(this);
        for (const id of people) {
          const m = 1 / (1 + 0.25 * Math.max(0, this.magicTarget(id, 'fire.heat', 0)));
          if (m < out.mult) { out.mult = m; out.vid = id; }
        }
      } catch (e) { warn('magicHearth', e); }
      return out;
    },
  };
  Object.assign(Game, methods);
})();
