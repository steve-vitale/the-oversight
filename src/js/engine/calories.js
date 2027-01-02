// @ontology
// system: calorie-engine
// description: The master clock. Every cost in the game flows through here. Needs never decrease with level; power costs calories.
// provides:
//   - BASE_BMR (code: calories.js)
//   - ACTIVE_DAY (code: calories.js)
//   - ACTION_COSTS (code: calories.js)
//   - dailyNeed(scholar)
//   - resolveDay(scholar, village)
//   - dayDrainDue(total, dayTicks, ticksPerDay, {parts, from}) -> what of a day's total the body has burned by dayTicks (at the turn of each part)
//   - drainToward(scholar, paid, dueKcal, dueHyd) -> {kcal, hyd}: bills the body up to what is due, never below 0
// rules:
//   - (none documented)
// consumes:
//   - (none documented)
/* The master clock. Every cost in the game flows through here.
   Thesis enforcement: needs never decrease with level; power costs calories. */
(function (global) {
  'use strict';

  const BASE_BMR = 1800;          // kcal/day at rest
  const ACTIVE_DAY = 2200;       // typical expedition day
  const STARVATION_THRESHOLD = 500; // kcal reserve below which the spiral starts

  const ACTION_COSTS = {
    forage: 60, hunt: 240, craft: 100, explore: 160, // forage is a quick 16-tick beat now: 60 kcal effort, not 120
    rest: 40,              // cost: resting through a day part burns fuel (doAction('rest') reads this — the old -200 was dead config and would have been a food printer)
    treat_water: 50, travel_leg: 320,
    combat_round: 100, system_ability: 800, // power is expensive
  };

  // BURDEN TIERS (Steve 2026-10-06): weight is a calorie tax. The hauling
  // loop should feel heavy. Tiers scale with fraction of carry capacity —
  // not a flat tax. Movement multiplies; sustained work adds flat effort.
  // Pure function of (weight, capacity) — the game decides where to apply it.
  function burdenTier(weight, capacity) {
    const f = capacity > 0 ? weight / capacity : 1;
    // COMBAT (Steve 2026-10-06): lugging a heavy pack while something tries
    // to kill you. dodgePen subtracts from dodge chance; speedPen subtracts
    // from combat speed (initiative). The fiction: you can't slip aside fast
    // with 18kg on your back, and you react slower.
    if (f < 0.5) return { name: 'light', frac: f, moveMult: 1, workAdd: 0, dodgePen: 0, speedPen: 0 };
    if (f < 0.75) return { name: 'laden', frac: f, moveMult: 1.25, workAdd: 15, dodgePen: 0.03, speedPen: 0 };
    if (f < 0.95) return { name: 'heavy', frac: f, moveMult: 1.6, workAdd: 35, dodgePen: 0.08, speedPen: 1 };
    return { name: 'straining', frac: f, moveMult: 2.0, workAdd: 60, dodgePen: 0.15, speedPen: 2 };
  }

  function dailyNeed(scholar) {
    // BMR + activity; injuries and heavy abilities raise it. Never lowers with level.
    let need = ACTIVE_DAY;
    (scholar.injuries || []).forEach(() => { need += 150; });
    // FUSION REACTOR (Steve 2026-10-12): the pellet covers the body's
    // metabolism — an installed, online reactor means no food need. The
    // check is defensive: the engine must never crash on a bare scholar.
    try {
      const fr = scholar && scholar.fusionReactor;
      const has = global.Scattering && global.Scattering.hasAbility
        && global.Scattering.hasAbility(scholar, 'fusion_reactor');
      if (has && fr && fr.installed && fr.online !== false) return 0;
    } catch (e) {}
    return need;
  }

  // HYDRATION REALITY (Steve 2026-10-08): the day drinks too — heat and work.
  // Night 30 + day 12 base; clear (sunny) days sweat 1.5x, cold days 0.75x;
  // exertion costs ~1 per 32-tick batch (a full active day: -16). A hard sunny
  // day runs ~60+ hydration (~1.3L); an idle cold day ~40.
  // SURVIVAL-ATTRITION (2026-10-10): burn was 35+15 — the policy couldn't keep
  // up (overnight dehydration was the #1 attrition killer, -15/day on top of
  // the crisis half-heal). One drink (+50) now covers ~a day of quiet living.
  function hydrationBurn(scholar, opts) {
    opts = opts || {};
    let dayBurn = 12;
    if (opts.weather === 'clear') dayBurn = Math.round(dayBurn * 1.5);
    else if (opts.weather === 'cold') dayBurn = Math.round(dayBurn * 0.75);
    const exert = Math.floor(((opts.dayTicks) || 0) / 32);
    return 30 + dayBurn + exert;
  }

  // Apply one day's metabolic reality. Returns {ok, warnings[]}.
  // Warnings telegraph the spiral BEFORE it arrives (design rule).
  // opts: { weather, dayTicks, damage(amount, cause) } — heat and exertion drink too (Steve 2026-10-08).
  // THE LAST HIT NAMES THE NIGHT'S DEATH (w9 cold, the lead 2026-12-27): a
  // death the day already made (the body at 0 tonight, or finished by a
  // trivial deficit) is named by the bearer's own last hit, when it was this
  // day or the day before: cold's floor save ('cold'), an illness's last
  // cramp ('sickness'). A successor never inherits the dead bearer's hit.
  function lastHurtCause(scholar, opts) {
    const h = scholar && scholar.lastHurt;
    if (!h || !h.cause || h.vid == null || h.vid !== (opts && opts.bearer)) return null;
    return (scholar.day || 0) - (h.day || 0) <= 1 ? h.cause : null;
  }
  // THE BODY DRAINS THROUGH THE DAY (Steve 2027-01-01, early stakes: "Your
  // body drains through the day as you walk and work, so a long trip costs
  // food and water while you're out, the thirst clock on every trip.") The
  // day's total is unchanged: dailyNeed and hydrationBurn are billed as the
  // day's ticks pass, and the night (resolveDay, opts.paid) bills only what
  // the day has not. dayDrainDue: how much of a day's total is due by
  // dayTicks. drainToward: bill toward what is due, from what the body
  // holds; a body at 0 is not driven below it by day (what it cannot pay
  // waits for the night, where the spiral judges it, as before).
  // opts {parts, from}: billed at the turn of each of the day's parts
  // (Steve's "over the day's parts as they pass"), spread over the turns a
  // body lives from tick `from` (a landing afternoon, a successor mid-day).
  function dayDrainDue(total, dayTicks, ticksPerDay, opts) {
    const per = ticksPerDay > 0 ? ticksPerDay : 512;
    const t = Math.max(0, Math.min(per, dayTicks || 0));
    const parts = opts && opts.parts > 0 ? Math.round(opts.parts) : 0;
    if (!parts) return Math.round(Math.max(0, total) * t / per);
    const from = Math.max(0, Math.min(per - 1, (opts && opts.from) || 0));
    let turns = 0, passed = 0;
    for (let k = 1; k <= parts; k++) {
      const b = k * per / parts;
      if (b <= from) continue;
      turns++;
      if (b <= t) passed++;
    }
    return turns ? Math.round(Math.max(0, total) * passed / turns) : 0;
  }
  function drainToward(scholar, paid, dueKcal, dueHyd) {
    const out = { kcal: 0, hyd: 0 };
    const k = Math.min(Math.max(0, scholar.kcal || 0), Math.max(0, dueKcal - (paid.kcal || 0)));
    if (k > 0) { scholar.kcal -= k; paid.kcal = (paid.kcal || 0) + k; out.kcal = k; }
    const h = Math.min(Math.max(0, scholar.hydration || 0), Math.max(0, dueHyd - (paid.hyd || 0)));
    if (h > 0) { scholar.hydration -= h; paid.hyd = (paid.hyd || 0) + h; out.hyd = h; }
    return out;
  }
  function resolveDay(scholar, village, opts) {
    const warnings = [];
    const need = dailyNeed(scholar);
    // What the day already drained (dayDrainDue/drainToward): the night
    // bills the rest, so the day's total is what it always was. A day that
    // drained more than tonight's total (an injury healed, a colder sky
    // rolled for tomorrow) gives the difference back.
    const paid = (opts && opts.paid) || { kcal: 0, hyd: 0 };
    // HONEST DEATH CAUSES (player-survivability 2026-10-14): the overnight
    // tick used to report every death as 'starvation', even when dehydration
    // or pre-existing wounds did the killing. Track which damage source
    // brings health to 0 so the epitaph and telemetry tell the truth.
    // A player who learns "I died of thirst" drinks tomorrow; a player told
    // "you starved" with a full belly learns nothing.
    let killedBy = null;
    const healthBefore = scholar.health || 0;
    if (healthBefore <= 0) {
      // Already at 0 entering the night — the day's damage did it. Attribute
      // honestly: open wounds bleed out overnight, disease kills in sleep.
      // (This should be rare; daytime paths kill with specific causes.)
      const wounds = (scholar.wounds || []).length;
      const diseases = scholar.diseases ? Object.keys(scholar.diseases).length : 0;
      if (wounds > 0) killedBy = 'wounds';
      else if (diseases > 0) killedBy = 'sickness';
      else killedBy = lastHurtCause(scholar, opts) || 'the night';
    }
    scholar.kcal -= need - (paid.kcal || 0);
    scholar.hydration -= hydrationBurn(scholar, opts) - (paid.hyd || 0);
    // MANTLE (sim-spiralgate-b 2026-10-17): the mantle passes mid-run by
    // mutating the scholar object in place (mantleBecome, ledger.js
    // playerDeath) — "you become that villager" (Steve 2026-10-14). The
    // hunger ledger is per-PERSON body state, not office state: a new
    // bearer is a new stomach, so their first hungry night restarts at
    // the honest framing instead of inheriting the dead bearer's spiral.
    // (Without this, succession mid-streak re-fires the day-1 alarm blank
    // for the successor — observed: giulia hn=3 -> nino hn=4 + alarm.)
    if (scholar._hungerVid !== scholar.villagerId) {
      scholar._hungerVid = scholar.villagerId;
      scholar.hungerNights = 0;
    }
    if (scholar.kcal < 0) {
      const deficit = -scholar.kcal;
      const incoming = Math.min(20, 2 + deficit / 180);
      const damage = opts?.damage ? opts.damage(incoming, 'starvation') : incoming;
      scholar.health -= damage;
      scholar.energy = Math.max(0, scholar.energy - 25);
      // SPIRALGATE (sim-spiralgate-b 2026-10-17, sim-findings #457): the
      // "spiral has started" framing is an alarm, not a first-tick report —
      // it used to fire on day 1 while the village was still establishing,
      // teaching panic instead of the system. The hunger STATE is always
      // narrated honestly (no silent actions); only the spiral framing
      // gates, behind the SECOND CONSECUTIVE starving night of the same
      // bearer. Consecutive, because the spiral is a sustained process —
      // a fed night between hunger nights breaks it in fiction (the body
      // ate) and in mechanics (no starvation damage that night). The mantle
      // stamp above restarts the count for a new bearer.
      const hungryNights = (scholar.hungerNights || 0) + 1;
      scholar.hungerNights = hungryNights;
      if (hungryNights >= 2) {
        warnings.push(damage > 0 ? 'STARVING: health and energy falling. The spiral has started.' : 'STARVING: energy falling. The spiral has started.');
      } else {
        warnings.push(damage > 0 ? 'STARVING: health and energy falling. You went to bed on an empty stomach.' : 'STARVING: energy falling. You went to bed on an empty stomach.');
      }
      // TRIVIAL-DEFICIT HONESTY (journey-succession r14 2026-10-15): a tiny
      // deficit on a full belly is not starvation — the day already did the
      // killing (seed 722: the bearer slept at 1 HP after a raid with kcal
      // 2198, deficit ~2, and the epitaph said 'starvation'). The spiral
      // takes credit only for a real deficit (>= STARVATION_THRESHOLD);
      // otherwise the night found a body the day had already claimed.
      if (!killedBy && scholar.health <= 0)
        killedBy = deficit >= STARVATION_THRESHOLD ? 'starvation' : (lastHurtCause(scholar, opts) || 'the night');
    } else if (scholar.kcal < STARVATION_THRESHOLD) {
      // Not a starving night (no damage taken) — the spiral's narrative
      // counter breaks here, same as any fed night.
      scholar.hungerNights = 0;
      warnings.push('WARNING: reserves critical. Eat tomorrow or the spiral begins.');
    } else {
      scholar.hungerNights = 0;
    }
    if (scholar.hydration <= 0) {
      scholar.hydration = 0;
      scholar.health -= opts?.damage ? opts.damage(12, 'dehydration') : 12;
      scholar.energy = Math.max(0, scholar.energy - 30);
      warnings.push('DEHYDRATED: find and treat water today.');
      if (!killedBy && scholar.health <= 0) killedBy = 'dehydration';
    }
    // floors: the body bottoms out at 0. Death is checked via ok, not negative numbers.
    // (Negative kcal/hp are display/logic noise — the spiral already did its damage above.)
    scholar.kcal = Math.max(0, scholar.kcal);
    scholar.health = Math.max(0, scholar.health);
    // village metabolism lives in game.js (villageEats) — single owner, tuned net drain.
    // the engine only runs the scholar's own body here.
    return { ok: scholar.health > 0, warnings, killedBy };
  }

  global.Scattering = global.Scattering || {};
  global.Scattering.calories = { BASE_BMR, ACTIVE_DAY, ACTION_COSTS, burdenTier, dailyNeed, hydrationBurn, resolveDay, dayDrainDue, drainToward };
})(typeof window !== 'undefined' ? window : globalThis);
