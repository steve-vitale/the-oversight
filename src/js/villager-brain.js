// @ontology
// system: villager-brain
// description: One dawn scoring entry for Haven villagers — candidates feed, one pass picks, a log explains every pick. Phase-1 coherence only; IAUS product-of-curves arithmetic stays deferred pending Steve review.
// provides:
//   - vbrainScorePick(vid, cands, opts)
//   - vbrainLogGate(vid, kind, gateId, detail)
//   - vbrainFeedExtras(vid, cands, hx, hy)
//   - vbrainAlignObjective(vid, o, hx, hy)
//   - vbrainCommit(vid)
//   - vbrainMarkPerception(vid, reason)
//   - vbrainShouldRefresh(vid, opts)
//   - vbrainLastLog(vid)
//   - vbrainLogs()
//   - vbrainExecuteDepart(vid, hx, hy, announce)
//   - winPlanDepartFitness(vid, members)
//   - vbrainOwnsDawn()
//   - dutyFeedCands(vid)
//   - assignFeedCand(vid)
// rules:
//   - vbrain_one_dawn_entry: every dawn lead pick (gate or lottery) is recorded through this module so one log explains the choice (code: vbrainScorePick, vbrainLogGate)
//   - vbrain_legacy_weights: phase 1 keeps existing additive candidate weights and the weighted lottery; it does NOT ship the product-of-curves formula from VILLAGER-BRAIN.md (code: vbrainScorePick)
//   - vbrain_feeders_not_deciders: goals bias, win-plan stage intents, EXPEDITION, bond/link social ads, and duty ads from believed needs feed candidates here; agency chance-rolls and win-plan re-decides stop owning the day when this module is loaded (code: vbrainFeedExtras, vbrainExecuteDepart)
//   - vbrain_departure_fitness: a win-plan party launch checks arm + ammo before anyone walks out — a ranged carrier with no ammo tries to load first, and a carrier still dry holds the launch, voiced (code: winPlanDepartFitness, vbrainExecuteDepart)
//   - vbrain_bond_candidates: PROPOSE_BOND / RAISE_LINK from bondFeedCands enter the dawn extras list so the initiator's scorer weighs them; warmth gate and npcInviteDecision stay in bond-initiation (code: vbrainFeedExtras, VILLAGER-BRAIN Phase 4)
//   - vbrain_duty_candidates: unassigned villagers get DUTY ads from believed village needs (objResourceBelief → forage/cook/water) and combat/social/explore opportunity (heard danger → patrol, known prey/pantry → hunt, teachable knowledge → teach, unmapped haven ring → scout); player/convo assignTask stays a binding commitment — assigned people get no competing duty ads (code: dutyFeedCands, vbrainFeedExtras, VILLAGER-BRAIN Phase 6)
//   - vbrain_duty_pick: when a DUTY extra is top-scoring vs the core lottery pick, it becomes the dawn commitment (duty_top_score); align maps forage/water/cook/hunt/patrol/teach/scout to real objectives — never calls assignTask (code: vbrainScorePick, vbrainAlignObjective, VILLAGER-BRAIN Phase 6)
//   - vbrain_duty_respects_garden_keeper: standing village.gardenKeeper gets no DUTY ads and cannot duty_top_score override — caretaker order stays at Haven (code: dutyFeedCands, vbrainScorePick)
//   - vbrain_duty_combat_social: hunt/patrol/teach/scout DUTY ads honor vbrainDisableCombatSocialDuty failing control; same duty_top_score / gardenKeeper / assign_standing seams as survival DUTY (code: dutyFeedCands, VILLAGER-BRAIN Phase 6)
//   - vbrain_assign_standing: obeyed standing assignTask / conversation orders feed as ASSIGN extras and win the dawn commitment (assign_standing); scorer honors the order — not a parallel decider; obedience gate unchanged (code: assignFeedCand, vbrainScorePick, vbrainAlignObjective, VILLAGER-BRAIN Phase 6)
//   - vbrain_commitment: the dawn pick writes a commitment record the same day so midday agency honors it instead of rolling again (code: vbrainScorePick, vbrainCommit)
//   - vbrain_materialize_matches_commit: when an aimed override wins, objPick aligns the live objective kind to the commitment after core chore/facing draws (code: vbrainAlignObjective)
//   - vbrain_midday_event_only: mid-day idle/done refresh runs only when commit day/part is stale or a perception flag fired; dawn still force-refreshes (code: vbrainShouldRefresh, vbrainMarkPerception)
//   - vbrain_chain_safe: missing feeders fail silent; agency falls back to the old chance roll only when vbrainOwnsDawn is absent (code: vbrainFeedExtras)
// consumes:
//   - npcRangeProfile, npcMaxDist, agencyState (villager-agency.js)
//   - winPlanOf, winPlanHavenTick (win-plan.js) — optional feeders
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
 * brain..." docs/VILLAGER-BRAIN.md is the contract. Its product-of-curves
 * scoring formula is marked for review — this module implements coherence
 * (one dawn entry + explanatory log + feeder demotion), not that arithmetic.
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
    if (!v.vbrain.stats) v.vbrain.stats = { picks: 0, gates: 0, expeditions: 0, winPlan: 0 };
    return v.vbrain;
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
  // PROFILEGATE4 env gate (sim-profilegate-b, findings #2638/#2605):
  // the scoped profile-gate relaxation is OFF unless the process env
  // carries PROFILEGATE4=1 (node sims only; in the browser process
  // is undefined, so the lever is off). Scoped: the gate opens only
  // for a holder whose plan targets wave 4+ (plan.needWave >= 4) —
  // see profilegate4OpenFor below. Do NOT confuse with PROFILEGATE=1
  // (the unscoped parent lever, reverted NO-GO on B3).
  function profilegate4On() {
    try { return typeof process !== 'undefined' && process.env && process.env.PROFILEGATE4 === '1'; } catch (e) { return false; }
  }

  // PROFILEGATE4 scope: the profile gate opens only when the holder's
  // own plan has needWave >= 4 (the VETREENGAGE / PARTYSIZE4 idiom).
  // No plan, or a wave-3 plan, keeps the old gate — the safe default.
  // Pure read: never writes, never rolls RNG.
  function profilegate4OpenFor(self, vid) {
    try {
      if (!profilegate4On()) return false;
      var vv = self.state && self.state.village;
      var plan = (vv && vv.winPlan) ? vv.winPlan[vid] : null;
      return !!(plan && ((plan.needWave | 0) >= 4));
    } catch (e) { return false; }
  }

  // HOLDERLAUNCH (sim-holderlaunch-b): env gate + equipped tier>1
  // read, duplicated from companion-score.js (the PROFILEGATE4
  // duplication pattern). When on, findCompanion's wanderer/explorer
  // profile gate is waived for a villager visibly carrying an
  // equipped tier>1 weapon at haven — the village asks the
  // blade-carrier to walk even if they usually stay home. Every
  // other eligibility gate (trust, node, engaged, away, exped)
  // stands. Off = gate exactly as before, byte-identical.
  function holderlaunchOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.HOLDERLAUNCH === '1'; } catch (e) { return false; }
  }
  function holderlaunchHolder(self, vid) {
    try {
      var p = null;
      try { p = self.getPerson ? self.getPerson(vid) : null; } catch (e) {}
      if (!p) { try { p = self.vpOf ? self.vpOf(vid) : null; } catch (e) {} }
      if (!p || p.dead || !p.equipped) return false;
      var items = (self.data && self.data.items) || [];
      var slots = ['melee', 'ranged'];
      for (var i = 0; i < slots.length; i++) {
        var e = p.equipped[slots[i]];
        var iid = e && (e.itemId || e.id);
        if (!iid) continue;
        for (var j = 0; j < items.length; j++) {
          var d = items[j];
          if (d && d.id === iid) {
            if (d.weapon && ((d.tier || d.lootTier || 1) > 1)) return true;
            break;
          }
        }
      }
    } catch (e) {}
    return false;
  }

  // Party-path companion pick: eligibility stays local; ranking is the
  // shared companionScore (OVE-54). Do not fold bond-candidate ads here.
  function findCompanion(self, vid, hx, hy) {
    try {
      var v = villageOf(self);
      if (!v) return null;
      var roster = v.roster || [];
      var trust = v.trust || {};
      var away = v.away || {};
      var elig = [];
      for (var i = 0; i < roster.length; i++) {
        var cid = roster[i];
        if (!cid || cid === vid || cid === self.villagerId) continue;
        try { var p = self.getPerson ? self.getPerson(cid) : null; if (p && p.dead) continue; } catch (e) {}
        if (away[cid]) continue;
        if (((trust[cid] === undefined) ? 10 : trust[cid]) < 15) continue;
        try {
          var n = self.npcNode ? self.npcNode(cid) : null;
          if (!n || n.nx !== hx || n.ny !== hy) continue;
        } catch (e) { continue; }
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        var prof = null;
        try { prof = self.npcRangeProfile ? self.npcRangeProfile(cid) : null; } catch (e) {}
        if (!profilegate4OpenFor(self, vid) && prof !== 'wanderer' && prof !== 'explorer'
            && !(holderlaunchOn() && holderlaunchHolder(self, cid))) continue;
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        elig.push(cid);
      }
      if (!elig.length) return null;
      try {
        if (self.companionRank) {
          var ranked = self.companionRank(vid, elig, { context: 'party' });
          return (ranked[0] && ranked[0].id) || null;
        }
      } catch (e) {}
      return elig[0];
    } catch (e) {}
    return null;
  }
  function hasKillWaveAtLeast(self, vid, w) {
    try {
      var ks = ((self.state && self.state.waveKillLog) || []).filter(function (e) { return e && e.by === vid; });
      for (var i = 0; i < ks.length; i++) if ((ks[i].w | 0) >= w) return true;
    } catch (e) {}
    return false;
  }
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
  // Win-plan stage intents as candidates. Same stage reads as winPlanDepart,
  // but they bid in the dawn pass instead of re-deciding at agencyTick.
  // Read-only: never seed a plan here (winPlanOf / HavenTick would engage
  // villagers the feeder merely inspects). Stage advances stay in agencyTick.
  function winPlanCands(self, vid, hx, hy) {
    var out = [];
    try {
      var plan = null;
      try {
        var vv = self.state && self.state.village;
        plan = (vv && vv.winPlan) ? vv.winPlan[vid] : null;
      } catch (e) {}
      if (!plan || !plan.stage) return out;
      var stage = plan.stage;
      var gear = gearRead(self, vid);
      if (stage === 'gear' && !gear.armed && !gear.armored) {
        out.push({
          kind: 'HAVEN_CHORE', w: 6.0, chore: 'repair',
          vbrainSrc: 'win_plan', winPlanAction: 'gear_hold',
          considerations: [
            { id: 'win_plan_stage', raw: 1, note: 'gear' },
            { id: 'unarmed', raw: 1, note: 'hold for kit' },
          ],
        });
        return out;
      }
      var companion = findCompanion(self, vid, hx, hy);
      if (stage === 'table' && hasKillWaveAtLeast(self, vid, 4) && !companion) {
        out.push({
          kind: 'HAVEN_CHORE', w: 5.5, chore: 'repair',
          vbrainSrc: 'win_plan', winPlanAction: 'veteran_guard',
          considerations: [
            { id: 'win_plan_stage', raw: 1, note: 'table' },
            { id: 'veteran', raw: 1, note: 'no party yet' },
          ],
        });
        return out;
      }
      if ((stage === 'party' || stage === 'hunt' || stage === 'standing' || stage === 'table') && companion) {
        var cand = {
          kind: 'EXPEDITION', w: 5.0, companion: companion,
          vbrainSrc: 'win_plan', winPlanAction: 'party_launch',
          considerations: [
            { id: 'win_plan_stage', raw: 1, note: stage },
            { id: 'companion', raw: 1, note: String(companion) },
          ],
        };
        // VETREENGAGE (sim-vetreengage-a): a second companion for wave-4-target
        // plans, so the launch can go out as a trio. Pure read — the
        // pick gears nobody and writes nothing; launch-time gates in
        // the depart mirror decide whether the second companion can go.
        // Env-gated: no second companion is picked unless VETREENGAGE=1.
        var _vreC2 = false;
        try { _vreC2 = (typeof process !== 'undefined' && process.env && process.env.VETREENGAGE === '1'); } catch (e2) {}
        // VETSEEK (sim-vetseek-a): a vetseek-stamped wave-4 plan
        // also picks a second companion — the trio is the party
        // the fight gate demands. Stamped plans only.
        try { if (!_vreC2 && plan && plan.vetseek && typeof process !== 'undefined' && process.env && process.env.VETSEEK === '1') _vreC2 = true; } catch (e2) {}
        try {
          if (_vreC2 && plan && (plan.needWave | 0) >= 4 && typeof self.winPlanSecondCompanion === 'function') {
            var c2 = self.winPlanSecondCompanion(vid, hx, hy, companion);
            if (c2) cand.companion2 = c2;
          }
        } catch (e) {}
        // PARTYSIZE4 (sim-partysize4-b): a third companion for
        // wave-4-target plans, so the launch can go out as a party
        // of four. Pure read — the pick gears nobody and writes
        // nothing; launch-time gates in the depart mirror decide
        // whether the third companion can go. Env-gated: no third
        // companion is picked unless PARTYSIZE4=1 (and the pick
        // itself re-checks needWave + the wave-4 unlock). Only when
        // a second companion was picked: no 4th without a 3rd.
        var _ps4C3 = false;
        try { _ps4C3 = (typeof process !== 'undefined' && process.env && process.env.PARTYSIZE4 === '1'); } catch (e2) {}
        try {
          if (_ps4C3 && c2 && plan && (plan.needWave | 0) >= 4 && typeof self.winPlanThirdCompanion === 'function') {
            var c3 = self.winPlanThirdCompanion(vid, hx, hy, companion, c2);
            if (c3) cand.companion3 = c3;
          }
        } catch (e) {}
        out.push(cand);
      } else if (stage === 'party' && !companion) {
        out.push({
          kind: 'HAVEN_CHORE', w: 4.0, chore: 'fire',
          vbrainSrc: 'win_plan', winPlanAction: 'party_wait',
          considerations: [
            { id: 'win_plan_stage', raw: 1, note: 'party' },
            { id: 'waiting_companion', raw: 1, note: 'none at haven' },
          ],
        });
      }
    } catch (e) {}
    return out;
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
      // ~0.09 / 0.045 per daytime agency tick × ~3 parts, diluted into the
      // dawn lottery so explorers occasionally range without owning forage.
      var w = (prof === 'explorer' ? 0.55 : 0.28);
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
  function dutyKnownPrey(self) {
    // Village carcass ledger (hunt-duty resolve) OR player/shared animal depth
    // in codex.animals (_noteAnimalDepth / encounters / tasting). OVE-78: the
    // village-only read chicken-egged known_prey — codex often had L≥1 while
    // village.animals stayed empty, so hunt ads stayed soft pantry_protein.
    try {
      var animals = (((self.state || {}).village || {}).animals) || {};
      for (var aid in animals) {
        if (!Object.prototype.hasOwnProperty.call(animals, aid)) continue;
        var row = animals[aid];
        if (row && (row.level || 0) >= 1) return true;
      }
    } catch (e) {}
    try {
      var codex = (((self.state || {}).codex || {}).animals) || {};
      for (var cid in codex) {
        if (!Object.prototype.hasOwnProperty.call(codex, cid)) continue;
        var crow = codex[cid];
        if (crow && (crow.level || 0) >= 1) return true;
      }
    } catch (e2) {}
    return false;
  }
  function dutyTeachOpportunity(self, vid) {
    var known = [];
    try { known = self.plantsKnownBy ? (self.plantsKnownBy(vid) || []) : []; } catch (e) { known = []; }
    var vp = null;
    try { vp = self.vpOf ? self.vpOf(vid) : null; } catch (e) { vp = null; }
    var knowsTrap = !!(vp && (vp.knowsSnare || vp.knowsPit));
    if ((!known || !known.length) && !knowsTrap) return false;
    var roster = ((((self.state || {}).village || {}).roster) || []);
    for (var i = 0; i < roster.length; i++) {
      var rid = roster[i];
      if (!rid || rid === vid) continue;
      try { if (rid === self.villagerId) continue; } catch (e) {}
      var other = [];
      try { other = self.plantsKnownBy ? (self.plantsKnownBy(rid) || []) : []; } catch (e) { other = []; }
      for (var j = 0; j < known.length; j++) {
        if (other.indexOf(known[j]) === -1) return true;
      }
      if (knowsTrap) {
        var ovp = null;
        try { ovp = self.vpOf ? self.vpOf(rid) : null; } catch (e) { ovp = null; }
        if (ovp) {
          if (vp.knowsSnare && !ovp.knowsSnare) return true;
          if (vp.knowsPit && !ovp.knowsPit) return true;
        } else {
          return true;
        }
      }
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
    // Standing garden caretaker — keep them at Haven; DUTY must not pull them.
    try {
      var gk = ((self.state || {}).village || {}).gardenKeeper;
      if (gk && gk === vid) return out;
    } catch (e) {}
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
      var preyKnown = dutyKnownPrey(self);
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
    if (!asg || !asg.task || asg.task === 'rest') return null;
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
  function annotateCand(c) {
    var considerations = (c.considerations || []).slice();
    considerations.unshift({
      id: 'base_weight',
      raw: Math.round((c.w || 0) * 1000) / 1000,
      note: 'legacy additive weight',
    });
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
      score: Math.round((c.w || 0) * 1000) / 1000,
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
        core = ' has the kills for the table, but no one to walk out with yet';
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
      for (var i = br.logs.length - 1; i >= 0; i--) {
        if (br.logs[i] && br.logs[i].vid === vid) return br.logs[i];
      }
      return null;
    },
    vbrainLogs: function () {
      var br = ensure(this);
      return (br && br.logs) ? br.logs.slice() : [];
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
      try { if (this.vbrainDisableExtras) return cands; } catch (e) {}
      var wp = winPlanCands(this, vid, hx, hy);
      for (var i = 0; i < wp.length; i++) cands.push(wp[i]);
      var hasExped = false;
      for (var j = 0; j < cands.length; j++) if (cands[j].kind === 'EXPEDITION') { hasExped = true; break; }
      if (!hasExped) {
        var ex = expeditionCand(this, vid, hx, hy);
        if (ex) cands.push(ex);
      }
      // Phase 4 social: PROPOSE_BOND / RAISE_LINK as scored extras.
      try {
        if (typeof this.bondFeedCands === 'function' && !this.vbrainDisableBondCands) {
          var bondCands = this.bondFeedCands(vid) || [];
          for (var bi = 0; bi < bondCands.length; bi++) cands.push(bondCands[bi]);
        }
      } catch (e) {}
      // Phase 6 roles: DUTY ads from believed pantry/cistern needs.
      try {
        if (!this.vbrainDisableDutyCands) {
          var dutyCands = dutyFeedCandsFor(this, vid) || [];
          for (var di = 0; di < dutyCands.length; di++) cands.push(dutyCands[di]);
        }
      } catch (e) {}
      // Phase 6: standing assignTask as a binding ASSIGN feeder.
      try {
        if (!this.vbrainDisableAssignCands) {
          var assignCand = assignFeedCandFor(this, vid);
          if (assignCand) cands.push(assignCand);
        }
      } catch (e) {}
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
    // THE dawn scoring entry. Core candidates (no vbrainSrc) use the legacy
    // additive weighted lottery — same arithmetic as pre-brain objPick, same
    // RNG draws. Extras (win-plan / EXPEDITION) are scored into the log and
    // may override without consuming Math.random (hash roll / priority).
    // Product-of-curves IAUS formula is intentionally NOT used (for review).
    vbrainScorePick: function (vid, cands, opts) {
      opts = opts || {};
      var list = cands || [];
      var core = [];
      var extras = [];
      var i;
      for (i = 0; i < list.length; i++) {
        if (list[i] && list[i].vbrainSrc) extras.push(list[i]);
        else core.push(list[i]);
      }
      var annotated = [];
      var coreTot = 0;
      for (i = 0; i < core.length; i++) {
        var ac = annotateCand(core[i]);
        annotated.push(ac);
        if (ac.score > 0) coreTot += ac.score;
      }
      for (i = 0; i < extras.length; i++) annotated.push(annotateCand(extras[i]));

      var chosen = core.length ? core[core.length - 1] : null;
      if (coreTot > 0 && core.length) {
        var rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
        var r = rng() * coreTot;
        for (i = 0; i < core.length; i++) {
          r -= (core[i].w || 0);
          if (r <= 0) { chosen = core[i]; break; }
        }
      }
      var coreKind = chosen ? chosen.kind : null;
      var override = null;
      var overrideReason = null;
      // Win-plan holds / party launches outrank the soft lottery when live.
      for (i = 0; i < extras.length; i++) {
        var exi = extras[i];
        if (exi.winPlanAction === 'gear_hold' || exi.winPlanAction === 'veteran_guard' ||
            exi.winPlanAction === 'party_wait' || exi.winPlanAction === 'party_launch') {
          override = exi; overrideReason = 'win_plan:' + exi.winPlanAction; break;
        }
      }
      // Phase 6: standing assignTask is a binding commitment the scorer
      // honors (hard inertia) — outranks soft DUTY ads / expedition hash.
      // Win-plan holds/launches still outrank (table path). Materialize stays
      // core (OVE-36); align maps assignTask onto a real objective. Seam:
      // vbrainDisableAssignPick strips the pick hook (ASSIGN still scores).
      if (!override) {
        try {
          if (!this.vbrainDisableAssignPick) {
            for (i = 0; i < extras.length; i++) {
              if (!extras[i] || extras[i].kind !== 'ASSIGN') continue;
              override = extras[i];
              overrideReason = 'assign_standing';
              break;
            }
          }
        } catch (e) {}
      }
      // Phase 6: DUTY extras compete by score. When the best DUTY weight beats
      // or ties the core lottery pick, it wins the commitment (no Math.random;
      // core stream untouched). Does not call assignTask — align maps the
      // dutyTask onto a real objective the person will pursue. Standing
      // gardenKeeper never overrides (same honor as dutyFeedCands). Seams:
      // vbrainDisableDutyPick strips the pick hook (ads still score).
      if (!override) {
        try {
          if (!this.vbrainDisableDutyPick) {
            var isGardenKeeper = false;
            try {
              var gkPick = ((this.state || {}).village || {}).gardenKeeper;
              isGardenKeeper = !!(gkPick && gkPick === vid);
            } catch (eGk) { isGardenKeeper = false; }
            if (!isGardenKeeper) {
              var bestDuty = null;
              for (i = 0; i < extras.length; i++) {
                if (!extras[i] || extras[i].kind !== 'DUTY') continue;
                if (!bestDuty || (extras[i].w || 0) > (bestDuty.w || 0)) bestDuty = extras[i];
              }
              var coreW = chosen ? (chosen.w || 0) : 0;
              if (bestDuty && (bestDuty.w || 0) >= coreW) {
                override = bestDuty;
                overrideReason = 'duty_top_score';
              }
            }
          }
        } catch (e) {}
      }
      // Soft EXPEDITION: only when the core pick would keep them home, so the
      // ranging brain replaces hall time rather than stealing forage/water.
      // Hash roll — no Math.random — keeps the core lottery stream intact.
      if (!override) {
        for (i = 0; i < extras.length; i++) {
          if (extras[i].kind !== 'EXPEDITION') continue;
          var indoorCore = coreKind === 'HAVEN_CHORE' || coreKind === 'REST' ||
            coreKind === 'EAT' || coreKind === 'SEEK';
          if (!indoorCore) break;
          var chance = Math.min(0.95, (extras[i].w || 0) / 2); // w~0.55 → ~0.275
          if (dawnHashRoll(this, vid, 'exped') < chance) {
            override = extras[i];
            overrideReason = 'expedition_hash';
          }
          break;
        }
      }
      // Return the CORE pick so objPick still runs chore/facing draws on the
      // legacy lottery kind (panel byte-stability). Commitment + log carry the
      // aimed override; objPick calls vbrainAlignObjective afterward so the
      // live objective kind matches the commit without extra Math.random.
      var materialize = chosen;
      var logged = override || chosen;
      var chosenAnn = logged ? annotateCand(logged) : null;

      var entry = {
        day: dayOf(this),
        part: partOf(this),
        vid: vid,
        mode: 'lottery',
        pick: logged ? logged.kind : null,
        total: Math.round(coreTot * 1000) / 1000,
        candidates: annotated,
        pickScore: chosenAnn ? chosenAnn.score : 0,
        pickSrc: logged ? (logged.vbrainSrc || logged.vgoal || 'objectives') : null,
        winPlanAction: logged ? (logged.winPlanAction || null) : null,
        override: overrideReason,
        corePick: coreKind,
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
      if (logged && !deferNoTick) writeCommit(this, vid, Object.assign({}, logged, { score: chosenAnn ? chosenAnn.score : logged.w }), entry);
      if (deferNoTick) {
        try {
          var _ntBr = ensure(this);
          if (_ntBr && _ntBr.commit) delete _ntBr.commit[vid];
        } catch (e) {}
      }
      return materialize;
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
          c.winPlanAction === 'party_wait') {
        o.kind = c.kind || 'HAVEN_CHORE';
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
        var faceOutdoor = function (purpose, partsDefault, kindOverride) {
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
          if (atHome) {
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
          faceOutdoor('hunt', 3, 'HUNT');
        } else if (dutyTask === 'scout' || dutyTask === 'patrol') {
          faceOutdoor('explore', 3, 'EXPLORE');
        } else if (c.kind === 'ASSIGN' && (dutyTask === 'wood' || dutyTask === 'stone' ||
                   dutyTask === 'deadfall' || dutyTask === 'fish')) {
          faceOutdoor('forage', 3);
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
    // Agency-tick executor: honor today's dawn commitment. No new strategy.
    vbrainExecuteDepart: function (vid, hx, hy, announce) {
      var c = this.vbrainCommit(vid);
      if (!c || c.day !== dayOf(this)) return 'normal';
      if (c.winPlanAction === 'gear_hold' || c.winPlanAction === 'veteran_guard' || c.winPlanAction === 'party_wait') {
        // HOLDSPEAK (sim-holdspeak-a, finding #2713): the hold speaks —
        // the reason is the commit's own action (kit / companion /
        // veteran), voiced once per (holder, day) by holdVoice.
        try { holdVoice(this, vid, hx, hy, c.winPlanAction === 'gear_hold' ? 'kit' : (c.winPlanAction === 'veteran_guard' ? 'veteran' : 'companion')); } catch (e) {}
        return 'hold';
      }
      if (c.kind !== 'EXPEDITION') return 'normal';
      try {
        var a = this.agencyState ? this.agencyState() : null;
        if (a && a.exped && a.exped[vid]) return 'launch';
      } catch (e) {}
      var opts = null;
      if (c.winPlanAction === 'party_launch' && c.companion && typeof this.startExpedition === 'function') {
        // PLANRESEED (sim-reseed-b, finding #2626): the commit-time
        // dead-target check — the committed party launch is the
        // departure that fires in sims, so the check lives here, not
        // in the dawn bid. A dead target is re-seeded from rumors
        // the holder has heard (the launch proceeds on the new
        // target) or the plan expires ('normal' — the day proceeds);
        // an expired plan holds ('hold') until a rumor or a lived
        // fight re-seeds it. Runs before any startExpedition below.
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
        // Mirror winPlanDepart's shared-target party launch, owned by the
        // dawn commitment rather than a midday re-decide.
        var tx = null, ty = null, dur = 0;
        try {
          var plan = this.winPlanOf ? this.winPlanOf(vid) : null;
          if (plan && plan.node) { tx = plan.node.nx; ty = plan.node.ny; }
        } catch (e) {}
        if (tx == null) {
          var maxD = 3;
          try { maxD = this.npcMaxDist ? this.npcMaxDist(vid) : 3; } catch (e) {}
          var dist = 1 + Math.floor(Math.random() * Math.max(1, maxD));
          var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
          var d = dirs[Math.floor(Math.random() * dirs.length)];
          tx = Math.max(0, Math.min(8, hx + d[0] * dist));
          ty = Math.max(0, Math.min(8, hy + d[1] * dist));
        }
        dur = 8 + Math.floor(Math.random() * 13);
        // MEETSUPPLY (sim-meetsupply-a): a w5seek deed party
        // ranges toward the freshest Producer sign the village
        // was actually told about, overriding the blind target
        // AFTER the old draws. No usable sign = exact old.
        var _meetAim = null;
        try { _meetAim = this.winPlanMeetAim ? this.winPlanMeetAim(vid, hx, hy, [vid, c.companion, c.companion2, c.companion3]) : null; } catch (e) {}
        if (_meetAim && _meetAim.sign) { tx = _meetAim.sign.x; ty = _meetAim.sign.y; }
        opts = { tx: tx, ty: ty, duration: dur };
        this.startExpedition(vid, hx, hy, announce, opts);
        try {
          var a2 = this.agencyState ? this.agencyState() : null;
          if (!a2 || !a2.exped[vid]) {
            // HOMEBODY HANDOFF (sim-homebody-a, findings #2498/#2568):
            // a range-0 holder's wave-4+ plan moves to a walkable
            // companion who leads the party out; the homebody never
            // walks (finding #1409). If no walker can depart, the
            // hold stands.
            try {
              if (typeof this.winPlanHomebodyHandoff === 'function') {
                var _hb = this.winPlanHomebodyHandoff(vid, hx, hy, announce, opts, c, false);
                if (_hb === 'launch') return 'launch';
              }
            } catch (e2) {}
            // HOLDSPEAK (sim-holdspeak-a, finding #2713): the holder
            // could not walk out and no walking companion could take
            // the plan — the hold speaks its real block (sick / hurt
            // / cannot-walk, read purely by holdBlockKind; the heal
            // check is never re-called), once per (holder, day).
            try { holdVoice(this, vid, hx, hy, holdBlockKind(this, vid)); } catch (e2) {}
            return 'hold';
          }
        } catch (e) {}
        this.startExpedition(c.companion, hx, hy, false, opts);
        // COMPANIONGUARD (sim-companionguard-b): verify the companion
        // actually left before recording them — a skipped companion
        // (already out on their own trip) keeps that trip, and the
        // plan record must stay honest: `launched` lists only
        // villagers whose expedition record exists after the call.
        // This also closes the pre-existing mirror gap for
        // sick/hurt-blocked companions (same code path, same lie,
        // same fix). The inviter still advances to 'hunt' with the
        // honest party (possibly solo).
        var launched = [];
        try {
          var a2c = this.agencyState ? this.agencyState() : null;
          if (a2c && a2c.exped && a2c.exped[c.companion]) launched.push(c.companion);
        } catch (e) {}
        // VETREENGAGE (sim-vetreengage-a): launch the second companion on the
        // same shared target when the dawn candidate carried one. Only
        // a started expedition counts — a blocked second companion
        // falls back to a pair launch, never a solo inviter.
        // Env-gated: the second companion launches only when VETREENGAGE=1.
        var _vreC2m = false;
        try { _vreC2m = (typeof process !== 'undefined' && process.env && process.env.VETREENGAGE === '1'); } catch (e2) {}
        // VETSEEK (sim-vetseek-a): launch the vetseek trio's
        // second companion (candidate was stamp-gated at dawn).
        try { if (!_vreC2m && typeof process !== 'undefined' && process.env && process.env.VETSEEK === '1') _vreC2m = true; } catch (e2) {}
        if (_vreC2m && c.companion2) {
          this.startExpedition(c.companion2, hx, hy, false, opts);
          var ok2 = false;
          try {
            var a3 = this.agencyState ? this.agencyState() : null;
            ok2 = !!(a3 && a3.exped && a3.exped[c.companion2]);
          } catch (e) {}
          if (ok2) launched.push(c.companion2);
        }
        // PARTYSIZE4 (sim-partysize4-b): launch the third companion on
        // the same shared target when the dawn candidate carried one.
        // Only a started expedition counts — a blocked third companion
        // falls back to a trio launch, never a solo inviter.
        // Env-gated: the third companion launches only when PARTYSIZE4=1.
        var _ps4C3m = false;
        try { _ps4C3m = (typeof process !== 'undefined' && process.env && process.env.PARTYSIZE4 === '1'); } catch (e2) {}
        if (_ps4C3m && c.companion3) {
          this.startExpedition(c.companion3, hx, hy, false, opts);
          var ok3 = false;
          try {
            var a4 = this.agencyState ? this.agencyState() : null;
            ok3 = !!(a4 && a4.exped && a4.exped[c.companion3]);
          } catch (e) {}
          if (ok3) launched.push(c.companion3);
        }
        // PINQUAD (sim-pinquaddoor-b, finding #2619): a launched quad
        // travels as a unit — pin the party on every member's
        // expedition record so the sense + the door read the launch,
        // not the overnight churn. Mirrors the winPlanDepart call
        // above; only a full quad pins. Gated inside pinQuadParty.
        if (launched.length > 2) {
          try { if (typeof this.pinQuadParty === 'function') this.pinQuadParty(vid, launched.slice()); } catch (e) {}
        }
        try {
          var plan2 = this.winPlanOf ? this.winPlanOf(vid) : null;
          if (plan2) { plan2.stage = 'hunt'; plan2.party = launched.slice(); }
          var cplan = this.winPlanOf ? this.winPlanOf(c.companion) : null;
          if (cplan && launched.indexOf(c.companion) !== -1) { cplan.stage = 'hunt'; cplan.party = [vid].concat(launched.filter(function (x) { return x !== c.companion; })); if (plan2 && plan2.needWave != null) cplan.needWave = plan2.needWave; if (plan2 && plan2.vetseek) cplan.vetseek = true; }
          if (launched.length > 1) {
            var cplan2 = this.winPlanOf ? this.winPlanOf(c.companion2) : null;
            if (cplan2) {
              cplan2.stage = 'hunt'; cplan2.party = [vid, c.companion].concat(launched.length > 2 ? [launched[2]] : []);
              cplan2.target = plan2 ? plan2.target : null; cplan2.node = plan2 ? plan2.node : null; if (plan2 && plan2.needWave != null) cplan2.needWave = plan2.needWave; if (plan2 && plan2.vetseek) cplan2.vetseek = true;
            }
            // PARTYTRIOS (sim-partytrios-b): the brain path is the
            // launch path that fires in sims, but it never bumped
            // partyTrios — only winPlanDepart did — so the stat read 0
            // while 22 trios launched. A trio launched here counts the
            // same as one launched there (winPlanStats() initializes
            // the defaults, so this is safe on a fresh village).
            try { var _pt = (typeof this.winPlanStats === 'function') ? this.winPlanStats() : null; if (_pt) _pt.partyTrios = (_pt.partyTrios || 0) + 1; } catch (e) {}
          }
          if (launched.length > 2) {
            // PARTYSIZE4 (sim-partysize4-b): the third companion's
            // plan mirrors the quad — same target, same party.
            var cplan3 = this.winPlanOf ? this.winPlanOf(c.companion3) : null;
            if (cplan3) {
              cplan3.stage = 'hunt'; cplan3.party = [vid, c.companion, launched[1]];
              cplan3.target = plan2 ? plan2.target : null; cplan3.node = plan2 ? plan2.node : null; if (plan2 && plan2.needWave != null) cplan3.needWave = plan2.needWave;
            }
            // PARTYQUADS (sim-partyquads-b): the brain path is the
            // launch path that fires in sims, but it never bumped
            // partyQuads — only winPlanDepart did (for trios) — so the
            // stat read 0 while 6 quads launched on the HELD
            // sim-partysize-recorder-b branch (commit 035034c9f). A
            // quad launched here counts the same as one launched there
            // (winPlanStats() initializes the defaults, so this is safe
            // on a fresh village). The guard fires only once a third
            // companion launches — the PARTYSIZE4 lever (sim-partysize4-b)
            // sets companion3 on the dawn candidate; with the flag off
            // the counter stays 0 by construction. The proof test
            // bounds the placement (a trio must not bump it).
            try { var _pq = (typeof this.winPlanStats === 'function') ? this.winPlanStats() : null; if (_pq) _pq.partyQuads = (_pq.partyQuads || 0) + 1; } catch (e) {}
          }
        } catch (e) {}
        // PARTYDEPARTURES (r265 — DEPARTCOUNT): the brain path is the
        // launch path that fires in sims, but it never bumped
        // partyDepartures — only winPlanDepart did — so the stat read
        // 0 while plans launched (r265 pilot seed 101966: two plans
        // in 'hunt' with partyDepartures 0). A departure launched
        // here counts the same as one launched there (winPlanStats()
        // initializes the defaults, so this is safe on a fresh
        // village). Same gap the trio/quad counters already had.
        try { var _pd = (typeof this.winPlanStats === 'function') ? this.winPlanStats() : null; if (_pd) _pd.partyDepartures = (_pd.partyDepartures || 0) + 1; } catch (e) {}
        // DEPARTURE LAUNCH BEAT (sim-departbeat-b): the
        // holder is out the door — say so now, and only now.
        // The shared hook speaks the re-seed beat when a stamp is
        // pending and the ordinary wave-4+ beat otherwise, exactly
        // once per launch. Mirrors winPlanDepart's launchParty
        // hook; this is the departure path that fires in sims. A
        // no-op on every launch below wave 4 and on every launch
        // with DEPARTBEAT=0. Fallback: a caller that never received
        // the shared hook still gets the re-seed beat exactly as
        // before (the old call, not a second speak).
        try { if (this.winPlanMeetLaunched) this.winPlanMeetLaunched(vid, [vid].concat(launched), _meetAim, hx, hy); } catch (e) {}
        try {
          if (typeof this.winPlanDepartLaunchBeat === 'function') this.winPlanDepartLaunchBeat(vid, launched);
          else if (typeof this.winPlanReseedLaunchBeat === 'function') this.winPlanReseedLaunchBeat(vid);
        } catch (e) {}
        return 'launch';
      }
      if (typeof this.startExpedition === 'function') {
        this.startExpedition(vid, hx, hy, announce, opts);
        return 'launch';
      }
      return 'normal';
    },
  };
  Object.assign(G, methods);
})();
