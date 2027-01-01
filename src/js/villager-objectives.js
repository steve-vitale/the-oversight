// @ontology
// system: villager-objectives
// description: Villager objective AI. Villagers pursue objectives instead of drifting randomly.
// provides:
//   - objState()
//   - objOf(vid)
//   - objPick(vid, hx, hy)
//   - objRefreshPick(vid, hx, hy, opts)
//   - objNeedsEmergencyPick(vid)
//   - objDanger(vid, tx, ty, hx, hy)
//   - objDangerBelief(vid)
//   - objResourceBelief(vid)
//   - objResourceSee(vid)
//   - objMaybeDepart(rid, node, atHaven, hx, hy)
//   - objPostRead(rid, o) -> null | {post: 'medic'|'keeper', hold, why, low, loss, gain, cover?, left?, patient?}: whether the Haven medic's or garden keeper's post keeps them home today, the trip o in mind weighed against the work waiting that they know of
//   - objWaterRun(vid, o, hx, hy, maxD) -> 'known'|'search': a water run goes to the nearest water the person knows within a day's walk (vbrainNearestWater, vbrainWaterReach), there and back a part per ring each way; none known, a search; no draw. objReturnEffect brings home only water they stood on (away.waterFound), and says why when none
//   - objPostTrip(rid, o) -> {parts, days, gain}: the trip they have in mind, its length and expected food
//   - objPostMedicLoss(rid, trip, care) -> {loss, left, fever}: the medic's known patients, in their lost work food
//   - objPostBedLoss(rid, trip, care) -> {loss}: the keeper's known beds, in food lost while they are out
//   - objPostSee(rid) -> undefined: the medic looks round Haven (v.postKnows)
//   - objPostCoverFor(rid, post, patient) -> vid | null: someone at Haven, never the player, not already covering, sick or hurt, who can keep the post and says yes
//   - objPostCoverYes(rid, cid, patient) -> boolean: their answer (a bond of 50+ with the one asking or the one who would be left, or a warm or gentle temper)
//   - objPostCoverTake(rid, post) -> undefined: the one who said yes keeps the post today (v.postCover)
//   - objPostChore(o, post, hx, hy) -> o: a day kept at a post (held medic or keeper, or their cover): the parts until evening at the post's own work, never a roll
//   - objDeferChore(o, hx, hy) -> o: a trip given up for the day (the medicine errand deferred, the danger read's defer, a tighten that cannot shrink): the parts until evening, as objPostChore, at the chore Haven is short of (objShortChore), never a roll
//   - objShortChore() -> 'build'|'cook'|'fire': the bins when Haven is building them, the racks when fresh food is in and nobody is at them (work food on), else the fire
//   - objTightenTile(rid, o, hx, hy) -> {x, y}: a tightened trip's one step out: the best near ground the person knows (villager-brain vbrainNearBest), else the step the way they were heading
//   - objPostCovering(vid) -> {day, post, for} | null: today's cover this person agreed to
//   - objPostLeft(rid, post) -> undefined: a day out from the post, counted and said once a spell where Haven would know; the one a medic leaves hurt remembers it
//   - objPostHeld(rid) -> undefined: a held day ends the spell
//   - objPostClock() -> number: the turn (day*4 + part) a post decision belongs to; the line and the count wait for the departure in that turn (objDepart)
//   - objAwayStep(rid, node, away, hx, hy)
//   - tripBackWord(at) -> 'by dusk' | 'late tonight' | 'by midday tomorrow' | 'in three days': when a trip's last part (day * 4 + part) is out
//   - tripSaid(vid, obj) -> {at, said}|null: when they expect to be back from the trip they planned, in their own way of saying it
//   - objFooting(vid, x, y, away) -> wound | null: a fall on the trip's own ground (sense review 2026-12-17 #13; replaces villageLives' wound roll)
//   - villagerMishap(vid, dmg, how) -> health left: a trip wound through hurtVillager, with leech and field surgery when the bearer is beside them
//   - objAskCompanion(vid, obj, hx, hy, opts)
//   - objCommitGuardOffer(cid, offer)
//   - objRallyFreshRaid(vid)
//   - objTick()
//   - objHealGate(vid, obj, hx, hy, playerAtHaven)
//   - objAccrueDutyPractice(vid, task)
//   - objOnExploreReturn(vid)
//   - objOnHuntReturn(vid)
//   - objOnTeachLesson(vid, lesson)
//   - medSupplyOn() / medSupplyNotice(vid, nx, ny) / medSupplyCandidate(vid, hx, hy, maxD, goal) (MEDSUPPLY=1 opt-in)
//   - medDepartOn() / medDepartFate(vid, o, gate, dg, voice) / medDepartDefer(...) / medDepartMaybeDepart(...) (MEDDEPART=1 + MEDSUPPLY=1 opt-in)
// rules:
//   - duty_objective_practice: DUTY-aligned teach/patrol/scout/hunt accrue one villagerPractice rep on real objective completion (lesson.taught / explore return / hunt return that was not an empty-tile drop) — never writes assignTask; honor objDisableDutyPractice failing control (code: objAccrueDutyPractice, objOnTeachLesson, objOnExploreReturn, objOnHuntReturn, VILLAGER-BRAIN OVE-74)
//   - post_is_weighed: below a low pantry belief the Haven medic or garden keeper weighs the trip in mind (its parts x their expected return) against the work waiting at the post that they know of (patients seen at Haven or due back while they are out: a fever they see or a hurt past the heal gate costs that patient's day of work food; beds they sowed or worked: the wild's daily take of a ripe bed, the weeds' daily loss, an empty bed's kcal per bed-day), times their care (1 - selfishness, plus the bond with a patient); they stay when care x loss >= gain unless someone at Haven other than the player, not already covering, sick or hurt, can do it and says yes (a bond of 50+ with the one asking or the one left, or warm or gentle), who then keeps the post that day instead of their own work; a starving Haven (belief under hungerShare.emptyDays) sends them anyway; above low nothing changes; one line where Haven would know (agent decision 2026-12-25) (code: objPostRead, objPostCoverFor, objPostLeft, objMaybeDepart, medicDutyTick, gardenKeeperTurn)
//   - objectives_drive_departures: npcNodeTravel's old dice triggers are replaced by objMaybeDepart (code: villager-objectives.js)
//   - midday_repick_event_only: idle/done mid-day objPick runs only via objRefreshPick when commit day/part is stale or a perception flag fired; dawn force-refreshes; with work food on, a villager home with the job done and daylight left (dayPart < 3) takes up the next job (code: objRefreshPick, objTick, VILLAGER-BRAIN seam 9)
//   - work_food_picks: with work food on, the food trip (gather/hunt/fish by foodRoleLean and havenFoodNeed), cooking at home and building the bins are objPick candidates; the hall meal is one sitting a day; the departure carries the trip role (code: objPick, objDepart, objTick; foodStore.js foodWorkPick, homeCookDay, storageBuildWork)
//   - work_food_labour: with work food on, the hall meal is at dusk or night; a forager is out the rest of the day; a food trip walks foodReach and a hunter seeks ground where they saw game; a water run takes a part per tile; as Haven runs short of food the side chores, visits, seeking, exploring and hauling give way; who guards a forager gathers too (code: objPick, objAskCompanion, objCommitGuardOffer; foodStore.js foodReach, havenFoodNeed)
//   - night_departure_ban: nobody sets out at night, hard rule kept from base (code: villager-objectives.js)
//   - danger_gates_departure: every departure verdicts go / ask / tighten / defer via objDanger (code: villager-objectives.js)
//   - danger_heard_filtered: door, rally and safety all read danger through objDangerBelief — gossip counts only if this villager is in its heard list (code: villager-objectives.js, VILLAGER-BRAIN seam 4)
//   - resource_belief_filtered: food-security / FORAGE / WATER / village-resource favors read pantry+cistern through objResourceBelief — away/stale belief never uses live totals (code: villager-objectives.js, VILLAGER-BRAIN seam 4)
//   - heal_gates_departure: objective departures get the expedition 70-HP heal check (pharmacy -> healer -> sit-out, one verdict/villager/day); LEAVE is exempt from the sit-out (code: villager-objectives.js, game.js, departure heal gate 2026-10-13)
//   - return_names_are_honest: objective-return copy names the found one via _repName — a stranger descriptor ("A person, maybe 40s") is used whole, never its first word ("found A" read broken). (code: villager-objectives.js, travel lever r4 2026-10-12)
//   - bark_armor_teach: a villager WEARING bark armor teaches the player its recipe L1 on return (trust 15+, player at haven, once per teacher) — the snare-lesson pattern for the occupation lottery's armor. (code: villager-objectives.js, 2026-10-13)
//   - return_to_fight: a villager who fought a living world monster remembers the fight's tile, and only that villager may be offered a HUNT errand back to it (fresh memory, armed, in range, existing departure gates still apply). No villager is ever routed to a monster tile nobody fought on — knowledge gates the route, never a radar. (code: villager-objectives.js, game.js resolveWildMonsterEncounter, 2026-10-27)
//   - rally_guard: on a 'go'-verdict departure within 3 days of raid gossip, a protect/prove/lead villager at haven may volunteer as GUARD via objAskCompanion (rallyOnly) — the danger check alone would send the principal out solo. Same solo/HUNT exclusions and heal gates as the 'ask' path; rallyOnly commits the top volunteer via objCommitGuardOffer with no invite lottery (no new RNG — win-drives bit-identity). Ordinary 'ask' still uses npcInviteDecision. (code: villager-objectives.js, win-drives 2026-11-03)
//   - companion_no_cross_write: objAskCompanion never writes another villager's objective — ordinary asks advertise a GUARD offer and let npcInviteDecision (kind 'lure') accept or refuse; only on accept does objCommitGuardOffer write the companion's OWN objective. rallyOnly volunteers skip the lure lottery but still self-commit. (code: objAskCompanion, objCommitGuardOffer, VILLAGER-BRAIN Phase 4)
//   - companion_shared_score: door companion ranking uses companionScore / companionRank — same formula as party path and favor-company (code: objAskCompanion, companion-score.js, VILLAGER-BRAIN Phase 4)
//   - meddepart_committed_drive: MEDDEPART=1 (requires MEDSUPPLY=1) only — every MEDSUPPLY pick records exactly one fate (departed or the named gate that converted it: danger-ask/tighten/defer, companion, duty, align-override, heal-sitout, expedition, repick, dead); the errand is a committed drive (survives soft DUTY/EXPEDITION align overrides, high-commitment searchers depart despite tighten danger, high/mid depart solo at ask with no companion, all defer voiced at defer-level danger or duty/heal hard blocks) with bounded next-dawn retry (<=5 retry picks, <=5 dawns). Absent/=0 exact MEDSUPPLY-only behavior. (code: medDepartFate/Defer/MaybeDepart, sim-meddepart-b)
//   - medsupply_known_ruin: MEDSUPPLY=1 only — a villager who personally stood on a ruin/building tile remembers it; when sick are in the hall and the pharmacy holds no cure-kind doses, a non-duty ranging villager may be offered the search errand to THEIR known site, takes medicine from its loot, deposits it to the pharmacy on return (deposit-is-consent), empty sites reported to the hall once and never re-searched; one trip at a time until the searcher is home (ready/out/returning all block a second pick — the returning leg used to double-depart to the emptied ruin). Absent/=0 exact old behavior. (code: medSupplyNotice/Candidate/SearchAt, objReturnEffect medsupply, sim-medsupply-b, sim-meddedup-b)
// consumes:
//   - village.roster, village.away, village.nodePos, village.gossip
//   - npcNode, npcSetNode, npcInside, npcSetInside, npcTemper, npcGoal, npcNeeds
//   - npcRangeProfile, npcMaxDist (villager-agency.js), agencyState
//   - npcInviteDecision (betrayal.js) — companion accept/refuse arbiter
//   - workFoodOn, foodWorkPick, homeCookDay, storageBuildActive, storageBuildCfg, storageBuildWork, noteFoodBrought (foodStore.js)
//   - companionScore, companionRank (companion-score.js) — shared door ranking
/* VILLAGER OBJECTIVES — src/js/villager-objectives.js
 *
 * Steve (2026-10-08): "people don't ever seem to leave haven. They shouldn't
 * just move randomly, they should pursue objectives."
 *
 * The old npcNodeTravel departure logic was four dice triggers (hungry→forage
 * 0.35, escape→leave 0.15, bold→explore 0.12, curious 0.04) — in a fed village
 * the hunger trigger rarely fires and most of the roster sits. While away,
 * movement was pure random drift. This module replaces the departure decision
 * with OBJECTIVES and gives away-movement a target plus meander:
 *
 * 1. OBJECTIVES — each villager holds one: FORAGE, WATER, TRAPS, VISIT,
 *    HAVEN_CHORE, EXPLORE, REST, EAT, LEAVE (escape), HUNT (return-to-fight:
 *    back to a tile where that villager already fought a living monster).
 *    Re-picked at dawn and when idle. Outdoor kinds carry a target node
 *    and a tightness (max nodes out, max parts). Indoor kinds keep people
 *    home with real lives.
 * 2. DEPARTURE DANGER CHECK — before leaving: recent monster activity (from
 *    village gossip), rain, distance, temperament. GO / ASK (find a companion
 *    — both go, gossiped) / TIGHTEN (short nearby errand only) / DEFER (stay,
 *    take an indoor objective). Night never leaves (hard rule, kept).
 * 3. MOVEMENT WITH DRIFT — each part, step toward the target; 35% of the time
 *    step somewhere adjacent instead (meander → encounters). Co-location with
 *    another villager sometimes produces a seen-together beat.
 * 4. INDOOR vs OUTDOOR — indoor objectives (chores, rest, teach, socialize)
 *    hold villagers inside the hall; the objective generator still pushes
 *    people out because water/forage/traps can't be done inside.
 * 5. NOMADIC RANGE — npcRangeProfile/npcMaxDist (villager-agency.js): explorers
 *    range to 6 nodes, homebodies stay tight. The driven go farther (kept).
 * 6. HONESTY — departures/returns/asks are said (player present) and gossiped
 *    (departure). The base away/return machinery (pantry stocking on forage
 *    return, explorer news, escape) is preserved and extended, not replaced.
 *
 * Every part away costs hunger/energy through npcNeeds — the engine already
 * tracks it, this just charges it honestly.
 *
 * Self-attaching module. Load after villager-agency.js (uses npcRangeProfile,
 * npcMaxDist, agencyState; wraps npcNodeTravel after agencyTick).
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  // Errands that bring food home: what a keeper may leave the beds for.
  var POST_FOOD_KINDS = ['FORAGE', 'TRAPS', 'HUNT', 'FISH', 'HAUL'];
  // Near work a free medic takes (objTightenOrDefer shrinks these to one node).
  var POST_NEAR_KINDS = ['FORAGE', 'WATER', 'TRAPS'];
  var clampN = function (n) { return Math.max(0, Math.min(8, n)); }; // 9x9 world

  // AMBIENT VOICE POOLS (2026-10-16, sim-findings #394): the single-template
  // indoor beats (REST / EAT / HAVEN_CHORE fire|repair|cook|sweep, the teach-
  // less "finds" beat, the VISIT beat) each get 4 verb-phrase renderings.
  // Variant 0 is always the original line verbatim. Steve's voice: plain,
  // specific, human, no purple prose. Knowledge-gating is untouched — the
  // call sites keep their playerAtHaven gates; only the wording rotates.
  var AMBIENT_BEATS = {
    rest: [
      function (nm) { return `😴 ${nm} is sleeping by the fire.`; },
      function (nm) { return `😴 ${nm} is out by the fire, wrapped tight in their blanket, breathing slow.`; },
      function (nm) { return `😴 ${nm} claimed the warm spot by the fire. Dead asleep.`; },
      function (nm) { return `😴 ${nm} is asleep sitting up against the woodpile, chin on their chest.`; },
    ],
    eat: [
      function (nm) { return `🍲 ${nm} is eating by the fire — not talking, just eating.`; },
      function (nm) { return `🍲 ${nm} is hunched over their bowl by the fire, eating like it matters.`; },
      function (nm) { return `🍲 ${nm} eats quiet by the fire, scraping the bowl clean with their thumb.`; },
      // SHARING (sim-prosefix-b, #438): the old variant asserted private
      // eating ("Neither one is being shared") while the village runs
      // communal bowls (villageMeal, mealLog sittings, logSitting's
      // "lingered over the fire together"). Now it names today's company —
      // the ateWith vid stamped on the meal memory by logSitting, voiced
      // through displayName so strangers stay descriptors (knowledge
      // gating untouched) — and when nobody sat with them it says that
      // honestly instead of claiming a private bowl.
      function (nm, comp) { return comp
        ? `🍲 ${nm} eats with ${comp} — bowls side by side, talk low.`
        : `🍲 ${nm} eats by the fire, slow, watching the flames.`; },
    ],
    chore_fire: [
      function (nm) { return `${nm} is tending the fire, coaxing it steady.`; },
      function (nm) { return `${nm} is feeding the fire one stick at a time, watching the flame take.`; },
      function (nm) { return `${nm} is down by the firepit, nudging coals back into the middle.`; },
      function (nm) { return `${nm} is crouched over the embers, blowing soft, one hand blocking the draft.`; },
    ],
    chore_repair: [
      function (nm) { return `${nm} is mending something by the door — patient work.`; },
      function (nm) { return `${nm} is stitching a tear shut by the door light, squinting at every stitch.`; },
      function (nm) { return `${nm} is patching a seam with a scrap of cloth, knot after careful knot.`; },
      function (nm) { return `${nm} sits by the door re-lacing a strap, testing each pull before the next.`; },
    ],
    chore_cook: [
      function (nm) { return `${nm} is working the cookpot, tasting, adjusting.`; },
      function (nm) { return `${nm} is at the cookpot, tasting off the spoon, frowning, adding a pinch of something.`; },
      function (nm) { return `${nm} is stirring the pot slow, fishing out a bone to check the meat.`; },
      function (nm) { return `${nm} is over the cookpot, blowing on a spoonful before it goes back in.`; },
    ],
    chore_sweep: [
      function (nm) { return `${nm} is sweeping the hall. Someone has to.`; },
      function (nm) { return `${nm} is sweeping ash and grit out through the door, steady strokes.`; },
      function (nm) { return `${nm} is working the broom along the hall floor, slow and thorough.`; },
      function (nm) { return `${nm} is sweeping the corners out, muttering at the dust.`; },
    ],
    finds: [
      function (nm) { return `📖 ${nm} is going over their finds, re-tying the bundle.`; },
      function (nm) { return `📖 ${nm} is sorting their finds, setting each one in its place before the bundle gets tied.`; },
      function (nm) { return `📖 ${nm} has their finds spread out on a cloth, re-tying the bundle tighter.`; },
      function (nm) { return `📖 ${nm} is re-packing the bundle, checking each thing twice before it goes back in.`; },
    ],
    visit: [
      function (nm, t2) { return `💬 ${nm} is sitting with ${t2}, talking low. Not business. Just people.`; },
      function (nm, t2) { return `💬 ${nm} and ${t2} are hunched over the fire together, voices too low to catch.`; },
      function (nm, t2) { return `💬 ${nm} is with ${t2}, talking the way people do when nobody else is listening.`; },
      function (nm, t2) { return `💬 ${nm} has ${t2}'s ear — quiet talk, the kind that doesn't need an audience.`; },
    ],
    // mend: the sick-recovery line in game.js (sick tick). Variant 0 is the
    // original verbatim. The `of` slot keeps the knowledge gate: the true
    // disease name only when the village knows it, else 'the fever'.
    mend: [
      function (nm, of) { return `🤒 ${nm} is on the mend — ${of} broke.`; },
      function (nm, of) { return `🤒 ${nm} made it through the worst of it — ${of} finally broke.`; },
      function (nm, of) { return `🤒 ${nm} is sitting up again. Whatever ${of} was, it let go.`; },
      function (nm, of) { return `🤒 ${nm} is back on their feet — ${of} ran its course.`; },
    ],
    // grief: the death-beat coda in game.js (starvation / wound / sickness
    // lines). Deaths name the loss in the cause tail (the `tail` slot); the
    // coda is the village's grief — never a headcount (the old 'The village
    // is N now.' blank, death-liturgy 2026-10-21). Steve's voice: plain,
    // specific, human, no purple prose. Variant 0 is the canonical line.
    grief: [
      function (nm, tail) { return `💀 ${nm}${tail} Somebody keeps looking at the door, like they're still going to walk in.`; },
      function (nm, tail) { return `💀 ${nm}${tail} Nobody eats much tonight. The pot stays full and nobody touches it.`; },
      function (nm, tail) { return `💀 ${nm}${tail} Somebody's sleeping-roll stays rolled out. Nobody puts it away.`; },
      function (nm, tail) { return `💀 ${nm}${tail} The talk dies fast around the fire. Nobody has the words yet.`; },
    ],
  };

  // FOOTING (sense review 2026-12-17 #13; Steve 2026-12-17: "very few
  // things in this should be dice driven"). A fall is the trip's own ground
  // meeting the walker: open ground (meadow, trail, street, plaza, Haven)
  // never throws anyone; roots and grove litter a little; wet rock, rubble
  // and broken floors more; bog and thorn-thicket most. The dark doubles it.
  // A bold walker keeps going where a careful one slows down; a practised
  // field hand keeps their feet. The strain of bad ground builds with every
  // step and spends itself in one fall: no roll decides whether anyone is
  // hurt, only where they walked, when, and who they are.
  var FOOTING = { forest_floor: 1, grove: 1, creek: 2, ruin: 2, building: 2, wetland: 3, thicket: 3 };
  var FOOT_WORD = { forest_floor: 'roots on the forest floor', grove: 'roots in the grove', creek: 'wet rock at the creek', ruin: 'loose rubble in the ruin', building: 'a rotten floor', wetland: 'the bog', thicket: 'the thorn-thicket' };
  var FALL_AT = 500; // strain one fall spends: a daily walker on wet rock falls about once in two months
  var DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];

  var methods = {

    // ---------- AMBIENT VOICE ----------
    // ambientPick (2026-10-16, sim-findings #394): deterministic variant
    // rotation for the single-template indoor beats and the sick-recovery
    // line. A pure function of (villager id, key, day) via _hashStr — NEVER
    // R(): the ambient block draws RNG (findings #263/#264) and any
    // draw-count change shifts downstream sims and breaks the det-gate.
    ambientPick(vid, key, n) {
      var d = 0;
      try { d = (this.state.scholar || {}).day || 0; } catch (e) {}
      return this._hashStr(String(vid) + '|' + String(key) + '|' + d) % n;
    },
    // ambientBeats: the voice pools (module-scope AMBIENT_BEATS).
    ambientBeats() { return AMBIENT_BEATS; },
    // eatBeatLine (sim-prosefix-b, #438): the EAT beat voices today's
    // company honestly. Two sources, in order: (1) today's 'ate with' meal
    // memory (carrying the ateWith vid from logSitting) — present when the
    // linger already wrote it; (2) who's at the hall eating RIGHT NOW —
    // fellow EAT-objective holders are indoor at the hall this part
    // (objPick sets state 'indoor'; the beat fires in the same tick).
    // Without company it renders the honest quiet, never the old
    // private-bowl assertion. The companion goes through displayName
    // (strangers stay descriptors — knowledge gating untouched).
    // Deterministic given state: no RNG draws.
    eatBeatLine(rid, nm) {
      var comp = null;
      try {
        var mem = (((this.state || {}).village || {}).memory || {})[rid] || [];
        var day = ((this.state || {}).scholar || {}).day || 0;
        for (var i = mem.length - 1; i >= 0; i--) {
          var e = mem[i];
          if (e && e.t === 'meal' && e.day === day && e.ateWith) {
            try { comp = this.displayName(e.ateWith); } catch (e2) { comp = null; }
            break;
          }
        }
        if (!comp && typeof this.objState === 'function') {
          var os = this.objState();
          for (var vid in os) {
            if (vid === rid) continue;
            var o = os[vid];
            if (o && o.kind === 'EAT' && o.state === 'indoor') {
              try { comp = this.displayName(vid); } catch (e3) { comp = null; }
              if (comp) break;
            }
          }
        }
      } catch (e4) { comp = null; }
      try { return this.ambientLine('eat', rid, nm, comp); } catch (e5) { return null; }
    },
    // ambientLine: render one beat's current variant. Returns null for an
    // unknown key so the chore branch keeps its old "unknown chore = silent"
    // behavior. Never throws — voice must not break the tick. Call sites
    // null-guard before say (never print "null").
    ambientLine(key, vid, nm, arg) {
      var pool = null;
      try { pool = (this.ambientBeats() || {})[key]; } catch (e) {}
      if (!pool || !pool.length) return null;
      var i = 0;
      try { i = this.ambientPick(vid, key, pool.length); } catch (e) {}
      try { return pool[i](nm, arg); } catch (e) { return null; }
    },
    // griefLine (death-liturgy 2026-10-21): render a death beat — the cause
    // tail names the loss (nm is already knowledge-gated through displayName
    // at the call site), the pool renders the village's grief. Never returns
    // null: variant 0 is the canonical line, so even a broken pool keeps the
    // beat. Rotation is the pure (vid, day) ambientPick — never R().
    griefLine(vid, nm, causeTail) {
      var line = `💀 ${nm}${causeTail} Somebody keeps looking at the door, like they're still going to walk in.`;
      try {
        var pool = null;
        try { pool = (this.ambientBeats() || {})['grief']; } catch (e0) {}
        if (pool && pool.length >= 3) {
          var i = 0;
          try { i = this.ambientPick(vid, 'grief', pool.length); } catch (e1) {}
          line = pool[i](nm, causeTail);
        }
      } catch (e2) {}
      return line;
    },

    // ---------- STATE ----------
    objState() {
      var v = this.state.village;
      v.objectives = v.objectives || {};
      return v.objectives;
    },
    // objDist: trip distance in STEPS (chebyshev). The world moves
    // 8-directionally — a diagonal is one step, not two. Tightness, range,
    // and danger all speak steps.
    objDist(ax, ay, bx, by) {
      return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
    },
    objOf(vid) {
      var o = this.objState();
      if (!o[vid]) o[vid] = { kind: 'idle', state: 'idle' };
      return o[vid];
    },


    // ---------- MEDSUPPLY (sim-medsupply-b, opt-in MEDSUPPLY=1) ----------
    // Medicine supply: medbehind proved zero doses anywhere on the
    // fragile substrate — ruin medicine exists (8% cabinet, one home
    // ruin) but only the scholar ever searches ruins, and competent
    // never brings a dose home. This lever gives villagers the errand
    // a person would take: fever in the hall, pharmacy empty, a ruin
    // THEY have stood in — go search its cupboards for medicine and
    // deposit what they find. Perception throughout: site memory is
    // personal (stood there), sick/pharmacy are read at Haven, the
    // searched-empty report is hall talk from a returner. Absent/=0:
    // no writes, no candidate, no RNG, no voice — exact old behavior.
    medSupplyOn() {
      try { return typeof process !== 'undefined' && process.env && process.env.MEDSUPPLY === '1'; } catch (e) { return false; }
    },
    // ---------- MEDDEPART (sim-meddepart-b, opt-in MEDDEPART=1) ----------
    // Departure conversion: medsupply picks died silently at the
    // door (1/18 departed) and the corpus never said which gate.
    // MEDDEPART instruments every pick's fate and makes the errand
    // a committed drive: soft align overrides cannot eat it,
    // committed searchers walk despite tighten-level danger,
    // deferrals are voiced truthfully with bounded dawn retry.
    // Requires MEDSUPPLY=1; absent/=0 exact MEDSUPPLY-only behavior.
    medDepartOn() {
      try { return this.medSupplyOn() && typeof process !== 'undefined' && process.env && process.env.MEDDEPART === '1'; } catch (e) { return false; }
    },
    medDepartStats() {
      var v = this.state.village;
      if (!v.medDepartStats) v.medDepartStats = { picks: 0, fates: [], byGate: {}, alignProtected: 0, retries: 0, deferVoices: 0 };
      return v.medDepartStats;
    },
    // Commitment tier mirrors candidate weights: high = heal goal
    // or medic-eligible, mid = feed/protect, low = else.
    medDepartTier(vid) {
      var goal = null;
      try { goal = this.npcGoal(vid); } catch (e) {}
      try { if (goal === 'heal' || (this.isMedicDutyEligible && this.isMedicDutyEligible(vid))) return 'high'; } catch (e) {}
      if (goal === 'feed' || goal === 'protect') return 'mid';
      return 'low';
    },
    // Exactly one fate per pick. Returns the record or null when
    // flag off / no pick / fate already recorded (departed picks
    // keep their fate through search/return/expedition noise).
    medDepartFate(vid, o, gate, dg, voice) {
      if (!this.medDepartOn() || !o || !o.medPickId || o.medFate) return null;
      o.medFate = gate;
      var nm = 'Someone';
      try { nm = this.displayName(vid); } catch (e) {}
      var rec = { pickId: o.medPickId, gate: gate, day: this.medSupplyDay(), vid: vid, name: nm,
        x: o.medSite ? o.medSite.x : o.tx, y: o.medSite ? o.medSite.y : o.ty,
        tier: this.medDepartTier(vid),
        dangerScore: dg && typeof dg.score === 'number' ? dg.score : null,
        dangerVerdict: dg && dg.verdict ? dg.verdict : null,
        attempts: o.medAttempts || 0, voice: voice || null };
      try {
        var st = this.medDepartStats();
        st.fates.push(rec);
        st.byGate[gate] = (st.byGate[gate] || 0) + 1;
      } catch (e) {}
      return rec;
    },
    // Truthful deferral voice: only facts perceived at Haven —
    // sick in the hall (seen), pharmacy bare (candidate gate),
    // and the gate in plain words. No unperceived monster named.
    medDepartVoice(vid, gate) {
      var v = this.state.village || {};
      var sickOthers = Object.keys(v.sick || {}).filter(function (id) { return id !== vid; });
      var who = 'sick kin';
      if (sickOthers.length) {
        try { who = this.displayName(sickOthers[0]).split(' ')[0] + (sickOthers.length > 1 ? ' and ' + (sickOthers.length - 1) + ' more' : ''); } catch (e) {}
      }
      var why = {
        'danger-ask': 'no one can walk with me and the road is not safe alone today',
        'danger-tighten': 'the road is too dangerous today',
        'danger-defer': 'the road is far too dangerous today — nobody walks into that',
        'companion': 'the one who would walk with me is in no shape to go',
        'duty': 'the duty holds me here with the sick',
        'heal-sitout': 'I am in no shape to walk it today',
        'align-override': 'the hall needs me on other work today',
      }[gate] || 'I cannot go today';
      var nm = 'Someone';
      try { nm = this.displayName(vid); } catch (e) {}
      return nm + ' stays from the medicine errand — ' + who + ' sick in the hall and the pharmacy bare, but ' + why + '. "I have not forgotten. I will try again at dawn."';
    },
    // Defer a pick at a named gate: fate + voice + bounded retry,
    // then the same indoor-chore conversion the door always did.
    medDepartDefer(vid, o, hx, hy, gate, dg, playerAtHaven) {
      var voice = this.medDepartVoice(vid, gate);
      this.medDepartFate(vid, o, gate, dg, voice);
      try {
        var st = this.medDepartStats(); st.deferVoices++;
        var v = this.state.village;
        v.medDepartRetry = v.medDepartRetry || {};
        var attempts = o.medAttempts || 0;
        if (attempts < 5 && o.medSite) {
          v.medDepartRetry[vid] = { x: o.medSite.x, y: o.medSite.y, attempts: attempts,
            deferDay: this.medSupplyDay(), nextDay: this.medSupplyDay() + 1,
            expiresDay: this.medSupplyDay() + 5 };
        } else if (v.medDepartRetry[vid]) delete v.medDepartRetry[vid];
      } catch (e) {}
      if (playerAtHaven) { try { this.say(voice); } catch (e) {} }
      return this.objDeferChore(o, hx, hy);
    },
    // Align guard for finishLottery: 'protected' (soft override
    // skipped), 'converted' (hard override converted + fate +
    // voiced deferral), 'pass' (not a MEDDEPART pick).
    medDepartAlignGuard(vid, obj, hx, hy) {
      if (!this.medDepartOn() || !obj || obj.kind !== 'MEDSUPPLY' || !obj.medPickId) return 'pass';
      var log = null;
      try { log = this.vbrainLastLog ? this.vbrainLastLog(vid) : null; } catch (e) {}
      var ov = log && log.override;
      if (ov === 'duty_top_score' || ov === 'expedition_hash') {
        try { this.medDepartStats().alignProtected++; } catch (e) {}
        return 'protected';
      }
      if (typeof this.vbrainAlignObjective === 'function')
        obj = this.vbrainAlignObjective(vid, obj, hx, hy) || obj;
      if (obj.kind !== 'MEDSUPPLY') {
        var pah = false;
        try { pah = (this.map.px === hx && this.map.py === hy); } catch (e) {}
        this.medDepartDefer(vid, obj, hx, hy, 'align-override', null, pah);
        return 'converted';
      }
      return 'pass';
    },
    // Committed-drive departure decision for a ready MEDSUPPLY
    // objective under MEDDEPART. Every exit departs or defers at
    // a named gate — no silent conversion.
    medDepartMaybeDepart(rid, o, hx, hy, playerAtHaven) {
      var self = this;
      var departSolo = function (dg) {
        var ok = false;
        try { ok = !!self.objDepart(rid, o, hx, hy, playerAtHaven); } catch (e) {}
        if (!ok && o.kind === 'MEDSUPPLY' && o.state === 'ready')
          self.medDepartDefer(rid, o, hx, hy, 'heal-sitout', dg, playerAtHaven);
        return ok;
      };
      var departWith = function (cid, dg) {
        var co = self.objOf(cid);
        var ridOk = self.objHealGate(rid, o, hx, hy, playerAtHaven);
        if (!ridOk) { self.medDepartDefer(rid, o, hx, hy, 'heal-sitout', dg, playerAtHaven); return false; }
        var cidOk = self.objHealGate(cid, co, hx, hy, playerAtHaven);
        if (!cidOk) return null; // companion sit-out: caller decides by tier
        self.objDepart(rid, o, hx, hy, playerAtHaven);
        self.objDepart(cid, co, hx, hy, playerAtHaven);
        try { self.bumpTrust(rid, 1, 'they walk out with me'); self.bumpTrust(cid, 1, 'heading out together'); } catch (e) {}
        return true;
      };
      // Duty hard block: the camp healer stays with the sick.
      try {
        if (this.medicDutyHolder && this.medicDutyHolder() === rid) {
          this.medDepartDefer(rid, o, hx, hy, 'duty', null, playerAtHaven);
          try { var vv = this.state.village; vv.medicDutyBlocked = (vv.medicDutyBlocked || 0) + 1; } catch (e) {}
          return;
        }
      } catch (e) {}
      var dg = this.objDanger(rid, o.tx, o.ty, hx, hy);
      var tier = this.medDepartTier(rid);
      if (dg.verdict === 'go') {
        var rgCid = null;
        if (!o.solo) {
          try { rgCid = this.objAskCompanion(rid, o, hx, hy, { rallyOnly: true }); } catch (e) { rgCid = null; }
        }
        if (rgCid) {
          var rg = departWith(rgCid, dg);
          if (rg === null) departSolo(dg); // rally companion sat out: errand still goes
        } else departSolo(dg);
      } else if (dg.verdict === 'ask') {
        var cid = o.solo ? null : this.objAskCompanion(rid, o, hx, hy);
        if (cid) {
          var dw = departWith(cid, dg);
          if (dw === null) {
            if (tier === 'low') this.medDepartDefer(rid, o, hx, hy, 'companion', dg, playerAtHaven);
            else departSolo(dg);
          }
        } else if (tier === 'low') {
          this.medDepartDefer(rid, o, hx, hy, 'danger-ask', dg, playerAtHaven);
        } else departSolo(dg); // committed: fever in the hall, walk it alone
      } else if (dg.verdict === 'tighten') {
        if (tier === 'high') departSolo(dg); // most committed walk despite tighten
        else this.medDepartDefer(rid, o, hx, hy, 'danger-tighten', dg, playerAtHaven);
      } else {
        this.medDepartDefer(rid, o, hx, hy, 'danger-defer', dg, playerAtHaven);
      }
    },
    medSupplyStats() {
      var v = this.state.village;
      if (!v.medSupplyStats) v.medSupplyStats = { notices: 0, picks: 0, departs: 0, searches: 0, emptySearches: 0, bottlesFound: 0, dosesFound: 0, deposits: 0, dosesDeposited: 0, byKind: {}, events: [] };
      return v.medSupplyStats;
    },
    medSupplyDay() { try { return (this.state.scholar || {}).day || 0; } catch (e) { return 0; } },
    // Notice: standing on a ruin/building tile, they know the place.
    // Called from the walker step (mapmemNoticeNode moment). Flag-on
    // only; records once per site per villager.
    medSupplyNotice(vid, nx, ny) {
      if (!this.medSupplyOn() || !vid || vid === this.villagerId) return null;
      var t = null;
      try { t = this.tileAt ? this.tileAt(nx, ny) : null; } catch (e) {}
      if (!t || (t.type !== 'ruin' && t.type !== 'building')) return null;
      var v = this.state.village;
      v.medSupplyKnown = v.medSupplyKnown || {};
      var list = v.medSupplyKnown[vid] || (v.medSupplyKnown[vid] = []);
      for (var i = 0; i < list.length; i++) if (list[i].x === nx && list[i].y === ny) return list[i];
      var entry = { x: nx, y: ny, day: this.medSupplyDay(), type: t.type };
      list.push(entry);
      try { this.medSupplyStats().notices++; } catch (e) {}
      return entry;
    },
    // Pharmacy cure-kind doses as perceived at Haven (read as-is;
    // never stashState() creation from a candidate read).
    medSupplyPharmacyCureDoses() {
      var v = this.state.village || {};
      var meds = ((v.stash || {}).medicine) || [];
      var cure = { antibiotics: 1, antiparasitic: 1, antimalarial: 1 };
      var n = 0;
      for (var i = 0; i < meds.length; i++) if (meds[i] && cure[meds[i].medType]) n += (meds[i].doses || 0);
      return n;
    },
    // Candidate offer for objPick, or null. All gates perceived at
    // Haven; site from the searcher's OWN memory only.
    medSupplyCandidate(vid, hx, hy, maxD, goal) {
      if (!this.medSupplyOn() || !vid || vid === this.villagerId) return null;
      var v = this.state.village || {};
      if ((v.sick || {})[vid]) return null; // the feverish stay home
      var sickOthers = Object.keys(v.sick || {}).filter(function (id) { return id !== vid; });
      if (!sickOthers.length) return null;
      if (this.medSupplyPharmacyCureDoses() > 0) return null; // stocked: no redundant trip
      try { if (this.medicDutyHolder && this.medicDutyHolder() === vid) return null; } catch (e) {}
      // One trip at a time, until the searcher is HOME: a departure
      // is voiced at Haven and the hall knows they have not come
      // back yet. 'returning' must block too (sim-meddedup-b): the
      // searched site and the pharmacy deposit register only on
      // return, so a second villager who knows the same ruin was
      // offered the errand on the returning leg and searched the
      // emptied ruin. A dead holder blocks nobody forever.
      var objs = v.objectives || {};
      for (var oid in objs) {
        if (oid === vid) continue;
        var oo = objs[oid];
        if (oo && oo.kind === 'MEDSUPPLY' && (oo.state === 'ready' || oo.state === 'out' || oo.state === 'returning')) {
          var holderDead = false;
          try { holderDead = !!(this.vpOf && this.vpOf(oid) && this.vpOf(oid).dead); } catch (e) {}
          if (!holderDead) return null;
        }
      }
      var known = ((v.medSupplyKnown || {})[vid]) || [];
      if (!known.length) return null;
      var searched = v.medSupplySearched || {};
      var best = null, bestDist = 1e9;
      for (var i = 0; i < known.length; i++) {
        var site = known[i];
        if (!site || searched[site.x + ',' + site.y]) continue;
        var d = this.objDist(site.x, site.y, hx, hy);
        if (d < 1 || d > maxD) continue;
        if (d < bestDist) { bestDist = d; best = site; }
      }
      if (!best) return null;
      var w = 2.5;
      try {
        if (goal === 'heal' || (this.isMedicDutyEligible && this.isMedicDutyEligible(vid))) w = 4.5;
        else if (goal === 'feed' || goal === 'protect') w = 3.5;
      } catch (e) {}
      var retry = false;
      if (this.medDepartOn()) {
        // Bounded next-dawn retry priority: a deferred searcher
        // re-bids for THEIR site at weight 9 while the need stands
        // (all candidate gates above re-checked this dawn).
        try {
          var rt = ((v.medDepartRetry || {})[vid]) || null;
          if (rt) {
            var today = this.medSupplyDay();
            if (today > rt.expiresDay || (rt.attempts || 0) >= 5) {
              delete v.medDepartRetry[vid];
            } else if (today >= rt.nextDay && !searched[rt.x + ',' + rt.y]) {
              for (var ri = 0; ri < known.length; ri++) {
                if (known[ri].x === rt.x && known[ri].y === rt.y) {
                  var rd = this.objDist(rt.x, rt.y, hx, hy);
                  if (rd >= 1 && rd <= maxD) { best = known[ri]; bestDist = rd; retry = true; }
                  break;
                }
              }
            }
          }
        } catch (e) {}
        if (retry) w = 9;
      }
      return { kind: 'MEDSUPPLY', w: w, site: { x: best.x, y: best.y, day: best.day, type: best.type }, dist: bestDist, sickN: sickOthers.length, retry: retry };
    },
    medSupplyFromSite(vid, hx, hy, o, cand) {
      o.purpose = 'medsupply'; o.state = 'ready'; o.indoor = false;
      o.tx = cand.site.x; o.ty = cand.site.y;
      o.medSite = { x: cand.site.x, y: cand.site.y, knownDay: cand.site.day, type: cand.site.type };
      o.medCarried = null; o.medSearched = false;
      var d = this.objDist(hx, hy, cand.site.x, cand.site.y);
      o.tightness = Math.max(1, d);
      o.partsLeft = 2 * d + 3;
      o.targetVid = null; o.companion = null;
      o.medPickId = null; o.medFate = null; o.medAttempts = 0;
      try {
        var st = this.medSupplyStats(); st.picks++;
        st.events.push({ ev: 'pick', day: this.medSupplyDay(), vid: vid, x: cand.site.x, y: cand.site.y, knownDay: cand.site.day, sickN: cand.sickN });
      } catch (e) {}
      if (this.medDepartOn()) {
        try {
          var dst = this.medDepartStats();
          dst.picks++;
          o.medPickId = dst.picks;
          var v2 = this.state.village;
          var rt2 = ((v2.medDepartRetry || {})[vid]) || null;
          if (cand.retry && rt2 && rt2.x === cand.site.x && rt2.y === cand.site.y) {
            rt2.attempts = (rt2.attempts || 0) + 1;
            o.medAttempts = rt2.attempts;
            dst.retries++;
            if (rt2.attempts >= 5) delete v2.medDepartRetry[vid]; // bound: <=5 retry picks
          }
        } catch (e) {}
      }
      return o;
    },
    // Search on arrival: medicine entries out of the tile's loot,
    // cans/gear left where they lie. Honest empty when none.
    medSupplySearchAt(vid) {
      if (!this.medSupplyOn()) return null;
      var o = this.objOf(vid);
      if (!o || o.kind !== 'MEDSUPPLY' || o.medSearched) return null;
      o.medSearched = true;
      var t = null;
      try { t = this.tileAt ? this.tileAt(o.tx, o.ty) : null; } catch (e) {}
      var loot = (t && t.loot) || [];
      var lootMedDoses = 0, taken = [], kept = [];
      for (var i = 0; i < loot.length; i++) {
        var item = null;
        try { item = this.scavengeItem ? this.scavengeItem(loot[i]) : null; } catch (e) {}
        if (item && item.medType) {
          lootMedDoses += (item.doses || 2);
          taken.push({ itemId: loot[i], name: item.name, medType: item.medType, doses: item.doses || 2, kg: item.kg || 0.1 });
        } else kept.push(loot[i]);
      }
      if (t) t.loot = kept;
      // a ruin searched: practice for old_world_cache (tracks.json practice, Steve 2026-12-28)
      try { if (this.deedPractice) this.deedPractice(vid, 'ruin_search'); } catch (eP) { console.warn('[objectives] search practice', eP); }
      o.medCarried = taken;
      o.state = 'returning';
      try {
        var st = this.medSupplyStats();
        st.searches++;
        if (!taken.length) st.emptySearches++;
        st.bottlesFound += taken.length;
        var doses = taken.reduce(function (a, x) { return a + x.doses; }, 0);
        st.dosesFound += doses;
        for (var j = 0; j < taken.length; j++) st.byKind[taken[j].medType] = (st.byKind[taken[j].medType] || 0) + taken[j].doses;
        var nm = 'Someone'; try { nm = this.displayName(vid); } catch (e) {}
        st.events.push({ ev: 'search', day: this.medSupplyDay(), vid: vid, name: nm, x: o.tx, y: o.ty, knownDay: o.medSite ? o.medSite.knownDay : null, lootMedDoses: lootMedDoses, taken: taken.map(function (x) { return { itemId: x.itemId, medType: x.medType, doses: x.doses }; }) });
      } catch (e) {}
      return taken;
    },

    // OVE-74: one villagerPractice rep when DUTY-aligned objective work
    // really completes. Never writes assignTask. ASSIGN keeps practice on
    // resolveOneAssignment (skip when a standing assignment is present).
    // Failing control: objDisableDutyPractice.
    objAccrueDutyPractice(vid, task) {
      if (this.objDisableDutyPractice) return 0;
      if (!vid || !task) return 0;
      try {
        var asg = ((this.state.village || {}).assignments || {})[vid];
        if (asg && asg.task) return 0;
      } catch (e) {}
      var n = 0;
      try { n = this.villagerPractice ? this.villagerPractice(vid, task) : 0; }
      catch (e) { console.warn('[obj] duty practice', e); return 0; }
      try {
        var o = this.objOf(vid);
        if (o && o.practiceTask === task) o.practiceTask = null;
      } catch (e) {}
      return n;
    },

    // OVE-74: EXPLORE out-and-back completion (DUTY patrol/scout). Called
    // from the away-return explore branch in game.js.
    objOnExploreReturn(vid) {
      var practiced = 0;
      try {
        var o = this.objOf(vid);
        var pt = o && o.practiceTask;
        if (pt === 'patrol' || pt === 'scout') {
          practiced = this.objAccrueDutyPractice(vid, pt) || 0;
        }
        if (o) { o.state = 'done'; o.kind = 'idle'; }
      } catch (e) { console.warn('[obj] explore duty practice', e); }
      return practiced;
    },

    // OVE-74: HUNT return — practice only when the trip was not an
    // empty-tile quarry drop (objAwayStep marks huntEmptyDrop).
    objOnHuntReturn(vid) {
      var practiced = 0;
      try {
        var o = this.objOf(vid);
        if (o && o.practiceTask === 'hunt' && !o.huntEmptyDrop) {
          practiced = this.objAccrueDutyPractice(vid, 'hunt') || 0;
        } else if (o && o.practiceTask === 'hunt' && o.huntEmptyDrop) {
          o.practiceTask = null;
        }
        if (o) { o.state = 'done'; o.kind = 'idle'; o.huntEmptyDrop = false; }
      } catch (e) { console.warn('[obj] hunt duty practice', e); }
      return practiced;
    },

    // OVE-74: HAVEN_CHORE teach when a real lesson landed (lesson.taught).
    objOnTeachLesson(vid, lesson) {
      if (!(lesson && lesson.taught)) return 0;
      var practiced = 0;
      try {
        var o = this.objOf(vid);
        if (o && o.practiceTask === 'teach') {
          practiced = this.objAccrueDutyPractice(vid, 'teach') || 0;
        }
      } catch (e) { console.warn('[obj] teach duty practice', e); }
      return practiced;
    },

    // Hard body gates that must interrupt a settled mid-day lead (escape /
    // rest / eat). These are emergencies inside the one pass (VILLAGER-BRAIN
    // §5), not a lottery re-roll — but they still enter through objPick so the
    // gate log + commit stay coherent.
    objNeedsEmergencyPick(vid) {
      try {
        var goal = null;
        try { goal = this.npcGoal(vid); } catch (e) {}
        if (goal === 'escape') return true;
        var n = {};
        try { n = this.npcNeeds(vid) || {}; } catch (e) {}
        if ((n.energy || 70) < 35) return true;
        if ((n.hunger || 0) > 55) {
          var pantry = 0;
          try { pantry = this.pantryKcalLive(this.state.village); } catch (e) {}
          if (pantry > 500) return true;
        }
      } catch (e) {}
      return false;
    },

    // OVE-38 / Candidate B (seam 9): mid-day idle/done may call objPick only
    // when the dawn commitment's day/part is stale, a perception flag fired,
    // or an emergency body gate must interrupt. Dawn callers pass { dawn: true }.
    // Direct objPick stays available for tests/panels.
    objRefreshPick(vid, hx, hy, opts) {
      opts = opts || {};
      try {
        if (typeof this.vbrainOwnsDawn === 'function' && this.vbrainOwnsDawn() &&
            typeof this.vbrainShouldRefresh === 'function' &&
            !this.vbrainShouldRefresh(vid, opts) &&
            !this.objNeedsEmergencyPick(vid)) {
          return this.objOf(vid);
        }
      } catch (e) {}
      return this.objPick(vid, hx, hy);
    },

    // ---------- 1. OBJECTIVE PICKING ----------
    // Called at dawn (dayPart 0) and whenever a villager is idle at haven.
    objPick(vid, hx, hy) {
      var o = this.objOf(vid);
      // FRESH PICK (journey deepening r102): a new errand must not speak
      // the last errand's reason. The lottery sets o.goal/o.goalLine only
      // when the drawn candidate carries a goal boost, and every early
      // return (LEAVE/REST/EAT/SEEK/HAUL) sets no goal at all — so without
      // this reset an unboosted pick inherits the previous objective's
      // annotation and the departure line appends a stale goalLine. Same
      // class as the hunt/chore resets below.
      o.goal = null; o.goalLine = null;
      var v = this.state.village;
      var vp = {};
      try { vp = this.vpOf(vid) || {}; } catch (e) {}
      if (vp.dead) { o.kind = 'idle'; o.state = 'idle'; return o; }
      o.tightened = false; // fresh pick: not a danger-tightened trip
      o.huntMid = null; o.huntTx = null; o.huntTy = null; o.huntDay = null; // fresh pick: a stale hunt provenance must not linger on a new errand
      o.huntEmptyDrop = false; // OVE-74: fresh pick clears empty-tile hunt mark
      // MEDDEPART: a ready medicine pick overwritten by a fresh
      // pick (emergency/dawn refresh) or death records its fate —
      // never silently evaporates.
      try {
        if (this.medDepartOn && this.medDepartOn() && o.kind === 'MEDSUPPLY' && o.state === 'ready' && o.medPickId && !o.medFate)
          this.medDepartFate(vid, o, vp.dead ? 'dead' : 'repick', null, null);
      } catch (e) {}
      o.medSite = null; o.medCarried = null; o.medSearched = false; // MEDSUPPLY: fresh pick clears search provenance
      o.medPickId = null; o.medFate = null; o.medAttempts = 0; // MEDDEPART: fresh pick, no fate yet
      o.practiceTask = null; // OVE-74: DUTY stamp only via vbrainAlignObjective
      o.chore = null; // fresh pick: a stale chore label must not linger on
      // non-chore objectives (longsim agency 2026-10-11: census showed
      // VISIT/out(fire), GUARD/out(teach) — old chore tags on new errands)
      var n = {};
      try { n = this.npcNeeds(vid); } catch (e) {}
      var goal = null;
      try { goal = this.npcGoal(vid); } catch (e) {}
      // DORMANT MOTIVATIONS (rogue P1, audit Talk 2 P2-2): 'alone' villagers
      // deprioritize companions — the flag rides the objective into
      // objMaybeDepart (skips the companion ask) and objAskCompanion (never
      // picked as someone else's guard). Reads the GENERATED npcGoal —
      // unique-person law, no fixed-cast scripting.
      o.solo = (goal === 'alone');
      var temp = 'steady';
      try { temp = this.npcTemper(vid); } catch (e) {}
      var prof = 'forager';
      try { prof = this.npcRangeProfile(vid); } catch (e) {}
      var maxD = 1;
      try { maxD = Math.max(0, this.npcMaxDist(vid)); } catch (e) {}

      // the escape goal: they leave. Maybe for good. (kept from base)
      if (goal === 'escape') {
        o.kind = 'LEAVE'; o.purpose = 'leave'; o.state = 'ready';
        // they walk AWAY — a far node, not the haven doorstep. A day on the
        // road (4 parts), then they are gone for good: npcNodeTravel hands
        // them to membership's leave rule (leaverLands), never home again
        // and never a ghost on the roster (sense review 2026-12-17 #6).
        var ld = pick(DIRS8), ldist = 4 + Math.floor(R() * 3);
        o.tx = clampN(hx + ld[0] * ldist); o.ty = clampN(hy + ld[1] * ldist);
        o.tightness = 8; o.partsLeft = 4;
        o.indoor = false; o.targetVid = null; o.companion = null;
        // VILLAGER BRAIN (phase 1): gates still win, but they log through the
        // one dawn entry so the score log explains every pick.
        try { if (typeof this.vbrainLogGate === 'function') this.vbrainLogGate(vid, 'LEAVE', 'escape_goal', null); } catch (e) {}
        return o;
      }
      // body first: rest when spent
      if ((n.energy || 70) < 35) {
        o.kind = 'REST'; o.purpose = 'rest'; o.state = 'indoor';
        o.indoor = true; o.targetVid = null; o.companion = null;
        o.partsLeft = 2 + Math.floor(R() * 3);
        try { if (typeof this.vbrainLogGate === 'function') this.vbrainLogGate(vid, 'REST', 'low_energy', { energy: n.energy }); } catch (e) {}
        return o;
      }
      // Believed pantry/cistern (VILLAGER-BRAIN seam 4): at haven this
      // refreshes from what they see; while away it freezes at last-seen.
      // Never a live global read for an away/stale villager.
      var resBelief = null;
      try { resBelief = this.objResourceBelief ? this.objResourceBelief(vid) : null; } catch (e) {}
      var pantry = 0;
      if (resBelief && typeof resBelief.pantryKcal === 'number') pantry = resBelief.pantryKcal;
      else { try { pantry = this.pantryKcalLive(v); } catch (e) {} }
      // EAT — hungry and the pantry has food: go eat. Indoor, at the fire.
      // (meals-like-people 2026-10-08: hunger is a real need now, driven by
      // real individual meals in villageEats — the EAT objective is the
      // visible behavior: they go to the hall and eat, like people.)
      // A KEEPER'S OWN FOOD (foodStore.js, agent decision on Q25, 2026-12-16):
      // who keeps for themself eats from what they kept before the pot
      // (villagerMealDay), so a keeper holding a meal of their own does not
      // walk to the hall for Haven's pantry. Same 500 kcal line as the pantry.
      var ownMeal = false;
      try {
        if (this.ownStoreKcal && this.ownStoreKcal(vid) > 500) {
          var _kp = this.getPerson ? this.getPerson(vid) : null;
          var _kt = (v.trust && v.trust[vid] !== undefined) ? v.trust[vid] : 10;
          ownMeal = !(this.sharesThePot && _kp && this.sharesThePot(_kp, _kt));
        }
      } catch (eK) { console.warn('[obj] keeper own meal', eK); }
      // ONE SITTING A DAY (work food, 2026-12-17): who went to the hall and
      // ate today has had their meal; the day's food is drawn once (villagerMealDay),
      // so hunger does not send them back to the hall every part of the day
      // instead of to work. WORKFOOD=0 keeps the old loop.
      var _eatToday = 0;
      try { _eatToday = (this.state.scholar || {}).day || 0; } catch (eD) { console.warn('[obj] eat day', eD); }
      var _wfEat = !!(this.workFoodOn && this.workFoodOn());
      var _ateOnce = _wfEat && o.eatDay === _eatToday;
      // THE EVENING SITTING (work food, 2026-12-17): a meal takes an hour,
      // not a quarter of the day. The hungry sit down at the hall at dusk or
      // night, after the day's work; by daylight they go to their work.
      var _eatHour = !_wfEat || (this.dayPart || 0) >= 2;
      if ((n.hunger || 0) > 55 && pantry > 500 && !ownMeal && !_ateOnce && _eatHour) {
        o.eatDay = _eatToday;
        o.kind = 'EAT'; o.purpose = 'eat'; o.state = 'indoor';
        o.indoor = true; o.targetVid = null; o.companion = null;
        o.partsLeft = _wfEat ? 1 : 1 + Math.floor(R() * 2);
        try { if (typeof this.vbrainLogGate === 'function') this.vbrainLogGate(vid, 'EAT', 'hunger', { hunger: n.hunger, pantry: pantry }); } catch (e) {}
        return o;
      }
      // DAWN-AFTER-KILL (r13 2026-10-17): a fresh unrevealed-flesh kill is
      // time-critical knowledge — it rots in ~3 days, and the weighted chore
      // lottery almost never picks HAUL inside that window (r12: 0-1 takes
      // across 6 pilots despite 1-3 offer-days/seed). A person who knows
      // fresh meat is out there goes and gets it; they don't enter a chore
      // lottery. After the body-first gates (rest/eat), a remembered corpse
      // killed yesterday/today with unrevealed flesh and a feasible haul
      // takes the HAUL objective directly. mapmemHaulCandidate still
      // enforces feasibility, range, and the no-dogpile cap; objDanger
      // still gates the actual departure.
      // BURIAL (w9 2026-12-26, the lead's call): someone close to a person who
      // died out on the land, who knows where the body lies, goes to bury
      // them (burial.js burialPick: they weigh grief, the danger as they know
      // it and, when asked to wait, their trust). A walk beside the bearer
      // holds them at the door.
      var _bury = null;
      try { _bury = this.burialPick ? this.burialPick(vid, hx, hy) : null; } catch (eB) { console.warn('[objectives] burial pick', eB && eB.message); }
      if (_bury && _bury.hold) {
        o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.indoor = true; o.state = 'indoor';
        o.tx = hx; o.ty = hy; o.tightness = 0; o.partsLeft = 1; o.chore = 'fire';
        o.targetVid = null; o.companion = null;
        return o;
      }
      if (_bury) {
        for (var _bk in _bury) o[_bk] = _bury[_bk];
        try { if (typeof this.vbrainLogGate === 'function') this.vbrainLogGate(vid, 'BURY', 'grief', { dead: _bury.buryDead }); } catch (e) {}
        return o;
      }
      var freshHaul = null;
      try { freshHaul = this.mapmemHaulCandidate ? this.mapmemHaulCandidate(vid, hx, hy) : null; } catch (e) {}
      if (freshHaul && this.objFreshKillUnrevealed(freshHaul.ref)) {
        o.kind = 'HAUL';
        this.objHaulFromSite(vid, hx, hy, o, freshHaul);
        try { if (typeof this.vbrainLogGate === 'function') this.vbrainLogGate(vid, 'HAUL', 'fresh_kill', { ref: freshHaul.ref }); } catch (e) {}
        return o;
      }
      // THEY WANT TO WIN (parity 2026-10-14, Steve: "villagers need to act
      // in smart ways, including towards getting good gear and builds. They
      // want to win as well." / "they need to seek knowledge about the
      // abilities and go for a build that suits their technology"). A
      // level-up waiting on what they know comes first: they go and ask
      // someone who holds or knows abilities (villager-build.js).
      var wantKnow = null;
      try { wantKnow = this.villagerWantsKnowledge ? this.villagerWantsKnowledge(vid) : null; } catch (e) { console.warn('[objectives] wantKnow', e); }
      if (wantKnow === 'sheet' || (wantKnow === 'build' && R() < 0.5)) {
        var sought = null;
        try { sought = this.villagerSeekKnowledge(vid); } catch (e) { console.warn('[objectives] seek', e); }
        if (sought) {
          o.kind = 'SEEK'; o.purpose = 'seek'; o.state = 'indoor'; o.indoor = true;
          o.targetVid = (sought.teacher && sought.teacher !== 'player' && sought.teacher !== 'system') ? sought.teacher : null;
          o.companion = null; o.tx = hx; o.ty = hy; o.tightness = 0;
          o.partsLeft = 2;
          try { if (typeof this.vbrainLogGate === 'function') this.vbrainLogGate(vid, 'SEEK', 'want_knowledge', { want: wantKnow }); } catch (e) {}
          return o;
        }
      }
      // the deeds their build needs: the track whose next level-up brings
      // the ability they're building toward weights the matching errand.
      var needTrack = null;
      try { needTrack = this.villagerNeedTrack ? this.villagerNeedTrack(vid) : null; } catch (e) { console.warn('[objectives] needTrack', e); }
      // DESIGNCALL 7 (2026-10-16): thirst measured in days of village supply.
      // The village shares one cistern (villageDrinks: 2L/head/day) — this is
      // the honest signal, not a per-villager thirst stat. Believed via
      // objResourceBelief so an away villager does not spy the live cistern.
      var waterDays = 99;
      if (resBelief && typeof resBelief.waterDays === 'number' && isFinite(resBelief.waterDays)) {
        waterDays = resBelief.waterDays;
      } else {
        try {
          var _wliv = 0;
          for (var _wli = 0; _wli < (v.roster || []).length; _wli++) {
            var _wvp = this.vpOf((v.roster || [])[_wli]);
            if (_wvp && !_wvp.dead) _wliv++;
          }
          var _wdem = 2 * Math.max(1, _wliv);
          var _wsup = ((v.water || {}).clean || 0) + ((v.water || {}).dirty || 0);
          waterDays = _wsup / _wdem;
        } catch (e) {}
      }
      // FRAGILEFLOOR (sim-fragilefloor-b; sustained mode
      // sim-fragilescreen-b; sickness-aware mode sim-sickfloor-b):
      // fragile-village food-labor floor / collapse early-warning.
      // Opt-in only: unset/0 = no computation beyond the gate
      // read, no RNG, no state write, no voice (byte-identical
      // behavior); =1 = one-day trigger, no history write;
      // =2 = sustained-thinness trigger (below); =3 = sustained
      // trigger PLUS the sickness-aware guard (below).
      // Inputs are perception-only: believed pantry + believed
      // headcount from objResourceBelief (saw the bins / last-seen;
      // unknown fails closed — the live fallback above is NOT used
      // here), plus own goal/temperament/profile/hunger already
      // read by objPick. Thin <1500 kcal/capita believed,
      // desperate <1000 (the collapsetail collapse marker),
      // empty-ish <500. Standdown is automatic when believed
      // stores recover to >=1500.
      // Sustained (=2 and =3): each villager keeps their own believed
      // sample history on their objective record (o.ffThinDays,
      // one sample per calendar day, recorded here at the first
      // lottery pick that day with a known belief — the early
      // returns above record nothing). The floor fires only when
      // today is thin AND the window [today-6, today] holds >=3
      // thin sample-days including today, or >=2 empty-ish
      // sample-days including today. A single thin morning never
      // fires; a recovered sample is recorded so the window
      // dilutes/expires honestly; unknown belief records nothing.
      // Sickness-aware guard (=3 only, sim-sickfloor-b): when the
      // sustained floor would fire AND the belief is fresh
      // (resBelief.fromLive — at Haven, saw the bins this pick, can
      // see who is feverish in the hall; stale/away fails closed to
      // plain =2, never a live sick read from the field) AND sick
      // villagers are present (v.sick, the same state the companion
      // and departure gates in this file read), labor divides: the
      // feverish themselves and heal-capable villagers (goal
      // 'heal' or isMedicDutyEligible — medical occupation / skill
      // / healing ability, pure reads) are exempt from the floor
      // (ordinary candidates at ordinary weights remain; the medic
      // duty holder already stays home at departure, this extends
      // the logic to the other hands the sick need) and get a
      // HAVEN_CHORE care floor instead. Non-exempt villagers keep
      // the =2 floor exactly. No sickness = =2 exactly, stats
      // included: sick stats are written only when the guard
      // engages. No extra RNG anywhere.
      var ff = null;
      var ffCare = null;
      // HEALHANDS (sim-healhands-b): heal-hands hole mechanism.
      // Opt-in HEALHANDS=1 layered on FRAGILEFLOOR=3 only; unset/0
      // (or =3 absent) = exact identity. Census: sickconfirm
      // 253187/253248 heal exemptions 0/331 eligible events —
      // coincidence-gating (heal hands pulled home only on
      // thin-bin days) + narrow hands (no heal-eligible villager
      // = nobody sits with the sick). A: heal-capable villager
      // with sick present + fresh belief gets the care floor
      // even when bins are fed. B: heal-fit folk tender (gentle /
      // homebody / belong-protect-home goal; canon folk tier —
      // anyone can tend) exempt under guard conditions, capped
      // 2 folk exemptions per village-day so food labor holds.
      var hhCare = null;
      try {
        var ffMode = null;
        if (typeof process !== 'undefined' && process.env && process.env.FRAGILEFLOOR === '1') ffMode = '1';
        else if (typeof process !== 'undefined' && process.env && process.env.FRAGILEFLOOR === '2') ffMode = '2';
        else if (typeof process !== 'undefined' && process.env && process.env.FRAGILEFLOOR === '3') ffMode = '3';
        if (ffMode &&
            resBelief && !resBelief.unknown &&
            typeof resBelief.pantryKcal === 'number' && isFinite(resBelief.pantryKcal) &&
            typeof resBelief.rosterN === 'number' && resBelief.rosterN >= 1) {
          var ffPerCap = resBelief.pantryKcal / resBelief.rosterN;
          var ffSustained = (ffMode === '1');
          if (ffMode === '2' || ffMode === '3') {
            var ffToday = 0;
            try { ffToday = (this.state.scholar || {}).day || 0; } catch (e) {}
            if (!Array.isArray(o.ffThinDays)) o.ffThinDays = [];
            var ffHist = o.ffThinDays.filter(function (s) {
              return s && typeof s.day === 'number' && s.day >= ffToday - 6 && s.day <= ffToday;
            });
            if (!ffHist.some(function (s) { return s.day === ffToday; })) {
              ffHist.push({ day: ffToday, perCap: Math.round(ffPerCap) });
            }
            o.ffThinDays = ffHist;
            var ffThinDays = 0, ffEmptyDays = 0;
            for (var ffHi = 0; ffHi < ffHist.length; ffHi++) {
              if (ffHist[ffHi].perCap < 1500) ffThinDays++;
              if (ffHist[ffHi].perCap < 500) ffEmptyDays++;
            }
            ffSustained = ffThinDays >= 3 || ffEmptyDays >= 2;
          }
          if (ffPerCap < 1500 && ffSustained) {
            var ffW = ffPerCap < 500 ? 4.6 : ffPerCap < 1000 ? 3.8 : 2.8;
            if (goal === 'feed') ffW += 0.8;
            else if (goal === 'protect') ffW += 0.4;
            else if (goal === 'survive') ffW += 0.3;
            if (temp === 'bold' || temp === 'restless' || temp === 'intense') ffW += 0.3;
            else if (temp === 'cautious' || temp === 'withdrawn') ffW -= 0.5;
            else if (temp === 'gentle') ffW -= 0.2;
            if (prof === 'homebody') ffW -= 0.7;
            if ((n.hunger || 0) > 50) ffW += 0.5;
            ff = { perCap: Math.round(ffPerCap), w: Math.max(1.2, Math.round(ffW * 1000) / 1000),
                   desperate: ffPerCap < 1000, sustained: ffMode !== '1' };
          }
        }
        var hhMode = (ffMode === '3' && typeof process !== 'undefined' && process.env && process.env.HEALHANDS === '1');
        if (ffMode === '3' && ff && resBelief && resBelief.fromLive) {
          var ffSickIds = [];
          try {
            var ffSickMap = v.sick || {};
            for (var ffSid in ffSickMap) {
              if (!ffSickMap[ffSid]) continue;
              var ffSp = null;
              try { ffSp = this.getPerson ? this.getPerson(ffSid) : null; } catch (e) {}
              if (ffSp && ffSp.dead) continue;
              ffSickIds.push(ffSid);
            }
          } catch (e) { ffSickIds = []; }
          if (ffSickIds.length) {
            ff.sickPresent = true;
            var ffSelfSick = ffSickIds.indexOf(vid) >= 0;
            var ffHeal = false;
            try { ffHeal = (goal === 'heal') || !!(this.isMedicDutyEligible && this.isMedicDutyEligible(vid)); } catch (e) {}
            try {
              var ffGStats = v.fragileFloorStats || (v.fragileFloorStats = { floorPicks: 0, foragePicks: 0, trapPicks: 0, desperatePicks: 0, pickDays: {} });
              var ffGDay = 0;
              try { ffGDay = (this.state.scholar || {}).day || 0; } catch (e) {}
              ffGStats.sickDays = ffGStats.sickDays || {};
              ffGStats.sickDays[ffGDay] = (ffGStats.sickDays[ffGDay] || 0) + 1;
              if (ffSelfSick) ffGStats.sickSelfExemptions = (ffGStats.sickSelfExemptions || 0) + 1;
              else if (ffHeal) ffGStats.sickExemptions = (ffGStats.sickExemptions || 0) + 1;
            } catch (e) {}
            if (ffSelfSick || ffHeal) {
              ffCare = { kind: ffSelfSick ? 'self' : 'heal', perCap: ff.perCap };
              ff = null;
            } else if (hhMode && (temp === 'gentle' || prof === 'homebody' ||
                        goal === 'belong' || goal === 'protect' || goal === 'home')) {
              // HEALHANDS B: folk tender, capped 2/village-day.
              var hhDay = 0;
              try { hhDay = (this.state.scholar || {}).day || 0; } catch (e) {}
              var hhStats = v.fragileFloorStats || (v.fragileFloorStats = { floorPicks: 0, foragePicks: 0, trapPicks: 0, desperatePicks: 0, pickDays: {} });
              hhStats.hhFolkDays = hhStats.hhFolkDays || {};
              if ((hhStats.hhFolkDays[hhDay] || 0) < 2) {
                hhStats.hhFolkDays[hhDay] = (hhStats.hhFolkDays[hhDay] || 0) + 1;
                hhStats.hhFolkExemptions = (hhStats.hhFolkExemptions || 0) + 1;
                hhCare = 'folk';
                ff = null;
              }
            }
          }
        }
        if (hhMode && !ff && !ffCare && resBelief && resBelief.fromLive) {
          // HEALHANDS A: bins fed (or not yet sustained-thin) but
          // fever in the hall and heal hands at the lottery —
          // pull them to the care floor now, while presence can
          // still become duty/tending, instead of ranging out.
          var hhSick = false, hhSelf = false;
          try {
            var hhMap = v.sick || {};
            for (var hhSid in hhMap) {
              if (!hhMap[hhSid]) continue;
              var hhSp = null;
              try { hhSp = this.getPerson ? this.getPerson(hhSid) : null; } catch (e) {}
              if (hhSp && hhSp.dead) continue;
              hhSick = true;
              if (hhSid === vid) hhSelf = true;
            }
          } catch (e) { hhSick = false; }
          if (hhSick && !hhSelf) {
            var hhHeal = false;
            try { hhHeal = (goal === 'heal') || !!(this.isMedicDutyEligible && this.isMedicDutyEligible(vid)); } catch (e) {}
            if (hhHeal) {
              hhCare = 'pull';
              try {
                var hhPStats = v.fragileFloorStats || (v.fragileFloorStats = { floorPicks: 0, foragePicks: 0, trapPicks: 0, desperatePicks: 0, pickDays: {} });
                hhPStats.hhPulls = (hhPStats.hhPulls || 0) + 1;
              } catch (e) {}
            }
          }
        }
      } catch (e) { ff = null; ffCare = null; hhCare = null; }
      var cands = [];
      // DORMANT MOTIVATIONS (rogue P1, audit Talk 2 P2-2): the 11 generated
      // goals with no objPick voice now bias the lottery as visible weights
      // — not RNG mood rolls. Mapping (audit + design):
      //   family    -> VISIT kin (go find people, ask about kin)
      //   belong    -> social: VISIT + hall life (HAVEN_CHORE)
      //   remember  -> VISIT (sit with people, hear/keep stories)
      //   joy       -> VISIT (company)
      //   record/understand/answers -> SEEK (go learn from someone)
      //   survive   -> caution: avoid EXPLORE/HAUL, stay near the fire
      //   peace     -> avoid EXPLORE/HAUL, hall life
      //   alone     -> deprioritize company: VISIT down + o.solo (above)
      //   home      -> HAVEN_CHORE (tend the hall, make this home)
      //   legacy    -> HAVEN_CHORE, and teach when they can (leave something)
      // The 7 already-wired goals (feed/escape/lead/explore/prove/heal/
      // protect) are untouched here — their reads above read exactly as
      // before. Pure arithmetic: no new RNG draws on any path.
      var gwVisit = 0, gwChore = 0, gwSeek = 0;
      var gwVisitMul = 1, gwExploreMul = 1, gwHaulMul = 1;
      var gwChoreTag = null;
      if (goal === 'family') gwVisit += 1.5;
      if (goal === 'belong') { gwVisit += 1.0; gwChore += 0.6; }
      if (goal === 'remember') gwVisit += 1.0;
      if (goal === 'joy') gwVisit += 0.8;
      if (goal === 'alone') gwVisitMul = 0.4;
      if (goal === 'record' || goal === 'understand' || goal === 'answers') gwSeek = 2.0;
      if (goal === 'survive') { gwExploreMul = 0.35; gwHaulMul = 0.5; gwChore += 1.0; }
      if (goal === 'peace') { gwExploreMul = 0.3; gwHaulMul = 0.5; gwChore += 0.8; }
      if (goal === 'home') gwChore += 1.2;
      if (goal === 'legacy') { gwChore += 1.0; gwChoreTag = 'teach'; }
      if (needTrack === 'field' && maxD > 0) cands.push({ kind: 'FORAGE', w: 1.5 });
      if (needTrack === 'social') cands.push({ kind: 'HAVEN_CHORE', w: 1.2, chore: 'teach' });
      if ((needTrack === 'combat' || needTrack === 'strange') && (prof === 'wanderer' || prof === 'explorer')) cands.push({ kind: 'EXPLORE', w: 1.5 });
      // FORAGE — the village eats, or they do. Homebodies only go when hungry.
      // GOAL r7 (2026-10-12): the 'feed' goal lives here now — "Nobody goes
      // hungry if I can help it. That's the whole thing." They feel the
      // pantry dip before anyone else (forage gate at 6000 kcal, not 4000)
      // and they go out first when food runs short (+1.5 weight). Measured
      // 12x200d before: 'feed' foraged at the population rate (14.9% obj
      // share vs 35.7% for 'belong' — noise) — the goal was a label.
      var feedDrive = (goal === 'feed');
      if (pantry < 4000 || (n.hunger || 0) > 50 || (feedDrive && pantry < 6000) || ff) {
        var w = pantry < 2000 ? 4 : pantry < 4000 ? 2.5 : 1.5;
        if (feedDrive) w += 1.5;
        if (prof === 'homebody' && pantry >= 2000 && (n.hunger || 0) <= 60 && !ff) w = 0;
        // FRAGILEFLOOR: floor merges as max(existing, floor) — never
        // a duplicate candidate; a homebody who counted thin bins
        // still considers going, at bent (lower) weight.
        if (ff) w = Math.max(w, ff.w);
        if (w > 0) cands.push({ kind: 'FORAGE', w: w, fragileFloor: ff ? ff.perCap : null });
      }
      // WORK FOOD (foodStore.js foodWorkPick, Steve 2026-12-17: "some gaather
      // wa more, others do moree hunting or looting, others stay home and ook
      // or proess."): each person leans to the food work their job, path,
      // temperament and range fit, weighed by how short Haven is of food for
      // its people as they last saw it. A food trip merges with the forage
      // candidate above (the larger weight, carrying the role); a cook's
      // turn at the racks is a chore at home. Pure arithmetic: no new draws.
      var wfPicks = null;
      // SENT HOME TO HELP (party.js sendHomeFoodOwed, agent decision 2026-12-26):
      // they know why they came home. While the food runs they owe hold them
      // (the stores they believe in no better than when they left), the need
      // they weigh food work by is the pantry's whole need; their own role,
      // skill and what that work has paid still choose forage, hunt or fish.
      var owedFood = false;
      try { owedFood = !!(this.sendHomeFoodOwed && this.sendHomeFoodOwed(vid)); } catch (eSH) { console.warn('[objectives] owed food', eSH); }
      try { wfPicks = this.foodWorkPick ? this.foodWorkPick(vid, pantry, owedFood ? { owed: true } : null) : null; } catch (eWF) { console.warn('[objectives] work food pick', eWF); }
      if (wfPicks && wfPicks.length) {
        for (var wfi = 0; wfi < wfPicks.length; wfi++) {
          var wfc = wfPicks[wfi];
          // a food trip goes as far as this person will walk for food today
          // (foodStore.js foodReach: their range, farther on bare near ground,
          // a homebody too when the stores run low)
          if (wfc.kind === 'FORAGE' && !(this.foodReach ? this.foodReach(vid, hx, hy) > 0 : maxD > 0)) continue;
          var wfHave = null;
          for (var wfj = 0; wfj < cands.length; wfj++) if (cands[wfj].kind === wfc.kind && (wfc.kind !== 'HAVEN_CHORE' || cands[wfj].chore === wfc.chore)) { wfHave = cands[wfj]; break; }
          if (wfHave) { if (wfc.w > wfHave.w) wfHave.w = wfc.w; wfHave.foodRole = wfc.foodRole; }
          else cands.push(wfc);
        }
      }
      // BUILDING THE BINS (foodStore.js storageBuild, 2026-12-17): while Haven
      // builds bigger storage, the work is a chore at home anyone may take up,
      // a builder by trade most of all. Pure arithmetic: no new draws.
      try {
        if (this.storageBuildActive && this.storageBuildActive()) {
          var sbW = Number((this.storageBuildCfg() || {}).buildWeight) || 2.5;
          var sbOcc = String(vp.formerOccupation || vp.occupation || '').toLowerCase();
          if (/builder|carpenter|contractor|mason|construction|architect|engineer/.test(sbOcc)) sbW *= 1.6;
          if (prof === 'homebody') sbW *= 1.3;
          cands.push({ kind: 'HAVEN_CHORE', w: sbW, chore: 'build' });
        }
      } catch (eSB) { console.warn('[objectives] storage build pick', eSB); }
      // WATER — the cistern is the village's thirst, measured against what the
      // village actually drinks (2L/head/day, see villageDrinks in game.js).
      // DESIGNCALL 7 (2026-10-16): the old gate was a binary cliff at <3L
      // clean against a ~24L/day drain — a thirsty village (10L = half a day's
      // supply) adapted NOTHING, and at the cliff only half the village walked.
      // Now the weight ramps as days-of-supply falls, and when the cistern
      // can't cover today's drinks, thirst beats every errand including
      // hunger — it kills faster than hunger does (BALANCING.md attrition).
      // HAVEN'S WORK (havenWork.js, Steve 2026-12-17): nobody walks to the
      // creek with no room in the cistern for a load (they check it before
      // they go). Villagers whose own road keeps Haven (some "gather water
      // more") go sooner and more readily.
      var wLean = false, wRoomOk = true;
      try {
        wLean = !!(this.waterLean && this.waterLean(vid));
        if (this.cisternRoomL && this.waterCarryL) wRoomOk = this.cisternRoomL() >= Math.max(2, Math.floor(this.waterCarryL(vid) / 2));
      } catch (e) { console.warn('[havenWork] water gate', e); }
      // The weight is havenWork.js waterRunWeight (one rule with a foreign
      // fire's day, simVillageDay).
      var ww = wRoomOk && this.waterRunWeight ? this.waterRunWeight(waterDays, wLean) : 0;
      if (ww > 0) cands.push({ kind: 'WATER', w: ww });
      // TRAPS — only hands that know the wire. (knowledge-gated)
      // PIT KNOWLEDGE (pitknowledge 2026-10-18): pit-knowing hands work the
      // line too — their return runs the pit (see objReturnEffect). With
      // PITKNOWLEDGE=0 knowsPit is never set, so this reads exactly as before.
      // HAVEN'S LINE (fieldStores.js, w5 2026-12-27): the wire stands on real
      // ground, so the trip is weighed by what it should hold, as any food
      // trip is. It used to be a fixed 1.6 (2.4 with the bins thin).
      if (vp.knowsSnare || vp.knowsPit) {
        try {
          var lineTrip = this.homeLineTrip ? this.homeLineTrip(vid, hx, hy, maxD) : null;
          // (with work food switched off no food trip is weighed: the old pull stands)
          var lineW = !lineTrip ? null : this.workFoodOn && this.workFoodOn() ? this.homeLineWeight(vid, lineTrip, pantry) : (ff ? 2.4 : 1.6);
          if (lineW > 0) cands.push({ kind: 'TRAPS', w: lineW, trip: lineTrip, fragileFloor: ff ? ff.perCap : null });
        } catch (eTL) { console.warn('[objectives] trap line', eTL); }
      }
      // HAUL — map memory (villager-mapmem 2026-10-13): a remembered corpse
      // with meat. Offered through mapmemHaulCandidate (r12 2026-10-17):
      // the famine gate plus the knowledge channel (unrevealed monster
      // flesh is worth a trip even with a full pantry — the cautious-test
      // loop only ever sees field meat if someone brings it home).
      var haulSite = null;
      try { haulSite = this.mapmemHaulCandidate ? this.mapmemHaulCandidate(vid, hx, hy, pantry) : null; } catch (e) {}
      if (haulSite) {
        // KNOWLEDGE VALUE (r12): unrevealed flesh is worth more than its
        // kcal — the trip buys the village a new food. Weight the unknown
        // so the knowledge channel actually gets chosen, not just offered.
        var haulKnow = false;
        try {
          var hcs = this.corpses ? this.corpses() : [];
          for (var hci = 0; hci < hcs.length; hci++) {
            if (hcs[hci] && hcs[hci].id === haulSite.ref) {
              haulKnow = !!(this.mapmemFoodKnown && !this.mapmemFoodKnown(hcs[hci]));
              break;
            }
          }
        } catch (e) {}
        var hw = 1 + Math.min(3, haulSite.estKcal / 2000) + (haulKnow ? 1.5 : 0);
        // FOOD WORK (w16 2026-12-24): meat known to be safe is a food trip like
        // any other, weighed on what it brings home (foodStore.js
        // haulWorkWeight), so it does not give way with the side work below.
        var haulFood = null;
        try {
          if (!haulKnow && this.haulWorkWeight) haulFood = this.haulWorkWeight(vid, haulSite, this.objDist(hx, hy, haulSite.nx, haulSite.ny), pantry);
        } catch (eHF) { console.warn('[objectives] haul as food work', eHF); }
        if (haulFood != null) hw = haulFood;
        else hw *= gwHaulMul; // DORMANT MOTIVATIONS (rogue P1): survive/peace avoid the haul
        if (hw > 0) cands.push({ kind: 'HAUL', w: hw, site: haulSite, foodWork: haulFood != null, why: haulKnow ? 'strange' : 'food' });
      }
      // FETCH BEFORE KILLING AGAIN (agent decision, the lead's, 2026-12-25):
      // someone set on a hunt who knows of a full load of good meat they can
      // reach in time goes for that instead, as strongly as they would have
      // hunted (villager-mapmem.js mapmemFullLoad). A hunt the bearer asked
      // for is not picked here and stays theirs to order.
      try {
        var hfAt = cands.findIndex(function (c) { return c.kind === 'FORAGE' && c.foodRole === 'hunt'; });
        var hfSite = hfAt >= 0 && this.mapmemFullLoad ? this.mapmemFullLoad(vid, hx, hy) : null;
        if (hfSite) {
          var hfW = cands[hfAt].w;
          cands.splice(hfAt, 1);
          cands = cands.filter(function (c) { return !(c.kind === 'HAUL' && c.foodWork); });
          cands.push({ kind: 'HAUL', w: hfW, site: hfSite, foodWork: true, why: 'food' });
        }
      } catch (eFB) { console.warn('[objectives] fetch before killing', eFB); }
      // HUNT (return-to-fight, gap-routing 2026-10-27): a villager with a
      // fresh fight memory may be offered the trip back to that fight's
      // tile. objHuntCandidate enforces every gate (fresh memory, armed,
      // in range, not sheltering, not resting off a bad flee); this is
      // only a lottery weight, never a guarantee — food, water, and hall
      // life still compete, and the departure gates still decide.
      var huntSite = null;
      try { huntSite = this.objHuntCandidate ? this.objHuntCandidate(vid, hx, hy) : null; } catch (e) {}
      if (huntSite) cands.push({ kind: 'HUNT', w: 2.0, site: huntSite });
      // MEDSUPPLY (sim-medsupply-b): fever in the hall, pharmacy empty
      // of cure kinds, a ruin this villager personally knows — the
      // search errand enters the same lottery. Flag-off: candidate
      // function returns null before any read that could write.
      var medCand = null;
      try { medCand = this.medSupplyCandidate ? this.medSupplyCandidate(vid, hx, hy, maxD, goal) : null; } catch (e) {}
      if (medCand) cands.push(medCand);
      // VISIT — go find someone specific. Social, uses real familiarity.
      // Tight goals: don't cross the world for a chat — the target must be
      // within this villager's range (homebodies visit at home, not abroad).
      var visitT = this.objVisitTarget(vid);
      if (visitT) {
        var vtn = null;
        try { vtn = this.npcNode(visitT); } catch (e) {}
        var vdist = vtn ? this.objDist(vtn.nx, vtn.ny, hx, hy) : 0;
        if (vdist > Math.max(1, maxD)) visitT = null;
      }
      // DORMANT MOTIVATIONS (rogue P1): family/belong/remember/joy seek people
      // out (VISIT up); alone villagers deprioritize company (VISIT down).
      if (visitT) cands.push({ kind: 'VISIT', w: (1.2 + ((n.social || 40) > 60 ? 0.8 : 0)) * gwVisitMul + gwVisit, targetVid: visitT });
      // EXPLORE — nomads only.
      // DORMANT MOTIVATIONS (rogue P1): survive/peace avoid the wild.
      if ((prof === 'wanderer' || prof === 'explorer') && R() < 0.5) cands.push({ kind: 'EXPLORE', w: (prof === 'explorer' ? 2 : 1.2) * gwExploreMul });
      // SEEK — the knowledge-seekers. DORMANT MOTIVATIONS (rogue P1):
      // record/understand/answers go find someone and learn. Indoor, a real
      // target, a short clock — same shape as the build-knowledge SEEK above.
      if (gwSeek > 0) cands.push({ kind: 'SEEK', w: gwSeek });
      // HAVEN_CHORE — indoor life. Always available; homebodies lean here.
      // DORMANT MOTIVATIONS (rogue P1): belong/home/legacy/survive/peace lean
      // into hall life; legacy villagers teach when they can (the honest
      // 'teach' gate in the build below keeps the chore real).
      // FRAGILEFLOOR=3 care floor: an exempt villager's hall work
      // is floored at 3.6 (max-merge; ordinary chore tag — fire /
      // cook / repair / sweep, keeping a hall with sick in it).
      var ffChoreCand = { kind: 'HAVEN_CHORE',
        w: (ffCare || hhCare) ? Math.max((prof === 'homebody' ? 3 : 1.4) + gwChore, 3.6)
                  : (prof === 'homebody' ? 3 : 1.4) + gwChore,
        chore: gwChoreTag };
      if (ffCare) ffChoreCand.sickCare = ffCare.kind;
      else if (hhCare) ffChoreCand.sickCare = hhCare;
      cands.push(ffChoreCand);
      // VILLAGER GOALS (goals-sys 2026-11-03): persistent-goal bias from
      // villager-goals.js — adds weight to existing candidates only, no
      // new RNG draws, no candidate suppressed. Fails silent by design:
      // a missing module means the lottery runs exactly as before.
      try { if (typeof this.vgoalBiasCands === 'function') this.vgoalBiasCands(vid, cands); } catch (e) {}
      // VILLAGER BRAIN (phase 1): one scoring entry. Win-plan intents and
      // EXPEDITION feed the same list; the pick is logged with every
      // consideration. Missing module → legacy inline lottery below.
      try { if (typeof this.vbrainFeedExtras === 'function') this.vbrainFeedExtras(vid, cands, hx, hy); } catch (e) {}
      // A HUNGRY HAVEN PUTS ITS HANDS ON FOOD (work food, 2026-12-17): as
      // Haven runs short of food for its people (havenFoodNeed), the hall's
      // other work (sweeping, mending, visits, lessons, wandering, hauling
      // salvage) gives way: nobody sweeps while the bins are bare. Food work,
      // water, cooking, the bins and the garden keep their weight. So does
      // hall work that is tending the sick (sickCare: the live game's
      // FRAGILEFLOOR=3 / HEALHANDS care floor, opt-in): nursing is not
      // sweeping, and a hungry hall with sick in it still keeps a carer.
      // (Merge review 2026-12-23: the food lean had pulled the floor's 3.6
      // to 0.54.)
      try {
        if (this.workFoodOn && this.workFoodOn() && this.havenFoodNeed) {
          var _hn = this.havenFoodNeed(pantry);
          if (_hn > 0) {
            var _keep = Math.max(0.15, 1 - _hn);
            for (var _hi = 0; _hi < cands.length; _hi++) {
              var _hc = cands[_hi];
              var _side = (_hc.kind === 'HAVEN_CHORE' && !_hc.sickCare && _hc.chore !== 'cook' && _hc.chore !== 'build' && _hc.chore !== 'garden') ||
                _hc.kind === 'VISIT' || _hc.kind === 'SEEK' || _hc.kind === 'EXPLORE' || (_hc.kind === 'HAUL' && !_hc.foodWork);
              if (_side) _hc.w = _hc.w * _keep;
            }
          }
        }
      } catch (eHn) { console.warn('[objectives] hungry haven', eHn); }
      var chosen = null;
      if (typeof this.vbrainScorePick === 'function') {
        // No rng handed over: the brain's top-3 pick rolls on its own
        // per-villager hash stream, never the shared Math.random.
        try { chosen = this.vbrainScorePick(vid, cands); } catch (e) { console.warn('[objectives] vbrainScorePick', e); chosen = null; }
      }
      if (!chosen) {
        var tot = 0, i;
        for (i = 0; i < cands.length; i++) tot += cands[i].w;
        var r = R() * tot; chosen = cands[cands.length - 1];
        for (i = 0; i < cands.length; i++) { r -= cands[i].w; if (r <= 0) { chosen = cands[i]; break; } }
      }

      o.kind = chosen.kind; o.targetVid = chosen.targetVid || null;
      // VILLAGER GOALS (goals-sys 2026-11-03): carry the contributing goal
      // onto the objective so the departure line can say why (see below).
      // Set before the kind chain: every early return carries o forward.
      if (chosen.vgoal) { o.goal = chosen.vgoal; o.goalLine = chosen.vgoalLine || null; }
      // FRAGILEFLOOR: a floor-carried food pick speaks its reason on
      // the named departure line (deterministic vid+day variant, zero
      // extra RNG) and counts itself. Only when the floor actually
      // carried the chosen candidate — never on a non-fragile pick.
      if (ff || o.fragileFloor != null) o.fragileFloor = null;
      if (ff && chosen.fragileFloor != null && (chosen.kind === 'FORAGE' || chosen.kind === 'TRAPS')) {
        o.fragileFloor = chosen.fragileFloor;
        if (!o.goalLine) {
          // Sustained mode (=2/=3) speaks only the watched-it-stay-
          // thin truth — the floor cannot fire on a first dip, so
          // these lines can never claim days of thin bins falsely.
          // =3 with fever in the hall speaks the division of labor
          // instead — sick named only when sick are present.
          var ffLines = ff.sickPresent ? [
            '"Bins thin for days and fever in the hall. I\'ll bring food in; others tend."',
            '"Stores stay low and kin are sick — food first, from me."',
            '"Thin bins again, and fever besides. Going out so the tenders can stay."',
            '"Day after day thin, and now sickness too. I\'ll forage; the healers stay."',
          ] : ff.sustained ? [
            '"The bins have been thin for days now. I\'m going out."',
            '"Day after day the stores stay low. Time to bring something in."',
            '"I\'ve watched the bins stay thin all week. Going while there\'s strength for it."',
            '"Thin stores again this morning — that\'s too many mornings. I\'m foraging."',
          ] : [
            '"I counted the bins this morning. We need more coming in."',
            '"Stores are thin. I\'m not waiting for them to empty."',
            '"Thin stores and mouths to feed. Going while there\'s strength for it."',
            '"Better to forage now than hungry later."',
          ];
          var ffDay = 0;
          try { ffDay = (this.state.scholar || {}).day || 0; } catch (e) {}
          var ffKey = String(vid) + ':' + ffDay, ffH = 0;
          for (var ffI = 0; ffI < ffKey.length; ffI++) ffH = ((ffH << 5) - ffH + ffKey.charCodeAt(ffI)) | 0;
          o.goalLine = ffLines[((ffH % ffLines.length) + ffLines.length) % ffLines.length];
        }
        try {
          var ffStats = v.fragileFloorStats || (v.fragileFloorStats = { floorPicks: 0, foragePicks: 0, trapPicks: 0, desperatePicks: 0, pickDays: {} });
          ffStats.floorPicks++;
          if (chosen.kind === 'FORAGE') ffStats.foragePicks++; else ffStats.trapPicks++;
          if (ff.desperate) ffStats.desperatePicks++;
          if (ff.sustained) ffStats.sustainedPicks = (ffStats.sustainedPicks || 0) + 1;
          if (ff.sickPresent) ffStats.sickFloorPicks = (ffStats.sickFloorPicks || 0) + 1;
          var ffD2 = 0;
          try { ffD2 = (this.state.scholar || {}).day || 0; } catch (e) {}
          ffStats.pickDays[ffD2] = (ffStats.pickDays[ffD2] || 0) + 1;
        } catch (e) {}
      }
      // FRAGILEFLOOR=3: an exempt villager who takes the care-
      // floored chore speaks why they are staying (deterministic
      // vid+day variant, zero extra RNG) and counts the care pick.
      // Only on the marked candidate — never when nobody is sick.
      if (ffCare || hhCare || o.sickCare != null) o.sickCare = null;
      if ((ffCare || hhCare) && chosen.sickCare && chosen.kind === 'HAVEN_CHORE') {
        o.sickCare = chosen.sickCare;
        if (!o.goalLine) {
          var ffCareLines = chosen.sickCare === 'pull' ? [
            '"Bins can spare me today. The fever can\'t — I\'ll stay with the sick."',
            '"Stores are holding, kin are burning up. My hands stay here."',
            '"No thin bins to chase. Someone feverish needs watching, and I know how."',
          ] : chosen.sickCare === 'folk' ? [
            '"Bins thin, kin feverish. I can\'t doctor, but I can sit with them."',
            '"Others bring food in. I\'ll keep the sick company and the cloth cool."',
            '"No healer\'s training in me — just hands, and they\'re staying here."',
          ] : chosen.sickCare === 'self' ? [
            '"I\'m feverish and the bins are thin. I\'d only fall out there — staying by the fire."',
            '"Fever\'s got me. No use dragging myself out; I\'ll keep to the hall."',
            '"Sick as I am, I\'d bring back nothing but worse. Staying in."',
          ] : [
            '"Bins are thin, but the fever needs hands here. I\'ll stay."',
            '"Stores low and sickness in the hall — my place is with the sick today."',
            '"Others can forage. Someone has to sit with the feverish."',
            '"Thin bins, sick kin. I\'m staying where I\'m needed."',
          ];
          var ffCDay = 0;
          try { ffCDay = (this.state.scholar || {}).day || 0; } catch (e) {}
          var ffCKey = String(vid) + ':' + ffCDay, ffCH = 0;
          for (var ffCI = 0; ffCI < ffCKey.length; ffCI++) ffCH = ((ffCH << 5) - ffCH + ffCKey.charCodeAt(ffCI)) | 0;
          o.goalLine = ffCareLines[((ffCH % ffCareLines.length) + ffCareLines.length) % ffCareLines.length];
        }
        try {
          var ffCStats = v.fragileFloorStats || (v.fragileFloorStats = { floorPicks: 0, foragePicks: 0, trapPicks: 0, desperatePicks: 0, pickDays: {} });
          if (chosen.sickCare === 'pull') ffCStats.hhCarePicks = (ffCStats.hhCarePicks || 0) + 1;
          else if (chosen.sickCare === 'folk') ffCStats.hhFolkCarePicks = (ffCStats.hhFolkCarePicks || 0) + 1;
          else ffCStats.carePicks = (ffCStats.carePicks || 0) + 1;
        } catch (e) {}
      }
      o.companion = null; o.indoor = false; o.state = 'ready'; o.waterSearch = false;
      // OVE-36: core materialization draws stay on `chosen`; then align the
      // live objective to the dawn commitment when an aimed override won.
      var finishLottery = function (obj) {
        // MEDDEPART committed drive: a medicine pick survives soft
        // vbrain overrides (DUTY top-score, EXPEDITION hash) — the
        // errand was decided, a soft duty ad does not eat it. Hard
        // overrides (win-plan, standing ASSIGN) still convert and
        // record fate align-override with voiced deferral + retry.
        try {
          if (this.medDepartAlignGuard && this.medDepartAlignGuard(vid, obj, hx, hy) !== 'pass')
            return obj;
        } catch (e) {}
        try {
          if (typeof this.vbrainAlignObjective === 'function') {
            obj = this.vbrainAlignObjective(vid, obj, hx, hy) || obj;
          }
        } catch (e) {}
        // FRAGILEFLOOR: if alignment replaced the food errand, the
        // thin-stores reason must not ride a different objective.
        if (obj && obj.fragileFloor != null && obj.kind !== 'FORAGE' && obj.kind !== 'TRAPS') {
          obj.fragileFloor = null;
          if (obj.goalLine && /bins|Stores are thin|Thin stores|forage now|stores stay low|too many mornings|fever in the hall|kin are sick|fever besides|sickness too/.test(obj.goalLine)) obj.goalLine = null;
        }
        // FRAGILEFLOOR=3: same discipline for the care reason.
        if (obj && obj.sickCare != null && obj.kind !== 'HAVEN_CHORE') {
          obj.sickCare = null;
          if (obj.goalLine && /fever needs hands|sickness in the hall|sit with the feverish|sick kin|feverish and the bins|Fever's got me|Sick as I am|Bins can spare me|kin are burning up|feverish needs watching|can't doctor|keep the sick company|healer's training/.test(obj.goalLine)) obj.goalLine = null;
        }
        return obj;
      }.bind(this);
      var dist = 1;
      o.foodRole = null;
      if (chosen.kind === 'FORAGE') {
        // WORK FOOD: the role rides the trip (a hunter's or a fisher's day).
        o.foodRole = chosen.foodRole || 'gather';
        // THIN NEAR GROUND (work food, 2026-12-17): when most of the ground
        // next to Haven is picked bare, a forager ranges farther, as the water
        // run does for a parched cistern (DESIGNCALL 7). Same one draw.
        var _thin = false;
        try { _thin = !!(this.workFoodOn && this.workFoodOn() && this.nearGroundThin && this.nearGroundThin(hx, hy) >= 0.5); } catch (eTh) { console.warn('[objectives] thin ground', eTh); }
        // WHERE THE FOOD IS (2026-12-17): under work food a forager walks as
        // far as they will for food today (foodReach) and the ground is chosen
        // by what they believe it holds and how far it is (vbrainSpatialTarget),
        // not a drawn distance.
        var _reach = 0;
        try { _reach = (this.workFoodOn && this.workFoodOn() && this.foodReach) ? this.foodReach(vid, hx, hy) : 0; } catch (eRc) { console.warn('[objectives] food reach', eRc); }
        o.purpose = 'forage';
        if (_reach > 0) dist = _reach;
        else { var _fr = R(); dist = Math.max(1, Math.min(maxD, (_thin ? 2 : 1) + Math.floor(_fr * 2))); }
        o.partsLeft = 2 + Math.floor(R() * 3); o.tightness = dist;
      } else if (chosen.kind === 'WATER') {
        // WATER THEY KNOW (w12 2026-12-26, the lead's water spec; Steve: very
        // few things dice-driven). The run goes to the nearest water this
        // person knows (villager-brain vbrainNearestWater: their own and told
        // places, never the true map) within their range, and takes the walk
        // there and back: a part of the day for each ring out and each ring
        // home. No drawn distance or time. Knowing no water in reach, the run
        // is a search over the ground they know least (the spatial sense
        // below), and the door line says so.
        if (this.objWaterRun(vid, o, hx, hy, maxD) === 'known') return finishLottery(o);
        dist = o.tightness;
      } else if (chosen.kind === 'TRAPS') {
        // out to the line and back, a part a tile, and the setting of a new one
        o.purpose = 'traps'; dist = chosen.trip.dist;
        o.partsLeft = chosen.trip.parts; o.tightness = dist;
      } else if (chosen.kind === 'VISIT') {
        o.purpose = 'visit'; o.partsLeft = 3 + Math.floor(R() * 3);
        var tn = null;
        try { tn = this.npcNode(chosen.targetVid); } catch (e) {}
        if (tn && (tn.nx !== hx || tn.ny !== hy)) {
          // they're out there — go find them
          o.tx = tn.nx; o.ty = tn.ny;
          o.tightness = Math.abs(tn.nx - hx) + Math.abs(tn.ny - hy);
        } else {
          // they're home — this is an indoor social call
          o.indoor = true; o.state = 'indoor'; o.tx = hx; o.ty = hy;
          o.partsLeft = 2; o.tightness = 0;
          return finishLottery(o);
        }
      } else if (chosen.kind === 'EXPLORE') {
        o.purpose = 'explore'; dist = 1 + Math.floor(R() * Math.max(1, maxD));
        o.partsLeft = 3 + Math.floor(R() * 4); o.tightness = dist;
      } else if (chosen.kind === 'HUNT') {
        this.objHuntFromSite(vid, hx, hy, o, chosen.site);
        return finishLottery(o);
      } else if (chosen.kind === 'HAUL') {
        this.objHaulFromSite(vid, hx, hy, o, chosen.site);
        return finishLottery(o);
      } else if (chosen.kind === 'MEDSUPPLY') {
        this.medSupplyFromSite(vid, hx, hy, o, chosen);
        return finishLottery(o);
      } else if (chosen.kind === 'SEEK') {
        // DORMANT MOTIVATIONS (rogue P1): the knowledge-seeker's errand —
        // go find someone who knows things and learn. Same shape as the
        // build-knowledge SEEK above: indoor, a real target, a short clock.
        // The target is someone they actually know (objVisitTarget scores
        // trust/fire-group, no RNG); the beat is quiet — the seeking is the
        // behavior, not a line.
        o.kind = 'SEEK'; o.purpose = 'seek'; o.state = 'indoor'; o.indoor = true;
        o.targetVid = visitT; o.companion = null;
        o.tx = hx; o.ty = hy; o.tightness = 0; o.partsLeft = 2;
        return finishLottery(o);
      } else { // HAVEN_CHORE
        o.purpose = 'chore'; o.indoor = true; o.state = 'indoor';
        o.tx = hx; o.ty = hy; o.tightness = 0;
        o.partsLeft = 2 + Math.floor(R() * 3);
        // LONGSIM agency r2 (2026-10-11): 'teach' is only an honest chore
        // when the villager actually knows a plant (the identity system —
        // plantsKnownBy) — the old pool let anyone claim teaching with
        // nothing behind it (theater: trust bumps and a deed for nothing
        // transferred).
        var chores = ['fire', 'repair', 'cook', 'sweep'];
        try { if (this.storageBuildActive && this.storageBuildActive()) chores.push('build'); } catch (eSB2) { console.warn('[objectives] build chore', eSB2); }
        try {
          var _pk = this.plantsKnownBy ? this.plantsKnownBy(vid) : [];
          // SNARE APPRENTICESHIP (trapline 2026-10-13): a wire-knowing
          // villager can teach even with no plants to show — the lesson is
          // the snare, not the flora.
          var _ks = false;
          try { _ks = !!(this.vpOf && this.vpOf(vid) && this.vpOf(vid).knowsSnare); } catch (e) {}
          if (_pk.length || _ks) chores.push('teach');
        } catch (e) {}
        o.chore = (chosen.chore && chores.indexOf(chosen.chore) >= 0) ? chosen.chore : pick(chores);
        return finishLottery(o);
      }
      // outdoor target. SPATIAL SENSE (villager-brain): the ground is chosen
      // from what this villager knows — places they foraged, water they
      // have seen, beasts they met — with unknown ground worth an
      // exploration value. `dist` (drawn above) is how far they are willing
      // to go today. Brain absent or its seam off: the old random facing.
      var spot = null;
      try {
        if (o.purpose === 'traps' && chosen.trip) spot = chosen.trip; // their own line, or the ground they chose for it
        else if (typeof this.vbrainSpatialTarget === 'function') {
          // a fisher looks for water; a hunter for the ground where they saw game
          spot = this.vbrainSpatialTarget(vid, (o.purpose === 'forage' && o.foodRole === 'fish') ? 'water' : (o.purpose === 'forage' && o.foodRole === 'hunt' && this.workFoodOn && this.workFoodOn()) ? 'hunt' : o.purpose, hx, hy, Math.max(1, dist));
        }
      } catch (e) { console.warn('[objectives] spatial target', e); spot = null; }
      if (spot) {
        o.tx = spot.tx; o.ty = spot.ty; o.tightness = spot.dist; o.where = spot.why || null;
        if (o.waterSearch) { o.partsLeft = 2 * Math.max(1, spot.dist); o.where = 'looking for water'; }
      } else if (o.waterSearch) {
        // no sense of the ground to search by: no search today; the day at
        // the fire instead (the parts until evening, as objPostChore)
        var _wdp = this.dayPart || 0;
        o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.indoor = true; o.state = 'indoor';
        o.tx = hx; o.ty = hy; o.tightness = 0; o.partsLeft = _wdp < 3 ? 3 - _wdp : 1; o.chore = 'fire';
        o.targetVid = null; o.companion = null; o.waterSearch = false;
      } else {
        var d = pick(DIRS8);
        o.tx = clampN(hx + d[0] * dist);
        o.ty = clampN(hy + d[1] * dist);
        if (o.tx === hx && o.ty === hy) { o.tx = clampN(hx + 1); }
        o.where = null;
      }
      return finishLottery(o);
    },
    // objFreshKillUnrevealed(ref) (r13 2026-10-17): true when the corpse was
    // killed yesterday or today AND its flesh is still unrevealed. The
    // dawn-after-kill prioritization fires only on time-critical knowledge —
    // a stale kill keeps the lottery path, revealed meat keeps no offer.
    objFreshKillUnrevealed(ref) {
      var day = 0;
      try { day = this.state.scholar.day || 0; } catch (e) {}
      var corpses = [];
      try { corpses = this.corpses ? this.corpses() : []; } catch (e) {}
      for (var i = 0; i < corpses.length; i++) {
        var c = corpses[i];
        if (!c || c.id !== ref) continue;
        var age = day - (c.dayDied || 0);
        if (age < 0 || age > 1) return false;
        var known = false;
        try { known = !!(this.mapmemFoodKnown && this.mapmemFoodKnown(c)); } catch (e) {}
        return !known;
      }
      return false;
    },
    objHaulStrange(site) {
      var cs = this.corpses ? this.corpses() : [];
      for (var i = 0; i < cs.length; i++) if (cs[i] && cs[i].id === site.ref) return !!(this.mapmemFoodKnown && !this.mapmemFoodKnown(cs[i]));
      return false;
    },
    // objHaulFromSite(vid, hx, hy, o, site) (r13 2026-10-17): build the HAUL
    // objective for a remembered carcass site. Extracted from the lottery
    // path so the dawn-after-kill prioritization builds byte-identical
    // objectives. The caller sets o.kind = 'HAUL' first.
    objHaulFromSite(vid, hx, hy, o, site) {
      var v = this.state.village;
      // HAUL: go back for the remembered carcass. The target is a real
      // remembered node, not a random direction — this is the cross-node
      // objective. They tell the hall where they're going (gossip spread:
      // listeners gain the memory secondhand).
      o.purpose = 'haul'; o.state = 'ready'; o.indoor = false;
      o.tx = site.nx; o.ty = site.ny;
      o.targetRef = site.ref; o.haulLabel = site.label; o.haulSite = site;
      var hdist = this.objDist(hx, hy, site.nx, site.ny);
      o.tightness = Math.max(1, hdist);
      o.partsLeft = 2 * hdist + 3;
      o.targetVid = null; o.companion = null;
      // why they go, and what they mean to bring (killCarry.js haulNews,
      // foodStore.js havenBringingToday)
      o.haulWhy = this.objHaulStrange(site) ? 'strange' : 'food';
      o.haulKcal = 0; o.haulUnknown = null; o.haulKg = 0; o.haulLeft = 0; o.haulGone = null;
      o.haulExpect = this.mapmemHaulLoad ? this.mapmemHaulLoad(vid, site) : 0;
      try {
        var _mates = (v.roster || []).filter(function (id) {
          if (id === vid) return false;
          try { var _self = this.villagerId; if (id === _self) return false; } catch (e) {}
          try { var nd = this.npcNode(id); return !!(nd && nd.nx === hx && nd.ny === hy); }
          catch (e) { return false; }
        }, this);
        for (var _ti = 0; _ti < Math.min(2, _mates.length); _ti++) {
          try { this.mapmemTell(vid, _mates[_ti]); } catch (e) {}
        }
      } catch (e) {}
      return o;
    },
    // RETURN-TO-FIGHT (gap-routing 2026-10-27): the fight-memory store and
    // the hunt offer. The store is per-villager, on the village record:
    // state.village.monsterSightings[vid] = [{mid, tx, ty, day, part}].
    // A memory is earned only by actually fighting a living world monster
    // at that tile (recorded from resolveWildMonsterEncounter in game.js
    // — never from a mere sighting, never from gossip, never from the
    // monster list). It is never shared with villagers who were not
    // there, and it carries no live-monster lookup: the hunt target is
    // the remembered tile, whether or not the beast is still on it when
    // the villager arrives. That is the whole knowledge gate — a villager
    // goes back to where they fought, never to a tile the game knows
    // about but they do not.
    // objNoteMonsterSighting(vid, mid, tx, ty): record or refresh one
    // memory. Cap 4 per villager, oldest dropped first. Returns the
    // entry, or null on bad input. Never throws into the caller.
    objNoteMonsterSighting(vid, mid, tx, ty) {
      try {
        if (!vid || !mid || tx == null || ty == null) return null;
        if (vid === this.villagerId) return null; // the player is not a routed villager
        var v = this.state.village;
        v.monsterSightings = v.monsterSightings || {};
        var list = v.monsterSightings[vid] || (v.monsterSightings[vid] = []);
        var day = 0, part = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        try { part = this.dayPart || 0; } catch (e) {}
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].mid === mid && list[i].tx === tx && list[i].ty === ty) {
            list[i].day = day; list[i].part = part;
            try {
              if (typeof this.vbrainMarkPerception === 'function') {
                this.vbrainMarkPerception(vid, 'monster_sighting');
              }
            } catch (e) {}
            return list[i];
          }
        }
        var entry = { mid: mid, tx: tx, ty: ty, day: day, part: part };
        list.push(entry);
        while (list.length > 4) list.shift();
        // Seam 9: a fought-monster memory is a perception-changing event —
        // authorize one mid-day re-score of this villager's lead.
        try {
          if (typeof this.vbrainMarkPerception === 'function') {
            this.vbrainMarkPerception(vid, 'monster_sighting');
          }
        } catch (e) {}
        return entry;
      } catch (e) { return null; }
    },
    // objDropMonsterSighting(vid, mid, tx, ty): remove one memory — used
    // when a hunter reaches the remembered tile and the quarry is gone
    // (they checked; it is gone). Returns true when something was removed.
    objDropMonsterSighting(vid, mid, tx, ty) {
      try {
        var v = this.state.village;
        var list = (v.monsterSightings || {})[vid] || [];
        var kept = [], dropped = false;
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].mid === mid && list[i].tx === tx && list[i].ty === ty) { dropped = true; continue; }
          kept.push(list[i]);
        }
        if (v.monsterSightings) v.monsterSightings[vid] = kept;
        return dropped;
      } catch (e) { return false; }
    },
    // objVillagerArmed(vid): the readiness gate's weapon test, reused
    // (standing.js waveCombatReadiness): a weapon equipped, or a weapon
    // item carried. Fail-closed: any read error means unarmed.
    objVillagerArmed(vid) {
      try {
        var vp = this.vpOf ? this.vpOf(vid) : null;
        if (!vp || vp.dead) return false;
        var S = (typeof globalThis !== 'undefined' && globalThis.Scattering) || {};
        var eq = S.equipment || null;
        if (eq) {
          if (typeof eq.meleeWeaponOf === 'function' && eq.meleeWeaponOf(vp)) return true;
          if (typeof eq.rangedWeaponOf === 'function' && eq.rangedWeaponOf(vp)) return true;
        }
        var itemDefs = (this.data && this.data.items) || [];
        var items = vp.items || [];
        for (var i = 0; i < items.length; i++) {
          var e = items[i];
          var iid = (typeof e === 'string') ? e : (e && (e.itemId || e.id));
          if (!iid) continue;
          for (var j = 0; j < itemDefs.length; j++) {
            if (itemDefs[j] && itemDefs[j].id === iid && itemDefs[j].weapon) return true;
          }
        }
        return false;
      } catch (e) { return false; }
    },
    // objHuntCandidate(vid, hx, hy): the best fresh fight memory that may
    // be offered as a HUNT errand, or null. Gates, all of them:
    // fresh (no older than 3 days), armed, within roaming range, not
    // sheltering, not resting off today's bad flee. Nearest fresh memory
    // wins — the shortest walk to the most recent fight.
    objHuntCandidate(vid, hx, hy) {
      try {
        if (!vid || vid === this.villagerId) return null;
        var vp = this.vpOf ? this.vpOf(vid) : null;
        if (!vp || vp.dead) return null;
        try { if (this.isSheltered && this.isSheltered(vid)) return null; } catch (e) {}
        try { if (this.isPostFleeResting && this.isPostFleeResting(vid)) return null; } catch (e) {}
        if (!this.objVillagerArmed(vid)) return null;
        var maxD = 0;
        try { maxD = Math.max(0, this.npcMaxDist(vid)); } catch (e) { return null; }
        if (maxD < 1) return null;
        var list = (((this.state || {}).village || {}).monsterSightings || {})[vid] || [];
        if (!list.length) return null;
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        var best = null, bestDist = 1e9;
        for (var i = 0; i < list.length; i++) {
          var s = list[i];
          if (!s || !s.mid) continue;
          var age = day - (s.day || 0);
          if (age < 0 || age > 3) continue; // stale: older than 3 days is not hunted on
          var d = this.objDist(s.tx, s.ty, hx, hy);
          if (d < 1 || d > maxD) continue;
          if (d < bestDist) { bestDist = d; best = s; }
        }
        if (!best) return null;
        return { mid: best.mid, tx: best.tx, ty: best.ty, day: best.day };
      } catch (e) { return null; }
    },
    // objHuntFromSite(vid, hx, hy, o, site): build the HUNT objective for
    // a fight memory. Same shape as objHaulFromSite: a real remembered
    // node, a tightness, a clock. The provenance rides on the objective
    // (huntMid/huntTx/huntTy/huntDay) so any reader — including the
    // panel — can check the route against the memory it came from.
    objHuntFromSite(vid, hx, hy, o, site) {
      o.purpose = 'hunt'; o.state = 'ready'; o.indoor = false;
      o.tx = site.tx; o.ty = site.ty;
      o.huntMid = site.mid; o.huntTx = site.tx; o.huntTy = site.ty; o.huntDay = site.day;
      var hdist = this.objDist(hx, hy, site.tx, site.ty);
      o.tightness = Math.max(1, hdist);
      o.partsLeft = 2 * hdist + 3;
      o.targetVid = null; o.companion = null;
      return o;
    },
    // VISIT target: someone they actually know — same fire-group, or someone
    // the village trusts (familiar face), or someone away worth checking on.
    objVisitTarget(vid) {
      var v = this.state.village;
      var roster = (v.roster || []).filter(function (id) {
        if (id === vid) return false;
        try { var vp = this.vpOf(id); if (vp && vp.dead) return false; } catch (e) {}
        try { if (this.isEngaged(id)) return false; } catch (e) {}
        return true;
      }, this);
      if (!roster.length) return null;
      var mates = {};
      try {
        for (var gi = 0; gi < (v.groups || []).length; gi++) {
          var gr = v.groups[gi];
          if (gr.members && gr.members.indexOf(vid) !== -1) {
            for (var mi = 0; mi < gr.members.length; mi++) mates[gr.members[mi]] = true;
          }
        }
      } catch (e) {}
      var scored = [];
      for (var i = 0; i < roster.length; i++) {
        var id = roster[i], s = 0;
        if (mates[id]) s += 3;
        var tr = 0;
        try { tr = (v.trust || {})[id] || 0; } catch (e) {}
        if (tr > 40) s += 2; else if (tr > 20) s += 1;
        var away = null;
        try { away = (v.away || {})[id]; } catch (e) {}
        if (away) s += 2; // checking on someone out there is a real errand
        if (s > 0) scored.push({ id: id, s: s });
      }
      if (!scored.length) return null;
      scored.sort(function (a, b) { return b.s - a.s; });
      return scored[0].id;
    },

    // ---------- 2. DEPARTURE DANGER CHECK ----------
    // Before leaving: read the world. Recent monster activity comes from
    // village gossip THIS villager heard (attack/death/murder/raid within
    // 3 days). Rain makes it miserable. Distance and temperament move the
    // needle. Verdicts: go / ask (bring someone) / tighten (short errand
    // only) / defer (stay).
    //
    // objResourceLiveSnap — live pantry kcal + cistern days, no write.
    // Perception writers (objResourceSee / at-haven belief refresh) copy
    // this into the per-villager belief store; away readers never call it.
    objResourceLiveSnap() {
      var v = this.state.village || {};
      var pantryKcal = 0;
      try { pantryKcal = this.pantryKcalLive ? this.pantryKcalLive(v) : 0; } catch (e) { pantryKcal = 0; }
      var pantryDays = null;
      try {
        if (this.pantryDaysEstimate) {
          var pd = this.pantryDaysEstimate();
          if (typeof pd === 'number' && isFinite(pd)) pantryDays = pd;
        }
      } catch (e) {}
      var waterClean = 0, waterDirty = 0;
      try {
        waterClean = ((v.water || {}).clean || 0);
        waterDirty = ((v.water || {}).dirty || 0);
      } catch (e) {}
      var waterSupply = waterClean + waterDirty;
      var liv = 0;
      try {
        for (var i = 0; i < (v.roster || []).length; i++) {
          var vp = this.vpOf((v.roster || [])[i]);
          if (vp && !vp.dead) liv++;
        }
      } catch (e) {}
      var rosterN = Math.max(1, liv || ((v.roster || []).length) || 1);
      var waterDays = waterSupply / (2 * rosterN);
      return {
        pantryKcal: pantryKcal,
        pantryDays: pantryDays,
        waterClean: waterClean,
        waterDirty: waterDirty,
        waterSupply: waterSupply,
        waterDays: waterDays,
        rosterN: rosterN,
      };
    },
    // objResourceSee(vid) — perception write: this villager saw the bins
    // and cistern (at haven, or freezing the view on departure). Writer
    // rule: only perception / lived-event code may write belief.
    objResourceSee(vid) {
      if (!vid) return null;
      var day = 0;
      try { day = this.state.scholar.day; } catch (e) {}
      var snap = this.objResourceLiveSnap();
      var v = this.state.village;
      v.resourceBelief = v.resourceBelief || {};
      var bel = {
        pantryKcal: snap.pantryKcal,
        pantryDays: snap.pantryDays,
        waterClean: snap.waterClean,
        waterDirty: snap.waterDirty,
        waterSupply: snap.waterSupply,
        waterDays: snap.waterDays,
        rosterN: snap.rosterN,
        seenDay: day,
      };
      v.resourceBelief[vid] = bel;
      return bel;
    },
    // objResourceBelief(vid) — ONE believed pantry/cistern read
    // (VILLAGER-BRAIN seam 4 remainder). Food-security gate, FORAGE/WATER
    // urgency, and village-resource favors consume this. At haven: see
    // live and refresh the store. Away / forced-stale: last-seen only —
    // never live globals. Unknown (never seen) fails closed: no village
    // resource urgency invented from omniscience.
    objResourceBelief(vid) {
      var day = 0;
      try { day = this.state.scholar.day; } catch (e) {}
      var away = false;
      try { away = !!((this.state.village.away || {})[vid]); } catch (e) {}
      // Test / call-site seam: force a stale read without inventing away.
      var forceStale = false;
      try { forceStale = !!(this._resourceBeliefForceStale && this._resourceBeliefForceStale[vid]); } catch (e) {}
      if (!away && !forceStale) {
        var seen = null;
        try { seen = this.objResourceSee(vid); } catch (e) {}
        if (!seen) {
          return {
            pantryKcal: null, pantryDays: null, waterClean: null, waterDirty: null,
            waterSupply: null, waterDays: null, rosterN: null,
            seenDay: null, staleDays: null, fromLive: false, unknown: true,
          };
        }
        return {
          pantryKcal: seen.pantryKcal,
          pantryDays: seen.pantryDays,
          waterClean: seen.waterClean,
          waterDirty: seen.waterDirty,
          waterSupply: seen.waterSupply,
          waterDays: seen.waterDays,
          rosterN: seen.rosterN,
          seenDay: seen.seenDay,
          staleDays: 0,
          fromLive: true,
          unknown: false,
        };
      }
      var stored = null;
      try { stored = ((this.state.village.resourceBelief || {})[vid]) || null; } catch (e) {}
      if (!stored) {
        return {
          pantryKcal: null, pantryDays: null, waterClean: null, waterDirty: null,
          waterSupply: null, waterDays: null, rosterN: null,
          seenDay: null, staleDays: null, fromLive: false, unknown: true,
        };
      }
      var staleDays = day - (stored.seenDay || day);
      if (staleDays < 0) staleDays = 0;
      return {
        pantryKcal: stored.pantryKcal,
        pantryDays: stored.pantryDays,
        waterClean: stored.waterClean,
        waterDirty: stored.waterDirty,
        waterSupply: stored.waterSupply,
        waterDays: stored.waterDays,
        rosterN: stored.rosterN,
        seenDay: stored.seenDay,
        staleDays: staleDays,
        fromLive: false,
        unknown: false,
      };
    },

    // objDangerBelief(vid) — ONE heard-filtered danger read (VILLAGER-BRAIN
    // seam 4 / game-gaps item 2). Door (objDanger), village danger
    // (objVillageDanger), rally (objRallyFreshRaid) and the safety drive
    // (villager-goals dangerHeard → threat) all consume this. Gossip
    // counts only if vid is in its heard list; a raid nobody told them
    // about arms nothing for them.
    objDangerBelief(vid) {
      var score = 0, threat = false, freshRaid = false;
      var day = 0;
      try { day = this.state.scholar.day; } catch (e) {}
      try {
        var g = (this.state.village.gossip || []);
        for (var i = 0; i < g.length; i++) {
          var entry = g[i];
          if ((entry.heard || []).indexOf(vid) === -1) continue;
          if (day - (entry.day || 0) > 3) continue;
          var a = entry.action;
          // RAID WARNING (rogue P1 2026-10-22): a raid warning is danger —
          // it moves departures and mid-trip re-targeting alike, same
          // weight as an attack.
          if (a === 'attack' || a === 'murder' || a === 'raid') {
            score += 2;
            threat = true;
            if (a === 'raid') freshRaid = true;
          } else if (a === 'death') {
            score += 1;
          }
        }
        if (score > 4) score = 4;
      } catch (e) {}
      return { score: score, threat: threat, freshRaid: freshRaid };
    },
    objDanger(vid, tx, ty, hx, hy) {
      var belief = { score: 0 };
      try { belief = this.objDangerBelief(vid) || belief; } catch (e) {}
      var score = belief.score || 0;
      try { if (this.state.weather === 'rain') score += 1; } catch (e) {}
      var dist = this.objDist(tx, ty, hx, hy);
      var maxD = 1;
      try { maxD = Math.max(1, this.npcMaxDist(vid)); } catch (e) {}
      if (dist > maxD) score += 2;
      else if (dist > Math.ceil(maxD * 0.66)) score += 1;
      var temp = 'steady';
      try { temp = this.npcTemper(vid); } catch (e) {}
      if (temp === 'cautious' || temp === 'withdrawn') score += 1;
      if (temp === 'bold' || temp === 'restless') score -= 1;
      try { if (this.npcGoal(vid) === 'escape') score -= 2; } catch (e) {} // the desperate don't count danger
      if (score < 0) score = 0;
      var verdict = score <= 1 ? 'go' : score <= 3 ? 'ask' : score <= 5 ? 'tighten' : 'defer';
      return { score: score, verdict: verdict };
    },
    // objVillageDanger(vid): the world-level part of the danger check
    // (this hearer's gossip belief + weather, no distance). Used to gate
    // expedition launches for THAT villager — same heard filter as the door.
    objVillageDanger(vid) {
      var score = 0;
      try { score = (this.objDangerBelief(vid) || {}).score || 0; } catch (e) {}
      try { if (this.state.weather === 'rain') score += 1; } catch (e) {}
      return score;
    },
    // RALLY-GUARD (win-drives 2026-11-03, Drive 1): did THIS villager hear
    // a fresh raid? Same 3-day window and heard filter as objDangerBelief.
    // A raid they were never told about arms nothing for them.
    objRallyFreshRaid(vid) {
      try { return !!(this.objDangerBelief(vid) || {}).freshRaid; } catch (e) {}
      return false;
    },
    // Companion self-commit for an accepted GUARD offer (VILLAGER-BRAIN
    // Phase 4). Only the companion's own objective is written — never from
    // the asker's draft. Clears goal annotation and hunt provenance the
    // same way a fresh objPick does, so a drafted GUARD never carries a
    // prior HUNT mid.
    objCommitGuardOffer(cid, offer) {
      if (!cid || !offer) return null;
      var co2 = this.objOf(cid);
      if (!co2) return null;
      co2.kind = 'GUARD';
      co2.purpose = offer.purpose || 'guard';
      co2.foodRole = offer.foodRole || null;
      co2.state = 'ready';
      co2.goal = null; co2.goalLine = null;
      co2.huntMid = null; co2.huntTx = null; co2.huntTy = null; co2.huntDay = null;
      try { co2.followsUsed = 0; } catch (e) {}
      co2.tx = offer.tx; co2.ty = offer.ty;
      co2.targetVid = offer.targetVid != null ? offer.targetVid : null;
      co2.tightness = offer.tightness;
      co2.partsLeft = offer.partsLeft;
      co2.indoor = false;
      co2.companion = offer.companion != null ? offer.companion : null;
      return co2;
    },
    // ASK: find someone to walk with. A companion with their own outdoor
    // errand is ideal; otherwise the willing (bold, warm, trusting, sociable).
    // Both are marked away together, and the village hears about it.
    // opts.rallyOnly (rally-guard drive): only villagers whose reason is
    // protection or ambition ('protect' / 'prove' / 'lead') volunteer —
    // the drive's reason IS the goal, so anyone else is not a volunteer
    // for this drive, and no fallback to other companions happens.
    // Phase 4: the asker does NOT overwrite the companion's objective.
    // Eligible companions receive a GUARD candidate with terms advertised;
    // npcInviteDecision (kind 'lure') is the arbiter. On accept, the
    // companion self-commits via objCommitGuardOffer. On refuse, try the
    // next candidate — nobody's objective is touched. opts.roll pins the
    // invite roll for tests (same seam as bond / party invites).
    objAskCompanion(vid, obj, hx, hy, opts) {
      var rallyOnly = !!(opts && opts.rallyOnly);
      var v = this.state.village;
      var roster = v.roster || [];
      var tripDist = this.objDist(obj.tx, obj.ty, hx, hy);
      var cands = [];
      for (var i = 0; i < roster.length; i++) {
        var id = roster[i];
        if (id === vid || id === this.villagerId) continue;
        var vp = null;
        try { vp = this.vpOf(id); } catch (e) {}
        if (vp && vp.dead) continue;
        try { if (this.isEngaged(id)) continue; } catch (e) {}
        try { if ((v.away || {})[id]) continue; } catch (e) {}
        // SICK (crisis leg 2026-10-22): the feverish stay home — a sick
        // villager is never asked to walk guard. Their own objMaybeDepart
        // gates them, but the companion departs inside the LEADER's call,
        // so without this filter the gate never sees them.
        try { if ((v.sick || {})[id]) continue; } catch (e) {}
        // HAVEN MEDIC DUTY (sim-medicduty-a): the duty holder is never
        // picked as a companion/guard — the camp healer stays at Haven.
        try { if (this.medicDutyHolder && this.medicDutyHolder() === id) continue; } catch (e) {}
        // ASKED WORK IS THE DAY (w5 2026-12-24): someone doing what you asked
        // is not called off it to walk with a forager, which was a second
        // day's gathering on top of the asked one.
        if ((v.assignments || {})[id] || Object.values(v.taskLeads || {}).includes(id)) continue;
        // DORMANT MOTIVATIONS (rogue P1): 'alone' villagers are never asked
        // to walk guard — leave them be. Reads the GENERATED npcGoal.
        try { if (this.npcGoal && this.npcGoal(id) === 'alone') continue; } catch (e) {}
        // RALLY-GUARD (win-drives 2026-11-03): rally volunteers only —
        // protect/prove/lead AND they personally heard the fresh raid
        // (objDangerBelief / objRallyFreshRaid). An unhearing villager
        // does not act on a raid they were never told about.
        if (rallyOnly) {
          var _rg = null;
          try { _rg = this.npcGoal ? this.npcGoal(id) : null; } catch (e) {}
          if (_rg !== 'protect' && _rg !== 'prove' && _rg !== 'lead') continue;
          try { if (!(this.objRallyFreshRaid && this.objRallyFreshRaid(id))) continue; } catch (e) { continue; }
        }
        var node = null;
        try { node = this.npcNode(id); } catch (e) { continue; }
        if (!node || node.nx !== hx || node.ny !== hy) continue;
        // tight goals: the companion must actually be willing to walk that far
        var cmax = 1;
        try { cmax = Math.max(1, this.npcMaxDist(id)); } catch (e) {}
        if (tripDist > cmax) continue;
        // Ranking is one shared companionScore (OVE-54) — eligibility
        // filters above stay local; no private door formula.
        var s = 0;
        try {
          s = this.companionScore
            ? this.companionScore(vid, id, { context: 'door' })
            : 0;
        } catch (e) { s = 0; }
        if (s > 0) cands.push({ id: id, s: s });
      }
      if (!cands.length) return null;
      // companionRank tie-breaks by id so door/party/company agree.
      try {
        if (this.companionRank) {
          cands = this.companionRank(vid, cands.map(function (c) { return c.id; }), { context: 'door' });
        } else {
          cands.sort(function (a, b) { return b.s - a.s; });
        }
      } catch (e) {
        cands.sort(function (a, b) { return b.s - a.s; });
      }
      // Advertise the GUARD offer (terms the companion's arbiter weighs).
      // Walk ranked candidates: each decides via npcInviteDecision; a
      // refuse leaves that villager's objective untouched.
      var offerBase = {
        kind: 'GUARD',
        purpose: 'guard',
        tx: obj.tx,
        ty: obj.ty,
        tightness: obj.tightness,
        partsLeft: obj.partsLeft,
        targetVid: vid,
        companion: vid,
      };
      // TWO GATHER MORE THAN ONE (work food, 2026-12-17): who walks out with a
      // forager to watch their back guards them and gathers alongside them;
      // they bring their own catch home, not just company. A rally volunteer
      // who heard the raid (below) came to guard, and only guards.
      try {
        if (!rallyOnly && obj.purpose === 'forage' && this.workFoodOn && this.workFoodOn()) offerBase.foodRole = 'gather';
      } catch (eCo) { console.warn('[objectives] companion gathers', eCo); }
      // RALLY-GUARD: protect/prove/lead who heard the raid are volunteering,
      // not being lured. Skip the invite lottery so this path draws no new
      // RNG (win-drives 2026-11-03 bit-identity). Still commit via
      // objCommitGuardOffer so the companion writes their OWN objective
      // (Phase 4 no-cross-write).
      if (rallyOnly) {
        var rgId = cands[0].id;
        var rgOffer = Object.assign({}, offerBase);
        try {
          this._lastCompanionAsk = {
            asker: vid, candidate: rgId, offer: rgOffer,
            decision: { accept: true, chance: 100, roll: null, reasons: ['rally-volunteer'] },
            accepted: true,
          };
        } catch (e) {}
        try { this.objCommitGuardOffer(rgId, rgOffer); } catch (e) { return null; }
        obj.companion = rgId;
        return rgId;
      }
      for (var ci = 0; ci < cands.length; ci++) {
        var cid = cands[ci].id;
        var decideOpts = { kind: 'lure', offer: Object.assign({}, offerBase) };
        if (opts && typeof opts.roll === 'number') decideOpts.roll = opts.roll;
        var decision = null;
        try {
          decision = this.npcInviteDecision
            ? this.npcInviteDecision(cid, vid, decideOpts)
            : { accept: true, chance: 100, reasons: ['no-invite-decider'] };
        } catch (e) { decision = null; }
        // Stash last decision for probes (off-state; never saved).
        try {
          this._lastCompanionAsk = {
            asker: vid, candidate: cid, offer: decideOpts.offer,
            decision: decision, accepted: !!(decision && decision.accept),
          };
        } catch (e) {}
        if (!(decision && decision.accept)) continue; // refuse — objective untouched
        // Accept: companion commits the advertised GUARD terms themselves.
        try { this.objCommitGuardOffer(cid, decideOpts.offer); } catch (e) { continue; }
        obj.companion = cid;
        return cid;
      }
      return null;
    },
    // HEAL GATE (departure heal gate, lever 2026-10-13): objective
    // departures get the expedition 70-HP heal check (villagerHealCheck in
    // game.js: pharmacy -> healer -> sit-out). A hurt villager is patched
    // before ranging out; with no help at hand they rest at haven for the
    // day instead of walking out at 22 HP (r16 arm C census: 22/27 wave-1
    // NPC monster deaths were non-expedition purposes, median entry hp 22).
    // One verdict per villager per day (hurtGate): a patched villager isn't
    // re-healed on a second departure, and a sat-out one isn't re-narrated.
    // LEAVE is exempt from the sit-out — the desperate still walk out,
    // patched first when help is at hand. Returns true when cleared.
    objHealGate(vid, obj, hx, hy, playerAtHaven) {
      var v = this.state.village || {};
      var today = 0;
      try { today = (this.state.scholar || {}).day || 0; } catch (e) {}
      v.hurtGate = v.hurtGate || {};
      var g = v.hurtGate[vid];
      if (g && g.day === today) return !g.satOut; // already verdicts today — silent
      if (!this.villagerHealCheck) return true;
      var nm = 'Someone';
      try { nm = this.displayName(vid).split(' ')[0]; } catch (e) {}
      var sat = false;
      try { sat = !!this.villagerHealCheck(vid, nm, { noSitOut: !!(obj && obj.kind === 'LEAVE') }); } catch (e) {}
      v.hurtGate[vid] = { day: today, satOut: sat };
      return !sat;
    },
    // objFooting(vid, x, y, away): the strain of this step's ground, and the
    // fall when it has built up (FOOTING above). The strain starts each person
    // at a point read from their id, never a roll, so a village does not fall
    // in step. Walk-outs (purpose 'leave') are no longer Haven's to hurt.
    // Returns { dmg, ground } when they fall, else null.
    objFooting(vid, x, y, away) {
      if (!away || away.purpose === 'leave') return null;
      var t = null;
      try { t = this.tileAt ? this.tileAt(x, y) : null; } catch (e) { return null; }
      var ground = t && t.type;
      var f = FOOTING[ground] || 0;
      if (!f) return null;
      var v = this.state.village || {};
      v.footing = v.footing || {};
      if (v.footing[vid] == null) {
        var h = 0, sid = String(vid);
        for (var i = 0; i < sid.length; i++) h = ((h << 5) - h + sid.charCodeAt(i)) | 0;
        v.footing[vid] = Math.abs(h) % FALL_AT;
      }
      var night = false;
      try { night = !!(this.isNight && this.isNight()); } catch (e) { night = false; }
      var temp = 'steady';
      try { temp = this.npcTemper(vid); } catch (e) { temp = 'steady'; }
      var tf = temp === 'bold' ? 1.5 : temp === 'cautious' ? 0.6 : 1;
      var lvl = 0;
      try { lvl = (this.villagerTrackLevel && this.npcXp) ? (this.villagerTrackLevel(this.npcXp(vid).field || 0) || 0) : 0; } catch (e) { lvl = 0; }
      v.footing[vid] += f * (night ? 2 : 1) * tf / (1 + 0.5 * lvl);
      if (v.footing[vid] < FALL_AT) return null;
      v.footing[vid] -= FALL_AT;
      // How bad: the ground, the dark, and a bold walker going down at speed.
      var dmg = Math.min(28, 13 + 4 * f + (night ? 3 : 0) + (temp === 'bold' ? 2 : 0));
      var nm = 'Someone';
      try { nm = this.displayName(vid).split(' ')[0]; } catch (e) { nm = 'Someone'; }
      var why = (night ? 'in the dark, ' : '') + (temp === 'bold' ? 'moving too fast on ' : 'a bad step on ') + (FOOT_WORD[ground] || 'bad ground');
      var left = this.villagerMishap(vid, dmg, why);
      if (left > 0 && this.playerAtHaven && this.playerAtHaven()) this.say('🩹 Word comes back: ' + nm + ' went down hard, ' + why + '. (health ' + left + '/100)');
      try { if (this.tele) this.tele('trip_fall', { who: vid, ground: ground, night: night, temper: temp, dmg: dmg, purpose: away.purpose }); } catch (e) { console.warn('[objectives] fall tele', e); }
      return { dmg: dmg, ground: ground };
    },
    // villagerMishap(vid, dmg, how): a trip wound, through hurtVillager (worn
    // avoidance, death refusals and the death pipeline). When the bearer is
    // beside them (same or next tile), leech takes half on the bearer and
    // field surgery holds a lethal wound at 1. Returns health left (0 = dead).
    villagerMishap(vid, dmg, how) {
      var v = this.state.village || {};
      v.health = v.health || {};
      var cur = v.health[vid] !== undefined ? v.health[vid] : 100;
      var beside = false;
      try { var nd = this.npcNode(vid); beside = !!(this.map && nd && Math.abs(this.map.px - nd.nx) <= 1 && Math.abs(this.map.py - nd.ny) <= 1); } catch (e) { beside = false; }
      var nm = 'Someone';
      try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
      var taken = dmg;
      if (beside && this.giftOn && this.giftOn('leech')) {
        var half = Math.ceil(dmg / 2);
        taken = dmg - half;
        this.state.scholar.health = Math.max(1, this.state.scholar.health - half);
        var vt = v.trust = v.trust || {}; vt[vid] = Math.min(100, (vt[vid] || 10) + 5);
        this.say('You step in to catch ' + nm + '. You take ' + half + ' of it. They owe you. (leech: trust +5)');
        try { if (this.noteAbilityUse) this.noteAbilityUse('leech'); } catch (e) { console.warn('[objectives] leech note', e); }
      }
      if (beside && taken > 0 && cur - taken <= 0 && cur > 0 && this.hasKnowledgeUnlock && this.hasKnowledgeUnlock('field_surgery')) {
        taken = cur - 1;
        this.say(nm + '\'s wound would not close — so you close it. Boiled thread, steady hands, an hour you will not forget. ' + nm + ' lives. (Field surgery: held at 1 health.)');
      }
      try { this.hurtVillager(vid, taken, "a wound that wouldn't close"); } catch (e) { console.warn('[objectives] mishap hurt', e); }
      var dead = false;
      try { dead = (v.roster || []).indexOf(vid) < 0 || !!(this.vpOf(vid) || {}).dead; } catch (e) { dead = false; }
      if (dead) {
        if (this.playerAtHaven && this.playerAtHaven()) { try { this.say(this.griefLine(vid, nm, ' is gone. The fall was too much: ' + how + '.')); } catch (e) { this.say(nm + ' is gone. The fall was too much.'); } }
        else {
          var sch = this.state.scholar;
          sch.awayNews = sch.awayNews || [];
          if (sch.awayNews.length < 8) sch.awayNews.push('💀 ' + nm + ' died while you were gone: a fall on a trip, ' + how + '.');
        }
        try { if (this.deathGriefBeat) this.deathGriefBeat(vid); } catch (e) { console.warn('[objectives] grief beat', e); }
        return 0;
      }
      return v.health[vid] !== undefined ? v.health[vid] : 100;
    },
    // tripBackWord(at): when that part of the day is over, as people say it.
    // Trips come home at the turn of a part (npcNodeTravel): the last part of
    // a trip out, in day * 4 + part.
    tripBackWord(at) {
      var days = Math.floor(at / 4) - this.state.scholar.day, q = at % 4;
      if (days > 1) return 'in ' + (['', '', 'two', 'three', 'four'][days] || days) + ' days';
      if (q === 3) return days ? 'late tomorrow night' : 'late tonight';
      return ['by midday', 'by dusk', 'by dark'][q] + (days ? ' tomorrow' : '');
    },
    // tripSaid(vid, obj): when they expect to be back, worked out from the
    // trip they planned (the lead, 2026-12-24: "Back before dark" was said by
    // foragers who are out until the night is over). null for whoever sets off
    // without knowing: a wander, a haul, the old ruin, walking away.
    tripSaid(vid, obj) {
      if (['forage', 'water', 'traps', 'visit', 'guard', 'hunt'].indexOf(obj.purpose) < 0 || !(obj.partsLeft > 0)) return null;
      var at = this.state.scholar.day * 4 + this.dayPart + obj.partsLeft, w = this.tripBackWord(at), h = 0, id = String(vid);
      for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
      return { at: at, word: w, said: [' Back ' + w + ', they say.', ' They mean to be home ' + w + '.', ' "Look for me ' + w + '."', ' Home ' + w + ', if it goes well.'][h % 4] };
    },
    objDepart(vid, obj, hx, hy, playerAtHaven) {
      // HEAL GATE (2026-10-13): hurt villagers are patched or sat out
      // (objHealGate) BEFORE the move. Returns true when they departed.
      try {
        if (this.objHealGate && !this.objHealGate(vid, obj, hx, hy, playerAtHaven)) return false;
      } catch (e) {}
      var v = this.state.village;
      var s = this.state.scholar;
      var node = null;
      try { node = this.npcNode(vid); } catch (e) { return; }
      // THE REST OF AN ASKED DAY (w5 2026-12-24): someone asked to forage or
      // fish worked the morning before they set out. The trip is the rest of
      // that day, on the same ground, and brings the rest of the same haul
      // home (foodStore.js dutyFood, foodTripHaul); never a second day.
      var _dt = obj.purpose === 'forage' && this.workFoodOn && this.workFoodOn() ? (v.dutyTrip || {})[vid] : null;
      if (_dt && _dt.day !== s.day) _dt = null;
      // Named in a case and staying for it (betrayal.js caseHolds): not somebody's companion either.
      if (!_dt && this.caseHolds && this.objCaseTrip(obj) && this.caseHolds(vid)) return false;
      var _rest = null;
      if (_dt && _dt.left > 0 && _dt.got && _dt.role === (obj.foodRole || 'gather')) {
        _rest = { kcal: _dt.kcal * _dt.left / _dt.parts, parts: _dt.left, got: _dt.got };
        obj.tx = _dt.ground.x; obj.ty = _dt.ground.y;
      }
      this.npcSetNode(vid, obj.tx, obj.ty);
      // The work they last went out to do (party.js partyWorkUndone names it).
      if (/^(FORAGE|HUNT|TRAPS|FISH|WATER|HAUL)$/.test(obj.kind || '')) { v.lastWork = v.lastWork || {}; v.lastWork[vid] = { kind: obj.kind, day: s.day || 0 }; try { if (this.sendHomeTripMade) this.sendHomeTripMade(vid, obj.kind); } catch (eSH) { console.warn('[objectives] trip made', eSH); } }
      try { this.npcSetInside(vid, false); } catch (e) {}
      // A FORAGER'S DAY (work food, 2026-12-17): a food trip is out for the
      // daylight left (dawn: dawn, midday and dusk) and home by night, not a
      // drawn length; a danger-tightened trip keeps its short leash.
      var _dayTrip = false;
      try {
        if (obj.purpose === 'forage' && this.workFoodOn && this.workFoodOn()) {
          var _dp = this.dayPart || 0;
          var _day = _dp < 3 ? 3 - _dp : 1;
          if (_dt) { _day = Math.max(1, Math.min(_day, _dt.left)); _dt.left = 0; }
          obj.partsLeft = obj.tightened ? Math.min(_day, obj.partsLeft || 2) : _day;
          // HOME AT NIGHTFALL (tile fun, 2026-12-31): a trip comes home at the
          // turn after its last part out (npcNodeTravel runs before the
          // clock moves), so a forager given the daylight left was out the
          // whole night and home at the day's end, and said "back late
          // tonight". Out for the daylight, they walk in as night falls: the
          // last part out is dusk. The haul still counts the daylight parts
          // the day was for (npcNodeTravel: dayTrip adds the part the turn
          // has not counted). A danger-tightened leash and a night start are
          // as before.
          // Only a trip that runs to the dark is shortened (_dp + partsLeft
          // reaches the night part): the rest of an asked day begun at dawn
          // (two parts, _dt) already walks in as night falls. Shortened, it
          // came home at dusk carrying the dusk part's food, then went out
          // again at dusk for that same part and stayed out the night
          // (famine 2027-01-01: Haven's food trips doubled, and the ground
          // it shares with its neighbours was stripped twice for one day).
          if (!obj.tightened && _dp < 3 && obj.partsLeft >= 2 && _dp + obj.partsLeft >= 3) { obj.partsLeft -= 1; _dayTrip = true; }
        }
      } catch (eDay) { console.warn('[objectives] forager day', eDay); }
      v.away = v.away || {};
      // Freeze pantry/cistern belief at departure — last seen before they
      // walk out. Writer is perception (they just saw the bins at haven).
      try { if (this.objResourceSee) this.objResourceSee(vid); } catch (e) {}
      v.away[vid] = {
        nx: obj.tx, ny: obj.ty, purpose: obj.purpose,
        sinceDay: s.day, sincePart: this.dayPart, duration: obj.partsLeft,
      };
      if (_dt) v.away[vid].asked = true; // sent, not their own choice of day
      if (_dayTrip) v.away[vid].dayTrip = true; // out for the daylight, home at nightfall
      // A water run brings home only what it finds: objAwayStep marks the
      // water they stand on (waterFound); objReturnEffect reads it.
      if (obj.purpose === 'water') { v.away[vid].waterRun = obj.waterSearch ? 'search' : 'known'; }
      // WHAT THEY SAID AT THE DOOR: kept with the trip when someone who stays
      // behind was there to hear it (betrayal.js mootDue reads it).
      var _told = this.tripSaid(vid, obj);
      if (_told && (playerAtHaven || (v.roster || []).some(function (id) { return id !== vid && id !== obj.companion && id !== this.villagerId && this.mootAttends(id); }, this))) v.away[vid].saidBack = _told.at;
      // WORK FOOD: a food trip's role (gather, hunt, fish) comes home with it.
      if ((obj.purpose === 'forage' || obj.purpose === 'guard') && obj.foodRole) v.away[vid].role = obj.foodRole;
      if (_rest) v.away[vid].rest = _rest;
      // An asked hunt closes the same way out on the trip as at Haven
      // (game.js askedHuntHome); the rest of a day already begun closed then.
      if (!_rest && obj.purpose === 'forage' && obj.foodRole === 'hunt' && this.foodDayKind && this.foodDayKind(vid) === 'hunt') v.away[vid].askedHunt = true;
      else if (obj.purpose === 'forage' && obj.foodRole === 'hunt' && obj.practiceTask === 'hunt') v.away[vid].dutyHunt = true;
      // STANDING ASKS (w13 2026-12-18, agreed with w9): the day's work is
      // stamped when the person commits to it, so a trip of several days
      // still counts and resolveAssignments does not pay a standing ask for
      // the same task a second time that day.
      try {
        var _wt = ({ gather: 'forage', hunt: 'hunt', fish: 'fish' })[v.away[vid].role] || obj.purpose;
        (v.workedToday = v.workedToday || {})[vid] = { day: s.day, task: _wt };
      } catch (eW) { console.warn('[objectives] worked today', eW); }
      if (obj.purpose === 'medsupply' && this.medSupplyOn && this.medSupplyOn()) {
        try {
          var _ms = this.medSupplyStats(); _ms.departs++;
          _ms.events.push({ ev: 'depart', day: this.medSupplyDay(), vid: vid, x: obj.tx, y: obj.ty, knownDay: obj.medSite ? obj.medSite.knownDay : null });
        } catch (e) {}
        try {
          if (this.medDepartOn && this.medDepartOn()) {
            this.medDepartFate(vid, obj, 'departed', null, null);
            var _v3 = this.state.village;
            if (_v3.medDepartRetry && _v3.medDepartRetry[vid]) delete _v3.medDepartRetry[vid];
          }
        } catch (e) {}
      }
      obj.state = 'out';
      var nm = 'Someone';
      try { nm = this.displayName(vid); } catch (e) {}
      // FOODVOICE2 (2026-10-17): the forage departure line was a single
      // template fired verbatim per departure (up to 6/day on the corpus).
      // A small pool in the speaker's wry-terse register; selection is a
      // deterministic vid+day hash plus a per-day sequence kept OFF-STATE
      // on the Game object — zero engine-RNG draws, zero game-state moves.
      // FOODVOICE2_GATE='0' (testing only) restores the single line.
      var purposeLine, _back = _told ? _told.word : 'when I\'ve found some';
      // GAP-W4-NARR #588/#721: the water departure was the same single
      // stock line every day ("The well won't fill itself."). Water
      // departures share the FOODVOICE2 pool machinery (per-day sequence,
      // no within-day repeats, off-state, zero RNG draws).
      if ((obj.purpose === 'forage' || obj.purpose === 'water') && !(typeof process !== 'undefined' && process.env && process.env.FOODVOICE2_GATE === '0')) {
        var fvToday = 0;
        try { fvToday = (this.state.scholar || {}).day || 0; } catch (e) {}
        if (this._fvDepartDay !== fvToday) { this._fvDepartDay = fvToday; this._fvDepartSeq = 0; this._fvDepartUsed = {}; }
        // A hunter's or a fisher's food trip (foodRole) says what they go to do:
        // a leaning hunter's line said "heads out to forage" (w15's list, w11
        // 2026-12-26). The same pool machinery; the forage pool is unchanged.
        var fvRole = obj.purpose === 'forage' && (obj.foodRole === 'hunt' || obj.foodRole === 'fish') ? obj.foodRole : null;
        var fvPool = fvRole === 'hunt' ? [
          '"Going after meat. Back ' + _back + '."',
          '"Something out there is dinner. Home ' + _back + '."',
          '"Meat\'s out there somewhere. Back ' + _back + ', with luck."',
          '"Out to hunt. Home ' + _back + '."',
        ] : fvRole === 'fish' ? [
          '"Going to try the water. Back ' + _back + '."',
          '"Fish don\'t catch themselves. Home ' + _back + '."',
          '"Line and patience. Back ' + _back + '."',
        ] : obj.purpose === 'water' ? [
          '"The well won\'t fill itself."',
          '"Water first. Everything else waits."',
          '"Off to the well — back with a full skin."',
          '"Thirst doesn\'t negotiate. Going."',
          '"Fetching water. Somebody has to."',
        ] : [
          '"Back ' + _back + '. Probably."',
          '"Gone looking. Back ' + _back + '. Don\'t hold the pot."',
          '"There\'s food out there. Going to find it. Home ' + _back + '."',
          '"Out for a forage. I\'ll be back ' + _back + '. Start without me."',
          '"Bringing dinner back ' + _back + '. One way or another."',
        ];
        var fvKey = String(vid) + ':' + fvToday;
        var fvH = 0;
        for (var fvI = 0; fvI < fvKey.length; fvI++) fvH = ((fvH << 5) - fvH + fvKey.charCodeAt(fvI)) | 0;
        var fvSeq = this._fvDepartSeq || 0;
        this._fvDepartSeq = fvSeq + 1;
        var fvIdx = (((fvH + fvSeq) % fvPool.length) + fvPool.length) % fvPool.length;
        // within-day uniqueness: a village doesn't echo the same send-off
        // twice in one day (the robotic tell was N identical lines/day).
        var fvGuard = 0;
        while (this._fvDepartUsed[fvIdx] && fvGuard < fvPool.length) { fvIdx = (fvIdx + 1) % fvPool.length; fvGuard++; }
        this._fvDepartUsed[fvIdx] = 1;
        purposeLine = (fvRole === 'hunt' ? 'heads out to hunt. ' : fvRole === 'fish' ? 'heads out to fish. ' : obj.purpose === 'water' ? 'heads out for water. ' : 'heads out to forage. ') + fvPool[fvIdx];
        // knowing no water near, the run is a search, and they say so
        if (obj.purpose === 'water' && obj.waterSearch) purposeLine = 'heads out to look for water. "Nobody knows any near. I\'ll find some."';
      } else {
        purposeLine = {
        forage: 'heads out to forage. "Back ' + _back + '. Probably."',
        water: 'heads out for water. "The well won\'t fill itself."',
        traps: 'heads out to check the snares. "Wire doesn\'t lie."',
        visit: 'sets out to find ' + (function () { try { return this.displayName(obj.targetVid); } catch (e) { return 'someone'; } }.call(this)) + '. "Been a while since we talked."',
        explore: 'wanders off. "I want to see what\'s out there."',
        leave: 'walks away from Haven. They don\'t look back.',
        guard: 'walks out with ' + (function () { try { return this.displayName(obj.targetVid); } catch (e) { return 'someone'; } }.call(this)) + '. "Nobody walks alone today."',
        // SENTENCE-SAFE (playtest deepening r18 2026-10-18, #542 class):
        // haulLabel is monsterDisplayName — proper names keep casing ("The
        // Loud Beast"), descriptors carry articles. Never "the The X".
        haul: 'sets out for ' + (this.articlePhrase ? this.articlePhrase(obj.haulLabel || 'carcass') : 'the ' + (obj.haulLabel || 'carcass')) + '. ' + (obj.haulWhy === 'strange' ? '"Somebody has to find out what it is."' : 'Food is short. "Meat\'s meat. Back with what I can carry."'),
        // RETURN-TO-FIGHT (gap-routing 2026-10-27): the hunt line names
        // the beast the way the village knows it (monsterDisplayName:
        // descriptor or village name, never the true name pre-System).
        medsupply: 'heads for the old ruin they know — fever in the hall and the pharmacy bare. "If there\'s medicine left out there, I\'ll find it."',
        // BURIAL (burial.js): the dead named the way this person calls them.
        bury: 'takes a spade and goes to bury ' + (function () { try { return this.callName ? this.callName(obj.buryDead) : 'the dead'; } catch (e) { return 'the dead'; } }.call(this)) + ' where they fell.',
        hunt: 'sets out to hunt ' + (function () { try { var _mn = this.monsterDisplayName ? this.monsterDisplayName(obj.huntMid) : 'the beast'; return this.articlePhrase ? this.articlePhrase(_mn) : _mn; } catch (e) { return 'the beast'; } }.call(this)) + '. "It was there. Going back for it."',
      }[obj.purpose] || 'heads out.';
      }
      if (_told && obj.purpose !== 'forage') purposeLine += _told.said;
      // VILLAGER GOALS (goals-sys 2026-11-03): when a goal contributed
      // weight to this objective, say why — no silent actions. The line
      // is a plain-words reason clause, never a new verb or surface.
      if (obj.goalLine) purposeLine += ' ' + obj.goalLine;
      if (playerAtHaven) this.say((obj.companion ? '👥 ' : '') + nm + ' ' + purposeLine);
      // A post weighed and left (objMaybeDepart set _postGo): counted and
      // said here, once they have really gone, right after their own line.
      if (this._postGo && this._postGo.rid === vid) {
        var pg = this._postGo; this._postGo = null;
        // the same turn only: a later departure is not this decision
        if (pg.at === this.objPostClock()) {
          try { if (pg.post.cover) this.objPostCoverTake(vid, pg.post); } catch (e) { console.warn('[objectives] post cover take', e && e.message); }
          try { this.objPostLeft(vid, pg.post); } catch (e) { console.warn('[objectives] post left', e && e.message); }
        }
      }
      // leaving is gossip-worthy. Two witnesses so the rumor can travel.
      var dims = { who: vid };
      if (obj.companion) dims.with = obj.companion;
      // DEPARTURE-PURPOSE (journey landing r32 2026-10-20): the gossip
      // render used to tell EVERY leaving as a dramatic walk-out
      // ("walked away from Haven. Didn't look back.") — including routine
      // forage/water/trap trips. Carry the objective purpose so the
      // render can tell the truth per purpose.
      if (obj.purpose) dims.purpose = obj.purpose;
      // TRIGGER REGISTRY (rogue P0-5): the witness shuffle + seeding lives
      // in the npc-triggers.js registry row 'departure'.
      try { if (this.npcTrigger) this.npcTrigger(vid, 'departure', { dims: dims }); } catch (e) {}
      return true;
    },

    // ---------- 3. THE DEPARTURE DECISION (replaces the dice triggers) ----------
    // Called from npcNodeTravel for each villager at haven, once per day-part.
    objMaybeDepart(rid, node, atHaven, hx, hy) {
      if (this._postGo && this._postGo.rid === rid) this._postGo = null;
      // away from Haven with the player at dawn: a day of their own lost (party.js partyNoteMissedDawn).
      // Someone travelling with you keeps Haven's node (nothing moves a
      // companion's node with you), so where they are is where you are: out
      // with you, they are not at Haven and set out on no trip of their own.
      var outWithYou = false;
      try { outWithYou = atHaven && !(this.map.px === hx && this.map.py === hy) && (this.travelingWith ? this.travelingWith() : []).indexOf(rid) >= 0; } catch (eW) { console.warn('[objectives] with you', eW); }
      if (!atHaven || outWithYou) { try { if (this.partyNoteMissedDawn) this.partyNoteMissedDawn(rid); } catch (eMD) { console.warn('[objectives] missed dawn', eMD); } return; }
      var v = this.state.village;
      // expeditions (agency) own their departures; don't double-book
      try {
        var ast = this.agencyState();
        if (ast.exped && ast.exped[rid]) return;
      } catch (e) {}
      if ((v.away || {})[rid]) return;
      try { if (this.isEngaged(rid)) return; } catch (e) {}
      // SICK: the feverish stay home (parity 2026-10-08 — villagers get sick now)
      try { if ((v.sick || {})[rid]) return; } catch (e) {}
      // HEAL GATE (departure heal gate, 2026-10-13): a villager who sat out
      // hurt rests at haven the rest of the day instead of re-rolling
      // departures every day-part. The +2/day passive still heals them.
      try {
        var _hg = ((this.state.village || {}).hurtGate || {})[rid];
        if (_hg && _hg.day === ((this.state.scholar || {}).day || 0) && _hg.satOut) return;
      } catch (e) {}
      var o = this.objOf(rid);
      // idle or done → refresh only when commit day/part is stale or a
      // perception flag fired (OVE-38 / seam 9). Dawn force-refresh is in
      // objTick; finishing mid-day without a new perception keeps the lead.
      if (!o.kind || o.kind === 'idle' || o.state === 'done' || o.state === 'indoor') {
        // indoor objectives are handled by objTick; nothing to depart for
        if (o.state === 'indoor') return;
        this.objRefreshPick(rid, hx, hy);
        o = this.objOf(rid);
        if (!o.kind || o.kind === 'idle' || o.indoor || o.state === 'indoor') return;
      }
      if (o.state === 'out' || o.indoor) return;
      if (o.state !== 'ready') return;
      var playerAtHaven = false;
      try { playerAtHaven = (this.map.px === hx && this.map.py === hy); } catch (e) {}
      // escape: the desperate don't do danger checks
      if (o.kind === 'LEAVE') { this.objDepart(rid, o, hx, hy, playerAtHaven); return; }
      // MEDDEPART committed drive: medicine errand decides at its
      // own door — every exit departs or defers at a named gate.
      try {
        if (o.kind === 'MEDSUPPLY' && this.medDepartOn && this.medDepartOn()) {
          this.medDepartMaybeDepart(rid, o, hx, hy, playerAtHaven);
          return;
        }
      } catch (e) {}
      // NAMED IN A CASE, AND STAYING FOR IT (w16 2026-12-26): work at Haven, not a
      // trip of their own. A day they were asked for, water and medicine go on.
      if (this.caseHolds && this.objCaseTrip(o) && ((v.dutyTrip || {})[rid] || {}).day !== this.state.scholar.day && this.caseHolds(rid)) { this.objPostChore(o, 'case', hx, hy); return; }
      // HAVEN MEDIC DUTY (sim-medicduty-a): the duty holder stays HOME.
      // A picked outdoor objective becomes indoor chore work and the
      // blocked departure is counted (voluntary only — LEAVE above is
      // exempt, the desperate still walk out and the duty passes on).
      // A POST IS WEIGHED, NOT A CHAIN (agent decision, coordinator
      // 2026-12-24): the medic stays for anyone at Haven who needs them, and
      // otherwise, on a day their own look at the pantry reads low, chooses
      // like anyone: near work first (objTightenOrDefer), home by evening.
      // COVER (agent decision 2026-12-25): someone who agreed to keep a
      // post today stays for it; their own trip that day does not happen.
      var covering = this.objPostCovering ? this.objPostCovering(rid) : null;
      if (covering) {
        if (covering.counted !== true) { covering.counted = true; v.postCoverDays = v.postCoverDays || { medic: 0, keeper: 0 }; v.postCoverDays[covering.post] = (v.postCoverDays[covering.post] || 0) + 1; }
        this.objPostChore(o, covering.post, hx, hy);
        return;
      }
      var post = null;
      try { if (this.medicDutyHolder && this.medicDutyHolder() === rid && this.objPostSee) this.objPostSee(rid); } catch (e) { console.warn('[objectives] post see', e && e.message); }
      try { post = this.objPostRead ? this.objPostRead(rid, o) : null; } catch (e) { console.warn('[objectives] post read', e && e.message); }
      if (post && post.post === 'medic' && !post.hold && POST_NEAR_KINDS.indexOf(o.kind) !== -1) {
        this._postGo = { rid: rid, post: post, at: this.objPostClock() };
        this.objTightenOrDefer(rid, o, hx, hy, playerAtHaven);
        if (this._postGo && this._postGo.rid === rid) this._postGo = null; // did not go: nothing said or counted
        return;
      }
      try {
        if (this.medicDutyHolder && this.medicDutyHolder() === rid) {
          this.objPostHeld(rid);
          this.objPostChore(o, 'medic', hx, hy);
          v.medicDutyBlocked = (v.medicDutyBlocked || 0) + 1;
          return;
        }
      } catch (e) {}
      // THE GARDEN KEEPER STAYS (w8 2026-12-17): the standing caretaker
      // order binds like the medic duty ("caretaker order stays at Haven",
      // villager-brain vbrain_duty_respects_garden_keeper; "A standing order
      // is not weighed: it binds."). Only DUTY ads were held back, so a
      // keeper could still walk out on a voluntary forage or errand and the
      // beds lost the hand that was named for them. A picked outdoor
      // objective becomes chore work at home; LEAVE above is exempt, and an
      // order the player lifts (setGardenKeeper) frees them.
      try {
        // Weighed, as above: a keeper whose beds need nothing today, and
        // whose own look at the pantry reads low, may go for food.
        if (post && post.post === 'keeper' && !post.hold && POST_FOOD_KINDS.indexOf(o.kind) !== -1) {
          this._postGo = { rid: rid, post: post, at: this.objPostClock() }; // said in objDepart if they go
        } else if (v.gardenKeeper === rid && this.gardenPlots && this.gardenPlots().length) {
          this.objPostHeld(rid);
          this.objPostChore(o, 'keeper', hx, hy);
          v.gardenKeeperBlocked = (v.gardenKeeperBlocked || 0) + 1;
          return;
        }
      } catch (e) { console.warn('[objectives] garden keeper stays', e && e.message); }
      // BURIAL: they weighed the ground themselves (burialWeigh), as they
      // know it; the heal gate in objDepart still sits the hurt out.
      if (o.kind === 'BURY') {
        if (this.objDepart(rid, o, hx, hy, playerAtHaven)) { try { if (this._burialDeparted) this._burialDeparted(rid, o); } catch (eB) { console.warn('[objectives] burial depart', eB && eB.message); } }
        return;
      }
      var dg = this.objDanger(rid, o.tx, o.ty, hx, hy);
      if (dg.verdict === 'go') {
        // RALLY-GUARD (win-drives 2026-11-03, Drive 1): the danger check
        // alone would send this villager out solo — but a protect / prove /
        // lead villager at haven who personally heard a fresh raid may
        // answer it with company (objAskCompanion filters by
        // objRallyFreshRaid). Same exclusions as the 'ask' path (solo
        // principals walk alone; a HUNT never drags along someone who has
        // not seen the beast), same heal gates, same trust bumps. No new
        // RNG draws on any path: the gossip scan and goal filter are pure
        // reads, so games without a fresh heard raid are bit-identical.
        var rgCid = null;
        if (!o.solo && o.kind !== 'HUNT') {
          try { rgCid = this.objAskCompanion(rid, o, hx, hy, { rallyOnly: true }); } catch (e) { rgCid = null; }
        }
        if (rgCid) {
          var rgCo = this.objOf(rgCid);
          var rgRidOk = this.objHealGate(rid, o, hx, hy, playerAtHaven);
          var rgCidOk = rgRidOk && this.objHealGate(rgCid, rgCo, hx, hy, playerAtHaven);
          if (rgRidOk && rgCidOk) {
            this.objDepart(rid, o, hx, hy, playerAtHaven);
            this.objDepart(rgCid, rgCo, hx, hy, playerAtHaven);
            try { this.bumpTrust(rid, 1, 'they walk out with me'); this.bumpTrust(rgCid, 1, 'heading out together'); } catch (e) {}
          } else if (rgRidOk) {
            this.objTightenOrDefer(rid, o, hx, hy, playerAtHaven);
          }
        } else {
          this.objDepart(rid, o, hx, hy, playerAtHaven);
        }
      } else if (dg.verdict === 'ask') {
        // DORMANT MOTIVATIONS (rogue P1): 'alone' villagers deprioritize
        // companions (o.solo, set in objPick) — they tighten or stay rather
        // than bring company. Same fallthrough as the no-companion case.
        // RETURN-TO-FIGHT (gap-routing 2026-10-27): a HUNT is the knower's
        // own errand — it never drags along a villager who has not seen
        // the beast, so a hunt also takes the no-companion fallthrough
        // (tighten or stay) instead of asking for company.
        var cid = (o.solo || o.kind === 'HUNT') ? null : this.objAskCompanion(rid, o, hx, hy);
        if (cid) {
          // HEAL GATE (2026-10-13): gate rid first — a sat-out rid must not
          // strand a departed companion. Companion sat out -> rid tightens
          // or defers, same as the no-companion case. (rid sat out: rests.)
          var co = this.objOf(cid);
          var ridOk = this.objHealGate(rid, o, hx, hy, playerAtHaven);
          var cidOk = ridOk && this.objHealGate(cid, co, hx, hy, playerAtHaven);
          if (ridOk && cidOk) {
            this.objDepart(rid, o, hx, hy, playerAtHaven);
            // the companion walks out with them, same part
            this.objDepart(cid, co, hx, hy, playerAtHaven);
            // TRUST LEDGER (journey landing r12 2026-10-13): reason attributed.
            try { this.bumpTrust(rid, 1, 'they walk out with me'); this.bumpTrust(cid, 1, 'heading out together'); } catch (e) {}
          } else if (ridOk) {
            // rid is fit but the companion sat out hurt -> rid tightens or
            // defers, same as the no-companion case
            this.objTightenOrDefer(rid, o, hx, hy, playerAtHaven);
          }
        } else {
          // nobody to walk with → tighten or stay
          this.objTightenOrDefer(rid, o, hx, hy, playerAtHaven);
        }
      } else if (dg.verdict === 'tighten') {
        this.objTightenOrDefer(rid, o, hx, hy, playerAtHaven);
      } else {
        // defer: stay home, take indoor work instead (the chore Haven is
        // short of, until evening: objDeferChore)
        this.objDeferChore(o, hx, hy);
      }
    },
    // objPostRead(rid, o) -> null, or {post: 'medic'|'keeper', hold, why, low,
    // loss, gain, cover?, left?} for the Haven medic and the garden keeper,
    // weighing the trip they have in mind (o) against the work waiting at
    // their post (agent decision 2026-12-25, docs/OPEN-QUESTIONS.md; not
    // Steve's words). Above a low pantry belief (under 4000 kcal or 3 days,
    // the duty ads' line) the post holds as before. Below it:
    //  - gain: what the trip brings, in kcal: the parts they expect to be
    //    out (a food trip under work food is out for the daylight left) x
    //    their own expected return for its role (foodReturnExpect).
    //  - loss: what waits at the post while they are gone, in kcal, only
    //    for what they know. A medic: each patient they have seen at Haven
    //    (now, or before a trip that brings them home while the medic is
    //    out) who has a fever they see, or is hurt past the heal gate
    //    (fitToRangeHp), sits out a day untended (villagerHealCheck), so
    //    loses their own day of work food:
    //    3 parts x their gather return, per day away. A keeper: each bed
    //    they sowed or worked (plot.knownBy, plot.sownBy): a ripe edible
    //    bed waits a day more for the wild (wild.takePerDay x the bed's
    //    kcal), a bed due weeding loses care.weedLossPerDay of it, an empty
    //    bed they would sow loses its kcal per bed-day (gardenSowValue).
    //  - care: 1 - selfishness (their sharing and temperament), and for a
    //    patient, their bond with them (bondGet v / 100) on top, up to 1.
    //  They stay when care x loss >= gain, unless someone else at Haven (never
    //  the player) can do the work and says yes when asked (objPostCover):
    //  then they go, and the one who agreed keeps the post that day. A
    //  starving Haven (belief under
    //  hungerShare.emptyDays of food) sends them anyway. A pure read: no
    //  state, no RNG.
    objPostRead(rid, o) {
      var v = this.state.village || {};
      var medic = false, keeper = false;
      try { medic = !!(this.medicDutyHolder && this.medicDutyHolder() === rid); } catch (e) { console.warn('[objectives] post medic', e && e.message); }
      try { keeper = !medic && v.gardenKeeper === rid && !!(this.gardenPlots && this.gardenPlots().length); } catch (e) { console.warn('[objectives] post keeper', e && e.message); }
      if (!medic && !keeper) return null;
      var post = medic ? 'medic' : 'keeper';
      var low = false, starving = false;
      try {
        var b = this.objResourceBelief ? this.objResourceBelief(rid) : null;
        if (b && !b.unknown) {
          low = (b.pantryKcal != null && b.pantryKcal < 4000) || (b.pantryDays != null && b.pantryDays < 3);
          var hs = ((this.data.characterGen || {}).sharingPot || {}).hungerShare || {};
          var emptyDays = typeof hs.emptyDays === 'number' ? hs.emptyDays : 0.5;
          // the belief's days are whole days; half a day is read from the
          // kcal they saw, at 2000 a person a day (havenFoodNeed's draw)
          starving = b.pantryKcal != null && (b.pantryKcal <= 0 || b.pantryKcal < emptyDays * Math.max(1, b.rosterN || 1) * 2000);
        }
      } catch (e) { console.warn('[objectives] post belief', e && e.message); }
      if (!low) return { post: post, hold: true, why: 'pantry', low: false };
      var day = 0;
      try { day = this.state.scholar.day || 0; } catch (e) { console.warn('[objectives] post day', e && e.message); }
      if (keeper) {
        var ask = v.keeperStayAsked;
        if (ask && ask.vid === rid && ask.day === day && ask.yes) return { post: post, hold: true, why: 'asked', low: true };
      }
      var trip = this.objPostTrip(rid, o);
      var self = 0.25;
      try { self = this.selfishness ? this.selfishness(rid) : 0.25; } catch (e) { console.warn('[objectives] post self', e && e.message); }
      var care = Math.max(0, 1 - self);
      var w = medic ? this.objPostMedicLoss(rid, trip, care) : this.objPostBedLoss(rid, trip, care);
      var out = { post: post, hold: false, why: 'free', low: true, loss: Math.round(w.loss), gain: Math.round(trip.gain), left: w.left || null };
      if (starving) { out.why = 'starving'; out.left = w.left || w.fever || null; return out; }
      if (!(w.loss > 0) || w.loss < trip.gain) return out;
      var cid = this.objPostCoverFor(rid, post, w.left || w.fever || null);
      if (cid) { out.why = 'covered'; out.cover = cid; out.left = null; return out; }
      out.hold = true; out.why = medic ? 'patient' : 'beds'; out.patient = w.left || w.fever || null;
      return out;
    },
    // objPostChore(o, post, hx, hy): a day kept at a post, as one rule for
    // the held medic, the held keeper and whoever covers for either: the
    // parts left until evening (the daylight a forage day reads, objPostTrip)
    // at the post's own work, the beds for a keeper's, the sickroom's fire for
    // a medic's. Not a roll (Steve: very few things dice-driven).
    // objCaseTrip(o): a trip somebody waiting on their own case puts off.
    objCaseTrip(o) { return o.kind !== 'LEAVE' && ['water', 'medsupply'].indexOf(o.purpose) < 0; },
    objPostChore(o, post, hx, hy) {
      var dp = 0;
      try { dp = this.dayPart || 0; } catch (e) { console.warn('[objectives] post chore part', e && e.message); }
      o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.indoor = true; o.state = 'indoor';
      o.tx = hx; o.ty = hy; o.tightness = 0; o.partsLeft = dp < 3 ? 3 - dp : 1;
      o.chore = post === 'keeper' ? 'garden' : 'fire';
      o.targetVid = null; o.companion = null;
      return o;
    },
    // objWaterRun(vid, o, hx, hy, maxD) -> 'known'|'search': the water run
    // they set out on (w12 2026-12-26). Known water in their range: its
    // place, its rings, and the walk there and back (a part of the day per
    // ring each way). None known: a search within a day's walk, the place
    // left to the spatial sense (objPick), and o.waterSearch for the door
    // line and the trip record. No draw.
    objWaterRun(vid, o, hx, hy, maxD) {
      o.purpose = 'water'; o.waterSearch = false;
      // a day's walk, not their ranging (the lead's call (b), w12 2026-12-26)
      if (this.vbrainWaterReach) maxD = this.vbrainWaterReach(vid);
      var wk = null;
      // known water as far as the wild ring: past a day's walk it is a long trip
      try { wk = this.vbrainNearestWater ? this.vbrainNearestWater(vid, hx, hy, this.vbrainWaterKnownReach ? this.vbrainWaterKnownReach() : Math.max(1, maxD)) : null; } catch (eWK) { console.warn('[objectives] known water', eWK); }
      if (wk) {
        var d = Math.max(1, wk.dist);
        o.tx = wk.x; o.ty = wk.y; o.tightness = d; o.partsLeft = 2 * d;
        o.where = 'the ' + wk.terrain + ' they know';
        return 'known';
      }
      var r = Math.max(1, maxD);
      o.tightness = r; o.partsLeft = 2 * r; o.waterSearch = true; o.where = 'looking for water';
      return 'search';
    },
    // objDeferChore(o, hx, hy): a trip given up for the day, as one rule
    // with objPostChore (the lead, 2026-12-26): the parts left until evening
    // at the chore Haven is short of. Not a roll (Steve: very few things
    // dice-driven).
    objDeferChore(o, hx, hy) {
      var dp = 0;
      try { dp = this.dayPart || 0; } catch (e) { console.warn('[objectives] defer chore part', e && e.message); }
      o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.indoor = true; o.state = 'indoor';
      o.tx = hx; o.ty = hy; o.tightness = 0; o.partsLeft = dp < 3 ? 3 - dp : 1;
      o.chore = this.objShortChore();
      o.targetVid = null; o.companion = null;
      return o;
    },
    // objShortChore(): the work at home that Haven is short of, by what is
    // true there: the bigger bins while they are being built (each part is
    // a part of that work), the smoke racks when fresh food is in and nobody
    // is at them (work food on; homeCookDay), else the fire.
    objShortChore() {
      try { if (this.storageBuildActive && this.storageBuildActive()) return 'build'; } catch (e) { console.warn('[objectives] short chore build', e && e.message); }
      try {
        if (this.workFoodOn && this.workFoodOn()) {
          var fresh = this.pantryFreshKcal ? this.pantryFreshKcal() : 0;
          if (fresh > 0) {
            var v = this.state.village || {}, cooks = 0;
            for (var i = 0; i < (v.roster || []).length; i++) { var ob = (v.objectives || {})[v.roster[i]]; if (ob && ob.kind === 'HAVEN_CHORE' && ob.chore === 'cook' && ob.state === 'indoor') cooks++; }
            if (!cooks) return 'cook';
          }
        }
      } catch (e) { console.warn('[objectives] short chore cook', e && e.message); }
      return 'fire';
    },
    // objTightenTile(rid, o, hx, hy): a tightened trip's one step out
    // (orthogonal: the promise is exactly one node). The best near ground
    // this person knows for the work (vbrainNearBest: their own and told
    // places, never the true map); equal ground, or no brain, the step the
    // way they were heading (o.tx, o.ty before the leash).
    objTightenTile(rid, o, hx, hy) {
      var toward = (o && o.tx != null && o.ty != null && (o.tx !== hx || o.ty !== hy)) ? { x: o.tx, y: o.ty } : null;
      var purpose = o.kind === 'WATER' ? 'water' : (o.kind === 'FORAGE' && o.foodRole === 'fish') ? 'water' : (o.kind === 'FORAGE' && o.foodRole === 'hunt' && this.workFoodOn && this.workFoodOn()) ? 'hunt' : 'forage';
      var best = null;
      try { best = this.vbrainNearBest ? this.vbrainNearBest(rid, purpose, hx, hy, toward) : null; } catch (e) { console.warn('[objectives] tighten tile', e && e.message); }
      if (best) return { x: best.tx, y: best.ty };
      var dx = 1, dy = 0;
      if (toward) {
        var ax = toward.x - hx, ay = toward.y - hy;
        if (Math.abs(ay) > Math.abs(ax)) { dx = 0; dy = Math.sign(ay); } else { dx = Math.sign(ax) || 1; dy = 0; }
      }
      var x = clampN(hx + dx), y = clampN(hy + dy);
      if (x === hx && y === hy) { x = clampN(hx - dx); y = clampN(hy - dy); }
      return { x: x, y: y };
    },
    // objPostTrip(rid, o) -> {parts, days, gain}: the trip they have in mind.
    objPostTrip(rid, o) {
      var parts = 2;
      try {
        if (o && o.purpose === 'forage' && this.workFoodOn && this.workFoodOn()) { var dp = this.dayPart || 0; parts = dp < 3 ? 3 - dp : 1; }
        else if (o && o.partsLeft > 0) parts = o.partsLeft;
      } catch (e) { console.warn('[objectives] post trip', e && e.message); }
      var days = Math.max(1, Math.ceil(parts / 4));
      var gain = 0;
      try {
        var kind = (o && o.kind) || '';
        var role = (o && o.foodRole) || (kind === 'HUNT' || kind === 'TRAPS' ? 'hunt' : kind === 'FISH' ? 'fish' : 'gather');
        if (POST_FOOD_KINDS.indexOf(kind) !== -1 && this.foodReturnExpect) gain = parts * (Number(this.foodReturnExpect(rid)[role]) || 0);
      } catch (e) { console.warn('[objectives] post gain', e && e.message); }
      return { parts: parts, days: days, gain: gain };
    },
    // The medic's patients, as the medic knows them (v.postKnows: who they
    // saw at Haven and how they were). Fever holds; a hurt past the heal
    // gate costs that patient's day of work food for each day away.
    objPostMedicLoss(rid, trip, care) {
      var v = this.state.village || {};
      var knows = (v.postKnows || {})[rid] || {};
      var fit = 70;
      try { fit = this.fitToRangeHp ? this.fitToRangeHp() : 70; } catch (e) { console.warn('[objectives] post fit', e && e.message); }
      var here = [];
      try { here = this.campPeopleIds ? (this.campPeopleIds('haven') || []) : []; } catch (e) { console.warn('[objectives] post here', e && e.message); }
      var now = this.objPostClock(), until = now + trip.parts;
      var loss = 0, left = null, fever = null;
      for (var id in knows) {
        if (id === rid || id === this.villagerId) continue;
        var k = knows[id];
        var at = here.indexOf(id) !== -1;
        if (!at) {
          // seen before they went out: they count if their trip brings them
          // home while the medic is gone
          var aw = (v.away || {})[id];
          if (!aw) continue;
          var back = (aw.sinceDay || 0) * 4 + (aw.sincePart || 0) + (aw.duration || 0);
          if (back > until) continue;
        }
        // a fever they see, or a hurt past the heal gate: the patient's day
        // is lost untended (fever or rest), weighed like any other
        var feverish = !!(k.sick && at);
        if (feverish) fever = fever || id;
        if (!feverish && !(typeof k.hp === 'number' && k.hp < fit)) continue;
        var exp = 0;
        try { exp = Number(this.foodReturnExpect(id).gather) || 0; } catch (e) { console.warn('[objectives] post patient food', e && e.message); }
        var bond = null;
        try { bond = this.bondGet ? this.bondGet(rid, id) : null; } catch (e) { console.warn('[objectives] post bond', e && e.message); }
        var c = Math.min(1, care + Math.max(0, (bond && bond.v) || 0) / 100);
        loss += c * 3 * exp * trip.days;
        if (left == null && at && !feverish) left = id;
      }
      return { loss: loss, left: left, fever: fever };
    },
    // objPostSee(rid): the medic looks round Haven (who is here, sick or
    // hurt). Perception; called where they decide (objMaybeDepart).
    objPostSee(rid) {
      var v = this.state.village;
      var here = [];
      try { here = this.campPeopleIds ? (this.campPeopleIds('haven') || []) : []; } catch (e) { console.warn('[objectives] post see', e && e.message); return; }
      v.postKnows = v.postKnows || {};
      var mine = v.postKnows[rid] = v.postKnows[rid] || {};
      var day = 0;
      try { day = this.state.scholar.day || 0; } catch (e) { console.warn('[objectives] post see day', e && e.message); }
      for (var i = 0; i < here.length; i++) {
        var id = here[i];
        if (id === rid || id === this.villagerId) continue;
        var hp = (v.health || {})[id];
        mine[id] = { day: day, hp: typeof hp === 'number' ? hp : 100, sick: !!(v.sick || {})[id] };
      }
    },
    // The keeper's beds, as the keeper knows them (sown or worked by them).
    objPostBedLoss(rid, trip, care) {
      var loss = 0;
      try {
        var G = this.data.gardening || {}, d = this.state.scholar.day || 0;
        var take = Number((G.wild || {}).takePerDay) || 0, weed = Number((G.care || {}).weedLossPerDay) || 0;
        var plots = this.gardenPlots ? this.gardenPlots() : [];
        var sow = null;
        for (var i = 0; i < plots.length; i++) {
          var p = plots[i];
          if (!(p.sownBy === rid || (p.knownBy && p.knownBy[rid] != null))) continue;
          if (p.dead) continue;
          if (!p.pid) {
            if (sow === null) { try { sow = this.gardenSowChoice ? (this.gardenSowChoice(rid) || false) : false; } catch (e) { console.warn('[objectives] post sow', e && e.message); sow = false; } }
            if (sow && sow.val) loss += (Number(sow.val.perDay) || 0) * trip.days;
            continue;
          }
          var kc = Number(this.gardenBedKcal ? this.gardenBedKcal(p) : 0) || 0;
          var plant = (this.data.plants || []).find(function (x) { return x.id === p.pid; }) || {};
          if (this.plotRipe && this.plotRipe(p, d) && ['safe', 'cook'].indexOf(plant.edibility) !== -1 && !(this.gardenWaitsInGround && this.gardenWaitsInGround(p, d))) loss += take * kc * trip.days;
          else if (this.gardenNeedsWeeding && this.gardenNeedsWeeding(p, d)) loss += weed * kc * trip.days;
        }
      } catch (e) { console.warn('[objectives] post beds', e && e.message); }
      return { loss: care * loss };
    },
    // objPostCoverFor(rid, post) -> vid | null: the first person at Haven
    // (never the player) who can do the work and says yes when asked: for
    // the medic, a trained hand medicDutyTick would choose, in its order;
    // for the keeper, the garden's hands in theirs. They say yes for a bond
    // at the friendly line (50) or a warm or gentle temper, the same answer
    // a keeper gives the player (gardenKeeperStayToday). A pure read.
    objPostCoverFor(rid, post, patient) {
      var v = this.state.village || {};
      var cands = [];
      try {
        if (post === 'medic') {
          var here = this.campPeopleIds ? (this.campPeopleIds('haven') || []) : [];
          cands = (v.roster || []).filter(function (id) {
            if (id === rid || id === this.villagerId || here.indexOf(id) === -1 || (v.away || {})[id]) return false;
            var ms = (v.sick || {})[id];
            if (ms) return false;
            return !!(this.isMedicDutyEligible && this.isMedicDutyEligible(id));
          }, this);
        } else {
          cands = (this.gardenHands ? this.gardenHands() : []).filter(function (id) { return id !== rid && id !== this.villagerId && !(v.away || {})[id]; }, this);
        }
        // never someone already keeping a post today, sick, or hurt past the heal gate
        var fit = this.fitToRangeHp ? this.fitToRangeHp() : 70;
        cands = cands.filter(function (id) { var hp = (v.health || {})[id]; return !(this.objPostCovering && this.objPostCovering(id)) && !(v.sick || {})[id] && !(typeof hp === 'number' && hp < fit); }, this);
      } catch (e) { console.warn('[objectives] post cover', e && e.message); return null; }
      for (var i = 0; i < cands.length; i++) if (this.objPostCoverYes(rid, cands[i], patient)) return cands[i];
      return null;
    },
    objPostCoverYes(rid, cid, patient) {
      var bond = null, temper = 'steady';
      // the bond that counts: with the one asking, or with the one who would be left
      try {
        var b1 = this.bondGet ? this.bondGet(rid, cid) : null, b2 = patient && this.bondGet ? this.bondGet(patient, cid) : null;
        bond = (((b2 && b2.v) || 0) > ((b1 && b1.v) || 0)) ? b2 : b1;
      } catch (e) { console.warn('[objectives] cover bond', e && e.message); }
      try { temper = (this.npcTemper && this.npcTemper(cid)) || 'steady'; } catch (e) { console.warn('[objectives] cover temper', e && e.message); }
      return ((bond && bond.v) || 0) >= 50 || temper === 'warm' || temper === 'gentle';
    },
    // objPostCoverTake(rid, post): the one who said yes keeps the post today
    // (their own work or food trip that day does not happen: objMaybeDepart
    // holds them, and v.postCoverDays counts it).
    objPostCoverTake(rid, post) {
      var v = this.state.village;
      var day = 0;
      try { day = this.state.scholar.day || 0; } catch (e) { console.warn('[objectives] cover day', e && e.message); }
      v.postCover = v.postCover || {};
      v.postCover[post.cover] = { day: day, post: post.post, for: rid };
    },
    // Today's cover for this person, if they agreed to keep a post.
    objPostCovering(vid) {
      var c = ((this.state.village || {}).postCover || {})[vid];
      var day = 0;
      try { day = this.state.scholar.day || 0; } catch (e) { console.warn('[objectives] covering day', e && e.message); }
      return c && c.day === day ? c : null;
    },
    // objPostLeft(rid, post): the medic or keeper is going out for food
    // today. Counted, and said once a spell where Haven would know
    // (sayHavenNews). A keeper the player named says it in their own words.
    objPostLeft(rid, post) {
      var v = this.state.village;
      var day = 0;
      try { day = this.state.scholar.day || 0; } catch (e) {}
      v.postLeft = v.postLeft || {};
      var rec = v.postLeft[rid] || (v.postLeft[rid] = { post: post.post, days: 0, lastDay: null, told: false });
      if (rec.lastDay !== day) { rec.days++; rec.lastDay = day; }
      rec.post = post.post;
      v.postLeftDays = v.postLeftDays || { medic: 0, keeper: 0 };
      if (rec.countedDay !== day) { rec.countedDay = day; v.postLeftDays[post.post] = (v.postLeftDays[post.post] || 0) + 1; }
      // The one left hurt remembers it, once a spell, and can bring it up
      // in talk (conversation.js 'laidup'). Never the bearer; no trust change.
      // ONE ENTRY (coordinator 2026-12-25): memory holds 20 and evicts the
      // oldest, so a fact that repeats must not push out a broken promise.
      // A patient keeps one medic_left entry per medic: a new spell updates
      // it (the day, a spell more, unvoiced again) and never adds another.
      if (post.post === 'medic' && post.left != null && post.left !== this.villagerId && rec.leftMem !== post.left) {
        rec.leftMem = post.left;
        try {
          var lmem = ((v.memory || {})[post.left]) || [];
          var had = null;
          for (var li = 0; li < lmem.length; li++) if (lmem[li] && lmem[li].t === 'medic_left' && lmem[li].medic === rid) { had = lmem[li]; break; }
          if (had) { had.day = day; had.spells = (had.spells || 1) + 1; had.leftVoiced = false; }
          else this.remember(post.left, 'medic_left', 'left hurt while the medic went for food', { medic: rid, spells: 1 });
        } catch (e) { console.warn('[objectives] left memory', e && e.message); }
      }
      if (rec.told) return;
      rec.told = true;
      var nm = 'Someone';
      // as Haven refers to them (firstRef): never "A" from "A person, maybe 40s"
      try { nm = this.firstRef ? this.firstRef(rid) : this.displayName(rid).split(' ')[0]; nm = nm.charAt(0).toUpperCase() + nm.slice(1); } catch (e) { console.warn('[objectives] post name', e && e.message); }
      var hurtNm = null;
      try { if (post.left) hurtNm = this.firstRef ? this.firstRef(post.left) : this.displayName(post.left).split(' ')[0]; } catch (e) { console.warn('[objectives] post hurt name', e && e.message); }
      var covNm = null;
      try { if (post.cover) { covNm = this.firstRef ? this.firstRef(post.cover) : this.displayName(post.cover).split(' ')[0]; } } catch (e) { console.warn('[objectives] post cover name', e && e.message); }
      var line = covNm
        ? (post.post === 'medic'
          ? '🩺 ' + nm + ' asks ' + covNm + ' to keep the sickroom today, and goes out for food: the pantry is nearly bare. Back by evening.'
          : '🌱 ' + nm + ' asks ' + covNm + ' to see to the beds today, and goes out for food: the pantry is nearly bare.')
        : post.post === 'medic'
        ? (hurtNm
          ? '🩺 ' + nm + ' leaves the sickroom for the day, though ' + hurtNm + ' is still hurt: the pantry is nearly bare. Back by evening.'
          : post.why === 'starving' && post.loss > 0
          ? '🩺 ' + nm + ' leaves the sickroom for the day: there is nothing left to eat. Back by evening.'
          : '🩺 ' + nm + ' leaves the sickroom for the day: nobody at Haven needs tending, and the pantry is nearly bare. Back by evening.')
        : (v.gardenKeeperNamed
          ? '🌱 ' + nm + ': "The beds can wait a day. The pots can\'t." They go out for food.'
          : post.loss > 0
          ? '🌱 ' + nm + ' leaves the beds for the day, though they want a hand: the pantry is nearly bare.'
          : '🌱 ' + nm + ' leaves the beds for the day: they need nothing, and the pantry is nearly bare.');
      try { if (this.sayHavenNews) this.sayHavenNews(line, 'post'); else this.say(line); } catch (e) { console.warn('[objectives] post line', e && e.message); }
    },
    // The turn a post decision belongs to (day and part).
    objPostClock() {
      var d = 0;
      try { d = this.state.scholar.day || 0; } catch (e) { console.warn('[objectives] post clock', e && e.message); }
      return d * 4 + (this.dayPart || 0);
    },
    // A held post ends the spell: next time they leave it, they say so again.
    objPostHeld(rid) {
      var rec = ((this.state.village || {}).postLeft || {})[rid];
      if (rec) { rec.told = false; rec.leftMem = null; }
    },
    objTightenOrDefer(rid, o, hx, hy, playerAtHaven) {
      // TIGHTEN: only accept a short nearby errand. FORAGE/WATER/TRAPS can
      // shrink to 1 node and a short clock; EXPLORE and far VISITs defer.
      var ok = (o.kind === 'FORAGE' || o.kind === 'WATER' || o.kind === 'TRAPS');
      // A SHORT WATER RUN STILL GOES TO WATER (w12 2026-12-26, the 5-day
      // probe: a tightened run went to a drawn neighbour, dry ground, and
      // came back saying the water they knew was dry): the water they know
      // a ring out, or a search of the ring by their sense of the ground (with
      // none, the way they were heading); the ring all known dry, it waits at
      // Haven. No draw.
      if (o.kind === 'WATER' && this.vbrainNearestWater) {
        var wk1 = null, sp1 = null;
        try { wk1 = this.vbrainNearestWater(rid, hx, hy, 1); } catch (eT1) { console.warn('[objectives] short water', eT1); }
        if (!wk1) { try { sp1 = this.vbrainSpatialTarget ? this.vbrainSpatialTarget(rid, 'water', hx, hy, 1) : null; } catch (eT2) { console.warn('[objectives] short search', eT2); } }
        if (sp1) { try { var _p1 = this.vbrainPlaceAt ? this.vbrainPlaceAt(rid, sp1.tx, sp1.ty) : null; if (_p1 && _p1.terrain && !this.vbrainIsWaterGround(_p1.terrain)) sp1 = null; } catch (eT3) { console.warn('[objectives] short dry', eT3); } }
        // no sense of the ground to go on (the spatial reading gives nothing):
        // the way they were heading, one step (objTightenTile, the lead's rule
        // for every tightened trip), unless that step is ground they know is dry
        if (!wk1 && !sp1 && this.objTightenTile) {
          try { var _tt = this.objTightenTile(rid, o, hx, hy), _pt = this.vbrainPlaceAt ? this.vbrainPlaceAt(rid, _tt.x, _tt.y) : null; if (!(_pt && _pt.terrain && !this.vbrainIsWaterGround(_pt.terrain))) sp1 = { tx: _tt.x, ty: _tt.y }; } catch (eT4) { console.warn('[objectives] short heading', eT4); }
        }
        if (wk1 || sp1) {
          o.tx = wk1 ? wk1.x : sp1.tx; o.ty = wk1 ? wk1.y : sp1.ty;
          o.waterSearch = !wk1; o.where = wk1 ? 'the ' + wk1.terrain + ' they know' : 'looking for water';
          o.tightness = 1; o.partsLeft = 2; o.state = 'ready'; o.tightened = true;
          this.objDepart(rid, o, hx, hy, playerAtHaven);
          return;
        }
        ok = false;
      }
      if (ok) {
        // orthogonal only: a tightened trip is EXACTLY 1 node out, never a
        // diagonal 2. (DIRS8 diagonals would break the promise.)
        // where: the best near ground they know, else the way they were
        // heading (objTightenTile; no roll)
        var tt = this.objTightenTile(rid, o, hx, hy);
        o.tx = tt.x; o.ty = tt.y;
        o.tightness = 1; o.partsLeft = Math.min(o.partsLeft, 2);
        o.state = 'ready'; o.tightened = true; // short leash: no meandering out
        this.objDepart(rid, o, hx, hy, playerAtHaven);
      } else {
        this.objDeferChore(o, hx, hy);
      }
    },

    // ---------- 4. AWAY MOVEMENT: pursue, meander, cost ----------
    // Called from npcNodeTravel for each away villager, once per day-part.
    // Replaces the old pure-random drift: step toward the objective target,
    // but 35% of the time step somewhere adjacent instead — they meander,
    // run into people, get seen. Every part out costs hunger and energy.
    objAwayStep(rid, node, away, hx, hy) {
      // agency expeditions move themselves
      try {
        var ast = this.agencyState();
        if (ast.exped && ast.exped[rid]) return;
      } catch (e) {}
      var o = this.objOf(rid);
      var tx = (o && o.state === 'out' && o.tx != null) ? o.tx : away.nx;
      var ty = (o && o.state === 'out' && o.ty != null) ? o.ty : away.ny;
      var returning = !o || o.state !== 'out';
      if (returning) { tx = hx; ty = hy; } // objective done or lost: head home; the base return clock brings them in
      var nx = node.nx, ny = node.ny;
      var leashed = !!(o && o.tightened); // danger-tightened: short leash, no meander
      // a run to water they know walks the way they know, straight there (no meander)
      if (away && away.waterRun === 'known') leashed = true;
      var ox = nx, oy = ny; // pre-step position (for the tightness guard)
      if (nx !== tx || ny !== ty) {
        // BEYOND-BOARD GUARD (fixall-map slice 2, narrowed after the
        // balanced-panel comparison): home-board walkers keep their exact
        // old wander — returning or not, the meander roll is consumed and
        // the step meanders as before, so panel games are bit-identical
        // to base until a villager actually stands beyond the edge. Only
        // a BEYOND-board returner skips meander: a clamped meander step
        // from a beyond position would snap them to the rim (a teleport),
        // and wandering farther from home is not a return walk anyway.
        var beyondBoard = nx < 0 || nx > 8 || ny < 0 || ny > 8;
        if (!leashed && !beyondBoard && R() < 0.35) {
          // meander: a step somewhere adjacent
          var dx = Math.floor(R() * 3) - 1, dy = Math.floor(R() * 3) - 1;
          if (dx || dy) { nx = clampN(nx + dx); ny = clampN(ny + dy); }
        } else {
          // pursue: one step toward the target. The RETURN walk is
          // UNCLAMPED (fixall-map slice 2): a villager beyond the edge
          // steps home through beyond coordinates, retracing ground they
          // already stand on. Outbound pursuit stays clamped — no errand,
          // expedition, or meander ever leaves the board through here.
          if (returning) {
            nx = nx + Math.sign(tx - nx);
            ny = ny + Math.sign(ty - ny);
          } else {
            nx = clampN(nx + Math.sign(tx - nx));
            ny = clampN(ny + Math.sign(ty - ny));
          }
        }
      } else if (!returning && !leashed && o && o.partsLeft > 1 && R() < 0.5) {
        // AT THE SITE, clock still running: work the area instead of standing
        // still — forage the patch, check around the snares. Stays near the
        // target; the pursue logic pulls them back if they drift.
        var mdx = Math.floor(R() * 3) - 1, mdy = Math.floor(R() * 3) - 1;
        if (mdx || mdy) {
          var mx = clampN(nx + mdx), my = clampN(ny + mdy);
          if (Math.abs(mx - tx) + Math.abs(my - ty) <= 2) { nx = mx; ny = my; }
        }
      }
      // TIGHTNESS IS A TRIP RADIUS: no step (meander or area-work) may take
      // them farther from haven than the objective allows. Homebodies stay
      // home; tightened trips stay tight. The walk home is always allowed.
      if (!returning && o && o.tightness != null) {
        if (this.objDist(nx, ny, hx, hy) > o.tightness) { nx = ox; ny = oy; }
      }
      // allowBeyond ONLY on the return walk (see npcSetNode): the step
      // above is already clamped for every outbound walker, so the flag
      // changes nothing for them and unblocks only the walk home.
      if (nx !== ox || ny !== oy) this.npcSetNode(rid, nx, ny, returning);
      // FOOTING: the ground they now stand on, walked at this hour, by this
      // person. Falls come from the trip itself (objFooting).
      try { if (this.objFooting) this.objFooting(rid, nx, ny, away); } catch (eF) { console.warn('[objectives] footing', eF); }
      // the walk costs: hunger up, energy down (npcNeeds is the engine's ledger)
      try {
        var nn = this.npcNeeds(rid);
        nn.hunger = Math.min(100, (nn.hunger || 0) + 3);
        nn.energy = Math.max(0, (nn.energy || 70) - 4);
      } catch (e) {}
      if (o && o.partsLeft != null) o.partsLeft--;
      // arrived at a VISIT target: the visit happens
      if (o && o.state === 'out' && o.kind === 'VISIT' && o.targetVid) {
        var tn = null;
        try { tn = this.npcNode(o.targetVid); } catch (e) {}
        if (tn && tn.nx === nx && tn.ny === ny) {
          try {
            // TRUST LEDGER (journey landing r12 2026-10-13): reasons are the
            // trust ledger's only attribution — reasonless bumps were 31% of
            // week-1 trust events with no explanation.
            this.bumpTrust(rid, 2, 'walked out to visit them'); this.bumpTrust(o.targetVid, 2, 'they came all this way to visit');
            var v = this.state.village;
            v.objectives[o.targetVid] = v.objectives[o.targetVid] || { kind: 'idle', state: 'idle' };
            this.seedGossip('deed', { generous: 2, who: rid }, [o.targetVid]);
          } catch (e) {}
          // XP COVERAGE (2026-11-14): a visit that lands is the deed table's
          // "conversation" (words shared at the fire) for the one who walked
          // out — same deed, same cap of one a day, as the bearer's.
          try { if (this.creditDeed) this.creditDeed(rid, 'conversation'); } catch (eC) { console.warn('[tracks] visit deed', eC); }
          // BOND-INITIATION (2026-11-05, Steve 2026-11-04): a visit that
          // lands is when a villager asks — the bonds drive decides, the
          // target decides by character. Perception-gated inside.
          try { if (this.bondProposalMaybe) this.bondProposalMaybe(rid, o.targetVid); } catch (e) {}
          // SPATIAL SENSE: people who sit together trade where the good
          // ground is. Each tells the other their best foraging place.
          try {
            if (this.vbrainTellPlace) { this.vbrainTellPlace(rid, o.targetVid); this.vbrainTellPlace(o.targetVid, rid); }
          } catch (e) { console.warn('[objectives] tell place', e); }
          // BARTER (moved from villageLives' roll, sense review 2026-12-17
          // #13): two people who sat together trade. Heard if you are home.
          try {
            if (this.playerAtHaven && this.playerAtHaven()) this.say(this.displayName(rid) + ' and ' + this.displayName(o.targetVid) + ' traded something for something else. The barter economy stirs.');
          } catch (e) { console.warn('[objectives] barter line', e); }
          o.state = 'returning';
        }
      }
      // HAUL arrival (villager-mapmem 2026-10-13): at the remembered node —
      // butcher the carcass. mapmemHaulAt narrates honestly and flips the
      // objective to returning (meat carried as objective state).
      if (o && o.state === 'out' && o.kind === 'HAUL' && nx === o.tx && ny === o.ty) {
        try { this.mapmemHaulAt(rid); } catch (e) { o.state = 'returning'; }
      }
      // BURY arrival: at the body, they bury it where it lies (burial.js).
      if (o && o.state === 'out' && o.kind === 'BURY' && nx === o.tx && ny === o.ty) {
        try { this.burialDigAt(rid); } catch (e) { console.warn('[objectives] burial dig', e && e.message); o.state = 'returning'; }
      }
      // MEDSUPPLY arrival: at their known ruin — search the cupboards
      // for medicine, then head home with whatever there was.
      if (o && o.state === 'out' && o.kind === 'MEDSUPPLY' && nx === o.tx && ny === o.ty) {
        try { this.medSupplySearchAt(rid); } catch (e) { o.state = 'returning'; }
      }
      // RETURN-TO-FIGHT arrival (gap-routing 2026-10-27): at the hunt tile
      // with the quarry gone, the memory is spent — they checked, it is
      // not there, so it must not keep offering hunts to an empty tile.
      // When the quarry is still there, the memory stays: the world tick
      // may start the real fight from here, and that fight records a
      // fresh memory of its own.
      if (o && o.state === 'out' && o.kind === 'HUNT' && nx === o.tx && ny === o.ty) {
        try {
          var _qm = this.monsterAt ? this.monsterAt(nx, ny) : null;
          if ((!_qm || _qm.id !== o.huntMid) && this.objDropMonsterSighting) {
            this.objDropMonsterSighting(rid, o.huntMid, o.tx, o.ty);
            // OVE-74: a remembered quarry gone from the tile is not real hunt
            // work — mark so the return does not accrue practice. DUTY hunts
            // without huntMid (no specific quarry) keep the return path open.
            if (o.huntMid && o.practiceTask === 'hunt') o.huntEmptyDrop = true;
          }
        } catch (e) {}
      }
      // MAP MEMORY (villager-mapmem 2026-10-13): they notice what's on the
      // node they're standing on — fresh corpses become remembered sites.
      try { if (this.mapmemNoticeNode) this.mapmemNoticeNode(rid, nx, ny); } catch (e) {}
      // MEDSUPPLY notice (flag-on only): standing in a ruin/building,
      // they know the place from then on.
      try { if (this.medSupplyNotice) this.medSupplyNotice(rid, nx, ny); } catch (e) {}
      // REARM-WITNESS (sim-rearm-witness-b): the same perception moment —
      // a wild corpse holding a loaded gun is a take for the walker
      // themself (shared transfer, REARM_CELLS=1, channel 'expedition').
      // Agency expeditions return early above, so this hook never
      // double-fires with the expeditionLeg hook.
      try { if (this.villagerRearmExpeditionStep) this.villagerRearmExpeditionStep(rid, nx, ny); } catch (e) {}
      // SPATIAL SENSE: they have now stood on this ground and know it.
      // XP COVERAGE (2026-11-14): ground under their boots for the first
      // time is the deed table's "discovery" — the bearer earns it per new
      // tile walked, an expedition per step; an errand earned nothing. Read
      // BEFORE the note below marks the place visited. Home is not new.
      var _firstWalk = false;
      try { _firstWalk = !!(this.vbrainPlaceVisits && !(nx === hx && ny === hy) && this.vbrainPlaceVisits(rid, nx, ny) === 0); }
      catch (eF) { console.warn('[objectives] first walk', eF); }
      try { if (this.vbrainNotePlace) this.vbrainNotePlace(rid, nx, ny); } catch (e) { console.warn('[objectives] note place', e); }
      if (_firstWalk && this.newGround) this.newGround(rid); // Wanderlust (party.js)
      // a water run: standing on water is where the containers are filled
      try {
        if (away && away.waterRun) {
          if (nx === away.nx && ny === away.ny) away.waterReached = true;
          // WATER PAST THE BOARD (w12 2026-12-26): a walker's steps stop at
          // the board's edge (npcSetNode); a known run to water beyond it
          // walks the rest off the board, its days paid by the trip's parts.
          // At the edge toward it they reach it, and fill there if it is water.
          var _off = away.nx < 0 || away.nx > 8 || away.ny < 0 || away.ny > 8;
          if (_off && away.waterRun === 'known' && !away.waterReached && nx === clampN(away.nx) && ny === clampN(away.ny)) {
            away.waterReached = true;
            var _ft = this.tileAt ? this.tileAt(away.nx, away.ny) : null;
            try { if (this.vbrainNotePlace) this.vbrainNotePlace(rid, away.nx, away.ny); } catch (eFN) { console.warn('[objectives] far place', eFN); }
            if (_ft && this.vbrainIsWaterGround(_ft.type)) away.waterFound = { x: away.nx, y: away.ny, terrain: _ft.type };
          }
          var _wt = this.tileAt ? this.tileAt(nx, ny) : null;
          if (!away.waterFound && _wt && this.vbrainIsWaterGround && this.vbrainIsWaterGround(_wt.type)) away.waterFound = { x: nx, y: ny, terrain: _wt.type };
          // looked at for water and dry: told at the hearth (vbrainHallWater)
          if (_wt && !this.vbrainIsWaterGround(_wt.type) && this.vbrainNoteWaterLook) this.vbrainNoteWaterLook(rid, nx, ny);
        }
      } catch (eWF) { console.warn('[objectives] water found', eWF); }
      if (_firstWalk) { try { if (this.creditDeed) this.creditDeed(rid, 'discovery'); } catch (eD) { console.warn('[tracks] errand discovery deed', eD); } }

      // co-location: run into someone out here. Sometimes the village hears.
      try {
        var others = this.npcsOnNode(nx, ny).filter(function (id) {
          return id !== rid && ((this.state.village.away || {})[id]);
        }, this);
        if (others.length && R() < 0.25) {
          var other = pick(others);
          // TRUST LEDGER (journey landing r12 2026-10-13): reason attributed.
          this.bumpTrust(rid, 1, 'ran into each other out there'); this.bumpTrust(other, 1, 'ran into each other out there');
          var pHere = false;
          try { pHere = (this.map.px === nx && this.map.py === ny); } catch (e) {}
          if (pHere) {
            var a1 = 'Someone', a2 = 'Someone';
            try { a1 = this.displayName(rid); a2 = this.displayName(other); } catch (e) {}
            this.say(`👥 Out here, of all places — ${a1} and ${a2} run into each other. They stop and talk a while.`);
          }
        }
      } catch (e) {}
    },

    // ---------- 5. INDOOR LIFE ----------
    // Runs after the base loop each day-part. Indoor-objective holders stay
    // inside (the door drift may have moved them; their objective holds them),
    // live their chore/rest/social, and cost less than the walkers.
    objTick() {
      if (this.over) return;
      var v = this.state.village;
      var hx = v.px ?? 4, hy = v.py ?? 4;
      var dawn = false;
      try { dawn = (this.dayPart === 0); } catch (e) {}
      var playerAtHaven = false;
      try { playerAtHaven = (this.map.px === hx && this.map.py === hy); } catch (e) {}
      // HAVEN MEDIC DUTY (sim-medicduty-a): at dawn, (re)assign the camp
      // healer — before anyone re-picks the day's errands, so the holder
      // is set before the care ticks run at day's end.
      if (dawn) { try { this.medicDutyTick(); } catch (e) {} }
      var roster = v.roster || [];
      for (var i = 0; i < roster.length; i++) {
        var rid = roster[i];
        if (rid === this.villagerId) continue;
        var vp = null;
        try { vp = this.vpOf(rid); } catch (e) {}
        if (vp && vp.dead) continue;
        try { if (this.isEngaged(rid)) continue; } catch (e) {}
        var o = this.objOf(rid);
        var away = (v.away || {})[rid];
        // expeditions (agency) own these villagers: keep the objective
        // truthful — they're out exploring, not on indoor chores.
        try {
          var ast2 = this.agencyState();
          if (ast2.exped && ast2.exped[rid]) {
            var ex = ast2.exped[rid];
            try {
              if (this.medDepartOn && this.medDepartOn() && o.kind === 'MEDSUPPLY' && o.state === 'ready' && o.medPickId && !o.medFate)
                this.medDepartFate(rid, o, 'expedition', null, null);
            } catch (e) {}
            o.kind = 'EXPLORE'; o.purpose = 'expedition'; o.state = 'out';
            // FRESH ERRAND (journey deepening r102): agency takes over
            // this villager, so the previous errand's goal annotation
            // must not carry onto the expedition.
            o.goal = null; o.goalLine = null;
            o.indoor = false; o.tx = ex.tx; o.ty = ex.ty;
            o.targetVid = null; o.companion = null;
            continue; // agency moves them; nothing more to do here
          }
        } catch (e) {}
        // dawn: everyone re-decides. Idle villagers pick up a life.
        if (dawn && !away) {
          try {
            var ast = this.agencyState();
            if (!(ast.exped && ast.exped[rid])) {
              // CARRIED-HAUL GUARD (r22): a 'returning' haul whose away-return
              // never fired still carries meat — deposit it before the re-pick
              // orphans it on the new objective. (r22 probe: haulUnknown stuck
              // on a replaced EAT objective, never deposited, never tested —
              // the wild haul→pantry→test arc broke here.)
              if (o.state === 'returning' && o.purpose === 'haul' && this.objReturnEffect) {
                try { this.objReturnEffect(rid, 'haul'); } catch (e) {}
                o = this.objOf(rid);
              }
              if (o.state === 'returning' && o.purpose === 'medsupply' && this.objReturnEffect) {
                try { this.objReturnEffect(rid, 'medsupply'); } catch (e) {}
                o = this.objOf(rid);
              }
              if (!o.kind || o.kind === 'idle' || o.state === 'done' || o.state === 'returning') {
                this.objRefreshPick(rid, hx, hy, { dawn: true });
              }
            }
          } catch (e) {}
          o = this.objOf(rid);
        }
        if (away) continue; // the away machinery (base + objAwayStep) owns them
        // stale out-objective: home with no away entry and no expedition — the
        // trip ended without the objective closing (e.g. expedition return).
        // Don't sit on a dead errand; re-decide below.
        if (o.state === 'out' && !o.indoor) { o.state = 'done'; o.kind = 'idle'; }
        var node = null;
        try { node = this.npcNode(rid); } catch (e) { continue; }
        if (!node || node.nx !== hx || node.ny !== hy) continue;
        if (!o.indoor || o.state !== 'indoor') {
          // no indoor objective: mid-day refresh only when commit is stale or
          // a perception flag fired (OVE-38). Dawn already force-refreshed above.
          // THE NEXT JOB (work food, 2026-12-17): who is home with the last
          // job done and daylight left takes up the next one (eat, then out;
          // back from the water, then the pot), instead of sitting idle until
          // dawn. Food comes from work now, so an idle afternoon is a meal
          // nobody brought home. WORKFOOD=0 keeps the once-a-day commitment.
          if (!o.kind || o.kind === 'idle' || o.state === 'done') {
            var _nextJob = !!(this.workFoodOn && this.workFoodOn()) && (this.dayPart || 0) < 3;
            this.objRefreshPick(rid, hx, hy, { force: _nextJob });
          }
          o = this.objOf(rid);
          // a fresh indoor pick starts living it THIS part, not next
          if (!o.indoor || o.state !== 'indoor') continue;
        }
        // indoor: hold the door, live the chore
        // (asked for wood, stone or deadfall, they are out in the yard and the near trees while it is light)
        var _yard = (this.dayPart || 0) < 3 && o.kind === 'HAVEN_CHORE' && (o.chore === 'wood' || o.chore === 'stone' || o.chore === 'deadfall');
        try { if (this.npcInside(rid) === _yard) this.npcSetInside(rid, !_yard); } catch (e) { console.warn('[objectives] yard work', e); }
        try {
          var nn = this.npcNeeds(rid);
          nn.hunger = Math.min(100, (nn.hunger || 0) + 1);
          if (o.kind === 'REST') nn.energy = Math.min(100, (nn.energy || 0) + 9);
        } catch (e) {}
        // WORK FOOD (Steve 2026-12-17: "others stay home and ook or proess"):
        // a cook at home works the smoke racks once a day (foodStore.js
        // homeCookDay, the cook duty's own racks).
        if (o.kind === 'HAVEN_CHORE' && o.chore === 'cook' && this.workFoodOn && this.workFoodOn()) {
          try { if (this.homeCookDay) this.homeCookDay(rid); } catch (eCk) { console.warn('[objectives] home cook', eCk); }
        }
        // the bins: each part at the build is one part of the work done
        if (o.kind === 'HAVEN_CHORE' && o.chore === 'build') {
          try { if (this.storageBuildWork) this.storageBuildWork(rid); } catch (eBw) { console.warn('[objectives] build work', eBw); }
        }
        if (o.partsLeft != null) { o.partsLeft--; if (o.partsLeft <= 0) { o.state = 'done'; o.kind = 'idle'; } }
        if (R() >= 0.22) continue; // most indoor life is quiet
        var nm = 'Someone';
        try { nm = this.displayName(rid); } catch (e) {}
        if (o.kind === 'REST') {
          if (playerAtHaven) { var _rl = this.ambientLine('rest', rid, nm); if (_rl) this.say(_rl); }
        } else if (o.kind === 'EAT') {
          // visible hunger, answered: they went to the hall and ate.
          // SHARING (sim-prosefix-b, #438): the beat names today's company
          // (or the honest quiet when nobody sat with them) — never the
          // old private-bowl assertion.
          if (playerAtHaven && R() < 0.5) { var _el = this.eatBeatLine(rid, nm); if (_el) this.say(_el); }
        } else if (o.kind === 'HAVEN_CHORE' || (o.kind === 'EXPEDITION' && o.purpose === 'chore')) {
          // EXPEDITION dawn holds keep kind=EXPEDITION (commit honesty) with
          // purpose=chore until agency launches — narrate the hold chore.
          if (o.chore === 'teach') {
            // LONGSIM agency r2 (2026-10-11): the teach chore is real
            // teaching now. A villager who knows the wild shows a villager
            // who is actually here something from it (agencyTeachVillager:
            // recorded, xp-granted, honest deed) — never trust bumps and a
            // deed for nothing transferred, the old theater.
            var lesson = null;
            try {
              var mates = roster.filter(function (id) { return id !== rid && id !== this.villagerId; }, this);
              var here = mates.filter(function (id) {
                try { var nd = this.npcNode(id); return !!(nd && nd.nx === hx && nd.ny === hy); }
                catch (e) { return false; }
              }, this);
              if (here.length) lesson = this.agencyTeachVillager(rid, pick(here));
            } catch (e) {}
            if (lesson && lesson.taught) {
              // OVE-74: DUTY teach completion — real lesson lands a practice rep
              // without writing assignTask. practiceTask stamped by DUTY align.
              try { this.objOnTeachLesson(rid, lesson); }
              catch (eP) { console.warn('[obj] teach duty practice', eP); }
              // TRUST LEDGER (journey landing r12 2026-10-13): reason attributed.
              try { this.bumpTrust(rid, 1, 'taught a villager their craft'); this.bumpTrust(lesson.learner, 1, 'learned a craft from a villager'); } catch (e) {}
              // PARITY (2026-10-14): a lesson that landed is the player's teaching deed.
              try { if (this.creditDeed) this.creditDeed(rid, 'teaching'); } catch (eT) { console.warn('[tracks] teach chore deed', eT); }
              if (playerAtHaven) {
                // LONGSIM agency r5 (2026-10-12): the spoken line varies off
                // the lesson's NEED (r4 recorded it on the lesson result;
                // nothing read it) — see teachChoreLine. firstRef for the
                // teacher ref too: displayName's bare "A person, maybe 60s"
                // reads as stage directions ("A is showing A ...").
                var tnm2 = nm;
                try { tnm2 = this.firstRef ? this.firstRef(rid) : nm; } catch (e) {}
                // PIT OVERHEAR INSTEAD-OF (gap-closure 2026-10-24, findings
                // #616): the pit overhear line says the same lesson in the
                // player's own voice ("You watch ... the depth, the
                // sharpened stakes ..."), so when it fires it REPLACES the
                // third-person teachChoreLine — saying both duplicated the
                // lesson back-to-back. The overhear's gates (L0, trust 15+,
                // knowsPit) decide; when it refuses, the chore line stands.
                var _pitOverheard = false;
                if (lesson.topic === 'pit') { try { _pitOverheard = !!this.pitLessonOverhear(rid, true); } catch (e) {} }
                if (!_pitOverheard) { try { this.say(this.teachChoreLine(tnm2, lesson)); } catch (e) {} }
                // SNARE OVERHEAR (trapline 2026-10-13): a player at haven
                // watching the wire lesson learns its shape — recipe L1.
                // Same regard gate as the TRAPS-return teach beat.
                if (lesson.topic === 'snare') { try { this.snareLessonOverhear(rid, true); } catch (e) {} }
              }
            } else if (playerAtHaven) {
              // no learner in earshot: they review their own finds, and the
              // line says that — never claims a lesson was given.
              // R118 GOAL-LINE (journey-deepening r118): the indoor beat
              // speaks the objective's goalLine when present — the departure
              // line never fires for indoor objectives, so this is the only
              // channel a safety goal has to be heard.
              this.say((this.ambientLine('finds', rid, nm) || `📖 ${nm} is going over their finds, re-tying the bundle.`) + (o.goalLine ? ' ' + o.goalLine : ''));
            }
          } else if (o.chore !== 'teach' && playerAtHaven) {
            var _choreLine = this.ambientLine('chore_' + o.chore, rid, nm);
            // R118 GOAL-LINE: the indoor chore beat speaks the goalLine.
            if (_choreLine) this.say(_choreLine + (o.goalLine ? ' ' + o.goalLine : ''));
          }
        } else if (o.kind === 'VISIT' && o.targetVid) {
          // indoor social call: the visit happens at home
          var tnode2 = null;
          try { tnode2 = this.npcNode(o.targetVid); } catch (e) {}
          if (tnode2 && tnode2.nx === hx && tnode2.ny === hy && R() < 0.5) {
            try {
              // TRUST LEDGER (journey landing r12 2026-10-13): reason attributed.
              this.bumpTrust(rid, 1, 'sat and talked a while'); this.bumpTrust(o.targetVid, 1, 'shared a quiet talk');
              var nn2 = this.npcNeeds(rid); nn2.social = Math.max(0, (nn2.social || 40) - 15);
              // XP COVERAGE (2026-11-14): the talk that happened is the
              // "conversation" deed for the visitor (one a day, like anyone's).
              try { if (this.creditDeed) this.creditDeed(rid, 'conversation'); } catch (eC) { console.warn('[tracks] visit deed', eC); }
              if (playerAtHaven) {
                var tname2 = 'someone';
                try { tname2 = this.displayName(o.targetVid); } catch (e) {}
                var _vl = this.ambientLine('visit', rid, nm, tname2);
                // R118 GOAL-LINE: the indoor visit beat speaks the goalLine.
                if (_vl) this.say(_vl + (o.goalLine ? ' ' + o.goalLine : ''));
              }
            } catch (e) {}
            // BOND-INITIATION (2026-11-05, Steve 2026-11-04): a quiet talk
            // at home is when a villager asks — same drive, same gates
            // as the outdoor visit above.
            try { if (this.bondProposalMaybe) this.bondProposalMaybe(rid, o.targetVid); } catch (e) {}
            // SPATIAL SENSE: a talk at home trades the good ground too.
            try {
              if (this.vbrainTellPlace) { this.vbrainTellPlace(rid, o.targetVid); this.vbrainTellPlace(o.targetVid, rid); }
            } catch (e) { console.warn('[objectives] tell place', e); }
          }
        }
      }
    },

    // teachChoreLine — the spoken line for a landed teach lesson (longsim
    // agency r5 2026-10-12). Varies off the lesson's NEED (r4 recorded the
    // need on the lesson result; nothing read it): a wounded villager gets
    // shown wound herbs, a hungry one gets shown food, a novice gets the
    // beginner's tour — mirroring the deed text, which already records the
    // same why. firstRef for the learner: displayName's bare "A person,
    // maybe 60s" reads as stage directions ("A is showing A the ...");
    // firstRef's "the woman in her 30s" is a voice. Pure string building,
    // no RNG — narration-only, sim trajectories unchanged.
    teachChoreLine(tnm, lesson) {
      var lnm = 'someone';
      try {
        if (lesson && lesson.learner) lnm = this.firstRef ? this.firstRef(lesson.learner) : this.displayName(lesson.learner);
      } catch (e) {}
      // SNARE APPRENTICESHIP (trapline 2026-10-13): the wire lesson gets its
      // own line — the loop, the trigger stick, where the run narrows.
      if (lesson && lesson.topic === 'snare') {
        return `📖 ${tnm} is showing ${lnm} the snare — the loop, the trigger stick, where the run narrows between the roots. "Opossum trails. Check at dawn. Always."`;
      }
      // PIT KNOWLEDGE (pitknowledge 2026-10-18): the pit lesson's own line —
      // the depth, the stakes, the marked ground.
      if (lesson && lesson.topic === 'pit') {
        return `📖 ${tnm} is showing ${lnm} the pit trap — the depth, the sharpened stakes at the bottom, where the game trail runs. "Brush it over with leaves. And mark it well — your own pit will take you too."`;
      }
      var pname = (lesson && lesson.plantName) || 'something from the wild';
      // descriptors already carry their article ("a tree with...", "the giant
      // tree with...") — keep them as-is. (playtest deepening r18 2026-10-18,
      // #542 class: the old /^(a|an)/ check missed "the"-descriptors and
      // composed "the the giant tree...".)
      var pnameArt = pname;
      try { pnameArt = (/^(a|an|the)\s/i.test(pname)) ? pname : 'the ' + pname; } catch (e) {}
      var need = lesson ? lesson.need : null;
      if (need === 'wound') return `📖 ${tnm} is showing ${lnm} ${pnameArt} — which leaves to press on a wound.`;
      if (need === 'hunger') return `📖 ${tnm} is showing ${lnm} ${pnameArt} — where it grows, what's safe to eat.`;
      if (need === 'novice') return `📖 ${tnm} is walking ${lnm} through ${pnameArt} — leaf, stem, smell, the beginner's tour.`;
      return `📖 ${tnm} is showing ${lnm} ${pnameArt} — leaf, stem, smell.`;
    },

    // snareLessonOverhear — the player's cut of a witnessed snare lesson
    // (trapline 2026-10-13). Watching real hands teach the wire teaches the
    // shape of it: recipe L1 (seen — blind 35% craft, materials at risk).
    // Same regard gate as the TRAPS-return teach beat (trust 15+; strangers
    // don't hand over their craft), and only while L0 — a second viewing
    // adds nothing. The overhear never teaches L2: your hands learn by
    // doing (a successful blind craft), not by watching.
    snareLessonOverhear(teacherVid, playerAtHaven) {
      try {
        var atHaven = playerAtHaven;
        if (atHaven === undefined) {
          var _v = this.state.village || {};
          atHaven = (this.map.px === (_v.px ?? 4) && this.map.py === (_v.py ?? 4));
        }
        if (!atHaven) return false;
        var tvp = this.vpOf ? this.vpOf(teacherVid) : null;
        if (!tvp || !tvp.knowsSnare) return false;
        var tr = 10;
        try { var _t = (this.state.village.trust || {})[teacherVid]; if (_t !== undefined) tr = _t; } catch (e) {}
        if (tr < 15) return false;
        var rk = ((this.state.codex || {}).recipes || {})['snare'] || {};
        if ((rk.level || 0) >= 1) return false;
        var nm = 'Someone';
        try { nm = this.firstRef ? this.firstRef(teacherVid) : this.displayName(teacherVid); } catch (e) {}
        if (this.grantKnowledge) this.grantKnowledge('recipe', 'snare', 1, { type: 'witnessed', by: nm });
        this.say(`🪤 You watch ${nm} walk someone through the snare — the loop, the trigger stick, where the run narrows between the roots. Your hands don't know it yet. Your eyes do.`);
        try { this.tele('snare_overhear', { teacher: teacherVid }); } catch (e) {}
        return true;
      } catch (e) { return false; }
    },

    // pitLessonOverhear — the player's cut of a witnessed pit lesson
    // (pitknowledge 2026-10-18). Watching real hands lay out a pit teaches
    // the shape of it: recipe L1 (seen — blind 35% craft, materials at risk).
    // Same regard gate as the snare overhear (trust 15+; strangers don't hand
    // over their craft), only while L0, only when the channel is on. The
    // overhear never teaches L2: your hands learn by doing (a successful
    // blind craft), not by watching.
    pitLessonOverhear(teacherVid, playerAtHaven) {
      try {
        if (!this.pitKnowledgeOn || !this.pitKnowledgeOn()) return false;
        var atHaven = playerAtHaven;
        if (atHaven === undefined) {
          var _v = this.state.village || {};
          atHaven = (this.map.px === (_v.px ?? 4) && this.map.py === (_v.py ?? 4));
        }
        if (!atHaven) return false;
        var tvp = this.vpOf ? this.vpOf(teacherVid) : null;
        if (!tvp || !tvp.knowsPit) return false;
        var tr = 10;
        try { var _t = (this.state.village.trust || {})[teacherVid]; if (_t !== undefined) tr = _t; } catch (e) {}
        if (tr < 15) return false;
        var rk = ((this.state.codex || {}).recipes || {})['pit_trap'] || {};
        if ((rk.level || 0) >= 1) return false;
        var nm = 'Someone';
        try { nm = this.firstRef ? this.firstRef(teacherVid) : this.displayName(teacherVid); } catch (e) {}
        if (this.grantKnowledge) this.grantKnowledge('recipe', 'pit_trap', 1, { type: 'witnessed', by: nm });
        this.say(`🪤 You watch ${nm} walk someone through the pit trap — the depth, the sharpened stakes at the bottom, where the game trail runs. "Brush it over with leaves. And mark it well — your own pit will take you too." Your hands don't know it yet. Your eyes do.`);
        try { this.tele('pit_overhear', { teacher: teacherVid }); } catch (e) {}
        return true;
      } catch (e) { return false; }
    },

    // ---------- 6. RETURN EFFECTS for the new purposes ----------
    // The base return block handles forage/explore/leave; these extend it.
    // Called from the base return path (surgical hook in npcNodeTravel).
    objReturnEffect(vid, purpose, away) {
      var v = this.state.village;
      var nm = 'Someone';
      try { nm = this.displayName(vid); } catch (e) {}
      var playerAtHaven = false;
      try { playerAtHaven = (this.map.px === (v.px ?? 4) && this.map.py === (v.py ?? 4)); } catch (e) {}
      if (purpose === 'water') {
        // ONE CARRY (havenWork.js, Steve 2026-12-17): their own run brings
        // what they can carry in what Haven has, the same as a run they were
        // sent on, and it is creek water for the hearth to boil, the same as
        // any (CREEK WATER IS RISKY, Steve 2026-10-08). Only what the cistern
        // has room for goes in.
        var comp = 1;
        try { comp = this.villagerCompetence ? this.villagerCompetence(vid, 'water') : 1; } catch (e) { console.warn('[havenWork] competence', e); }
        var carry = this.waterCarryL ? this.waterCarryL(vid, comp) : 12;
        // NO WATER, NONE HOME (w12 2026-12-26): a run that never stood on
        // water brings none, and the line says why: they never reached the
        // water they knew, or they looked and found none in reach. The ground
        // they walked is in their memory now as the dry ground it is
        // (objAwayStep's vbrainNotePlace), so they do not go back to it for
        // water. A trip from before this rule (no waterRun) is as it was.
        if (away && away.waterRun && !away.waterFound) {
          if (playerAtHaven) this.say(away.waterRun === 'search'
            ? `💧 ${nm} is back with no water. They looked, and found none in reach.`
            : away.waterReached ? `💧 ${nm} is back with no water. Where they knew of water there was only dry ground.`
              : `💧 ${nm} is back with no water. They never reached the water they knew.`);
          try { this.tele('water_run_dry', { vid: vid, run: away.waterRun }); } catch (eT) { console.warn('[objectives] dry run tele', eT); }
          carry = 0;
        }
        var room = this.cisternRoomL ? this.cisternRoomL() : carry;
        var n = Math.min(carry, room);
        v.water = v.water || { clean: 0, dirty: 0 };
        v.water.dirty = (v.water.dirty || 0) + n;
        // A full cistern pours nothing in: the water goes to the cook pot
        // and the wash tubs, and the line says so (2026-12-18).
        if (playerAtHaven && carry > 0) this.say(n >= carry ? `💧 ${nm} is back from the creek with ${n}L for the hearth to boil.`
          : n <= 0 ? `💧 ${nm} is back from the creek with ${carry}L, but the cistern is full: none goes in, and it goes to the cook pot and the wash tubs.`
          : `💧 ${nm} is back from the creek with ${carry}L; the cistern takes ${n}L, and the rest goes to the cook pot and the wash tubs.`);
        if (carry > 0) { try { this.bumpTrust(vid, 1, 'hauled creek water home'); } catch (e) { console.warn('[villager-objectives] bumpTrust', e); } }
        // WORK FOOD: a water run is real work for Haven (pulling weight), so
        // the one who gathers water is never read as idle for bringing no food.
        try {
          var _ww = this.workFoodOn && this.workFoodOn() ? Number((this.workFoodCfg() || {}).waterWork) || 0 : 0;
          if (_ww > 0 && this.recordWorkHist) this.recordWorkHist(vid, _ww);
        } catch (eW) { console.warn('[objectives] water work', eW); }
      } else if (purpose === 'traps') {
        var _vp = null;
        try { _vp = this.vpOf ? this.vpOf(vid) : null; } catch (e) {}
        // PIT KNOWLEDGE (pitknowledge 2026-10-18): the return reads the
        // villager's own hands. The snare line needs knowsSnare (before this
        // channel, TRAPS implied it — the gate keeps that exact); the pit
        // line needs knowsPit and the channel on. PITKNOWLEDGE=0 leaves
        // knowsPit unset on every profile, so both gates read as before.
        // ONE SNARE KNOWLEDGE (villager-learning.js): knowsSnare or the
        // snare_wire skill; the trapper's level sets the catch (snare_wire
        // L2 +0.2, L3 +0.4: hunt.trap_catch, the player's own base 0.4).
        try { if (_vp && !_vp.knowsSnare && this.villagerKnowsSnare && this.villagerKnowsSnare(vid)) this.syncSnareSkill(vid); } catch (eS) { console.warn('[objectives] snare sync', eS); }
        var _knowsSnare = !!(_vp && _vp.knowsSnare);
        try { if (this.noteWorkedTask) this.noteWorkedTask(vid, 'traps'); } catch (eW) { console.warn('[objectives] trap work', eW); }
        var _knowsPit = !!((this.pitKnowledgeOn && this.pitKnowledgeOn()) && _vp && _vp.knowsPit);
        // HAVEN'S LINE (fieldStores.js homeLineWalk, w5 2026-12-27, agent
        // decision, the lead's): what their standing wires and pit hold, off
        // the ground they stand on. It used to be a roll here (40% for 100 to
        // 400 kcal, 18% for 400 to 1000 from a pit) that took no animal.
        var _ln = null, _lnDir = '';
        try { _ln = this.homeLineWalk ? this.homeLineWalk(vid, away && away.nx, away && away.ny) : null; } catch (eL) { console.warn('[objectives] walk the line', eL); }
        if (_ln) {
          try { if (_knowsSnare && this.npcSkillUse) this.npcSkillUse(vid, 'snare_wire', 1); } catch (eU) { console.warn('[objectives] snare use', eU); }
          var _an = function (n) { return this.indefArt(n) + ' ' + String(n).toLowerCase(); }.bind(this);
          if (_ln.kcal > 0) {
            this.stockPantry(_ln.kcal, 'Snared meat', { raw: true });
            if (this.noteFoodBrought) this.noteFoodBrought(vid, _ln.kcal);
            if (playerAtHaven) this.say(`🪤 ${nm} is back from the snares with ${_ln.names.map(_an).join(' and ')}: +${_ln.kcal} kcal to the pantry.`);
            // FELT (villager-learning.js): the catch only their skill made.
            if (_ln.bySkill > 0) { try { if (this.skillFelt) this.skillFelt('snare_wire', `${nm}'s snares held where a looser loop would have come up empty.`); } catch (eF) { console.warn('[objectives] snare felt', eF); } }
          } else if (playerAtHaven && _knowsSnare && _ln.stood > 0 && !_ln.lifted) {
            this.say(`🪤 ${nm} is back. "Snares were empty. They'll keep."`);
          }
          if (playerAtHaven && _ln.lifted > 0) this.say(`🪤 ${nm} has the wire over one shoulder. "They've learned it there. I took it up. I'll set it on fresh ground."`);
          if (playerAtHaven && _ln.set > 0 && _ln.at && !_ln.stood) {
            var _dx = _ln.at.x - (v.px == null ? 4 : v.px), _dy = _ln.at.y - (v.py == null ? 4 : v.py);
            _lnDir = [_dy > 0 ? 'south' : _dy < 0 ? 'north' : '', _dx > 0 ? 'east' : _dx < 0 ? 'west' : ''].filter(Boolean).join('-');
            this.say(`🪤 ${nm} is back, hands scratched. "Set the line${_lnDir ? ' out ' + _lnDir : ''}. Give it a few nights."`);
            // told where it stands, you know it is there
            var _lt = this.map.tiles[_ln.at.y][_ln.at.x];
            for (var _li = 0; _li < (_lt.traps || []).length; _li++) if (_lt.traps[_li].owner === 'home') _lt.traps[_li].seen = true;
          }
          if (_ln.pitKcal > 0) {
            var _pitAn = (this.data.animals || []).find(function (q) { return q.id === _ln.pitIds[0]; }), _pitName = (_pitAn && _pitAn.name) || 'animal';
            this.stockPantry(_ln.pitKcal, 'Pit meat (' + _pitName + ')', { raw: true });
            if (this.noteFoodBrought) this.noteFoodBrought(vid, _ln.pitKcal);
            if (playerAtHaven) this.say(`🪤 ${nm} is back from the pit line: ${_pitName} in the pit — +${_ln.pitKcal} kcal to the pantry.`);
            try {
              var _pitRk = ((this.state.codex || {}).recipes || {})['pit_trap'] || {};
              if (playerAtHaven && ((_pitRk.level || 0) < 1) && this.grantKnowledge) {
                this.grantKnowledge('recipe', 'pit_trap', 1, { type: 'witnessed', by: nm });
                this.say(`Watching ${nm} work the pit — the depth, the stakes, the brushed-over leaves — you finally see the shape of it. You could dig one now.`);
              }
            } catch (eP) { console.warn('[objectives] pit shown', eP); }
          }
          // SIM TELEMETRY (trapline 2026-10-13): NPC trapline activity per return.
          try {
            this.tele('npc_trap', { vid: vid, caught: _ln.kcal > 0, kcal: _ln.kcal, animals: _ln.ids, set: _ln.set, lifted: _ln.lifted, stood: _ln.stood });
            if (_ln.pitKcal > 0) this.tele('npc_pit', { vid: vid, species: _ln.pitIds[0], kcal: _ln.pitKcal });
          } catch (eT) { console.warn('[objectives] trap tele', eT); }
          // XP COVERAGE (2026-11-14): a catch on the line is the deed table's
          // "trapping" for whoever set it, the bearer or a villager alike.
          if (_ln.kcal + _ln.pitKcal > 0) { try { if (this.creditDeed) this.creditDeed(vid, 'trapping'); } catch (eD) { console.warn('[tracks] trapline deed', eD); } }
        }
        // TRAP TEACHING (structural 2026-10-10): a hunter who knows the wire
        // can SHOW you — once, and only if you've earned their regard (trust
        // 15+; strangers don't hand over their craft). Watching real hands
        // work a real snare teaches the shape of it: recipe L1 (seen — blind
        // 35% craft, materials at risk). Word of mouth is the canon pre-codex
        // channel; this is its trapping beat. Fires on the witnessed return,
        // never silently.
        try {
          var _rk = ((this.state.codex || {}).recipes || {})['snare'] || {};
          var _tr = (this.state.village.trust || {})[vid];
          if (_tr === undefined) _tr = 10;
          if (playerAtHaven && _knowsSnare && ((_rk.level || 0) < 1) && !_vp.taughtSnare && _tr >= 15) {
            _vp.taughtSnare = true;
            if (this.grantKnowledge) this.grantKnowledge('recipe', 'snare', 1, { type: 'taught', by: nm });
            this.say(`🪤 ${nm} catches you watching the snares come off the line. "...Want to actually SEE one?" They show you — the loop, the trigger stick, where the run narrows between the roots. "Opossum trails. Check at dawn. Always." Your hands don't know it yet. Your eyes do.`);
          }
        } catch (e) {}
        // PIT TEACHING (pitknowledge 2026-10-18): the same regard gate for
        // the pit — a trapper who knows it can SHOW you, once, and only if
        // you've earned their regard (trust 15+; strangers don't hand over
        // their craft). Watching real hands lay out a pit teaches the shape
        // of it: recipe L1 (seen — blind 35% craft, materials at risk). Word
        // of mouth is the canon pre-codex channel; this is its pit beat.
        // Fires on the witnessed return, never silently.
        try {
          var _pitRk2 = ((this.state.codex || {}).recipes || {})['pit_trap'] || {};
          var _tr2 = (this.state.village.trust || {})[vid];
          if (_tr2 === undefined) _tr2 = 10;
          if (playerAtHaven && _knowsPit && ((_pitRk2.level || 0) < 1) && !_vp.taughtPit && _tr2 >= 15) {
            _vp.taughtPit = true;
            if (this.grantKnowledge) this.grantKnowledge('recipe', 'pit_trap', 1, { type: 'taught', by: nm });
            this.say(`🪤 ${nm} catches you watching the pit line. "...Want to actually SEE one?" They walk you out to it — the depth, the sharpened stakes at the bottom, where the game trail runs. "Brush it over with leaves. And mark it well — your own pit will take you too." Your hands don't know it yet. Your eyes do.`);
            try { this.tele('pit_teach', { teacher: vid }); } catch (e) {}
          }
        } catch (e) {}
        try { this.bumpTrust(vid, 1, 'worked the snare line'); } catch (e) {} // NOTE: the teaching gate
        // above reads trust BEFORE this +1 — the lesson is earned on prior
        // regard, not on the bump for this return.
      } else if (purpose === 'visit' || purpose === 'guard') {
        var withLine = '';
        var withId = null;
        try {
          var o = this.objOf(vid);
          // GHOST GUARD (journey-endgame r74 2026-10-30): the companion is
          // snapshotted at departure — if they died out on the trip, naming
          // them on the return narrates a dead villager walking home (r74
          // 88972: Alaa died d123, "Felix is back with Alaa" fired d124).
          // Drop the clause — and the dead bond below — when the companion
          // is dead; an unknown id still reads as before.
          if (o.companion) {
            var compDead = false;
            try {
              var cp = this.getPerson ? this.getPerson(o.companion) : null;
              if (cp) compDead = !!cp.dead;
              else { var cvp = this.vpOf ? this.vpOf(o.companion) : null; compDead = !!(cvp && cvp.dead); }
            } catch (e) {}
            if (!compDead) { withLine = ' with ' + this.displayName(o.companion); withId = o.companion; }
          }
          // REP-NAME HONESTY (travel longsim r4 2026-10-12): a stranger
          // descriptor's first word ("A person, maybe 40s…") is not a name —
          // "found A" read broken. Descriptors are used whole via _repName.
          else if (o.targetVid) { withLine = ' — found ' + this._repName({ id: o.targetVid }); withId = o.targetVid; }
        } catch (e) {}
        if (playerAtHaven) {
          this.say(`🚶 ${nm} is back${withLine}.`);
        }
        // BONDS (pacing build 2026-10-10): a completed visit with someone —
        // miles walked together, stories traded. +4. Fires whether or not
        // the player was there to see them return.
        try { if (withId && this.bondAdd) this.bondAdd(vid, withId, 4, 'visit'); } catch (e) {}
        // LONGSIM trust r2 (2026-10-11): the return is news — seed two
        // witnesses so the rumor can travel (was heard: [], born dead).
        // Same pattern as the objective-departure path above.
        // TRIGGER REGISTRY (rogue P0-5): the witness shuffle + seeding lives
        // in the npc-triggers.js registry row 'return'.
        try { if (this.npcTrigger) this.npcTrigger(vid, 'return'); } catch (e) {}
      } else if (purpose === 'medsupply') {
        // MEDSUPPLY return: deposit carried medicine to the pharmacy
        // (deposit-is-consent — their errand, their gift), report the
        // searched site to the hall so nobody re-searches it, voice
        // honestly either way.
        var mo = this.objOf(vid);
        var carried = (mo && mo.medCarried) || [];
        if (mo) mo.medCarried = null;
        var siteKey = mo && mo.medSite ? (mo.medSite.x + ',' + mo.medSite.y) : null;
        if (siteKey) {
          v.medSupplySearched = v.medSupplySearched || {};
          v.medSupplySearched[siteKey] = this.medSupplyDay ? this.medSupplyDay() : 0;
        }
        if (carried.length) {
          var dosesIn = 0;
          try {
            var st2 = this.stashState();
            for (var ci = 0; ci < carried.length; ci++) {
              var citem = carried[ci];
              st2.medicine.push({ itemId: citem.itemId, name: citem.name, kg: citem.kg || 0.1, units: 1, medType: citem.medType, doses: citem.doses });
              dosesIn += citem.doses;
              try { if (this.stashLog) this.stashLog('give', citem.name, 1, vid); } catch (e) {}
            }
          } catch (e) {}
          try {
            var mst = this.medSupplyStats();
            mst.deposits += carried.length; mst.dosesDeposited += dosesIn;
            mst.events.push({ ev: 'deposit', day: this.medSupplyDay(), vid: vid, name: nm, doses: dosesIn, kinds: carried.map(function (x) { return x.medType; }) });
          } catch (e) {}
          try { this.bumpTrust(vid, 1, 'brought medicine home for the sick'); } catch (e) {}
          if (playerAtHaven) this.say(`🩹 ${nm} is back from the ruin with ${carried.map(function (x) { return x.name; }).join(', ')} — left in the pharmacy for whoever needs it. "Label says what it kills. Now we have some."`);
        } else {
          try {
            var mst2 = this.medSupplyStats();
            mst2.events.push({ ev: 'return-empty', day: this.medSupplyDay(), vid: vid, name: nm, x: mo && mo.medSite ? mo.medSite.x : null, y: mo && mo.medSite ? mo.medSite.y : null });
          } catch (e) {}
          if (playerAtHaven) this.say(`🩹 ${nm} is back from the ruin empty-handed. "Searched every cupboard. No medicine left in that place — don't send anyone else."`);
        }
      } else if (purpose === 'haul') {
        // HAUL return (villager-mapmem 2026-10-13): the carried meat lands
        // in the pantry as safe food (only known-safe meat was hauled), and
        // the village eats it through the normal meal system — closing the
        // loop the r12 run showed rotting open.
        // HAUL-UNREVEALED (Steve 2026-10-16): unknown flesh arrives as
        // 0-kcal testable items, NOT as pantry kcal. The knowledge law holds:
        // it is not food until someone runs the cautious test.
        // (r22: `ho` was declared AFTER this use — hoisted undefined, the
        // try/catch swallowed the TypeError, and hu was always null. The
        // unknown-flesh deposit never fired even when this branch ran.)
        var ho = this.objOf(vid);
        var hu = null;
        try { hu = ho.haulUnknown || null; ho.haulUnknown = null; } catch (e) {}
        if (hu && hu.length) {
          var vv = this.state.village;
          vv.pantry = vv.pantry || [];
          for (var hui = 0; hui < hu.length; hui++) {
            var hup = hu[hui];
            var hexist = (this.stacksMatch && vv.pantry.find(function (p) { return this.stacksMatch(p, hup); }.bind(this))) || null;
            if (hexist) {
              hexist.units = (hexist.units || 1) + (hup.units || 1);
              // MERGE HONESTY (journey-deepening r19 2026-10-19): hiddenKcal
              // is the value-bearing field on 0-kcal unknown flesh — the
              // reveal distributes it over ALL units. Sum it, or the second
              // haul's energy silently vanishes at reveal (measured: 2x1400
              // hauls merged revealed 560, not 1120).
              hexist.hiddenKcal = (hexist.hiddenKcal || 0) + (hup.hiddenKcal || 0);
            }
            else vv.pantry.push(hup);
          }
          if (playerAtHaven) this.say(`🥩 ${nm} is back with strange meat: unknown flesh in the pantry. "Test it cautiously before anyone eats."`);
          try { this.bumpTrust(vid, 1); } catch (e) {}
        }
        // told at the fire (killCarry.js haulNews): who went, for what, what came back
        try { if (this.haulNote) this.haulNote(vid, ho, ho.haulKg, ho.haulLeft); } catch (eN) { console.warn('[objectives] haul news', eN); }
        var hk = 0, hn = 'Hauled meat';
        try {
          hk = ho.haulKcal || 0; hn = ho.haulName || hn;
          ho.haulKcal = 0; // deposited — don't double-count on re-return
        } catch (e) {}
        if (hk > 0) {
          try { this.stockPantry(hk, hn, { raw: true }); } catch (e) {}
          try { if (this.noteFoodBrought) this.noteFoodBrought(vid, hk); } catch (eB) { console.warn('[objectives] brought haul', eB); }
          if (playerAtHaven) this.say(`🥩 ${nm} is back with meat: +${hk} kcal to the pantry.`);
          try { this.bumpTrust(vid, 1); } catch (e) {}
        } else if (playerAtHaven) {
          this.say(`🥩 ${nm} is back empty-handed. "Nothing worth hauling out there."`);
        }
      }
      // BARK-ARMOR TEACH (armor discovery 2026-10-13): a villager who WEARS
      // bark armor can SHOW you — once, and only if you've earned their
      // regard (trust 15+; strangers don't hand over their craft). A worn
      // cuirass, examined up close, teaches the shape of it: recipe L1
      // (seen — blind 35% craft, materials at risk). The snare-lesson
      // pattern, for the armor the occupation lottery puts into play.
      // Fires on any return, never silently.
      try {
        var _vpB = this.vpOf ? this.vpOf(vid) : null;
        var _rkB = ((this.state.codex || {}).recipes || {})['bark_armor'] || {};
        var _trB = (this.state.village.trust || {})[vid];
        if (_trB === undefined) _trB = 10;
        var _wearsBark = false;
        try { _wearsBark = !!(_vpB && _vpB.equipped && _vpB.equipped.torso && _vpB.equipped.torso.itemId === 'bark_armor'); } catch (e) {}
        if (playerAtHaven && _wearsBark && ((_rkB.level || 0) < 1) && !_vpB.taughtBarkArmor && _trB >= 15) {
          _vpB.taughtBarkArmor = true;
          if (this.grantKnowledge) this.grantKnowledge('recipe', 'bark_armor', 1, { type: 'taught', by: nm });
          this.say(`🛡️ ${nm} catches you eyeing the bark plates — claw-scored, vine-laced. "...Want to actually SEE one?" They talk you through it — wide strips dried flat, laced overlapping like shingles, snug but not tight. Your hands don't know it yet. Your eyes do.`);
        }
      } catch (e) {}
      // objective complete
      var oo = this.objOf(vid);
      oo.state = 'done'; oo.kind = 'idle'; oo.companion = null; oo.targetVid = null;
    },
  };

  Object.assign(G, methods);

  // ============ WRAPS (chain-safe) ============
  (function attach() {
    // after the base away-system AND agency run each day-part, run objectives:
    // dawn re-picks, indoor life, door-holding.
    var _nnt = G.npcNodeTravel;
    G.npcNodeTravel = function () {
      if (_nnt) _nnt.call(this);
      try { this.objTick(); } catch (e) {}
    };
  })();
})();
