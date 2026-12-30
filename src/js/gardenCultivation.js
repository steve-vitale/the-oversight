// @ontology
// system: gardenCultivation
// description: Household-plot beds by Haven size and people, crops grown at real per-area yields and real seasons, open to what the wild takes each day they stand, gardeners' practices as causes, real labour, a greenhouse of glazed lights built by Haven's work, saved crop cycles and food-powered cultivation shared by player and NPC gardeners (the only way to grow in winter, under glass).
// provides:
//   - gardenCapacity()
//   - gardenPeopleBeds()
//   - gardenGrowRate(day, profile)
//   - gardenFrostKills(profile, day)
//   - gardenForecast(profile, need, fromDay) -> {days, frost}
//   - gardenPractices(vid) -> {spacing, seed, pests, water}
//   - gardenNoteHarvest(vid)
//   - gardenLabour(plotOrPid, kind)
//   - gardenGrowthBetween(a, b, profile)
//   - gardenGrowthNeed(plot, day)
//   - gardenCareFactor(plot)
//   - gardenBedKcal(plot)
//   - gardenKeepDays(plot)
//   - gardenWaitsInGround(plot, day)
//   - gardenNeedsWeeding(plot, day)
//   - gardenDryToday(day)
//   - gardenSowChoice(vid)
//   - gardenMaySow(vid)
//   - gardenSowReasons(vid)
//   - gardenGrowsWildHere(pid)
//   - gardenInSeason(pid, day)
//   - gardenSeedFor(vid, pid)
//   - gardenTakeSeed(vid, pid, seed)
//   - gardenPlantTrade(vid) -> their old work was with plants
//   - knowsSeedSaving(vid) -> they keep seed from a harvest: a plant trade, or for the bearer the technique out of a farming village's codex, or for a resident what they learned working the garden beside someone who knows it (village.seedSavers)
//   - gardenSeedLesson(vid) -> the resident who learned seed saving today working the garden beside vid (or vid beside a knower), else null: the side-by-side lesson (villager-learning.js lessonPull, cause tally)
//   - gardenSeedWanted(vid, pid, units) -> how many of a harvest's units they would hold back as dry seed
//   - gardenSaveSeed(vid, pid, n) -> n put by in state.village.seedStore
//   - gardenSeedSpend(pid, n, from) -> the dry seed, packet or vault a sowing used
//   - gardenHeldSeed() -> [{pid, from, item, units}]: seed the bearer can sow from things they hold (the packet, a seed vault)
//   - gardenKeeperOffer()
//   - gardenWorkDue(vid)
//   - gardenTickBeds()
//   - gardenCapacityHint()
//   - gardenHarvestOrigin(plot)
//   - gardenProfile(pid, form)
//   - gardenCropProfile(plot)
//   - gardenPlant(plot, pid, day)
//   - gardenGrowthLeft(plot, day)
//   - gardenHarvestUnits(plot)
//   - gardenHarvestTaken(plot, day)
//   - gardenWorkGate()
//   - gardenHome() -> {x, y}
//   - gardenHomeTile() -> tile|null
//   - gardenSlot(index)
//   - gardenMakeGate()
//   - gardenMaintain(vid)
//   - reclaimGarden(vid)
//   - gardenMagicPlan(vid)
//   - gardenMagicGate(vid)
//   - cultivateGarden(vid)
//   - gardenYardOpen() (a mustered keeper or caster still works the beds unless the monster is within the yard's reach: shelter.js musterYardOpen)
//   - gardenKeeperReady(vid)
//   - gardenKeeperWhy(vid) -> why the keeper is not on the beds today, '' when free
//   - setGardenKeeper(vid)
//   - gardenKeeperTurn()
//   - gardenKeeperStayToday() -> {ok}: the player asks the keeper who means to go for food to keep the beds today; trust at 50 or a warm or gentle temper says yes
//   - gardenWeedFactor(plot)
//   - gardenExpectedUnits(pid)
//   - gardenSowValue(pid, form, vid) -> {units, kcalHarvest, ripeDay, ripeIn, frost, perDay, again, longWait, laborDays}
//   - gardenMagicCasters()
//   - gardenMagicTurn()
//   - gardenCastTime(vid) -> a resident's cast takes the bearer's cast time (magic.castTicks) from their day: owed until it makes a whole part, which they then give up (castHolds)
//   - castHolds(vid) -> bool: this part is given to the garden magic they owed
//   - gardenHands()
//   - gardenStandIn()
//   - gardenVolunteer()
//   - gardenRipeWaiting()
//   - gardenWildFactor(plot)
//   - gardenColdDay(day)
//   - gardenGlassCap()
//   - gardenLights()
//   - gardenUnderGlass(plot)
//   - gardenSowSeasonGate(vid)
//   - gardenMagicTakes(plot, day)
//   - gardenGlazeMaterials(vid) -> {use, work, wood}|null
//   - gardenGlazeGate(vid) -> {ok, short, reason, mat}
//   - gardenGlaze(vid)
//   - gardenGlazeDue(vid)
//   - gardenGlazeHand() -> vid|null; gardenGlazeOffer() -> {id:'glaze', label, ok, reason} | {hidden:true, why}
//   - gardenMagicAtHaven()
//   - gardenMagicKnown() -> [{vid, self, plan}]
//   - gardenBedWorth(pid, form, vid) -> {bed, glass, forageDay, plain:{ripeIn, kcal, frost}, magic}
//   - gardenForageWords(kcal, forageDay)
//   - gardenMagicWho(known)
//   - gardenOutlook() -> {say, cold, lights, magic}
//   - fireGardenKeeper(ov, hands) -> {keeper, due}; fireGardenWork(ov, keeper, home) -> {kcal, casts, broke, sown, n}; fireGardenTick(ov); fireGardenBreakDue(vid): ANOTHER FIRE'S GARDEN by Haven's rules (2026-12-30, step 4), its keeper and green hands its own people, its beds ov.plots, read through fireOf while it is worked
//   - gardenKnows() -> {magic, glass}: the garden magic (gardenMagicKnown) and whether glass (a light at Haven, or one the player can build) are known to the player; the card's line and the sow refusal both read it
// rules:
//   - owned_magic: cultivation uses the actual player's or resident's own held abilities and food; per-bed daily limits survive replanting (code: gardenMagicPlan, gardenMagicGate, cultivateGarden)
//   - care_not_chores: weeds cost yield, never a crop within days: a bed weeded within care.weedGraceDays loses nothing, each weedy growing day after takes care.weedLossPerDay of the harvest down to care.weedFloor, and only care.untendedDeathDays of neglect kills it; Steve: "Decisions, not chores" (code: gardenWeedFactor, gardenTickBeds)
//   - real_rates: a harvest is the crop's real fresh yield per m2 x kcal per 100 g x the bed's household-plot m2 (gardening.json, sources in evidence/2026-12-17/work-food/README.md), never a number set by simulation; Steve: "Gardens are only a little effective without a character who has invested in gardening abilities" (code: gardenBedKcal, gardenHarvestUnits)
//   - real_seasons: a crop grows only by its season's warmth and a tender crop dies in the cold; ripe days are forecast through the seasons ahead; Steve: "IRL things take too long to grow so we need to account for that reality" (code: gardenGrowRate, gardenFrostKills, gardenForecast, gardenTickBeds)
//   - practices_are_causes: a gardener's trade or harvests bring spacing, seed, pest care and watering, each its own measured cause; a plain hand gets the low-input yield (code: gardenPractices, gardenCareFactor, gardenPlant, gardenMaintain)
//   - real_labour: sowing, weeding and harvest cost their share of the crop's person-days per m2, the player's in time and a keeper's from one day; a keeper spends a day in the rows only when the beds have work, so the garden competes with forage for hands (code: gardenLabour, gardenWorkDue, gardenKeeperTurn, villager-brain garden_keeper)
//   - stored_harvest: a lifted crop keeps keepDays in the store; a crop that keeps in the ground waits there while the store is full (code: gardenKeepDays, gardenWaitsInGround, stockPantry keepDays)
//   - people_beds: Haven's tier and its living people set the beds, up to maxBeds; Steve: "garden rows/number should upgrade with haven size" (code: gardenCapacity, gardenPeopleBeds)
//   - every_green_hand: each resident at Haven who holds Green Thumb or Green Whisper casts on the beds once a day when their own belly allows, strongest first, not only the caretaker (code: gardenMagicCasters, gardenMagicTurn)
//   - volunteers: with beds and no caretaker named or refused, a resident at Haven takes the garden as their own work: green magic first, then green hands, then plant knowledge; selfish sharing styles volunteer only for their own magic (code: gardenVolunteer)
//   - keeper_cover: a keeper who died or left keeps no beds (a volunteer takes them up); a keeper away, hurt, sheltering or leading other work that day leaves beds that need a hand to the first free hand, same order and sharing rule, for the day only (gardening.json volunteer.standIn, shipped off by the holdout) (code: gardenKeeperTurn, gardenStandIn, gardenHands)
//   - ripe_does_not_keep: a full pantry sends foragers to other work because the wild keeps, but a ripe bed does not: the caretaker still brings it in (code: gardenRipeWaiting, resolveOneAssignment throttle branch)
//   - honest_sowing: the sow choice says the day a crop ripens and, for a known plant, what a harvest gives and how often (code: gardenSowValue)
//   - wild_takes: each day a crop stands in an open bed the wild takes wild.takePerDay of it, so a crop that grows for weeks keeps little and one garden magic brings on in days keeps most; Steve: "Growing things without garden magic should be basically pointless." (code: gardenWildFactor, gardenTickBeds, gardenBedKcal, gardenSowValue)
//   - winter_needs_glass: in a cold or frozen season garden magic takes only on a bed under a glazed light, and nothing grows there without magic; a bed under a light takes no frost; Steve: "Garden magic is the only way to cultivate in winter.", "Greenhouse needed to grow in winter." (code: gardenMagicTakes, gardenMagicGate, cultivateGarden, gardenTickBeds)
//   - winter_sowing_needs_magic_and_glass: on a cold or frozen day nobody sows a bed unless it is under a glazed light and garden magic is to hand (a resident: their own or a caster at Haven; the player: magic they know of), the one rule for residents and the player, with the reason said and nothing taken; beds already in the ground are left as they are; Steve: "Garden magic is the only way to cultivate in winter.", "Greenhouse needed to grow in winter." (code: gardenSowSeasonGate, gardenSowChoice; game.js gardenGate sow, sowPlot)
//   - greenhouse_is_work: a light is built by days of a person's work and Haven's wood and glazing (rawhide, oiled cloth, or fiber woven on the spot), up to what Haven's size and people can roof; the keeper builds one only on a day the beds need nothing and someone at Haven works garden magic (code: gardenGlassCap, gardenGlazeGate, gardenGlaze, gardenGlazeDue, gardenWorkDue; game.js resolveOneAssignment garden, gardenChoices glaze)
//   - glaze_one_decision: the player's light is one decision, not presses (Steve 2026-12-18: "Make sure there's no busy work"): offered only where the player knows someone at Haven works garden magic (the keeper's own rule, as the player knows it: gardenMagicKnown), one press gives the player's day and whoever keeps the garden finishes the rest on their own garden days; while they are on it there is nothing to press, and with nobody to finish it the choice says so (code: gardenGlazeHand, gardenGlazeOffer; game.js gardenChoices, gardenGate glaze)
//   - worth_a_day: a resident sows only a crop whose harvest pays its labour better than a day of foraging (workFood.kcalPerPart x 3), unless someone at Haven works garden magic; otherwise they forage (code: gardenSowChoice, gardenMagicAtHaven)
//   - who_sows: a resident sows when they work garden magic, have a trade that works plants, or have brought in sowing.learnedHarvests harvests at Haven; anyone else weeds and harvests; the player is not gated (code: gardenMaySow, gardenSowChoice)
//   - seed_is_real: a resident's seed is gathered from a plant that grows wild here and is in season, its gathering charged as labour, or sowing.seedUnits units taken from their own store or a named pantry row, never when Haven is down to its last night; no seed, no sowing (code: gardenSeedFor, gardenTakeSeed, villagerSowPlot)
//   - seed_kept_dry: someone who knows seed saving holds sowing.seedUnits units of a crop back from the harvest they bring in, up to that many a crop at Haven; it is not food, is not counted as food, and does not spoil (code: gardenSeedWanted, gardenSaveSeed)
//   - held_seed_sown: the seed packet sows one bed, once, when no cold day falls before it ripens; a seed vault sows each crop the bearer knows once, until its seed is eaten (code: gardenHeldSeed, gardenSeedSpend)
//   - keeper_by_asking: a resident whose hands make plants grow asks a keeper who took the beds up and cannot sow them; the keeper answers by temperament or sharing (volunteer.keepsBeds), aloud; a keeper the player named is never asked; each pair asks once (code: gardenKeeperOffer, gardenKeeperTurn, setGardenKeeper)
//   - saved_cycles: planted legacy crops retain their timing; new crop profiles and growth magic persist on the actual Haven plots (code: gardenCropProfile, gardenPlant, gardenHarvestTaken)
//   - honest_card: the garden card says what a bed is worth against a day's foraging, plain and with the strongest garden magic the player knows of (their own, or a resident whose cast they saw), under the glass of the bed it goes in and through the seasons ahead; a resident's unseen magic does not show; Steve: "If you don't know, it doesn't show." (code: gardenMagicKnown, gardenBedWorth, gardenOutlook, game.js gardenChoices and gardenSeedNote, playloop.js gardenCard)
// consumes:
//   - state.village
//   - state.scholar
//   - gardenPlots()
//   - useAbility(abilityId, actionId, target)
(function () {
  'use strict';
  const G = globalThis.Scattering.Game;
  const day = () => G.state.scholar.day || 0;
  const rules = () => G.data.gardening;
  const castTicks = () => Math.max(1, Number((rules().magic || {}).castTicks) || 16);
  const castPartNow = g => (((g.state.scholar || {}).day) || 0) * 4 + (g.dayPart || 0);
  let paidPlayerDispatch = false;
  // ANOTHER FIRE'S GARDEN (2026-12-30, step 4; Steve 2026-12-30: "Of course
  // other participants in this alien game show have the same opportunities.
  // Haven is just one of hundreds of millions of little game mandated
  // settlements."). While a foreign fire works its beds (fireGardenDay), the
  // garden these rules read is that fire's: its beds (ov.plots), its people,
  // its store, its own books. Nothing of it is told here.
  const fireOf = g => g._fireGarden || null;
  const living = ov => (ov.roster || []).filter(p => p && p.alive !== false);
  const onFire = (g, vid) => { const ov = fireOf(g); return !!ov && living(ov).some(p => p.id === vid); };
  const booksOf = (g, vid) => (g.personBooks ? g.personBooks(vid) : g.state.village) || {};
  // Growth by day for the landing's calendar, remembered (the calendar is
  // fixed for a landing; the key carries region and start).
  const rateMemo = new Map();
  const methods = {
    gardenCapacity() {
      // a foreign fire has no Haven buildings: the beds Haven's own start has (tier 0)
      return rules().capacityByTier[fireOf(this) ? 0 : Math.max(0, Math.min(3, this.havenTier()))] + this.gardenPeopleBeds();
    },
    // More people at Haven, more hands and more mouths: one more bed for each
    // residentsPerBed living residents, up to maxBeds in all (Steve: "garden
    // rows/number should upgrade with haven size").
    gardenPeopleBeds() {
      const ov = fireOf(this), r = rules(), tierCap = r.capacityByTier[ov ? 0 : Math.max(0, Math.min(3, this.havenTier()))];
      if (!r.residentsPerBed) return 0;
      const v = this.state.village || {};
      const living = ov ? (ov.roster || []).filter(p => p && p.alive !== false).length
        : (v.roster || []).filter(id => { const p = this.getPerson(id); return p && !p.dead; }).length;
      return Math.max(0, Math.min((r.maxBeds || tierCap) - tierCap, Math.floor(living / r.residentsPerBed)));
    },
    gardenCapacityHint() {
      const cap = this.gardenCapacity(), tier = this.havenTier(), r = rules();
      const people = r.residentsPerBed ? ` Every ${r.residentsPerBed} people living at Haven open one more, up to ${r.maxBeds}.` : '';
      return tier < 3 ? `${cap} beds available; the next Haven upgrade unlocks more.${people}`
        : `${cap} beds available at the granary.${people} Existing beds are kept if Haven changes.`;
    },
    // A crop's numbers: its form's profile with the plant's own on top.
    gardenProfile(pid, form) {
      const plant = this.data.plants.find(p => p.id === pid);
      const woody = plant?.form !== 'roots' && (plant?.taxon || []).some(t => ['tree','shrub','vine','palm'].includes(t));
      const base = rules().profiles[woody ? 'woody' : (plant?.form || form)] || rules().profiles.shoots;
      return { ...base, ...(rules().plants[pid] || {}) };
    },
    gardenCropProfile(plot) {
      if (plot.cultivation?.version === 1 || plot.cultivation?.version === 2) return plot.cultivation;
      // Preserve planted old-save crops and their earned maturity. New sowing
      // always adopts an authored profile; no save is silently replanted.
      const plant = this.data.plants.find(p => p.id === plot.pid);
      return { legacy:true, maturityDays:({shoots:7,berries:12,roots:14}[plant?.form] || 10), regrowDays:3, singleHarvest:false };
    },
    // How much a crop grows today: by the season's warmth (growth). A day
    // with no season data grows a full day.
    // A cool-season crop (greens, burdock: profile coolSeason) grows full in
    // cool weather and slows in the heat (growthCool).
    gardenGrowRate(d = day(), profile = null) {
      const temp = this.season ? this.season(d).temp : null;
      const g = (profile && profile.coolSeason ? rules().growthCool : null) || rules().growth || {};
      return temp && g[temp] != null ? g[temp] : 1;
    },
    // Growing-days a bed has had from day a up to (not including) day b: the
    // sum of each day's season warmth. Derived from the calendar, so a crop
    // sown on day a has the same growth however the days were lived.
    gardenGrowthBetween(a, b, profile = null) {
      const cs = this.state.calendarStart || {}, region = this.activeRegion ? (this.activeRegion() || {}).id : null;
      const sig = `${region}|${cs.region}|${cs.doy}|${JSON.stringify(rules().growth || {})}|${JSON.stringify(rules().growthCool || {})}`;
      if (rateMemo.sig !== sig) { rateMemo.clear(); rateMemo.sig = sig; }
      let acc = 0;
      for (let d = a; d < b; d++) {
        const key = (profile && profile.coolSeason ? 'c' : 'w') + d;
        let r = rateMemo.get(key);
        if (r === undefined) { r = this.gardenGrowRate(d, profile); rateMemo.set(key, r); }
        acc += r;
      }
      return acc;
    },
    // A tender crop (cassava, sweet potato, taro, yam) dies in the cold.
    gardenFrostKills(profile, d = day()) {
      if (!profile?.tender) return false;
      const temp = this.season ? this.season(d).temp : null;
      return temp === 'cold' || temp === 'frozen';
    },
    // Walk the seasons from fromDay until `need` growing-days have passed:
    // {days, frost}. days is Infinity past about eight years; frost when a tender
    // crop meets the cold first.
    gardenForecast(profile, need, fromDay = day()) {
      let acc = 0;
      if (need <= 0) return { days: 0, frost: false };
      for (let i = 0; i < 3000; i++) {
        const d = fromDay + i;
        if (this.gardenFrostKills(profile, d)) return { days: Infinity, frost: true };
        acc += this.gardenGrowthBetween(d, d + 1, profile);
        if (acc >= need - 1e-9) return { days: i + 1, frost: false };
      }
      return { days: Infinity, frost: false };
    },
    // The practices a person brings to a bed: from their trade, or from the
    // harvests they have brought in (practices.occupations, byHarvests).
    gardenPractices(vid = this.villagerId) {
      const P = rules().practices || {}, out = {};
      const occ = String(this.getPerson?.(vid)?.formerOccupation || '').toLowerCase();
      for (const [w, list] of Object.entries(P.occupations || {})) if (occ.includes(w)) for (const k of list) out[k] = true;
      const v = booksOf(this, vid);
      const n = vid === this.villagerId ? (this.state.scholar.gardenHarvests || 0) : ((v.gardenHarvests || {})[vid] || 0);
      for (const [k, need] of Object.entries(P.byHarvests || {})) if (n >= need) out[k] = true;
      return out;
    },
    gardenNoteHarvest(vid = this.villagerId) {
      if (vid === this.villagerId) { this.state.scholar.gardenHarvests = (this.state.scholar.gardenHarvests || 0) + 1; return; }
      const v = booksOf(this, vid); v.gardenHarvests = v.gardenHarvests || {};
      v.gardenHarvests[vid] = (v.gardenHarvests[vid] || 0) + 1;
    },
    // Person-days a bed asks for this cycle: sow, weed or harvest share of
    // laborDaysM2 x the bed's m2 (labour).
    gardenLabour(plotOrPid, kind) {
      const pid = typeof plotOrPid === 'string' ? plotOrPid : plotOrPid?.pid;
      const prof = typeof plotOrPid === 'object' && plotOrPid?.cultivation?.version === 2 ? plotOrPid.cultivation : this.gardenProfile(pid);
      return (rules().labour?.[kind] || 0) * (prof.laborDaysM2 || 0) * (rules().plot?.m2 || 0);
    },
    gardenPlant(plot, pid, plantedDay, vid = this.villagerId) {
      const prac = this.gardenPractices(vid);
      Object.assign(plot, { pid, plantedDay, lastTend:plantedDay, lastHarvest:0, weeds:0, dead:false,
        cultivation:{version:2,...this.gardenProfile(pid)}, magicGrowth:0, magicYield:1,
        growDays:0, dryDays:0, weedOwed:0, pickedUnits:0, ripeOn:0, wildDays:0, sownBy:vid,
        practices:{spacing:!!prac.spacing, seed:!!prac.seed, pests:false, water:false} });
      // magicDay deliberately survives harvest/replant/reclamation: one bed
      // cannot take multiple casts today by changing its crop or caretaker.
    },
    // Growing-days still needed (version 2), or calendar days (older crops).
    gardenGrowthNeed(plot, atDay = day()) {
      const profile = this.gardenCropProfile(plot);
      const needed = plot.lastHarvest ? profile.regrowDays : profile.maturityDays;
      const grown = this.gardenGrowthBetween(plot.lastHarvest || plot.plantedDay || 0, atDay, profile);
      return Math.max(0, needed - grown - (plot.magicGrowth || 0));
    },
    // Days until ripe. Version 2 crops grow by the season, so this walks the
    // calendar ahead (Infinity when frost kills a tender crop first).
    gardenGrowthLeft(plot, atDay = day()) {
      if (!plot?.pid || plot.dead) return Infinity;
      const profile = this.gardenCropProfile(plot);
      if (profile.version === 2) {
        const need = this.gardenGrowthNeed(plot, atDay);
        return need <= 0 ? 0 : this.gardenForecast(profile, need, atDay).days;
      }
      const anchor = plot.lastHarvest || plot.plantedDay || 0;
      const needed = plot.lastHarvest ? profile.regrowDays : profile.maturityDays;
      return Math.max(0, needed - (atDay - anchor) - (plot.magicGrowth || 0));
    },
    // Weeds take part of the harvest; legacy plots keep their old halving.
    gardenWeedFactor(plot) {
      const w = plot?.weeds || 0;
      if (!plot || this.gardenCropProfile(plot).legacy) return w >= 3 ? .5 : 1;
      const c = rules().care;
      return Math.max(c.weedFloor, 1 - c.weedLossPerDay * w);
    },
    // What the bed's care and its gardeners' practices did to the harvest:
    // spacing and seed from the sower, pest care from whoever weeded, and a
    // dry spell nobody watered it through.
    gardenCareFactor(plot) {
      const P = rules().practices || {}, pr = plot?.practices || {};
      let f = 1;
      for (const k of ['spacing', 'seed', 'pests']) if (pr[k]) f *= P[k] || 1;
      const dryShare = (plot?.growDays || 0) > 0 ? Math.min(1, (plot.dryDays || 0) / plot.growDays) : 0;
      return f * (1 - (P.drySpellLoss || 0) * dryShare);
    },
    // A version 2 harvest in kcal: real per-area yield x the bed's area x care.
    gardenBedKcal(plot) {
      const c = this.gardenCropProfile(plot);
      return (c.kgM2 || 0) * 10 * (c.kcal100g || 0) * (rules().plot?.m2 || 0) * rules().yieldScale
        * this.gardenWeedFactor(plot) * this.gardenCareFactor(plot) * this.gardenWildFactor(plot) * (plot.magicYield || 1);
    },
    // What the wild left of a version 2 crop: (1 - wild.takePerDay) for each
    // day it has stood in the bed since sowing or its last harvest.
    gardenWildFactor(plot) {
      if (!plot || this.gardenCropProfile(plot).version !== 2) return 1;
      const k = Math.max(0, Math.min(1, (rules().wild || {}).takePerDay || 0));
      return Math.pow(1 - k, Math.max(0, plot.wildDays || 0));
    },
    // A cold or frozen day in this landing's seasons.
    gardenColdDay(d = day()) {
      const temp = this.season ? this.season(d).temp : null;
      return temp === 'cold' || temp === 'frozen';
    },
    // THE GREENHOUSE: lights glazed over the first beds. How many Haven can
    // roof (by its size and its people, never more than its beds), how many
    // stand, and whether a bed is under one.
    gardenGlassCap() {
      const G2 = rules().greenhouse || {}, by = G2.lightsByTier || [];
      const tierCap = by[Math.max(0, Math.min(by.length - 1, this.havenTier()))] || 0;
      const v = this.state.village || {};
      const living = (v.roster || []).filter(id => !(this.getPerson(id) || { dead: true }).dead).length;
      const more = G2.residentsPerLight ? Math.floor(living / G2.residentsPerLight) : 0;
      return Math.max(0, Math.min(this.gardenPlots().length, tierCap + more));
    },
    gardenLights() { return Math.max(0, (((fireOf(this) || this.state.village) || {}).greenhouse || {}).lights || 0); },
    gardenUnderGlass(plot) {
      const i = this.gardenPlots().indexOf(plot);
      return i >= 0 && i < this.gardenLights();
    },
    // SOWING IN THE COLD (w8 2026-12-26, the lead's decision; Steve: "Garden
    // magic is the only way to cultivate in winter.", "Greenhouse needed to
    // grow in winter."): on a cold or frozen day a bed is sown only if the bed
    // it goes in (the first empty one) is under a glazed light and garden
    // magic is to hand: for a resident their own or a caster at Haven, for the
    // player magic they know of (gardenMagicKnown: "If you don't know, it
    // doesn't show"). One rule for residents and the player. It looks at the
    // sowing day only: a bed sown before the cold, or already in the ground,
    // is left to the seasons (gardenTickBeds). -> {ok, why}
    gardenSowSeasonGate(vid = this.villagerId) {
      if (!this.gardenColdDay()) return { ok: true, why: '' };
      const lights = this.gardenLights(), bed = this.gardenPlots().findIndex(p => !p.pid && !p.dead), glass = bed >= 0 && bed < lights;
      const player = vid === this.villagerId, knows = player ? this.gardenKnows() : null;
      const magic = player ? knows.magic.length > 0 : !!(this.gardenMagicPlan(vid) || this.gardenMagicAtHaven());
      if (glass && magic) return { ok: true, why: '' };
      if (!player) return { ok: false, why: glass ? 'The cold has come: a bed under glass still needs garden magic to grow. Nothing is sown.'
        : magic ? 'The cold has come: nothing takes outside glass. Sow under a glazed light.'
        : 'The cold has come: nothing grows now without garden magic, and that only under glass. Nothing is sown.' };
      // The player is told only what they know of ("If you don't know, it
      // doesn't show."): garden magic once they know some, glass once Haven
      // has a light or they can build one (gardenKnows, as the card's line);
      // else what a gardener would see.
      const glassKnown = knows.glass;
      let why;
      if (!magic) why = glassKnown ? 'It is too cold for anything to grow now, under glass or out. Nothing is sown.'
        : 'It is too cold for anything to grow now. Nothing is sown.';
      else if (!glassKnown) why = 'The cold has come: even garden magic grows nothing in the open now. Nothing is sown.';
      else if (!lights) why = 'The cold has come: garden magic grows a bed now only under glass. Glaze a light first. Nothing is sown.';
      else why = 'The cold has come: nothing takes outside glass, and every bed under glass is sown. Nothing is sown.';
      return { ok: false, why };
    },
    // Garden magic takes on a growing bed, except in the cold outside glass.
    gardenMagicTakes(plot, d = day()) {
      if (!plot?.pid || plot.dead || plot.magicDay === d || this.plotRipe(plot, d)) return false;
      return !this.gardenColdDay(d) || this.gardenUnderGlass(plot);
    },
    // The first glazing Haven has the makings of: {use:{mat:n}, work, wood},
    // from the woodpile and the stash (the player's own pack too, for them).
    gardenGlazeMaterials(vid = this.villagerId) {
      const G2 = rules().greenhouse || {}, v = this.state.village || {};
      const st = this.stashState ? this.stashState().materials : {};
      const mine = vid === this.villagerId;
      const have = m => (st[m] || 0) + (mine && this.materialCount ? this.materialCount(m) : 0);
      if ((v.wood || 0) + (st.wood || 0) < (G2.wood || 0)) return null;
      for (const opt of G2.glazing || []) {
        const use = {}; let ok = true;
        for (const [m, n] of Object.entries(opt)) { if (m === 'work') continue; use[m] = n; if (have(m) < n) ok = false; }
        if (ok) return { use, work: (G2.work || 0) + (opt.work || 0), wood: G2.wood || 0 };
      }
      return null;
    },
    gardenGlazeGate(vid = this.villagerId) {
      if (vid === this.villagerId) { const gate = this.gardenWorkGate(); if (!gate.ok) return gate; }
      if (this.gardenLights() >= this.gardenGlassCap())
        return { ok:false, short:'no bed to roof', reason:this.gardenPlots().length ? 'Every bed Haven can roof is under a light.' : 'Break ground for a bed first.' };
      // A light begun holds its own makings, set aside on its first day.
      const gh0 = (this.state.village || {}).greenhouse || {};
      if ((gh0.work || 0) > 0 && gh0.mat) return { ok:true, mat: gh0.mat };
      const mat = this.gardenGlazeMaterials(vid), G2 = rules().greenhouse || {};
      if (!mat) {
        const opts = (G2.glazing || []).map(o => Object.entries(o).filter(([m]) => m !== 'work').map(([m, n]) => n + ' ' + m).join(' + ')).join(', or ');
        return { ok:false, short:'materials', reason:'A light takes ' + G2.wood + ' wood and its glazing: ' + opts + '.' };
      }
      return { ok:true, mat };
    },
    // A day's work on the next light (one person-day). Its first day sets
    // the wood and glazing aside for it (no hearth burns a begun frame);
    // when the work is done the light stands over the next bed.
    gardenGlaze(vid = this.villagerId) {
      const gate = this.gardenGlazeGate(vid);
      const npc = vid !== this.villagerId;
      if (!gate.ok) { if (!npc) this.say(gate.reason); return false; }
      const v = this.state.village, gh = v.greenhouse = v.greenhouse || { lights: 0, work: 0 };
      if (!(gh.work > 0) || !gh.mat) {
        const st = this.stashState().materials;
        let wood = gate.mat.wood;
        const fromPile = Math.min(v.wood || 0, wood);
        v.wood = (v.wood || 0) - fromPile; wood -= fromPile; st.wood = Math.max(0, (st.wood || 0) - wood);
        for (const [m, n] of Object.entries(gate.mat.use)) {
          let left = n;
          const s0 = Math.min(st[m] || 0, left);
          st[m] = (st[m] || 0) - s0; left -= s0;
          if (left > 0 && !npc && this.spendMaterial) this.spendMaterial(m, left);
        }
        gh.mat = { use: Object.assign({}, gate.mat.use), work: gate.mat.work, wood: gate.mat.wood };
      }
      gh.work = (gh.work || 0) + 1;
      const who = npc ? this.displayName(vid) : 'You';
      if (gh.work < gate.mat.work) {
        const hand = npc ? null : this.gardenGlazeHand();
        this.say(who + (npc ? ' works' : ' work') + ' on a glazed light for the garden (' + gh.work + ' of ' + gate.mat.work + ' days).' + (hand ? ' ' + this.displayName(hand) + ' finishes it on their garden days.' : ''));
      } else {
        gh.work = 0; gh.mat = null; gh.lights = (gh.lights || 0) + 1;
        this.say(who + (npc ? ' finishes' : ' finish') + ' a glazed light over garden bed ' + gh.lights + '. Under it no frost reaches the crop, and in the cold, garden magic can still grow it.');
      }
      if (!npc) { this.tickAction(384); this.save(); }
      return true;
    },
    // Worth a day: a light is wanted only where someone at Haven can work
    // garden magic (nothing grows in the cold without it).
    gardenGlazeDue(vid) {
      if (fireOf(this)) return false; // STAND-IN (R2): a foreign fire glazes no light yet (no stash of glazing to build from)
      if (!this.gardenGlazeGate(vid).ok) return false;
      return this.gardenMagicAtHaven();
    },
    // Who finishes a light the player began: the standing keeper, or the
    // resident who would take the garden up (gardenKeeperTurn's own order),
    // if Haven's stash holds what they need to build it.
    gardenGlazeHand() {
      const v = this.state.village || {};
      const alive = id => id && id !== this.villagerId && (v.roster || []).includes(id) && this.getPerson(id) && !this.getPerson(id).dead;
      let vid = alive(v.gardenKeeper) ? v.gardenKeeper : null;
      if (!vid && !v.gardenKeeperDeclined) vid = (this.gardenHands() || []).find(id => id !== this.villagerId) || null;
      return vid && this.gardenGlazeGate(vid).ok ? vid : null;
    },
    // The player's light, one decision (no busy work, Steve 2026-12-18):
    // shown only where a light is worth having (someone at Haven works
    // garden magic: gardenGlazeDue's own rule), one press gives today's
    // work and the keeper finishes it; while they are on it, nothing to
    // press. -> {id, label, ok, reason} or {hidden: true, why}.
    gardenGlazeOffer() {
      if (!this.gardenPlots().length || this.gardenLights() >= this.gardenGlassCap()) return { hidden: true, why: 'Every bed Haven can roof is under a light.' };
      // If you don't know, it doesn't show: the player's card goes by the
      // garden magic the player knows is at Haven (gardenMagicKnown); the
      // keeper's own building goes by what is true (gardenGlazeDue).
      const knownList = this.gardenMagicKnown ? this.gardenMagicKnown() : null;
      const known = knownList ? knownList.length > 0 : this.gardenMagicAtHaven();
      if (!known) return { hidden: true, why: 'You know of no garden magic at Haven, and nothing grows under a light without it.' };
      const gh = (this.state.village || {}).greenhouse || {};
      const hand = this.gardenGlazeHand();
      const label = 'Build a light over bed ' + (this.gardenLights() + 1);
      if ((gh.work || 0) > 0 && hand) return { hidden: true, why: this.displayName(hand) + ' is finishing the light.' };
      const g = this.gardenGlazeGate();
      if (!g.ok) return { id: 'glaze', label, ok: false, reason: g.reason || g.short || '' };
      const left = Math.max(0, g.mat.work - (gh.work || 0) - 1);
      if (left > 0 && !hand) return { id: 'glaze', label, ok: false, reason: 'A light is ' + g.mat.work + " days' work, and nobody at Haven is free to finish it with Haven's own wood and glazing." };
      return { id: 'glaze', label: label + " · a day's work", ok: true, reason: left > 0 ? 'You start it; ' + (knownList && knownList[0] && knownList[0].vid === hand ? 'they finish it' : this.displayName(hand) + ' finishes it') + ' (' + left + (left === 1 ? ' more day' : ' more days') + ')' : 'Under it garden magic grows in the cold' };
    },
    // Someone at Haven (the bearer or a living resident) works garden magic.
    gardenMagicAtHaven() {
      const ov = fireOf(this);
      if (ov) return living(ov).some(p => this.gardenMagicPlan(p.id));
      const v = this.state.village || {};
      if (this.gardenMagicPlan(this.villagerId)) return true;
      return (v.roster || []).some(id => { const p = this.getPerson(id); return p && !p.dead && this.gardenMagicPlan(id); });
    },
    gardenHarvestUnits(plot) {
      if (!plot?.pid || plot.dead) return 0;
      const plant = this.data.plants.find(p => p.id === plot.pid), profile = this.gardenCropProfile(plot);
      if (profile.version === 2) {
        const each = Math.max(0, plant?.caloriesPerUnit || 0);
        const all = each > 0 ? Math.round(this.gardenBedKcal(plot) / each) : Math.round((profile.kgM2 || 0) * (rules().plot?.m2 || 0));
        return Math.max(0, all - (plot.pickedUnits || 0));
      }
      const level = Math.max(1, this.state.codex?.plants?.[plot.pid]?.level || 1);
      const base = profile.legacy ? (plant?.caloriesPerUnit > 0 ? 5000 / plant.caloriesPerUnit : this.gardenProfile(plot.pid).units) : profile.units * rules().yieldScale;
      return Math.max(0, Math.round(base * (1 + .25 * (level - 1)) * this.gardenWeedFactor(plot) * (plot.magicYield || 1)));
    },
    // What a well-tended bed of this crop gives a harvest, in this person's
    // hands (their spacing and seed; pest care if they weed it themselves).
    gardenExpectedUnits(pid, vid = this.villagerId, standDays = 0) {
      const prac = this.gardenPractices(vid);
      const plot = { pid, cultivation:{version:2,...this.gardenProfile(pid)}, weeds:0, magicYield:1, wildDays:standDays,
        practices:{spacing:!!prac.spacing, seed:!!prac.seed, pests:!!prac.pests} };
      return this.gardenHarvestUnits(plot);
    },
    // The sow choice's honest numbers: the day it ripens by the seasons
    // ahead (null when frost kills it first), a harvest's food (known plants
    // only; the caller hides it otherwise) and its food per bed-day.
    gardenSowValue(pid, form, vid = this.villagerId) {
      const p = this.gardenProfile(pid, form), plant = this.data.plants.find(x => x.id === pid) || {};
      const fc = this.gardenForecast(p, p.maturityDays, day());
      // what the wild leaves of it after the days it stands to ripen (no magic)
      const units = this.gardenExpectedUnits(pid, vid, Number.isFinite(fc.days) ? fc.days : 0), kcalHarvest = units * Math.max(0, plant.caloriesPerUnit || 0);
      const H = Math.max(rules().sowHorizonDays, Number.isFinite(fc.days) ? fc.days : 0);
      const n = !Number.isFinite(fc.days) ? 0 : 1 + (p.singleHarvest || !p.regrowDays ? 0 : Math.floor((H - fc.days) / p.regrowDays));
      return { units, kcalHarvest, ripeDay: Number.isFinite(fc.days) ? day() + fc.days : null, ripeIn: fc.days, frost: fc.frost,
        perDay: Number.isFinite(fc.days) ? Math.round(n * kcalHarvest / H) : 0, again: p.singleHarvest ? 0 : p.regrowDays,
        longWait: !Number.isFinite(fc.days) || fc.days > rules().sowHorizonDays, laborDays: Math.round(100 * (p.laborDaysM2 || 0) * (rules().plot?.m2 || 0)) / 100 };
    },
    // THE HONEST BED (w13 2026-12-18; Steve: "Growing things without garden
    // magic should be basically pointless.", "Garden magic is the only way to
    // cultivate in winter.", "Greenhouse needed to grow in winter."). The
    // garden magic the player knows is at Haven: their own, and each living
    // resident whose cast they have seen (the codex keeps who showed it them;
    // the beds keep a cast made while the player stood by). Strongest first.
    // A resident's magic the player never saw does not show.
    gardenMagicKnown() {
      const v = this.state.village || {}, seen = v.gardenMagicSeen || {}, out = [];
      const ab = ((this.state.codex || {}).abilities) || {};
      const mine = this.gardenMagicPlan(this.villagerId);
      if (mine) out.push({ vid: this.villagerId, self: true, plan: mine });
      for (const id of v.roster || []) {
        if (id === this.villagerId) continue;
        const p = this.getPerson(id);
        if (!p || p.dead) continue;
        const plan = this.gardenMagicPlan(id);
        if (!plan) continue;
        const src = (ab[plan.source] || {}).sources || [];
        if (!seen[id] && !src.includes('witnessed:' + id) && !src.includes('observed:' + id)) continue;
        out.push({ vid: id, self: false, plan });
      }
      return out.sort((a, b) => (b.plan.growth - a.plan.growth) || (b.plan.yield - a.plan.yield));
    },
    // What one bed of this crop gives a harvest, sown today in the bed it
    // would go in (the first empty bed, else the next one made; under glass
    // when that bed is under a light): plain, by the seasons ahead and the
    // wild's daily take; and with the strongest garden magic the player knows,
    // cast each day it takes (in the cold only under glass). A tender crop
    // the cold kills outside glass dies. -> {bed, glass, forageDay,
    // plain:{ripeIn, kcal, frost}, magic:{ripeIn, kcal, frost, vid, self}|null}
    gardenBedWorth(pid, form, vid = this.villagerId) {
      const p = this.gardenProfile(pid, form), plant = this.data.plants.find(x => x.id === pid) || {};
      const plots = this.gardenPlots(), empty = plots.findIndex(x => !x.pid && !x.dead);
      const bed = empty >= 0 ? empty : plots.length, glass = bed < this.gardenLights(), from = day();
      const prac = this.gardenPractices(vid);
      const kcalOf = (stand, yieldBy) => Math.round(this.gardenHarvestUnits({ pid, cultivation:{ version:2, ...p }, weeds:0, magicYield:yieldBy, wildDays:stand,
        practices:{ spacing:!!prac.spacing, seed:!!prac.seed, pests:!!prac.pests } }) * Math.max(0, plant.caloriesPerUnit || 0));
      const walk = plan => {
        let acc = 0;
        for (let i = 0; i < 3000; i++) {
          const d = from + i;
          if (!glass && this.gardenFrostKills(p, d)) return { ripeIn: Infinity, kcal: 0, frost: true };
          acc += this.gardenGrowthBetween(d, d + 1, p);
          if (plan && (glass || !this.gardenColdDay(d))) acc += plan.growth;
          if (acc >= p.maturityDays - 1e-9) return { ripeIn: i + 1, kcal: kcalOf(i + 1, plan ? plan.yield : 1), frost: false };
        }
        return { ripeIn: Infinity, kcal: 0, frost: false };
      };
      const known = this.gardenMagicKnown()[0] || null;
      const magic = known ? { ...walk(known.plan), vid: known.vid, self: known.self } : null;
      return { bed, glass, forageDay: (((this.data.characterGen || {}).workFood || {}).kcalPerPart || 0) * 3, plain: walk(null), magic };
    },
    // A harvest set against a day's foraging, in words ("about a quarter of
    // a day's foraging", "about 3 days' foraging").
    gardenForageWords(kcal, forageDay) {
      if (!(forageDay > 0)) return '';
      const x = Math.max(0, kcal || 0) / forageDay;
      if (x < 0.05) return 'next to nothing beside a day\'s foraging';
      if (x < 0.17) return 'about a tenth of a day\'s foraging';
      if (x < 0.37) return 'about a quarter of a day\'s foraging';
      if (x < 0.62) return 'about half a day\'s foraging';
      if (x < 0.9) return 'most of a day\'s foraging';
      const n = Math.max(1, Math.round(x));
      return `about ${n} day${n === 1 ? '\'s' : 's\''} foraging`;
    },
    // Whose garden magic, in words: "your" or "Mara's".
    gardenMagicWho(m) {
      if (!m) return '';
      return m.self ? 'your' : `${this.displayName(m.vid)}'s`;
    },
    // The garden in one honest line for the card: what a bed is worth with
    // the magic, glass and season the player knows of.
    // What the player knows of, for their words: the garden magic they know
    // (own or witnessed) and glass (a light at Haven, or one they can build,
    // which gardenGlazeOffer shows only to someone who knows garden magic).
    gardenKnows() {
      const magic = this.gardenMagicKnown();
      return { magic, glass: this.gardenLights() > 0 || !this.gardenGlazeOffer().hidden };
    },
    gardenOutlook() {
      const knows = this.gardenKnows(), known = knows.magic, cold = this.gardenColdDay(), lights = this.gardenLights();
      const who = this.gardenMagicWho(known[0]), Who = who.charAt(0).toUpperCase() + who.slice(1);
      let say;
      // "If you don't know, it doesn't show.": garden magic and glass are
      // named only once known (gardenKnows, as the sow refusal).
      if (cold) {
        if (!known.length) say = knows.glass ? 'It is too cold for anything to grow now, under glass or out.' : 'It is too cold for anything to grow now.';
        else if (!lights) say = knows.glass ? `The cold has come: ${who} garden magic grows a bed only under glass. Glaze a light first.` : `The cold has come: even ${who} garden magic grows nothing in the open now.`;
        else say = `The cold has come: only ${lights === 1 ? 'the bed under glass grows' : 'the ' + lights + ' beds under glass grow'}, by ${who} garden magic.`;
      } else if (!known.length) say = 'A bed gives little: the wild takes most of a crop that grows for weeks.';
      else say = `${Who} garden magic brings a bed on in days, before the wild takes it.`;
      return { say, cold, lights, magic: known[0] || null };
    },
    gardenHarvestOrigin(plot) {
      if (!plot?.pid || plot.dead) return {};
      const assisted=(plot.magicGrowth || 0)>0 || (plot.magicYield || 1)>1;
      return {[plot.cultivation?.version>=1 ? (assisted?'assisted':'ordinary') : (assisted?'legacyAssisted':'legacy')]:1};
    },
    gardenHarvestTaken(plot, harvestedDay) {
      const profile = this.gardenCropProfile(plot);
      const corn = plot.magicCorn;
      if (corn && corn.yield === plot.magicYield && this.giftTaught && this.gardenHarvestUnits(plot) > this.gardenHarvestUnits({ ...plot, magicYield: corn.bare }))
        this.giftTaught(corn.who, 'cornucopia', 'garden');
      delete plot.magicCorn;
      plot.lastHarvest = harvestedDay;
      plot.magicGrowth = 0; plot.magicYield = 1;
      if (profile.version === 2) { plot.pickedUnits = 0; plot.growDays = 0; plot.dryDays = 0; plot.ripeOn = 0; plot.weeds = 0; plot.lastTend = harvestedDay; plot.weedOwed = 0; plot.wildDays = 0; }
      if (profile.singleHarvest) { plot.pid = null; plot.cultivation = null; }
    },
    // How long a harvest of this bed keeps once lifted: a stored crop's
    // keepDays, never less than the plant's own shelf life.
    gardenKeepDays(plot) {
      const c = plot ? this.gardenCropProfile(plot) : null;
      const own = (this.data.plants.find(p => p.id === plot?.pid) || {}).spoilageDays || 2;
      return c && c.version === 2 ? Math.max(own, c.keepDays || 0) : 3;
    },
    // A ripe crop that keeps in the ground (cassava, sunchoke) waits there
    // while Haven's store is full, up to groundKeepDays after it ripened.
    gardenWaitsInGround(plot, d = day()) {
      const c = plot ? this.gardenCropProfile(plot) : null;
      if (!c || c.version !== 2 || !c.groundKeepDays) return false;
      if (d - (plot.ripeOn || d) >= c.groundKeepDays) return false;
      const ov = fireOf(this); // a foreign store is full at its cap (food.js pantryCapKcal)
      if (ov) return (ov.pantryKcal || 0) >= this.pantryCapKcal(ov) * 0.95;
      return !!(this.prodThrottleEngaged && this.prodThrottleEngaged());
    },
    // A bed's weeds are due: a version 2 bed in a growing season whose last
    // weeding is near care.weedGraceDays old, or that is already weedy.
    gardenNeedsWeeding(plot, d = day()) {
      if (!plot?.pid || plot.dead) return false;
      if (this.gardenCropProfile(plot).version !== 2) return d - (plot.lastTend || 0) >= 1 || (plot.weeds || 0) > 0;
      if ((plot.weeds || 0) > 0) return true;
      return this.gardenGrowRate(d, this.gardenCropProfile(plot)) > 0 && d - (plot.lastTend || 0) >= Math.max(1, rules().care.weedGraceDays - 2);
    },
    // A dry day (the season's water under practices.dryBelow) on a bed
    // nobody watered yesterday or today.
    gardenDryToday(d = day()) {
      const P = rules().practices || {};
      const w = this.seasonWaterFactor ? this.seasonWaterFactor(d) : 1;
      return Number.isFinite(w) && w < (P.dryBelow || 0);
    },
    // THE GARDEN IS AT HOME (w8 2026-12-16): the beds lie behind the
    // hall of the village the bearer lives in. Every bed read and gate
    // was pinned to tile (4,4), the first Haven, so an adopted
    // neighbour's fire (betrayal.js adoptJoinedVillage, at the far
    // record's own x/y) could never break ground or bring in a bed, and
    // its people's garden duty had nothing to tend. Home is
    // state.village px/py, (4,4) when unset: the playerAtHaven rule.
    gardenHome() {
      const ov = fireOf(this);
      if (ov) return { x: ov.x, y: ov.y };
      const v = (this.state && this.state.village) || {};
      return { x: v.px ?? 4, y: v.py ?? 4 };
    },
    // the home tile, read only (reporting must not initialize a garden)
    gardenHomeTile() {
      const h = this.gardenHome();
      return this.tileAt ? (this.tileAt(h.x, h.y) || null) : null;
    },
    gardenWorkGate() {
      if (this.over) return {ok:false, short:'run ended', reason:'This expedition has ended.'};
      if (this.inCombat()) return {ok:false, short:'in combat', reason:'Finish the fight before working the garden.'};
      const home = this.gardenHome();
      if (this.playerTile()?.type !== 'haven' || this.map.px !== home.x || this.map.py !== home.y)
        return {ok:false, short:'at Haven', reason:'The garden is on the Haven grounds.'};
      if (this.state.scholar.insideHaven) return {ok:false, short:'step outside', reason:'Step outside the hall to work the garden.'};
      return {ok:true};
    },
    gardenSlot(index) {
      return index < 6 ? {x:3 + index % 3,y:1 + Math.floor(index / 3)} : {x:3 + index - 6,y:0};
    },
    gardenMakeGate() {
      if (this.gardenPlots().length >= this.gardenCapacity()) return {ok:false,short:'Haven capacity',reason:this.gardenCapacityHint()};
      const {x,y} = this.gardenSlot(this.gardenPlots().length), t = this.playerTile();
      const home = this.gardenHome(), cells = t.groundsDetail || this.genDetail(home.x, home.y);
      if (this.cellProps(cells[y][x]).blocks || cells[y][x] === 'fire' || t.secrets?.[x+','+y]?.yours || t.traps?.some(p => p.mx === x && p.my === y))
        return {ok:false,short:'ground occupied',reason:`Bed ${this.gardenPlots().length + 1} is occupied. Move its structure or trap before breaking ground.`};
      if (this.state.scholar.kcal < 120) return {ok:false,short:'120 kcal',reason:'Breaking ground needs 120 kcal.'};
      return {ok:true};
    },
    // Weed the beds that need it and water the dry ones, as this person
    // knows how. A pest-wise hand keeps the pests down for the cycle; a
    // water-wise hand carries water through a dry spell. Returns the beds
    // worked; gardenLastWork holds the person-days it took.
    gardenMaintain(vid) {
      this.gardenLastWork = 0;
      if(fireOf(this)){if(!onFire(this,vid))return 0;}
      else if(vid!=null&&vid!==this.villagerId&&(!(this.state.village.roster||[]).includes(vid)||!this.getPerson(vid)||this.getPerson(vid).dead))return 0;
      const d = day(), P = rules().practices || {}, prac = this.gardenPractices(vid ?? this.villagerId), m2 = rules().plot?.m2 || 0;
      const live = this.gardenPlots().filter(p => p.pid && !p.dead);
      let changed = 0, work = 0;
      for (const plot of live) {
        if (this.gardenCropProfile(plot).version !== 2) {
          if (plot.lastTend !== d || plot.weeds > 0) changed++;
          plot.lastTend = d; plot.weeds = 0; continue;
        }
        let did = false;
        if (this.gardenNeedsWeeding(plot, d)) {
          work += Math.max(plot.weedOwed || 0, 0.02);
          plot.lastTend = d; plot.weeds = 0; plot.weedOwed = 0; did = true;
          if (prac.pests) plot.practices = { ...(plot.practices || {}), pests: true };
        }
        if (prac.water && this.gardenDryToday(d) && this.gardenGrowRate(d, this.gardenCropProfile(plot)) > 0 && (plot.lastWater || 0) < d) {
          plot.lastWater = d; work += (P.waterDaysM2 || 0) * m2; did = true;
          plot.practices = { ...(plot.practices || {}), water: true };
        }
        if (did) changed++;
      }
      this.gardenLastWork = work;
      return changed;
    },
    // A ripe, edible bed waiting to be picked. The full-pantry rule leaves
    // the wild standing because the wild keeps; a ripe crop does not.
    gardenRipeWaiting() {
      const d=day();
      return this.gardenPlots().some(p=>p.pid&&!p.dead&&this.plotRipe(p,d)&&['safe','cook'].includes((this.data.plants||[]).find(x=>x.id===p.pid)?.edibility)&&!this.gardenWaitsInGround(p,d));
    },
    // WHO SOWS (w8 2026-12-25, the lead's decision): a resident sows when
    // their hands make plants grow (garden magic), when they have learned
    // the rows by bringing in sowing.learnedHarvests harvests at Haven, or
    // when their trade works plants. Anyone else weeds and harvests. The
    // player is not gated here: sowPlot sows any plant they know or have a
    // guide for. Before, only the trade counted, and a resident whose gift
    // was making plants grow never sowed a bed (w12's census: 16 playloop
    // and 35 capable runs of 64 with garden magic held and nothing sown).
    gardenMaySow(vid) {
      const r = this.gardenSowReasons(vid);
      return !!(r && (r.trade || r.magic || r.learned));
    },
    // gardenSowReasons(vid): which of the three lets this resident sow, each
    // on its own: a trade that works plants, garden magic, or learned rows
    // (sowing.learnedHarvests harvests brought in at Haven). Read only, and
    // the one place the rule lives, so a census can say why each bed was
    // sown. -> {trade, magic, learned}, or null for the player or nobody.
    gardenSowReasons(vid) {
      if (vid == null || vid === this.villagerId) return null;
      const trade = this.gardenPlantTrade(vid);
      const magic = !!this.gardenMagicPlan(vid);
      const need = Number((rules().sowing || {}).learnedHarvests);
      const n = (booksOf(this, vid).gardenHarvests || {})[vid] || 0;
      const learned = Number.isFinite(need) && need > 0 && n >= need;
      return { trade, magic, learned };
    },
    gardenPlantTrade(vid) {
      const occ = String(this.getPerson(vid)?.formerOccupation || '').toLowerCase();
      return ['farmer', 'gardener', 'botanist', 'herbalist', 'forager'].some(w => occ.includes(w));
    },
    // SEED SAVING (w5 2026-12-27, agent decision, the lead's; not Steve's
    // words). Farming villages have carried the technique in their codex all
    // along (game.js strategyTechniques) and nothing read it. Someone who
    // worked with plants knows it from that work; the bearer can also learn
    // it from a farming village's codex (studyVillageCodex).
    knowsSeedSaving(vid = this.villagerId) {
      if (this.gardenPlantTrade(vid)) return true;
      if (vid !== this.villagerId) return !!((booksOf(this, vid).seedSavers || {})[vid]);
      return !!((this.state.codex || {}).techniques || {}).seed_saving;
    },
    // LEARNING IT (Steve 2026-12-28, question UI: "From the bearer or each
    // other, working beside someone who knows it."): a day of garden work is
    // noted (villager-learning.js noteWorkedTask); anyone else on the beds
    // the same day is beside them. A resident who does not know it, beside
    // one who does (the bearer included), learns it the way other lessons
    // come: the cause tally fills by lessonPull (side-by-side days, regard),
    // one lesson a learner a day (skillLessonDay). No roll.
    gardenSeedLesson(vid) {
      try {
        const v = this.state.village;
        if (!v || !vid) return null;
        if (this.noteWorkedTask) this.noteWorkedTask(vid, 'garden');
        const d = day(), T = v.workTag || {};
        for (const other of Object.keys(T)) {
          if (other === vid || !T[other] || T[other].day !== d || T[other].task !== 'garden') continue;
          const meKnow = this.knowsSeedSaving(vid), themKnow = this.knowsSeedSaving(other);
          if (meKnow === themKnow) continue;
          const teacher = meKnow ? vid : other, learner = meKnow ? other : vid;
          if (learner === this.villagerId) continue;
          if (((v.skillLessonDay || {})[learner]) === d) continue;
          const pull = this.lessonPull ? this.lessonPull(teacher, learner, 'seed_saving') : 0.15;
          if (!this.tallyCause('lesson', learner + ':seed_saving', pull)) continue;
          (v.seedSavers = v.seedSavers || {})[learner] = { day: d, from: teacher };
          (v.skillLessonDay = v.skillLessonDay || {})[learner] = d;
          try { this.tele && this.tele('seed_saving_learned', { vid: learner, from: teacher }); } catch (eT) { console.warn('[garden] seed tele', eT); }
          try {
            if (this.playerAtHaven && this.playerAtHaven()) {
              const who = this.displayName ? this.displayName(learner) : 'Someone';
              const from = teacher === this.villagerId ? 'you' : (this.displayName ? this.displayName(teacher) : 'someone');
              this.say(`🌱 ${who} watched ${from} hold back the best of the crop to dry. They keep seed now too.`);
            }
          } catch (eS) { console.warn('[garden] seed line', eS); }
          return learner;
        }
      } catch (e) { console.warn('[garden] seed lesson', e); }
      return null;
    },
    // Out of a harvest of `units`, how many they hold back to dry for seed:
    // what a bed takes to sow, less what Haven already holds of that crop,
    // always leaving 2 units or more to eat. It comes out of the food.
    gardenSeedWanted(vid, pid, units) {
      if (!pid || !this.knowsSeedSaving(vid)) return 0;
      const full = Math.max(1, Number((rules().sowing || {}).seedUnits) || 2);
      const held = (((fireOf(this) || this.state.village) || {}).seedStore || {})[pid] || 0;
      return Math.max(0, Math.min(full - held, Math.floor(units || 0) - 2));
    },
    gardenSaveSeed(vid, pid, n) {
      if (!(n > 0)) return 0;
      const v = fireOf(this) || this.state.village, store = v.seedStore || (v.seedStore = {});
      store[pid] = (store[pid] || 0) + n;
      return n;
    },
    // Seed in things the bearer holds that say so. The seed packet: one bed,
    // once, "after last frost", so not on a cold day nor with one coming
    // before the bed is ripe. A seed vault: each crop they know, once, until
    // it is eaten in a hunger winter (challenge-options.json emptySeeds).
    gardenHeldSeed() {
      const H = (rules().sowing || {}).held || {}, s = this.state.scholar || {}, out = [];
      const units = Math.max(1, Number((rules().sowing || {}).seedUnits) || 2);
      const ids = new Set();
      for (const it of (s.inventory || [])) if (it && (it.units ?? 1) > 0) ids.add(it.itemId || it.id);
      for (const w of Object.values(s.equipped || {})) { const def = w && this.itemDef ? this.itemDef(w) : null; if (def) ids.add(def.id); }
      const used = s.heldSeed || {};
      for (const id of Object.keys(H)) {
        const rule = H[id], u = used[id] || {};
        if (!ids.has(id) || u.eaten) continue;
        if (rule.crop) { if (!(u.sown || {})[rule.crop]) out.push({ pid: rule.crop, from: 'packet', item: id, units }); continue; }
        const plants = (this.data.plants || []).filter(p => this.seedYouKnow(p.id) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0 && !(u.sown || {})[p.id]);
        for (const p of plants) out.push({ pid: p.id, from: 'vault', item: id, units });
      }
      return out;
    },
    // After last frost: no cold day from now until the bed would be ripe.
    gardenPastFrost(pid, d = day()) {
      const p = this.gardenProfile(pid), ripe = this.gardenForecast(p, p.maturityDays, d);
      if (ripe.frost || !Number.isFinite(ripe.days)) return false;
      for (let i = 0; i <= ripe.days; i++) if (this.gardenColdDay(d + i)) return false;
      return true;
    },
    gardenSeedSpend(pid, n, from, item) {
      if (from === 'dry') {
        const store = ((fireOf(this) || this.state.village) || {}).seedStore || {}, took = Math.min(n, store[pid] || 0);
        store[pid] = (store[pid] || 0) - took;
        if (!(store[pid] > 0)) delete store[pid];
        return took;
      }
      const s = this.state.scholar, all = s.heldSeed || (s.heldSeed = {}), u = all[item] || (all[item] = {});
      (u.sown || (u.sown = {}))[pid] = day();
      return n;
    },
    // gardenGrowsWildHere(pid): the plant grows wild on Haven's ground: the
    // region's own forage table, its bushes, or a nut of its trees (the same
    // pools cellPlantSpecies draws the wild from).
    gardenGrowsWildHere(pid) {
      try {
        if (Object.prototype.hasOwnProperty.call(((this.biome && this.biome()) || {}).forageTable || {}, pid)) return true;
        if ((this.regionBushes ? this.regionBushes() : []).includes(pid)) return true;
        const trees = (this.regionFlora ? this.regionFlora().trees : null) || [];
        return trees.some(t => t && t.nut === pid);
      } catch (e) { console.warn('[garden] wild here', e); return false; }
    },
    // gardenInSeason(pid, d): the plant is out to gather today (plants.json
    // seasons against the region's own season id; a plant with no seasons
    // listed is always out).
    gardenInSeason(pid, d = day()) {
      const plant = (this.data.plants || []).find(p => p.id === pid);
      const list = (plant && plant.seasons) || [];
      if (!list.length) return true;
      let id = null;
      try { id = this.season ? this.season(d).id : null; } catch (e) { console.warn('[garden] season', e); }
      return id != null && list.includes(id);
    },
    // THE SEED IS REAL (w8 2026-12-25, the lead's decision): a resident's
    // seed comes from somewhere. Gathered: the plant grows wild here and is
    // in season, and gathering sowing.seedUnits units costs the time a day
    // of foraging takes to bring in that much of it. Carried: seedUnits of
    // it in their own store. Pantry: seedUnits of it the bearer brought home
    // with its name on it (forage brought in by residents is plain "Foraged
    // food" and holds no seed), never when Haven is down to its last night.
    // No seed, no sowing. -> {how, labourDays, units} or null
    gardenSeedFor(vid, pid) {
      const C = rules().sowing || {}, units = Math.max(1, Number(C.seedUnits) || 2);
      const plant = (this.data.plants || []).find(p => p.id === pid);
      if (!plant) return null;
      const forageDay = (((this.data.characterGen || {}).workFood || {}).kcalPerPart || 0) * 3;
      if (this.gardenGrowsWildHere(pid) && this.gardenInSeason(pid)) {
        const labourDays = forageDay > 0 ? units * Math.max(0, plant.caloriesPerUnit || 0) / forageDay : 0;
        return { how: 'gathered', labourDays, units };
      }
      const d = day();
      const fresh = i => i && i.plantId === pid && (i.units || 0) > 0 && !(i.spoilDay != null && i.spoilDay <= d);
      const have = rows => rows.filter(fresh).reduce((t, i) => t + (i.units || 0), 0);
      // Dry seed before anything that is food. Whoever sows may use it.
      const ovS = fireOf(this);
      if ((((ovS || this.state.village || {}).seedStore || {})[pid] || 0) >= units) return { how: 'dry', labourDays: 0, units };
      if (ovS) return null; // a foreign store is food without names: it holds no seed
      const own = ((this.state.village || {}).ownStores || {})[vid] || [];
      if (have(own) >= units) return { how: 'carried', labourDays: 0, units };
      const pantry = (this.state.village || {}).pantry || [];
      if (have(pantry) >= units) {
        let nights = 999;
        try { nights = this.pantryDaysEstimate ? this.pantryDaysEstimate() : 999; } catch (e) { console.warn('[garden] seed nights', e); }
        if (nights > 1) return { how: 'pantry', labourDays: 0, units };
      }
      return null;
    },
    // gardenTakeSeed(vid, pid, seed): take the carried or pantry seed it
    // names (gathered seed costs labour only). -> units taken
    gardenTakeSeed(vid, pid, seed) {
      if (!seed || seed.how === 'gathered') return 0;
      if (seed.how === 'dry') return this.gardenSeedSpend(pid, seed.units, 'dry');
      const v = this.state.village || {}, d = day();
      const rows = seed.how === 'carried' ? (((v.ownStores || {})[vid]) || []) : (v.pantry || []);
      let need = seed.units, took = 0;
      for (let i = rows.length - 1; i >= 0 && need > 0; i--) {
        const it = rows[i];
        if (!it || it.plantId !== pid || (it.units || 0) <= 0 || (it.spoilDay != null && it.spoilDay <= d)) continue;
        const u = Math.min(need, it.units);
        it.units -= u; need -= u; took += u;
        if (it.units <= 0) rows.splice(i, 1);
      }
      if (seed.how === 'pantry') v.pantryKcal = this.pantryKcal ? this.pantryKcal() : v.pantryKcal;
      return took;
    },
    // The crop this resident would sow in an empty bed: one they know, safe
    // to eat, that the seasons ahead let ripen, with real seed to hand
    // (gardenSeedFor), best food per bed-day. Only those gardenMaySow lets
    // sow; others weed and harvest.
    gardenSowChoice(vid) {
      if (!this.gardenMaySow(vid)) return null;
      if (!this.gardenSowSeasonGate(vid).ok) return null; // the cold: glass and magic or no sowing
      const known = this.villagerKnowsPlants ? (this.villagerKnowsPlants(vid) || []) : [];
      const magicHere = this.gardenMagicAtHaven();
      const forageDay = (((this.data.characterGen || {}).workFood || {}).kcalPerPart || 0) * 3;
      let best = null;
      for (const pid of known) {
        const plant = (this.data.plants || []).find(p => p.id === pid);
        if (!plant || !['shoots', 'berries', 'roots'].includes(plant.form)) continue;
        if (!['safe', 'cook'].includes(plant.edibility) || !(plant.caloriesPerUnit > 0)) continue;
        // seed first: it is a quick look, the seasons ahead are a long one
        const seed = this.gardenSeedFor(vid, pid);
        if (!seed) continue;
        const val = this.gardenSowValue(pid, plant.form, vid);
        if (val.ripeDay == null || val.perDay <= 0) continue;
        // Worth a day? Without garden magic at Haven a bed must bring more
        // food for its labour (gathering its seed included) than a day of
        // foraging, or they forage instead (Steve: "Growing things without
        // garden magic should be basically pointless."; a person does not
        // spend days on what does not pay).
        const labour = (val.laborDays || 0) + (seed.labourDays || 0);
        if (!magicHere && !(labour > 0 && val.kcalHarvest / labour >= forageDay)) continue;
        if (!best || val.perDay > best.val.perDay) best = { pid, plant, val, seed };
      }
      return best;
    },
    // Is there garden work for this person today? A ripe bed (not one that
    // keeps in the ground while the store is full), an empty bed they can
    // sow, a dead bed, weeds due, a dry spell they know to water through,
    // or their own green magic. No work, no day in the rows.
    gardenWorkDue(vid) {
      const plots = this.gardenPlots();
      if (!plots.length) return false;
      const d = day(), prac = this.gardenPractices(vid);
      let asked = false; // one answer does for every empty bed
      for (const p of plots) {
        if (p.dead) return true;
        if (!p.pid) { if (!asked) { asked = true; if (this.gardenSowChoice(vid)) return true; } continue; }
        if (this.plotRipe(p, d) && ['safe', 'cook'].includes((this.data.plants || []).find(x => x.id === p.pid)?.edibility) && !this.gardenWaitsInGround(p, d)) return true;
        if (this.gardenNeedsWeeding(p, d)) return true;
        if (prac.water && this.gardenCropProfile(p).version === 2 && this.gardenDryToday(d) && this.gardenGrowRate(d, this.gardenCropProfile(p)) > 0 && (p.lastWater || 0) < d - 1) return true;
      }
      if (this.gardenMagicPlan(vid) && this.gardenMagicGate(vid).ok) return true;
      return this.gardenGlazeDue(vid);
    },
    // The end of the day for every bed: it grows by the season (growth), a
    // tender crop dies in the cold, weeds come back past care.weedGraceDays
    // and cost the harvest, and dry days count against an unwatered bed.
    // Only months of neglect kill it. Older crops keep their old daily weeds.
    gardenTickBeds() {
      const d = day(), care = rules().care, L = rules().labour || {};
      const dry = this.gardenDryToday(d);
      const died = [];
      for (const p of this.gardenPlots()) {
        if (!p.pid || p.dead) continue;
        const c = this.gardenCropProfile(p);
        if (c.version !== 2) {
          if (d - (p.lastTend || 0) > 1) p.weeds = (p.weeds || 0) + 1;
        } else {
          if (this.gardenFrostKills(c, d) && !this.gardenUnderGlass(p)) { died.push({ p, why: 'frost' }); continue; }
          p.wildDays = (p.wildDays || 0) + 1;
          const rate = this.gardenGrowRate(d, c);
          if (rate > 0) {
            p.growDays = (p.growDays || 0) + 1;
            p.weedOwed = (p.weedOwed || 0) + (L.weed || 0) * (c.laborDaysM2 || 0) * (rules().plot?.m2 || 0) / Math.max(1, c.maturityDays) * rate;
            if (dry && (p.lastWater || 0) < d - 1) p.dryDays = (p.dryDays || 0) + 1;
            if (d - (p.lastTend || 0) > care.weedGraceDays) p.weeds = (p.weeds || 0) + 1;
          }
          if (!p.ripeOn && this.gardenGrowthNeed(p, d + 1) <= 0) p.ripeOn = d + 1;
        }
        if ((p.weeds || 0) >= care.untendedDeathDays) died.push({ p, why: 'weeds' });
        else if (!fireOf(this) && p.weeds === care.warnAtWeeds && this.playerAtHaven && this.playerAtHaven()) {
          const name = this.plantCalledName ? this.plantCalledName(p.pid) : p.pid;
          this.say(`The garden is going weedy. Your ${name || 'crop'} gives less each day it waits for a hand.`);
        }
      }
      for (const { p, why } of died) {
        const name = this.plantCalledName ? this.plantCalledName(p.pid) : p.pid;
        p.dead = true; p.pid = null;
        if (!fireOf(this)) this.say(why === 'frost' ? `The garden: the cold killed your ${name || 'crop'}. It is a warm-country crop and cannot stand a frost.`
          : `The garden: your untended ${name || 'crop'} drowned in weeds and died. (${care.untendedDeathDays} days without a hand on it.)`);
      }
      return died.length;
    },
    // THE PARTIAL MUSTER (shelter.js, 2026-12-17): the garden is yard work on
    // Haven's own tile; a mustered keeper or green hand still works the beds
    // in pairs unless the monster is within the yard's reach.
    gardenYardOpen() {
      return !!(this.state.village?.shelterMustered&&this.musterYardOpen&&this.musterYardOpen());
    },
    gardenKeeperReady(vid) {
      const v=this.state.village,person=this.getPerson(vid);
      if(vid===this.villagerId||!(v.roster||[]).includes(vid)||!person||person.dead)return false;
      if(this.waterFavorCompanions?.().includes(vid))return false;
      if(this.companyFavorHolding?.(vid)||this.mootHolds?.(vid)||this.castHolds?.(vid))return false;
      const node=this.npcNode(vid);
      const home=this.gardenHome();
      return node?.nx===home.x&&node?.ny===home.y&&(v.health?.[vid]??100)>=40&&(!this.isSheltered?.(vid)||this.gardenYardOpen());
    },
    // gardenKeeperWhy: why a keeper is not working the beds today, in
    // words, '' when they are free to (V, blind study 1, 2026-12-23: the
    // card said "(unavailable)" with no reason). Same checks, same order
    // as gardenKeeperReady; no beds at all comes first.
    gardenKeeperWhy(vid) {
      const v=this.state.village,person=this.getPerson(vid);
      // A death the bearer has not heard of reads as out, not free (w9 death news).
      if(person&&person.dead&&this.bearerKnowsDeath&&!this.bearerKnowsDeath(vid))return 'away from Haven today';
      if(!person||person.dead||!(v.roster||[]).includes(vid))return 'no longer at Haven';
      if(!this.gardenPlots().length)return 'no bed dug yet: other food work until one is';
      if(this.waterFavorCompanions?.().includes(vid))return 'at the creek with you';
      if(this.companyFavorHolding?.(vid))return 'keeping someone company';
      if(this.castHolds?.(vid))return 'at the beds, the garden magic has taken this part of their day';
      const node=this.npcNode(vid),home=this.gardenHome();
      if(!(node?.nx===home.x&&node?.ny===home.y))return 'away from Haven today';
      if((v.health?.[vid]??100)<40)return 'too hurt to work';
      if(this.isSheltered?.(vid)&&!this.gardenYardOpen())return 'sheltering from the monster';
      return '';
    },
    setGardenKeeper(vid) {
      if(this.over||this.inCombat()||this.playerTile()?.type!=='haven')return false;
      if(vid!=null&&!this.gardenKeeperReady(vid)){this.say('Choose a living resident who can work at Haven.');return false;}
      this.state.village.gardenKeeper=vid;
      this.state.village.gardenKeeperDeclined=!vid;
      // A keeper the player named is theirs: nobody asks them for the beds.
      this.state.village.gardenKeeperNamed=!!vid;
      this.say(vid?`${this.displayName(vid)} will work the garden once each day while at Haven. Other orders take priority.${this.gardenPlots().length?'':' No bed is dug yet: until one is, they do other food work.'}`:'The garden has no standing caretaker.');
      this.tickAction(16);this.save();return true;
    },
    // gardenKeeperStayToday(): the player asks the keeper, who means to go
    // for food (objPostRead free), to keep the beds today. Who they are and
    // how far they trust the player decide: trust at the friendly line (50)
    // or a warm or gentle temper says yes. A pure answer: no roll.
    gardenKeeperStayToday() {
      const v=this.state.village,vid=v.gardenKeeper;
      if(!vid){this.say('The garden has no caretaker to ask.');return {ok:false,reason:'no keeper'};}
      if(this.over||this.inCombat()||this.playerTile()?.type!=='haven')return {ok:false,reason:'not at Haven'};
      const trust=(v.trust||{})[vid]??10;
      let temper='steady';try{temper=(this.npcTemper&&this.npcTemper(vid))||'steady';}catch(e){console.warn('[garden] keeper temper',e);}
      const yes=trust>=50||temper==='warm'||temper==='gentle';
      v.keeperStayAsked={vid,day:day(),yes};
      const nm=this.displayName(vid).split(' ')[0];
      this.say(yes?`🌱 ${nm}: "Alright. The beds today."`:`🌱 ${nm}: "The beds don't eat. I'll be back by dark."`);
      this.tickAction(2);this.save();return {ok:yes};
    },
    gardenKeeperTurn() {
      const v=this.state.village;
      if(this.over||this.inCombat())return;
      // A keeper who died or left the Haven keeps no beds: the garden goes
      // back to whoever takes it up (gardenVolunteer), not to a name.
      const kept=v.gardenKeeper;
      // Haven gives the beds to someone else only once it has heard (w9 death news).
      if(kept&&(!(v.roster||[]).includes(kept)||!this.getPerson(kept)||this.getPerson(kept).dead)&&!(this.havenKnowsDeath&&!this.havenKnowsDeath(kept))){v.gardenKeeper=null;v.gardenKeeperDeclined=false;v.gardenKeeperNamed=false;}
      if(!v.gardenKeeper&&!v.gardenKeeperDeclined&&this.gardenPlots().length)this.gardenVolunteer();
      try{this.gardenKeeperOffer();}catch(eO){console.warn('[garden] keeper offer',eO);}
      let vid=v.gardenKeeper;
      if(!vid||v.gardenKeeperDay===day()||!this.gardenPlots().length)return;
      const busy=id=>Object.entries(v.taskLeads||{}).some(([task,lead])=>lead===id&&task!=='garden')||(!!v.assignments?.[id]&&v.assignments[id].task!=='garden');
      if(!this.gardenKeeperReady(vid)||busy(vid)){
        // The keeper is away, hurt, sheltering or leading other work today.
        // Beds that need a hand get one from whoever would take the garden
        // up (the same order and sharing rule), for the day only.
        // COVER first (villager-objectives.js objPostCoverFor, agent decision
        // 2026-12-25): someone who told the keeper yes today works the beds.
        let cov=null;
        try{cov=Object.keys(v.postCover||{}).find(id=>{const c=this.objPostCovering?.(id);return c&&c.post==='keeper'&&c.for===kept&&this.gardenKeeperReady(id);})||null;}catch(e){console.warn('[garden] cover',e);}
        vid=cov||this.gardenStandIn();
        if(!vid)return;
      }
      // Only a day with garden work in it is a garden day: the rest of the
      // time the keeper's hands go to the other food work (gardenWorkDue).
      if(!this.gardenWorkDue(vid))return;
      v.gardenKeeperDay=day();
      // One real assignment, not a second free harvest. Explicit garden
      // orders are consumed here so the normal resolver cannot double work.
      if(v.assignments?.[vid]?.task==='garden')delete v.assignments[vid];
      this.resolveOneAssignment(vid,{task:'garden'});
      // beside someone on the beds today, seed saving passes (gardenSeedLesson)
      this.gardenSeedLesson(vid);
      // Who has worked these beds knows them (objPostBedLoss reads it).
      for(const p of this.gardenPlots()){p.knownBy=p.knownBy||{};p.knownBy[vid]=day();}
    },
    // Residents at Haven free to take the garden as their own work, in the
    // order their path makes likely: green magic, then green hands, then
    // plant knowledge. Selfish styles do it only for their own green magic
    // (their power, not a chore for Haven).
    gardenHands() {
      const v=this.state.village,skip=rules().volunteer.skipSharing;
      const occ=id=>String(this.getPerson(id)?.formerOccupation||'').toLowerCase();
      const green=id=>['farmer','gardener','botanist','herbalist','forager'].some(w=>occ(id).includes(w));
      const magic=id=>!!this.gardenMagicPlan(id);
      const knows=id=>((this.villagerKnowsPlants&&this.villagerKnowsPlants(id))||[]).length;
      return (v.roster||[]).filter(id=>this.gardenKeeperReady(id)&&!Object.values(v.taskLeads||{}).includes(id)&&(!v.assignments?.[id]||v.assignments[id].task==='garden'))
        .filter(id=>magic(id)||!skip.includes(this.getPerson(id)?.personality?.sharing))
        .sort((a,b)=>(magic(b)-magic(a))||(green(b)-green(a))||(knows(b)-knows(a))||String(a).localeCompare(String(b)));
    },
    // The keeper cannot work the beds today: if a bed needs a hand (it would
    // weed tonight, is weedy, or a crop is ripe), the first free hand works
    // it for the day. The keeper stays the keeper.
    gardenStandIn() {
      const v=this.state.village;
      if(!rules().volunteer.standIn)return null;
      const d=day();
      const need=this.gardenPlots().some(p=>p.pid&&!p.dead&&(this.gardenNeedsWeeding(p,d)||this.plotRipe(p,d)));
      if(!need)return null;
      return this.gardenHands().find(id=>id!==v.gardenKeeper)||null;
    },
    // Beds with nobody keeping them: someone at Haven takes them up as their
    // own work (gardenHands decides who).
    gardenVolunteer() {
      const v=this.state.village;
      const vid=this.gardenHands()[0];
      if(!vid)return null;
      v.gardenKeeper=vid;
      v.gardenKeeperNamed=false;
      this.say(`🌱 ${this.displayName(vid)} takes up the garden behind the hall: "Someone has to keep it. I will." They will work the beds once a day while at Haven.`);
      return vid;
    },
    // TAKING OVER THE BEDS (w8 2026-12-25, the lead's decision): a keeper
    // who took the beds up themselves and cannot sow them (gardenMaySow)
    // may be asked for them by a resident at Haven whose hands make plants
    // grow. The keeper answers by who they are (volunteer.keepsBeds: their
    // temperament or the way they share), aloud; nothing is swapped in
    // silence. A keeper the player named is never asked. Each keeper is
    // asked once by each person, so it never goes back and forth: a holder
    // who takes the beds can sow them and is never asked in turn.
    // -> {holder, keeper, gave} or null
    gardenKeeperOffer() {
      const v=this.state.village,keeper=v.gardenKeeper,d=day();
      if(!keeper||v.gardenKeeperNamed||v.gardenOfferDay===d||!this.gardenPlots().length)return null;
      if(this.gardenMaySow(keeper)||!this.gardenKeeperReady(keeper))return null;
      v.gardenOffers=v.gardenOffers||{};
      const holder=this.gardenHands().find(id=>id!==keeper&&this.gardenMagicPlan(id)&&!v.gardenOffers[keeper+'>'+id]);
      if(!holder)return null;
      v.gardenOfferDay=d;
      const kp=(this.getPerson(keeper)||{}).personality||{},K=rules().volunteer?.keepsBeds||{};
      const keeps=(K.temperaments||[]).includes(kp.temperament)||(K.sharing||[]).includes(kp.sharing);
      v.gardenOffers[keeper+'>'+holder]={day:d,gave:!keeps};
      const H=this.displayName(holder),Kn=this.displayName(keeper);
      // Mid-sentence a description takes a small letter ("asks a woman, maybe
      // 50s"); at the start of a sentence it keeps its capital.
      const Km=/^(A|An|The) /.test(Kn)?Kn.charAt(0).toLowerCase()+Kn.slice(1):Kn;
      // Said aloud, and kept for the dawn screen (nightNote): the play loop
      // does not read the log, so a line only said there changes hands in
      // silence on the phone.
      const tell=line=>{this.say(line);try{if(this.nightNote)this.nightNote('garden',line.replace(/^🌱 /,''));}catch(eN){console.warn('[garden] keeper word',eN);}};
      if(keeps){
        tell(`🌱 ${H} asks ${Km} for the garden: "Let me take the beds. I can make them pay." ${Kn} keeps them: "I dug them. They stay mine."`);
        return {holder,keeper,gave:false};
      }
      v.gardenKeeper=holder;v.gardenKeeperNamed=false;
      tell(`🌱 ${H} asks ${Km} for the garden: "Let me take the beds. I can make them pay." ${Kn} hands them over: "Then they're yours. I'll help where I can."`);
      return {holder,keeper,gave:true};
    },
    // Residents at Haven who can cast on the beds today, strongest first.
    gardenMagicCasters() {
      const v=this.state.village;
      const home=this.gardenHome(),at=id=>{const n=this.npcNode(id);return n?.nx===home.x&&n?.ny===home.y;};
      return (v.roster||[]).filter(id=>id!==this.villagerId&&this.getPerson(id)&&!this.getPerson(id).dead&&at(id)&&!this.mootHolds?.(id)&&!this.castHolds?.(id)
          &&(v.health?.[id]??100)>=40&&(!this.isSheltered?.(id)||this.gardenYardOpen())&&!this.waterFavorCompanions?.().includes(id)&&this.gardenMagicPlan(id))
        .map(id=>({vid:id,plan:this.gardenMagicPlan(id)}))
        .sort((a,b)=>(b.plan.growth-a.plan.growth)||(b.plan.yield-a.plan.yield)||String(a.vid).localeCompare(String(b.vid)));
    },
    // Each part of the day: the strongest green hand who can afford it casts
    // on whatever beds can still take magic today (gardenMagicGate decides).
    gardenMagicTurn() {
      if(this.over||this.inCombat()||!this.gardenPlots().length)return 0;
      let n=0;
      for(const {vid} of this.gardenMagicCasters())if(this.gardenMagicGate(vid).ok&&this.cultivateGarden(vid))n++;
      return n;
    },
    reclaimGarden(vid) {
      const npc = vid != null && vid !== this.villagerId;
      if (!npc) { const gate=this.gardenWorkGate(); if(!gate.ok){this.say(gate.reason);return false;} }
      const plot = this.gardenPlots().find(p => p.dead);
      if (!plot) { if(!npc)this.say('No dead bed needs clearing.'); return false; }
      if (!npc && this.state.scholar.kcal < 40) { this.say('Clearing a dead bed needs 40 kcal.'); return false; }
      if (npc && (fireOf(this) ? !onFire(this, vid) : (!(this.state.village.roster || []).includes(vid) || !this.getPerson(vid) || this.getPerson(vid).dead))) return false;
      Object.assign(plot,{pid:null,dead:false,weeds:0,plantedDay:0,lastHarvest:0,lastTend:day(),cultivation:null,magicGrowth:0,magicYield:1});
      if (npc) {
        this.burnFood(vid,40);
        if (!fireOf(this)) this.say(`${this.displayName(vid)} clears a dead bed. The soil is ready for new seed.`);
      } else {
        this.state.scholar.kcal -= 40;
        this.say('You clear a dead bed. Sow fresh seed to start a new crop. (40 kcal.)');
        this.tickAction(32); this.save();
      }
      return true;
    },
    gardenMagicPlan(vid = this.villagerId) {
      // A villager's abilities are held as plain ids, as deep as their
      // practice has made them (npcAbilityLevel); the player's are records.
      const abilities = (vid === this.villagerId ? this.state.scholar.abilities || [] : booksOf(this, vid).npcAbilities?.[vid] || []).map(a => typeof a === 'string' ? { id: a, level: this.npcAbilityLevel?.(vid,a) || 1 } : a).filter(Boolean);
      const level = id => Math.max(0,...abilities.filter(a=>a.id===id||a.evolvedFrom===id).map(a=>Math.min(3,a.level||1)));
      const thumb=level('green_thumb'),whisper=level('green_whisper'),corn=level('cornucopia'),magic=rules().magic;
      if (!thumb && !whisper) return null;
      const source=thumb >= whisper ? 'green_thumb' : 'green_whisper';
      const cost=this.abilityActionDef(source,'cultivate')?.action?.cost?.kcal;
      if(!Number.isFinite(cost)||cost<=0)return null;
      return {source,costKcal:cost,growth:magic.growthByLevel[Math.max(thumb,whisper)] + (thumb && whisper ? magic.whisperSynergyByLevel[whisper] : 0),
        yield:magic.thumbYieldByLevel[thumb] * magic.cornucopiaYieldByLevel[corn], bareYield:magic.thumbYieldByLevel[thumb]};
    },
    gardenMagicGate(vid = this.villagerId) {
      if (vid === this.villagerId) { const gate=this.gardenWorkGate(); if(!gate.ok)return{ok:false,why:gate.reason}; }
      else if (fireOf(this) ? !onFire(this, vid) : (!(this.state.village.roster || []).includes(vid) || !this.getPerson(vid) || this.getPerson(vid).dead))
        return {ok:false,why:'Only a living resident can tend these beds.'};
      const plan=this.gardenMagicPlan(vid);
      if (!plan) return {ok:false,why:'Cultivation magic needs your own Green Thumb or Green Whisper.'};
      if (!this.gardenPlots().some(p=>this.gardenMagicTakes(p)))
        return {ok:false,why:this.gardenColdDay()&&this.gardenPlots().some(p=>p.pid&&!p.dead&&p.magicDay!==day()&&!this.plotRipe(p,day()))
          ?'Nothing grows in this cold outside a greenhouse. Glaze a light over a bed first.'
          :'No growing bed can take more magic today. Harvest ripe crops or return tomorrow.'};
      if (vid === this.villagerId) {
        const gate=this.foodPowerGate(); if(!gate.ok)return gate;
        if(this.state.scholar.kcal<plan.costKcal)return{ok:false,why:`Cultivation needs ${plan.costKcal} kcal.`};
      } else if (fireOf(this)) {
        // A foreign person keeps no hunger meter: too hungry is the day they
        // went hungry and their paid gifts lie (settleGifts), or a store that
        // cannot pay the cast (fireOf's pantry).
        if(this.magicResting(vid)||(fireOf(this).pantryKcal||0)<plan.costKcal)return{ok:false,why:'Too hungry to burn food on garden magic.'};
      } else {
        const needs=this.npcNeeds(vid);
        if(!needs || (needs.hunger||0)+plan.costKcal/25>=rules().magic.npcHungerLimit)return{ok:false,why:'Too hungry to burn food on garden magic.'};
      }
      return {ok:true};
    },
    cultivateGarden(vid = this.villagerId) {
      if(vid===this.villagerId&&!paidPlayerDispatch){
        const plan=this.gardenMagicPlan();
        if(!plan){this.say('Cultivation magic needs Green Thumb or Green Whisper.');return false;}
        return this.useAbility(plan.source,'cultivate');
      }
      const gate=vid===this.villagerId?this.gardenWorkGate():this.gardenMagicGate(vid);
      if(!gate.ok){if(vid===this.villagerId)this.say(gate.reason||gate.why);return false;}
      const plan=this.gardenMagicPlan(vid),npc=vid!==this.villagerId;
      // Player cost is paid by useAbility before dispatch. NPCs use their own
      // belly, at the same kcal-to-hunger conversion as other NPC spell casts.
      // A foreign person's cast is food burned, eaten at their fire's next meal (foodPower.js burnFood).
      const far=npc&&!!fireOf(this);
      if(far)this.burnFood(vid,plan.costKcal);
      else if(npc)this.npcNeeds(vid).hunger=Math.min(100,(this.npcNeeds(vid).hunger||0)+plan.costKcal/25);
      // ...and their time, the bearer's cast time (gardenCastTime).
      if(npc&&!far)this.gardenCastTime(vid);
      let n=0;
      for(const plot of this.gardenPlots()){
        if(!this.gardenMagicTakes(plot))continue;
        const had=plot.magicYield||1,bare=Math.max(had,plan.bareYield);
        plot.magicGrowth=(plot.magicGrowth||0)+plan.growth;plot.magicYield=Math.max(had,plan.yield);
        // Whose Cornucopia made this bed heavier, and what it would give without.
        if(plot.magicYield>bare)plot.magicCorn={who:vid,bare,yield:plot.magicYield};else if(plot.magicYield!==had)delete plot.magicCorn;
        plot.magicDay=day();plot.magicOwner=vid;plot.lastTend=day();plot.weeds=0;n++;
      }
      // A bed coaxed on is a day's gardening on the field track, whoever did it.
      this.creditDeed?.(vid,'gardening');
      if(npc){
        // Practice: the gift deepens with the cast, as the bearer's does in useAbility.
        this.practiceGift?.(vid,plan.source,2,'food');
        if(far)this.tele('garden_cast',{who:vid,ability:plan.source,beds:n,kcal:plan.costKcal});
        if(!far&&this.map.px===this.gardenHome().x&&this.map.py===this.gardenHome().y&&!this.state.scholar.insideHaven){
          this.noteVillagerAbilityUse(vid,plan.source);
          // The player stood by: they know this person works garden magic (gardenMagicKnown).
          (this.state.village.gardenMagicSeen=this.state.village.gardenMagicSeen||{})[vid]=day();
        }
      }
      if(!far)this.say(`${npc?this.displayName(vid):'You'} coax ${n} growing bed${n===1?'':'s'} forward by ${plan.growth} days. The next harvest carries the growth magic.`);
      if(!npc){this.tickAction(castTicks());this.save();}
      return true;
    },
    // fireGardenDay(ov, hands): ANOTHER FIRE'S GARDEN, BY HAVEN'S RULES
    // (2026-12-30, step 4). Inside it every garden rule reads that fire
    // (fireOf): its beds, people, store and books. -> {keeper, due} for the
    // morning: who keeps the beds (gardenHands' order: garden magic, then a
    // plant trade, then the plants they know; a keeper who died keeps none),
    // and whether today has garden work for them (gardenWorkDue, or a bed to
    // break for a crop they would sow). Their day is then the garden's.
    // hands: the fire's fit grown people free for work today.
    fireGardenKeeper(ov, hands) {
      return this._withFireGarden(ov, () => {
        const ids = (hands || []).map(p => p.id);
        if (ov.gardenKeeper && !ids.includes(ov.gardenKeeper) && !living(ov).some(p => p.id === ov.gardenKeeper)) ov.gardenKeeper = null;
        const plots = this.gardenPlots();
        const magic = id => !!this.gardenMagicPlan(id), trade = id => !!this.gardenPlantTrade(id);
        const knows = id => ((this.villagerKnowsPlants && this.villagerKnowsPlants(id)) || []).length;
        if (!ov.gardenKeeper) {
          const pick = ids.slice().sort((a, b) => (magic(b) - magic(a)) || (trade(b) - trade(a)) || (knows(b) - knows(a)) || String(a).localeCompare(String(b)))[0];
          // the beds are taken up once there are beds, or someone who could sow one
          if (pick && (plots.length || this.gardenSowChoice(pick))) ov.gardenKeeper = pick;
        }
        const k = ov.gardenKeeper;
        if (!k || !ids.includes(k)) return { keeper: null, due: false }; // away, hurt or on other work today
        const due = this.gardenWorkDue(k) || this.fireGardenBreakDue(k);
        return { keeper: k, due };
      });
    },
    // A bed to break (game.js makePlot, the bearer's at Haven, 120 kcal and
    // 64 ticks): under the beds this fire's size allows (gardenCapacity),
    // none empty, and a crop the keeper would sow in it (gardenSowChoice).
    fireGardenBreakDue(vid) {
      const plots = this.gardenPlots();
      return plots.length < this.gardenCapacity() && !plots.some(p => !p.pid && !p.dead) && !!this.gardenSowChoice(vid);
    },
    // fireGardenWork(ov, keeper, home): the day in the rows. First every green
    // hand at the fire casts, strongest first (gardenMagicTurn's order and
    // gate), then the keeper's garden day (game.js gardenWorkDay), a bed
    // broken first when one is due. The harvest goes to their store.
    // home: who is at the fire today. -> {kcal, casts, broke, sown, n}
    fireGardenWork(ov, keeper, home) {
      return this._withFireGarden(ov, () => {
        const out = { kcal: 0, casts: 0, broke: 0, sown: 0, n: 0 };
        const casters = (home || []).filter(p => (p.health ?? 100) >= 40 && this.gardenMagicPlan(p.id))
          .map(p => ({ vid: p.id, plan: this.gardenMagicPlan(p.id) }))
          .sort((a, b) => (b.plan.growth - a.plan.growth) || (b.plan.yield - a.plan.yield) || String(a.vid).localeCompare(String(b.vid)));
        for (const { vid } of casters) if (this.gardenMagicGate(vid).ok && this.cultivateGarden(vid)) out.casts++;
        if (!keeper) return out;
        let budget = 1;
        if (this.fireGardenBreakDue(keeper)) {
          // the bearer's 120 kcal, burned by the keeper; 64 ticks of the day's three working parts
          const part = (this.TIME && this.TIME.TICKS_PER_PART) || 128;
          this.gardenPlots().push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
          this.burnFood(keeper, 120);
          budget -= 64 / (3 * part);
          out.broke++;
        }
        const gw = this.gardenWorkDay(keeper, 1, k => { out.kcal += k; }, budget);
        out.sown = gw.sown; out.n = gw.n;
        if (gw.n || gw.sown || gw.tended || gw.cleared || out.broke) { try { this.creditDeed && this.creditDeed(keeper, 'gardening'); } catch (e) { console.warn('[garden] fire deed', e); } }
        for (const p of this.gardenPlots()) { p.knownBy = p.knownBy || {}; p.knownBy[keeper] = day(); }
        return out;
      });
    },
    // fireGardenTick(ov): the end of the day for that fire's beds (gardenTickBeds).
    fireGardenTick(ov) { return (ov && (ov.plots || []).length) ? this._withFireGarden(ov, () => this.gardenTickBeds()) : 0; },
    _withFireGarden(ov, fn) {
      const was = this._fireGarden;
      this._fireGarden = ov;
      try { return fn(); } finally { this._fireGarden = was; }
    },
    // ONE CAST, ONE TIME (w8 2026-12-27, the lead: villagers and players are
    // treated the same). The bearer's cast moves their clock castTicks; a
    // resident's took none of their day. It now takes the same: owed, and
    // once a whole part (TICKS_PER_PART) is owed they give up the part they
    // are in, as a moot holds people (castHolds: no ask, lead work, beds or
    // brain objective that part). No dice: eight casts are one part.
    gardenCastTime(vid) {
      const v=this.state.village,part=(this.TIME&&this.TIME.TICKS_PER_PART)||128;
      const owed=v.castOwed||(v.castOwed={});
      owed[vid]=(owed[vid]||0)+castTicks();
      if(owed[vid]>=part){owed[vid]-=part;(v.castHeld||(v.castHeld={}))[vid]=castPartNow(this);}
      return owed[vid];
    },
    castHolds(vid) {
      const h=this.state.village?.castHeld;
      if(!h||h[vid]==null)return false;
      if(h[vid]===castPartNow(this))return true;
      delete h[vid];return false;
    }
  };
  Object.assign(G,methods);
  for(const source of ['green_thumb','green_whisper']){
    globalThis.AbilityActionPrechecks[source+'.cultivate']=game=>game.gardenMagicGate();
    globalThis.AbilityActionImpls[source+'.cultivate']=game=>{
      paidPlayerDispatch=true;
      try{return game.cultivateGarden();}finally{paidPlayerDispatch=false;}
    };
  }
  const useAbility=G.useAbility;
  G.useAbility=function(ability,action,target){
    const result=useAbility.call(this,ability,action,target);
    if(action==='cultivate'&&['green_thumb','green_whisper'].includes(ability)&&result!==false)this.save();
    return result;
  };
})();
