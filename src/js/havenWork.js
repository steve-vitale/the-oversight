// @ontology
// system: havenWork
// description: HAVEN'S WORK, DONE BY ITS PEOPLE (Steve 2026-12-17: "upkeep houldnt be numbers ut a refletion of villagers simply doiung real work. everything has a ost. dont just fake it,, flesh out ontent depth ut dont introduue eaningless work just for the sake of it. go for realism without eing annoying."; STEVE-ANSWERS: villagers take roles by their own path, some gather water more). Water: a creek run brings what one person can carry in what Haven has (two buckets, a shoulder yoke, a barrel cart: src/data/haven-work.json), whoever sent them, and it comes in as creek water for the hearth to boil; nobody walks to the creek with the cistern full; villagers whose own road keeps Haven lean to the water. The cistern is dug deeper, the yoke and the cart are made, by people's days and wood, when Haven is big enough to need them. Upkeep (the size-scaled pressure Steve approved 2026-11-15) is no longer a silent draw on the stores: it is firewood cut and burned, tools and nets mended, done by villagers whose day it takes. They make no food of their own that day and still eat. A cold night with an empty woodpile hurts; wear nobody mends slows everyone's work. The evening says who did what, and the header shows days of water and wood.
// provides:
//   - waterKit(village?) -> 'buckets' | 'yoke' | 'cart', what Haven (or a foreign fire) carries water in
//   - waterCarryL(vid, eff?, village?) -> litres one person brings back from one creek run
//   - cisternRoomL(village?) -> litres the cistern (Haven's, or a foreign fire's) can still take
//   - hearthBurnFor(living, day, tend?) -> {hearths, heat, cook, logs}: the hearth rule for a fire of that many people (Haven's, or a foreign fire's)
//   - woodJobsFor(burn, boilNeed, wood, keep) -> {want, jobs}: logs short of keep days' fire, in worker-days of cutting
//   - upkeepWearDay(hw, living, day) -> the day's wear added to a fire's tools (Haven's, or a foreign fire's)
//   - upkeepJobsFor({woodJobs, wear, living, extra, woodFirst, hungry, kit, cap}) -> {jobs, mendJobs, kitNext, kc}: the day's upkeep jobs, most urgent first (Haven's, or a foreign fire's)
//   - upkeepBookJob(job, id, books, hw, ctx) -> {cut, mended, plain, mult, built}: one worker-day of a job on a fire's books
//   - hearthColdNight(ids, day) -> true on a freezing night: each of ids is hurt by the cold (fire.coldHurt, 1 HP floor)
//   - waterRunWeight(waterDays, lean) -> how hard a person leans to a water run at this many days of water (0: not today); objPick's WATER weight, shared with a foreign fire's day
//   - waterLean(vid) -> true when this villager's own road keeps Haven's water
//   - havenUpkeepDay() -> the day's upkeep, worked by people {workers, cut, burned, mended, built, cold, slow}
//   - havenWorkProductionFactor(vid) -> 0 for a villager whose day went to Haven's upkeep, else the tools factor
//   - toolsFactor() -> 1 down to 1 - mend.slowMax as wear goes unmended
//   - havenStoresDays() -> {water, wood} days at today's use
//   - havenWaterRead() -> {litres, capL, days, rationed, digWhy, text}: the stores panel's water line
//   - havenSiegeSeen() -> the wave-4+ beast Haven sees on the ground it watches while not mustered, or null
//   - havenWoodlotOpen() -> true unless a muster holds and the monster is within the yard's reach (the woodlot is Haven's yard)
//   - havenFuelLogs() -> logs' worth Haven can burn: the woodpile, the stash's logs, its branches three to a log
//   - havenBurnLogs(n) -> {logs, pile, stash, branches}: burns the pile first, then the stash's logs, then its branches
//   - havenBranchesPerLog(), havenStashMats()
//   - havenHearthBurn(day) -> {hearths, heat, cook, logs}: the hearth's night heat and day's cooking in logs, at the field fire's rate (Form A 2026-12-21)
//   - havenHearthLit() / havenHearthCold() -> the hearth burns while Haven has fuel; cold from a night the fuel ran short until wood reaches Haven
//   - havenHearthRelight() -> lights a cold hearth that has wood again, said once
//   - havenHearthCause(o) -> {cause, text}: muster, no-hands, hands-busy or short
//   - havenHearthSay(line) -> said at Haven, else kept for the bearer's return
//   - havenCutTool(vid) -> {tier, mult}: the best woodcut edge the cutter or the hall's stash has
//   - havenCutLogs(vid, parts, eff) -> logs a person cuts in some parts of axe work, no roll
//   - havenYardHold(vid, task) -> null | {block, why, short}: under a muster with the monster within the yard's reach, a yard ask is held (block) and a wood ask waits on a crew with the nerve to walk out
//   - havenYardHeld(vid, task) -> why a yard ask is refused now, or ''
//   - havenWaterUnknown(vid) -> null | {block: false, short, why}: an asked hauler who knows no water within a duty's reach; the ask row says each run will be a search
//   - assignWaterRun(vid) -> {found, how: 'known'|'search'|'dry'|'none'|'nowhere'|'out'|'away', x, y, terrain}: water past a day's walk is a long trip, out then home with the carry: an asked water run walks to the water they know, or searches; water comes home only from water ground they stood on
// rules:
//   - asked_water_known: an asked water run goes to the nearest water the hauler knows within a duty's reach; knowing none it is a search of one place by the spatial sense, and only true water ground brings water; no roll decides it (code: assignWaterRun; game.js resolveOneAssignment water)
//   - one_carry: a villager's own water run and an assigned run carry by the same rule and both arrive as creek water in the cistern's dirty side (code: waterCarryL; villager-objectives.js objReturnEffect; game.js resolveOneAssignment water)
//   - full_stops: no WATER errand is picked while the cistern has no room for a load (code: villager-objectives.js WATER candidate, cisternRoomL)
//   - work_not_numbers: upkeep never draws kcal from the pantry; its cost is the workers' day, the wood and the stone (code: havenUpkeepDay; villagePressure.js pressureDaily)
//   - zero_early: no wear while the curve's upkeepPer is 0, and none for a Haven at or under upkeepBase (code: upkeepScale); the hearth burns from day 1 (havenHearthBurn)
//   - hearth_is_the_burn: there is no separate upkeep burn; the hearth burns the night's heat and the day's cooking at the field fire's rate (FIRE_BURN_TICKS a log), one hearth for every fire.seatsPerHearth people, and the boiling burns its own (Form A, Steve 2026-12-21: "Warm work needs it but don't let this get tedious. We don't want this game to feel like a grind.") (code: havenHearthBurn, havenUpkeepDay; game.js hearthBoil)
//   - cold_hearth_stops_fire_work: while the hearth is cold nothing cooks or smokes at Haven (the counter's fire work, the cook duty, the counter hands, a specialist), supper is eaten as it is, what needs no fire first, and raw food is raw; nothing boils and the hall sleeps cold, the bearer too; talk and gatherings never read it (code: havenHearthLit; game.js nearFire, sleepQuality, resolveOneAssignment cook, hearthBoil, supperFire, pantryDraw; food.js askSpecialist; journeys.js handsPlan)
//   - hearth_said_once: the hearth's going cold is said once with its cause and its relighting once; a warning comes fire.warnDays ahead when nobody can cut, never a nightly line (code: havenUpkeepDay, havenHearthRelight, havenHearthCause)
//   - villagers_keep_the_fire: under a day's fuel the wood is cut first in any season, and a lone fit hand at home still cuts it (code: havenUpkeepDay)
//   - one_cut: a wood ask and the upkeep cut are one rule, the cut's midpoint a part by skill, body and the best edge, with no roll (code: havenCutLogs; game.js resolveOneAssignment wood)
//   - never_everyone: at most maxShare of the fit villagers at Haven work upkeep in a day (code: havenUpkeepDay)
//   - food_first: while Haven is hungry (havenHungerLevel above 0) the cistern and the carriers wait; wood and mending go on (code: havenUpkeepDay)
//   - muster_reach: under a muster only work within the monster's reach stops (the lead's rule 2026-12-18, one rule with shelter.js musterYardOpen): wood is cut and the cistern dug, in pairs, unless the monster is within the yard's reach; then the fires burn what the pile holds and a cold night follows when it is gone, with no floor; while the yard is open a mustered Haven lays in fire.musterKeepDays of wood (code: havenWoodlotOpen, havenUpkeepDay)
//   - haven_fuel: Haven's fuel is the woodpile, then the logs and branches in the hall's stash (ported from wayfarers.js _wfWood/_wfTakeWood and the field fire's feedFuel, a branch a third of a log); the hearth's boiling and the fires burn from it, so logs a bearer sets in the stash reach the hearth (code: havenFuelLogs, havenBurnLogs, havenUpkeepDay; game.js hearthBoil; storage.js donateMaterial)
//   - yard_ask_said: under a muster with the monster within the yard's reach no ask is taken silently: a yard ask (migration.json muster.yardTasks) is blocked on the card with the reason and refused by assignTask, and a wood ask (muster.woodlotTasks) is taken with the reason said, worked only by a crew whose nerve takes them out; the ask row says which (code: havenYardHold, havenYardHeld; havenLife.js havenPersonActs; game.js assignTask; shelter.js musterPlan)
//   - hall_cup: at the hall meal the bearer drinks clean cistern water, a litre for each 50 hydration short, none at 95 or more, never more than the cistern holds; no bottle is handed over (code: game.js hallCup, villageMeal)
//   - laid_in_on_sight: a Haven that sees a wave-4+ beast on the ground it watches (shelter.js musterWatchReach, the muster's stand-down reach) lays in fire.musterKeepDays of wood while the woodlot is open, before any muster, as a mustered Haven does; while it lays in for a siege the wood goes ahead of the mending, since the pile cannot be fed once the beast is within the yard's reach (w6's find, 2026-12-27: every fireless night on two seeds came in a siege the pile had not been laid in for) (code: havenUpkeepDay, havenSiegeSeen)
//   - each_job_matters: wood feeds the hearth and the boiling, a cold night without it hurts when the night freezes by dawn (temperature.js nightFreezes), through hurtVillager with the cause 'cold' and the 1 HP floor kept; mending holds work speed; the cistern and the carriers cut hauling (code: havenUpkeepDay, toolsFactor, waterCarryL)
// consumes:
//   - worldMonsters(), musterYardOpen(), musterCfg(), musterKnown() (shelter.js, when present), stashState(), FIRE_BRANCH_TICKS, FIRE_BURN_TICKS, articlePhrase(), pluralize(), curveAt(), isLeanSeason(), season(), seasonWaterFactor(), npcIds(), vpOf(), npcGoal(), isSheltered(), havenHungerLevel(), say(), playerAtHaven(), displayName(), creditDeed()
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  // src/data/haven-work.json, loaded with the game's data (game.js).
  function cfg() { return (Game.data && Game.data.havenWork) || {}; }
  const today = g => ((g.state && g.state.scholar) || {}).day || 1;
  const KIT_ORDER = ['buckets', 'yoke', 'cart'];
  // Stable order without a draw: the day turns who goes first.
  function rot(id, day) {
    let h = 0;
    const s = String(id);
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return (h + day * 2654435761) >>> 0;
  }

  const methods = {
    waterKit(village) {
      const v = village || this.state.village || {};
      return KIT_ORDER.includes(v.waterKit) ? v.waterKit : 'buckets';
    },
    // What a body can carry: full strength at 100 HP, never under half.
    havenBody(vid) {
      const hv = this.state.village || {};
      let hp = (hv.health || {})[vid];
      // a foreign person's body is their own (P2: p.health on their roster)
      if (hp === undefined && !(hv.roster || []).includes(vid) && this.foreignPerson) {
        const fp = this.foreignPerson(vid);
        if (fp) hp = fp.p.health;
      }
      return hp === undefined ? 1 : Math.max(0.5, Math.min(1, hp / 100));
    },
    // No roll (Steve 2026-12-17, verbatim: "ver few things in this should
    // be 'dice3 driven"): the load is what the carrier holds, by the person's body and
    // skill, in what the season leaves in the creek.
    waterCarryL(vid, eff, village) {
      const k = (cfg().kit || {})[this.waterKit(village)] || { carry: [10, 14] };
      const [lo, hi] = k.carry || [10, 14];
      const base = (lo + hi) / 2 * this.havenBody(vid);
      let wf = 1;
      try { wf = this.seasonWaterFactor ? this.seasonWaterFactor() : 1; } catch (e) { console.warn('[havenWork] season water', e); }
      const e = typeof eff === 'number' && isFinite(eff) ? eff : 1;
      const load = base * e * wf;
      return Math.max(2, Math.round(this.magicLoad ? this.magicLoad(vid, load) : load));
    },
    cisternRoomL(village) {
      const v = village || this.state.village || {};
      // a foreign fire's cistern is what Haven's starts at (food.js waterCapL)
      const cap = village ? (v.waterCapL || 40) : this.waterCapL ? this.waterCapL() : (v.waterCapL || 40);
      const w = v.water || {};
      return Math.max(0, cap - ((w.clean || 0) + (w.dirty || 0)));
    },
    // waterRunWeight(waterDays, lean): DESIGNCALL 7 (2026-10-16), lifted
    // unchanged from objPick's WATER candidate: the weight ramps as days of
    // supply fall, and under a day's water thirst outranks hunger. 0 when
    // the water lasts past the day they would go (2, or the lean's own).
    waterRunWeight(waterDays, lean) {
      const hwc = cfg();
      const wAt = lean ? (hwc.waterLeanDays || 3) : 2;
      if (!(waterDays < wAt)) return 0;
      let ww = 3.5 + (2 - Math.min(2, waterDays)) * 2.5; // 2 days -> 3.5, 1 day -> 6, dry -> 8.5
      if (waterDays < 1) ww = Math.max(ww, 7); // thirst outranks hunger now
      if (lean) ww *= (hwc.waterLeanMult || 1.5);
      return ww;
    },
    waterLean(vid) {
      let goal = null;
      try { goal = this.npcGoal ? this.npcGoal(vid) : null; } catch (e) { console.warn('[havenWork] goal', e); }
      return ((cfg().leanGoals || {}).water || []).includes(goal);
    },
    upkeepScale(day) {
      const c = cfg();
      let per = 0;
      try { per = this.curveAt ? (this.curveAt(day != null ? day : today(this)).upkeepPer || 0) : 0; } catch (e) { console.warn('[havenWork] curve', e); }
      return Math.max(0, per / (c.scaleAt || 300));
    },
    havenWeatherWear() {
      const ww = (cfg().mend || {}).weather || {};
      const w = this.state.weather || 'clear';
      return typeof ww[w] === 'number' ? ww[w] : 1;
    },
    havenColdNow(day) {
      try {
        const se = this.season ? this.season(day) : null;
        return !!se && (se.temp === 'cold' || se.temp === 'freezing' || se.id === 'winter');
      } catch (e) { console.warn('[havenWork] season', e); return false; }
    },
    // HAVEN'S HEARTH (Form A; Steve 2026-12-21, verbatim: "Warm work needs
    // it but don't let this get tedious. We don't want this game to feel
    // like a grind."). There is no separate upkeep burn: the hearth burns
    // what it does, the night's heat and the day's cooking, at the field
    // fire's own rate (a log burns FIRE_BURN_TICKS), one hearth for every
    // fire.seatsPerHearth people, twice the heat in a cold season. The
    // boiling burns its own wood (game.js hearthBoil).
    // -> {hearths, heat, cook, logs} logs' worth a day.
    havenHearthBurn(day) {
      const v = this.state.village || {};
      const living = Math.max(1, this.npcIds ? this.npcIds().length : (v.roster || []).length);
      // A fire-tender at Haven gets the same heat from less wood
      // (villager-magic.js magicHearth).
      const tend = this.magicHearth ? this.magicHearth().mult : 1;
      return this.hearthBurnFor(living, day, tend);
    },
    // hearthBurnFor(living, day, tend): the hearth rule above for a fire of
    // `living` people, Haven's or a foreign fire's ((c) step 1b).
    hearthBurnFor(living, day, tend) {
      const f = cfg().fire || {};
      living = Math.max(1, living | 0);
      const hearths = Math.max(1, Math.ceil(living / (f.seatsPerHearth || 12)));
      const logT = this.FIRE_BURN_TICKS || 192;
      const heat = hearths * (f.nightTicks || 256) / logT * (this.havenColdNow(day) ? (f.coldMult || 2) : 1);
      const cook = hearths * (f.cookTicks || 96) / logT;
      const t = typeof tend === 'number' && isFinite(tend) ? tend : 1;
      return { hearths, heat, cook, logs: (heat + cook) * t };
    },
    // woodJobsFor(burn, boilNeed, wood, keep): the logs a fire is short of
    // keep days of burning and today's boiling, and the worker-days of
    // cutting that is, at the cut's midpoint (havenUpkeepDay's rule).
    woodJobsFor(burn, boilNeed, wood, keep) {
      const [clo, chi] = (cfg().cut || {}).logsPerWorkerDay || [10, 16];
      const want = Math.max(0, Math.ceil(burn * keep + (boilNeed || 0) - (wood || 0)));
      return { want, jobs: want > 0 ? Math.ceil(want / ((clo + chi) / 2)) : 0 };
    },
    // upkeepWearDay(hw, living, day): the day's wear on a fire's tools, nets
    // and pails, lifted from havenUpkeepDay: every head above the upkeep
    // base, by the curve's scale and the weather.
    upkeepWearDay(hw, living, day) {
      const m = cfg().mend || {};
      const extra = Math.max(0, (living | 0) - this.havenUpkeepBase());
      const add = extra * (m.wearPerHead || 1) * this.upkeepScale(day) * this.havenWeatherWear();
      hw.wear = (hw.wear || 0) + add;
      return add;
    },
    // upkeepJobsFor(f): the day's upkeep jobs, most urgent first, lifted
    // from havenUpkeepDay: the wood (first when the fire is short or cold),
    // a day's mending once a day's worth has worn (sooner once the wear
    // starts to slow hands), then, unless the fire is hungry, the next
    // carrier the fire is big enough to need and the cistern while a full
    // one holds under cistern.targetDays of drinking. Haven's and a foreign
    // fire's alike.
    upkeepJobsFor(f) {
      const c = cfg(), m = c.mend || {}, cis = c.cistern || {};
      const living = f.living | 0, jobs = [];
      let mendJobs = Math.floor((f.wear || 0) / (m.perWorkerDay || 6));
      if (!mendJobs && (f.wear || 0) / Math.max(1, living) > (m.slackPerHead || 1)) mendJobs = 1;
      if (f.woodFirst) for (let i = 0; i < f.woodJobs; i++) jobs.push('wood');
      for (let i = 0; i < mendJobs; i++) jobs.push('mend');
      if (!f.woodFirst) for (let i = 0; i < f.woodJobs; i++) jobs.push('wood');
      const kitNext = KIT_ORDER[KIT_ORDER.indexOf(KIT_ORDER.includes(f.kit) ? f.kit : 'buckets') + 1];
      const kc = kitNext ? (c.kit || {})[kitNext] : null;
      if (!f.hungry && kc && living >= (kc.minPeople || 99)) jobs.push('kit');
      if (!f.hungry && f.extra > 0 && f.cap / (2 * Math.max(1, living)) < (cis.targetDays || 3)) jobs.push('cistern');
      return { jobs, mendJobs, kitNext, kc };
    },
    // upkeepBookJob(job, id, books, hw, ctx): one worker-day of mending, the
    // carrier or the cistern on a fire's books (books: Haven's village or a
    // foreign fire; hw: its havenWork record), lifted from havenUpkeepDay.
    // ctx: {kitNext, kc, cap}. -> {mended, plain, mult, built}
    upkeepBookJob(job, id, books, hw, ctx) {
      const c = cfg(), m = c.mend || {}, cis = c.cistern || {};
      const out = { mended: 0, plain: 0, mult: 1, built: [] };
      if (job === 'mend') {
        const used = Math.min(books.wood || 0, m.woodPerWorkerDay || 1);
        books.wood = (books.wood || 0) - used;
        // A mender who knows mending (and cordage, for the nets) gets more
        // done in the same day (villager-learning.js havenMendMult).
        try { out.mult = this.havenMendMult ? this.havenMendMult(id) : 1; } catch (e) { console.warn('[havenWork] mend skill', e); }
        out.plain = (m.perWorkerDay || 6) * (used > 0 ? 1 : 0.5);
        out.mended = out.plain * out.mult;
        hw.wear = Math.max(0, (hw.wear || 0) - out.mended);
      } else if (job === 'kit') {
        const kc = ctx.kc || {};
        hw.kitWork = (hw.kitWork || 0) + 1;
        if (hw.kitWork >= (kc.work || 1) && (books.wood || 0) >= (kc.wood || 0)) {
          books.wood -= (kc.wood || 0); books.waterKit = ctx.kitNext; hw.kitWork = 0; out.built.push(ctx.kitNext);
        }
      } else if (job === 'cistern') {
        hw.cisternWork = (hw.cisternWork || 0) + 1;
        const stone = books.stone || 0, withStone = stone >= (cis.stageStone || 4);
        if (hw.cisternWork >= (withStone ? (cis.stageWork || 2) : (cis.stageWorkNoStone || 3))) {
          if (withStone) books.stone = stone - (cis.stageStone || 4);
          books.waterCapL = ctx.cap + (cis.stageL || 120); hw.cisternWork = 0; out.built.push('cistern');
        }
      }
      return out;
    },
    // hearthColdNight(ids, day): a night the hearth went cold hurts when it
    // freezes by dawn (temperature.js nightFreezes), not by the season's
    // label; through the real damage route with its cause, the 1 HP floor
    // kept (lead 2026-12-27). Haven's people at home and a foreign fire's.
    hearthColdNight(ids, day) {
      if (!(this.nightFreezes && this.nightFreezes(day))) return false;
      const f = cfg().fire || {};
      for (const id of ids || []) this.hurtVillager(id, f.coldHurt || 3, 'cold', null, { minHealth: 1, nonviolent: true });
      return true;
    },
    // The hearth is lit while it has fuel: it goes cold on a night the pile
    // and the stash cannot feed (havenUpkeepDay) and is lit again by the
    // first log that reaches Haven. Cold, nothing cooks or smokes at Haven,
    // nothing boils, and the hall sleeps cold (game.js nearFire,
    // sleepQuality, resolveOneAssignment cook; food.js askSpecialist;
    // journeys.js handsPlan). Talk and gatherings never read it.
    havenHearthLit() {
      const h = (this.state.village || {}).hearth;
      if (!h || !h.cold) return true;
      return this.havenFuelLogs() >= 1;
    },
    havenHearthCold() { return !this.havenHearthLit(); },
    // Said where the bearer is: aloud at Haven, else in the news they come
    // home to.
    havenHearthSay(line) {
      try {
        if (this.playerAtHaven && this.playerAtHaven()) this.say(line);
        else { const sch = this.state.scholar; sch.awayNews = sch.awayNews || []; if (sch.awayNews.length < 8) sch.awayNews.push(line); }
      } catch (e) { console.warn('[havenWork] hearth voice', e); }
    },
    // Wood reached a cold hearth: it is lit again, and it is said once.
    havenHearthRelight() {
      const v = this.state.village || {};
      const h = v.hearth;
      if (!h || !h.cold || this.havenFuelLogs() < 1) return false;
      h.cold = false; h.warned = false; h.litDay = today(this);
      this.havenHearthSay('🔥 The hearth is lit again: cooking, smoking and boiling go on at Haven, and the hall sleeps warm.');
      return true;
    },
    // The best wood-cutting edge a cutter has: their own, or one in the
    // hall's stash (items.json tool.woodcut, the tiers storage.js
    // woodcutTier reads for the bearer). -> {tier, mult}
    havenCutTool(vid, village) {
      const tm = (cfg().cut || {}).toolMult || {};
      const rank = { none: 0, whittle: 1, brush: 2, prune: 3, fell: 4 };
      let best = 'none';
      const items = (this.data && this.data.items) || [];
      const idOf = x => x && (typeof x === 'string' ? x : (x.itemId || x.id));
      const consider = id => {
        if (!id) return;
        const def = items.find(i => i.id === id);
        const t = def && def.tool && def.tool.woodcut;
        if (t && (rank[t] || 0) > (rank[best] || 0)) best = t;
      };
      try {
        const p = this.getPerson ? this.getPerson(vid) : null;
        if (p) {
          for (const x of (p.items || []).concat(p.stashed || [])) consider(idOf(x));
          for (const x of Object.values(p.equipped || {})) consider(idOf(x));
        }
      } catch (e) { console.warn('[havenWork] cutter gear', e); }
      // the hall's stash is Haven's: a foreign fire's cutter has only their own
      if (!village) try {
        const st = this.stashState ? this.stashState() : null;
        for (const t of ((st && st.tools) || [])) if ((t.units == null ? 1 : t.units) > 0) consider(t.itemId);
      } catch (e) { console.warn('[havenWork] stash tools', e); }
      return { tier: best, mult: typeof tm[best] === 'number' ? tm[best] : 1 };
    },
    // Logs one person cuts in some parts of axe work, no roll (Steve
    // 2026-12-17, verbatim: "ver few things in this should be 'dice3
    // driven"): the cut's midpoint a part, by their skill (eff), their body
    // and their edge. The wood ask and the upkeep cut both use it.
    havenCutLogs(vid, parts, eff, village) {
      const c = cfg().cut || {};
      const [lo, hi] = c.logsPerWorkerDay || [10, 16];
      const per = (lo + hi) / 2 / (c.partsPerWorkerDay || 2);
      const e = typeof eff === 'number' && isFinite(eff) ? eff : 1;
      const p = typeof parts === 'number' && parts > 0 ? parts : 1;
      return Math.max(1, Math.round(per * p * e * this.havenBody(vid) * this.havenCutTool(vid, village).mult));
    },
    havenUpkeepBase() {
      try { const p = ((this.data.difficultyCurve || {}).pressure || {}); return typeof p.upkeepBase === 'number' ? p.upkeepBase : 6; } catch (e) { return 6; }
    },
    toolsFactor() {
      const m = cfg().mend || {};
      const v = this.state.village || {};
      const hw = v.havenWork || {};
      const living = Math.max(1, this.npcIds ? this.npcIds().length : (v.roster || []).length);
      if (!(hw.wear > 0)) return 1;
      // Wear is spread over everyone's tools, nets and pails: what slows a
      // hand is the unmended wear each person carries past what a kit takes.
      const perHead = hw.wear / living;
      return 1 - Math.min(m.slowMax || 0.3, Math.max(0, perHead - (m.slackPerHead || 1)) * (m.slowPerUnit || 0.1));
    },
    havenWorkProductionFactor(vid) {
      const hw = (this.state.village || {}).havenWork || {};
      if (hw.day === today(this) && (hw.workers || []).includes(vid)) return 0;
      return this.toolsFactor();
    },
    // The woodlot is Haven's yard (the lead's muster rule, 2026-12-18): open
    // with no muster; under one, open unless the monster is within the
    // yard's reach. shelter.js musterYardOpen is that rule; until it is on
    // this tree the same test is made here (a wave-4+ monster within
    // migration.json muster.yardReach of Haven).
    // A wave-4+ beast on the ground Haven watches (the muster's stand-down
    // reach), seen before any muster: what havenUpkeepDay lays in wood for.
    havenSiegeSeen() {
      const v = this.state.village || {};
      if (v.shelterMustered || !this.shelterThreatNearHaven) return null;
      const reach = this.musterWatchReach ? this.musterWatchReach() : 3;
      try { return this.shelterThreatNearHaven(reach) || null; } catch (e) { console.warn('[havenWork] siege seen', e); return null; }
    },
    havenWoodlotOpen() {
      const v = this.state.village || {};
      if (!v.shelterMustered) return true;
      if (typeof this.musterYardOpen === 'function') return !!this.musterYardOpen();
      const reach = (((this.data && this.data.migration) || {}).muster || {}).yardReach ?? 1;
      const hx = v.px ?? 4, hy = v.py ?? 4;
      let ms = [];
      try { ms = this.worldMonsters ? this.worldMonsters() || [] : []; } catch (e) { console.warn('[havenWork] monsters', e); return false; }
      for (const m of ms) {
        if (!m || (m.hp != null && m.hp <= 0)) continue;
        const def = ((this.data && this.data.monsters) || []).find(d => d.id === m.id) || {};
        if ((def.wave || 1) < 4) continue;
        if (Math.max(Math.abs((m.tx ?? hx) - hx), Math.abs((m.ty ?? hy) - hy)) <= reach) return false;
      }
      return true;
    },
    // HAVEN'S FUEL (w11 2026-12-18, w6's finding: a muster closed the
    // woodlot and the hearth stopped boiling with logs and branches lying in
    // the hall's stash). Ported, not added: Haven's wood is the woodpile and
    // the stash's logs, as the wayfarers' trades and the glazed lights already
    // count it (wayfarers.js _wfWood, gardenCultivation.js); the pile burns
    // first. Branches are firewood too (the field fire burns them, feedFuel):
    // a branch burns FIRE_BRANCH_TICKS against a log's FIRE_BURN_TICKS, so
    // three make a log. A log a player carries home and sets in the stash
    // (donateMaterial) reaches the hearth this way.
    havenBranchesPerLog() {
      const b = this.FIRE_BRANCH_TICKS || 64, l = this.FIRE_BURN_TICKS || 192;
      return Math.max(1, Math.round(l / b));
    },
    havenStashMats() {
      try { return (this.stashState && this.stashState().materials) || {}; } catch (e) { console.warn('[havenWork] stash', e); return {}; }
    },
    havenFuelLogs() {
      const v = this.state.village || {};
      const m = this.havenStashMats();
      return (v.wood || 0) + (m.wood || 0) + Math.floor((m.branch || 0) / this.havenBranchesPerLog());
    },
    // Burn n logs' worth: the pile, then the stash's logs, then its branches.
    // -> {logs, pile, stash, branches} what was burned.
    havenBurnLogs(n) {
      const v = this.state.village || {};
      const out = { logs: 0, pile: 0, stash: 0, branches: 0 };
      let rest = Math.max(0, Math.floor(n || 0));
      out.pile = Math.min(rest, v.wood || 0); v.wood = (v.wood || 0) - out.pile; rest -= out.pile;
      if (rest > 0) {
        const m = this.havenStashMats(), bpl = this.havenBranchesPerLog();
        out.stash = Math.min(rest, m.wood || 0); if (out.stash) m.wood -= out.stash; rest -= out.stash;
        const fromB = Math.min(rest, Math.floor((m.branch || 0) / bpl));
        if (fromB) { out.branches = fromB * bpl; m.branch -= out.branches; rest -= fromB; }
      }
      out.logs = Math.max(0, Math.floor(n || 0)) - rest;
      return out;
    },
    // A yard ask under a muster with the monster in the yard's reach is not
    // worked (resolveAssignments: musterPlan holds yard tasks then), and a
    // wood ask is worked only by a crew whose nerve takes them out (the
    // woodlot is beyond the yard then). The ask card says so instead of
    // accepting it silently.
    // havenYardHold -> null when the ask is worked as usual, else
    // {block, why, short}: block for a yard ask nobody works now (the choice
    // is refused), why for the card and the refusal, short for the one-line
    // ask row.
    havenYardHold(vid, task) {
      const m = this.havenMusterHold(vid, task);
      if (m || task !== 'water') return m;
      return this.havenWaterUnknown(vid);
    },
    havenMusterHold(vid, task) {
      const v = this.state.village || {};
      if (!v.shelterMustered) return null;
      const mc = this.musterCfg ? this.musterCfg() : ((((this.data && this.data.migration) || {}).muster) || {});
      const yard = (mc.yardTasks || []).includes(task), lot = (mc.woodlotTasks || []).includes(task);
      if (!yard && !lot) return null;
      if (vid && this.isSheltered && !this.isSheltered(vid)) return null;
      if (this.havenWoodlotOpen()) return null;
      let noun = 'something';
      try { const k = this.musterKnown ? this.musterKnown() : null; if (k && k.noun) noun = k.noun; } catch (e) { console.warn('[havenWork] known', e); }
      let it = noun;
      try { it = this.articlePhrase ? this.articlePhrase(noun, true) : noun; } catch (e) { console.warn('[havenWork] article', e); }
      if (lot) return { block: false, short: 'only with a crew', why: `${it} is within reach of the woodlot: they cut only on a day two of them have the nerve to walk out. The hearth burns what the pile and the stash hold (${this.pluralize(this.havenFuelLogs(), 'log')}).` };
      if (task === 'water') return { block: true, short: 'held: muster', why: `${it} is within reach of the yard: nobody walks to the creek until it moves off.` };
      return { block: true, short: 'held: muster', why: `${it} is within reach of the yard: nobody works it until it moves off.` };
    },
    // A WATER ASK TO SOMEONE WHO KNOWS NO WATER (w12 2026-12-26, the lead:
    // "Knowing none, the assignment card says so plainly"): not a hold, a
    // plain note on the ask, the row and the reply. A duty's reach is the
    // same one the day's plan walks (villager-brain.js faceOutdoor): a day's walk.
    havenWaterUnknown(vid) {
      if (!vid || !this.vbrainNearestWater) return null;
      const v = this.state.village || {};
      const hx = v.px ?? 4, hy = v.py ?? 4;
      const known = this.vbrainNearestWater(vid, hx, hy, this.vbrainWaterKnownReach ? this.vbrainWaterKnownReach() : this.waterDutyReach(vid));
      if (known && known.dist <= this.waterDutyReach(vid)) return null;
      if (known) return { block: false, short: 'a long walk', why: 'Water they know is past a day\'s walk: runs take days.' };
      return { block: false, short: 'a search', why: 'They know no water in reach: each run is a search.' };
    },
    // a water run's reach: a day's walk (villager-brain.js vbrainWaterReach)
    waterDutyReach(vid) {
      return this.vbrainWaterReach ? this.vbrainWaterReach(vid) : 2;
    },
    // AN ASKED WATER RUN (w12 2026-12-26): the walk the carry stands on.
    // Known water: they walk to it; if the ground there is not water (a
    // story, or water gone), they come back with none and now know it dry.
    // None known: a search of the place their sense of the ground picks
    // (vbrainSpatialTarget 'water', or the day's planned search spot); water
    // ground there is filled from and remembered. No draw.
    assignWaterRun(vid) {
      if (!this.vbrainNearestWater || !this.tileAt) return { found: true, how: 'known' };
      const v = this.state.village || {};
      const hx = v.px ?? 4, hy = v.py ?? 4, reach = this.waterDutyReach(vid);
      const look = (x, y, how) => {
        let t = null;
        try { t = this.tileAt(x, y); } catch (e) { console.warn('[havenWork] water tile', e); }
        try { if (this.vbrainNotePlace) this.vbrainNotePlace(vid, x, y); } catch (e) { console.warn('[havenWork] water place', e); }
        const wet = !!(t && this.vbrainIsWaterGround(t.type));
        try { if (!wet && this.vbrainNoteWaterLook) this.vbrainNoteWaterLook(vid, x, y); } catch (e) { console.warn('[havenWork] water look', e); }
        return { found: wet, how: wet ? how : (how === 'known' ? 'dry' : 'none'), x, y, terrain: t ? t.type : null };
      };
      const wk = this.vbrainNearestWater(vid, hx, hy, this.vbrainWaterKnownReach ? this.vbrainWaterKnownReach() : reach);
      // A LONG WALK (w12 2026-12-26): water they know past a day's walk is a
      // trip of its own, there and back a day-part per ring each way (the
      // same as an own run). The asked hauler is away for it, and the carry
      // comes home once, when they do. Saved: v.waterFar[vid].
      if (wk && wk.dist > reach) {
        v.waterFar = v.waterFar || {};
        const now = ((this.state.scholar || {}).day || 0) * 4 + (this.dayPart || 0);
        const f = v.waterFar[vid];
        if (!f) { const parts = 2 * wk.dist; v.waterFar[vid] = { x: wk.x, y: wk.y, back: now + parts }; return { found: false, how: 'out', parts, x: wk.x, y: wk.y, terrain: wk.terrain }; }
        if (now < f.back) return { found: false, how: 'away' };
        delete v.waterFar[vid];
        return look(f.x, f.y, 'known');
      }
      if (v.waterFar && v.waterFar[vid]) delete v.waterFar[vid];
      if (wk) return look(wk.x, wk.y, 'known');
      let spot = null;
      try {
        const o = this.objOf ? this.objOf(vid) : null;
        if (o && o.waterSearch && o.tx != null && o.ty != null && !(o.tx === hx && o.ty === hy)) spot = { tx: o.tx, ty: o.ty };
      } catch (e) { console.warn('[havenWork] water plan', e); }
      if (!spot && this.vbrainSpatialTarget) spot = this.vbrainSpatialTarget(vid, 'water', hx, hy, reach);
      if (!spot) return { found: false, how: 'nowhere' };
      return look(spot.tx, spot.ty, 'search');
    },
    // -> why an ask is refused now (a held yard ask), or ''.
    havenYardHeld(vid, task) {
      const h = this.havenYardHold(vid, task);
      return h && h.block ? h.why : '';
    },
    havenStoresDays() {
      const v = this.state.village || {};
      const living = Math.max(1, this.npcIds ? this.npcIds().length : (v.roster || []).length);
      const w = v.water || {};
      const water = ((w.clean || 0) + (w.dirty || 0)) / (2 * living);
      const burn = this.havenHearthBurn().logs + Math.ceil(((w.dirty || 0)) / 6 / 3);
      const wood = burn > 0 ? this.havenFuelLogs() / burn : null;
      return { water, wood };
    },
    // Haven's water as the stores panel says it (R, blind study 1,
    // 2026-12-23: a full 40 L cistern for 12 people read "1d" for days, and
    // the half rations and the waiting cistern were said only in the log):
    // litres of the cistern's room, days to one decimal, whether the hall
    // is on half rations (game.js endDay's 2 L a head rule), and why the
    // cistern is not being dug deeper when it holds under targetDays.
    havenWaterRead() {
      const v = this.state.village || {};
      const w = v.water || {};
      const litres = Math.round(((w.clean || 0) + (w.dirty || 0)) * 10) / 10;
      const capL = this.waterCapL ? this.waterCapL() : (v.waterCapL || 40);
      const living = Math.max(1, this.npcIds ? this.npcIds().length : (v.roster || []).length);
      const days = Math.floor(this.havenStoresDays().water * 10) / 10;
      const rationed = !!v.waterRationed;
      const cis = cfg().cistern || {};
      let digWhy = '';
      if (capL / (2 * living) < (cis.targetDays || 3)) {
        let hungry = false;
        try { hungry = !!(this.havenHungerLevel && this.havenHungerLevel() > 0); } catch (e) { console.warn('[havenWork] hunger', e); }
        const extra = Math.max(0, living - this.havenUpkeepBase());
        digWhy = hungry ? 'While Haven is hungry nobody digs the cistern deeper: food comes first. Water runs still go out.'
          : extra <= 0 ? 'Haven is small enough that the cistern is not dug deeper yet.'
          : 'The cistern is dug deeper on days someone has the hands for it.';
      }
      const lasts = days < 1 ? 'under a day' : `${days} ${days === 1 ? 'day' : 'days'}`;
      const text = `Water: ${litres} of ${capL} L, ${lasts} at 2 L a head.` +
        (rationed ? ' Half rations: the cistern will not cover a full cup each.' : '') + (digWhy ? ' ' + digWhy : '');
      return { litres, capL, days, rationed, digWhy, text };
    },
    // Fit and at Haven today: those with no duty first, then those whose
    // road keeps Haven.
    havenUpkeepHands(day) {
      const v = this.state.village || {};
      const ids = (this.npcIds ? this.npcIds() : (v.roster || [])).filter(id => id !== this.villagerId);
      const lean = (cfg().leanGoals || {}).upkeep || [];
      const out = [];
      for (const id of ids) {
        const p = this.vpOf ? this.vpOf(id) : null;
        if (!p || p.dead) continue;
        if ((v.away || {})[id]) continue;
        if ((v.sick || {})[id]) continue;
        if ((v.party || []).includes(id)) continue;
        if (v.gardenKeeper === id) continue;
        const hp = (v.health || {})[id];
        if (hp !== undefined && hp < 40) continue;
        let goal = null;
        try { goal = this.npcGoal ? this.npcGoal(id) : null; } catch (e) { console.warn('[havenWork] goal', e); }
        // Someone on a duty can still mend or split wood at Haven; those with
        // no duty are asked first, so the duties hold when there are hands.
        // Put to work today by a muster's plan (shelter.js musterPlan,
        // village.musterWork): asked last, like someone on a duty.
        const mw = v.musterWork && v.musterWork.day === day && (v.musterWork.ids || []).includes(id);
        const duty = ((v.assignments || {})[id] || mw) ? 1 : 0;
        out.push({ id, duty, lean: lean.includes(goal) ? 0 : 1, r: rot(id, day) });
      }
      out.sort((a, b) => (a.duty - b.duty) || (a.lean - b.lean) || (a.r - b.r));
      return out.map(x => x.id);
    },
    havenUpkeepDay() {
      const v = this.state.village;
      const out = { workers: [], cut: 0, burned: 0, mended: 0, built: [], cold: false, slow: 0 };
      if (!v || this.over) return out;
      const c = cfg(), day = today(this);
      const hw = v.havenWork = v.havenWork || { wear: 0 };
      const scale = this.upkeepScale(day);
      const living = this.npcIds ? this.npcIds().length : (v.roster || []).length;
      const extra = Math.max(0, living - this.havenUpkeepBase());
      const m = c.mend || {}, f = c.fire || {}, cut = c.cut || {}, cis = c.cistern || {};
      // Wear comes from use and weather: every head above what the evenings'
      // own mending keeps up with works the tools, nets and pails, more in
      // rain and cold; the gear the Scattering left them ages over the run
      // (the curve's upkeepPer, 0 while it is new).
      this.upkeepWearDay(hw, living, day);
      const hb = this.havenHearthBurn(day);
      const burn = hb.logs;
      const tender = this.magicHearth ? this.magicHearth() : null;
      const hearth = v.hearth = v.hearth || { cold: false, owed: 0 };
      const w = v.water || {};
      // The boiling's wood, at the best boiler's litres a log (villager-learning.js hearthBoiler).
      let perLog = 6;
      try { if (this.hearthBoiler) perLog = this.hearthBoiler().perLog || 6; } catch (e) { console.warn('[havenWork] boiler', e); }
      const boilNeed = Math.ceil((w.dirty || 0) / perLog);
      // The work Haven needs today, in worker-days, most urgent first.
      const jobs = [];
      const cold = this.havenColdNow(day);
      // THE MUSTER (the lead's rule 2026-12-18, one rule with shelter.js's
      // partial muster): only work within the monster's reach stops. The
      // woodlot is Haven's yard: wood is cut unless the monster is within
      // the yard's reach; then the fires burn what the pile holds. While
      // they still can, a mustered Haven lays in wood for a siege.
      const mustered = !!v.shelterMustered;
      const yardOpen = this.havenWoodlotOpen();
      // LAID IN ON SIGHT (w12 2026-12-27): a beast seen on the ground Haven
      // watches, before any muster, is laid in for the same way.
      const seen = !mustered && yardOpen && !!this.havenSiegeSeen();
      const siege = (mustered || seen) && yardOpen;
      out.siege = siege ? (mustered ? 'muster' : 'seen') : null;
      const keep = siege ? (f.musterKeepDays || f.keepDays || 3) : (f.keepDays || 3);
      let woodJobs = this.woodJobsFor(burn, boilNeed, v.wood || 0, keep).jobs;
      // Under a day's fuel the wood comes first in any season: a cold
      // hearth stops the cooking and the boiling.
      const fuelShort = this.havenFuelLogs() < burn + boilNeed;
      // Under a muster the yard is worked in pairs (shelter.js crewMin).
      const crewMin = (((this.data && this.data.migration) || {}).muster || {}).crewMin || 2;
      if (mustered && woodJobs > 0 && woodJobs < crewMin) woodJobs = crewMin;
      // A hungry Haven goes for food first: the cistern and the carriers
      // wait. Mending goes on: worn tools and nets would cost food too.
      let hungry = false;
      try { hungry = !!(this.havenHungerLevel && this.havenHungerLevel() > 0); } catch (e) { console.warn('[havenWork] hunger', e); }
      out.hungry = hungry;
      // Laying in for a siege, the wood goes ahead of the mending: the pile
      // cannot be fed once the beast is within the yard's reach.
      const woodFirst = cold || fuelShort || siege;
      const cap = this.waterCapL ? this.waterCapL() : 40;
      const plan = this.upkeepJobsFor({ woodJobs, wear: hw.wear, living, extra, woodFirst, hungry, kit: this.waterKit(), cap });
      jobs.push(...plan.jobs);
      const kitNext = plan.kitNext, kc = plan.kc;
      const hands = this.havenUpkeepHands(day);
      // At most maxShare of the hands; a lone fit hand at home still keeps
      // the fire when it is short.
      const maxN = Math.max(Math.floor(hands.length * (c.maxShare || 0.5)), fuelShort && woodJobs > 0 && hands.length ? 1 : 0);
      const names = { wood: [], mend: [], kit: [], cistern: [] };
      // Under a muster the sheltered mend and build inside the hall; they
      // cut wood and dig in the yard only while the monster is beyond its
      // reach (yardOpen).
      const inside = id => !!(this.isSheltered && this.isSheltered(id));
      const taken = new Set();
      for (let i = 0; i < jobs.length && out.workers.length < maxN; i++) {
        const job = jobs[i];
        const indoor = job === 'mend' || job === 'kit';
        const id = hands.find(h => !taken.has(h) && (indoor || yardOpen || !inside(h)));
        if (!id) continue;
        taken.add(id);
        out.workers.push(id);
        names[job].push(id);
        try { if (this.noteWorkedTask) this.noteWorkedTask(id, job); } catch (e) { console.warn('[havenWork] work note', e); }
        if (job === 'wood') {
          let comp = 1;
          try { comp = this.villagerCompetence ? this.villagerCompetence(id, 'wood') : 1; } catch (e) { console.warn('[havenWork] competence', e); }
          const n = this.havenCutLogs(id, cut.partsPerWorkerDay || 2, comp);
          try { if (this.craftKnowUse) this.craftKnowUse(id, 'wood'); } catch (e) { console.warn('[havenWork] craft use', e); }
          v.wood = (v.wood || 0) + n; out.cut += n;
        } else if (job === 'mend') {
          const r = this.upkeepBookJob('mend', id, v, hw, {});
          const mult = r.mult, plain = r.plain, did = r.mended;
          out.mended += did;
          if (mult > 1) {
            out.skillMend = (out.skillMend || 0) + (did - plain);
            if (!out.mendHand) out.mendHand = id;
            try {
              this.npcSkillUse(id, 'mending', 1);
              // each hand-craft they know is used on a mending day; sewing is
              // told when it was the one that counted (villager-learning.js mendHandCraft)
              this.npcSkillUse(id, 'cordage', 1); this.npcSkillUse(id, 'sewing', 1);
              const hc = this.mendHandCraft ? this.mendHandCraft(id) : { sid: null };
              if (hc.sid === 'sewing') this.tele('skill_changed', { skill: 'sewing', who: id, kind: 'mend' });
            } catch (e) { console.warn('[havenWork] mend use', e); }
          }

        } else if (job === 'kit' || job === 'cistern') {
          out.built.push(...this.upkeepBookJob(job, id, v, hw, { kitNext, kc, cap }).built);
        }
      }
      // A cold hearth that has wood again is lit (said once).
      this.havenHearthRelight();
      // The hearth burns the night's heat and the day's cooking from the
      // pile, then the stash's logs and branches (havenBurnLogs); the part
      // of a log left over carries to tomorrow. Short, the hearth goes
      // cold: said once, with the cause; in a cold season the night hurts
      // everyone at home, the bearer too.
      hearth.owed = (hearth.owed || 0) + burn;
      const want = Math.floor(hearth.owed + 1e-9);
      const fire = this.havenBurnLogs(want);
      out.burned = fire.logs; out.fromStash = fire.stash + fire.branches;
      if (this.magicHearthTold) this.magicHearthTold(tender, fire.logs);
      hearth.owed = Math.max(0, hearth.owed - fire.logs);
      if (fire.logs < want) {
        out.cold = true;
        hearth.owed = 0;
        const why = this.havenHearthCause({ mustered, yardOpen, hands, woodJobs, cutters: names.wood.length, cut: out.cut, burn });
        out.coldCause = why.cause;
        const log = v.hearthLog = v.hearthLog || [];
        log.push({ day, cause: why.cause });
        if (log.length > 120) log.splice(0, log.length - 120);
        if (!hearth.cold) {
          hearth.cold = true; hearth.since = day; hearth.cause = why.cause;
          this.havenHearthSay(`🔥 The hearth has gone cold: ${why.text}. No cooking or smoking at Haven, no boiling, and the hall sleeps cold until there is wood.`);
        }
        hearth.cause = why.cause;
        // The night hurts when it freezes by dawn (temperature.js
        // nightFreezes), not by the season's label; through the real damage
        // route with its cause, the 1 HP floor kept (lead 2026-12-27).
        v.health = v.health || {};
        if (this.hearthColdNight((this.npcIds ? this.npcIds() : []).filter(id => !(v.away || {})[id]), day)) {
          try {
            const sch = this.state.scholar;
            if (sch && this.playerAtHaven && this.playerAtHaven()) { this.addHealth(-(f.coldHurt || 3), { scene: 'cold', minHealth: 1 }); hearth.bearerColdNights = (hearth.bearerColdNights || 0) + 1; }
          } catch (e) { console.warn('[havenWork] bearer cold', e); }
        }
      } else {
        // A day or more ahead, while there is still a choice: the fuel
        // will not last fire.warnDays and nobody can cut it now.
        const next = this.havenHearthBurn(day + 1).logs + Math.ceil(((v.water || {}).dirty || 0) / perLog);

        const left = this.havenFuelLogs();
        if (left >= (f.warnDays || 2) * next) hearth.warned = false;
        else if (!hearth.warned) {
          const stuck = mustered && !yardOpen ? 'muster' : (!hands.length ? 'no-hands' : '');
          if (stuck) {
            hearth.warned = true;
            const nights = Math.max(0, Math.floor(left / Math.max(0.1, next)));
            const why = this.havenHearthCause({ mustered, yardOpen, hands, woodJobs, cutters: 0, cut: 0, burn });
            this.havenHearthSay(`🔥 The hearth has wood for ${nights <= 1 ? 'about a night' : 'about ' + nights + ' nights'}, and ${why.text}. Logs or branches in the stash burn too.`);
          }
        }
      }
      out.slow = Math.round((1 - this.toolsFactor()) * 100);
      // FELT (villager-learning.js): the day a skilled mender is why the
      // tools did not slow anyone; said rarely (skillFelt).
      if (out.skillMend > 0 && out.slow === 0 && out.mendHand) {
        try {
          hw.wear += out.skillMend;
          const without = this.toolsFactor();
          hw.wear -= out.skillMend;
          if (without < 1 && this.skillFelt) this.skillFelt('mending', `${this._learnName(out.mendHand)}'s splices held: the nets and tools kept up with the work today.`);
        } catch (e) { console.warn('[havenWork] mend felt', e); }
      }

      hw.day = day; hw.workers = out.workers.slice();
      const led = v.upkeepWork = v.upkeepWork || { workerDays: 0, cut: 0, burned: 0, mended: 0, built: {}, coldNights: 0, slowDays: 0 };
      led.workerDays += out.workers.length; led.cut += out.cut; led.burned += out.burned; led.mended += out.mended;
      for (const b of out.built) led.built[b] = (led.built[b] || 0) + 1;
      if (out.cold) { led.coldNights++; led.coldCauses = led.coldCauses || {}; led.coldCauses[out.coldCause] = (led.coldCauses[out.coldCause] || 0) + 1; }
      if (out.slow > 0) led.slowDays++;
      this.havenWorkVoice(out, names, burn);
      return out;
    },
    // Why the hearth is short tonight, from who could cut: the muster's
    // reach, nobody fit at home (and where they are), hands on other work,
    // or a cut too small. -> {cause, text}
    havenHearthCause(o) {
      const v = this.state.village || {};
      if (o.mustered && !o.yardOpen) {
        let noun = 'something';
        try { const k = this.musterKnown ? this.musterKnown() : null; if (k && k.noun) noun = k.noun; } catch (e) { console.warn('[havenWork] known', e); }
        let it = noun;
        try { it = this.articlePhrase ? this.articlePhrase(noun, false) : noun; } catch (e) { console.warn('[havenWork] article', e); }
        return { cause: 'muster', text: `${it} is within reach of the woodlot, and nobody can cut` };
      }
      if (!o.hands.length) {
        const ids = (this.npcIds ? this.npcIds() : []).filter(id => id !== this.villagerId);
        let away = 0, party = 0, sick = 0;
        for (const id of ids) {
          if ((v.away || {})[id]) away++;
          else if ((v.party || []).includes(id)) party++;
          else if ((v.sick || {})[id] || (((v.health || {})[id]) ?? 100) < 40) sick++;
        }
        const bits = [away ? `${away} away` : '', party ? `${party} with you` : '', sick ? `${sick} sick or hurt` : ''].filter(Boolean);
        return { cause: 'no-hands', text: `nobody fit is home to cut wood${bits.length ? ' (' + bits.join(', ') + ')' : ''}` };
      }
      if (!o.cutters) return { cause: 'hands-busy', text: 'the hands at home were on other work' };
      return { cause: 'short', text: `they cut ${o.cut} and the night needed more` };
    },
    havenWorkVoice(out, names, burn) {
      if (!out.workers.length && !out.built.length && !out.slow) return;
      const nm = id => { try { return this.displayName(id); } catch (e) { return 'someone'; } };
      const list = ids => ids.length <= 2 ? ids.map(nm).join(' and ') : `${ids.slice(0, 2).map(nm).join(', ')} and ${ids.length - 2} more`;
      const bits = [];
      if (names.wood.length) bits.push(`${list(names.wood)} cut and split wood (+${out.cut})`);
      if (names.mend.length) bits.push(`${list(names.mend)} mended tools, nets and pails`);
      if (names.cistern.length) bits.push(`${list(names.cistern)} dug at the cistern`);
      if (names.kit.length) bits.push(`${list(names.kit)} worked on a water carrier`);
      let line = bits.length ? `🔥 Haven's upkeep today: ${bits.join('; ')}.` : '';
      for (const b of out.built) {
        if (b === 'cistern') line += ` The cistern is deeper: it holds ${this.waterCapL()}L now.`;
        else line += ` ${(((cfg().kit || {})[b] || {}).name || b).replace(/^./, s => s.toUpperCase())} is ready: a run brings more water.`;
      }
      // A cold hearth is said once, when it goes (havenUpkeepDay), not here.
      if (!out.cold && burn > 0) {
        const d = this.havenStoresDays();
        if (d.wood != null) line += ` Woodpile: ${Math.floor(d.wood)} day${Math.floor(d.wood) === 1 ? '' : 's'}.`;
      }
      if (out.slow > 0) line += ` Tools are wearing past mending: work goes ${out.slow}% slower.`;
      line = line.trim();
      if (!line) return;
      try {
        if (this.playerAtHaven && this.playerAtHaven()) this.say(line);
        else { const sch = this.state.scholar; sch.awayNews = sch.awayNews || []; if (sch.awayNews.length < 8) sch.awayNews.push(line); }
      } catch (e) { console.warn('[havenWork] voice', e); }
    },
  };
  Object.assign(Game, methods);
})();
