// @ontology
// system: foodStore
// description: Food a villager keeps, and food spent on power. Every villager pursues their own path "to varying degree of selfishness depending on personality" (Steve 2026-12-15): their sharing style and temperament (characterGen.json sharingPot.keep, temperKeep) set how much of the day's surplus they keep. What they keep is real food in their own store at Haven, dried for keeping, eaten when their own day falls short, and spent on their own growth; nothing kept back vanishes. Pot food keeps its kind (a hunter's catch is meat, a fisher's fish, a forager's greens), so tastes and cook credit come up. FEED IT (agent decision on parked Q29, 2026-12-16): at Haven, stored food deepens one held ability or skill a step (tracks.json feed); the Haven's pantry feeds only from its surplus above the plenty line, a keeper's own store feeds only its owner. "Places that find a great food solution gain quite a bit of power" (Steve 2026-12-15), and "does this let you skip dinner?" stays no: a hungry haven or a hungry eater cannot feed.
// provides:
//   - selfishness(personOrVid) -> 0..1 share of a surplus this person keeps (data: sharingPot.keep + temperKeep)
//   - catchKind(person, vid, v) -> {kind, name, foodKind}: what this villager's day brings in
//   - ownStore(vid), ownStoreKcal(vid), ownStoreAdd(vid, kcal, kind) -> kcal not kept, ownStoreDraw(vid, want) -> kcal eaten, ownStoreRot(vid)
//   - keepSplit(person, trustFactor, kcal) -> {haven, own}; keepHaul(vid, kcal, kind) -> kcal kept of a haul carried home
//   - feedPrice(who, target), feedOptions(who), feedGate(who), feedIt(who, targetId), feedHeadroomKcal()
//   - fireFeedTick(ov, perDay) -> feedings: another fire's store feeds its own people's growth by Haven's rule (villageFeedTick): only above plentyDays of what that fire eats a day, never while it is hungry, never with a hard season ahead (a foreign store holds nothing put by), the least grown first, one feeding a person a day, at feedOptions' prices
//   - wellFedCfg(); wellFedIntake() -> {in, eaten, days} | null: what came into the pantry over the last week of day-ends against what Haven ate; wellFedPlate() -> 1 or the bigger plate tonight
//   - wellFedPractice(who, day) -> {kind, track | ab} | null: what this person did today; wellFedGrow(who, r, day) -> XP a night past a full plate gave the day's practice
//   - hardSeasonAhead() -> {inDays, food, from} | null; pantryPreservedKcal()
//   - winterPutByOpen() -> bool: a hard season is near, Haven knows it, and less than leanReserveDays is put by; winterPutByShort() -> bool
//   - winterStores() -> {season, inDays, nightsPut, nightsNeed, why} | null: the coming (or present) lean season against the nights of food put by, only when the bearer could know it (early stakes, Steve 2027-01-01: "The stores line shows the winter you're preparing for")
//   - havenKnowsLean() -> {why} | null: someone at Haven knows a hard season is coming (the bearer told them, or Haven lived one here); putByAskDue() -> {inDays} | null; answerPutBy('putby'|'later'): asked at most once a season (no busy work)
//   - villageFeedTick() -> feedings made tonight by residents (after the meal)
//   - deedForHaven(who) -> 0..1 of a deed's work that served Haven (the pulling-weight ledger)
//   - fireHungerLevel(pk, perDay, hungryDays) -> 0..3, the hunger ladder for any fire's store (havenHungerLevel's rule)
//   - havenHungerLevel() -> 0 fed, 1 low, 2 nearly bare, 3 the scattering night
//   - hungerShareTick() -> {level, toPantry, toFriends, slipped, givers}: keepers share a hungry Haven by who they are
//   - ownStoreTake(vid, want) -> [{item, units}]; pantryTakeIn(taken) -> kcal; ownStoreOnLeave(vid, how) -> kcal left to Haven
//   - workFoodOn(), workFoodCfg(); foodRoleLean(vid) -> {gather, hunt, fish, cook}; havenFoodNeed(pantryKcal) -> 0..1; foodWorkPick(vid, pantryKcal, opts{owed}) -> [candidates]
//   - huntHardness(animal) -> 'easy' | 'medium' | 'hard', turnsOnHunter(animal) -> whether it is one that turns on whoever hunts it; a word neither knows is the worst of them, and is reported once
//   - foodTripCatch(vid, away, parts, roll) -> {kcal, kind, role, takes, none: the hunt or the water that held nothing to take}; takeGameNear(vid, x, y, role, parts, roll, mult) -> {kcal, takes, ground}; huntRate(animal, tier, wb, find, tracker) -> how much of one a day's hunting brings; huntTrail(vid, animalId) -> 0..1 how close they are to one; hunterHome(vid) -> the fire whose books keep their trails (Haven's, or a foreign person's own); huntTrailLine(vid, animalId) -> the words of a hunt that is not finished; huntFit(vid) -> (animal) => can this person bring it down; huntGround(vid, wildlife) -> {game, beasts} as this person sees it; workerBody(vid); fishWaterNear()
//   - foodTripHaul(vid, away, parts, roll) -> {kcal, got}: any food trip's pay; dutyFood(vid, role) -> {kcal, kind, what, bare, stripped, at} | null: one part of an asked forager's, hunter's or fisher's day; dutyFoodEnd(vid) -> parts left; gameInHand(a, armed, tier): can these hands take that animal; foodGround(vid, role, hx, hy); fishWaters(); firstToday(key) -> true once a day
//   - noteFoodBrought(vid, kcal), foodBroughtToday(vid); homeCookDay(vid); nearGroundThin(hx, hy) -> 0..1 bare share of the ground next to Haven
//   - noteFoodReturn(vid, role, kcal, parts); foodReturnExpect(vid) -> {gather, hunt, fish} kcal per part expected; foodReach(vid, hx, hy) -> tiles this person walks for food today
//   - huntMeatDay() -> spoil day of meat brought home today; huntMeatUseful(kcal, already) -> kcal Haven will eat or rack before it turns; havenBringingToday(exceptVid) -> [{kcal, spoilDay}]
//   - haulWorkWeight(vid, site, dist, pantryKcal) -> weight | null: fetching known-safe meat weighed as a food trip
//   - noteFoodLately(vid, kcal), foodLately(vid) -> kcal a day this person's work has been bringing home lately (null before a week)
//   - noteFoodWork(vid, role, kcal): food work done today, by the work that brought it; noteFoodDay(vid, kcal); askFoodRead(vid, task) -> {kcal, from, words, none, days} | null: what a day of that food work, chosen or asked, has been bringing home; ownDayRead(vid) -> {kcal, from, most} | null: a day left to themselves; foodDaysRead(vid, what); foodDaySeen(vid); askReadCfg()
//   - havenTakeWords(kcal) -> "Haven has food for N nights; this leaves M." in the header's own whole nights (game.js pantryNightsFor); havenDaysAfter(kcal) -> M, 999 when its people cover it
//   - pantryTakeNote(kcal) -> {before, after, words, past, mark, allow, taken}: what a take of kcal leaves Haven and whether it goes past the day's allowance (read only); pantryTakeOpen(), pantryTakeJudge(kcal, spoke) -> {past, by, line} | null; lightFingersTake(kcal) -> null | {within} | {unseen, over} | {caught, by, over}, lightFingersWatch() -> [{id, name, words, known}] | null, lightFingersSharp(id) -> 0..1
//   - storageBuildCfg(), storageBuildOffer() -> {ok, tier, parts, builder, useStash, capNow, capAfter}, startStorageBuild(), storageBuildWork(vid), storageBuildActive()
// rules:
//   - full_plate_on_flow: the bigger plate opens on food that keeps coming in above what Haven eats, with a cushion, no hunger stretch, no ration vote and no hard season unprovided for; never on a full shelf alone; an old save with no record stays shut (code: wellFedPlate, wellFedIntake)
//   - full_plate_has_a_price: everyone at Haven, the bearer too, eats the bigger plate from the pantry, so overreaching closes it (code: wellFedPlate; game.js villagerMealDay, villageMeal)
//   - full_plate_feeds_practice: past a full plate only what the person did that day grows, on its track or the bearer's practised ability; no deed, no growth, no deed added (code: wellFedGrow, wellFedPractice)
//   - kept_not_vanished: a villager's kept share is stored as real dried items; a full store sends the rest to the pantry (code: keepSplit, ownStoreAdd; game.js villagerMealDay, villageLives ambient haul)
//   - personality_data: how much is kept comes only from sharing style and temperament data, never a flat number (code: selfishness)
//   - kinds_kept: pot, surplus and duty food carries its kind and taste axis (code: catchKind; game.js stockSurplus, resolveOneAssignment)
//   - feed_from_stores: feeding draws stored food (pantry or own store), never the eater's body (code: feedIt)
//   - feed_surplus_only: the pantry feeds only above the plenty line, and never under a hunger stretch (code: feedHeadroomKcal, prodThrottleEngaged)
//   - winter_first: while a hard season is here or ahead, the pantry feeds no growth until preserved food covers leanReserveDays (code: feedHeadroomKcal, hardSeasonAhead)
//   - winter_known_before_shown: the stores line names the lean season and the nights put by only when the bearer could know it: here, warned at dawn, lived on this land (up to leanKnownDays ahead), or the bearer told the hall to put food by (code: winterStores)
//   - feed_one_a_day: one feeding per person per day, at Haven (code: feedGate)
//   - own_store_owner_only: a keeper's store feeds its owner's meals and growth only, and growth only while Haven is fed (code: ownStoreDraw, villageFeedTick, feedGate)
//   - hungry_haven_share: when the shared stores run low, keepers bring out kept food by selfishness (early and fully, at the bare shelf with a reserve, or only on the scattering night, part, bonded friends first); an unbonded hoarder may leave with it; the dead leave theirs to Haven (code: hungerShareTick, ownStoreOnLeave; game.js villageEats; betrayal.js removeVillager)
//   - haven_work_ledger: on Haven duty a deed is all Haven's; on their own pursuit only the share they give Haven is pulling weight (code: deedForHaven; tracks.js creditDeed)
//   - work_food: a villager's food is what their work brought home: the parts worked, the ground's stock and vigor, the season, the person's skill, age and health; a hunter takes the game actually on the tiles walked, a fisher the fish in the water; the one draw moves a trip by no more than workFood.spread; no flat day (code: foodTripCatch, takeGameNear, workerBody; game.js villagerMealDay, npcNodeTravel)
//   - food_roles: who gathers, hunts, fishes or cooks leans by job, path, temperament and range; Haven's need sets how hard they go (code: foodRoleLean, havenFoodNeed, foodWorkPick; villager-objectives.js objPick)
//   - hunt_difficulty_twice: how hard an animal is counts twice on purpose, for two questions: can these hands take it at all, and how long does it take them (code: gameInHand, huntRate)
//   - hunt_trail_kept: progress on a hunt is the person's own, for that kind of animal only, and fades without hunting it (code: huntTrail, takeGameNear)
//   - what_pays: a person weighs each food role by what it has brought home per part (their own trips, else Haven's); cooks put food by only while a hard season is still ahead, and each cook already at the racks halves the pull on the next (code: noteFoodReturn, foodReturnExpect, foodWorkPick; game.js npcNodeTravel)
//   - walk_on: a forager who finds the patch picked bare remembers it bare and walks on to the neighbouring patch that still holds food, losing workFood.walkOnParts; with none near they scrape; the ground is remembered by what it actually gave (code: foodTripCatch; villager-brain.js vbrainForageYield opts.quiet, spatialScores)
//   - asked_as_own: someone asked to forage, hunt or fish, and whoever runs that work, is paid as for a trip of their own on the same ground: no draw, one day's work a day, home by night (code: dutyFood, foodTripHaul; game.js resolveOneAssignment)
//   - ask_says_what_it_brings: before you ask for food work the card says what a day of that work, chosen or asked, has been bringing home, theirs or else what others here bring, beside what a day left to themselves brings; food is counted under the work that brought it (a fisher who lands nothing and gathers has foraged), untried work says so, and so does work with too few days; days asked that brought nothing count, and fishing has no figure while the water holds no fish; never a guess (code: noteFoodWork, noteFoodDay, askFoodRead, ownDayRead; havenLife.js havenPersonActs)
//   - food_reach: how far a person walks for food is their own range, one tile more when the near ground is picked bare, and a homebody goes out once Haven is half short; no drawn distance (code: foodReach; villager-objectives.js objPick)
//   - lean_known_through_people: Haven's people put food by for a hard season still ahead only when the bearer told them (the evening's Put food by) or Haven has lived a lean season on this land; once it is here everyone sees it (code: havenKnowsLean, winterPutByOpen, putByAskDue, answerPutBy; havenLife.js ASKS putby)
//   - take_leaves_haven: a take from Haven's stores is priced by what it leaves Haven, in the same whole nights as the evening's stores line, never a second count (code: havenTakeWords, havenDaysAfter; game.js pantryNightsFor, pantryDaysEstimate)
//   - take_past_plenty: each day the bearer may take a day's food (fullLine) plus the stores' plenty (feedHeadroomKcal), read at the day's first take; past it the take is marked before it is made, and someone at Haven who saw it says so by who they are, every time, trust -2 (the old silent notice, no new penalty); nobody near, nobody reacts (agent decision 2026-12-24, OPEN-QUESTIONS.md) (code: pantryTakeNote, pantryTakeOpen, pantryTakeJudge; game.js takeFromPantry, takeFromPantryBulk)
//   - light_fingers_seen_by_who_is_there: with the thief gift, a take within the day's allowance is free and never theft; past it, it is seen only if the sharpest one in the hall (temperament, hunger, a grudge) is sharp enough for everything lifted past the allowance that day; unseen, nobody reacts and 'No one sees' is true; seen, caught, trust -20, the only reaction to that take; the hall and how watchful each is, as far as the bearer knows them, show before the press; no dice (agent decision w9 2026-12-25, OPEN-QUESTIONS.md) (code: lightFingersTake, lightFingersWatch, lightFingersSharp; game.js takeFromPantry, takeFromPantryBulk; app.js take card)
//   - storage_is_work: bigger bins cost parts of people's hands (fewer with a builder or the stash's stone, branches and fiber) and raise the pantry cap by half when done (code: storageBuildOffer, startStorageBuild, storageBuildWork; havenLife.js 'storage')
// consumes:
//   - Game.data.characterGen.sharingPot, Game.data.characterGen.workFood, Game.data.characterGen.storageBuild, Game.data.tracks.feed
//   - pantryDraw(), pantryFreshKcal(), pantryFreshDays(), prodThrottleEngaged(), specialistSkill(), villagerCalling(), villagerNeedTrack(), gainTrackXP(), learnSkill(), stageEvolution(), abilityLevelBonus(), abilityDef(), sharesThePot(), vbrainCommit(), tele(), pairAffinity(), npcNeeds(), famineGraceDays(), removeVillager(), firstRef(), journalNote()
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const warn = (where, e) => { try { console.warn('[foodStore] ' + where, e); } catch (e2) { /* no console */ } };
  const pot = () => (((Game.data || {}).characterGen || {}).sharingPot) || {};
  const feedCfg = () => (((Game.data || {}).tracks || {}).feed) || {};
  const takeCfg = () => (feedCfg().take) || {};
  // Days of the bearer's own food a day's takes may hold before they reach
  // into what Haven needs (tracks.json feed.take.allowDays).
  const allowDays = () => { const d = +takeCfg().allowDays; return d > 0 ? d : 1; };
  const dayOf = (g) => ((g.state || {}).scholar || {}).day || 0;
  const FOOD_TASKS = ['forage', 'fish', 'hunt', 'garden']; // work you can ask for that brings food
  const UNIT = 200; // kcal per kept unit before drying, as the pot's units

  // What a day's catch is, by what the villager did and who they are.
  const KINDS = {
    meat: { kind: 'meat', name: 'Fresh meat', foodKind: 'meat', raw: true, dried: 'Dried meat' },
    fish: { kind: 'fish', name: 'Fresh fish', foodKind: 'meat', raw: true, dried: 'Smoked fish' },
    greens: { kind: 'greens', name: 'Foraged greens', foodKind: 'plant', dried: 'Dried greens' },
  };

  const methods = {
    // selfishness(person): the share of a surplus this person keeps for
    // themself. Sharing style sets it, temperament nudges it (data).
    selfishness(personOrVid) {
      try {
        const p = typeof personOrVid === 'string' ? (this.getPerson ? this.getPerson(personOrVid) : null) : personOrVid;
        const pers = (p && p.personality) || {};
        const keep = pot().keep || {}, nudge = pot().temperKeep || {};
        const base = typeof keep[pers.sharing] === 'number' ? keep[pers.sharing] : (typeof keep._default === 'number' ? keep._default : 0.25);
        const t = typeof nudge[pers.temperament] === 'number' ? nudge[pers.temperament] : 0;
        return Math.max(0, Math.min(1, base + t));
      } catch (e) { warn('selfishness', e); return 0.25; }
    },

    // catchKind: today's duty first (a hunt brings meat, the creek fish, a
    // forage or the garden greens), then the path they are growing into,
    // then the work they did before. Everyone else gathers greens.
    catchKind(person, vid, v) {
      try {
        const vv = v || (this.state && this.state.village) || {};
        const a = (vv.assignments || {})[vid];
        const task = a && a.task;
        if (task === 'hunt' || task === 'deadfall') return KINDS.meat;
        if (task === 'fish') return KINDS.fish;
        if (task === 'forage' || task === 'garden') return KINDS.greens;
        const occ = String((person && (person.formerOccupation || person.occupation)) || '').toLowerCase();
        if (/fisherman|fishing guide|sailor|fishmonger/.test(occ)) return KINDS.fish;
        let path = null;
        try { const c = this.villagerCalling ? this.villagerCalling(vid) : null; path = c && c.path; } catch (e) { warn('calling', e); }
        if (path === 'hunter') return KINDS.meat;
        if (path === 'forager') return KINDS.greens;
        if (/hunting guide|butcher|rancher|trapper|hunter/.test(occ)) return KINDS.meat;
        return KINDS.greens;
      } catch (e) { warn('catchKind', e); return KINDS.greens; }
    },

    catchKindNamed(k) { return KINDS[k] || KINDS.greens; },

    ownStore(vid) {
      const v = this.state.village || (this.state.village = {});
      v.ownStores = v.ownStores || {};
      return (v.ownStores[vid] = v.ownStores[vid] || []);
    },
    ownStoreKcal(vid) {
      try {
        const st = ((this.state.village || {}).ownStores || {})[vid] || [];
        return st.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
      } catch (e) { warn('ownStoreKcal', e); return 0; }
    },
    // ownStoreRot: kept food spoils like any other; what turned is thrown out.
    ownStoreRot(vid) {
      try {
        const st = ((this.state.village || {}).ownStores || {})[vid];
        if (!st || !st.length) return 0;
        const day = dayOf(this);
        let lost = 0;
        for (let i = st.length - 1; i >= 0; i--) {
          const it = st[i];
          if (!it || (it.units || 0) <= 0 || (it.spoilDay != null && it.spoilDay <= day)) {
            if (it) lost += (it.kcalEach || 0) * Math.max(0, it.units || 0);
            st.splice(i, 1);
          }
        }
        return lost;
      } catch (e) { warn('ownStoreRot', e); return 0; }
    },
    // ownStoreAdd(vid, kcal, kind): keep kcal of the day's catch. It is dried
    // at home for keeping (a preserver does it better), in whole units; the
    // sub-unit rest waits for the next day's keep. Returns the kcal (before
    // drying) the store could not take: the caller sends it to the pantry.
    ownStoreAdd(vid, kcal, kind) {
      try {
        if (!(kcal > 0) || !vid) return 0;
        const v = this.state.village;
        const S = pot().store || {};
        const cap = S.capKcal || 6000;
        const k = kind || KINDS.greens;
        let skill = 0;
        try { skill = this.specialistSkill ? this.specialistSkill(this.getPerson(vid) || {}, 'preserver') : 0; } catch (e) { warn('preserver skill', e); }
        const mult = skill > 0 ? Math.min(1, 0.95 + 0.02 * skill) : (S.dryMult || 0.8);
        const shelf = skill > 0 ? 30 + 5 * skill : (S.shelfDays || 15);
        v.ownRemainder = v.ownRemainder || {};
        const total = (Number(v.ownRemainder[vid]) || 0) + kcal;
        let units = Math.floor(total / UNIT);
        const room = Math.max(0, cap - this.ownStoreKcal(vid));
        const per = Math.max(1, Math.round(UNIT * mult));
        const fit = Math.floor(room / per);
        let over = 0;
        // a store that cannot take it all sends everything it did not take
        if (units > fit) { units = fit; over = total - units * UNIT; }
        v.ownRemainder[vid] = total - (units * UNIT) - over;
        if (units > 0) {
          const st = this.ownStore(vid);
          const day = dayOf(this);
          const item = { name: k.dried, kcalEach: per, units, foodKind: k.foodKind, foodState: 'preserved',
            spoilDay: day + shelf, safe: true, edible: true, kg: Math.round(per * 0.3) / 1000, keptBy: vid };
          const same = st.find(i => i.name === item.name && i.kcalEach === item.kcalEach && i.spoilDay === item.spoilDay);
          if (same) same.units += units; else st.push(item);
        }
        return over;
      } catch (e) { warn('ownStoreAdd', e); return kcal; }
    },
    // ownStoreDraw(vid, want): the owner eats from their own store, the
    // soonest to turn first. Returns kcal eaten.
    ownStoreDraw(vid, want) {
      try {
        if (!(want > 0)) return 0;
        this.ownStoreRot(vid);
        const st = ((this.state.village || {}).ownStores || {})[vid];
        if (!st || !st.length) return 0;
        st.sort((a, b) => (a.spoilDay || 0) - (b.spoilDay || 0));
        let got = 0;
        for (const it of st) {
          if (got >= want) break;
          const per = it.kcalEach || 0;
          if (per <= 0) continue;
          const n = Math.min(it.units || 0, Math.max(1, Math.floor((want - got) / per)));
          if (n <= 0) continue;
          if (got > 0 && got + n * per > want + per / 2) break;
          it.units -= n; got += n * per;
        }
        for (let i = st.length - 1; i >= 0; i--) if ((st[i].units || 0) <= 0) st.splice(i, 1);
        return got;
      } catch (e) { warn('ownStoreDraw', e); return 0; }
    },
    // keepSplit(person, trustFactor, kcal): a surplus, split by who they are.
    // Haven gets what trust and temperament give; the rest is kept.
    keepSplit(person, trustFactor, kcal) {
      const s = this.selfishness(person);
      const t = trustFactor == null ? 1 : Math.max(0, Math.min(1, trustFactor));
      const haven = kcal * t * (1 - s);
      return { haven, own: Math.max(0, kcal - haven), s };
    },

    // keepHaul(vid, kcal, kind): a haul they carried home, split by who
    // they are: their share into their own store, the rest for Haven.
    // Returns the kcal they kept (a full store's overflow goes to Haven).
    keepHaul(vid, kcal, kind) {
      try {
        if (!(kcal > 0) || !vid) return 0;
        const sp = this.keepSplit(this.getPerson ? this.getPerson(vid) : null, 1, kcal);
        if (!(sp.own > 0)) return 0;
        return Math.max(0, sp.own - this.ownStoreAdd(vid, sp.own, kind));
      } catch (e) { warn('keepHaul', e); return 0; }
    },

    // deedForHaven(who): how much of a deed's work was for Haven. On a
    // Haven duty (a standing order, a duty or chore they took up), all of
    // it. On their own pursuit, the share of its fruit they give Haven.
    deedForHaven(who) {
      try {
        if (!who || who === 'player' || (this.villagerId && who === this.villagerId)) return 1;
        const v = this.state.village || {};
        const a = (v.assignments || {})[who];
        if (a && a.task && a.task !== 'rest') return 1;
        let c = null;
        try { c = this.vbrainCommit ? this.vbrainCommit(who) : null; } catch (e) { warn('commit', e); }
        if (c && c.day === dayOf(this) && /^(DUTY|ASSIGN|HAVEN_CHORE|GUARD|WATER)$/.test(String(c.kind || ''))) return 1;
        return 1 - this.selfishness(who);
      } catch (e) { warn('deedForHaven', e); return 1; }
    },

    // ---------- A HUNGRY HAVEN: KEEPERS SHARE ----------
    // Agent decision 2026-12-16 (coordinator's direction, not Steve's words;
    // Steve 2026-12-15: "To varying degree of selfishness depending on
    // personality."). When Haven's shared stores run out, the people who
    // kept food back decide what to do with it, each as who they are:
    // the least selfish bring it out early and fully, the middle ones once
    // the shelves are about to go bare (keeping a few days back), the most
    // selfish only on the night Haven would scatter, part of it, and to
    // the people they are bonded to first. A hoarder bonded to no one may
    // slip away with it instead (the leaving path, removeVillager 'left').
    // Numbers: characterGen.json sharingPot.hungerShare.
    //
    // havenHungerLevel() -> 0 fed, 1 low, 2 nearly bare, 3 the scattering
    // night (the pantry empty and one more empty night ends Haven).
    havenHungerLevel() {
      try {
        const v = this.state.village || {};
        const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
        const hist = (v.eatHistory || []).filter(x => x > 0).slice(-3);
        const perDay = hist.length ? hist.reduce((a, b) => a + b, 0) / hist.length : Math.max(1, (v.roster || []).length) * 2000;
        return this.fireHungerLevel(pk, perDay, v.hungryDays || 0);
      } catch (e) { warn('havenHungerLevel', e); return 0; }
    },
    // fireHungerLevel(pk, perDay, hungryDays): the hunger ladder for any
    // fire's store (Haven's, or a foreign fire's), lifted from
    // havenHungerLevel: pk kcal against perDay eaten, hungryDays empty
    // nights so far. -> 0 fed, 1 low, 2 nearly bare, 3 the scattering night.
    fireHungerLevel(pk, perDay, hungryDays) {
      const H = pot().hungerShare || {};
      let limit = 3;
      try { if (this.famineGraceDays) limit = this.famineGraceDays(); } catch (e) { warn('famine grace', e); }
      if (pk <= 0 && (hungryDays || 0) + 1 >= limit) return 3;
      if (pk < (H.emptyDays == null ? 0.5 : H.emptyDays) * perDay) return 2;
      if (pk < (H.lowDays == null ? 2 : H.lowDays) * perDay) return 1;
      return 0;
    },
    // ownStoreTake(vid, want): take up to want kcal of real items out of a
    // keeper's store, the soonest to turn first. -> [{item, units}]
    ownStoreTake(vid, want) {
      const out = [];
      try {
        this.ownStoreRot(vid);
        const st = ((this.state.village || {}).ownStores || {})[vid];
        if (!st || !(want > 0)) return out;
        st.sort((a, b) => (a.spoilDay || 0) - (b.spoilDay || 0));
        let got = 0;
        for (const it of st) {
          if (got >= want) break;
          const per = it.kcalEach || 0;
          if (per <= 0) continue;
          const n = Math.min(it.units || 0, Math.ceil((want - got) / per));
          if (n <= 0) continue;
          it.units -= n; got += n * per;
          out.push({ item: it, units: n });
        }
        for (let i = st.length - 1; i >= 0; i--) if ((st[i].units || 0) <= 0) st.splice(i, 1);
      } catch (e) { warn('ownStoreTake', e); }
      return out;
    },
    // pantryTakeIn(taken): kept items join Haven's pantry as they are
    // (their kind, their keeping, their spoil day). -> kcal added
    pantryTakeIn(taken) {
      let k = 0;
      try {
        const v = this.state.village; v.pantry = v.pantry || [];
        for (const t of taken || []) {
          const it = t.item;
          const row = { name: it.name, kcalEach: it.kcalEach, units: t.units, spoilDay: it.spoilDay, safe: true, edible: true,
            kg: it.kg, foodState: it.foodState || 'preserved', ...(it.foodKind ? { foodKind: it.foodKind } : {}) };
          const same = this.stacksMatch ? v.pantry.find(p => this.stacksMatch(p, row)) : null;
          if (same) same.units += row.units; else v.pantry.push(row);
          k += (it.kcalEach || 0) * t.units;
        }
      } catch (e) { warn('pantryTakeIn', e); }
      return k;
    },
    // ownStoreOnLeave(vid, how): a keeper leaving Haven. The dead leave
    // their kept food to Haven; anyone who walks away takes it with them.
    ownStoreOnLeave(vid, how) {
      try {
        const v = this.state.village || {};
        if (!v.ownStores || !v.ownStores[vid]) return 0;
        let k = 0;
        if (how === 'killed' || how === 'died' || how === 'starved') {
          k = this.pantryTakeIn(this.ownStoreTake(vid, Infinity));
        }
        delete v.ownStores[vid];
        if (v.ownRemainder) delete v.ownRemainder[vid];
        return k;
      } catch (e) { warn('ownStoreOnLeave', e); return 0; }
    },
    // hungerShareTick(): after the evening meal, before the empty-pantry
    // count. -> {level, toPantry, toFriends, slipped, givers}
    hungerShareTick() {
      const res = { level: 0, toPantry: 0, toFriends: 0, slipped: 0, givers: [] };
      try {
        const v = this.state.village || {}, H = pot().hungerShare || {};
        if (this.over || !v.ownStores) return res;
        const level = res.level = this.havenHungerLevel();
        if (level <= 0) return res;
        const away = v.away || {};
        const name = (id) => { try { return this.firstRef ? this.firstRef(id) : String(this.displayName(id)).split(' ')[0]; } catch (e) { warn('name', e); return 'Someone'; } };
        const keepers = (v.roster || []).filter(id => id && id !== this.villagerId && !away[id] && this.ownStoreKcal(id) > 0)
          .map(id => ({ id, s: this.selfishness(id), p: this.getPerson ? this.getPerson(id) : null }))
          .sort((a, b) => a.s - b.s);
        const bondMin = H.bondMin == null ? 20 : H.bondMin;
        const bondedTo = (id) => (v.roster || []).filter(r => r !== id && r !== this.villagerId && !away[r] &&
          (this.pairAffinity ? this.pairAffinity(id, r) : 0) >= bondMin);
        // a hoarder bonded to no one may slip away with what they kept
        if (level >= 2) {
          const slip = keepers.filter(k => k.s >= (H.slipKeepMin == null ? 0.7 : H.slipKeepMin) &&
            this.ownStoreKcal(k.id) >= ((k.p && k.p.kcalPerDay) || 2000) && !bondedTo(k.id).length);
          if (slip.length && Math.random() < (H.slipChance == null ? 0.25 : H.slipChance)) {
            const k = slip[slip.length - 1];
            const kept = this.ownStoreKcal(k.id), nm = name(k.id);
            this.say(`🎒 ${nm} is gone by morning, and so is everything ${nm} had put by: about ${Math.round(kept / 100) * 100} kcal of dried food that was never Haven's.`);
            try { if (this.journalNote) this.journalNote('village', 'left', `${nm} left a hungry Haven with their own stores.`); } catch (e) { warn('journal', e); }
            try { this.removeVillager(k.id, 'left'); } catch (e) { warn('slip leave', e); }
            res.slipped = 1;
            try { this.tele('food_hoard_left', { who: k.id, kcal: Math.round(kept) }); } catch (e) { warn('tele', e); }
          }
        }
        const early = H.earlyBelowKeep == null ? 0.3 : H.earlyBelowKeep;
        const mid = H.emptyBelowKeep == null ? 0.6 : H.emptyBelowKeep;
        const friendsLine = [];
        for (const k of keepers) {
          if ((v.roster || []).indexOf(k.id) < 0) continue;
          const needLevel = k.s < early ? 1 : k.s < mid ? 2 : 3;
          if (level < needLevel) continue;
          const perDay = (k.p && k.p.kcalPerDay) || 2000;
          const reserve = (H.reserveDaysPerKeep == null ? 4 : H.reserveDaysPerKeep) * k.s * perDay;
          let spare = Math.max(0, this.ownStoreKcal(k.id) - reserve);
          if (needLevel >= 3) spare *= (H.partShareAtLast == null ? 0.5 : H.partShareAtLast);
          if (spare < 100) continue;
          // the selfish feed the people they are bonded to first
          if (k.s >= (H.bondFirstKeep == null ? 0.5 : H.bondFirstKeep)) {
            const fed = [];
            for (const r of bondedTo(k.id)) {
              if (spare < 100) break;
              const n = this.npcNeeds ? this.npcNeeds(r) : null;
              if (!n || (n.hunger || 0) < (H.friendHungerMin == null ? 40 : H.friendHungerMin)) continue;
              const rp = this.getPerson ? this.getPerson(r) : null, need = (rp && rp.kcalPerDay) || 2000;
              const got = this.ownStoreDraw(k.id, Math.min(spare, need * 0.5));
              if (got <= 0) continue;
              n.hunger = Math.max(0, n.hunger - Math.round((got / need) * 70));
              spare -= got; res.toFriends += got; fed.push(name(r));
            }
            if (fed.length) friendsLine.push(`${name(k.id)} feeds ${fed.join(' and ')} from what ${name(k.id)} kept, and no one else`);
          }
          if (spare < 100) continue;
          const added = this.pantryTakeIn(this.ownStoreTake(k.id, spare));
          if (added > 0) { res.toPantry += added; res.givers.push({ id: k.id, kcal: added, s: k.s }); }
        }
        if (res.givers.length) {
          const names = res.givers.map(g => name(g.id));
          const who = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
          const when = level >= 3 ? 'With Haven one empty night from breaking,' : level >= 2 ? 'With the shelves going bare,' : 'With the stores running low,';
          this.say(`🍲 ${when} ${who} ${names.length === 1 ? 'brings' : 'bring'} out what they had put by: about ${Math.round(res.toPantry / 100) * 100} kcal for everyone.`);
        }
        if (friendsLine.length) this.say(`🤝 ${friendsLine.join('. ')}.`);
        if (res.toPantry || res.toFriends) { try { this.tele('food_hunger_share', { level, toPantry: Math.round(res.toPantry), toFriends: Math.round(res.toFriends), givers: res.givers.length }); } catch (e) { warn('tele', e); } }
      } catch (e) { warn('hungerShareTick', e); }
      return res;
    },
    // ---------------- A FULL PLATE (2026-12-24) ----------------
    // wellFedCfg(): tracks.json wellFed with its defaults.
    wellFedCfg() {
      const c = (((this.data || {}).tracks || {}).wellFed) || {};
      const num = (x, d) => (x == null || !isFinite(Number(x))) ? d : Number(x);
      return { on: c.on === true, window: Math.max(1, Math.round(num(c.window, 7))), inOver: num(c.inOver, 1.1),
        cushionDays: num(c.cushionDays, 2), plate: Math.max(1, num(c.plate, 1.25)), growSlope: Math.max(0, num(c.growSlope, 4)),
        lines: c.lines || [], playerLines: c.playerLines || [] };
    },
    // wellFedIntake(): what came into the pantry over the last window
    // day-ends against what Haven ate: {in, eaten, days} from pantryHist (the
    // pantry at each day's end) and eatHistory (what was eaten at each day's
    // end), both written in villageEats at the same day-end. null until the
    // pantry has window + 1 day-ends on record.
    wellFedIntake() {
      const v = this.state.village || {};
      const W = this.wellFedCfg().window;
      const h = v.pantryHist || [], e = v.eatHistory || [];
      if (h.length < W + 1 || e.length < W) return null;
      const eaten = e.slice(-W).reduce((t, x) => t + (Number(x) || 0), 0);
      return { in: (h[h.length - 1] - h[h.length - 1 - W]) + eaten, eaten, days: W };
    },
    // wellFedPlate(): how big Haven's plate is tonight, 1 (an ordinary plate)
    // or wellFed.plate when food has kept coming in comfortably above what
    // Haven eats, with a cushion, no hunger stretch, no ration vote and no
    // hard season unprovided for. One reading per day-end.
    wellFedPlate() {
      try {
        const C = this.wellFedCfg();
        if (!C.on) return 1;
        const v = this.state.village || {};
        const day = dayOf(this);
        if (v._wellFedRead && v._wellFedRead.day === day) return v._wellFedRead.plate;
        let plate = 1;
        const I = this.wellFedIntake();
        if (I && I.eaten > 0 && I.in >= C.inOver * I.eaten) {
          const pk = this.pantryKcal ? this.pantryKcal() : (v.pantryKcal || 0);
          const hungry = (v.hungryDays || 0) > 0 || (this.havenHungerLevel && this.havenHungerLevel() > 0);
          const rations = !!(v.rationing && (v.rationing.until || 0) >= day);
          const winter = !!(this.hardSeasonAhead && this.hardSeasonAhead() && this.winterPutByShort && this.winterPutByShort());
          if (pk >= C.cushionDays * I.eaten / I.days && !hungry && !rations && !winter) plate = C.plate;
        }
        v._wellFedRead = { day, plate };
        return plate;
      } catch (e) { warn('wellFedPlate', e); return 1; }
    },
    // wellFedPractice(who, day): what this person did today, for the plate to
    // grow: {kind:'track', track} from the day's most-done deed, or for the
    // bearer {kind:'ability', ab} when they practised a System ability more
    // than they did deeds. null: no deed, no growth.
    wellFedPractice(who, day) {
      const isPlayer = who === 'player' || (this.villagerId && who === this.villagerId);
      const s = this.state.scholar || {}, v = this.state.village || {};
      const book = isPlayer ? (s.deedDay || {}) : ((v.npcDeedDay || {})[who] || {});
      const deeds = ((this.trackData ? this.trackData() : {}).deeds) || {};
      let best = null, bestN = 0, total = 0;
      for (const id of Object.keys(book)) {
        const r = book[id];
        if (!r || r.day !== day || !(r.n > 0) || !deeds[id]) continue;
        total += r.n;
        if (r.n > bestN) { best = deeds[id].track; bestN = r.n; }
      }
      if (isPlayer) {
        const uses = {};
        for (const u of (s.abilityUseLog || [])) if (u && u.day === day && u.id) uses[u.id] = (uses[u.id] || 0) + 1;
        let abId = null, abN = 0;
        for (const id of Object.keys(uses)) {
          const ab = (s.abilities || []).find(a => a && a.id === id);
          if (ab && (ab.level || 1) < 3 && uses[id] > abN) { abId = id; abN = uses[id]; }
        }
        if (abId && abN > total) return { kind: 'ability', ab: (s.abilities || []).find(a => a && a.id === abId) };
      } else {
        const g = this.giftPractice ? this.giftPractice(who, day) : null;
        if (g && g.n > total) return { kind: 'ability', gift: g };
      }
      return best ? { kind: 'track', track: best } : null;
    },
    // wellFedGrow(who, r, day): a night past a full plate grows the day's
    // practice: growSlope x (r - 1), r held at the plate, fractions carried.
    // The same for the bearer and every resident. -> whole XP given
    wellFedGrow(who, r, day) {
      try {
        const C = this.wellFedCfg();
        if (!C.on || !(r > 1)) return 0;
        const isPlayer = who === 'player' || (this.villagerId && who === this.villagerId);
        const what = this.wellFedPractice(who, day);
        if (!what) return 0;
        const v = this.state.village || {}, s = this.state.scholar || {};
        const key = isPlayer ? 'player' : who;
        v.wellFedCarry = v.wellFedCarry || {};
        const carry = (v.wellFedCarry[key] || 0) + C.growSlope * (Math.min(r, C.plate) - 1);
        const whole = Math.floor(carry);
        v.wellFedCarry[key] = carry - whole;
        if (!(whole > 0)) return 0;
        if (what.gift) this.giftGrows(who, what.gift.id, what.gift.rec, whole);
        else if (what.kind === 'ability') {
          if (this.bearerGiftGrows) this.bearerGiftGrows(what.ab, whole); // felt, as a villager's is: no name, no level
        } else if (this.gainTrackXP) this.gainTrackXP(key, what.track, whole, 'well-fed');
        try { this.tele && this.tele('food_wellfed', { who: key, kind: what.kind, target: what.gift ? what.gift.id : what.kind === 'ability' ? what.ab.id : what.track, xp: whole }); } catch (e) { warn('tele', e); }
        if (isPlayer) {
          const L = C.playerLines;
          if (L.length && v._wellFedSaidP !== day) { v._wellFedSaidP = day; this.say('🍲 ' + L[day % L.length]); }
        } else if (C.lines.length && v._wellFedSaid !== day && this.scholarAtHaven && this.scholarAtHaven()) {
          v._wellFedSaid = day;
          const nouns = ((this.trackData ? this.trackData() : {}).nouns) || {};
          const name = this.displayName ? this.displayName(who) : 'Someone';
          const line = C.lines[day % C.lines.length].replace('{name}', name).replace('{work}', what.kind === 'track' ? (nouns[what.track] || 'work') : 'work');
          this.say('🍲 ' + line);
        }
        return whole;
      } catch (e) { warn('wellFedGrow', e); return 0; }
    },

    // ---------- FEED IT ----------
    // The pantry's feedable surplus: fresh food above the plenty line
    // (tracks.json feed.plentyDays fresh days at what Haven eats a day, and only
    // once prodThrottleEngaged reports plenty).
    // WINTER FIRST: while a hard season is here or coming, the stores feed
    // no growth until what is put by (preserved) covers leanReserveDays.
    feedHeadroomKcal() {
      try {
        if (!this.prodThrottleEngaged || !this.prodThrottleEngaged()) return 0;
        const F = feedCfg();
        const fk = this.pantryFreshKcal(), fd = this.pantryFreshDays();
        if (!(fd > 0)) return 0;
        const perDay = fk / fd;
        const line = (F.plentyDays || 4) * perDay;
        if (this.hardSeasonAhead()) {
          const kept = this.pantryPreservedKcal();
          if (kept < (F.leanReserveDays || 20) * perDay) return 0;
        }
        return Math.max(0, Math.floor(fk - line));
      } catch (e) { warn('feedHeadroomKcal', e); return 0; }
    },
    // pantryPreservedKcal(): food put by for keeping (smoked, dried,
    // rendered, pemmican), not yet spoiled.
    pantryPreservedKcal() {
      let t = 0;
      try {
        for (const it of ((this.state.village || {}).pantry || [])) {
          if (!it) continue;
          if (!(it.foodState === 'preserved' || it.foodState === 'rendered' || (it.foodKind || '') === 'pemmican')) continue;
          if (this.isSpoiled && this.isSpoiled(it)) continue;
          t += (it.kcalEach || 0) * (it.units || 1);
        }
      } catch (e) { warn('pantryPreservedKcal', e); }
      return t;
    },
    // hardSeasonAhead(): the land is about to give clearly less (or already
    // does): a lean season, or the season's food falling by seasonDrop
    // within seasonLookDays. Public knowledge: anyone who has lived a year
    // here knows winter comes. -> {inDays, food, from} | null
    // WINTER PUT-BY (agent decision 2026-12-16, for the coordinator's famine
    // fix; Steve: "Food should be one of the biggest limiters to success and
    // survival of a haven."): a hard season is here or coming and what is put
    // by (preserved) covers less than leanReserveDays of what Haven eats. While
    // it is open nobody eases off food work (prodThrottleEngaged) and every
    // rack is used (the cook's racks-full guard stands down).
    // A season still ahead counts only when Haven knows it is coming
    // (havenKnowsLean, pressure D 2026-12-18).
    winterPutByOpen() {
      try {
        const hs = this.hardSeasonAhead();
        if (!hs) return false;
        // asked every day: on a lean day it also marks the season lived here
        const knows = this.havenKnowsLean();
        if (hs.inDays > 0 && !knows) return false;
        return this.winterPutByShort();
      } catch (e) { warn('winterPutByOpen', e); return false; }
    },
    // LEAN KNOWN THROUGH PEOPLE (pressure D, 2026-12-18; PRESSURE-PROPOSAL.md
    // D: "Haven's food runs on the player's decisions ... what to put by
    // before the lean season"). Haven's people put food by for a hard
    // season still ahead only when someone at Haven knows it is coming:
    // the bearer told them (the evening's "Put food by", the dawn and the
    // fire say the land turns lean), or Haven has already lived a lean
    // season on this land. Once the season is here, everyone sees it.
    // -> {why: 'told'|'lived'} | null
    havenKnowsLean() {
      try {
        const v = this.state.village || {};
        const d = dayOf(this);
        const land = String(this.homeRegion || 'here');
        if (this.isLeanSeason && this.isLeanSeason(d)) { v.leanLived = v.leanLived || {}; if (v.leanLived[land] == null) v.leanLived[land] = d; }
        if (v.putByCall && d <= (v.putByCall.until || 0)) return { why: 'told' };
        if (v.leanLived && v.leanLived[land] != null && v.leanLived[land] < d) return { why: 'lived' };
        return null;
      } catch (e) { warn('havenKnowsLean', e); return null; }
    },
    // putByAskDue(): the evening asks the bearer, who reads the land's turn
    // at dawn, while Haven does not know a hard season is coming and too
    // little is put by. Asked once a season: the bearer's no holds until
    // the season arrives (Steve 2026-12-18: "Make sure there's no busy
    // work"), and a land Haven has lived a lean season on is never asked.
    // -> {inDays} | null
    putByAskDue() {
      try {
        const hs = this.hardSeasonAhead();
        if (!hs || !(hs.inDays > 0) || this.havenKnowsLean()) return null;
        if (!this.winterPutByShort()) return null;
        const v = this.state.village || {};
        if (v.putByDeclined && dayOf(this) <= (v.putByDeclined.until || 0)) return null;
        return { inDays: hs.inDays };
      } catch (e) { warn('putByAskDue', e); return null; }
    },
    // answerPutBy('putby'|'later'): the bearer tells the hall, and the word
    // holds until the hard season arrives: food work stays on (no hands
    // eased to wood, water and stone) and the cooks pull to the racks. Or
    // the bearer keeps the hands on other work, and that holds for the
    // season too.
    answerPutBy(choice) {
      try {
        const v = this.state.village || {};
        const d = dayOf(this);
        const hs = this.hardSeasonAhead();
        if (choice !== 'putby') { v.putByDeclined = { day: d, until: d + Math.max(0, (hs && hs.inDays) || 0) }; return { ok: true, later: true }; }
        if (!hs || !(hs.inDays > 0)) return { ok: false, why: 'The lean season is already here.' };
        v.putByCall = { day: d, until: d + hs.inDays };
        this.say(`You tell the hall the land turns lean in ${hs.inDays === 1 ? 'a day' : hs.inDays + ' days'}. The cooks start putting food by, smoked and dried, against the hungry weeks.`);
        return { ok: true };
      } catch (e) { warn('answerPutBy', e); return { ok: false, why: 'error' }; }
    },
    // WINTER ON THE STORES LINE (early stakes, Steve 2027-01-01: "The stores
    // line shows the winter you're preparing for, e.g. 'Winter in 30 days:
    // you have 4 of 20 nights put by'"). winterStores(): the lean season
    // coming or here, against the nights of Haven's eating that what is put
    // by (pantryPreservedKcal) would cover, by winterPutByShort's own
    // measure, of the leanReserveDays the winter-first gate wants. Only when
    // the bearer could know it ("If you don't know, it doesn't show."): the
    // season is here (everyone sees it); the dawn has said it is coming
    // (villagePressure.js leanWarnedFor, leanWarnDays ahead); Haven has lived
    // a lean season on this land (havenKnowsLean 'lived': it knows the year,
    // up to leanKnownDays ahead); or the bearer has told the hall to put food
    // by (answerPutBy). An ask still due is not knowledge: it is not said yet. -> {season, inDays, nightsPut,
    // nightsNeed, why} | null
    winterStores() {
      try {
        if (!this.isLeanSeason || !this.seasonAbundance) return null;
        const v = this.state.village || {}, d = dayOf(this);
        const F = feedCfg(), need = F.leanReserveDays || 20;
        const eaten = (v.eatHistory || []).filter(x => x > 0).slice(-3);
        const perDay = eaten.length ? eaten.reduce((a, b) => a + b, 0) / eaten.length : ((v.roster || []).length || 12) * 2000;
        const put = perDay > 0 ? Math.floor(this.pantryPreservedKcal() / perDay) : 0;
        const out = (inDays, why) => {
          const a = this.seasonAbundance(d + inDays);
          return { season: a.season === 'winter' ? 'winter' : 'lean', inDays, nightsPut: put, nightsNeed: need, why };
        };
        if (this.isLeanSeason(d)) return out(0, 'here');
        if (v.leanWarnedFor != null && v.leanWarnedFor > d && this.isLeanSeason(v.leanWarnedFor)) return out(v.leanWarnedFor - d, 'warned');
        const knows = this.havenKnowsLean ? this.havenKnowsLean() : null;
        if (knows && knows.why === 'lived') {
          const look = F.leanKnownDays || 30;
          for (let i = 1; i <= look; i++) if (this.isLeanSeason(d + i)) return out(i, 'lived');
        }
        const hs = this.hardSeasonAhead();
        if (hs && hs.inDays > 0 && knows && knows.why === 'told') {
          for (let i = hs.inDays; i <= hs.inDays + 30; i++) if (this.isLeanSeason(d + i)) return out(i, 'told');
        }
        return null;
      } catch (e) { warn('winterStores', e); return null; }
    },
    // winterPutByShort(): what is put by covers less than leanReserveDays of
    // what Haven eats.
    winterPutByShort() {
      try {
        const v = this.state.village || {};
        const eaten = (v.eatHistory || []).filter(x => x > 0).slice(-3);
        const perDay = eaten.length ? eaten.reduce((a, b) => a + b, 0) / eaten.length : ((v.roster || []).length || 12) * 2000;
        return this.pantryPreservedKcal() < (feedCfg().leanReserveDays || 20) * perDay;
      } catch (e) { warn('winterPutByShort', e); return false; }
    },

    hardSeasonAhead() {
      try {
        if (!this.seasonFoodFactor) return null;
        const F = feedCfg(), d = dayOf(this);
        const now = this.seasonFoodFactor(d);
        if (this.isLeanSeason && this.isLeanSeason(d)) return { inDays: 0, food: now, from: now };
        const look = F.seasonLookDays || 14, drop = F.seasonDrop || 0.2;
        for (let i = 1; i <= look; i++) {
          const f = this.seasonFoodFactor(d + i);
          if (f <= now * (1 - drop) || (this.isLeanSeason && this.isLeanSeason(d + i))) return { inDays: i, food: f, from: now };
        }
        return null;
      } catch (e) { warn('hardSeasonAhead', e); return null; }
    },
    // feedPrice(who, target): the food one step costs. target {kind:
    // 'ability'|'skill'|'track', level}.
    feedPrice(who, target) {
      const F = feedCfg();
      if (!target) return Infinity;
      if (target.kind === 'track') return F.trackStepKcal || 1500;
      const steps = F.abilityStepKcal || {};
      return steps[String(target.level || 1)] || Infinity;
    },
    // feedOptions(who): what this person could deepen tonight. The bearer:
    // held System abilities and human skills under level 3. A villager: their
    // gifts under level 3 at the same prices, and the track their build needs
    // (their human growth: skills and System sheets come from its levels). In
    // the order they would want it: the gift they have leaned on most, their
    // trade, then a gift they have never yet used.
    feedOptions(who) {
      const out = [];
      try {
        const player = !who || who === 'player' || (this.villagerId && who === this.villagerId);
        if (player) {
          const s = this.state.scholar || {};
          for (const ab of (s.abilities || [])) {
            if (!ab || !ab.id || ab.latent || (ab.level || 1) >= 3 || s.pendingEvolution === ab.id) continue;
            const t = { kind: 'ability', id: ab.id, name: ab.name || ab.id, level: ab.level || 1 };
            t.kcal = this.feedPrice('player', t); out.push(t);
          }
          for (const e of (this.skillLaneEntries ? this.skillLaneEntries() : [])) {
            if ((e.level || 1) >= 3) continue;
            const t = { kind: 'skill', id: e.id, skillId: e.skillId, name: e.name || e.id, level: e.level || 1 };
            t.kcal = this.feedPrice('player', t); out.push(t);
          }
        } else {
          let track = null;
          try { track = this.villagerNeedTrack ? this.villagerNeedTrack(who) : null; } catch (e) { warn('need track', e); }
          const T = this.trackData ? this.trackData() : {};
          if (!track || (T.tracks || []).indexOf(track) < 0) {
            const x = this.npcXp ? this.npcXp(who) : {};
            track = (T.tracks || ['field']).filter(k => k !== 'strange').sort((a, b) => (x[b] || 0) - (x[a] || 0))[0] || 'field';
          }
          const t = { kind: 'track', id: track, name: track, level: 0 };
          t.kcal = this.feedPrice(who, t);
          const gifts = (this.giftsToFeed ? this.giftsToFeed(who) : []).map(g => Object.assign({ kind: 'ability', kcal: this.feedPrice(who, { kind: 'ability', level: g.level }) }, g));
          out.push(...gifts.filter(g => g.used > 0), t, ...gifts.filter(g => !(g.used > 0)));
        }
      } catch (e) { warn('feedOptions', e); }
      return out;
    },
    // feedGate(who): may this person be fed tonight, and from what?
    // -> {ok, from: 'pantry'|'own', reason, room}
    feedGate(who) {
      try {
        if (this.over) return { ok: false, reason: 'the run is over' };
        const v = this.state.village;
        if (!v) return { ok: false, reason: 'no Haven' };
        const player = !who || who === 'player' || (this.villagerId && who === this.villagerId);
        const id = player ? 'player' : who;
        const day = dayOf(this);
        v.fedDay = v.fedDay || {};
        if (v.fedDay[id] === day) return { ok: false, reason: 'already fed today' };
        if (player) {
          if (!this.playerAtHaven || !this.playerAtHaven()) return { ok: false, reason: 'only at Haven' };
          if ((this.state.scholar.kcal || 0) < 500) return { ok: false, reason: 'eat first' };
          const room = this.feedHeadroomKcal();
          if (room <= 0) return { ok: false, reason: 'the stores are not plentiful', room: 0 };
          return { ok: true, from: 'pantry', room };
        }
        const p = this.getPerson ? this.getPerson(who) : null;
        if (!p || p.dead) return { ok: false, reason: 'not here' };
        if (v.away && v.away[who]) return { ok: false, reason: 'away' };
        const n = this.npcNeeds ? (this.npcNeeds(who) || {}) : {};
        if ((n.hunger || 0) >= 60) return { ok: false, reason: 'hungry' };
        // A keeper's own plenty line: ownKeepDays of their own meals stay in
        // the store, and with a hard season ahead they hold all of it.
        const F = feedCfg();
        const ownLine = (F.ownKeepDays == null ? 2 : F.ownKeepDays) * (p.kcalPerDay || 2000);
        // While Haven goes hungry, kept food is for sharing or eating, not
        // for growth (hungerShareTick decides what is shared).
        // A keeper grows from their own store only in a Haven of plenty (its
        // pantry above the plenty line): places with a great food solution
        // gain power, not hoards (agent decision 2026-12-16; food-solution-power).
        const own = (this.hardSeasonAhead() || this.havenHungerLevel() > 0 || !(this.feedHeadroomKcal() > 0)) ? 0 : Math.max(0, Math.floor(this.ownStoreKcal(who) - ownLine));
        const trust = ((v.trust || {})[who]) || 0;
        const sharer = this.sharesThePot ? this.sharesThePot(p, trust) : false;
        if (!sharer) return own > 0 ? { ok: true, from: 'own', room: own } : { ok: false, reason: 'keeps nothing to spare', room: 0 };
        const room = this.feedHeadroomKcal();
        if (own > 0 && own >= room) return { ok: true, from: 'own', room: own };
        if (room <= 0) return { ok: false, reason: 'the stores are not plentiful', room: 0 };
        return { ok: true, from: 'pantry', room };
      } catch (e) { warn('feedGate', e); return { ok: false, reason: 'error' }; }
    },
    // feedIt(who, targetId): spend stored food to deepen one held ability
    // or skill a step. -> {ok, kcal, target, from, reason}
    feedIt(who, targetId) {
      try {
        const gate = this.feedGate(who);
        if (!gate.ok) return { ok: false, reason: gate.reason };
        const opts = this.feedOptions(who);
        const t = targetId ? opts.find(o => o.id === targetId) : opts[0];
        if (!t) return { ok: false, reason: 'nothing to deepen' };
        if (!(t.kcal > 0) || t.kcal > gate.room) return { ok: false, reason: gate.from === 'own' ? 'not enough kept' : 'not enough to spare', kcal: t.kcal };
        const v = this.state.village;
        const player = !who || who === 'player' || (this.villagerId && who === this.villagerId);
        // the food, from the stores: never the eater's own body
        let paid = 0;
        if (gate.from === 'own') paid = this.ownStoreDraw(who, t.kcal);
        else {
          // The bearer's Feed it from the stores is a take: it counts toward
          // the day's takes here, once (pantryTakeNote reads it), and is not
          // judged here; Feed it keeps its own gate, the plenty line.
          const rec = player ? this.pantryTakeOpen() : null;
          const d = this.pantryDraw(v, t.kcal, {}); paid = d.taken;
          if (rec) rec.taken += Math.max(0, Math.round(paid));
        }
        if (paid < t.kcal * 0.9) return { ok: false, reason: 'not enough to spare', kcal: paid };
        v.fedDay[player ? 'player' : who] = dayOf(this);
        let done = false;
        if (t.kind === 'ability' && !player) done = this.feedGift(who, t.id);
        else if (t.kind === 'ability') {
          const s = this.state.scholar;
          const ab = (s.abilities || []).find(a => a && a.id === t.id);
          if (ab && (ab.level || 1) < 3) {
            ab.level = (ab.level || 1) + 1; ab.xp = 0; done = true;
            if (ab.level >= 3 && !ab.evolution && this.evolutionChoicesFor(ab.id).length) this.stageEvolution(ab);
            else this.giftFelt(ab, 'fed');
          }
        } else if (t.kind === 'skill') {
          done = !!(this.learnSkill && this.learnSkill(t.skillId, (t.level || 1) + 1, 'fed'));
          if (done) { try { this.recomputeActiveSynergies && this.recomputeActiveSynergies(); } catch (e) { warn('synergies', e); } }
        } else if (t.kind === 'track') {
          const n = feedCfg().trackStepXp || 6;
          this.gainTrackXP(who, t.id, n, 'fed');
          done = true;
        }
        try { this.tele('food_fed', { who: player ? 'player' : who, target: t.id, kind: t.kind, kcal: Math.round(paid), from: gate.from }); } catch (e) { warn('tele', e); }
        return { ok: done, kcal: Math.round(paid), target: t, from: gate.from };
      } catch (e) { warn('feedIt', e); return { ok: false, reason: 'error' }; }
    },
    // villageFeedTick(): after the evening meal, residents at Haven feed
    // their own growth. Keepers spend their own store; sharers spend the
    // pantry's surplus above the plenty line, those who have grown least
    // first. One feeding per person per day.
    villageFeedTick() {
      let n = 0;
      try {
        const v = this.state.village;
        if (!v || this.over || v.scattered) return 0;
        const ids = (v.roster || []).filter(id => id !== this.villagerId && !((this.getPerson(id) || {}).dead));
        for (const id of ids) this.ownStoreRot(id);
        // The season turning is said at the fire once, ahead of it: what is
        // put by now is what Haven eats after (Q34, the cliff stays).
        const hs = this.hardSeasonAhead();
        if (hs && hs.inDays > 0 && !(v.hardSeasonSaid >= dayOf(this) - 30)) {
          v.hardSeasonSaid = dayOf(this);
          const line = `🍂 The ones who know this country watch the light change. In about ${hs.inDays} days the land will give much less. What is smoked and dried by then is what Haven eats after.`;
          if (this.sayHavenNews) this.sayHavenNews(line, 'season'); else this.say(line);
        }
        const T = this.trackData ? this.trackData() : { tracks: [] };
        const grown = id => { const x = this.npcXp ? this.npcXp(id) : {}; return (T.tracks || []).reduce((t, k) => t + (x[k] || 0), 0); };
        ids.sort((a, b) => (grown(a) - grown(b)) || (a < b ? -1 : 1));
        // EVERYONE WHOSE OWN GATE ALLOWS IT (the lead 2026-12-28, field lane):
        // Haven's pantry feeds each resident who may be fed tonight (at Haven,
        // not hungry, sharing the pot, once a night), the least grown first,
        // while the plenty line holds: feedGate re-reads the headroom after
        // every feeding, so the line, not a count, stops it. Keepers' own
        // stores feed their owners. The flat one-a-night count
        // (pantryPerNight) is gone: it let 7.1M kcal spoil in 16 runs while
        // the pantry fed 244 residents (evidence/2026-12-28/field-surplus).
        for (const id of ids) {
          const g = this.feedGate(id);
          if (!g.ok) continue;
          const opt = this.feedOptions(id).find(o => o.kcal <= g.room);
          if (!opt) continue;
          const r = this.feedIt(id, opt.id);
          if (r && r.ok) n++;
        }
        if (n > 0 && this.scholarAtHaven && this.scholarAtHaven()) {
          const lines = feedCfg().lines || [];
          if (lines.length) this.say('🍲 ' + lines[dayOf(this) % lines.length]);
        }
      } catch (e) { warn('villageFeedTick', e); }
      return n;
    },
    // fireFeedTick(ov, perDay): FEED IT AT ANOTHER FIRE (2026-12-30; Steve
    // 2026-12-30: "Of course other participants in this alien game show have
    // the same opportunities."; Steve 2026-12-15: "Places that find a great
    // food solution gain quite a bit of power"). villageFeedTick's rule on
    // that fire's own store: its plenty line is plentyDays of what it eats a
    // day (perDay, their gifts' price in it); a hungry fire (fireHungerLevel)
    // or a hard season ahead feeds nothing (its store holds nothing put by,
    // so the lean reserve is never met); the least grown first, each once a
    // day, the first of feedOptions they can be fed, paid from the store.
    // Its people share one pot. Nothing of it is told here.
    fireFeedTick(ov, perDay) {
      let n = 0;
      try {
        if (!ov || this.over || !(perDay > 0)) return 0;
        if (this.fireHungerLevel((ov.pantryKcal || 0), perDay, ov.hungryDays || 0) > 0) return 0;
        if (this.hardSeasonAhead()) return 0;
        const F = feedCfg(), line = (F.plentyDays || 4) * perDay, day = dayOf(this);
        const T = this.trackData ? this.trackData() : { tracks: [] };
        const grown = id => { const x = this.npcXp ? this.npcXp(id) : {}; return (T.tracks || []).reduce((t, k) => t + (x[k] || 0), 0); };
        const ids = (ov.roster || []).filter(p => p && p.alive !== false && (p.age | 0) >= 16).map(p => p.id);
        ids.sort((a, b) => (grown(a) - grown(b)) || (a < b ? -1 : 1));
        ov.fedDay = ov.fedDay || {};
        for (const id of ids) {
          const room = Math.floor((ov.pantryKcal || 0) - line);
          if (room <= 0) break;
          if (ov.fedDay[id] === day) continue;
          const t = this.feedOptions(id).find(o => o.kcal > 0 && o.kcal <= room);
          if (!t) continue;
          ov.pantryKcal -= t.kcal;
          ov.fedDay[id] = day;
          let done = false;
          if (t.kind === 'ability') done = this.feedGift(id, t.id);
          else if (t.kind === 'track') { this.gainTrackXP(id, t.id, F.trackStepXp || 6, 'fed'); done = true; }
          this.tele('food_fed', { who: id, target: t.id, kind: t.kind, kcal: t.kcal, from: 'pantry' });
          if (done) n++;
        }
      } catch (e) { warn('fireFeedTick', e); }
      return n;
    },
    // ---------------- WORK FOOD (2026-12-17) ----------------
    // Steve 2026-12-17: "tie to work, but villagers are pursuing different
    // path with diffferent roles. some gaather wa more, others do moree
    // hunting or looting, others stay home and ook or proess. but it should
    // be tied to reality." and "ver few things in this should be 'dice3
    // driven". A villager's food is what their day's work found: the place,
    // the season, what grows or runs there, and their own skill. No flat
    // daily production, no temperament roll (characterGen.json workFood).
    workFoodCfg() { return (((this.data || {}).characterGen || {}).workFood) || {}; },
    workFoodOn() {
      try { if (typeof process !== 'undefined' && process.env && process.env.WORKFOOD === '0') return false; }
      catch (e) { warn('workFoodOn env', e); }
      return this.workFoodCfg().on === true;
    },

    // foodRoleLean(vid): how strongly this person leans to each food role,
    // from who they are: the job they had, the path they are growing into,
    // their temperament and range, and the body they bring. Pure: no RNG.
    foodRoleLean(vid) {
      const L = { gather: 0, hunt: 0, fish: 0, cook: 0 };
      try {
        const cfg = this.workFoodCfg();
        const fp = this.foreignPerson ? this.foreignPerson(vid) : null;
        const p = fp ? fp.p : ((this.getPerson ? this.getPerson(vid) : null) || {});
        const occ = String(p.formerOccupation || p.occupation || '').toLowerCase();
        L.gather = (this.occupationFoodSkill ? this.occupationFoodSkill(occ) : 1) / 1.5;
        const jl = cfg.jobLean || {};
        // a job that lived by the hunt or the water puts its land skill there
        for (const k of ['fish', 'hunt', 'cook']) if ((jl[k] || []).some(w => occ.includes(w))) { L[k] += 0.8; if (k !== 'cook') L.gather *= 0.5; }
        let path = null;
        try { const c = this.villagerCalling ? this.villagerCalling(vid) : null; path = c && c.path; } catch (e) { warn('lean calling', e); }
        const pl = (cfg.pathLean || {})[path] || {};
        for (const k in pl) if (k in L) L[k] += Number(pl[k]) || 0;
        let temp = null;
        // a foreign person's temperament is on their own roster record
        if (fp) temp = p.temperament || null;
        else try { temp = this.npcTemper ? this.npcTemper(vid) : null; } catch (e) { warn('lean temper', e); }
        temp = temp || (p.personality && p.personality.temperament) || 'steady';
        const tl = (cfg.temperLean || {})[temp] || {};
        for (const k in tl) if (k in L) L[k] += Number(tl[k]) || 0;
        let prof = null;
        if (!fp) try { prof = this.npcRangeProfile ? this.npcRangeProfile(vid) : null; } catch (e) { warn('lean range', e); }
        if (prof === 'homebody') { L.cook += Number(cfg.homebodyCook) || 0; L.gather *= 0.5; L.hunt *= 0.5; L.fish *= 0.5; }
        const body = this.ageCapacity ? this.ageCapacity(p.age) : 1;
        L.gather *= body; L.hunt *= body; L.fish *= body;
        // What their magic makes easy, they lean to (villager-magic.js).
        if (this.magicLean) for (const k of ['gather', 'hunt', 'fish']) L[k] *= this.magicLean(vid, k);
        for (const k in L) L[k] = Math.max(0, Math.round(L[k] * 1000) / 1000);
      } catch (e) { warn('foodRoleLean', e); }
      return L;
    },

    // pantryKeepFacts(v): what anyone at home can see of the racks: is the
    // hearth warm, who has worked the racks (an assigned cook, or a cook at
    // home in the last two days), how much room the racks have left, and how
    // well the best of them dries. Same rack size and rate as the cook's own
    // work (game.js rackCapKcal, resolveOneAssignment cook).
    pantryKeepFacts(v) {
      v = v || this.state.village || {};
      const out = { cooks: 0, room: 0, mult: 0.8, perDay: 0 };
      try {
        if (this.havenHearthCold && this.havenHearthCold()) return out;
        const day = (this.state.scholar || {}).day || 1;
        const asg = v.assignments || {}, hcd = v.homeCookDay || {};
        let best = 0;
        for (const id of (v.roster || [])) {
          const q = this.vpOf ? this.vpOf(id) : null;
          if (!q || q.dead) continue;
          const isCook = ((asg[id] || {}).task === 'cook') || (hcd[id] != null && day - hcd[id] <= 2);
          if (!isCook) continue;
          out.cooks++;
          const person = (this.getPerson ? this.getPerson(id) : null) || q;
          const sk = this.specialistSkill ? (this.specialistSkill(person, 'preserver') || 0) : 0;
          if (sk > best) best = sk;
        }
        if (!out.cooks) return out;
        let held = 0;
        for (const it of (v.pantry || [])) if (it && (it.foodState === 'preserved' || it.foodState === 'rendered')) held += (it.kcalEach || 0) * (it.units || 1);
        const cap = this.rackCapKcal ? this.rackCapKcal(best) : 0;
        out.room = Math.max(0, cap - held);
        out.mult = best > 0 ? Math.min(1, 0.95 + 0.02 * best) : 0.8;
        out.perDay = 4000 * out.cooks;
      } catch (e) { warn('pantryKeepFacts', e); }
      return out;
    },

    // pantryGoodKcal(v, extra): the food in the pantry that will still be
    // good when it is eaten. Haven eats its rows in the meal's own order
    // (game.js pantryEatOrder, the comparator pantryDraw sorts by) at what it
    // really eats from the pantry in a day (pantryEatPerDay); what would turn before its
    // turn comes counts only as far as the racks can take it in time (room
    // left, a cook's day's work, the dried share). extra: [{kcal, spoilDay}]
    // added as if brought home now. Returns {raw, eaten, racked, good}.
    pantryGoodKcal(v, extra) {
      v = v || this.state.village || {};
      const out = { raw: 0, eaten: 0, racked: 0, good: 0 };
      // the same pantry in the same part of the day reads the same: kept per
      // part (havenFoodNeed is asked by every villager's every choice)
      let key = null;
      try {
        if (!(extra && extra.length) && v === this.state.village) {
          let a = 0, b = 0;
          for (const it of (v.pantry || [])) if (it) { const k = (it.kcalEach || 0) * (it.units || 0); a += k; b += k * ((it.spoilDay ?? 99999) % 997) + (it.foodState === 'preserved' ? 7 : 0); }
          const eh = v.eatHistory || [];
          key = [(this.state.scholar || {}).day, this.dayPart, (v.pantry || []).length, a, b, eh.length, eh[eh.length - 1], (v.roster || []).length].join('|');
          const C = this._goodKcalMemo;
          if (C && C.key === key) return Object.assign({}, C.out);
        }
      } catch (e) { warn('pantryGoodKcal key', e); key = null; }
      try {
        const day = (this.state.scholar || {}).day || 1;
        const perDay = Math.max(1, this.pantryEatPerDay ? this.pantryEatPerDay(v) : 2000);
        const rows = [];
        for (const it of (v.pantry || [])) {
          if (!it || (it.kcalEach || 0) <= 0 || (it.units || 0) <= 0) continue;
          if (this.isSpoiled && this.isSpoiled(it)) continue;
          rows.push(it);
        }
        for (const x of (extra || [])) if (x && x.kcal > 0) rows.push({ kcalEach: x.kcal, units: 1, spoilDay: x.spoilDay, _extra: true });
        rows.sort((a, b) => this.pantryEatOrder(a, b));
        const left = [];
        let eaten = 0;
        for (const it of rows) {
          const k = (it.kcalEach || 0) * (it.units || 1);
          out.raw += k;
          const sd = it.spoilDay ?? 99999;
          const by = perDay * Math.max(0, sd - day);
          const take = Math.min(k, Math.max(0, by - eaten));
          eaten += take;
          if (k - take > 0) left.push({ k: k - take, sd, keeps: !(it.bonded || it.foodState === 'preserved' || it.foodState === 'rendered' || (it.foodKind || '') === 'pemmican') });
        }
        out.eaten = eaten;
        const R = this.pantryKeepFacts ? this.pantryKeepFacts(v) : { room: 0, perDay: 0, mult: 0.8 };
        let room = R.room, used = 0;
        left.sort((a, b) => a.sd - b.sd);
        for (const l of left) {
          if (!l.keeps || room <= 0 || R.perDay <= 0) continue;
          const can = Math.max(0, R.perDay * Math.max(1, l.sd - day) - used);
          const put = Math.min(l.k, room, can);
          if (put <= 0) continue;
          used += put; room -= put;
          out.racked += put * R.mult;
        }
        out.good = out.eaten + out.racked;
        if (key) this._goodKcalMemo = { key, out: Object.assign({}, out) };
      } catch (e) { warn('pantryGoodKcal', e); out.good = out.raw; }
      return out;
    },

    // havenFoodNeed(pantryKcal): 0..1, how short Haven is of targetDays of
    // food for its living people (the winter put-by asks for leanReserveDays).
    // A full pantry with racks full needs nothing more brought in.
    // village: another fire's need by the same rule (P2, 2026-12-29), its
    // living people, its stores and its cap; it does not rot and puts
    // nothing by for a lean season it was not told of.
    havenFoodNeed(pantryKcal, village) {
      try {
        const cfg = this.workFoodCfg();
        if (village) {
          const alive = (village.roster || []).filter(p => p && p.alive !== false).length;
          const target = Number(cfg.targetDays) || 6, pk = Number(pantryKcal) || 0;
          if (pk >= this.pantryCapKcal(village) * 0.95) return 0;
          return Math.max(0, Math.min(1, (target - pk / (Math.max(1, alive) * 2000)) / target));
        }
        const v = this.state.village || {};
        let living = 0;
        for (const id of (v.roster || [])) { const q = this.vpOf ? this.vpOf(id) : null; if (q && !q.dead) living++; }
        const perDay = Math.max(1, living) * 2000;
        let target = Number(cfg.targetDays) || 6;
        try { if (this.winterPutByOpen && this.winterPutByOpen()) target = Math.max(target, Number(feedCfg().leanReserveDays) || 20); }
        catch (e) { warn('need winter', e); }
        let pk = Number(pantryKcal);
        if (!isFinite(pk)) pk = this.pantryKcalLive ? this.pantryKcalLive(v) : 0;
        try {
          const cap = this.pantryCapKcal ? this.pantryCapKcal() : Infinity;
          if (pk >= cap * 0.95) return 0;
        } catch (e) { warn('need cap', e); }
        // ONLY WHAT WILL BE GOOD WHEN EATEN (w12 2026-12-24, rot step (a)):
        // meat turning tomorrow is not six days of food. The pantry figure
        // (live, or a person's belief of it) is read at the share of the live
        // pantry that will still be good when its turn comes (pantryGoodKcal).
        try {
          if (this.pantryGoodKcal) {
            const G = this.pantryGoodKcal(v);
            if (G.raw > 0) pk *= Math.max(0, Math.min(1, G.good / G.raw));
          }
        } catch (e) { warn('need good', e); }
        const days = pk / perDay;
        return Math.max(0, Math.min(1, (target - days) / target));
      } catch (e) { warn('havenFoodNeed', e); return 0; }
    },

    // foodWorkPick(vid, pantryKcal): the food work this person would take up
    // today: {kind:'FORAGE', w, foodRole} out on the land, or
    // {kind:'HAVEN_CHORE', chore:'cook', w} at home, or null when Haven needs
    // nothing brought in. Weight = their lean x Haven's need x leanWeight.
    foodWorkPick(vid, pantryKcal, opts) {
      try {
        // WORKFOOD=0 keeps Haven's old food day; another fire's food is its
        // work either way (P2 foraging, 2026-12-29: there is no old day for
        // it to keep)
        const ov = opts && opts.village;
        if (!this.workFoodOn() && !ov) return null;
        // sent home to help with food (opts.owed): they came home because the
        // pantry needs filling, so they weigh it as the whole need
        const need = (opts && opts.owed) ? 1 : this.havenFoodNeed(pantryKcal, ov);
        const cfg = this.workFoodCfg();
        const L = this.foodRoleLean(vid);
        const out = [];
        // WHAT HAS BEEN PAYING (2026-12-17): a person weighs each food role by
        // their lean and by what that work has actually brought home per part
        // (their own trips, else what Haven's people have brought), so an
        // unarmed hunter whose snares come home light turns to the ground.
        const ex = this.foodReturnExpect ? this.foodReturnExpect(vid) : { gather: 1, hunt: 1, fish: 1 };
        const fishOk = !ov && !!(this.fishWaterNear && this.fishWaterNear());
        let role = 'gather', lw = L.gather, sc = L.gather * ex.gather;
        if (L.hunt * ex.hunt > sc) { role = 'hunt'; lw = L.hunt; sc = L.hunt * ex.hunt; }
        if (fishOk && L.fish * ex.fish > sc) { role = 'fish'; lw = L.fish; sc = L.fish * ex.fish; }
        // the person goes for food by how strongly food work suits them at all
        lw = Math.max(lw, L.gather);
        const w = lw * need * (Number(cfg.leanWeight) || 4);
        if (w > 0.05) out.push({ kind: 'FORAGE', w: Math.round(w * 1000) / 1000, foodRole: role });
        // cooks process what is in: they work the racks when fresh food is
        // in the pantry to put by (more so when a hard season is ahead).
        if (L.cook > 0 && !ov) {
          let fresh = 0;
          try { fresh = this.pantryFreshKcal ? this.pantryFreshKcal() : 0; } catch (e) { warn('pick fresh', e); }
          // putting by is for a hard season still AHEAD; once it is here the
          // racks only take what fresh comes in. One cook works one rack's
          // worth, so each cook already at it halves the pull.
          let put = 0.3;
          try { const hs = this.hardSeasonAhead ? this.hardSeasonAhead() : null; if (hs && hs.inDays > 0 && this.winterPutByOpen && this.winterPutByOpen()) put = 1; } catch (e) { warn('pick putby', e); }
          let cooks = 0;
          try { for (const id of ((this.state.village || {}).roster || [])) { if (id === vid) continue; const ob = this.objOf ? this.objOf(id) : null; if (ob && ob.kind === 'HAVEN_CHORE' && ob.chore === 'cook' && ob.state === 'indoor') cooks++; } } catch (e) { warn('pick cooks', e); }
          const cw = L.cook * put * Math.min(1, fresh / 20000) * (Number(cfg.leanWeight) || 4) / (1 + cooks);
          if (cw > 0.05) out.push({ kind: 'HAVEN_CHORE', chore: 'cook', w: Math.round(cw * 1000) / 1000, foodRole: 'cook' });
        }
        return out;
      } catch (e) { warn('foodWorkPick', e); return null; }
    },

    // huntMeatDay(): the day a hunt's meat brought home today turns (the
    // deposit's own 3 days, stockPantry, and the granary's bonus).
    huntMeatDay() {
      return dayOf(this) + 3 + (this.granarySpoilBonus ? (Number(this.granarySpoilBonus()) || 0) : 0);
    },
    // huntMeatUseful(kcal, already) -> kcal: how much of this meat Haven will
    // eat or rack before it turns, beside what is already coming home
    // (already: [{kcal, spoilDay}]), by Haven's own food reckoning
    // (pantryGoodKcal). The take (takeGameNear) and the judgement that sends
    // a hunter out (huntJudge) both weigh meat by it (w12 2026-12-24, rot step (b)).
    huntMeatUseful(kcal, already) {
      try {
        if (!(kcal > 0)) return 0;
        if (!this.pantryGoodKcal) return kcal;
        const base = already || [];
        const g0 = this.pantryGoodKcal(null, base).good;
        const g1 = this.pantryGoodKcal(null, base.concat([{ kcal, spoilDay: this.huntMeatDay() }])).good;
        return Math.max(0, Math.min(kcal, g1 - g0));
      } catch (e) { warn('huntMeatUseful', e); return kcal; }
    },
    // havenBringingToday(exceptVid) -> [{kcal, spoilDay}]: what the others
    // out on food trips that left today are expected to bring home: a
    // hunter's own judgement (huntExpect, the party's take a part), else what
    // that person's trips of this kind have brought a part (foodReturns,
    // theirs, else Haven's), for the parts they are out.
    havenBringingToday(exceptVid) {
      const out = [];
      try {
        const v = this.state.village || {};
        const day = dayOf(this), sd = this.huntMeatDay();
        const fr = v.foodReturns || {};
        for (const id of Object.keys(v.away || {})) {
          if (id === exceptVid) continue;
          const aw = v.away[id];
          if (!aw || aw.purpose !== 'forage' || aw.sinceDay !== day) continue;
          const role = aw.role || 'gather';
          const parts = Math.max(1, Number(aw.duration) || 1) + (aw.dayTrip ? 1 : 0); // a day trip's dusk (objDepart dayTrip)
          const per = role === 'hunt' && Number(aw.huntExpect) > 0 ? Number(aw.huntExpect)
            : Number(((fr[id] || {})[role]) != null ? fr[id][role] : ((fr._haven || {})[role] || 0)) || 0;
          if (per > 0) out.push({ kcal: per * parts, spoilDay: sd });
        }
        // who is on the way to a known body, or back from it, brings its meat
        for (const id of (v.roster || [])) {
          if (id === exceptVid) continue;
          const o = this.objOf ? this.objOf(id) : null;
          if (!o || o.kind !== 'HAUL') continue;
          const kcal = o.haulKcal > 0 ? o.haulKcal : (o.state === 'ready' || o.state === 'out') && o.haulWhy === 'food' ? Number(o.haulExpect) || 0 : 0;
          if (kcal > 0) out.push({ kcal, spoilDay: sd });
        }
      } catch (e) { warn('havenBringingToday', e); }
      return out;
    },
    // haulWorkWeight(vid, site, dist, pantryKcal) -> weight | null: fetching a
    // body whose meat Haven knows is safe is food work, weighed as any food
    // trip is (w16 2026-12-24): this person's weight for a food trip today
    // (foodWorkPick: how food work suits them, how short Haven is), times what
    // the haul brings a part of the trip against what their usual food trip
    // brings a part (foodReturnExpect). What it brings is what they saw or were
    // told is on the body, counted as far as Haven will eat or rack it before
    // it turns, beside what the others out today are bringing (huntMeatUseful).
    // The walk is the haul's own parts (objHaulFromSite). null: no food trip
    // is wanted of them, or work food is off.
    haulWorkWeight(vid, site, dist, pantryKcal) {
      try {
        if (!site || !this.workFoodOn || !this.workFoodOn()) return null;
        const pick = (this.foodWorkPick(vid, pantryKcal) || []).find(c => c.kind === 'FORAGE');
        if (!pick) return null;
        // one trip brings what one back carries of what is not already spoken for
        const load = this.mapmemHaulLoad ? this.mapmemHaulLoad(vid, site) : Number(site.estKcal) || 0;
        const useful = this.huntMeatUseful(load, this.havenBringingToday(vid));
        const per = useful / (2 * Math.max(0, Number(dist) || 0) + 3);
        const usual = Math.max(1, Number(this.foodReturnExpect(vid)[pick.foodRole || 'gather']) || 0);
        return Math.round(pick.w * per / usual * 1000) / 1000;
      } catch (e) { warn('haulWorkWeight', e); return null; }
    },

    // noteFoodReturn(vid, role, kcal, parts): what one food trip brought per
    // part of work, remembered by the person (half old, half new) and by Haven.
    noteFoodReturn(vid, role, kcal, parts) {
      try {
        if (!vid || !role) return;
        // a foreign person's on their own fire's books, its own average under the same key
        const v = (this.personBooks ? this.personBooks(vid) : this.state.village) || {};
        const per = Math.max(0, Number(kcal) || 0) / Math.max(1, Number(parts) || 1);
        v.foodReturns = v.foodReturns || {};
        const mine = v.foodReturns[vid] = v.foodReturns[vid] || {};
        mine[role] = mine[role] == null ? per : 0.5 * mine[role] + 0.5 * per;
        const all = v.foodReturns._haven = v.foodReturns._haven || {};
        all[role] = all[role] == null ? per : 0.8 * all[role] + 0.2 * per;
      } catch (e) { warn('noteFoodReturn', e); }
    },
    // foodReturnExpect(vid) -> {gather, hunt, fish}: kcal per part this person
    // expects from each food role: their own trips, else Haven's, else the
    // ground's rate (workFood.kcalPerPart, fish.landKcalPerPart).
    foodReturnExpect(vid) {
      const cfg = this.workFoodCfg();
      const prior = { gather: Number(cfg.kcalPerPart) || 1300, hunt: Number(cfg.kcalPerPart) || 1300, fish: Number((cfg.fish || {}).landKcalPerPart) || 1500 };
      const out = {};
      try {
        // a foreign person reads their own and their fire's (2026-12-30: was
        // the priors always, which a gift's lean toward the hunt could never
        // learn from)
        const fr = ((this.personBooks ? this.personBooks(vid) : this.state.village) || {}).foodReturns || {};
        const mine = fr[vid] || {}, all = fr._haven || {};
        for (const k of ['gather', 'hunt', 'fish']) out[k] = mine[k] != null ? mine[k] : all[k] != null ? all[k] : prior[k];
      } catch (e) { warn('foodReturnExpect', e); return prior; }
      return out;
    },

    // nearGroundThin(hx, hy): the share of the gathering ground next to Haven
    // (the eight tiles around it that hold stock) picked bare right now.
    nearGroundThin(hx, hy) {
      try {
        let n = 0, bare = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const t = this.tileAt ? this.tileAt(hx + dx, hy + dy) : null;
          if (!t || !(t.maxStock > 0)) continue;
          n++; if ((t.stock || 0) <= 0) bare++;
        }
        return n ? bare / n : 0;
      } catch (e) { warn('nearGroundThin', e); return 0; }
    },

    // foodReach(vid, hx, hy): how far out this person walks for food today.
    // Their own range (npcMaxDist: temperament, age, goal), one tile more
    // when the ground next to Haven is picked bare (they can see it is), and
    // at least the near ground when Haven is half short of food or worse: a
    // homebody goes out when the stores run low. No roll.
    foodReach(vid, hx, hy) {
      let d = 0;
      try { d = Math.max(0, this.npcMaxDist ? this.npcMaxDist(vid) : 1); } catch (e) { warn('reach range', e); d = 1; }
      try { if (this.nearGroundThin && this.nearGroundThin(hx, hy) >= 0.5) d += 1; } catch (e) { warn('reach thin', e); }
      try { if (d < 1 && this.havenFoodNeed && this.havenFoodNeed() >= 0.5) d = 1; } catch (e) { warn('reach need', e); }
      return d;
    },

    // fishWaters() -> [{x, y, t}]: the water on Haven's ground with fish in it.
    // fishWaterNear(): is there any.
    fishWaters() {
      const found = [];
      try {
        // what takeGameNear lands: the region's fish and any other animal of the water
        const ids = new Set(this.regionFish ? this.regionFish() : []);
        for (const a of (this.data.animals || [])) if (a.waterAffinity === 'in') ids.add(a.id);
        for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
          const t = this.tileAt(x, y);
          if (!t || (t.type !== 'creek' && t.type !== 'pond' && t.type !== 'wetland')) continue;
          const wl = t.wildlife || (this.backfillWildlife ? this.backfillWildlife(t, x, y, t.type === 'pond' ? 'creek' : t.type) : {});
          if (Object.keys(wl || {}).some(id => wl[id] > 0 && ids.has(id))) found.push({ x, y, t });
        }
      } catch (e) { warn('fishWaters', e); }
      return found;
    },
    fishWaterNear() { return this.fishWaters().length > 0; },

    // workerBody(vid): what this person's body and settling bring to a day's
    // work: job land-skill, age, health, days here, what they learned at
    // your side, and the rally. No roll.
    workerBody(vid) {
      try {
        const v = this.state.village || {};
        // a foreign person's own body (P2, 2026-12-29): their record and
        // their health; Haven's settling, teaching and rally are Haven's
        const fp = this.foreignPerson ? this.foreignPerson(vid) : null;
        const p = fp ? fp.p : ((this.getPerson ? this.getPerson(vid) : null) || {});
        let b = (this.occupationFoodSkill ? this.occupationFoodSkill(p.formerOccupation || p.occupation) : 1)
          * (this.ageCapacity ? this.ageCapacity(p.age) : 1);
        const hp = fp ? (p.health ?? 100) : (v.health && v.health[vid] !== undefined) ? v.health[vid] : 100;
        b *= Math.max(0, hp) / 100;
        if (fp) return b;
        if (this.strangerFactor && this.villagerDaysHere) b *= this.strangerFactor(this.villagerDaysHere(v));
        b *= 1 + (p.mentorBonus || 0);
        if (v.rally && v.rally.until >= dayOf(this)) b *= 1.5;
        return b;
      } catch (e) { warn('workerBody', e); return 1; }
    },

    // foodTripHaul(vid, away, parts, roll) -> {kcal, got}: a food trip's pay,
    // for a person's own trip and for the day's food work someone was asked to
    // do. got is foodTripCatch's result; WORKFOOD=0 keeps the old haul.
    // away.rest: a day of asked work already begun (objDepart): the haul was
    // worked out when it began, and the parts out bring the rest of it home.
    foodTripHaul(vid, away, parts, roll) {
      const rest = away && away.rest;
      if (rest) {
        const kcal = Math.round(rest.kcal * Math.min(1, Math.max(0, parts) / rest.parts));
        return { kcal, got: Object.assign({}, rest.got, { kcal }) };
      }
      const got = this.workFoodOn() ? this.foodTripCatch(vid, away, parts, roll) : null;
      const kcal = got ? got.kcal : (typeof this.vbrainForageYield === 'function')
        ? this.vbrainForageYield(vid, away, roll) : (200 + Math.floor(roll * 400));
      return { kcal, got };
    },

    // foodGround(vid, role, hx, hy) -> {x, y} | null: where someone asked for
    // food goes. The ground they would choose on a trip of their own
    // (vbrainSpatialTarget within foodReach). Asked to gather or hunt, never
    // a neighbour's side of a split commons deal; asked to fish, water that has
    // fish in it, the nearest when their own choice has none.
    foodGround(vid, role, hx, hy) {
      const spot = this.vbrainSpatialTarget ? this.vbrainSpatialTarget(vid, role === 'fish' ? 'water' : role === 'hunt' ? 'hunt' : 'forage', hx, hy, Math.max(1, this.foodReach(vid, hx, hy))) : null;
      if (role === 'fish') {
        const waters = this.fishWaters();
        if (spot && waters.some(w => Math.max(Math.abs(w.x - spot.tx), Math.abs(w.y - spot.ty)) <= 1)) return { x: spot.tx, y: spot.ty };
        const away = w => Math.abs(w.x - hx) + Math.abs(w.y - hy);
        return waters.sort((a, b) => away(a) - away(b))[0] || null;
      }
      const theirs = (x, y) => (this.state.otherVillages || []).some(o => o.commons && o.commons.deal === 'split' && Math.abs(x - o.x) + Math.abs(y - o.y) <= 3);
      if (spot && !theirs(spot.tx, spot.ty)) return { x: spot.tx, y: spot.ty };
      return this.forageTilesInZone(this.forageZone(vid), 1, vid)[0] || null;
    },

    // firstToday(key) -> true the first time today: news about the land is
    // said in full once a day.
    firstToday(key) {
      const v = this.state.village, day = dayOf(this), said = v.landSaid = v.landSaid || {};
      if (said[key] === day) return false;
      said[key] = day;
      return true;
    },

    // dutyFood(vid, role) -> {kcal, kind, what, bare, stripped, at} | null: one
    // part of the day's gathering or fishing for someone who was asked, or who
    // runs that work. The first part worked sets the day out as their own trip
    // would be: the ground (foodGround), the daylight left
    // (villager-objectives objDepart: three parts from dawn, one at night, none
    // if they were out for food on their own that day), and foodTripHaul's pay
    // for that trip at the middle of its spread, so nothing is drawn. Each part
    // brings its share home. null when the day's trip is done. Walking out
    // takes the rest of the haul along (objDepart), so asked or not it is one
    // day's work. Kept in village.dutyTrip[vid], a day at a time.
    dutyFood(vid, role) {
      const v = this.state.village, day = dayOf(this), part = this.dayPart || 0;
      if ((v.away || {})[vid]) return null; // out on a trip of their own: that is the part's work
      const trips = v.dutyTrip = v.dutyTrip || {};
      let d = trips[vid];
      if (!d || d.day !== day || d.role !== role) {
        const own = (v.workedToday || {})[vid];
        const out = (d && d.day === day) || (own && own.day === day && FOOD_TASKS.includes(own.task));
        const parts = part < 3 ? 3 - part : out ? 0 : 1;
        if (!parts) return null; // home from the day's food work already
        const at = this.foodGround(vid, role, v.px != null ? v.px : 4, v.py != null ? v.py : 4);
        d = trips[vid] = { day, role, parts, left: parts, kcal: 0, ground: at && { x: at.x, y: at.y }, got: null, bare: true, stripped: false };
        const hunt = role === 'hunt';
        if (at) {
          const h = this.foodTripHaul(vid, { nx: at.x, ny: at.y, purpose: 'forage', role }, parts, 0.5);
          const g = h.got || {};
          d.kcal = h.kcal;
          d.got = { role: g.role || role, kind: g.kind || 'greens', what: g.what || null, at: g.at || d.ground };
          if (hunt) Object.assign(d.got, { kcal: h.kcal, ids: g.ids || [], faced: g.faced || [], gear: g.gear || 0 });
          // nothing there they could take: they picked what grew, and that
          // counts against the hunt or the water next time, as on a trip
          if (g.none) { d.got.none = g.none; this.noteFoodReturn(vid, g.none.role, 0, 1); }
          d.bare = !!g.bare;
          if (d.got.role === 'gather') {
            const t = this.tileAt(d.got.at.x, d.got.at.y);
            d.stripped = !d.bare && !!t && t.maxStock > 0 && (t.stock || 0) <= 0;
            this.readGround(d.got.at.x, d.got.at.y);
          }
          this.noteFoodReturn(vid, d.got.role, g.worth != null ? g.worth : h.kcal, parts);
        }
      }
      if (d.left <= 0) return null;
      d.left--;
      return { first: d.left === d.parts - 1, got: d.got, kcal: d.kcal / d.parts, kind: d.got ? d.got.kind : null, what: d.got ? d.got.what : null, bare: d.bare, stripped: d.stripped, at: d.got ? d.got.at : null };
    },

    // dutyFoodEnd(vid) -> how many parts of today's asked work were left: the
    // day ends here (a hurt hunter comes home with all they had taken).
    dutyFoodEnd(vid) {
      const d = ((this.state.village || {}).dutyTrip || {})[vid], n = d ? d.left : 0;
      if (d) d.left = 0;
      return n;
    },

    // foodTripCatch(vid, away, parts, roll): what a food trip brought home.
    // parts: day-parts out working. roll in [0,1): the one small spread
    // inside the causes (never the cause itself). Depletes what it took.
    // Returns {kcal, kind, role, what, at}.
    foodTripCatch(vid, away, parts, roll) {
      const cfg = this.workFoodCfg();
      const r = Math.max(0, Math.min(0.999999, Number(roll) || 0));
      const spreadMul = 1 + (Number(cfg.spread) || 0) * (2 * r - 1);
      const n = Math.max(1, Math.min(8, Math.round(Number(parts) || 1)));
      let season = 1;
      try { if (this.seasonFoodFactor) season *= this.seasonFoodFactor(); } catch (e) { warn('trip season', e); }
      try { if (this.curveValue) season *= this.curveValue('production', 1); } catch (e) { warn('trip curve', e); }
      const body = this.workerBody(vid);
      const role = (away && away.role) || 'gather';
      const x = away && away.nx, y = away && away.ny;
      let none = null; // the trip that found nothing it went for
      if (role === 'hunt' || role === 'fish') {
        const hm = this.magicWork ? this.magicWork(vid, role) : { mult: 1, gift: 0 };
        const got = this.takeGameNear(vid, x, y, role, n, r, season * body * hm.mult);
        if (this.magicWorkDone) this.magicWorkDone(vid, role, got.kcal, hm);
        // FELT (villager-learning.js skillFelt): only when the wire is why
        // they did not come home empty (every take was the snare's).
        if (got.bySnare > 0 && got.takes > 0 && got.bySnare >= got.takes && this.skillFelt) {
          try { this.skillFelt('snare_wire', `${this._learnName(vid)}'s snares held along the runs: the hunt alone would have come home empty.`); } catch (e) { warn('trip snare felt', e); }

        }

        // The ground as this hunter left it (villager-brain.js notePlace): it
        // was noted when they walked in, before they took the last of it.
        if (role === 'hunt' && got.ground && this.vbrainNotePlace) {
          try { this.vbrainNotePlace(vid, x, y, { ground: got.ground }); } catch (e) { warn('trip ground', e); }
        }
        if (got.kcal > 0 || (role === 'hunt' && got.fit > 0)) return Object.assign({ role, kind: role === 'fish' ? 'fish' : 'meat' }, got);
        // empty water: they gathered along the bank instead. No game there, or
        // none this hunter is fit to take: they pick what grows on that ground
        // with what is left of the day (w15 2026-12-25; until then a hunter
        // walked home with empty hands).
        // Empty water is remembered the same way, as fishing that paid nothing.
        if (role === 'hunt' || !(got.fit > 0)) none = { role, unfit: got.unfit };
      }
      // GATHER: the ground they stood on, what they know of it, its vigor.
      let gx = x, gy = y, work = none && role === 'hunt' ? Math.max(0.5, n - (Number(cfg.walkOnParts) || 0.5)) : n;
      let t = null;
      try { t = (x != null && y != null && this.tileAt) ? this.tileAt(x, y) : null; } catch (e) { warn('trip tile', e); }
      // WALK ON (2026-12-17): a forager who finds the patch picked bare does
      // not scrape it; they remember it bare and walk on to the next patch
      // they can see still holds food, losing the time it takes to get there
      // (workFood.walkOnParts). Nothing left near: they scrape what is there.
      if (t && t.maxStock > 0 && (t.stock || 0) <= 0) {
        try {
          if (this.vbrainNotePlace) this.vbrainNotePlace(vid, x, y, { forage: 0 });
          const v = this.state.village || {};
          const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
          let best = null;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx > 8 || ny > 8 || (nx === hx && ny === hy)) continue;
            const nt = this.tileAt(nx, ny);
            if (!nt || !(nt.maxStock > 0) || !((nt.stock || 0) > 0)) continue;
            const hd = Math.max(Math.abs(nx - hx), Math.abs(ny - hy));
            if (!best || nt.stock > best.t.stock || (nt.stock === best.t.stock && (hd < best.hd || (hd === best.hd && (ny < best.y || (ny === best.y && nx < best.x)))))) best = { x: nx, y: ny, t: nt, hd };
          }
          if (best) { gx = best.x; gy = best.y; t = best.t; work = Math.max(0.5, work - (Number(cfg.walkOnParts) || 0.5)); }
        } catch (e) { warn('trip walk on', e); }
      }
      let place = 1, bare = false, fed = false;
      try { if (this.vbrainForageYield) place = this.vbrainForageYield(vid, (gx === x && gy === y) ? away : Object.assign({}, away, { nx: gx, ny: gy }), 0.5, { quiet: true }) / 400; } catch (e) { warn('trip place', e); }
      if (t && t.maxStock > 0) {
        try { place *= this.vigorYieldMult ? this.vigorYieldMult(t.vigor) : 1; } catch (e) { warn('trip vigor', e); }
        if ((t.stock || 0) <= 0) { place *= 0.3; bare = true; }
        if (t.compost) { place *= 1.1; fed = true; } // ground somebody fed (food.js)
        try { if (this.stripGround) this.stripGround(t, 1); } catch (e) { warn('trip strip', e); }
        if (this.villagerFeedsGround) this.villagerFeedsGround(vid, t);
      }
      // WHAT THE GROUND GAVE (2026-12-17): the forager remembers this ground
      // by what it actually gave them, picked bare or not, so the next
      // choice of ground can turn from it.
      try { if (gx != null && gy != null && this.vbrainNotePlace) this.vbrainNotePlace(vid, gx, gy, { forage: Math.max(0, Math.round(400 * place)) }); } catch (e) { warn('trip remember', e); }
      // THEIR MAGIC (villager-magic.js), read on the gathering they do.
      const wm = this.magicWork ? this.magicWork(vid, 'gather') : { mult: 1, gift: 0 };
      const kcal = Math.max(0, Math.round((Number(cfg.kcalPerPart) || 900) * work * place * season * body * spreadMul * wm.mult) + wm.gift);
      if (fed) this.tele('compost_gave', { who: vid, kcal: Math.round(kcal / 11) });
      if (this.magicWorkDone) this.magicWorkDone(vid, 'gather', kcal, wm);
      return { kcal, kind: 'greens', role: 'gather', what: null, at: (gx != null ? { x: gx, y: gy } : null), walkedOn: (gx !== x || gy !== y), bare, none };
    },

    // gameInHand(a, armed, tier) -> can these hands take this animal at all:
    // what a hunt or the water brings (takeGameNear), and what an asked hunt
    // could close with (game.js huntRiskRead).
    gameInHand(a, armed, tier) {
      if (!a || !(a.calories > 0)) return false;
      // a big fish is landed like big game: a hard one (a pirarucu) needs
      // a weapon to strike it and a practised hand; a medium one gear or skill
      const hard = this.huntHardness(a);
      if (hard === 'hard') return armed && tier >= 1.4;
      if (hard === 'medium') return armed || tier >= 1.2;
      return true;
    },

    // The two danger words in animals.json, read in one place. `deadly` is at
    // least hard: it used to pass as neither hard nor medium, so anybody could
    // bring home a lion with empty hands and nobody untrained a wolf (w15
    // 2026-12-25). A word nobody taught the hunt is the worst there is.
    huntHardness(a) {
      const d = a && a.difficulty;
      if (d === 'easy' || d === 'medium' || d === 'hard') return d;
      if (d !== 'deadly') this.oddDangerWord(a, 'difficulty');
      return 'hard';
    },
    turnsOnHunter(a) {
      const d = a && a.fleeDifficulty;
      if (['trivial', 'easy', 'medium', 'hard', 'very_hard'].includes(d)) return false;
      if (d !== 'dangerous') this.oddDangerWord(a, 'fleeDifficulty');
      return true;
    },
    oddDangerWord(a, field) {
      const k = (a && a.id) + ' ' + field + ' ' + (a && a[field]), told = this._oddDanger || (this._oddDanger = new Set());
      if (told.has(k)) return;
      told.add(k); warn('danger word not known, counted as the worst: ' + k, '');
    },
    // huntFit(vid) -> (animal) => can this person bring it down? One rule for
    // the hunt itself and for what they count as game on the ground they saw.
    huntFit(vid) {
      const vp = (this.getPerson ? this.getPerson(vid) : null) || {};
      const tier = this.occHuntTier ? (this.occHuntTier(vp) || 1) : 1;
      let armed = false;
      try {
        const S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
        armed = !!(S.equipment && S.equipment.weaponBonusOf) && (S.equipment.weaponBonusOf(vp, this.data.items) || 0) > 0;
      } catch (e) { warn('fit weapon', e); }
      return (a) => this.gameInHand(a, armed, tier);
    },
    // huntGround(vid, wl) -> {game, beasts}: what this person makes of the
    // animals they see there. Game is land game they could take: fish are the
    // fisher's. A beast is one they can't take that turns on a hunter.
    huntGround(vid, wl) {
      const fishIds = this.regionFish ? this.regionFish() : [];
      const can = this.huntFit(vid), out = { game: false, beasts: [] };
      for (const id of Object.keys(wl || {})) {
        if (!(wl[id] > 0) || fishIds.indexOf(id) >= 0) continue;
        const a = (this.data.animals || []).find(z => z.id === id);
        if (!a || a.waterAffinity === 'in') continue;
        if (can(a)) out.game = true;
        else if (this.turnsOnHunter(a) || a.difficulty === 'deadly') out.beasts.push(id);
      }
      return out;
    },

    // takeGameNear(vid, x, y, role, parts, roll, mult): a hunter takes the
    // game on the ground they walk (the node and its neighbours), a fisher
    // the fish in the water there. How many: for a hunter, huntRate and what
    // they had already worked towards (v.huntStalk); for a fisher, parts x
    // takesPerPart x their skill. Which: the commonest they can take. Each
    // take leaves the tile's wildlife.
    // huntRate(animal, tier, wb, find, tracker) -> how much of one of these a
    // day's hunting brings this person: the animal's difficulty, a hunting
    // trade, their weapon, the tracker's gift, then what they know of tracking.
    // The difficulty has already said whether they can take it at all
    // (gameInHand); here it says how long that takes them. One rule for a hunt they
    // chose and one they were asked for (the lead 2026-12-25). It was the asked
    // hunt's own (w9 2026-12-18); a chosen hunt took half an animal a part of
    // anything it was allowed to take at all, a hare or a warthog alike.
    huntRate(animal, tier, wb, find, tracker) {
      const C = this.workFoodCfg().hunt || {}, per = C.perDay || {};
      const base = Number(per[this.huntHardness(animal)]) || 0;
      return Math.min(Number(C.most) || 1, (base + (tier >= 1.4 ? Number(C.trade) || 0 : 0) + (wb || 0) + (tracker ? Number(C.tracker) || 0 : 0)) * (find || 1));
    },
    // huntTrail(vid, animalId) -> 0..1: how close this person is to one of these,
    // from the days they have already spent after it (village.huntStalk[vid]
    // [animalId] = {n, day}). It is theirs, and that animal's: hares bring
    // nobody closer to a buffalo. Left alone it fades over hunt.trailDays.
    // hunterHome(vid): the fire whose books keep this hunter's trails:
    // Haven's, or a foreign person's own ((c) step 2).
    hunterHome(vid) { return this.personBooks ? this.personBooks(vid) : (this.state.village || {}); },
    huntTrail(vid, aid) {
      const r = ((this.hunterHome(vid).huntStalk || {})[vid] || {})[aid];
      if (!r || !(r.n > 0)) return 0;
      const idle = Math.max(0, dayOf(this) - (r.day || 0) - 1);
      return r.n * Math.max(0, 1 - idle / (Number((this.workFoodCfg().hunt || {}).trailDays) || 6));
    },
    // huntTrailLine(vid, animalId) -> what a hunter who came home without the
    // kill says of the day. The hunt is not lost: how close they are to that
    // animal is kept (huntTrail), and the end of the line says how close.
    huntTrailLine(vid, aid) {
      const first = this.displayName(vid), a = (this.data.animals || []).find(q => q.id === aid), an = (a && a.name) || 'animal', it = `${this.indefArt(an)} ${an}`;
      const near = this.huntTrail(vid, aid);
      const line = this.leadPick('stalkfail', vid, [
        `${first} stalks ${it} all morning — the wind turns mid-stalk and it winds them. Nothing to bring home.`,
        `${first} stalks ${it} all morning — close enough to count whiskers, then a twig snaps underfoot and the morning is over. Nothing to bring home.`,
        `${first} stalks ${it} all morning — a lookout crow kicks up the alarm call and the whole stand melts away. Nothing to bring home.`,
        `${first} stalks ${it} all morning — never gets closer than old sign; the morning goes still and stays still. Nothing to bring home.`,
      ]);
      return '🏹 ' + line + (near >= 0.65 ? ' "I followed it on to dusk. It\'ll be back at the same water, and so will I."' : near >= 0.3 ? ' "I know which way it goes now. Give me another day."' : ' "I found where it beds down. That\'s a start."');
    },
    takeGameNear(vid, x, y, role, parts, roll, mult) {
      // fit / unfit: how many kinds on that ground they can take, and the names
      // of those they can't.
      const out = { kcal: 0, what: null, at: null, takes: 0, ids: [], faced: [], gear: 0, fit: 0, unfit: [] };
      try {
        if (x == null || y == null) return out;
        const cfg = this.workFoodCfg();
        const fishIds = this.regionFish ? this.regionFish() : [];
        const isFish = id => { if (fishIds.indexOf(id) >= 0) return true; const q = (this.data.animals || []).find(z => z.id === id); return !!(q && q.waterAffinity === 'in'); };
        const fpH = this.hunterHome(vid) !== this.state.village && this.foreignPerson ? this.foreignPerson(vid) : null;
        const vp = (this.getPerson ? this.getPerson(vid) : null) || (fpH && fpH.p) || {};
        const tier = this.occHuntTier ? (this.occHuntTier(vp) || 1) : 1;
        let wb = 0;
        try {
          const S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
          if (S.equipment && S.equipment.weaponBonusOf) wb = (S.equipment.weaponBonusOf(vp, this.data.items) || 0) / 100;
        } catch (e) { warn('take weapon', e); }
        let find = 1;
        try { if (role === 'hunt' && this.knowTarget) find = this.knowTarget('hunt.find_chance', 1, vid) || 1; } catch (e) { warn('take know', e); }
        // Their gifts in the field, as the player's own hunt reads them: a
        // tracker finds more game (huntRate), Game Sense more again, and Field Dressing keeps more of the carcass.
        const gift = id => role === 'hunt' && !!(this.npcHasAbility && this.npcHasAbility(vid, id));
        if (gift('game_sense')) { find *= 1.4; try { this.villagerAbilityEffect(vid, 'game_sense', { hunt: true }); } catch (e) { warn('take game sense', e); } }
        out.gear = wb;
        const canTake = this.huntFit(vid);
        const tiles = [];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const tx = x + dx, ty = y + dy;
          if (tx < 0 || ty < 0 || tx > 8 || ty > 8) continue;
          const t = this.tileAt(tx, ty);
          if (!t || t.type === 'haven') continue;
          if (role === 'fish' && t.type !== 'creek' && t.type !== 'pond' && t.type !== 'wetland') continue;
          const wl = t.wildlife || (this.backfillWildlife ? this.backfillWildlife(t, tx, ty, t.type === 'pond' ? 'creek' : t.type) : null);
          if (wl) tiles.push({ t, wl, x: tx, y: ty, d: Math.abs(dx) + Math.abs(dy) });
        }
        tiles.sort((a, b) => a.d - b.d);
        for (const id of new Set(tiles.flatMap(tt => Object.keys(tt.wl).filter(k => tt.wl[k] > 0)))) {
          const a = (this.data.animals || []).find(q => q.id === id);
          if (!a || !(a.calories > 0) || (role === 'fish') !== isFish(id)) continue;
          if (canTake(a)) out.fit++; else out.unfit.push(a.name || a.id);
        }
        const per = Number((cfg.fish || {}).takesPerPart) || 1.5;
        // a fisher by trade (workFood.jobLean.fish) works the water better
        let fishHand = 1;
        if (role === 'fish') {
          const job = String(vp.formerOccupation || vp.occupation || '').toLowerCase();
          if (((cfg.jobLean || {}).fish || []).some(j => job.indexOf(j) >= 0)) fishHand = Number((cfg.fish || {}).jobSkill) || 1.5;
        }
        // SNARES ON THE WAY (villager-learning.js huntSnareMult): a hunter
        // who knows the snare sets wire along the runs and takes more of the
        // small game, more as the snare deepens (hunt.trap_catch).
        let snare = 1;
        if (role === 'hunt') { try { snare = this.huntSnareMult ? this.huntSnareMult(vid) : 1; } catch (e) { warn('take snare', e); } }
        // WHAT THEY KNOW OF THE WATER (villager-learning.js fishingYield):
        // the fishing skill's fish_yield, the target the player's nets read.
        let fishKnow = 1;
        if (role === 'fish') { try { fishKnow = this.fishingYield ? this.fishingYield(vid) : 1; } catch (e) { warn('take fishing', e); } }
        const skill = fishHand * fishKnow * mult;
        // A HUNT IS WORKED TOWARDS, NOT ROLLED: a day adds huntRate of an
        // animal, more or less by the season, their body, their magic and wire
        // set on the way, and what is short of a whole one is kept for the next
        // hunt of the same animal (huntTrail: its trails and habits, as they know them).
        const V = this.hunterHome(vid) || {}, days = parts / (Number((cfg.hunt || {}).dayParts) || 3) * mult;
        let first = null, had = 0, rate = 0;
        const hunted = m => Math.floor(had + days * rate * m + 1e-9);
        // a day on the water is a use of what they know of fishing, whether
        // or not its level adds yet (level 1 adds nothing); told when it did
        if (role === 'fish') { try { this.npcSkillUse(vid, 'fishing', 1); } catch (e) { warn('take fishing use', e); } }
        if (fishKnow > 1) {
          out.byFishing = Math.floor(parts * per * skill + roll) - Math.floor(parts * per * (skill / fishKnow) + roll);
          if (out.byFishing > 0) { try { this.tele('skill_changed', { skill: 'fishing', who: vid, kind: 'take' }); } catch (e) { warn('take fishing tell', e); } }
        }
        // WHAT THE CLEANING KEEPS (C20, one rule for everyone, food.js
        // butcherYieldFrac): their skill and gifts, by the animal. A
        // lighter back brings more of the carcass home (villager-magic.js).
        const shareOf = a => {
          if (role === 'fish') return 1;
          let s = this.butcherYieldFrac ? this.butcherYieldFrac('hunted', a && a.id, vid) : (Number((cfg.hunt || {}).meatShare) || 0.6);
          if (this.magicLoad) s = Math.min(1, this.magicLoad(vid, s));
          return s;
        };
        // WHAT ONE PERSON LANDS AND CARRIES (fish, w14 broken-build finding 1,
        // 2026-12-17): a fish costs the work of landing it by its size, and
        // what they carry home has a limit: a fisher's parts of work land
        // about fish.landKcalPerPart of fish each (by their skill), never more
        // than they and who walks with them can carry (killCarry.js). A fish
        // bigger than what is left of the day's work or the carry stays in the
        // water; a hunter's kill too big to carry whole lies where it fell, and
        // they know where.
        const F = cfg.fish || {};
        let carry = this.carryRoomKcal(vid);
        try { const mate = this.objOf && (this.objOf(vid) || {}).companion; out.mate = (mate && mate !== vid) ? mate : null; if (mate && mate !== this.villagerId) carry += this.carryRoomKcal(mate); } catch (e) { warn('take mate', e); }
        let room = role === 'fish' ? Math.min(parts * (Number(F.landKcalPerPart) || 2500) * skill, carry) : carry;
        const names = {};
        const commonest = only => {
          let best = null;
          for (const tt of tiles) {
            for (const id of Object.keys(tt.wl)) {
              if (!((tt.wl[id] || 0) > 0) || (only && id !== only)) continue;
              if ((role === 'fish') !== isFish(id)) continue;
              const a = (this.data.animals || []).find(q => q.id === id);
              if (!canTake(a)) continue;
              if (role === 'fish' && a.calories * shareOf(a) > room) continue;
              const score = tt.wl[id] * 10 - tt.d;
              if (!best || score > best.score || (score === best.score && id < best.id)) best = { tt, id, a, score };
            }
          }
          return best;
        };
        // They keep after what they are closest to, if it is on this ground, else
        // the commonest; and a day's hunting is after one kind of animal.
        if (role === 'hunt') {
          let on = null;
          for (const id of Object.keys((V.huntStalk || {})[vid] || {})) { const n = this.huntTrail(vid, id); if (n > had && commonest(id)) { had = n; on = id; } }
          first = commonest(on);
          if (first) rate = this.huntRate(first.a, tier, wb, find, gift('tracker'));
        }
        const want = role === 'fish' ? Math.floor(parts * per * skill + roll) : hunted(snare);
        out.bySnare = snare > 1 ? want - hunted(1) : 0;
        // THE BAIT (villager-learning.js trapCatchChance): scarecrow's and
        // poisoner's catch on the same wire. Each one held deepens by the
        // take it raised; a take it did not raise is not a use.
        if (role === 'hunt' && snare > 1 && this.snareLaneSkills) {
          try {
            const bait = this.snareLaneSkills(vid);
            if (bait.length) {
              const plain = this.huntSnareMultWithout(vid);
              const wantPlain = hunted(plain);
              out.byBait = Math.max(0, want - wantPlain);
              if (out.byBait > 0) for (const sid of bait) { this.npcSkillUse(vid, sid, 1); try { this.tele('skill_changed', { skill: sid, who: vid, kind: 'take' }); } catch (eT) { warn('tele bait', eT); } }
            }
          } catch (e) { warn('take bait', e); }
        }
        // a hunt that ended short of a kill still walked up on something
        if (first && want < 1) out.faced.push(first.id);
        for (let i = 0; i < want; i++) {
          const best = commonest(first && first.id);
          if (!best || room < 200) break;
          best.tt.wl[best.id]--;
          if (best.tt.wl[best.id] <= 0) delete best.tt.wl[best.id];
          const whole = best.a.calories * shareOf(best.a), got = Math.min(whole, room);
          out.kcal += Math.round(got);
          room -= got;
          if (got < whole) { out.left = (out.left || 0) + Math.round(whole - got); this.leaveKill(vid, best.a, best.a.calories * (1 - got / whole), best.tt.x, best.tt.y, 'hunted'); }
          out.takes++;
          if (!out.ids.includes(best.id)) { out.ids.push(best.id); out.faced.push(best.id); }
          names[best.a.name || best.id] = (names[best.a.name || best.id] || 0) + 1;
          if (!out.at) out.at = { x: best.tt.x, y: best.tt.y };
        }
        if (first) {
          const worked = days * rate * snare, all = had + worked;
          const mine = (V.huntStalk = V.huntStalk || {})[vid] = (typeof (V.huntStalk || {})[vid] === 'object' && V.huntStalk[vid]) || {};
          mine[first.id] = { n: Math.max(0, all - Math.floor(all + 1e-9)), day: dayOf(this) };
          for (const id of Object.keys(mine)) if (!(this.huntTrail(vid, id) > 0)) delete mine[id];
          // What the day was worth to them, for the next choice of work: the
          // share of an animal it brought closer, not only the meat in hand.
          // Game that ran out is worth what was carried home.
          out.worth = out.takes < want ? out.kcal : Math.round(worked * Math.min(first.a.calories * shareOf(first.a), carry));
        }
        // What they walked away from, for their memory of the ground.
        if (role === 'hunt') {
          const all = {};
          for (const tt of tiles) for (const id of Object.keys(tt.wl)) all[id] = (all[id] || 0) + tt.wl[id];
          out.ground = this.huntGround(vid, all);
        }
        // a living herd they hunted or faced today: their own meeting (herdMetOn)
        if (this.noteHerdMet) for (const id of out.faced) this.noteHerdMet(vid, id);
        const nm = Object.keys(names);
        out.what = nm.length ? nm.map(k => (names[k] > 1 ? names[k] + ' ' : '') + k).join(', ') : null;
        if (out.takes > 0) {
          try { if (this.creditDeed) this.creditDeed(vid, role === 'fish' ? 'fishing' : 'hunting'); } catch (e) { warn('take deed', e); }
        }
      } catch (e) { warn('takeGameNear', e); }
      return out;
    },

    // noteFoodBrought(vid, kcal): food this villager's work brought in today
    // (the pulling-weight ledger's produced). foodBroughtToday reads it.
    noteFoodBrought(vid, kcal) {
      try {
        if (!vid || !(kcal > 0)) return;
        const v = this.state.village || {};
        const d = dayOf(this);
        v.foodBrought = v.foodBrought || {};
        const r = v.foodBrought[vid];
        if (r && r.day === d) r.kcal += Math.round(kcal);
        else v.foodBrought[vid] = { day: d, kcal: Math.round(kcal) };
      } catch (e) { warn('noteFoodBrought', e); }
    },
    // noteFoodLately(vid, kcal): fold one day's food brought home into this
    // person's running average (a fifth new, four fifths old). Called once a
    // day from the meal day.
    noteFoodLately(vid, kcal) {
      try {
        if (!vid) return;
        const v = this.state.village || {};
        const d = dayOf(this);
        v.foodLately = v.foodLately || {};
        const r = v.foodLately[vid];
        if (r && r.day === d) return;
        const k = Math.max(0, Number(kcal) || 0);
        v.foodLately[vid] = { day: d, kcal: r ? Math.round(0.8 * r.kcal + 0.2 * k) : Math.round(k), days: (r ? r.days : 0) + 1 };
      } catch (e) { warn('noteFoodLately', e); }
    },
    // WHAT A DAY BRINGS (w5 2026-12-24, 25): each evening the food a person
    // brought home is remembered under the work that brought it, chosen or
    // asked alike (noteFoodWork): gathering is foraging, whatever was asked.
    // A whole day asked for food work counts for that work whatever became of
    // it: an empty day, or one they never got out, is a day that brought
    // nothing. A day left to themselves is remembered too. Kept per person and
    // for Haven as {k, n, z}: a plain average until it holds enough days, then
    // the newest day at askRead's share, so one good day never stands for the
    // work; how many days; the share of them that brought nothing. A day an
    // ask began or ended part way through is left out, and so is an evening
    // nobody was home to see what came in: the bearer, or anyone else there.
    noteFoodWork(vid, role, kcal) {
      const v = this.state.village || {}, d = dayOf(this), all = v.foodWork = v.foodWork || {};
      if (!all[vid] || all[vid].day !== d) all[vid] = { day: d };
      const task = role === 'gather' ? 'forage' : role;
      all[vid][task] = (all[vid][task] || 0) + Math.max(0, Math.round(Number(kcal) || 0));
    },
    // foodDayKind(vid) -> the work asked of them or run by them today, 'own'
    // for a day left to themselves, null for a day an ask cut in two.
    foodDayKind(vid) {
      const v = this.state.village || {}, d = dayOf(this), a = (v.assignments || {})[vid];
      if ((v.askEnded || {})[vid] === d) return null;
      if (a) return a.assignedDay === d && (a.assignedPart || 0) > 0 ? null : a.task;
      const runs = Object.keys(v.taskLeads || {}).find(t => v.taskLeads[t] === vid);
      return runs || (v.gardenKeeper === vid ? 'garden' : 'own');
    },
    // askReadCfg() -> workFood.askRead: how the ask card remembers food work.
    askReadCfg() { return Object.assign({ havenDays: 5, ownDays: 3, havenNew: 0.1, ownNew: 0.15, mostly: 0.5 }, (this.workFoodCfg() || {}).askRead || {}); },
    // foodDaySeen(vid) -> true when somebody at Haven saw what came in.
    foodDaySeen(vid) {
      const v = this.state.village || {};
      return this.playerAtHaven() || (v.roster || []).some(id => id !== vid && id !== this.villagerId && !(v.away || {})[id] && !((this.getPerson(id) || {}).dead));
    },
    noteFoodDay(vid, kcal) {
      try {
        const v = this.state.village || {}, d = dayOf(this), kind = this.foodDayKind(vid), cfg = this.askReadCfg();
        if (!vid || vid === this.villagerId || !kind || !this.foodDaySeen(vid)) return;
        const all = v.foodDays = v.foodDays || {};
        const mine = all[vid] = all[vid] || {}, haven = all._haven = all._haven || {};
        if (mine.day === d) return;
        mine.day = d;
        const add = (box, what, k, least) => {
          const r = box[what] = box[what] || { k: 0, n: 0, z: 0 };
          r.n++;
          const w = Math.max(1 / r.n, least);
          r.k += w * (k - r.k); r.z += w * ((k > 0 ? 0 : 1) - r.z);
        };
        const note = (what, k) => { add(mine, what, k, cfg.ownNew); add(haven, what, k, cfg.havenNew); };
        const w = (v.foodWork || {})[vid], did = w && w.day === d ? w : {};
        for (const t of FOOD_TASKS) if (did[t] != null || t === kind) note(t, did[t] || 0);
        if (kind === 'own') note('own', Math.max(0, Number(kcal) || 0));
      } catch (e) { warn('noteFoodDay', e); }
    },
    // foodDaysRead(vid, what) -> {kcal, from, most} | null: the average day of
    // it, theirs once they have done askRead.ownDays of it, else Haven's
    // people's once those have done askRead.havenDays; null before that. most:
    // half the days or more brought nothing.
    foodDaysRead(vid, what) {
      const cfg = this.askReadCfg(), all = (this.state.village || {}).foodDays || {}, mine = (all[vid] || {})[what], haven = (all._haven || {})[what];
      const r = mine && mine.n >= cfg.ownDays ? mine : haven && haven.n >= cfg.havenDays ? haven : null;
      return r && { kcal: Math.round(r.k), from: r === mine ? 'theirs' : 'others', most: r.z >= cfg.mostly };
    },
    // ownDayRead(vid) -> {kcal, from, most}: what a day left to themselves has
    // been bringing home, days that brought nothing counted: theirs, else
    // Haven's people's. null when too few days are known.
    ownDayRead(vid) { return this.foodDaysRead(vid, 'own'); },
    // askFoodRead(vid, task) -> {kcal, from, words, none, days} | null: what a
    // day of this food work has been bringing home, for the card where you
    // ask: theirs, else others' here. kcal is null, and the words say so,
    // while nobody or too few have done a day of it (never a guess), and for
    // fishing while the water holds no fish (none: someone has been to look).
    // null for work that is not food.
    askFoodRead(vid, task) {
      if (!FOOD_TASKS.includes(task)) return null;
      const days = ((((this.state.village || {}).foodDays || {})._haven || {})[task] || {}).n || 0;
      if (task === 'fish' && days && !this.fishWaterNear()) return { kcal: null, from: null, none: true, days, words: 'No fish in the water here now' };
      const r = this.foodDaysRead(vid, task);
      if (!r) return { kcal: null, from: null, days, words: days ? 'Too few days of it here to say what it brings' : 'Nobody here has spent a day on it yet' };
      return { kcal: r.kcal, from: r.from, days, words: `${r.kcal < 50 ? 'Next to nothing' : 'About ' + this.foodAbout(r.kcal) + ' kcal a day' + (r.most ? ', most days nothing' : '')}${r.from === 'others' ? ', from others here' : ''}` };
    },
    foodAbout(kcal) { return (Math.round(kcal / 100) * 100 || 50).toLocaleString('en-US'); },
    // foodLately(vid) -> kcal a day this person's work has been bringing home
    // lately, or null before a week of days is known.
    foodLately(vid) {
      try {
        const r = ((this.state.village || {}).foodLately || {})[vid];
        return (r && r.days >= 7) ? r.kcal : null;
      } catch (e) { warn('foodLately', e); return null; }
    },
    foodBroughtToday(vid) {
      try {
        const r = ((this.state.village || {}).foodBrought || {})[vid];
        return (r && r.day === dayOf(this)) ? r.kcal : 0;
      } catch (e) { warn('foodBroughtToday', e); return 0; }
    },

    // homeCookDay(vid): a cook at home works the smoke racks once a day (the
    // cook duty's own racks; game.js resolveOneAssignment 'cook').
    homeCookDay(vid) {
      try {
        const v = this.state.village || {};
        const d = dayOf(this);
        v.homeCookDay = v.homeCookDay || {};
        if (v.homeCookDay[vid] === d) return false;
        v.homeCookDay[vid] = d;
        // the day's cooking is this (standing asks, game.js resolveAssignments)
        (v.workedToday = v.workedToday || {})[vid] = { day: d, task: 'cook' };
        if (this.resolveOneAssignment) this.resolveOneAssignment(vid, { task: 'cook' });
        return true;
      } catch (e) { warn('homeCookDay', e); return false; }
    },
    // ---------------- STORAGE, BUILT BY HAVEN'S PEOPLE (2026-12-17) ----------------
    // Sense review finding 4: "Expand storage" lived only in the classic
    // view's pantry card (the bearer's own materials and hours), so the play
    // loop never built any. Here the bins are Haven's people's work: the
    // build asks handParts day-parts of hands at home (characterGen.json
    // storageBuild; a builder's eye halves it), the hands that take it up
    // are not out gathering food those parts, and stone, branches and fiber
    // already in the stash shorten it. Steve 2026-12-17: "everything has a
    // ost. dont just fake it".
    storageBuildCfg() { return (((this.data || {}).characterGen || {}).storageBuild) || {}; },
    storageBuildOffer() {
      try {
        const v = this.state.village || {};
        const cfg = this.storageBuildCfg();
        const tier = this.storageTier ? this.storageTier() : (v.storageTier || 0);
        if (v.storageBuild && !v.storageBuild.doneDay) return { ok: false, why: 'The bins are already being built.', building: v.storageBuild };
        if (tier >= (Number(cfg.maxTier) || 4)) return { ok: false, why: 'Haven has no more room to build bins.' };
        let parts = (Number(cfg.handParts) || 24) + tier * (Number(cfg.handPartsPerTier) || 12);
        const builder = this.specialistsHere ? (this.specialistsHere('builder') || [])[0] : null;
        if (builder) parts = Math.ceil(parts / 2);
        const st = this.stashState ? this.stashState() : { materials: {} };
        const need = cfg.stash || {};
        const haveStash = Object.keys(need).length > 0 && Object.keys(need).every(m => (st.materials[m] || 0) >= need[m] * (tier + 1));
        if (haveStash) parts = Math.ceil(parts / 2);
        const cap = this.pantryCapKcal ? this.pantryCapKcal() : 0;
        return { ok: true, tier, parts, builder: builder ? builder.name : null, useStash: haveStash, capNow: cap, capAfter: Math.round(cap * 1.5) };
      } catch (e) { warn('storageBuildOffer', e); return { ok: false, why: 'not now' }; }
    },
    startStorageBuild() {
      const o = this.storageBuildOffer();
      if (!o.ok) { if (o.why) this.say(o.why); return o; }
      const v = this.state.village;
      if (o.useStash) {
        const st = this.stashState();
        const need = this.storageBuildCfg().stash || {};
        for (const m of Object.keys(need)) st.materials[m] = Math.max(0, (st.materials[m] || 0) - need[m] * (o.tier + 1));
      }
      v.storageBuild = { tier: o.tier, need: o.parts, done: 0, startDay: dayOf(this), hands: {} };
      this.say(`🪵 Haven will build bigger bins: about ${o.parts} parts of work for whoever takes it up${o.useStash ? ', with stone, branches and fiber from the stash' : ''}.${o.builder ? ` ${o.builder}, who knows the work, will lead it.` : ''} The hands at it aren't out gathering food while they build.`);
      return { ok: true, build: v.storageBuild };
    },
    // storageBuildWork(vid): one part of one person's hands on the bins.
    storageBuildWork(vid) {
      try {
        const v = this.state.village || {};
        const b = v.storageBuild;
        if (!b || b.doneDay) return false;
        b.done++; b.hands[vid] = (b.hands[vid] || 0) + 1;
        const w = Number(this.storageBuildCfg().workPerPart) || 0;
        if (w > 0 && this.recordWorkHist) this.recordWorkHist(vid, w);
        if (b.done >= b.need) {
          b.doneDay = dayOf(this);
          v.storageTier = (v.storageTier || 0) + 1;
          // x1.5 of Haven's own stored cap, once: pantryCapKcal() also holds the
          // Longhouse x1.25 (havenGrowth.js), which compounded tier on tier
          // (w14 broken-build search 2026-12-18: 281k, 527k, 989k, 1.85M).
          v.pantryCapKcal = Math.round((v.pantryCapKcal || 120000) * 1.5);
          v.waterCapL = (this.waterCapL ? this.waterCapL() : 40) + 20;
          const n = Object.keys(b.hands).length;
          this.say(`🪵 The new bins are done: ${this.pluralize ? this.pluralize(n, 'pair') : n + ' pairs'} of hands, ${b.done} parts of work. The pantry holds ${v.pantryCapKcal.toLocaleString()} kcal now, the cistern ${v.waterCapL}L.`);
        }
        return true;
      } catch (e) { warn('storageBuildWork', e); return false; }
    },
    // ---------- A TAKE FROM HAVEN'S STORES ----------
    // What a take leaves Haven, in the evening header's own whole nights
    // (pantryNightsFor: the draw on the stores, eating minus what its people
    // bring in). One rule, so a take, a gift and the header never disagree.
    havenDaysAfter(kcal) {
      try {
        if (this.pantryDaysEstimate() === 999) return 999;
        const v = this.state.village || {};
        const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
        return Math.max(0, this.pantryNightsFor(Math.max(0, pk - Math.max(0, kcal || 0))));
      } catch (e) { warn('havenDaysAfter', e); return null; }
    },
    havenTakeWords(kcal) {
      try {
        const T = takeCfg().words || {};
        const before = this.pantryDaysEstimate();
        if (before === 999) return T.covered || "Haven's people bring in what it eats.";
        const after = this.havenDaysAfter(kcal);
        const nw = n => n < 1 ? (T.underNight || 'under a night') : n === 1 ? '1 night' : n + ' nights';
        const head = (T.has || 'Haven has food for {n}').replace('{n}', nw(before));
        if (after === before) return head + '; ' + (T.lessThanNight || "this takes less than a night of Haven's food") + '.';
        return head + '; ' + (T.leaves || 'this leaves {n}').replace('{n}', after < 1 ? (T.underNight || 'under a night') : String(after)) + '.';
      } catch (e) { warn('havenTakeWords', e); return ''; }
    },
    // The day's allowance: a day's food for the bearer (the fed line) plus
    // the stores' plenty (feedHeadroomKcal), read at the day's first take,
    // before the stores move. Saved with the village (v.takeDay), so a save
    // and Continue mid-day keeps it; an old save simply opens a new day.
    pantryTakeOpen() {
      const v = this.state.village || {};
      const day = dayOf(this);
      if (v.takeDay && v.takeDay.day === day) return v.takeDay;
      const fed = this.fullLine ? this.fullLine() : 2400;
      let plenty = 0;
      try { plenty = Math.max(0, this.feedHeadroomKcal() || 0); } catch (e) { warn('take plenty', e); }
      v.takeDay = { day, taken: 0, allow: Math.round(fed * allowDays(this) + plenty), past: false };
      return v.takeDay;
    },
    pantryTakeNote(kcal) {
      try {
        const v = this.state.village || {};
        const day = dayOf(this);
        const rec = (v.takeDay && v.takeDay.day === day) ? v.takeDay : null;
        const fed = this.fullLine ? this.fullLine() : 2400;
        const allow = rec ? rec.allow : Math.round(fed * allowDays(this) + Math.max(0, this.feedHeadroomKcal() || 0));
        const taken = rec ? rec.taken : 0;
        const k = Math.max(0, kcal || 0);
        const past = k > 0 && taken + k > allow;
        return { before: this.pantryDaysEstimate(), after: this.havenDaysAfter(k), words: this.havenTakeWords(k), past,
          mark: past ? ((takeCfg().words || {}).mark || 'More than your share for today') : '', allow, taken };
      } catch (e) { warn('pantryTakeNote', e); return null; }
    },
    // After a take: past the day's allowance for the first time today,
    // someone at Haven who saw it says so, by who they are (the one with the
    // most nerve, theftNerve; ties by id), every time the same. The trust
    // change is the old notice's -2, said aloud. Nobody near: nobody reacts.
    // A confrontation already spoken (theftConfrontation) is not repeated.
    pantryTakeJudge(kcal, spoke) {
      const v = this.state.village || {};
      const rec = this.pantryTakeOpen();
      rec.taken += Math.max(0, Math.round(kcal || 0));
      if (rec.past || rec.taken <= rec.allow) return null;
      rec.past = true;
      const T = takeCfg();
      const log = (v.takeJudge = v.takeJudge || { past: 0, seen: 0, alone: 0, spoke: 0 });
      ['away', 'thief'].forEach(k => { if (log[k] == null) log[k] = 0; });
      log.past++;
      if (spoke) { log.spoke++; return { past: true, by: null, line: null }; }
      if (this.hasAbility && this.hasAbility('thief')) { log.thief++; return { past: true, by: null, line: null }; }
      // Only a take made in the hall can be seen there: from afar (the
      // System's reach) the bearer's hall position is stale, and nobody
      // watches the hand that takes.
      if (!this.havenStoresAccess || this.havenStoresAccess() !== 'inside') { log.away++; return { past: true, by: null, line: null }; }
      const wit = ((this.witnesses && this.witnesses(6)) || []).filter(id => id !== this.villagerId && (v.roster || []).includes(id)).sort();
      if (!wit.length) { log.alone++; return { past: true, by: null, line: null }; }
      let by = null, best = -Infinity;
      for (const id of wit) { const n = this.theftNerve ? this.theftNerve(id, false) : 0; if (n > best) { best = n; by = id; } }
      log.seen++;
      const t = this.npcTemper ? this.npcTemper(by) : 'steady';
      const L = T.lines || {};
      const pool = L[t] || L.default || ['{name} sees how much you take. It will be remembered.'];
      const name = this.displayName ? this.displayName(by) : 'Someone';
      const nl = this.pantryDaysEstimate(), TW = T.words || {};
      const leaves = nl === 999 ? (TW.covered || "Haven's people bring in what it eats.") : (TW.has || 'Haven has food for {n}').replace('{n}', nl < 1 ? (TW.underNight || 'under a night') : nl === 1 ? '1 night' : nl + ' nights') + '.';
      const cost = Math.max(0, T.trust == null ? 2 : T.trust);
      v.trust = v.trust || {};
      const vid = this.state.scholar.villagerId;
      const cur = v.trust[vid] === undefined ? 15 : v.trust[vid];
      v.trust[vid] = Math.max(0, cur - cost);
      // A stranger's description ("A person, maybe 50s") is lower case inside a sentence.
      const line = pool[rec.day % pool.length].replace(/\{name\}/g, (m, at) => (at > 0 && /^(A|An|The) /.test(name)) ? name[0].toLowerCase() + name.slice(1) : name).replace(/\{haven\}/g, leaves) + (cost ? ` (Trust -${cost}.)` : '');
      this.say(line);
      return { past: true, by, line };
    },
    // LIGHT FINGERS (the thief gift; agent decision w9 2026-12-25,
    // OPEN-QUESTIONS.md; no dice). How sharp someone in the hall is about
    // the food: their temperament, food on their mind, a grudge against the
    // bearer (tracks.json feed.take.lightFingers). 0..1.
    lightFingersSharp(id) {
      const L = takeCfg().lightFingers || {};
      const T = L.temper || {};
      const t = this.npcTemper ? this.npcTemper(id) : 'default';
      let s = typeof T[t] === 'number' ? T[t] : (typeof T.default === 'number' ? T.default : 0.3);
      try { const nd = (this.npcNeeds && this.npcNeeds(id)) || {}; if ((nd.hunger || 0) > (L.hungerAt == null ? 60 : L.hungerAt)) s += (L.hungry == null ? 0.3 : L.hungry); } catch (e) { warn('lf hunger', e); }
      try { const g = this.grievanceBetween ? this.grievanceBetween(id, this.villagerId) : 0; if (g > 0) s += (L.grudge == null ? 0.3 : L.grudge) * Math.min(1, g / (L.grudgeFull || 40)); } catch (e) { warn('lf grudge', e); }
      return Math.max(0, Math.min(1, s));
    },
    // Who is in the hall to see a take (only a take made in the hall can be
    // seen there), sorted by id.
    lightFingersEyes() {
      const v = this.state.village || {};
      if (!this.havenStoresAccess || this.havenStoresAccess() !== 'inside') return [];
      return ((this.witnesses && this.witnesses(6)) || []).filter(id => id !== this.villagerId && (v.roster || []).includes(id)).sort();
    },
    // What the bearer can judge before pressing: who is in the hall and, in
    // words, how watchful each is, as far as the bearer knows them (a name
    // known, and people-reading or their trust letting it show). No numbers.
    lightFingersWatch() {
      try {
        if (!(this.hasAbility && this.hasAbility('thief'))) return null;
        const L = takeCfg().lightFingers || {}, W = L.watch || {};
        const v = this.state.village || {};
        const readLvl = ((((this.state.codex || {}).skills || {}).read_people) || {}).level || 0;
        return this.lightFingersEyes().map(id => {
          const well = !!(this.nameKnown && this.nameKnown(id)) && (readLvl >= 1 || this.state.systemArrived || (((v.trust || {})[id]) || 0) >= 30);
          const s = this.lightFingersSharp(id);
          const words = !well ? (W.unknown || "you don't know them well enough to tell")
            : s >= 0.55 ? (W.close || 'watches everything') : s >= 0.35 ? (W.keen || 'keeps an eye on the food') : s >= 0.2 ? (W.half || 'half watching') : (W.dull || 'hardly looks up');
          return { id, name: this.displayName ? this.displayName(id) : 'Someone', words, known: well };
        });
      } catch (e) { warn('lightFingersWatch', e); return null; }
    },
    // A take by someone with the gift, before anyone else reacts. Counts the
    // take into the day's allowance (pantryTakeJudge does not count it
    // again). Within the allowance: free, never theft. Past it: seen only if
    // the sharpest one in the hall is sharp enough for everything lifted past
    // the allowance today (cover x (1 - sharpness)); unseen, "No one sees" is
    // true and nobody reacts; seen, caught (trust -20), the only reaction.
    // Returns null without the gift, else {within} | {unseen} | {caught, by}.
    lightFingersTake(kcal) {
      if (!(this.hasAbility && this.hasAbility('thief'))) return null;
      const L = takeCfg().lightFingers || {};
      const rec = this.pantryTakeOpen();
      rec.taken += Math.max(0, Math.round(kcal || 0));
      const over = rec.taken - rec.allow;
      if (over <= 0) return { within: true };
      rec.past = true;
      const log = ((this.state.village || {}).takeJudge = (this.state.village || {}).takeJudge || { past: 0, seen: 0, alone: 0, spoke: 0 });
      ['lfUnseen', 'lfCaught'].forEach(k => { if (log[k] == null) log[k] = 0; });
      let by = null, sharp = -1;
      for (const id of this.lightFingersEyes()) { const sv = this.lightFingersSharp(id); if (sv > sharp) { sharp = sv; by = id; } }
      const cover = Math.max(0, L.cover == null ? 4000 : L.cover);
      if (!by || over <= cover * (1 - sharp)) {
        log.lfUnseen++;
        this.say(L.palm || 'You palm the food cleanly. No one sees.');
        return { unseen: true, over };
      }
      log.lfCaught++;
      const n = Math.max(0, L.caughtTrust == null ? 20 : L.caughtTrust);
      const vid = this.state.scholar.villagerId;
      try { this.bumpTrust(vid, -n, 'caught stealing from the pantry'); } catch (e) { warn('lf caught trust', e); }
      try { this.observe('caught_you_stealing'); } catch (e) { warn('lf observe', e); }
      const name = this.displayName ? this.displayName(by) : 'Someone';
      this.say((L.caught || 'Caught red-handed! {name} saw you take it. Trust -{n}.').replace(/\{name\}/g, name).replace(/\{n\}/g, String(n)));
      return { caught: true, by, over };
    },
    storageBuildActive() { const b = (this.state.village || {}).storageBuild; return !!(b && !b.doneDay); },
  };
  Object.assign(Game, methods);
})();
