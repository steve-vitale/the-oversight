// @ontology
// system: villager-brain
// description: The villager's one decision core. Every feeder (needs, goals, win plan, standing assignment, duty ads, expedition, bonds) offers candidates; each is scored as base weight x a compensated product of 0..1 curves (personality, trust, believed danger, believed village need, body, kit, origin, plus the feeder's own); a standing pursuit earns a commitment bonus across days; the pick is a deterministic weighted draw among the top three distinct activities. Also the villager's spatial sense (own place memory) and the on-grid intent that acts the commitment out.
// provides:
//   - vbrainTop3Draw(ranked, scoreOf, actOf, rollFn) -> {winner, pool}: the top-3 pick vbrainScorePick draws by, shared with a foreign fire's day
//   - vbrainScorePick(vid, cands, opts)
//   - vbrainLogGate(vid, kind, gateId, detail)
//   - vbrainFeedExtras(vid, cands, hx, hy)
//   - vbrainAlignObjective(vid, o, hx, hy)
//   - vbrainCommit(vid)
//   - vbrainMarkPerception(vid, reason)
//   - vbrainShouldRefresh(vid, opts)
//   - vbrainLastLog(vid)
//   - vbrainLogs(live)
//   - vbrainSpatialTarget(vid, purpose, hx, hy, reach)
//   - vbrainNearBest(vid, purpose, hx, hy, toward) -> {tx, ty, why, score} | null: the best of the four tiles one step from (hx, hy), by what this person knows (spatialScores, never the true map); equal scores go to the step toward (toward.x, toward.y), the way they were heading; no draw
//   - vbrainNotePlace(vid, x, y, patch)
//   - vbrainWaterReach(vid) -> rings a search walks: a day's walk there and back (a ring a day-part: the day's parts / 2)
//   - vbrainFoundersKnowWater() -> once at the run's start, each resident knows the true water within max(npcMaxDist, 2) rings of Haven as their own memory; newcomers and the player do not
//   - vbrainWaterKnownReach() -> how far known water is worth a trip: the wild ring past the board (game.js beyondTile); a trip past a day's walk is a long one
//   - vbrainPlaceAt(vid, x, y) -> what they remember of a place, or null
//   - vbrainNoteWaterLook(vid, x, y) -> marks a place looked at for water (it is told at the hearth, so others do not look there again)
//   - vbrainHallWater() -> {listeners, told}: at night, water that anyone at Haven's hearth stood on (the player too, when at Haven), and places looked at for water and found dry, are told to everyone at the hearth; nobody away hears it
//   - vbrainNearestWater(vid, hx, hy, reach) -> {x, y, dist, terrain, src}|null: the nearest water this person KNOWS (their own place memory: walked, told, origin-seeded), within reach rings of Haven; never the true map
//   - vbrainTellPlace(fromVid, toVid)
//   - vbrainForageYield(vid, away, roll, opts)
//   - vbrainKnowTurf(vid, cx, cy, ring, count)
//   - vbrainExpeditionQuarry(vid, pool, roll)
//   - vbrainGridIntent(vid)
//   - vbrainExecuteDepart(vid, hx, hy, announce)
//   - winPlanDepartFitness(vid, members)
//   - vbrainOwnsDawn()
//   - dutyFeedCands(vid)
//   - assignFeedCand(vid)
// rules:
//   - vbrain_one_dawn_entry: every dawn lead pick (gate or lottery) is recorded through this module so one log explains the choice (code: vbrainScorePick, vbrainLogGate)
//   - vbrain_utility_score: a candidate's score is its base weight times a compensated product of curves; a failed gate (able, garden keeper, a feeder's vbrainGate) scores zero; every curve is logged with its raw input (code: vbrainScorePick)
//   - vbrain_top3_deterministic: the pick is a weighted draw among the top three distinct activities scoring at least 34% of the best, rolled from a hash of villager, day and a per-villager sequence — never Math.random; opts.rng is a test probe only (code: vbrainScorePick)
//   - vbrain_pursuit_commitment: what a villager chose yesterday scores 15% higher today while it is still offered; the pursuit survives a day's gate interruption and lapses after three days unchosen (code: vbrainScorePick)
//   - vbrain_assignment_binding: a standing assignment's weight keeps every other candidate under the 34% band, so the player's order stays the day's pick (code: assignFeedCand, vbrainScorePick)
//   - vbrain_own_places: outdoor targets, away-forage yield and expedition quarry read only the villager's own place memory (walked, told, origin-seeded, or an adopted far record's turf) and own sightings; unknown ground is a scored exploration choice (code: vbrainSpatialTarget, vbrainForageYield, vbrainExpeditionQuarry)
//   - food_ground_choice: with work food on, a forager's own memory of what a patch gave counts for most and fades over MEM_REGROW_DAYS as picked ground grows back, and a patch fellows went to for food this morning is worth less by each of them (code: spatialScores)
//   - hunt_ground_choice: a hunter remembers land game they could take on ground they stood on, what they left there after a hunt, and a beast they could not face; it fades over MEM_REGROW_DAYS to not knowing, and nobody learns of game another took (code: notePlace, spatialScores; foodStore.js huntGround)
//   - vbrain_no_codex_no_roster_scan: known prey is the village animal ledger or game the villager saw; a teach ad needs a present person the teacher has not yet taught — never the scholar's Codex or other heads (code: dutyFeedCands)
//   - vbrain_grid_acts_commitment: on the watched grid a calm villager walks to and stays at the dawn commitment's work; it is movement and narration only, pays no energy/work/social, and the needs ladder still interrupts (code: vbrainGridIntent)
//   - vbrain_feeders_not_deciders: goals bias, win-plan stage intents, EXPEDITION, bond/link social ads, and duty ads from believed needs feed candidates here; agency chance-rolls and win-plan re-decides stop owning the day when this module is loaded (code: vbrainFeedExtras, vbrainExecuteDepart)
//   - vbrain_departure_fitness: a win-plan party launch checks arm + ammo before anyone walks out — a ranged carrier with no ammo tries to load first, and a carrier still dry holds the launch, voiced (code: winPlanDepartFitness, vbrainExecuteDepart)
//   - vbrain_bond_candidates: PROPOSE_BOND / RAISE_LINK from bondFeedCands enter the dawn extras list so the initiator's scorer weighs them; warmth gate and npcInviteDecision stay in bond-initiation (code: vbrainFeedExtras, VILLAGER-BRAIN Phase 4)
//   - vbrain_duty_candidates: unassigned villagers get DUTY ads from believed village needs (objResourceBelief → forage/cook/water) and combat/social/explore opportunity (heard danger → patrol, known prey/pantry → hunt, teachable knowledge → teach, unmapped haven ring → scout); player/convo assignTask stays a binding commitment — assigned people get no competing duty ads (code: dutyFeedCands, vbrainFeedExtras, VILLAGER-BRAIN Phase 6)
//   - vbrain_duty_pick: when a DUTY extra is top-scoring vs the core lottery pick, it becomes the dawn commitment (duty_top_score); align maps forage/water/cook/hunt/patrol/teach/scout to real objectives — never calls assignTask (code: vbrainScorePick, vbrainAlignObjective, VILLAGER-BRAIN Phase 6)
//   - vbrain_duty_respects_garden_keeper: standing village.gardenKeeper gets no DUTY ads and cannot duty_top_score override on a day the beds have work (gardenWorkDue) — caretaker order stays at Haven; on other days the keeper's hands go to food work like anyone's (w9 2026-12-18, gardens from real rates) (code: dutyFeedCands, vbrainScorePick, keeperHeld)
//   - vbrain_duty_combat_social: hunt/patrol/teach/scout DUTY ads honor vbrainDisableCombatSocialDuty failing control; same duty_top_score / gardenKeeper / assign_standing seams as survival DUTY (code: dutyFeedCands, VILLAGER-BRAIN Phase 6)
//   - vbrain_assign_standing: obeyed standing assignTask / conversation orders feed as ASSIGN extras and win the dawn commitment (assign_standing); scorer honors the order — not a parallel decider; obedience gate unchanged (code: assignFeedCand, vbrainScorePick, vbrainAlignObjective, VILLAGER-BRAIN Phase 6)
//   - standing_patrol_is_the_watch: a standing patrol ask (ASSIGN patrol) keeps the patroller at Haven, worked each part from there, its night part the watch; it is never turned into an explore trip of their own (w5 finding 2026-12-18) (code: vbrainAlignObjective ASSIGN patrol, game.js resolveAssignments nightWatch)
//   - vbrain_commitment: the dawn pick writes a commitment record the same day so midday agency honors it instead of rolling again (code: vbrainScorePick, vbrainCommit)
//   - vbrain_materialize_matches_commit: when an aimed override wins, objPick aligns the live objective kind to the commitment after core chore/facing draws (code: vbrainAlignObjective)
//   - vbrain_midday_event_only: mid-day idle/done refresh runs only when commit day/part is stale or a perception flag fired; dawn still force-refreshes (code: vbrainShouldRefresh, vbrainMarkPerception)
//   - vbrain_chain_safe: missing feeders fail silent; agency falls back to the old chance roll only when vbrainOwnsDawn is absent (code: vbrainFeedExtras)
// consumes:
//   - npcRangeProfile, npcMaxDist, agencyState (villager-agency.js)
//   - winPlanFeedCands, winPlanGearUpNow, winPlanLaunchParty (win-plan.js) — the win feeder and its acts
//   - vgoalBiasCands (villager-goals.js) — called by objPick before this scorer
//   - bondFeedCands (bond-initiation.js) — optional PROPOSE_BOND / RAISE_LINK ads
//   - objResourceBelief (villager-objectives.js) — believed pantry/cistern for duty ads
//   - objDangerBelief (villager-objectives.js) — heard-filtered danger for patrol DUTY ads
//   - plantsKnownBy (game.js) — teachable knowledge for teach DUTY ads
//   - assignmentFor, delegateTasks, villagerCompetence (game.js) — standing orders + task catalog + competence consideration
/* VILLAGER BRAIN — src/js/villager-brain.js
 *
 * Steve (2026-11-06): "Make sure all our intelligence systems are coherent
 * and in one spot. These aren't separate systems but building one villager
 * brain..." docs/VILLAGER-BRAIN.md is the contract. Since 2026-11-14 this
 * module is the decision core itself: product-of-curves utility, a
 * commitment bonus on the standing pursuit, a deterministic top-3 draw.
 *
 * Phase 1 closes seams 1, 2, and 10 for the dawn:
 *   - objPick early returns and the lottery both log through here;
 *   - win-plan stage intents and EXPEDITION enter as candidates;
 *   - agencyTick stops chance-rolling / re-deciding when this module loads.
 * OVE-38 demotes seam 9's mid-day idle/done re-pick: refresh only when the
 * commitment day/part is stale or vbrainMarkPerception fired.
 *
 * Load after villager-goals.js (goals already bias the candidate list) and
 * win-plan.js (optional feeder). Self-attaching.
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;

  var LOG_CAP = 400;

  function villageOf(self) {
    try { return self.state && self.state.village; } catch (e) { return null; }
  }
  function dayOf(self) {
    try { return (self.state.scholar || {}).day || 0; } catch (e) { return 0; }
  }
  function partOf(self) {
    try { return self.dayPart | 0; } catch (e) { return 0; }
  }
  function ensure(self) {
    var v = villageOf(self);
    if (!v) return null;
    if (!v.vbrain) {
      v.vbrain = { commit: {}, perception: {}, logs: [], stats: { picks: 0, gates: 0, expeditions: 0, winPlan: 0 } };
    }
    if (!v.vbrain.commit) v.vbrain.commit = {};
    if (!v.vbrain.perception) v.vbrain.perception = {};
    if (!v.vbrain.logs) v.vbrain.logs = [];
    keepLatest(v.vbrain.logs);
    if (!v.vbrain.stats) v.vbrain.stats = { picks: 0, gates: 0, expeditions: 0, winPlan: 0 };
    return v.vbrain;
  }
  // The pick log is read back for one thing, a person's own latest entry
  // (vbrainLastLog). The rest is for sims and probes, which read it live. So it
  // is whole while the game is open, and a save takes each person's latest only
  // (it was about 165,000 characters of a late save).
  function keepLatest(logs) {
    if (logs.toJSON) return;
    Object.defineProperty(logs, 'toJSON', { enumerable: false, configurable: true, value: function () {
      var last = new Map();
      for (var i = 0; i < this.length; i++) { var e = this[i]; if (e) { last.delete(e.vid); last.set(e.vid, e); } }
      return Array.from(last.values());
    } });
  }
  function clearPerception(br, vid) {
    if (!br || !br.perception) return;
    try { delete br.perception[vid]; } catch (e) { br.perception[vid] = null; }
  }
  // Seam 9 residual: a same-day commitment is stale only when day/part
  // metadata is missing or the recorded day no longer matches. Advancing
  // day-part alone does NOT stale the lead — that was the mid-day rewrite bug.
  function commitDayPartStale(self, commit) {
    if (!commit) return true;
    if (commit.day == null || commit.part == null) return true;
    return commit.day !== dayOf(self);
  }
  function pushLog(self, entry) {
    var br = ensure(self);
    if (!br) return entry;
    // The per-candidate scoring detail is ~90% of an entry (400 entries
    // reached ~3 MB of a ~4 MB state by day 60, against a ~5 MB browser
    // save quota). Nothing in the game reads it: keep it on the live entry
    // for in-run readers, but non-enumerable, so saves and state hashes
    // skip it. A reloaded log keeps every field the game acts on.
    if (entry && entry.candidates !== undefined) {
      var cands = entry.candidates;
      delete entry.candidates;
      Object.defineProperty(entry, 'candidates', { value: cands, enumerable: false, writable: true, configurable: true });
    }
    br.logs.push(entry);
    if (br.logs.length > LOG_CAP) br.logs.splice(0, br.logs.length - LOG_CAP);
    return entry;
  }
  function gearRead(self, vid) {
    var person = null;
    try { person = self.getPerson ? self.getPerson(vid) : (self.vpOf ? self.vpOf(vid) : null); } catch (e) {}
    if (!person) return { armed: false, armored: false };
    var S = (_g.Scattering) || {};
    var eq = S.equipment || null;
    var items = self.data ? self.data.items : [];
    var armorP = 0, weaponB = 0, carriesWeapon = false;
    try { armorP = (eq && eq.armorOf) ? (eq.armorOf(person, items) || 0) : 0; } catch (e) {}
    try { weaponB = (eq && eq.weaponBonusOf) ? (eq.weaponBonusOf(person, items) || 0) : 0; } catch (e) {}
    try {
      for (var i = 0; i < ((person.items || []).length); i++) {
        var iid = person.items[i] && (person.items[i].itemId || person.items[i].id || person.items[i]);
        var def = null;
        for (var j = 0; j < items.length; j++) if (items[j] && items[j].id === iid) { def = items[j]; break; }
        if (def && def.weapon) { carriesWeapon = true; break; }
      }
    } catch (e) {}
    return { armed: !!(weaponB > 0 || carriesWeapon), armored: armorP > 0 };
  }
  // DEPARTFIT AMMO READ (sim-departfit-b, 2026-11-27): the ammo need
  // of a person's volley weapon, and the ammo they carry for it.
  // departFitAmmoNeed: the ammo item id of the equipped volley weapon
  // (equipment.volleyWeaponOf — the def must carry weapon.ammo; a
  // spear in the ranged slot needs no ammo and returns null), with a
  // slot-def fallback when the equipment helper is absent. Pure read.
  // departFitCountAmmo: units of that ammo in the person's own items
  // (entryId or material match, one count per entry — the launchfit
  // countAmmo convention). Carried ammo only: stashed/pantry ammo
  // cannot fire a volley.
  function departFitAmmoNeed(self, person) {
    try {
      var S = (_g.Scattering) || {};
      var eq = S.equipment || null;
      var items = self.data ? self.data.items : [];
      var w = null;
      if (eq && eq.volleyWeaponOf) w = eq.volleyWeaponOf(person, items);
      if (!w) {
        var r = (person.equipped || {}).ranged || null;
        if (r) {
          var rid = r.itemId || r.id;
          for (var j = 0; j < items.length; j++) {
            if (items[j] && items[j].id === rid) {
              if (items[j].weapon && items[j].weapon.ammo) w = r;
              break;
            }
          }
        }
      }
      if (!w) return null;
      var wid = w.itemId || w.id;
      for (var k = 0; k < items.length; k++) {
        if (items[k] && items[k].id === wid) {
          var dd = items[k];
          return (dd.weapon && dd.weapon.ammo) || null;
        }
      }
    } catch (e) {}
    return null;
  }
  function departFitCountAmmo(self, person, ammoId) {
    var n = 0;
    try {
      var items = person.items || [];
      for (var i = 0; i < items.length; i++) {
        var e = items[i];
        if (!e) continue;
        if (typeof e === 'string') { if (e === ammoId) n += 1; continue; }
        var id = e.itemId || e.id || null;
        if (id === ammoId) n += (e.units || 1);
        else if (e.material === ammoId) n += (e.units || 1);
      }
    } catch (e2) {}
    return n;
  }
  // (companion finding and veteran reads live in win-plan.js, with the plan.)
  // That includes main's companion-pool levers: PROFILEGATE4 and HOLDERLAUNCH
  // (sim-holderlaunch-b) gate win-plan.js findCompanion, and VETSEEK's trio
  // pick rides winPlanFeedCands.

  // Deterministic [0,1) roll from villager+day — no shared Math.random, so
  // the core objective lottery's RNG stream stays byte-identical.
  function dawnHashRoll(self, vid, salt) {
    var day = dayOf(self);
    var s = String(vid || '') + ':' + day + ':' + (salt || 'exped');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    // xorshift mix
    h ^= h >>> 13; h = Math.imul(h, 1274126177); h ^= h >>> 16;
    return ((h >>> 0) % 10000) / 10000;
  }
  // Win-plan intents as candidates. win-plan.js owns the reading of what
  // the village lacks for the seat and turns each open bar into candidates
  // (winPlanFeedCands: gear up for real, party for the lacking kill, the
  // ladder lean); the brain only scores them. win-plan.js absent: no win
  // candidates, everything else runs.
  function winPlanCands(self, vid, cands, hx, hy) {
    try {
      if (typeof self.winPlanFeedCands === 'function') return self.winPlanFeedCands(vid, cands, hx, hy) || [];
    } catch (e) { brainWarn('winPlanCands', e); }
    return [];

  }
  // Agency's old explorer/wanderer chance roll, expressed as a dawn candidate
  // so departure is one pick — not a second brain negotiating by exclusion.
  // Weights stay soft vs urgent forage/water so the errand mix panel holds.
  function expeditionCand(self, vid, hx, hy) {
    try {
      var prof = null;
      try { prof = self.npcRangeProfile ? self.npcRangeProfile(vid) : null; } catch (e) {}
      if (prof !== 'wanderer' && prof !== 'explorer') return null;
      var night = false;
      try { night = !!self.isNight(); } catch (e) {}
      if (night) return null;
      try {
        if (self.npcTrigger && self.npcTrigger(vid, 'expedition_launch')) return null;
      } catch (e) {}
      var maxD = 0;
      try { maxD = self.npcMaxDist ? self.npcMaxDist(vid) : 0; } catch (e) {}
      if (maxD < 1) return null;
      try { if ((self.state.village.sick || {})[vid]) return null; } catch (e) {}
      var potential = false;
      try {
        var a = self.agencyState ? self.agencyState() : null;
        potential = !!(a && a.potential && a.potential[vid]);
      } catch (e) {}
      // RANGING ON THE ERRAND SCALE (C47, 2026-12-28; Steve: villagers
      // "willing to explore far and really become someone in the world", on
      // "multi-day expeditions with real distance"). The old chance roll
      // (0.09 / 0.045 per daytime tick, about 25% / 13% a day) became a soft
      // override on 2026-11-08 (w/2 when the day's pick kept them home). On
      // 2026-11-14 the top-3 scorer put it on the errands' scale at 0.55 /
      // 0.28, under NEAR_BAND of any errand, and nobody ranged alone. It now
      // weighs what villager-objectives gives the same people for EXPLORE
      // (explorer 2, wanderer 1.2), and it scores as far ranging (candClass).
      // A short Haven still comes first: food work there weighs 4 and more
      // (villager-objectives FORAGE, foodWorkPick), with the need curve on top,
      // so this falls out of the near-tie pool.
      var w = (prof === 'explorer' ? 2 : 1.2);
      if (potential) w *= 1.6;
      return {
        kind: 'EXPEDITION', w: Math.round(w * 1000) / 1000,
        vbrainSrc: 'agency_range',
        considerations: [
          { id: 'range_profile', raw: 1, note: prof },
          { id: 'potential', raw: potential ? 1 : 0, note: potential ? 'rising star' : 'ordinary' },
        ],
      };
    } catch (e) { return null; }
  }
  // Phase 6 — duty ads from believed village needs (VILLAGER-BRAIN seam 7).
  // Feeder only: does not call assignTask / checkObedience. Standing player
  // or conversation assignments stay binding — assigned villagers get no
  // competing duty ads. Thresholds mirror objPick FORAGE/WATER + food_security
  // pantryDays < 3; additive weights only (no IAUS product-of-curves).
  function dutyBelievedNeeds(self, vid) {
    var out = {
      unknown: true, pantryLow: false, pantryVeryLow: false, waterLow: false,
      pantryKcal: null, pantryDays: null, waterDays: null, fromLive: false,
    };
    // Probe seam: strip the belief hook so ads stop even when pantry is low.
    try { if (self.vbrainDutyIgnoreBelief) return out; } catch (e) {}
    var bel = null;
    try { bel = self.objResourceBelief ? self.objResourceBelief(vid) : null; } catch (e) { bel = null; }
    if (!bel || bel.unknown) return out;
    out.unknown = false;
    out.fromLive = !!bel.fromLive;
    if (typeof bel.pantryKcal === 'number' && isFinite(bel.pantryKcal)) out.pantryKcal = bel.pantryKcal;
    if (typeof bel.pantryDays === 'number' && isFinite(bel.pantryDays)) out.pantryDays = bel.pantryDays;
    if (typeof bel.waterDays === 'number' && isFinite(bel.waterDays)) out.waterDays = bel.waterDays;
    var kcalLow = out.pantryKcal != null && out.pantryKcal < 4000;
    var kcalVery = out.pantryKcal != null && out.pantryKcal < 2000;
    var daysLow = out.pantryDays != null && out.pantryDays < 3;
    var daysVery = out.pantryDays != null && out.pantryDays < 1;
    out.pantryLow = kcalLow || daysLow;
    out.pantryVeryLow = kcalVery || daysVery;
    out.waterLow = out.waterDays != null && out.waterDays < 2;
    return out;
  }
  function dutyCompetenceOf(self, vid, task) {
    try {
      if (typeof self.villagerCompetence === 'function') {
        var c = self.villagerCompetence(vid, task);
        if (typeof c === 'number' && isFinite(c) && c > 0) return c;
      }
    } catch (e) {}
    return 1.0;
  }
  function dutyBuildCand(self, vid, task, baseW, needs, needNote) {
    var catalog = null;
    try { catalog = self.delegateTasks ? self.delegateTasks() : null; } catch (e) { catalog = null; }
    if (catalog && !catalog[task]) return null;
    var comp = dutyCompetenceOf(self, vid, task);
    // Mild competence nudge (±15%) — consideration, not a new curve family.
    var w = baseW * Math.min(1.15, Math.max(0.85, comp));
    w = Math.round(w * 1000) / 1000;
    var note = needNote || (needs && needs.pantryVeryLow ? 'pantry_very_low'
      : (needs && needs.pantryLow ? 'pantry_low'
        : (needs && needs.waterLow ? 'water_low' : 'need')));
    var considerations = [
      { id: 'believed_need', raw: 1, note: note },
      { id: 'competence', raw: Math.round(comp * 1000) / 1000, note: task },
    ];
    if (needs && needs.pantryKcal != null) {
      considerations.push({ id: 'believed_pantry_kcal', raw: Math.round(needs.pantryKcal), note: needs.fromLive ? 'live' : 'stale' });
    }
    if (needs && needs.pantryDays != null) {
      considerations.push({ id: 'believed_pantry_days', raw: Math.round(needs.pantryDays * 1000) / 1000, note: 'days' });
    }
    if (needs && needs.waterDays != null && task === 'water') {
      considerations.push({ id: 'believed_water_days', raw: Math.round(needs.waterDays * 1000) / 1000, note: 'days' });
    }
    return {
      kind: 'DUTY',
      dutyTask: task,
      w: w,
      vbrainSrc: 'duty',
      considerations: considerations,
    };
  }
  // Combat/social opportunity — heard danger, known prey, teachable knowledge.
  // Independent of pantry/cistern unknown: a hearer can patrol even with no
  // resource belief yet. Seam: vbrainDisableCombatSocialDuty.
  // PERCEPTION (the codex leak, closed): "known prey" is what THIS villager
  // can know — the hall's carcass ledger they see at Haven (village.animals),
  // or game they have seen with their own eyes on ground they walked
  // (place memory, written by vbrainNotePlace). The scholar's Codex is the
  // scholar's; a villager does not read it. (OVE-78 added a state.codex
  // read to break a chicken-and-egg; own sightings break it honestly.)
  function dutyKnownPrey(self, vid) {
    try {
      var animals = (((self.state || {}).village || {}).animals) || {};
      for (var aid in animals) {
        if (!Object.prototype.hasOwnProperty.call(animals, aid)) continue;
        var row = animals[aid];
        if (row && (row.level || 0) >= 1) return true;
      }
    } catch (e) { brainWarn('knownPrey ledger', e); }
    if (!vid) return false;
    try {
      var places = placesOf(self, vid);
      for (var k in places) {
        if (!Object.prototype.hasOwnProperty.call(places, k)) continue;
        if (places[k] && places[k].game && places[k].src === 'seen') return true;
      }
    } catch (e2) { brainWarn('knownPrey places', e2); }
    return false;
  }
  // PERCEPTION (the roster-scan leak, closed): a teacher cannot see inside
  // other people's heads. What they can know is who is standing here with
  // them, and what they themselves have already taught that person (the
  // lesson log's `from` rows are the teacher's own memory). Someone present
  // whom they have not yet taught everything they know is someone to
  // teach; whether the lesson is new to the learner is found out by
  // giving it.
  function dutyTeachOpportunity(self, vid) {
    var known = [];
    try { known = self.plantsKnownBy ? (self.plantsKnownBy(vid) || []) : []; } catch (e) { known = []; }
    var vp = null;
    try { vp = self.vpOf ? self.vpOf(vid) : null; } catch (e) { vp = null; }
    var trapN = (vp && vp.knowsSnare ? 1 : 0) + (vp && vp.knowsPit ? 1 : 0);
    var knowN = ((known && known.length) || 0) + trapN;
    if (!knowN) return false;
    var here = [];
    try {
      var node = self.npcNode ? self.npcNode(vid) : null;
      here = (node && self.npcsOnNode) ? (self.npcsOnNode(node.nx, node.ny) || []) : [];
    } catch (e) { brainWarn('teach present', e); here = []; }
    var lessons = {};
    try { lessons = ((self.agencyState ? self.agencyState() : null) || {}).lessons || {}; }
    catch (e) { brainWarn('teach lessons', e); lessons = {}; }
    for (var i = 0; i < here.length; i++) {
      var rid = here[i];
      if (!rid || rid === vid) continue;
      try { if (rid === self.villagerId) continue; } catch (e) { continue; }
      try { var op = self.vpOf ? self.vpOf(rid) : null; if (op && op.dead) continue; } catch (e) { continue; }
      var mine = 0, rows = lessons[rid] || [];
      for (var j = 0; j < rows.length; j++) if (rows[j] && rows[j].from === vid) mine++;
      if (mine < knowN) return true;
    }
    return false;
  }
  // OVE-81 scout opportunity (separate from hunt/dutyKnownPrey — OVE-78 owns
  // that surface). Unmapped tiles in the same ±2 Chebyshev ring
  // resolveOneAssignment uses for task=scout. Map fog is live Haven-visible
  // world state, not a Muse number. Ring corners stay fog after Manhattan≤2
  // start reveal.
  function dutyScoutOpportunity(self) {
    try {
      var v = (self.state || {}).village || {};
      var hx = (v.px != null) ? v.px : 4;
      var hy = (v.py != null) ? v.py : 4;
      var unmapped = 0;
      for (var dy = -2; dy <= 2; dy++) {
        for (var dx = -2; dx <= 2; dx++) {
          var nx = hx + dx, ny = hy + dy;
          if (nx < 0 || nx > 8 || ny < 0 || ny > 8) continue;
          var t = null;
          try { t = self.tileAt ? self.tileAt(nx, ny) : null; } catch (e) { t = null; }
          if (t && !t.revealed) unmapped++;
        }
      }
      return unmapped > 0 ? { ok: true, unmapped: unmapped } : { ok: false, unmapped: 0 };
    } catch (e) {
      return { ok: false, unmapped: 0 };
    }
  }
  function dutyFeedCandsFor(self, vid) {
    var out = [];
    if (!vid) return out;
    try { if (self.vbrainDisableDutyCands) return out; } catch (e) {}
    try { if (vid === self.villagerId) return out; } catch (e) {}
    // Standing assignTask / conversation order — scorer honors it: no ads.
    try {
      var asg = null;
      if (typeof self.assignmentFor === 'function') asg = self.assignmentFor(vid);
      else asg = ((self.state || {}).village || {}).assignments
        ? ((self.state.village.assignments || {})[vid] || null) : null;
      if (asg && asg.task && asg.task !== 'rest') return out;
    } catch (e) {}
    // Standing garden caretaker — keep them at Haven on a day the beds have
    // work; DUTY must not pull them then (keeperHeld).
    try {
      if (keeperHeld(self, vid)) return out;
    } catch (e) { brainWarn('duty keeper', e); }
    try {
      var vpDead = self.vpOf ? self.vpOf(vid) : null;
      if (vpDead && vpDead.dead) return out;
    } catch (e) {}
    var needs = dutyBelievedNeeds(self, vid);
    // Survival DUTY ads still need a non-unknown resource belief.
    if (!needs.unknown) {
      if (needs.pantryLow) {
        var forageW = needs.pantryVeryLow ? 3.2 : 2.2;
        var cookW = needs.pantryVeryLow ? 2.4 : 1.6;
        var fc = dutyBuildCand(self, vid, 'forage', forageW, needs);
        var cc = dutyBuildCand(self, vid, 'cook', cookW, needs);
        if (fc) out.push(fc);
        if (cc) out.push(cc);
      }
      if (needs.waterLow) {
        var ww = 3.0 + (2 - (needs.waterDays == null ? 2 : needs.waterDays)) * 1.5;
        if (needs.waterDays != null && needs.waterDays < 1) ww = Math.max(ww, 5.5);
        var wc = dutyBuildCand(self, vid, 'water', ww, needs);
        if (wc) out.push(wc);
      }
    }
    // Combat + social DUTY ads (OVE-71): same DUTY shape / duty_top_score path.
    // Do not require pantry belief — heard danger and teachable knowledge stand alone.
    var roleDutyOff = false;
    try { roleDutyOff = !!self.vbrainDisableCombatSocialDuty; } catch (e) { roleDutyOff = false; }
    if (!roleDutyOff) {
      var danger = null;
      try { danger = self.objDangerBelief ? self.objDangerBelief(vid) : null; } catch (e) { danger = null; }
      var heardThreat = !!(danger && (danger.threat || danger.freshRaid));
      if (heardThreat) {
        var patrolW = danger.freshRaid ? 3.0 : 2.5;
        var pc = dutyBuildCand(self, vid, 'patrol', patrolW, needs, danger.freshRaid ? 'fresh_raid' : 'heard_danger');
        if (pc) out.push(pc);
      }
      var preyKnown = dutyKnownPrey(self, vid);
      var huntFromNeed = !needs.unknown && needs.pantryLow;
      if (preyKnown || huntFromNeed) {
        // OVE-76: warranted known-prey hunt must be able to win duty_top_score.
        // Prior 1.8–2.0 lost to forage (2.2–3.2) whenever pantryLow co-fired, and
        // known-prey-only (2.0) lost to teach (2.4). Protein path with known prey
        // beats forage; soft pantry_protein without prey stays under forage.
        var huntW;
        var huntNote;
        if (preyKnown) {
          huntNote = 'known_prey';
          if (!needs.unknown && needs.pantryVeryLow) huntW = 3.4; // > forage 3.2
          else if (!needs.unknown && needs.pantryLow) huntW = 2.5; // > forage 2.2, > teach 2.4
          else huntW = 2.55; // > teach 2.4; soft vs fresh-raid patrol 3.0
        } else {
          huntNote = 'pantry_protein';
          huntW = needs.pantryVeryLow ? 2.0 : 1.8;
        }
        var hc = dutyBuildCand(self, vid, 'hunt', huntW, needs, huntNote);
        if (hc) out.push(hc);
      }
      if (dutyTeachOpportunity(self, vid)) {
        var tc = dutyBuildCand(self, vid, 'teach', 2.4, needs, 'teachable_knowledge');
        if (tc) out.push(tc);
      }
      // OVE-81: scout offer branch (OVE-71 left it out). Unmapped haven-ring
      // fog → DUTY scout. Soft vs teach 2.4 / known-prey hunt 2.55; do not
      // retune hunt known-prey weights here (OVE-76/78).
      var scoutOpp = dutyScoutOpportunity(self);
      if (scoutOpp && scoutOpp.ok) {
        var sc = dutyBuildCand(self, vid, 'scout', 2.3, needs, 'unmapped_land');
        if (sc) out.push(sc);
      }
    }
    return out;
  }
  function standingAssignmentOf(self, vid) {
    var asg = null;
    try {
      if (typeof self.assignmentFor === 'function') asg = self.assignmentFor(vid);
      else asg = ((self.state || {}).village || {}).assignments
        ? ((self.state.village.assignments || {})[vid] || null) : null;
    } catch (e) { asg = null; }
    if (!asg || !asg.task) {
      // Whoever runs a kind of work has it as their day, as if asked
      // (game.js resolveAssignments; w5 2026-12-24).
      var leads = ((self.state || {}).village || {}).taskLeads || {};
      for (var t in leads) if (leads[t] === vid) return { task: t, via: 'runs it' };
      return null;
    }
    if (asg.task === 'rest') return null;
    return asg;
  }
  // Player/conversation assignTask as a dawn feeder — binding commitment the
  // scorer honors (Phase 6). Does not rewrite assignments or re-check obedience;
  // the order already cleared the gate when written.
  function assignFeedCandFor(self, vid) {
    if (!vid) return null;
    try { if (self.vbrainDisableAssignCands) return null; } catch (e) {}
    try { if (vid === self.villagerId) return null; } catch (e) {}
    try {
      var vp = self.vpOf ? self.vpOf(vid) : null;
      if (vp && vp.dead) return null;
    } catch (e) {}
    var asg = standingAssignmentOf(self, vid);
    if (!asg) return null;
    var task = asg.task;
    var catalog = null;
    try { catalog = self.delegateTasks ? self.delegateTasks() : null; } catch (e) { catalog = null; }
    if (catalog && !catalog[task]) return null;
    var chore = null;
    if (task === 'cook' || task === 'tend' || task === 'teach' || task === 'mend' || task === 'garden') {
      chore = task === 'tend' ? 'fire' : task;
    }
    return {
      kind: 'ASSIGN',
      assignTask: task,
      dutyTask: task,
      chore: chore,
      w: 99,
      vbrainSrc: 'assign',
      considerations: [
        { id: 'standing_order', raw: 1, note: asg.via || 'assignTask' },
        { id: 'obedience', raw: 1, note: 'already_obeyed' },
      ],
    };
  }
  // ================= THE DECISION CORE (VILLAGER-BRAIN §4–5) =================
  // score(candidate) = baseWeight × Π curve_i(raw_i(belief)), compensated so
  // adding a consideration does not silently shrink every score; ×1.15 while
  // the candidate is the villager's standing pursuit; weighted pick among the
  // top 3. Feeders (objectives, goals, win-plan, agency range, duty, assign,
  // bonds) only ADVERTISE: they put a candidate on the list with a base
  // weight. Every candidate then reads the same four shared inputs from this
  // villager's own belief state — personality, person trust, heard danger,
  // believed village need — plus body and kit. No Math.random anywhere here.
  var COMMIT_MULT = 1.15;
  // growth consideration: the curve for work that earns no deed (work one
  // step from a level reads 1).
  var GROWTH_FLOOR = 0.8;
  var TOP_N = 3;
  // Picked ground grows back a stock every two days, three at most (game.js
  // regrowTiles): a forager trusts what they found there less each day.
  var MEM_REGROW_DAYS = 6;
  // A candidate scoring under this share of the best is not a near-tie and
  // never joins the pool: a standing order (base 99) stays binding, and a
  // villager never "weighted-picks" something three times worse.
  var NEAR_BAND = 0.34;
  var PURSUIT_STALE_DAYS = 3;
  var MANDATORY_INPUTS = ['personality', 'trust', 'danger_belief', 'village_need'];
  // The single personality read, as curve parameters: [boldness, sociability].
  var TEMPER_TRAITS = {
    bold: [0.95, 0.6], restless: [0.85, 0.6], intense: [0.8, 0.45],
    steady: [0.55, 0.55], stoic: [0.5, 0.4], warm: [0.5, 0.95],
    gentle: [0.35, 0.85], prickly: [0.6, 0.25], withdrawn: [0.3, 0.2],
    cautious: [0.2, 0.5], anxious: [0.15, 0.45], guarded: [0.3, 0.3],
    suspicious: [0.4, 0.3], cynical: [0.45, 0.35],
  };
  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function ramp(x, lo, hi) { return clamp01((x - lo) / (hi - lo)); }
  // visitWalksOut(self, c): this VISIT leaves Haven, by the objective's own
  // reading (villager-objectives.js objPick VISIT: the target's node, npcNode,
  // away from Haven's square means they go out to find them).
  function visitWalksOut(self, c) {
    if (!c || c.kind !== 'VISIT' || !c.targetVid || typeof self.npcNode !== 'function') return false;
    try {
      var v = villageOf(self) || {};
      var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      var tn = self.npcNode(c.targetVid);
      return !!(tn && (tn.nx !== hx || tn.ny !== hy));
    } catch (e) { brainWarn('visitWalksOut', e); return false; }
  }
  function brainWarn(where, e) {
    try {
      var GP = _g.Scattering && _g.Scattering.GP;
      if (GP && typeof GP.warn === 'function') { GP.warn('vbrain:' + where, e); return; }
    } catch (e2) { /* fall through to console */ }
    try { console.warn('[vbrain] ' + where, e); } catch (e3) { /* no console in this host */ }
  }
  // Deterministic [0,1) roll: villager + day + per-villager pick sequence.
  function seqHashRoll(self, vid, salt) {
    var br = ensure(self);
    var n = 0;
    if (br) {
      if (!br.seq) br.seq = {};
      n = br.seq[vid] = ((br.seq[vid] || 0) + 1) % 1000000;
    }
    return dawnHashRoll(self, vid, (salt || 'pick') + ':' + n);
  }
  // One belief read per pick. Everything here is the villager's own: their
  // temperament, their body, the gossip THEY heard, the pantry as THEY last
  // saw it, what THEY carry. Nothing village-global is copied in.
  function beliefOf(self, vid) {
    var b = {
      temper: 'steady', goal: null, bold: 0.55, social: 0.55,
      energy: 0.7, hunger: 0.2, hp: 1, danger: 0, threat: false, freshRaid: false,
      foodNeed: 0, waterNeed: 0, needKnown: false, armed: false, armored: false,
      gardenKeeper: false,
    };
    try { b.temper = self.npcTemper(vid) || 'steady'; } catch (e) { b.temper = 'steady'; }
    try { b.goal = self.npcGoal ? self.npcGoal(vid) : null; } catch (e) { b.goal = null; }
    var tr = TEMPER_TRAITS[b.temper] || TEMPER_TRAITS.steady;
    b.bold = tr[0]; b.social = tr[1];
    b.selfish = 0.25;
    try { if (typeof self.selfishness === 'function') b.selfish = self.selfishness(vid); } catch (e) { brainWarn('belief selfishness', e); }
    if (b.goal === 'prove' || b.goal === 'protect' || b.goal === 'lead') b.bold = Math.min(1, b.bold + 0.1);
    if (b.goal === 'survive' || b.goal === 'peace') b.bold = Math.max(0, b.bold - 0.15);
    if (b.goal === 'alone') b.social = Math.max(0, b.social - 0.25);
    if (b.goal === 'belong' || b.goal === 'family' || b.goal === 'joy') b.social = Math.min(1, b.social + 0.1);
    try {
      var n = self.npcNeeds ? (self.npcNeeds(vid) || {}) : {};
      b.energy = clamp01((n.energy == null ? 70 : n.energy) / 100);
      b.hunger = clamp01((n.hunger || 0) / 100);
    } catch (e) { brainWarn('belief needs', e); }
    try {
      var hp = (((self.state || {}).village || {}).health || {})[vid];
      if (hp != null && isFinite(hp)) b.hp = clamp01(hp / 100);
    } catch (e) { brainWarn('belief hp', e); }
    try {
      var d = self.objDangerBelief ? self.objDangerBelief(vid) : null;
      if (d) { b.danger = clamp01((d.score || 0) / 4); b.threat = !!d.threat; b.freshRaid = !!d.freshRaid; }
    } catch (e) { brainWarn('belief danger', e); }
    var needs = dutyBelievedNeeds(self, vid);
    if (!needs.unknown) {
      b.needKnown = true;
      if (needs.pantryDays != null) b.foodNeed = 1 - ramp(needs.pantryDays, 1, 5);
      else if (needs.pantryKcal != null) b.foodNeed = 1 - ramp(needs.pantryKcal, 1500, 6000);
      if (needs.waterDays != null) b.waterNeed = 1 - ramp(needs.waterDays, 0.5, 3);
    }
    var gear = gearRead(self, vid);
    b.armed = gear.armed; b.armored = gear.armored;
    b.origin = originTierOf(self, vid);
    b.grow = growthBelief(self, vid);
    try {
      b.gardenKeeper = keeperHeld(self, vid);
    } catch (e) { b.gardenKeeper = false; }
    return b;
  }
  // The standing garden keeper is held at Haven only on a day the beds have
  // work in them (gardenWorkDue; w9 2026-12-18 gardens from real rates).
  function keeperHeld(self, vid) {
    var gk = ((self.state || {}).village || {}).gardenKeeper;
    if (!(gk && gk === vid)) return false;
    return typeof self.gardenWorkDue !== 'function' || !!self.gardenWorkDue(vid);
  }
  // GROWTH (2026-11-14, the named-class regression): a villager knows their
  // own track XP — the System shows everyone their sheet — and wants the
  // next level. growthBelief reads how close each track is to its next
  // threshold (0..1 of the way there) and which track their build needs.
  // deedTrackOf names the track a candidate's work actually credits a deed
  // on (null when the work earns none: hauling water, resting, eating).
  function growthBelief(self, vid) {
    var g = { on: false, need: null, near: {} };
    try {
      if (self.vbrainDisableGrowth || !(self.state || {}).systemArrived) return g;
      if (typeof self.npcXp !== 'function' || typeof self.trackData !== 'function') return g;
      var T = self.trackData() || {}, th = T.thresholds || [], x = self.npcXp(vid) || {};
      var tracks = T.tracks || [];
      for (var i = 0; i < tracks.length; i++) {
        var xp = +x[tracks[i]] || 0, prev = 0, next = null;
        for (var j = 0; j < th.length; j++) { if (xp < th[j]) { next = th[j]; break; } prev = th[j]; }
        g.near[tracks[i]] = next == null ? 0 : clamp01((xp - prev) / Math.max(1, next - prev));
      }
      g.need = self.villagerNeedTrack ? (self.villagerNeedTrack(vid) || null) : null;
      g.on = true;
    } catch (e) { brainWarn('growth belief', e); }
    return g;
  }
  var DUTY_DEED_TRACK = {
    hunt: 'field', forage: 'field', fish: 'field', deadfall: 'field', garden: 'field', scout: 'field',
    patrol: 'combat', cook: 'craft', mend: 'craft', teach: 'social',
  };
  function deedTrackOf(c) {
    var k = c.kind, t = c.dutyTask || c.assignTask || null;
    if (k === 'DUTY' || k === 'ASSIGN') return DUTY_DEED_TRACK[t] || null;
    if (k === 'FORAGE') return 'field';
    if (k === 'HUNT' || k === 'EXPEDITION') return 'combat';
    if (k === 'VISIT' || k === 'PROPOSE_BOND') return 'social';
    if (k === 'HAVEN_CHORE' && c.chore === 'teach') return 'social';
    return null;
  }
  // Whom does this act serve? Haven's believed needs (a duty ad, a chore at
  // home, water for the cistern) or their own pursuit (exploring, a monster
  // hunt, an expedition, seeking someone out). Orders and the rest: neither.
  function havenOrOwn(c) {
    var k = c.kind;
    if (k === 'DUTY' || k === 'HAVEN_CHORE' || k === 'WATER') return 'haven';
    if (k === 'EXPLORE' || k === 'EXPEDITION' || k === 'HUNT' || k === 'SEEK') return 'own';
    return null;
  }
  // What sort of act is this candidate? Decides which curve family reads it.
  //   cls: fight | far | near | social | home     purpose: food | water | guard | win | null
  function candClass(c) {
    var k = c.kind, t = c.dutyTask || c.assignTask || null;
    if (k === 'DUTY' || k === 'ASSIGN') {
      // Hunting game for the pot is ranging work with a weapon in hand —
      // not the monster fight the HUNT errand is.
      if (t === 'hunt') return { cls: 'far', purpose: 'food', kit: 'light' };
      if (t === 'patrol') return { cls: 'fight', purpose: 'guard' };
      if (t === 'scout') return { cls: 'far', purpose: null };
      if (t === 'forage' || t === 'fish' || t === 'deadfall') return { cls: 'near', purpose: 'food' };
      if (t === 'water') return { cls: 'near', purpose: 'water' };
      if (t === 'wood' || t === 'stone') return { cls: 'near', purpose: null };
      if (t === 'cook' || t === 'garden') return { cls: 'home', purpose: 'food' };
      if (t === 'teach') return { cls: 'social', purpose: null };
      return { cls: 'home', purpose: null };
    }
    if (k === 'HUNT') return { cls: 'fight', purpose: 'food' };
    // A solo ranging trip (agency_range) is far travel, as EXPLORE is. A win
    // plan's party for a lacked kill (win-plan.js) goes out to fight.
    if (k === 'EXPEDITION') return c.vbrainSrc === 'agency_range' ? { cls: 'far', purpose: null } : { cls: 'fight', purpose: c.winNeed ? 'win' : null };
    if (k === 'GUARD') return { cls: 'fight', purpose: 'guard' };
    if (k === 'EXPLORE' || k === 'LEAVE') return { cls: 'far', purpose: null };
    if (k === 'FORAGE' || k === 'TRAPS' || k === 'HAUL') return { cls: 'near', purpose: 'food' };
    if (k === 'WATER') return { cls: 'near', purpose: 'water' };
    if (k === 'VISIT' || k === 'SEEK' || k === 'PROPOSE_BOND' || k === 'RAISE_LINK') return { cls: 'social', purpose: null };
    if (k === 'HAVEN_CHORE' && c.chore === 'teach') return { cls: 'social', purpose: null };
    if (k === 'HAVEN_CHORE' && c.chore === 'cook') return { cls: 'home', purpose: 'food' };
    if (k === 'GEAR_UP') return { cls: 'home', purpose: 'win' };
    return { cls: 'home', purpose: c.winNeed ? 'win' : null };
  }
  // top3Draw(ranked, scoreOf, actOf, rollFn) -> {winner, pool}: the top 3
  // pick. ranked is best-first (score > 0). The top 3 are three different
  // THINGS TO DO: a duty ad and the plain errand for the same work (DUTY
  // water / WATER) are one activity, and only the better-scored of the two
  // takes a place; nothing under NEAR_BAND of the best is in the running.
  // One of the pool by its score, the roll in [0,1) from rollFn (asked only
  // when there is a choice). vbrainScorePick and a foreign fire's day
  // (game.js simVillageDay, on its own seeded stream) draw by it.
  function top3Draw(ranked, scoreOf, actOf, rollFn) {
    var pool = [], poolActs = {}, i;
    if (ranked.length) {
      var best = scoreOf(ranked[0]);
      for (i = 0; i < ranked.length && pool.length < TOP_N; i++) {
        if (scoreOf(ranked[i]) < best * NEAR_BAND) break;
        var act = actOf(ranked[i]);
        if (poolActs[act]) continue;
        poolActs[act] = true;
        pool.push(ranked[i]);
      }
    }
    var winner = null;
    if (pool.length === 1) winner = pool[0];
    else if (pool.length > 1) {
      var tot = 0;
      for (i = 0; i < pool.length; i++) tot += scoreOf(pool[i]);
      var roll = rollFn();
      if (roll >= 1) roll = 0.999999;
      var r = roll * tot;
      winner = pool[pool.length - 1];
      for (i = 0; i < pool.length; i++) { r -= scoreOf(pool[i]); if (r < 0) { winner = pool[i]; break; } }
    }
    return { winner: winner, pool: pool };
  }
  // Two candidates are the same activity when acting on either looks the
  // same from the outside (a duty ad vs the plain errand for that work).
  function activityKey(c) {
    var t = c.dutyTask || c.assignTask || null;
    if (c.kind === 'DUTY' || c.kind === 'ASSIGN') {
      if (t === 'forage') return 'FORAGE';
      if (t === 'water') return 'WATER';
      if (t === 'hunt') return 'HUNT';
      if (t === 'scout') return 'EXPLORE';
      return 'TASK:' + t;
    }
    if (c.kind === 'VISIT' || c.kind === 'PROPOSE_BOND') return 'VISIT:' + (c.targetVid || '');
    if (c.kind === 'HAVEN_CHORE') return 'HAVEN_CHORE:' + (c.winPlanAction || c.chore || '');
    return c.kind;
  }
  // The standing pursuit: the last non-emergency thing this villager chose.
  // It persists across days (a REST or EAT gate does not erase it) while the
  // reason holds — the reason holding IS the candidate still being on the
  // list, because a candidate that cannot name its target does not exist.
  function pursuitKey(c) {
    return [c.kind || '', c.dutyTask || c.assignTask || '', c.winPlanAction || '',
      c.targetVid || ''].join('|');
  }
  function pursuitOf(self, vid) {
    var br = ensure(self);
    if (!br) return null;
    if (!br.pursuit) br.pursuit = {};
    var p = br.pursuit[vid] || null;
    if (!p) return null;
    if (dayOf(self) - (p.lastDay || 0) > PURSUIT_STALE_DAYS) return null;
    return p;
  }
  function notePursuit(self, vid, c, score) {
    var br = ensure(self);
    if (!br) return null;
    if (!br.pursuit) br.pursuit = {};
    var key = pursuitKey(c), day = dayOf(self);
    var p = br.pursuit[vid];
    if (p && p.key === key && day - (p.lastDay || 0) <= PURSUIT_STALE_DAYS) {
      p.lastDay = day; p.scoreAtChoice = score;
      if (p.countedDay !== day) { p.days = (p.days || 1) + 1; p.countedDay = day; }
    } else {
      p = br.pursuit[vid] = { key: key, kind: c.kind, target: c.targetVid || null,
        sinceDay: day, lastDay: day, countedDay: day, days: 1, scoreAtChoice: score };
    }
    return p;
  }
  // The scoring pass for ONE candidate. Returns the shaped considerations
  // (each {id, raw, curve, note}) and the utility. A curve of 0 is a gate.
  function scoreCand(self, vid, c, bel, pursuit) {
    var cc = candClass(c);
    var cons = [];
    function add(id, raw, curve, note) {
      cons.push({ id: id, raw: r3(raw), curve: r3(clamp01(curve)), note: note });
    }
    // gates first (cheap, binary)
    var gate = 1, gateNote = 'open';
    if (c.kind === 'DUTY' && bel.gardenKeeper) { gate = 0; gateNote = 'garden keeper stays at Haven'; }
    try {
      if (c.kind === 'DUTY' && self.vbrainDisableDutyPick) { gate = 0; gateNote = 'duty pick seam off'; }
      if (c.kind === 'ASSIGN' && self.vbrainDisableAssignPick) { gate = 0; gateNote = 'assign pick seam off'; }
    } catch (e) { brainWarn('gate seams', e); }
    if (c.vbrainGate === 0) { gate = 0; gateNote = c.vbrainGateNote || 'feeder gate'; }
    add('able', gate, gate, gateNote);
    // 1. the single personality source
    var p;
    if (cc.cls === 'fight') p = 0.45 + 0.55 * bel.bold;
    else if (cc.cls === 'far') p = 0.5 + 0.5 * bel.bold;
    else if (cc.cls === 'near') p = 0.8 + 0.2 * bel.bold;
    else if (cc.cls === 'social') p = 0.5 + 0.5 * bel.social;
    else p = 1 - 0.35 * bel.bold;
    if (cc.purpose === 'guard') p = Math.max(p, 0.75); // answering a threat is duty, not appetite
    // SHARING (2026-12-16; Steve 2026-12-15: "To varying degree of
    // selfishness depending on personality."): the same personality read
    // weighs work for Haven against their own pursuit by how much of
    // themself this person gives (foodStore.js selfishness: sharing style
    // and temperament data). A standing order is not weighed: it binds.
    var serves = havenOrOwn(c);
    if (serves === 'haven') p *= 1 - 0.4 * bel.selfish;
    else if (serves === 'own') p *= 1 - 0.25 * (1 - bel.selfish);
    add('personality', cc.cls === 'social' ? bel.social : bel.bold, p, bel.temper + (bel.goal ? '/' + bel.goal : '') + (serves ? '/' + serves + ' ' + r3(bel.selfish) : ''));
    // 2. the per-villager trust map: what THIS villager believes about the
    // person this choice is with or toward.
    var who = c.targetVid || c.companion || null;
    var tcurve = 1, tnote = 'no person in this choice', traw = 0;
    if (c.kind === 'ASSIGN') { tnote = 'order already obeyed'; traw = 1; }
    else if (who) {
      try { traw = clamp01((self.personTrustOf ? (self.personTrustOf(vid, who) || 0) : 0) / 100); }
      catch (e) { brainWarn('trust read', e); traw = 0; }
      tcurve = 0.7 + 0.3 * traw; tnote = 'trust in ' + who;
    } else if (cc.cls === 'social') { tcurve = 0.85; tnote = 'nobody named'; }
    add('trust', traw, tcurve, tnote);
    // 3. perception-filtered danger (only gossip this villager heard)
    var dcurve = 1;
    if (cc.purpose === 'guard') dcurve = 0.7 + 0.3 * bel.danger;
    else if (cc.cls === 'fight') dcurve = 1 - bel.danger * (0.5 + 0.4 * (1 - bel.bold));
    else if (cc.cls === 'far') dcurve = 1 - bel.danger * (0.6 + 0.35 * (1 - bel.bold));
    else if (cc.cls === 'near') dcurve = 1 - bel.danger * (0.3 + 0.3 * (1 - bel.bold));
    add('danger_belief', bel.danger, Math.max(0.05, dcurve),
      bel.freshRaid ? 'heard a raid' : (bel.threat ? 'heard of an attack' : 'quiet as far as they know'));
    // 4. perception-filtered village need (the pantry/cistern as last seen)
    var urgent = Math.max(bel.foodNeed, bel.waterNeed);
    var ncurve;
    if (cc.purpose === 'food') ncurve = 0.7 + 0.3 * bel.foodNeed;
    else if (cc.purpose === 'water') ncurve = 0.7 + 0.3 * bel.waterNeed;
    else if (cc.purpose === 'guard') ncurve = 1;
    else if (cc.cls === 'home') ncurve = 1 - 0.3 * urgent;
    else ncurve = 1 - 0.5 * urgent; // need defers leisure and ambition, never erases them
    add('village_need', urgent, ncurve, bel.needKnown ? 'as last seen' : 'never saw the stores');
    // body: wounds and tiredness bend strenuous work down, fights steeply
    if (cc.cls === 'fight') {
      add('body', bel.hp, (0.1 + 0.9 * ramp(bel.hp, 0.3, 0.8)) * (0.5 + 0.5 * ramp(bel.energy, 0.35, 0.65)), 'wounds and wear');
      add('kit', (bel.armed ? 0.6 : 0) + (bel.armored ? 0.4 : 0),
        bel.armed && bel.armored ? 1 : (bel.armed ? 0.85 : (bel.armored ? 0.6 : 0.35)),
        bel.armed ? (bel.armored ? 'armed and armored' : 'armed, no armor') : (bel.armored ? 'armor, no weapon' : 'bare hands'));
    } else if (cc.cls === 'far' || cc.cls === 'near' || (cc.cls === 'social' && visitWalksOut(self, c))) {
      // A VISIT to someone out on the land is a walk out to find them (the
      // objective goes to where they are): the body weighs it as any walk
      // out (w12 2026-12-24: a villager at 17 health went visiting and died away).
      add('body', bel.hp, (0.4 + 0.6 * ramp(bel.hp, 0.2, 0.7)) * (0.6 + 0.4 * ramp(bel.energy, 0.35, 0.65)), 'wounds and wear');
      if (cc.kit === 'light') add('kit', bel.armed ? 1 : 0, bel.armed ? 1 : 0.8, bel.armed ? 'a weapon for the hunt' : 'hunting bare-handed');
    }
    // origin: someone from this country walks out into it more readily than
    // someone the Scattering dropped here from across the world.
    if (cc.cls === 'fight' || cc.cls === 'far' || cc.cls === 'near') {
      var oraw = bel.origin === 'local' ? 1 : (bel.origin === 'visitor' ? 0.5 : 0);
      var span = cc.cls === 'near' ? 0.06 : 0.12;
      add('origin', oraw, 1 - span * (1 - oraw), bel.origin === 'local' ? 'knows this country' : (bel.origin === 'visitor' ? 'has been in country like this' : 'a stranger to this land'));
    }
    // ORIGIN SHAPES WHO THEY SEEK (2026-11-14): people from the same part of
    // the world find each other — someone the Scattering threw far from
    // home most of all. Social choices toward a person from their own home
    // region read higher; the further they are from home, the stronger.
    if (cc.cls === 'social' && who && !self.vbrainDisableOriginPull) {
      var mine = homeOf(self, vid), theirs = homeOf(self, who);
      if (mine && theirs) {
        var same = mine === theirs ? 1 : 0;
        var span2 = bel.origin === 'local' || bel.origin === 'native' ? 0.08 : (bel.origin === 'stranger' ? 0.2 : 0.12);
        add('shared_origin', same, 1 - span2 * (1 - same), same ? 'from the same part of the world' : 'from somewhere else');
      }
    }
    // growth: work that earns a deed on a track they are close to levelling
    // (or that their build needs) is worth more to them than work that earns
    // nothing. Village need flattens it: a dry cistern is not the day to
    // chase a level. (Failing-control seam: vbrainDisableGrowth.)
    if (bel.grow && bel.grow.on) {
      var gtrack = deedTrackOf(c), graw = 0, gnote = 'earns no deed';
      if (gtrack) {
        graw = Math.max(0.25, bel.grow.near[gtrack] || 0);
        if (bel.grow.need === gtrack) graw = Math.min(1, graw + 0.25);
        gnote = gtrack + ' deed' + (bel.grow.need === gtrack ? ', the track their build needs' : '');
      }
      var gcurve = GROWTH_FLOOR + (1 - GROWTH_FLOOR) * graw;
      add('growth', graw, 1 - (1 - gcurve) * (1 - urgent), gnote);
    }
    // feeder-supplied curves (already normalized to [0,1]): e.g. how much the
    // village still lacks a Table bar this candidate works toward.
    var fc = c.curves || [];
    for (var fi = 0; fi < fc.length; fi++) {
      if (!fc[fi] || typeof fc[fi].curve !== 'number') continue;
      add(fc[fi].id || 'feeder_curve', fc[fi].raw == null ? fc[fi].curve : fc[fi].raw, fc[fi].curve, fc[fi].note || '');
    }
    var prod = 1;
    for (var i = 0; i < cons.length; i++) { prod *= cons[i].curve; if (prod <= 0) { prod = 0; break; } }
    // compensation factor (IAUS): n considerations must not shrink the score
    // just by being n.
    var n = cons.length;
    var comp = prod > 0 ? prod + (1 - prod) * (1 - 1 / n) * prod : 0;
    var base = Math.max(0, c.w || 0);
    var committed = !!(pursuit && comp > 0 && pursuit.key === pursuitKey(c));
    var score = base * comp * (committed ? COMMIT_MULT : 1);
    return { cons: cons, utility: r3(comp), score: r3(score), committed: committed, cls: cc.cls };
  }
  // ================= SPATIAL SENSE (VILLAGER-BRAIN §2 "Places") =================
  // Where a villager goes is chosen from what THAT villager knows: nodes
  // they have stood on (terrain, how the foraging went, whether there was
  // water), nodes someone told them about (marked secondhand, fuzzed), and
  // their own monster sightings. A node they know nothing about is worth an
  // exploration value — a scored choice, not a dice roll.
  var PLACE_CAP = 30;
  var TERRAIN_RICH = {
    grove: 1.3, forest: 1.25, forest_floor: 1.15, meadow: 1.2, thicket: 1.1,
    wetland: 1.1, creek: 0.95, pond: 0.95, water: 0.85, trail_edge: 0.85,
    ruin: 0.65, building: 0.6, haven: 0.5,
  };
  var TERRAIN_WATER = { creek: 1, pond: 1, water: 1, river: 1, lake: 1, spring: 1, wetland: 0.6 };
  // The wild ground past the home board runs to the 12-tile wilderness ring
  // (game.js beyondTile: past it, city districts). Water they know is worth
  // walking to as far as that (a long trip, days away); a search stays within
  // a day's walk.
  var WILD_RING = 12;
  function terrainAt(self, x, y) {
    try { var t = self.tileAt ? self.tileAt(x, y) : null; return (t && t.type) || null; }
    catch (e) { brainWarn('terrainAt', e); return null; }
  }
  function placesOf(self, vid) {
    var br = ensure(self);
    if (!br) return {};
    if (!br.places) br.places = {};
    if (!br.places[vid]) {
      br.places[vid] = {};
      seedOriginPlaces(self, vid, br.places[vid]);
    }
    return br.places[vid];
  }
  // ORIGIN (item: origin seeds knowledge): someone who grew up in this
  // country knows the lie of the land around home before they ever walk
  // it — a local starts with the terrain of the nearest ring in memory;
  // a visitor knows the doorstep; a stranger from across the world knows
  // nothing they have not seen.
  function originTierOf(self, vid) {
    var br = ensure(self);
    if (br) {
      if (!br.origin) br.origin = {};
      if (br.origin[vid]) return br.origin[vid];
    }
    var tier = 'stranger';
    try {
      var p = self.getPerson ? self.getPerson(vid) : (self.vpOf ? self.vpOf(vid) : null);
      if (p && typeof self.familiarityTier === 'function') {
        tier = self.familiarityTier(p.originTags || [], null, p.homeRegion || null) || 'stranger';
      }
    } catch (e) { brainWarn('originTier', e); tier = 'stranger'; }
    if (br) br.origin[vid] = tier; // where someone is from does not change
    return tier;
  }
  // homeOf: the world region a villager comes from (their origin's region,
  // regions.json), or null when no region claims it. Does not change.
  function homeOf(self, vid) {
    var br = ensure(self);
    if (br) { if (!br.home) br.home = {}; if (br.home[vid] !== undefined) return br.home[vid]; }
    var home = null;
    try {
      var p = self.getPerson ? self.getPerson(vid) : (self.vpOf ? self.vpOf(vid) : null);
      if (p && typeof self.originRegionsForTags === 'function') home = self.originRegionsForTags(p.originTags || [])[0] || null;
      if (!home && p && p.homeRegion) home = p.homeRegion;
    } catch (e) { brainWarn('homeOf', e); home = null; }
    if (br) br.home[vid] = home;
    return home;
  }
  function seedOriginPlaces(self, vid, places) {
    var tier = originTierOf(self, vid);
    var ring = tier === 'local' ? 2 : (tier === 'visitor' ? 1 : 0);
    if (!ring) return;
    var v = villageOf(self) || {};
    var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    for (var dy = -ring; dy <= ring; dy++) for (var dx = -ring; dx <= ring; dx++) {
      if (!dx && !dy) continue;
      var x = hx + dx, y = hy + dy;
      if (x < 0 || x > 8 || y < 0 || y > 8) continue;
      var ter = terrainAt(self, x, y);
      if (!ter) continue;
      places[x + ',' + y] = { terrain: ter, visits: 0, lastDay: 0, forage: null, src: 'origin' };
    }
  }
  function boardHasWater(self, hx, hy) {
    for (var y = 0; y <= 8; y++) for (var x = 0; x <= 8; x++) {
      if (x === hx && y === hy) continue;
      var t = terrainAt(self, x, y);
      if (t && TERRAIN_WATER[t] != null) return true;
    }
    return false;
  }
  // the nearest water past the home board, ring by ring (Chebyshev from
  // Haven) out to the wild ring; ties: the surer water, then the scan order
  function nearestBeyondWater(self, hx, hy) {
    if (!self.beyondTile) return null;
    for (var r = 1; r <= WILD_RING; r++) {
      var best = null;
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        var x = hx + dx, y = hy + dy;
        if (x >= 0 && x <= 8 && y >= 0 && y <= 8) continue;
        var t = self.beyondTile(x, y);
        var w = t && TERRAIN_WATER[t.type];
        if (w != null && (!best || w > best.w)) best = { x: x, y: y, dist: r, terrain: t.type, w: w };
      }
      if (best) { delete best.w; return best; }
    }
    return null;
  }
  function notePlace(self, vid, x, y, patch) {
    if (!vid || x == null || y == null) return null;
    var places = placesOf(self, vid);
    var key = x + ',' + y;
    var p = places[key];
    var day = dayOf(self);
    if (!p) {
      var keys = Object.keys(places);
      if (keys.length >= PLACE_CAP) {
        // forget the place least recently seen
        var oldest = keys[0];
        for (var i = 1; i < keys.length; i++) if ((places[keys[i]].lastDay || 0) < (places[oldest].lastDay || 0)) oldest = keys[i];
        delete places[oldest];
      }
      p = places[key] = { terrain: null, visits: 0, lastDay: day, forage: null, src: 'seen' };
    }
    // ground they have always known (patch.known: a founder's own water,
    // vbrainFoundersKnowWater): its terrain, as origin knowledge, never a
    // visit today and never game seen there today; their own eyes outrank it
    if (patch && patch.known) {
      if (p.src === 'seen' && p.visits > 0) return p;
      p.terrain = terrainAt(self, x, y) || p.terrain;
      if (p.src !== 'seen') { p.src = 'origin'; p.toldBy = null; }
      p.lastDay = day;
      return p;
    }
    if (patch && patch.secondhand) {
      if (p.src === 'seen' && p.visits > 0) return p; // their own eyes outrank a story
      p.terrain = patch.terrain || p.terrain;
      if (patch.forage != null) p.forage = patch.forage;
      p.src = 'told'; p.toldBy = patch.toldBy || null; p.lastDay = day;
      return p;
    }
    p.terrain = terrainAt(self, x, y) || p.terrain;
    if (p.src !== 'seen') p.forage = null; // a story's yield is replaced, not averaged, by what they find themselves
    p.src = 'seen'; p.toldBy = null;
    // game seen on this ground, with their own eyes
    try {
      var tile = self.tileAt ? self.tileAt(x, y) : null;
      // Game is land game THIS person could take (foodStore.js huntGround):
      // fish used to count, and drew hunters to water with no game by it. A
      // beast they can't take is remembered as that. A hunter brings their own
      // word of the ground they walked (patch.ground). Nobody learns here of
      // game taken after they left: the note only ages (spatialScores).
      var seenThere = (patch && patch.ground) || (self.huntGround ? self.huntGround(vid, tile && tile.wildlife) : null);
      if (seenThere) {
        p.game = !!seenThere.game;
        if (seenThere.beasts && seenThere.beasts.length) p.beasts = seenThere.beasts.slice(); else delete p.beasts;
      }
    } catch (e) { brainWarn('notePlace game', e); }
    if (p.lastVisitDay !== day) { p.visits = (p.visits || 0) + 1; p.lastVisitDay = day; }
    p.lastDay = day;
    if (patch && patch.forage != null) {
      p.forage = p.forage == null ? patch.forage : Math.round(p.forage * 0.5 + patch.forage * 0.5);
    }
    return p;
  }
  // Own monster sightings at a node (objNoteMonsterSighting store): how
  // dangerous THIS villager believes the place is, 0..1.
  function placeDanger(self, vid, x, y) {
    var d = 0;
    try {
      var list = (((self.state || {}).village || {}).monsterSightings || {})[vid] || [];
      var day = dayOf(self);
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (!s || s.tx !== x || s.ty !== y) continue;
        if (day - (s.day || 0) > 6) continue;
        d += 0.5;
      }
    } catch (e) { brainWarn('placeDanger', e); }
    return clamp01(d);
  }
  // How many edible things this villager can name: the knowledge half of a
  // forage. 0.8 (knows nothing) .. 1.3 (knows the country's plants).
  function forageKnowledge(self, vid) {
    var known = 0;
    try { known = (self.plantsKnownBy ? (self.plantsKnownBy(vid) || []) : []).length; }
    catch (e) { brainWarn('forageKnowledge', e); known = 0; }
    var k = 0.8 + 0.5 * clamp01(known / 8);
    var comp = dutyCompetenceOf(self, vid, 'forage');
    return k * Math.min(1.15, Math.max(0.9, comp));
  }
  // Score every node in range for one purpose, from this villager's memory.
  // Returns the ranked list (best first): [{x, y, score, why}].
  function spatialScores(self, vid, purpose, hx, hy, maxD) {
    var places = placesOf(self, vid);
    var bel = beliefOf(self, vid);
    var out = [];
    maxD = Math.max(1, maxD | 0);
    // SPREAD OUT (work food, 2026-12-17): a forager knows where the others
    // went for food this morning (they said so leaving) and does not follow
    // them onto the same patch: what one takes is not there for the next.
    var crowd = {};
    var wfOn = false;
    try { wfOn = !!(self.workFoodOn && self.workFoodOn()); } catch (eW) { brainWarn('spatial workfood', eW); }
    if (wfOn && (purpose === 'forage' || purpose === 'hunt')) {
      try {
        var awayAll = ((self.state || {}).village || {}).away || {};
        for (var aid in awayAll) {
          if (!Object.prototype.hasOwnProperty.call(awayAll, aid) || aid === vid) continue;
          var aw = awayAll[aid];
          if (!aw || aw.purpose !== 'forage' || aw.nx == null || aw.ny == null) continue;
          if ((aw.role || 'gather') !== (purpose === 'hunt' ? 'hunt' : 'gather')) continue;
          crowd[aw.nx + ',' + aw.ny] = (crowd[aw.nx + ',' + aw.ny] || 0) + 1;
        }
      } catch (eC) { brainWarn('spatial crowd', eC); }
    }
    for (var dy = -maxD; dy <= maxD; dy++) for (var dx = -maxD; dx <= maxD; dx++) {
      if (!dx && !dy) continue;
      var x = hx + dx, y = hy + dy;
      if (x < 0 || x > 8 || y < 0 || y > 8) continue;
      var dist = Math.max(Math.abs(dx), Math.abs(dy));
      var p = places[x + ',' + y] || null;
      var known = !!(p && p.terrain);
      var value, why;
      if (purpose === 'water') {
        if (known) { value = TERRAIN_WATER[p.terrain] != null ? TERRAIN_WATER[p.terrain] : 0.15; why = 'knows the ' + p.terrain; }
        else { value = 0.3; why = 'unknown ground'; }
      } else if (purpose === 'hunt') {
        // a hunter goes where they have seen game. What they saw fades to not
        // knowing over MEM_REGROW_DAYS, both ways: game moves on, and comes back.
        value = 0.4; why = 'unknown ground';
        if (known && p.src === 'seen') {
          var sure = p.lastVisitDay == null ? 0 : Math.max(0, 1 - Math.max(0, dayOf(self) - p.lastVisitDay) / MEM_REGROW_DAYS);
          if (p.game) { value += 0.6 * sure; why = 'saw game there'; }
          else { value -= 0.2 * sure; why = 'no game seen there'; }
          if (p.beasts && p.beasts.length && sure > 0) { value *= 1 - 0.5 * sure; why += ', ' + p.beasts.join(' and ').replace(/_/g, ' ') + ' seen there, not fit for it'; }
        }
      } else if (purpose === 'explore') {
        // the point of exploring is the ground they have NOT seen
        if (!p) { value = 1; why = 'never seen'; }
        else if (p.src !== 'seen' || !p.visits) { value = 0.75; why = 'only heard of'; }
        else { value = 0.25 / (1 + (p.visits || 0)); why = 'walked before'; }
      } else if (purpose === 'expedition') {
        // ranging far: new ground first, and ground where they met something
        // worth going back for when they are fit for it.
        var seenBeast = placeDanger(self, vid, x, y);
        if (!p || !p.visits) { value = 0.8; why = 'new ground'; }
        else { value = 0.35; why = 'known ground'; }
        // A beast seen there draws the fit and armed, and turns away the
        // hurt and the bare-handed.
        var fit = (bel.armed ? 0.5 : 0) + (bel.armored ? 0.25 : 0) + 0.25 * ramp(bel.hp, 0.5, 0.9);
        if (seenBeast > 0) {
          if (fit >= 0.75) { value += 0.3 * bel.bold; why += ', beast seen there'; }
          else { value *= 1 - 0.7 * seenBeast; why += ', beast seen there — not fit for it'; }
        }
        // How far out: the fit and bold range; everyone else stays nearer.
        var reachWant = 0.25 + 0.75 * fit * (0.5 + 0.5 * bel.bold);
        var far = maxD > 1 ? ramp(dist, 1, maxD) : 0;
        value *= 1 - 0.5 * Math.abs(far - reachWant);
      } else { // forage / traps / haul-less food trips
        if (known) {
          var rich = TERRAIN_RICH[p.terrain] != null ? TERRAIN_RICH[p.terrain] : 0.9;
          value = rich / 1.3;
          if (p.forage != null) {
            // What they found there counts for most when they found it
            // themselves, and less as days pass: picked ground grows back
            // (a stock a couple of days), and they know it.
            var memW = 0.5;
            if (wfOn && p.src === 'seen' && p.lastVisitDay != null) memW = 0.75 * Math.max(0, 1 - Math.max(0, dayOf(self) - p.lastVisitDay) / MEM_REGROW_DAYS);
            value = (1 - memW) * value + memW * clamp01(p.forage / 600); why = 'foraged there (' + p.forage + ' kcal)';
          }
          else why = 'knows the ' + p.terrain + (p.src === 'told' ? ' (told)' : '');
          if (p.src === 'told') value *= 0.9; // a story is worth less than a memory
        } else { value = 0.45; why = 'unknown ground'; }
      }
      var nCrowd = crowd[x + ',' + y] || 0;
      if (nCrowd > 0) { value /= 1 + nCrowd; why += ', ' + nCrowd + ' already out there'; }
      var danger = purpose === 'expedition' ? 0 : placeDanger(self, vid, x, y);
      var dangerCurve = 1 - danger * (0.9 - 0.4 * bel.bold);
      var distCurve = purpose === 'expedition' ? 1 : (1 - 0.14 * (dist - 1));
      var score = Math.max(0, value) * Math.max(0.05, dangerCurve) * Math.max(0.3, distCurve);
      out.push({ x: x, y: y, dist: dist, score: r3(score), why: why });
    }
    out.sort(function (a, b) { return (b.score - a.score) || (a.dist - b.dist) || (a.y - b.y) || (a.x - b.x); });
    return out;
  }
  function spatialPick(self, vid, purpose, hx, hy, maxD) {
    var ranked = spatialScores(self, vid, purpose, hx, hy, maxD);
    if (!ranked.length) return null;
    var pool = [];
    for (var i = 0; i < ranked.length && pool.length < TOP_N; i++) {
      if (ranked[i].score >= ranked[0].score * 0.75) pool.push(ranked[i]);
    }
    if (pool.length === 1 || !(pool[0].score > 0)) return pool[0];
    var tot = 0;
    for (i = 0; i < pool.length; i++) tot += pool[i].score;
    var r = seqHashRoll(self, vid, 'where:' + purpose) * tot;
    for (i = 0; i < pool.length; i++) { r -= pool[i].score; if (r < 0) return pool[i]; }
    return pool[pool.length - 1];
  }
  function annotateCand(c, sc) {
    var considerations = [{
      id: 'base_weight',
      raw: Math.round((c.w || 0) * 1000) / 1000,
      note: 'what the feeder advertised',
    }];
    var own = c.considerations || [];
    for (var oi = 0; oi < own.length; oi++) considerations.push(own[oi]);
    if (sc) for (var si = 0; si < sc.cons.length; si++) considerations.push(sc.cons[si]);
    if (sc && sc.committed) {
      considerations.push({ id: 'commitment', raw: COMMIT_MULT, note: 'standing pursuit' });
    }
    if (c.vgoal) {
      considerations.push({
        id: 'vgoal_bias',
        raw: Math.round((c.vgoalW || 0) * 1000) / 1000,
        note: c.vgoal,
      });
    }
    if (c.vbrainSrc) {
      considerations.push({
        id: 'feeder',
        raw: 1,
        note: c.vbrainSrc,
      });
    }
    return {
      kind: c.kind,
      score: sc ? sc.score : Math.round((c.w || 0) * 1000) / 1000,
      utility: sc ? sc.utility : 1,
      targetVid: c.targetVid || null,
      villageId: c.villageId || null,
      chore: c.chore || null,
      dutyTask: c.dutyTask || null,
      assignTask: c.assignTask || null,
      vgoal: c.vgoal || null,
      vbrainSrc: c.vbrainSrc || null,
      winPlanAction: c.winPlanAction || null,
      companion: c.companion || null,
      bondAct: c.bondAct || null,
      considerations: considerations,
    };
  }
  function firstNameOf(name) {
    try {
      var s = String(name || '');
      // AGUARD (sim-aguard-a, finding #2509): a stranger descriptor
      // ("A man, maybe 20s") is not a name — splitting off its first
      // word prints a bare "A" in say() lines ("A meant to walk out
      // with A"). Precedent (game.js feastPlan first(), feastBuff.js
      // disp(), hierarchy.js _repName, Game.firstRef): the whole
      // descriptor is the honest short form, never the article alone.
      // Real first names never start with a bare "A "/"An " token
      // (name generator: src/data/characterGen.json, 48 first names,
      // shortest 3 letters, none "A" or "An").
      if (/^an? /i.test(s)) return s;
      var f = s.split(' ')[0];
      return f || s;
    } catch (e) { return String(name || ''); }
  }
  // holdName(self, vid): the name a HOLD LINE speaks for a villager —
  // the departname-a beatName convention (src/js/win-plan.js), mirrored
  // here because beatName is module-private there: the true first name
  // (npcName — prefers a bestowed calledName), then disp/displayName,
  // then 'Someone'. Never a stranger descriptor, never undefined.
  function holdName(self, vid) {
    try {
      if (self && typeof self.npcName === 'function') {
        var n = self.npcName(vid);
        if (n) return n;
      }
    } catch (e) {}
    try {
      if (self && typeof self.disp === 'function') {
        var d = self.disp(vid);
        if (d) return d;
      } else if (self && typeof self.displayName === 'function') {
        var dn = self.displayName(vid);
        if (dn) return dn;
      }
    } catch (e) {}
    return 'Someone';
  }
  // holdBlockKind(self, vid): WHY a holder's startExpedition did not
  // produce an expedition record — pure reads only, mirroring
  // startExpedition's gate order (hurt, then sick, then range-0).
  // villagerHealCheck itself is NEVER re-called here: it consumes
  // medicine, heals, and speaks, so re-running it would double-apply.
  // The hurt predicate is re-read from health[vid] < 70: the check
  // blocks exactly when HP < 70 and no medicine/healer was at hand,
  // and heals (returning false) whenever it does not block — so a
  // holder still under 70 here was blocked hurt. Known corner: a
  // holder healed part-way (still < 70) who is ALSO sick reads as
  // hurt, though the sick gate is what stopped them — both are health
  // reasons about the same person, never a kit/health confusion; the
  // band audit counts it if it ever fires. 'unknown' is the honest
  // residual (medic duty is exempt for directed launches and
  // already-out is excluded by the brain's early return, so it should
  // not fire; the band audit counts it if it ever does).
  function holdBlockKind(self, vid) {
    try {
      var hp = 100;
      try { var h = (self.state && self.state.village && self.state.village.health) ? self.state.village.health[vid] : undefined; hp = (h !== undefined ? h : 100); } catch (e2) {}
      if ((hp | 0) < 70) return 'hurt';
      var sick = false;
      try { sick = !!((self.state && self.state.village && self.state.village.sick) || {})[vid]; } catch (e2) {}
      if (sick) return 'sick';
      var maxD = -1;
      try { maxD = self.npcMaxDist ? self.npcMaxDist(vid) : -1; } catch (e2) {}
      if (maxD >= 0 && maxD < 1) return 'range0';
    } catch (e) {}
    return 'unknown';
  }
  // HOLD VOICE (sim-holdspeak-a, finding #2713): a held departure
  // speaks — once per (holder, day), never per tick — naming the
  // holder by true first name and the REAL hold reason. Fiction only:
  // say() consumes no RNG; the only state written is the dedup map,
  // read by nothing but this check (same pattern as homebodySaid /
  // holderSaid). Every line ends with "— the party waits.", the
  // capture token the dawnchoke driver's HOLD_BEAT_RE reads. Kinds
  // are the hold code's own causes (see the prereg): kit (gear_hold),
  // companion (party_wait), veteran (veteran_guard), no-trail
  // (expired-plan held), sick / hurt / range0 (execute-fail blocks),
  // unknown (residual — expected never). The safety-check reasons
  // (unarmed / unarmored / armorP / sick / hp<70 / range0 /
  // party-too-small) are NOT on master — the held departsafe lever —
  // but the kinds here cover the same families, so a future landing
  // wires its fails into this helper at its own 'hold' return.
  // Dedup is per (holder, day), not once-per-pair-forever: a hold is
  // a daily fact ("waits another day"), and a once-ever dedup would
  // re-silence a party held for weeks, while un-deduped 3-ticks-a-day
  // voicing would spam.
  // DAY-COUNT BANDS (sim-holdrepeat-fix-a, finding #2744): the same
  // line 31x was a stuck record (Eamon, seed 109430: 31 repeats, 13
  // consecutive days, 1 distinct text). The wording now varies by how
  // long the CURRENT consecutive hold has lasted — band 0 day 1
  // (fresh, the original line verbatim), band 1 days 2–3, band 2 days
  // 4–6, band 3 day 7+. The wear is a short aside before the closer;
  // the reason clause is identical in every band (each kind's reason
  // token is preserved verbatim, so the holdspeak analyzer's
  // lineFamily still classifies), and every line still ends with
  // "— the party waits.". The streak is derived only from voiced hold
  // days (no RNG): it increments when the holder speaks on day last+1
  // and resets to 1 after any broken hold, so replays reproduce and a
  // fresh hold speaks fresh again. Wording only — who holds and why
  // never sees the streak.
  function holdVoice(self, vid, hx, hy, kind) {
    try {
      if (!self || typeof self.say !== 'function') return;
      var br = ensure(self);
      if (!br) return;
      var day = dayOf(self);
      if (!br.holdSaid) br.holdSaid = {};
      var key = String(vid) + '>' + day;
      if (br.holdSaid[key]) return;
      br.holdSaid[key] = day;
      if (!br.holdStreak) br.holdStreak = {};
      var st = br.holdStreak[String(vid)] || { last: -1, n: 0 };
      if (st.last === day - 1) st.n = st.n + 1; else st.n = 1;
      st.last = day;
      br.holdStreak[String(vid)] = st;
      var band = st.n <= 1 ? 0 : (st.n <= 3 ? 1 : (st.n <= 6 ? 2 : 3));
      var name = holdName(self, vid);
      var core = null;
      if (kind === 'kit') {
        var g = null;
        try { g = gearRead(self, vid); } catch (e) {}
        if (g && g.armed && !g.armored) core = ' still has no armor';
        else if (g && !g.armed && g.armored) core = ' still has no weapon';
        else core = ' has no weapon and no armor yet';
      } else if (kind === 'companion') {
        var comp = null;
        try { comp = findCompanion(self, vid, hx, hy); } catch (e) {}
        if (comp) core = ' is still waiting on a companion';
        else core = ' has no one to walk out with';
      } else if (kind === 'veteran') {
        // No spoilers: the Table is named only once it is set (tableKnown).
        var tk = false;
        try { tk = !!(self.tableKnown && self.tableKnown()); } catch (e) { tk = false; }
        core = tk ? ' has the kills for the table, but no one to walk out with yet' : ' has the kills, but no one to walk out with yet';
      } else if (kind === 'no-trail') {
        core = ' still has no trail to follow';
      } else if (kind === 'no-ammo') {
        core = ' will not send out a bow with an empty quiver — there is nothing left to load it with';
      } else if (kind === 'sick') {
        core = ' is sick, and no one who can walk will take the plan';
      } else if (kind === 'hurt') {
        core = ' is still hurt, and no one who can walk will take the plan';
      } else if (kind === 'range0') {
        core = ' never leaves Haven, and no one who can walk will take the plan';
      } else {
        core = ' couldn\'t get out today, and no one could take the plan';
      }
      var wear = band === 1 ? ' — another day gone' : (band === 2 ? ' — the wait wearing thin' : (band === 3 ? ' — so many days now' : ''));
      var line = name + core + wear + ' — the party waits.';
      try { self.say(line); } catch (e) {}
    } catch (e) {}
  }
  function writeCommit(self, vid, chosen, entry) {
    var br = ensure(self);
    if (!br) return;
    br.commit[vid] = {
      kind: chosen.kind,
      day: dayOf(self),
      part: partOf(self),
      scoreAtChoice: chosen.score != null ? chosen.score : (chosen.w || 0),
      vgoal: chosen.vgoal || null,
      vgoalLine: chosen.vgoalLine || null,
      chore: chosen.chore || null,
      dutyTask: chosen.dutyTask || null,
      assignTask: chosen.assignTask || null,
      vbrainSrc: chosen.vbrainSrc || null,
      winPlanAction: chosen.winPlanAction || null,
      companion: chosen.companion || null,
      // TRIODROUGHT (sim-triodrought-b, finding #2518): the dawn
      // commitment must carry the second (and third) companion the
      // candidate picked, or vbrainExecuteDepart can never launch
      // them — the pick fires at scoring and dies here. Restores the
      // lines the producergate revert (72a6efc99) removed; the carry
      // is inert unless a candidate sets the field (companion2 only
      // under VETREENGAGE; companion3 is set by no candidate on this
      // tip). No needsFull gate is restored: a pair still launches
      // when no second companion exists, per the vetreengage design.
      companion2: chosen.companion2 || null,
      companion3: chosen.companion3 || null,
      targetVid: chosen.targetVid || null,
      villageId: chosen.villageId || null,
      bondAct: chosen.bondAct || null,
      winNeed: chosen.winNeed || null,
      // sinceDay / days: how long this has been the standing pursuit. A
      // gate (REST/EAT/…) is an interruption, not a new pursuit.
      sinceDay: chosen.sinceDay != null ? chosen.sinceDay : dayOf(self),
      days: chosen.pursuitDays || 1,

      logIndex: br.logs.length - 1,
    };
    // A real re-score consumes the perception event that authorized it.
    clearPerception(br, vid);
    br.stats.picks = (br.stats.picks || 0) + 1;
    if (chosen.kind === 'EXPEDITION') br.stats.expeditions = (br.stats.expeditions || 0) + 1;
    if (chosen.winPlanAction) br.stats.winPlan = (br.stats.winPlan || 0) + 1;
    // HOMEBODY VOICE (sim-homebodyvoice-a, finding #2499): a dawn-bid
    // pick who cannot walk (range-0 companion) gets one fiction line,
    // naming the holder, the companion, and the reason — once per
    // (holder, companion) pair, never daily spam. Fiction only: say()
    // consumes no RNG and writes only the narration log; the dedup map
    // is read by nothing but this check. The guard mirrors the depart
    // block exactly (startExpedition / companionLaunchable: maxD < 1).
    // The second companion (companion2) is not voiced: the finding is
    // about the dawn-bid pick, picked and launched on a different path.
    try {
      if (chosen.winPlanAction === 'party_launch' && chosen.companion) {
        var _hbMaxD = -1;
        try { _hbMaxD = self.npcMaxDist ? self.npcMaxDist(chosen.companion) : -1; } catch (e2) {}
        if (_hbMaxD >= 0 && _hbMaxD < 1) {
          if (!br.homebodySaid) br.homebodySaid = {};
          var _hbKey = String(vid) + '>' + String(chosen.companion);
          if (!br.homebodySaid[_hbKey]) {
            br.homebodySaid[_hbKey] = dayOf(self);
            var _hbH = null, _hbC = null;
            try { _hbH = self.displayName ? self.displayName(vid) : null; } catch (e3) {}
            try { _hbC = self.displayName ? self.displayName(chosen.companion) : null; } catch (e4) {}
            _hbH = firstNameOf(_hbH || vid);
            _hbC = firstNameOf(_hbC || chosen.companion);
            try {
              if (self.say) self.say(_hbH + ' asked ' + _hbC + ' to walk out with the party — but ' + _hbC + ' never leaves Haven, so ' + _hbC + ' stays behind.');
            } catch (e5) {}
          }
        }
      }
    } catch (e) {}
    // HOLDER VOICE (sim-holdervoice-b, finding #2505): the holder half of
    // the same silence — a dawn-bid pick whose HOLDER cannot walk (range-0
    // holder) gets one fiction line, naming the holder, the companion, and
    // the reason — once per (holder, companion) pair, never daily spam.
    // Pair-keyed like #2499: the line names a specific bid, and a different
    // companion is a different bid the village has not yet answered (see
    // prereg). When both holder and companion are range-0, both lines fire
    // (two true facts); the companion line above fires first. Fiction
    // only: say() consumes no RNG and writes only the narration log; the
    // dedup map is read by nothing but this check. The guard mirrors the
    // depart holder block (vidBlock "range-0", depart "hold").
    try {
      if (chosen.winPlanAction === 'party_launch' && chosen.companion) {
        var _hdMaxD = -1;
        try { _hdMaxD = self.npcMaxDist ? self.npcMaxDist(vid) : -1; } catch (e6) {}
        if (_hdMaxD >= 0 && _hdMaxD < 1) {
          if (!br.holderSaid) br.holderSaid = {};
          var _hdKey = String(vid) + '>' + String(chosen.companion);
          if (!br.holderSaid[_hdKey]) {
            br.holderSaid[_hdKey] = dayOf(self);
            var _hdH = null, _hdC = null;
            try { _hdH = self.displayName ? self.displayName(vid) : null; } catch (e7) {}
            try { _hdC = self.displayName ? self.displayName(chosen.companion) : null; } catch (e8) {}
            _hdH = firstNameOf(_hdH || vid);
            _hdC = firstNameOf(_hdC || chosen.companion);
            try {
              if (self.say) self.say(_hdH + ' meant to walk out with ' + _hdC + ' — but ' + _hdH + ' never leaves Haven, so ' + _hdH + ' stays home.');
            } catch (e9) {}
          }
        }
      }
    } catch (e) {}
    return br.commit[vid];
  }

  var methods = {
    vbrainOwnsDawn: function () { return true; },
    vbrainCommit: function (vid) {
      var br = ensure(this);
      return (br && br.commit) ? (br.commit[vid] || null) : null;
    },
    // Perception-changing event → authorize one mid-day re-score (seam 9).
    vbrainMarkPerception: function (vid, reason) {
      var br = ensure(this);
      if (!br) return null;
      br.perception[vid] = {
        reason: reason || 'event',
        day: dayOf(this),
        part: partOf(this),
      };
      return br.perception[vid];
    },
    // Mid-day idle/done may refresh only when commit day/part is stale or a
    // perception flag fired. Dawn callers pass { dawn: true } / { force: true }.
    vbrainShouldRefresh: function (vid, opts) {
      opts = opts || {};
      if (opts.force || opts.dawn) return true;
      try {
        if (typeof this.vbrainOwnsDawn !== 'function' || !this.vbrainOwnsDawn()) return true;
      } catch (e) { return true; }
      var br = ensure(this);
      if (!br) return true;
      var c = br.commit ? br.commit[vid] : null;
      if (commitDayPartStale(this, c)) return true;
      if (br.perception && br.perception[vid]) return true;
      return false;
    },
    vbrainLastLog: function (vid) {
      var br = ensure(this);
      if (!br || !br.logs || !br.logs.length) return null;
      var logs = this.vbrainLogs(true);
      for (var i = logs.length - 1; i >= 0; i--) {
        if (logs[i] && logs[i].vid === vid) return logs[i];
      }
      return null;
    },
    // The pick log (capped). live=true returns the store itself (readers
    // inside the brain); callers outside get a copy.
    vbrainLogs: function (live) {
      var br = ensure(this);
      if (!br || !br.logs) return [];
      return live === true ? br.logs : br.logs.slice();
    },
    // Hard early returns (escape/rest/eat/haul/seek) still win as gates —
    // scored in the open so the log shows why they beat the lottery.
    vbrainLogGate: function (vid, kind, gateId, detail) {
      var entry = {
        day: dayOf(this),
        part: partOf(this),
        vid: vid,
        mode: 'gate',
        pick: kind,
        gate: gateId,
        detail: detail || null,
        candidates: [{
          kind: kind,
          score: 1,
          considerations: [
            { id: gateId, raw: 1, note: 'hard gate' },
            { id: 'lottery', raw: 0, note: 'bypassed' },
          ],
        }],
      };
      var br = ensure(this);
      if (br) br.stats.gates = (br.stats.gates || 0) + 1;
      pushLog(this, entry);
      writeCommit(this, vid, { kind: kind, score: 1, vbrainSrc: 'gate:' + gateId }, entry);
      return entry;
    },
    // Append win-plan + EXPEDITION + bond/link + duty (believed-need) +
    // standing assignTask ads. Marked with vbrainSrc so the scorer keeps
    // them out of the core weight pool — core errand mix stays the legacy
    // lottery; extras override in-log. Bond ads are scored for the log;
    // entry points still execute propose/stage after the initiator's
    // bondScoreCands weigh. Duty ads advertise production work from belief;
    // ASSIGN feeds the obeyed standing order as a binding commitment.
    vbrainFeedExtras: function (vid, cands, hx, hy) {
      if (!cands) return cands;
      try { if (this.vbrainDisableExtras) return cands; } catch (e) { return cands; }
      // The ranging drive (agency's old chance roll, now a candidate).
      var hasExped = false;
      for (var j = 0; j < cands.length; j++) if (cands[j].kind === 'EXPEDITION') { hasExped = true; break; }
      if (!hasExped) {
        var ex = expeditionCand(this, vid, hx, hy);
        if (ex) cands.push(ex);
      }
      // Phase 4 social: PROPOSE_BOND / RAISE_LINK as scored candidates.
      try {
        if (typeof this.bondFeedCands === 'function' && !this.vbrainDisableBondCands) {
          var bondCands = this.bondFeedCands(vid) || [];
          for (var bi = 0; bi < bondCands.length; bi++) cands.push(bondCands[bi]);
        }
      } catch (e) { brainWarn('feed bonds', e); }
      // Phase 6 roles: DUTY ads from believed pantry/cistern needs.
      try {
        if (!this.vbrainDisableDutyCands) {
          var dutyCands = this.dutyFeedCands(vid) || [];
          for (var di = 0; di < dutyCands.length; di++) cands.push(dutyCands[di]);
        }
      } catch (e) { brainWarn('feed duty', e); }
      // Phase 6: standing assignTask as a binding ASSIGN feeder.
      try {
        if (!this.vbrainDisableAssignCands) {
          var assignCand = this.assignFeedCand(vid);
          if (assignCand) cands.push(assignCand);
        }
      } catch (e) { brainWarn('feed assign', e); }
      // The standing garden caretaker (setGardenKeeper — a real order from
      // the scholar, "will work the garden once each day while at Haven"):
      // a strong standing candidate to stay and keep the rows. Only a real
      // emergency (a dry cistern) outscores it.
      try {
        var gkv = ((this.state || {}).village || {}).gardenKeeper;
        // Only on a day the beds have work in them (gardenWorkDue): the rest of
        // the time the keeper's hands go to the other food work (w9 2026-12-18).
        if (gkv && gkv === vid && !standingAssignmentOf(this, vid) && (!this.gardenWorkDue || this.gardenWorkDue(vid))) {
          cands.push({
            kind: 'HAVEN_CHORE', chore: 'garden', w: 8, vbrainSrc: 'garden_keeper',
            considerations: [{ id: 'standing_order', raw: 1, note: 'garden keeper' }],
          });
        }
      } catch (e) { brainWarn('feed garden keeper', e); }
      // The win plan feeds LAST: it adds its own candidates (gear up, the
      // party for the kill the village lacks, holds) and leans what is
      // already on the list toward the open bars — so it must see the list.
      // A party launch replaces the solo ranging candidate: nobody ranges
      // alone on the day they could go together.
      var wp = winPlanCands(this, vid, cands, hx, hy);
      var party = false;
      for (var wi = 0; wi < wp.length; wi++) if (wp[wi] && wp[wi].winPlanAction === 'party_launch') { party = true; break; }
      if (party) {
        for (var ci = cands.length - 1; ci >= 0; ci--) {
          if (cands[ci] && cands[ci].kind === 'EXPEDITION' && cands[ci].vbrainSrc === 'agency_range') cands.splice(ci, 1);
        }
      }
      return cands;
    },
    // Dawn / probe feed: DUTY candidates for one unassigned villager from
    // believed village needs + combat/social opportunity. Empty when assigned,
    // gardenKeeper, or no survival/role opportunity (or seams disabled).
    // Does not write assignments.
    dutyFeedCands: function (vid) {
      try { return dutyFeedCandsFor(this, vid) || []; } catch (e) { return []; }
    },
    // Dawn / probe feed: standing assignTask order as one ASSIGN candidate.
    // Empty when unassigned / rest / dead. Does not rewrite assignments.
    assignFeedCand: function (vid) {
      try { return assignFeedCandFor(this, vid); } catch (e) { return null; }
    },
    // THE dawn scoring entry (VILLAGER-BRAIN §4–5). Every candidate on the
    // list — objective kinds, goal-biased errands, win-plan intents,
    // EXPEDITION, DUTY ads, a standing ASSIGN, bond/link ads — is scored the
    // same way: base weight × product of curves read from this villager's
    // belief state, ×1.15 for the standing pursuit. The pick is weighted
    // among the top 3 near-ties by a per-villager hash roll. No Math.random.
    //
    // Returns the candidate objPick should MATERIALIZE: the winner when it is
    // an objective kind objPick knows how to build, else the best-scoring
    // objective-kind candidate (so chore/facing draws stay in objPick);
    // vbrainAlignObjective then rewrites the live objective to the commitment.
    vbrainTop3Draw: function (ranked, scoreOf, actOf, rollFn) { return top3Draw(ranked, scoreOf, actOf, rollFn); },
    vbrainScorePick: function (vid, cands, opts) {
      opts = opts || {};
      var list = cands || [];
      var i;
      var bel = beliefOf(this, vid);
      var pursuit = pursuitOf(this, vid);
      var scored = [];
      var annotated = [];
      var coreTot = 0;
      for (i = 0; i < list.length; i++) {
        var c = list[i];
        if (!c) continue;
        var sc = scoreCand(this, vid, c, bel, pursuit);
        var ann = annotateCand(c, sc);
        annotated.push(ann);
        scored.push({ c: c, sc: sc, ann: ann, idx: i, core: !c.vbrainSrc });
        if (!c.vbrainSrc && sc.score > 0) coreTot += sc.score;
      }
      // rank: score desc, list order breaks exact ties (stable, deterministic)
      var ranked = scored.filter(function (s) { return s.sc.score > 0; });
      ranked.sort(function (a, b) { return (b.sc.score - a.sc.score) || (a.idx - b.idx); });
      // The top 3 (top3Draw): production callers pass no rng: the roll is
      // this villager's own hash stream. opts.rng is the probe seam — a
      // caller-supplied roll in [0,1) (a test passing () => 0 reads the top
      // score).
      var self = this, roll = null;
      var drawn = top3Draw(ranked, function (s) { return s.sc.score; }, function (s) { return activityKey(s.c); }, function () {
        roll = (typeof opts.rng === 'function') ? clamp01(Number(opts.rng()) || 0) : seqHashRoll(self, vid, 'top3');
        if (roll >= 1) roll = 0.999999;
        return roll;
      });
      var winner = drawn.winner, pool = drawn.pool;
      // Nothing scored above zero (every candidate gated): fall back to the
      // last objective-kind candidate, as the old lottery did.
      var bestCore = null;
      for (i = 0; i < ranked.length; i++) if (ranked[i].core) { bestCore = ranked[i]; break; }
      if (!bestCore) {
        for (i = scored.length - 1; i >= 0; i--) if (scored[i].core) { bestCore = scored[i]; break; }
      }
      if (!winner) winner = bestCore;
      var logged = winner ? winner.c : null;
      var materialize = winner ? (winner.core ? winner.c : (bestCore ? bestCore.c : null)) : null;
      var overrideReason = null;
      if (winner && !winner.core) {
        if (logged.winPlanAction) overrideReason = 'win_plan:' + logged.winPlanAction;
        else if (logged.kind === 'ASSIGN') overrideReason = 'assign_standing';
        else if (logged.kind === 'DUTY') overrideReason = 'duty_top_score';
        else if (logged.kind === 'EXPEDITION') overrideReason = 'expedition_hash';
        else if (logged.kind === 'PROPOSE_BOND' || logged.kind === 'RAISE_LINK') overrideReason = 'bond_candidate';
        else overrideReason = 'extra:' + (logged.vbrainSrc || logged.kind);
      }
      var poolLog = [];
      for (i = 0; i < pool.length; i++) {
        poolLog.push({
          kind: pool[i].c.kind, score: pool[i].sc.score, src: pool[i].c.vbrainSrc || null,
          task: pool[i].c.dutyTask || pool[i].c.assignTask || pool[i].c.winPlanAction || null,
          picked: pool[i] === winner,
        });
      }
      var entry = {
        day: dayOf(this),
        part: partOf(this),
        vid: vid,
        mode: 'lottery',
        scorer: 'utility_top3',
        inputs: MANDATORY_INPUTS,
        pick: logged ? logged.kind : null,
        total: Math.round(coreTot * 1000) / 1000,
        candidates: annotated,
        pool: poolLog,
        roll: roll,
        pickScore: winner ? winner.sc.score : 0,
        pickSrc: logged ? (logged.vbrainSrc || logged.vgoal || 'objectives') : null,
        winPlanAction: logged ? (logged.winPlanAction || null) : null,
        committed: !!(winner && winner.sc.committed),
        override: overrideReason,
        corePick: materialize ? materialize.kind : null,
      };
      pushLog(this, entry);
      // NOTICKEXACT (sim-notickexact-a, finding #2498): a part-3
      // party_launch pick is DEFERRED — but ONLY for the exact
      // population the diag measured: the holder's current win-plan
      // has a target and needWave >= 4. A commit written at part 3
      // has no depart tick left to execute it — no tick runs after a
      // part-3 score before dawn, and the part-3 tick itself is night
      // and skips departures (agencyTick skips the depart path when
      // isNight(), and isNight() is dayPart === 3) — so writing it
      // strands the holder on an indoor EXPEDITION hold for a launch
      // that can never come, and the commit evaporates overnight.
      // The dead arms deferred EVERY part-3 pick (97 fires) and every
      // part-≥2 pick (428 fires); the classifier counts only ~8–14
      // no-tick selections per band, all wave-4-targeted (8 stage
      // hunt + 6 stage party at score time on the calibration band),
      // so stage is NOT gated here — only the plan's target and
      // needWave. Wave-3 plans and targetless hunt plans still write
      // their commit: no traced no-tick selection belongs to them,
      // and deferring them is the broad footprint that killed both
      // prior scopings. Deferring means: no commit is written, any
      // earlier same-day commitment is cleared (the latest scoring
      // decision is "not now", so no live instruction may execute at
      // a later tick or be read as today's commit; a part-2 commit
      // cleared this way has already had its one launch chance at
      // the part-2 agency tick), and the scorer still returns the
      // core pick — the villager does their core errand instead of
      // the hold, and the plan re-bids at the next scoring
      // opportunity (dawn, or the next perception event: a missing
      // commit is refreshable). The log entry carries the deferral
      // so the pick is explained without a commit behind it. No RNG
      // is consumed or skipped here. Part-2 picks are UNTOUCHED:
      // they still write their commit (2 of 14 baseline late commits
      // launched same-day, so part-2 deferral is empirically risky).
      var deferNoTick = false;
      try {
        var _ntPlan = null;
        try {
          var _ntVv = (this.state && this.state.village) ? this.state.village : null;
          _ntPlan = (_ntVv && _ntVv.winPlan) ? _ntVv.winPlan[vid] : null;
        } catch (e2) { _ntPlan = null; }
        deferNoTick = !!(logged && logged.winPlanAction === 'party_launch' && partOf(this) === 3 &&
          _ntPlan && _ntPlan.target != null && ((_ntPlan.needWave | 0) >= 4));
      } catch (e) { deferNoTick = false; }
      if (deferNoTick) entry.deferred = 'party_launch:no-tick-exact';
      if (logged && !deferNoTick) {
        var pur = notePursuit(this, vid, logged, winner.sc.score);
        writeCommit(this, vid, Object.assign({}, logged, {
          score: winner.sc.score,
          sinceDay: pur ? pur.sinceDay : dayOf(this),
          pursuitDays: pur ? pur.days : 1,
        }), entry);
      }
      if (deferNoTick) {
        var noTickBrain = ensure(this);
        if (noTickBrain && noTickBrain.commit) delete noTickBrain.commit[vid];
      }
      return materialize;
    },
    // ---------- SPATIAL SENSE: the public reads ----------
    // Where should this villager go for this purpose? From their own place
    // memory and sightings; unknown ground carries an exploration value.
    // Returns {tx, ty, dist, why} or null (seam off / nothing in range).
    // Failing-control seam: vbrainDisableSpatial → null, callers fall back
    // to the old random facing.
    // A short leash (objectives.js objTightenOrDefer): the best of the four
    // steps out from (hx, hy) by this person's own knowledge, the same scores
    // as vbrainSpatialTarget's, the top one taken (no draw). Equal scores go
    // to the step the way they were heading (toward), else in a fixed order.
    vbrainNearBest: function (vid, purpose, hx, hy, toward) {
      try { if (this.vbrainDisableSpatial) return null; } catch (e) { return null; }
      try {
        var ranked = spatialScores(this, vid, purpose, hx, hy, 1).filter(function (t) { return Math.abs(t.x - hx) + Math.abs(t.y - hy) === 1; });
        if (!ranked.length) return null;
        var tdx = toward ? Math.sign(toward.x - hx) : 0, tdy = toward ? Math.sign(toward.y - hy) : 0;
        var along = function (t) { var dx = t.x - hx, dy = t.y - hy; return (tdx && dx === tdx ? 1 : 0) + (tdy && dy === tdy ? 1 : 0); };
        ranked.sort(function (a, b) { return (b.score - a.score) || (along(b) - along(a)) || (a.y - b.y) || (a.x - b.x); });
        var t = ranked[0];
        return { tx: t.x, ty: t.y, why: t.why, score: t.score };
      } catch (e) { brainWarn('nearBest', e); return null; }
    },
    vbrainSpatialTarget: function (vid, purpose, hx, hy, maxD) {
      try { if (this.vbrainDisableSpatial) return null; } catch (e) { return null; }
      var t = null;
      try { t = spatialPick(this, vid, purpose, hx, hy, maxD); }
      catch (e) { brainWarn('spatialTarget', e); t = null; }
      if (!t) return null;
      return { tx: t.x, ty: t.y, dist: t.dist, why: t.why, score: t.score };
    },
    // Perception writer: this villager stood on (x,y) — or, with
    // patch.secondhand, was told about it by patch.toldBy.
    vbrainNotePlace: function (vid, x, y, patch) {
      try { return notePlace(this, vid, x, y, patch || null); }
      catch (e) { brainWarn('notePlace', e); return null; }
    },
    // How many days this villager has stood on (x,y) with their own feet
    // (0 = never: a story or a childhood memory is not a visit). Pure read.
    // WATER THEY KNOW (w12 2026-12-26, the water trips' rolls): the nearest
    // place in this person's own memory whose ground is water, within reach
    // rings of Haven. Nearest first; then the surer water (TERRAIN_WATER:
    // a creek before a wetland); then what they saw before what they were
    // told; then the place they knew longest (the order in memory). No draw.
    vbrainNearestWater: function (vid, hx, hy, reach) {
      try {
        var places = placesOf(this, vid);
        var best = null;
        for (var k in places) {
          var p = places[k];
          if (!p || TERRAIN_WATER[p.terrain] == null) continue;
          var xy = k.split(','), x = +xy[0], y = +xy[1];
          if (x === hx && y === hy) continue;
          var dist = Math.max(Math.abs(x - hx), Math.abs(y - hy));
          if (reach != null && dist > reach) continue;
          var c = { x: x, y: y, dist: dist, terrain: p.terrain, src: p.src || 'seen', w: TERRAIN_WATER[p.terrain] };
          if (!best || c.dist < best.dist || (c.dist === best.dist && (c.w > best.w || (c.w === best.w && c.src === 'seen' && best.src !== 'seen')))) best = c;
        }
        if (best) delete best.w;
        return best;
      } catch (e) { brainWarn('nearestWater', e); return null; }
    },
    // is this ground water (the same table the spatial sense scores by)
    vbrainIsWaterGround: function (terrain) { return TERRAIN_WATER[terrain] != null; },
    // A WATER RUN'S REACH (w12 2026-12-26, the lead's call (b)): water is worth
    // a day's walk there and back. A walker goes a ring a day-part
    // (objAwayStep, once a part), so a day's four parts are two rings out and
    // two back. Known water past it is a long trip (vbrainWaterKnownReach).
    vbrainWaterReach: function (vid) {
      var T = this.TIME || {};
      var parts = (T.TICKS_PER_DAY || 512) / (T.TICKS_PER_PART || 128);
      return Math.max(1, Math.floor(parts / 2));
    },
    // THOSE WHO LIVE AT HAVEN KNOW WHERE THEY DRINK (w12 2026-12-26, the
    // lead's decision for Steve): once, at the run's start, each resident
    // knows the true water within their own range of Haven (npcMaxDist, or
    // 2 rings if that is more), as their own place memory. Water beyond it
    // stays unknown: a Haven with none in reach starts dry. Newcomers know
    // only what they are told or see; the player only what they have seen.
    // An old save past day 1 is marked and not seeded. No draw.
    vbrainFoundersKnowWater: function () {
      var out = 0;
      try {
        var br = ensure(this);
        if (!br || br.foundersKnewWater) return 0;
        br.foundersKnewWater = true;
        if (dayOf(this) > 1) return 0;
        var v = villageOf(this) || {};
        var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
        var roster = v.roster || [];
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (id === this.villagerId) continue;
          var per = this.getPerson ? this.getPerson(id) : null;
          if (!per || per.dead) continue;
          var r = 2;
          try { r = Math.max(2, this.npcMaxDist ? this.npcMaxDist(id) : 0); } catch (eR) { brainWarn('founder range', eR); }
          for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
            if (!dx && !dy) continue;
            var x = hx + dx, y = hy + dy;
            if (x < 0 || x > 8 || y < 0 || y > 8) continue;
            var ter = terrainAt(this, x, y);
            if (ter && TERRAIN_WATER[ter] != null) { notePlace(this, id, x, y, { known: true }); out++; }
          }
        }
        // A BOARD WITH NO WATER (the lead's decision, w12 2026-12-26): people
        // do not found a Haven a day from any water. The founders know the
        // nearest true water past the home board, from the world map
        // (game.js beyondTile, generated as play would), ring by ring out to
        // the wild ring. None there either: Haven starts without it.
        var far = boardHasWater(this, hx, hy) ? null : nearestBeyondWater(this, hx, hy);
        if (far) {
          for (i = 0; i < roster.length; i++) {
            var fid = roster[i];
            if (fid === this.villagerId) continue;
            var fp = this.getPerson ? this.getPerson(fid) : null;
            if (!fp || fp.dead) continue;
            notePlace(this, fid, far.x, far.y, { known: true }); out++;
          }
          br.foundersFarWater = { x: far.x, y: far.y, terrain: far.terrain, dist: far.dist };
        }
      } catch (e) { brainWarn('foundersWater', e); }
      return out;
    },
    // what this person remembers of (x,y), or null. Pure read.
    vbrainPlaceAt: function (vid, x, y) {
      try { return placesOf(this, vid)[x + ',' + y] || null; } catch (e) { brainWarn('placeAt', e); return null; }
    },
    // how far known water is worth a trip: the wild ring (a long trip past a
    // day's walk costs its days away and what they carry)
    vbrainWaterKnownReach: function () { return WILD_RING; },
    vbrainNoteWaterLook: function (vid, x, y) {
      try {
        var p = placesOf(this, vid)[x + ',' + y];
        if (p) p.waterLooked = true;
        return p || null;
      } catch (e) { brainWarn('waterLook', e); return null; }
    },
    // HAVEN KNOWS WHERE IT DRINKS (w12 2026-12-26, the lead's call (a), with
    // its conditions: only those at the hearth that night hear it, someone
    // away learns it when they are home on a later night; the player's own
    // sightings reach the hall the same way). Tellers are the people at the
    // hearth and the player when at Haven; what is told is water ground they
    // stood on, and ground looked at for water and found dry. Into each
    // listener's memory as a story (notePlace secondhand: their own eyes
    // outrank it). No draw.
    vbrainHallWater: function () {
      var out = { listeners: 0, told: 0 };
      try {
        var v = (this.state || {}).village || {};
        var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
        var away = v.away || {};
        var present = [];
        var roster = v.roster || [];
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (id === this.villagerId || away[id]) continue;
          var per = this.getPerson ? this.getPerson(id) : null;
          if (!per || per.dead) continue;
          var n = this.npcNode ? this.npcNode(id) : null;
          if (n && (n.nx !== hx || n.ny !== hy)) continue;
          present.push(id);
        }
        if (!present.length) return out;
        var lore = {}; // key -> {terrain, toldBy}
        var self = this;
        var add = function (key, terrain, by) { if (!lore[key] && terrain) lore[key] = { terrain: terrain, toldBy: by }; };
        for (i = 0; i < present.length; i++) {
          var mine = placesOf(this, present[i]);
          for (var k in mine) {
            if (!Object.prototype.hasOwnProperty.call(mine, k)) continue;
            var p = mine[k];
            if (!p || p.src !== 'seen' || !p.terrain) continue;
            if (TERRAIN_WATER[p.terrain] != null || p.waterLooked) add(k, p.terrain, present[i]);
          }
        }
        // the player, at Haven tonight: water they stood on (their map's
        // walked tiles; they saw the ground under their own boots)
        var here = false;
        try { here = !!(this.map && this.map.px === hx && this.map.py === hy); } catch (eH) { brainWarn('hall here', eH); }
        if (here) {
          var seen = ((this.state || {}).scholar || {}).seenTiles || {};
          for (var sk in seen) {
            if (!Object.prototype.hasOwnProperty.call(seen, sk) || !seen[sk] || seen[sk].k !== 'v') continue;
            var xy = sk.split(','), t = self.tileAt ? self.tileAt(+xy[0], +xy[1]) : null;
            if (t && TERRAIN_WATER[t.type] != null) add(sk, t.type, this.villagerId);
          }
        }
        for (i = 0; i < present.length; i++) {
          var lid = present[i], theirs = placesOf(this, lid), heard = false;
          for (var key in lore) {
            var l = lore[key];
            if (l.toldBy === lid) continue;
            var had = theirs[key];
            if (had && had.terrain === l.terrain) continue;
            var c = key.split(',');
            var r = notePlace(this, lid, +c[0], +c[1], { secondhand: true, toldBy: l.toldBy, terrain: l.terrain });
            if (r && r.src === 'told') { out.told++; heard = true; }
          }
          if (heard) out.listeners++;
        }
        v.hallWaterTold = (v.hallWaterTold || 0) + out.told;
      } catch (e) { brainWarn('hallWater', e); }
      return out;
    },
    vbrainPlaceVisits: function (vid, x, y) {
      try {
        var br = ensure(this);
        var p = br && br.places && br.places[vid] ? br.places[vid][x + ',' + y] : null;
        return (p && p.visits) || 0;
      } catch (e) { brainWarn('placeVisits', e); return 0; }
    },
    // THE FAR RECORD'S GROUND (adoption 2026-12-16): a neighbour's people
    // worked the ground around their fire every day of their far record
    // (simVillageDay forages that turf), so an adopted person knows `count`
    // tiles of the ring as walked ground, nearest the fire first (each
    // person their own pick among tiles as near), with what a trip there
    // yields today: the expected haul vbrainForageYield would note at the
    // mean roll, for this person's own knowledge. Returns places noted.
    vbrainKnowTurf: function (vid, cx, cy, ring, count) {
      try {
        if (!vid || cx == null || cy == null) return 0;
        ring = Math.max(0, ring | 0);
        count = count == null ? Infinity : Math.max(0, count | 0);
        var tiles = [];
        for (var dy = -ring; dy <= ring; dy++) for (var dx = -ring; dx <= ring; dx++) {
          if (!dx && !dy) continue;
          var x = cx + dx, y = cy + dy;
          if (x < 0 || x > 8 || y < 0 || y > 8) continue;
          var ter = terrainAt(this, x, y);
          if (!ter) continue;
          var key = vid + '|' + x + ',' + y, h = 2166136261;
          for (var i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
          h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h = (h ^ (h >>> 16)) >>> 0;
          tiles.push({ x: x, y: y, ter: ter, d: Math.max(Math.abs(dx), Math.abs(dy)), h: h });
        }
        tiles.sort(function (a, b) { return (a.d - b.d) || (a.h - b.h); });
        var n = 0, know = forageKnowledge(this, vid);
        for (var j = 0; j < tiles.length && n < count; j++) {
          var t = tiles[j];
          var rich = TERRAIN_RICH[t.ter] != null ? TERRAIN_RICH[t.ter] : 0.9;
          var tile = this.tileAt ? this.tileAt(t.x, t.y) : null;
          if (tile && tile.maxStock > 0) rich *= 0.7 + 0.3 * clamp01((tile.stock || 0) / tile.maxStock);
          if (notePlace(this, vid, t.x, t.y, { forage: Math.max(60, Math.round(400 * rich * know)) })) n++;
        }
        return n;
      } catch (e) { brainWarn('knowTurf', e); return 0; }
    },
    // A teller passes on the best foraging ground they know. The listener's
    // copy is secondhand and fuzzed (distortion is canon, as mapmemTell).
    vbrainTellPlace: function (tellerVid, listenerVid) {
      try {
        if (!tellerVid || !listenerVid || tellerVid === listenerVid) return null;
        var mine = placesOf(this, tellerVid);
        var best = null, bestKey = null;
        for (var k in mine) {
          if (!Object.prototype.hasOwnProperty.call(mine, k)) continue;
          var p = mine[k];
          if (!p || p.src !== 'seen' || p.forage == null) continue;
          if (!best || p.forage > best.forage) { best = p; bestKey = k; }
        }
        if (!best) return null;
        var xy = bestKey.split(',');
        var fuzz = 0.7 + 0.6 * dawnHashRoll(this, listenerVid, 'told:' + tellerVid + ':' + bestKey);
        return notePlace(this, listenerVid, +xy[0], +xy[1], {
          secondhand: true, toldBy: tellerVid, terrain: best.terrain, forage: Math.round(best.forage * fuzz),
        });
      } catch (e) { brainWarn('tellPlace', e); return null; }
    },
    // What a forage trip brings home: the place (terrain, how picked-over
    // the ground is) times what this forager knows how to find. `roll` is
    // the caller's one draw from its own seeded stream. Remembers the result
    // so the next choice of ground can use it.
    vbrainForageYield: function (vid, away, roll, opts) {
      roll = clamp01(Number(roll) || 0);
      var legacy = 200 + Math.floor(roll * 400);
      try { if (this.vbrainDisableSpatial) return legacy; } catch (e) { return legacy; }
      try {
        var x = away && away.nx, y = away && away.ny;
        if (x == null || y == null) return legacy;
        var ter = terrainAt(this, x, y);
        var rich = (ter && TERRAIN_RICH[ter] != null) ? TERRAIN_RICH[ter] : 0.9;
        var tile = this.tileAt ? this.tileAt(x, y) : null;
        if (tile && tile.maxStock > 0) rich *= 0.7 + 0.3 * clamp01((tile.stock || 0) / tile.maxStock);
        var kcal = Math.max(60, Math.round(legacy * rich * forageKnowledge(this, vid)));
        // opts.quiet: a caller that remembers the ground itself, by what it
        // actually gave (foodTripCatch), reads the estimate only.
        if (!(opts && opts.quiet)) notePlace(this, vid, x, y, { forage: kcal });
        return kcal;
      } catch (e) { brainWarn('forageYield', e); return legacy; }
    },
    // What an expedition meets is not a blind draw from the wave pool: a
    // ranger who can read sign follows the beast the village still lacks a
    // kill of, finds again the kinds they have fought, and goes round what
    // is bigger than anything they have faced. With no tracking skill every
    // weight is 1 — the old uniform draw. `roll` is the caller's one draw.
    vbrainExpeditionQuarry: function (vid, pool, roll) {
      if (!pool || !pool.length) return null;
      roll = clamp01(Number(roll) || 0);
      var legacy = pool[Math.min(pool.length - 1, Math.floor(roll * pool.length))];
      try { if (this.vbrainDisableSpatial) return legacy; } catch (e) { return legacy; }
      try {
        var a = this.agencyState ? this.agencyState() : null;
        var skill = clamp01((((a && a.xp && a.xp[vid]) || {}).tracking || 0) / 40);
        if (skill <= 0) return legacy;
        var fought = ((a && a.know && a.know[vid]) || {}).fought || [];
        var topFought = 1;
        var byId = {};
        for (var pi = 0; pi < pool.length; pi++) if (pool[pi]) byId[pool[pi].id] = pool[pi];
        for (var fi = 0; fi < fought.length; fi++) {
          var fm = byId[fought[fi]];
          if (fm && (fm.wave || 1) > topFought) topFought = fm.wave || 1;
        }
        var huntWave = null, seeking = false;
        try {
          var plan = (((this.state || {}).village || {}).winPlan || {})[vid] || null;
          seeking = !!(plan && (plan.stage === 'hunt' || plan.stage === 'standing'));
          if (seeking && typeof this.winPlanNeeds === 'function') huntWave = (this.winPlanNeeds() || {}).huntWave || null;
        } catch (e2) { brainWarn('quarry plan', e2); }
        var party = 0;
        try { party = (this.villagerFightAllies ? (this.villagerFightAllies(vid) || []) : []).length; }
        catch (e3) { brainWarn('quarry party', e3); }
        var gear = gearRead(this, vid);
        var hp = 1;
        try { var hv = (((this.state || {}).village || {}).health || {})[vid]; if (hv != null && isFinite(hv)) hp = clamp01(hv / 100); }
        catch (e4) { brainWarn('quarry hp', e4); }
        // Ready for a hard fight: a party beside them, armed, and whole.
        var ready = party > 0 && gear.armed && hp >= 0.7;
        var ws = [], tot = 0;
        for (var i = 0; i < pool.length; i++) {
          var m = pool[i], w = 1, wave = (m && m.wave) || 1;
          // the kill the village lacks: followed only by a party that is ready
          if (seeking && ready && huntWave != null && wave === huntWave) w *= 1 + 2 * skill;
          // sign they know: found again when ready, given room when not
          if (m && fought.indexOf(m.id) !== -1) w *= ready ? (1 + 0.5 * skill) : (1 - 0.3 * skill);
          // bigger than anything they have faced: a tracker goes round it
          if (wave > topFought + 1 && !ready) w *= 1 - 0.8 * skill;
          // hurt or bare-handed: every hard beast is given room
          if (wave >= 3 && (hp < 0.6 || !gear.armed)) w *= 1 - 0.7 * skill;
          ws.push(w); tot += w;
        }
        var r = roll * tot;
        for (i = 0; i < pool.length; i++) { r -= ws[i]; if (r < 0) return pool[i]; }
        return pool[pool.length - 1];
      } catch (e) { brainWarn('expeditionQuarry', e); return legacy; }
    },
    // ---------- THE ON-GRID TURN: what the commitment means on the camp map ----------
    // npcTakeAction asks this once per turn. It answers with what the
    // villager committed to at dawn, as something that can be acted out on
    // the 9x9 grid: where to walk and what to do there. Emergencies (fear,
    // hunger, exhaustion, sickness) are npcTakeAction's own interrupts and
    // run before this is read. Returns null when there is no live
    // commitment for today (the old drift then applies).
    //   { verb: 'tend'|'work'|'visit'|'rest'|'eat'|'depart'|'watch', cell?, targetVid?, facing?, label }
    vbrainGridIntent: function (vid) {
      try { if (this.vbrainDisableGridIntent) return null; } catch (e) { return null; }
      var c = this.vbrainCommit(vid);
      if (!c || c.day !== dayOf(this)) return null;
      var v = villageOf(this) || {};
      var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      var o = null;
      try { o = this.objOf ? this.objOf(vid) : null; } catch (e) { brainWarn('gridIntent obj', e); }
      var kind = c.kind, task = c.dutyTask || c.assignTask || null;
      if (o && o.state === 'done') return { verb: 'rest', label: 'done for the day' };
      if (kind === 'REST') return { verb: 'rest', label: 'resting' };
      if (kind === 'EAT') return { verb: 'eat', label: 'eating' };
      if (kind === 'VISIT' || kind === 'SEEK' || kind === 'PROPOSE_BOND') {
        var who = (o && o.targetVid) || c.targetVid || null;
        if (who) return { verb: 'visit', targetVid: who, label: kind === 'SEEK' ? 'asking what they know' : 'visiting' };
        return { verb: 'tend', cell: 'fire', label: 'at the fire' };
      }
      if (kind === 'HAVEN_CHORE' || kind === 'GEAR_UP' || kind === 'RAISE_LINK' ||
          ((kind === 'DUTY' || kind === 'ASSIGN') && (task === 'cook' || task === 'tend' || task === 'teach' || task === 'mend' || task === 'garden'))) {
        var chore = (o && o.chore) || c.chore || task || 'fire';
        if (c.winPlanAction === 'gear_up' || c.winPlanAction === 'gear_hold') return { verb: 'work', cell: 'bunk', alt: 'tent', label: 'seeing to their kit' };
        if (chore === 'teach') {
          var pupil = (o && o.targetVid) || null;
          if (pupil) return { verb: 'visit', targetVid: pupil, label: 'teaching' };
          return { verb: 'tend', cell: 'fire', label: 'teaching at the fire' };
        }
        if (chore === 'garden') return { verb: 'work', cell: 'plant', alt: 'bush', label: 'working the garden rows' };
        if (chore === 'repair' || chore === 'mend') return { verb: 'work', cell: 'tent', alt: 'bunk', label: 'mending' };
        if (chore === 'sweep') return { verb: 'work', cell: 'bunk', alt: 'tent', label: 'sweeping out' };
        return { verb: 'tend', cell: 'fire', label: chore === 'cook' ? 'cooking' : 'tending the fire' };
      }
      // Outdoor work: walk to the edge of camp on the side the work lies,
      // ready to go; a patrol walks the edge itself.
      var tx = o && o.tx != null ? o.tx : null, ty = o && o.ty != null ? o.ty : null;
      var facing = null;
      if (tx != null && ty != null && (tx !== hx || ty !== hy)) facing = [Math.sign(tx - hx), Math.sign(ty - hy)];
      if ((kind === 'DUTY' || kind === 'ASSIGN') && task === 'patrol') return { verb: 'watch', facing: facing, label: 'walking the watch' };
      if (kind === 'GUARD') return { verb: 'watch', facing: facing, label: 'on guard' };
      // Asked for wood, stone or deadfall: they come and go from Haven all day.
      if (kind === 'ASSIGN' && (task === 'wood' || task === 'stone' || task === 'deadfall')) return { verb: 'depart', facing: facing, label: 'between loads of ' + task };
      return { verb: 'depart', facing: facing, label: 'heading out' };
    },
    // OVE-36 / Candidate A: after objPick materializes the core lottery kind
    // (preserving chore/facing RNG), rewrite the live objective to the dawn
    // commitment when an aimed override won. No Math.random here.
    vbrainAlignObjective: function (vid, o, hx, hy) {
      if (!o) return o;
      var log = null;
      try { log = this.vbrainLastLog(vid); } catch (e) { log = null; }
      if (!log || !log.override) return o;
      var c = null;
      try { c = this.vbrainCommit(vid); } catch (e) { c = null; }
      if (!c || !c.kind) return o;
      if (c.day != null && c.day !== dayOf(this)) return o;
      // Win-plan holds: hall chore matching the commit (repair/fire/…).
      // Always overwrite chore — core lottery may have drawn a different tag.
      if (c.winPlanAction === 'gear_hold' || c.winPlanAction === 'veteran_guard' ||
          c.winPlanAction === 'party_wait' || c.winPlanAction === 'gear_up') {
        // GEAR UP: the commitment is acted on at once — they go to their
        // own things, the armory, the woodpile (win-plan's winPlanGearUpNow)
        // and spend the day at the bench. Once a day.
        if (c.winPlanAction === 'gear_up') {
          try {
            var brg = ensure(this);
            if (brg) {
              if (!brg.gearUpDay) brg.gearUpDay = {};
              if (brg.gearUpDay[vid] !== dayOf(this) && typeof this.winPlanGearUpNow === 'function') {
                brg.gearUpDay[vid] = dayOf(this);
                this.winPlanGearUpNow(vid);
              }
            }
          } catch (e) { brainWarn('gear up', e); }
        }
        o.kind = 'HAVEN_CHORE';
        o.purpose = 'chore';
        o.indoor = true;
        o.state = 'indoor';
        o.tx = hx; o.ty = hy; o.tightness = 0;
        o.targetVid = null;
        o.companion = null;
        o.chore = c.chore || (c.winPlanAction === 'party_wait' ? 'fire' : 'repair');
        if (c.vgoal) { o.goal = c.vgoal; o.goalLine = c.vgoalLine || null; }
        return o;
      }
      // EXPEDITION (hash or party_launch): kind reads the commit; keep an
      // indoor chore hold so agencyTick can launch without a second lottery.
      if (c.kind === 'EXPEDITION') {
        o.kind = 'EXPEDITION';
        o.purpose = 'chore';
        o.indoor = true;
        o.state = 'indoor';
        o.tx = hx; o.ty = hy; o.tightness = 0;
        if (!o.chore) o.chore = c.chore || 'repair';
        if (c.companion) o.companion = c.companion;
        if (c.vgoal) { o.goal = c.vgoal; o.goalLine = c.vgoalLine || null; }
        return o;
      }
      // DUTY top-score / ASSIGN standing: map task onto a real errand.
      // DUTY never writes assignTask; ASSIGN honors the standing order.
      if (c.kind === 'DUTY' || c.kind === 'ASSIGN') {
        var dutyTask = (c.kind === 'ASSIGN' ? (c.assignTask || c.dutyTask) : c.dutyTask) || null;
        var faceKey = (c.kind === 'ASSIGN' ? 'assign' : 'duty') + '-face-' + dutyTask;
        var distKey = (c.kind === 'ASSIGN' ? 'assign' : 'duty') + '-dist-' + dutyTask;
        var faceOutdoor = function (purpose, partsDefault, kindOverride, lookFor) {
          o.kind = kindOverride || (purpose === 'water' ? 'WATER' : (purpose === 'hunt' ? 'HUNT' : (purpose === 'explore' ? 'EXPLORE' : 'FORAGE')));
          o.purpose = purpose;
          o.indoor = false;
          o.state = 'ready';
          o.targetVid = null;
          o.companion = null;
          o.chore = null;
          if (o.partsLeft == null) o.partsLeft = partsDefault;
          // Keep core outdoor facing when materialize already left home;
          // otherwise plant a hash facing (no Math.random — OVE-36).
          var atHome = (o.tx == null || o.ty == null || (o.tx === hx && o.ty === hy));
          // SPATIAL SENSE: duty work goes to ground this villager knows is
          // good for it (water they have seen, ground they foraged, game
          // they saw), within a duty's short reach.
          var reach = 2;
          try { reach = Math.max(1, Math.min(2, this.npcMaxDist ? this.npcMaxDist(vid) : 2)); } catch (e) { reach = 2; }
          if (purpose === 'explore') { try { reach = Math.max(reach, Math.min(3, this.npcMaxDist ? this.npcMaxDist(vid) : 2)); } catch (e) { brainWarn('duty reach', e); } }
          // Food: as far as they walk for it on a trip of their own (foodStore.js
          // foodReach), asked or not.
          if (purpose === 'forage' && this.workFoodOn && this.workFoodOn()) reach = Math.max(1, this.foodReach(vid, hx, hy));
          // WATER THEY KNOW (w12 2026-12-26): a water duty goes to the nearest
          // water this person knows within the duty's reach, there and back;
          // knowing none, it is a search over the ground they know least.
          o.waterSearch = false;
          if (purpose === 'water' && !lookFor) {
            reach = this.vbrainWaterReach(vid);
            var wk = this.vbrainNearestWater(vid, hx, hy, this.vbrainWaterKnownReach());
            if (wk) { o.tx = wk.x; o.ty = wk.y; o.tightness = Math.max(1, wk.dist); o.partsLeft = 2 * o.tightness; o.where = 'the ' + wk.terrain + ' they know'; return; }
            o.waterSearch = true;
          }
          var spot = this.vbrainSpatialTarget(vid, lookFor || purpose, hx, hy, reach);
          if (spot && o.waterSearch) { o.tx = spot.tx; o.ty = spot.ty; o.tightness = Math.max(1, spot.dist); o.partsLeft = 2 * o.tightness; o.where = 'looking for water'; return; }
          if (spot) {
            o.tx = spot.tx; o.ty = spot.ty; o.tightness = spot.dist; o.where = spot.why || null;
          } else if (atHome) {
            var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
            var di = Math.floor(dawnHashRoll(this, vid, faceKey) * dirs.length) % dirs.length;
            var dist = 1 + Math.floor(dawnHashRoll(this, vid, distKey) * 2);
            o.tx = Math.max(0, Math.min(8, hx + dirs[di][0] * dist));
            o.ty = Math.max(0, Math.min(8, hy + dirs[di][1] * dist));
            if (o.tx === hx && o.ty === hy) o.tx = Math.max(0, Math.min(8, hx + 1));
            o.tightness = dist;
          } else if (o.tightness == null) {
            o.tightness = Math.abs((o.tx || hx) - hx) + Math.abs((o.ty || hy) - hy);
          }
        }.bind(this);
        var faceHaven = function (chore) {
          o.kind = 'HAVEN_CHORE';
          o.purpose = 'chore';
          o.chore = chore || 'fire';
          o.indoor = true;
          o.state = 'indoor';
          o.tx = hx; o.ty = hy; o.tightness = 0;
          o.targetVid = null;
          o.companion = null;
        };
        if (dutyTask === 'forage') {
          faceOutdoor('forage', 3);
          if (c.kind === 'ASSIGN') o.foodRole = 'gather'; // not the hunt or the water they had picked for themselves
        } else if (dutyTask === 'water') {
          faceOutdoor('water', 2);
        } else if (dutyTask === 'cook') {
          faceHaven('cook');
        } else if (dutyTask === 'garden' || dutyTask === 'tend' ||
                   dutyTask === 'teach' || dutyTask === 'mend') {
          // Haven work — DUTY teach (OVE-71) and ASSIGN haven orders share this.
          // gardenKeeper honor stays via gardenKeeperTurn / dutyFeed skip.
          faceHaven(dutyTask === 'tend' ? 'fire' : dutyTask);
        } else if (dutyTask === 'hunt') {
          // SOMEONE ASKED TO HUNT, or who took the hunt on themselves with food
          // short or game seen, goes out as on a hunt of their own, on ground
          // where they saw game (w5 2026-12-25). They used to be sent on the
          // trip back to a beast's ground, which brings no food at all, and the
          // day's asked hunt was then counted as done. That trip is still there
          // for whoever goes back to a fight (objHuntCandidate).
          if (this.workFoodOn && this.workFoodOn()) { faceOutdoor('forage', 3, 'FORAGE', 'hunt'); o.foodRole = 'hunt'; }
          else faceOutdoor('hunt', 3, 'HUNT');
        } else if (c.kind === 'ASSIGN' && dutyTask === 'patrol') {
          // A STANDING PATROL IS THE WATCH (w13 2026-12-18, w5's finding: a
          // patroller sent on an explore trip of their own missed the night
          // patrol, out 3 of the first 8 parts). The patrol is worked from
          // Haven each part (resolveOneAssignment patrol) and its night part
          // is the watch (resolveAssignments nightWatch); it is not a trip.
          faceHaven('watch');
        } else if (dutyTask === 'scout' || dutyTask === 'patrol') {
          faceOutdoor('explore', 3, 'EXPLORE');
        } else if (c.kind === 'ASSIGN' && (dutyTask === 'wood' || dutyTask === 'stone' || dutyTask === 'deadfall')) {
          // What is asked is what they do (the lead 2026-12-24): the wood, the
          // stone or the deadfall takes the day, worked from Haven each part
          // (resolveOneAssignment), as a standing patrol is. They used to do
          // one part of it and then walk a full foraging trip.
          faceHaven(dutyTask);
        } else if (c.kind === 'ASSIGN' && dutyTask === 'fish') {
          faceOutdoor('forage', 3);
          // Asked to fish they go to the water; with the water fished out the
          // day is free and they gather instead.
          var water = this.workFoodOn && this.workFoodOn() && this.fishWaterNear() ? this.foodGround(vid, 'fish', hx, hy) : null;
          if (water) { o.foodRole = 'fish'; o.tx = water.x; o.ty = water.y; o.tightness = Math.max(Math.abs(water.x - hx), Math.abs(water.y - hy)); o.where = 'the water with fish in it'; }
          else o.foodRole = null;
        } else {
          // Unknown dutyTask: keep materialize; commitment still records kind.
          return o;
        }
        // OVE-74: DUTY stamps practiceTask so objective completion can accrue
        // villagerPractice without writing assignTask. ASSIGN keeps practice on
        // resolveOneAssignment — do not stamp, or the same work would double.
        if (c.kind === 'DUTY' && dutyTask) o.practiceTask = dutyTask;
        else if (c.kind === 'ASSIGN') o.practiceTask = null;
        if (c.vgoal) { o.goal = c.vgoal; o.goalLine = c.vgoalLine || null; }
        return o;
      }
      // The garden keeper's standing order: at Haven, in the rows.
      if (c.vbrainSrc === 'garden_keeper') {
        o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.chore = 'garden';
        o.indoor = true; o.state = 'indoor';
        o.tx = hx; o.ty = hy; o.tightness = 0;
        o.targetVid = null; o.companion = null;
        return o;
      }
      // A bond ad that won the dawn: the initiator goes and sees the person.
      // The VISIT arrival is bond-initiation's own entry point — warmth gate
      // and the target's npcInviteDecision still decide there. Asking the
      // scholar, or raising a link, is done at the fire (the daily ticks
      // stage those asks); the villager holds at Haven for it.
      if (c.kind === 'PROPOSE_BOND' || c.kind === 'RAISE_LINK') {
        var toPerson = (c.kind === 'PROPOSE_BOND' && c.bondAct === 'propose' && c.targetVid) ? c.targetVid : null;
        o.companion = null;
        if (toPerson) {
          o.kind = 'VISIT'; o.purpose = 'visit'; o.chore = null;
          o.targetVid = toPerson;
          var tnode = null;
          try { tnode = this.npcNode ? this.npcNode(toPerson) : null; } catch (e) { brainWarn('bond align node', e); }
          if (tnode && (tnode.nx !== hx || tnode.ny !== hy)) {
            o.indoor = false; o.state = 'ready';
            o.tx = tnode.nx; o.ty = tnode.ny;
            o.tightness = Math.abs(tnode.nx - hx) + Math.abs(tnode.ny - hy);
            if (o.partsLeft == null || o.partsLeft < 3) o.partsLeft = 3;
          } else {
            o.indoor = true; o.state = 'indoor';
            o.tx = hx; o.ty = hy; o.tightness = 0; o.partsLeft = 2;
          }
        } else {
          o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.chore = 'fire';
          o.indoor = true; o.state = 'indoor';
          o.tx = hx; o.ty = hy; o.tightness = 0; o.targetVid = null;
        }
        return o;
      }
      // Any other aimed override: kind/purpose follow commit; no new draws.
      o.kind = c.kind;
      if (c.chore) o.chore = c.chore;
      if (c.targetVid) o.targetVid = c.targetVid;
      if (c.companion) o.companion = c.companion;
      if (c.vgoal) { o.goal = c.vgoal; o.goalLine = c.vgoalLine || null; }
      return o;
    },
    // DEPARTURE FITNESS (sim-departfit-b, 2026-11-27): arm + load
    // before launch, ammo-first. At departure, verify each launch
    // member is armed AND each ranged carrier carries ammo > 0. A
    // ranged carrier with 0 ammo first tries to load from the village
    // (villagerPocketAmmo: own stash -> communal pile -> one craft
    // attempt, the existing loader); an unarmed member first tries to
    // gear up (villagerGearUp + villagerStageBow, the departure order
    // startExpedition uses). Still unarmed, or still an unloaded
    // ranged carrier, fails the member. NO HP GATE: HP is not the
    // target (launchfit: median departure HP 85, the <=20 HP Alberto
    // tail 1.2%) — a hurt carrier with a loaded bow passes, a healthy
    // carrier with a dry bow fails. The player (vid === villagerId)
    // manages their own kit through the UI: read-only here, never
    // loaded and never failed by this check. Returns { ok, fails:
    // [{vid, reason}], loaded, checked, holdKind } where holdKind is
    // 'no-ammo' when any fail is an unloaded bow, else 'kit'.
    // Telemetry: village.departFit { checked, loadedByCheck,
    // heldNoAmmo, heldUnarmed } + departFitByVid[vid] (last outcome).
    // The check itself draws no new RNG; the loaders draw exactly as
    // they do today at departure. At most one villagerPocketAmmo call
    // per member per departure (startExpedition still calls it
    // afterwards — a top-up no-op when loaded to cap, a second craft
    // attempt only when the check's craft failed and materials for
    // another batch remain; the driver counts ammo_craft events).
    winPlanDepartFitness: function (vid, members) {
      var self = this;
      var out = { ok: true, fails: [], loaded: 0, checked: 0, holdKind: 'no-ammo' };
      try {
        var v = (self.state && self.state.village) || {};
        v.departFit = v.departFit || {};
        var df = v.departFit;
        df.checked = (df.checked || 0) + 1;
        var list = (members && members.slice) ? members.slice() : [];
        if (!list.length) list = [vid];
        var seen = {};
        var fails = [];
        var loadedByCheck = 0;
        for (var i = 0; i < list.length; i++) {
          var mid = list[i];
          if (!mid || seen[mid]) continue;
          seen[mid] = true;
          out.checked++;
          if (mid === self.villagerId) continue;
          var person = null;
          try { person = self.getPerson ? self.getPerson(mid) : (self.vpOf ? self.vpOf(mid) : null); } catch (e) {}
          if (!person || person.dead) continue;
          var g0 = null;
          try { g0 = gearRead(self, mid); } catch (e) {}
          if (g0 && !g0.armed) {
            try { if (self.villagerGearUp) self.villagerGearUp(mid, true); } catch (e) {}
            try { if (self.villagerStageBow) self.villagerStageBow(mid); } catch (e) {}
            try { g0 = gearRead(self, mid); } catch (e) {}
          }
          if (g0 && !g0.armed) { fails.push({ vid: mid, reason: 'unarmed' }); continue; }
          var need = null;
          try { need = departFitAmmoNeed(self, person); } catch (e) {}
          if (need) {
            var before = departFitCountAmmo(self, person, need);
            if (before <= 0) {
              try { if (self.villagerPocketAmmo) self.villagerPocketAmmo(mid); } catch (e) {}
              var after = departFitCountAmmo(self, person, need);
              if (after > before) loadedByCheck++;
              if (after <= 0) { fails.push({ vid: mid, reason: 'no-ammo', ammo: need }); continue; }
            }
            out.loaded++;
          }
        }
        out.fails = fails;
        out.ok = fails.length === 0;
        var anyAmmo = false;
        for (var f = 0; f < fails.length; f++) if (fails[f].reason === 'no-ammo') anyAmmo = true;
        out.holdKind = anyAmmo ? 'no-ammo' : 'kit';
        df.loadedByCheck = (df.loadedByCheck || 0) + loadedByCheck;
        if (!out.ok) {
          if (anyAmmo) df.heldNoAmmo = (df.heldNoAmmo || 0) + 1;
          else df.heldUnarmed = (df.heldUnarmed || 0) + 1;
        }
        v.departFitByVid = v.departFitByVid || {};
        var day = 0;
        try { day = ((self.state || {}).scholar || {}).day || 0; } catch (e) {}
        v.departFitByVid[vid] = { day: day, ok: out.ok, fails: fails,
          loaded: out.loaded, checked: out.checked, holdKind: out.holdKind };
      } catch (e) {}
      return out;
    },
    // Agency-tick executor: honor today's dawn commitment. No new strategy,
    // no Math.random. A party launch goes through win-plan's one launcher
    // (same launchability checks as the legacy gate, one shared target).
    vbrainExecuteDepart: function (vid, hx, hy, announce) {
      var c = this.vbrainCommit(vid);
      if (!c || c.day !== dayOf(this)) return 'normal';
      if (c.winPlanAction === 'gear_hold' || c.winPlanAction === 'veteran_guard' || c.winPlanAction === 'party_wait' || c.winPlanAction === 'gear_up') {
        // HOLDSPEAK (sim-holdspeak-a, finding #2713): the hold speaks —
        // the reason is the commit's own action (kit / companion /
        // veteran), voiced once per (holder, day) by holdVoice.
        try { holdVoice(this, vid, hx, hy, (c.winPlanAction === 'gear_hold' || c.winPlanAction === 'gear_up') ? 'kit' : (c.winPlanAction === 'veteran_guard' ? 'veteran' : 'companion')); } catch (e) { console.warn('[villager-brain] holdVoice', e); }

        return 'hold';
      }
      if (c.kind !== 'EXPEDITION') return 'normal';
      try {
        var a = this.agencyState ? this.agencyState() : null;
        if (a && a.exped && a.exped[vid]) return 'launch';
      } catch (e) { brainWarn('executeDepart exped', e); }
      if (c.winPlanAction === 'party_launch') {
        var _rs = null;
        try { _rs = (typeof this.winPlanCommitDeadTarget === 'function') ? this.winPlanCommitDeadTarget(vid) : null; } catch (e) {}
        if (_rs === 'expired') return 'normal';
        // HOLDSPEAK (sim-holdspeak-a, finding #2713): the expired-plan
        // hold speaks — the expiry beat already spoke once, but the
        // plan keeps re-bidding daily while no trail arrives; the
        // hold line names the missing trail, once per (holder, day).
        if (_rs === 'held') { try { holdVoice(this, vid, hx, hy, 'no-trail'); } catch (e) {} return 'hold'; }
        // DEPARTURE FITNESS (sim-departfit-b, 2026-11-27): arm + load
        // before launch, ammo-first. The party_launch departure is the
        // win-plan fight launch — verify the holder + companions are
        // armed and every ranged carrier carries ammo before anyone
        // walks out. A carrier still dry after the load attempt holds
        // the whole launch (voiced, once per holder-day); the plan
        // stands and the dawn bid retries tomorrow. Companion2/3
        // join the check exactly when the launch code below would
        // launch them (VETREENGAGE / PARTYSIZE4). No HP gate.
        var _dfMembers = [vid];
        if (c.companion) _dfMembers.push(c.companion);
        var _dfVre = false, _dfPs4 = false;
        try { _dfVre = (typeof process !== 'undefined' && process.env && process.env.VETREENGAGE === '1'); } catch (e2) {}
        // VETSEEK (sim-vetseek-a): companion2 only exists on a
        // vetseek-stamped candidate; fitness judges the trio.
        try { if (!_dfVre && typeof process !== 'undefined' && process.env && process.env.VETSEEK === '1') _dfVre = true; } catch (e2) {}
        try { _dfPs4 = (typeof process !== 'undefined' && process.env && process.env.PARTYSIZE4 === '1'); } catch (e2) {}
        if (_dfVre && c.companion2) _dfMembers.push(c.companion2);
        if (_dfPs4 && c.companion3) _dfMembers.push(c.companion3);
        var _df = null;
        try { _df = (typeof this.winPlanDepartFitness === 'function') ? this.winPlanDepartFitness(vid, _dfMembers) : null; } catch (e) {}
        if (_df && !_df.ok) {
          try { holdVoice(this, vid, hx, hy, _df.holdKind || 'no-ammo'); } catch (e) {}
          return 'hold';
        }

        var went = false;
        try {
          if (typeof this.winPlanLaunchParty === 'function') {
            went = !!this.winPlanLaunchParty(vid, hx, hy, announce, c.companion || null, c);
          }
        } catch (e) { brainWarn('executeDepart party', e); went = false; }
        // Not launchable right now (companion hurt, gone, or unarmed): they
        // hold at Haven for the party rather than walk out alone.
        if (!went) holdVoice(this, vid, hx, hy, holdBlockKind(this, vid));
        return went ? 'launch' : 'hold';

      }
      if (typeof this.startExpedition === 'function') {
        this.startExpedition(vid, hx, hy, announce, null);
        return 'launch';
      }
      return 'normal';
    },
  };
  Object.assign(G, methods);
})();
