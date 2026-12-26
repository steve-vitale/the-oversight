// @ontology
// system: safety-nets
// description: Earned early-game survival safety nets — three played systems, not flat relief. (1) System aid quests (days 7-21): the System offers struggling villages played quests (fetch / treat / learn) with real costs and real failure; help is sometimes bizarrely wrong (canon: alien, out of touch). (2) Crisis relief: when a crisis (sickness cascade, raid aftermath, storm aftermath, hunger winter) hits, a villager-driven relief path opens — triage tents, rationing votes, sending the hunters onto the hunt duty, a rally — each with honest costs, none making food, finite per crisis. (3) Neighbor-village aid flows: struggling villages can REQUEST aid (food/medicine/hands) and richer neighbors can OFFER it; real deliveries, trust/reputation both ways, ingratitude remembered. Anti-farm: trigger-gated + cooldowns + finite neighbor pantries + bounded quest count.
// provides:
//   - safetyNetsDayTick()
//   - safetyNetsPartTick()
//   - aidQuestStruggle()
//   - offerAidQuest()
//   - answerAidQuest(how)
//   - handInAidQuest()
//   - abandonAidQuest()
//   - aidQuestCheckTreat()
//   - aidQuestCheckLearn()
//   - raiseRelief(kind, ctx)
//   - triageTender() -> {ok, vid, name, skill, k} | {ok:false, why}: who runs the tents and how much of the care their hands give
//   - _triageRun(mode, rel)
//   - answerRelief(opt)
//   - reliefHuntPlan()
//   - resolveRelief(why)
//   - aidLedger(villageId)
//   - aidRequestable(linkId)
//   - requestAid(villageId, kind)
//   - resolveAidOut(req)
//   - resolveAidInbound(del)
//   - answerAidOffer(how)
//   - answerAidBeg(how)
//   - aidKnownTick()
// rules:
//   - quests_triggered_not_scheduled: aid quests fire only when the village is genuinely struggling (hunger/death/sickness signals), never on a calendar; max 3 per run, 4-day cooldown, days 7-21 only, systemArrived only (code: aidQuestStruggle, offerAidQuest)
//   - quests_played_not_granted: every quest has a real cost (items leave the pack, the sick must actually recover, knowledge must actually grow) and real failure (deadline passes: the System notices, integration -2) (code: handInAidQuest, aidQuestCheckTreat, aidQuestCheckLearn, safetyNetsDayTick)
//   - wrong_help_canon: 1 in 4 quests is bizarrely wrong in method (rocks, hugs, shouting plant names) while the reward stays real — the System misunderstands, it doesn't shortchange (code: offerAidQuest)
//   - relief_villager_driven: relief beats are proposed by named villagers, never the System — pre-day-7 relief is identical, because the System never speaks here (code: raiseRelief)
//   - relief_honest_finite: every relief option names its cost and spends it; each option fires once per relief; the relief expires (code: answerRelief, safetyNetsPartTick)
//   - relief_early_hunger: the hunger relief opens on the FIRST hungry day, not at the scatter tick — a beat that fires into game-over is not a path (code: safetyNetsDayTick, 2026-10-13)
//   - rally_costs: the rally's second shift (3 days: every food duty is worked twice a part, the second shift taking its own real catch from the world) is paid in bodies — speaker -12 health, workers -2/day (-4 hungry), blood price (unity -1) if anyone dies on the push; exhaustion weakens, never kills (code: answerRelief 'rally', safetyNetsDayTick, resolveOneAssignment wrap, 2026-10-13; the duty bonus was +50% of the catch from nothing until 2026-12-17)
//   - triage_choice: triage is a choice about who gets the care — tend everyone, the worst first (1200 kcal, severe -4d), or the walking sick first (800 kcal, mild -4d, back to work); one approach per relief (code: _triageRun, 2026-10-13)
//   - triage_is_tending: the tents' effect comes from the tender's healing skill. A tender is Haven's healer, someone with a healing ability, or someone whose tending (villagerCompetence 'tend', by trade or practice) is at least a natural's; their skill scales the days taken off each fever and the wounds stitched, and only full skill steps the severe back from the brink. With no tender the tents do nothing and nothing is paid (coordinator 2026-12-18) (code: triageTender, _triageRun)
//   - hunt_is_duty: no relief option makes food. "Send the hunters" asks the best hunters at Haven (villagerCompetence 'hunt', present, alive, fit for the treeline) to take the ordinary hunt duty through assignTask, where each may refuse; what they bring home is what the duty catches from the real wildlife, in the duty's own time. The old hunt_scales rule (2026-10-13: two days of food for the roster, made from nothing) patched bots that could not feed themselves and is gone (Steve 2026-12-17; coordinator) (code: answerRelief 'hunt', reliefHuntPlan)
//   - rationing_is_hunger: the rationing vote halves what villagers draw, not what their bodies burn; hunger eases against the full need, so the stretched bins are paid in hungry people (code: villagerMealDay wrap; game.js villagerMealDay bodyNeed)
//   - aid_real_deliveries: requested/granted aid moves real kcal between real pantries (theirs abstract, ours physical); neighbors can run dry and say so (code: resolveAidOut, resolveAidInbound, answerAidBeg)
//   - aid_knowledge_gated: the request-aid move is learned via gossip/travelers, an inbound offer, or a beg — never assumed known (code: aidKnownTick)
//   - aid_standing_ge_ask: same bar as the call-for-help chain — trust >= 35, said aloud when refused (code: aidRequestable, resolveAidOut)
//   - ingratitude_remembered: aid given/received is ledgered per village; refusing a creditor after taking their food costs double trust and travels as gossip (code: answerAidBeg, aidLedger)
//   - antifarm_triggers_cooldowns_caps: quests bounded (3/run), requests per-village 7-day cooldown + global struggling gate (the trigger costs more than the reward), offers 5-day cooldown, neighbor pantries finite (code: offerAidQuest, requestAid, safetyNetsDayTick)
//   - seek_knowledge_fold: the learn aid quest IS the "seek knowledge" agenda (roguelike-celebration audit T4 P4-3; Steve: fold into quest/favor, not standalone) — _pickLearnGaps derives up to 3 suggested HUMAN skills (SEEK_GAPS ids are knowledge.json only, never alien abilities) from live run state, each with how-to-close via the one teaching mechanic; the quest suggests, aidQuestCheckLearn completes when ANY suggested gap is actually learned, nothing is granted; plant-identification remains the fallback (code: SEEK_GAPS, SEEK_HOW, _pickLearnGaps, _makeAidQuest, aidQuestCheckLearn)
// consumes:
//   - say()
//   - sysSay()
//   - stockPantry()
//   - pantryKcalLive()
//   - _removePantryKcal()
//   - linkWith()
//   - _otherVillage()
//   - villageLinks()
//   - aidPartsFor()
//   - aidFaceFor()
//   - journalNote()
//   - leadShift()
//   - hurtVillager()
//   - displayName()
//   - vpOf()
//   - getPerson()
//   - campPeopleIds()
//   - campHealerId()
//   - npcHasAbility()
//   - villagerCompetence()
//   - tickAction()
//   - playerAtHaven()
//   - pantryInReach()
//   - hasAbility()
//   - abilitySlots()
//   - endDay()
//   - advancePart()
//   - villageSicknessTick()
//   - resolveAidCrisis()
//   - resolveStormFront()
//   - fireCrisis()
//   - villagerMealDay()
//   - villageMeal()
//   - aidCrisis()
//   - state.pendingAidQuest
//   - state.activeAidQuest
//   - state.aidQuestLedger
//   - state.relief
//   - state.aidOut
//   - state.aidInbound
//   - state.aidLedger
//   - state.aidKnown
//   - state.pendingAidOffer
//   - aidCardsWaitOut(day): an unanswered aid offer or aid beg waits at your fire as the begging speaker does (villageAgency.js fireWaitOver), then they walk home: the offer's food goes back with them, and their village remembers being left standing; said once, only if you were at Haven to see it. A card from an older save closes quietly (w12 2026-12-26)
//   - state.pendingAidBeg
//   - state.aidHands
/* SAFETY NETS — src/js/safetynets.js
 *
 * The survival-economy diagnosis (2026-10-10): win-seeking policy, 60 seeds x
 * 200 days — 0 wins, median survival 24 days vs the ~100-day target. Villages
 * lose ~12 members by day 24; 0/60 reach Haven tier 1. The numbers workers
 * retune yields and lethality; THIS module builds the earned safety nets that
 * keep early villages alive through the first ~30 days: played systems, not
 * outcome tables, not flat relief.
 *
 * Three systems, each reachable (UI beat + engine path) and each finite:
 *
 * 1. SYSTEM AID QUESTS (days 7-21). The System is already an alien benefactor;
 *    now it notices struggling villages and offers aid QUESTS — fetch a thing,
 *    treat the sick, learn a lesson — with real costs and real failure. The
 *    help is bizarrely wrong 1 in 4 times (canon: alien and out of touch) but
 *    the reward stays real. Never before day 7. Max 3 per run.
 *
 * 2. CRISIS RELIEF. When a crisis hits — sickness cascade, raid aftermath,
 *    storm aftermath, hunger winter — a NAMED VILLAGER proposes relief:
 *    triage tents, a rationing vote, an emergency hunt. Real tradeoffs, honest
 *    costs, one use per option per crisis. Villager-driven always (the System
 *    never speaks here), so pre-day-7 villages get the same path.
 *
 * 3. NEIGHBOR-VILLAGE AID FLOWS. Villages already splinter/petition/raid;
 *    this adds the aid direction. Struggling villages can REQUEST aid (food,
 *    medicine, hands) through the existing link/comms machinery; richer
 *    neighbors can OFFER it; struggling neighbors can BEG from you. Real
 *    trades, real deliveries, ingratitude remembered. Requests arrive through
 *    runners/gossip/beats; the request move itself must be LEARNED (gossip).
 *
 * Camera rule (from comms.js): everything arrives through named people.
 * Knowledge never gates a relief beat; it gates the request-aid move.
 *
 * CRISIS RECOVERY (2026-10-13): the relief paths existed but villages in
 * crisis never recovered (0/3 villages across famine/disease/siege arcs) —
 * the hunger relief fired on the same tick the village scattered, and the
 * answers didn't add up to a bridge. This module now: fires hunger relief
 * on the first hungry day; adds the RALLY (second shift at a bodily cost);
 * and makes triage a real choice (everyone / worst-first / hale-first).
 *
 * 2026-12-17 (Steve: "Idk what emergency hunt or long table are or where they
 * came from. Sound like they aren't actually needed."): the 2026-10-13 hunt
 * that stocked two days of food for the roster from nothing patched bots
 * that could not feed themselves. No relief option makes food now: the hunt
 * asks hunters onto the ordinary hunt duty, the rally works the food duties
 * a second time, and rationing halves the draw, not the body's need.
 *
 * Self-attaching module. Load after comms.js. Chain-safe wraps.
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;

  // The ask bar matches the call-for-help chain: standing >= the ask.
  var AID_ASK_TRUST = 35;
  // THE EMERGENCY HUNT IS THE HUNT DUTY (coordinator 2026-12-17, after
  // Steve: the relief hunt "aren't actually needed"): no relief option makes
  // food. A named villager proposes sending the hunters; taking it asks the
  // best of them onto the ordinary hunt duty (assignTask), where each may
  // refuse, and what comes home is what the duty catches.
  var RELIEF_HUNT = { party: 3, minHealth: 40 }; // assignTask's own treeline bar
  // TRIAGE IS THE TENDER'S SKILL (coordinator 2026-12-18): the tents do what
  // the person running them knows how to do. A tender is Haven's healer
  // (campHealerId), someone holding a healing ability, or someone whose
  // tending is at least a natural's (villagerCompetence 'tend' >= tendBar,
  // by trade or by practice). Their skill scales the care: a full healer's
  // hands (1.4, or a healing ability) give the whole effect, a natural's
  // (1.2) two thirds. Nobody who can tend: no tents, nothing paid.
  var TRIAGE = { tendBar: 1.2, floor: 0.8, full: 1.4, minHealth: 40 };
  // Aid quests: bounded, always.
  var QUEST_MAX_PER_RUN = 3;
  var QUEST_OFFER_COOLDOWN = 4;   // days between offers
  var QUEST_DAY_LO = 7, QUEST_DAY_HI = 21;

  // SEEK_GAPS: the "seek knowledge" suggestion table (roguelike-celebration
  // audit T4 P4-3, folded into the aid-quest learn kind per Steve — "Seek
  // knowledge could be part of quest or favor system?" — not a standalone
  // agenda). Each row is a HUMAN skill id from knowledge.json — NEVER an
  // alien ability id from abilities.json. The human≠alien boundary is
  // load-bearing: the System may suggest what to learn and say HOW, but it
  // never grants knowledge and never points at a System slot. signal(g)
  // reads live run state; close is the concrete close-step (the path, never
  // the knowledge content itself). The quest SUGGESTS up to 3 gaps and
  // completes when ANY is actually learned through play — parity-safe.
  var SEEK_GAPS = [
    {
      id: 'purify_boil',
      signal: function (g) { try { return (((g.state || {}).codex || {}).waterSickN || 0) >= 2; } catch (e) { return false; } },
      signalText: 'RISKY WATER HAS SICKENED YOU MORE THAN ONCE',
      close: 'boil drinking water at a fire'
    },
    {
      id: 'camp_cooking',
      signal: function (g) { try { return (((((g.state || {}).scholar || {}).trialDeeds) || {}).hunger_trial || 0) >= 2; } catch (e) { return false; } },
      signalText: 'YOU HAVE EATEN UNSAFE FOOD MORE THAN ONCE',
      close: 'cook food at a fire before eating — raw is a gamble'
    },
    {
      id: 'wound_care',
      signal: function (g) { try { return (((((g.state || {}).scholar || {}).trialDeeds) || {}).blood_trial || 0) >= 1; } catch (e) { return false; } },
      signalText: 'YOU HAVE COME OUT OF A FIGHT BADLY HURT',
      close: 'clean and bind wounds before they fester'
    }
  ];
  // SEEK_HOW: the one teaching mechanic, shared by every gap. Human skills
  // are taught human-to-human (skill-teaching.js) — trust 15+, a shared
  // language, one lesson a day — before the System arrives and after.
  var SEEK_HOW = 'ask a villager who knows it — "Teach me?" in conversation (trust 15+, one lesson a day)';

  function _day(self) { try { return (self.state.scholar || {}).day || 0; } catch (e) { return 0; } }
  function _vname(self, villageId) {
    try { var ov = self._otherVillage(villageId); return (ov && ov.name) || 'the other fire'; } catch (e) { return 'the other fire'; }
  }
  // _faceName: unwrap a face object — aidFaceFor's name can be a raw
  // {name, cultureId} object for speaker-less villages (see comms.js fix).
  function _faceName(face) {
    if (!face) return 'Someone';
    var n = face.name || face;
    if (n && typeof n === 'object') n = n.name || 'Someone';
    return String(n).split(' ')[0] || 'Someone';
  }
  function _face(self, villageId) {
    try { return _faceName(self.aidFaceFor(villageId)); } catch (e) { return 'Someone'; }
  }
  function _first(self, vid) {
    try {
      // firstRef never collapses a stranger descriptor to bare "A" (game.js).
      if (typeof self.firstRef === 'function') return self.firstRef(vid);
      return String(self.displayName(vid)).split(' ')[0];
    } catch (e) { return 'Someone'; }
  }
  function _links(self) {
    try { return self.villageLinks('haven'); } catch (e) { return []; }
  }
  function _otherId(self, link) {
    try { return link.primary === 'haven' ? link.subordinate : link.primary; } catch (e) { return null; }
  }
  // A named villager to carry the beat — never the player, never the dead.
  // SICKNESS (crisis leg 2026-10-12): never someone doubled up themselves —
  // a villager with severity-2+ sickness doesn't "stand up by the fire" to
  // give the speech. The mildly sick (sev1) can still rally.
  function _speakerVid(self) {
    try {
      var v = self.state.village || {};
      var roster = (v.roster || []).filter(function (id) {
        if (id === self.villagerId || (self.vpOf(id) || {}).dead) return false;
        var sr = (v.sick || {})[id];
        if (sr && (sr.severity || 1) >= 2) return false;
        return true;
      });
      if (!roster.length) return null;
      // steadiest hands: highest health among the living
      var best = roster[0], bestH = -1;
      for (var i = 0; i < roster.length; i++) {
        var h = ((v.health || {})[roster[i]] !== undefined) ? v.health[roster[i]] : 100;
        if (h > bestH) { bestH = h; best = roster[i]; }
      }
      return best;
    } catch (e) { return null; }
  }
  function _speaker(self) {
    var vid = _speakerVid(self);
    return vid ? _first(self, vid) : 'Someone by the fire';
  }

  var methods = {

    // ---------- STRUGGLE DETECTION ----------

    // aidQuestStruggle: is the village GENUINELY struggling? Signals, not a
    // vibe: per-capita pantry under 2 days, recent death, sickness, a
    // starving scholar. Anti-farm note: dumping the pantry alone doesn't
    // qualify — a pantry-only "crisis" costs more kcal than any aid pays.
    // (Documented in evidence/2026-10-10/survival-nets.md for Steve.)
    aidQuestStruggle() {
      var v = this.state.village || {};
      var day = _day(this);
      var roster = [];
      try {
        roster = (v.roster || []).filter(function (id) { return !(this.vpOf(id) || {}).dead; }, this);
      } catch (e) { roster = v.roster || []; }
      var n = Math.max(1, roster.length);
      var pantry = 0;
      try { pantry = this.pantryKcalLive(v); } catch (e) {}
      var lowFood = pantry < n * 2 * 2000;
      var sickN = Object.keys(v.sick || {}).length;
      var recentDeath = false;
      try {
        for (var i = 0; i < (v.fallen || []).length; i++) {
          if (day - ((v.fallen[i] || {}).day || 0) <= 3) { recentDeath = true; break; }
        }
      } catch (e) {}
      var scholarLow = ((this.state.scholar || {}).kcal || 0) < 800;
      var struggling = (lowFood && (sickN >= 1 || recentDeath || scholarLow)) ||
        sickN >= 2 || recentDeath || (scholarLow && pantry < n * 2000);
      return { struggling: struggling, lowFood: lowFood, sickN: sickN, recentDeath: recentDeath, scholarLow: scholarLow, perCapita: Math.round(pantry / n) };
    },

    // ---------- SYSTEM AID QUESTS ----------

    // offerAidQuest: the System notices. Gated: systemArrived, days 7-21, no
    // open quest, 4-day cooldown, max 3 per run, genuinely struggling.
    // Returns the quest or null (with the reason said aloud when refused by
    // the gate — the System doesn't do silent).
    offerAidQuest() {
      var st = this.state;
      if (!st.systemArrived) return null;
      var day = _day(this);
      if (day < QUEST_DAY_LO || day > QUEST_DAY_HI) return null;
      if (st.pendingAidQuest || st.activeAidQuest) return null;
      var ledger = st.aidQuestLedger = st.aidQuestLedger || { lastOfferDay: -99, done: 0, failed: 0 };
      if (ledger.done + ledger.failed >= QUEST_MAX_PER_RUN) return null;
      if (day - ledger.lastOfferDay < QUEST_OFFER_COOLDOWN) return null;
      var sg = this.aidQuestStruggle();
      if (!sg.struggling) return null;
      var kinds = ['fetch', 'treat', 'learn'];
      // TREAT needs a sick villager to name; LEARN always works; FETCH always.
      var v = st.village || {};
      var sickIds = Object.keys(v.sick || {});
      if (!sickIds.length) kinds = kinds.filter(function (k) { return k !== 'treat'; });
      var kind = kinds[Math.floor(R() * kinds.length)];
      var weird = R() < 0.25;
      var q = this._makeAidQuest(kind, weird, sg, sickIds);
      if (!q) return null;
      q.offerDay = day;
      st.pendingAidQuest = q;
      ledger.lastOfferDay = day;
      try { if (this.journalNote) this.journalNote('system', 'aid', 'The System offered an aid quest (' + kind + '), day ' + day + '.'); } catch (e) {}
      this.sysSay('"HELLO. WE HAVE BEEN WATCHING YOUR... METRICS."');
      this.sysSay('"' + q.ask + '"');
      this.sysSay('(Aid quest: ' + q.title + ' — ' + q.needText + '. Take the quest or refuse it on the offer card.)');
      return q;
    },

    // _pickLearnGaps: the seek-knowledge suggestions (audit T4 P4-3, folded
    // into the quest system per Steve). Up to 3 gaps in SEEK_GAPS priority
    // order whose signal fires, the player doesn't already know, and some
    // living villager can actually teach — a 3-day quest must be closable,
    // and the System is genuinely trying (canon: chilling benefactor).
    // Returns the gap rows (possibly empty — the caller then falls back to
    // the plant-identification ask).
    _pickLearnGaps() {
      var self = this;
      function known(id) {
        try { if (self.personKnowsSkill && self.personKnowsSkill('player', id)) return true; } catch (e) {}
        try { return (((((self.state || {}).codex || {}).skills || {})[id] || {}).level || 0) >= 1; } catch (e2) { return false; }
      }
      function teachable(id) {
        var v = self.state.village || {};
        var roster = v.roster || [];
        for (var i = 0; i < roster.length; i++) {
          var vid = roster[i];
          if (!vid || vid === self.villagerId) continue;
          try {
            var p = self.getPerson ? self.getPerson(vid) : null;
            if (!p || p.dead) continue;
            if (v.away && v.away[vid]) continue;
            if (self.personKnowsSkill && self.personKnowsSkill(vid, id)) return true;
          } catch (e) { /* keep looking */ }
        }
        return false;
      }
      var out = [];
      for (var gi = 0; gi < SEEK_GAPS.length && out.length < 3; gi++) {
        var gap = SEEK_GAPS[gi];
        var fired = false;
        try { fired = !!gap.signal(self); } catch (e) { fired = false; }
        if (!fired || known(gap.id)) continue;
        if (!teachable(gap.id)) continue;
        out.push(gap);
      }
      return out;
    },

    // _makeAidQuest: concrete quest objects. need is engine-checkable; the
    // ask/needText/rewardText are the honest fiction.
    _makeAidQuest(kind, weird, sg, sickIds) {
      var day = _day(this);
      var q = { id: 'aq_' + day + '_' + Math.floor(R() * 1e6), kind: kind, weird: !!weird, sinceDay: day, deadlineDay: day + 3 };
      if (kind === 'fetch') {
        if (weird) {
          q.title = 'THE SMOOTH ONES';
          q.ask = 'BRING US YOUR ROCKS. THE SMOOTH ONES. THREE OF THEM. LINE THEM UP. WE ARE MAKING... ART. DO NOT ASK WHAT THE ART IS FOR.';
          q.need = { stoneUnits: 3 }; q.needText = 'hand over 3 stone (any)';
        } else if (R() < 0.5) {
          q.title = 'PROTEIN ACQUISITION';
          q.ask = 'YOUR ORGANIC UNITS ARE RUNNING LOW ON... FLESH-FUEL. BRING US 1,500 KCAL OF MEAT. RAW IS FINE. WE WILL NOT ASK WHERE IT CAME FROM. (WE WILL ASK. QUIETLY.)';
          q.need = { meatKcal: 1500 }; q.needText = 'hand over 1,500 kcal of meat';
        } else {
          q.title = 'GREEN THINGS, EDIBLE';
          q.ask = 'BRING US 5 UNITS OF PLANTS YOU HAVE EATEN AND SURVIVED. WE ARE BUILDING A... SALAD. FOR SCIENCE. DO NOT EAT THE SCIENCE SALAD.';
          q.need = { plantUnits: 5 }; q.needText = 'hand over 5 units of plant food';
        }
        q.rewardKind = R() < 0.6 ? 'supply' : 'ability';
      } else if (kind === 'treat') {
        // sickest first: lowest daysLeft
        var v = this.state.village || {};
        var target = sickIds[0], targetLeft = 9999;
        for (var i = 0; i < sickIds.length; i++) {
          var rec = (v.sick || {})[sickIds[i]] || {};
          if ((rec.daysLeft || 99) < targetLeft) { targetLeft = rec.daysLeft || 99; target = sickIds[i]; }
        }
        q.targetVid = target;
        q.targetName = _first(this, target);
        if (weird) {
          q.title = 'HUG-BASED MEDICINE';
          q.ask = 'THE SMALL SICK ONE — ' + q.targetName.toUpperCase() + '. OUR MEDICAL DATABASE SAYS: HUG THEM. HUGS ARE MEDICINE. (THE DATABASE IS WRONG ABOUT MANY THINGS. HUG THEM ANYWAY. ALSO: ACTUAL MEDICINE, IF YOU HAVE IT.)';
        } else {
          q.title = 'TEND THE SICK';
          q.ask = q.targetName.toUpperCase() + ' IS FAILING. OUR MODELS GIVE THEM...' + (targetLeft <= 2 ? ' NOT LONG.' : ' A CHANCE, IF TENDED.') + ' TEND THEM. MEDICINE, REST, SOUP, VIGIL — WHATEVER YOUR SPECIES DOES. BRING THEM BACK.';
        }
        q.need = { recoverVid: target };
        q.needText = q.targetName + ' recovers (any means)';
        q.rewardKind = R() < 0.6 ? 'ability' : 'supply';
      } else {
        // SEEK-KNOWLEDGE (audit T4 P4-3, folded here per Steve): the learn
        // quest names run-state-derived knowledge gaps with how to close
        // them — suggestions, never grants. Completes when ANY suggested
        // gap is actually learned. Falls back to the old
        // plant-identification ask when no gap applies.
        var gaps = this._pickLearnGaps();
        if (gaps.length) {
          var gnames = [];
          try {
            var kdefs = this.data.knowledge || [];
            for (var gi2 = 0; gi2 < gaps.length; gi2++) {
              var kd = null;
              for (var ki = 0; ki < kdefs.length; ki++) {
                if (kdefs[ki] && kdefs[ki].id === gaps[gi2].id) { kd = kdefs[ki]; break; }
              }
              gnames.push(kd && kd.name ? kd.name : gaps[gi2].id);
            }
          } catch (e) { gnames = gaps.map(function (x) { return x.id; }); }
          q.learnGaps = [];
          for (var gi3 = 0; gi3 < gaps.length; gi3++) {
            var bl = 0;
            try { bl = (((((this.state.codex || {}).skills || {})[gaps[gi3].id]) || {}).level) || 0; } catch (e3) {}
            q.learnGaps.push({ id: gaps[gi3].id, name: gnames[gi3], baseline: bl });
          }
          var sigTxt = gaps.map(function (x) { return x.signalText; }).join('. ');
          var lackTxt = [];
          for (var gi4 = 0; gi4 < gaps.length; gi4++) {
            lackTxt.push(gnames[gi4].toUpperCase() + ' (' + gaps[gi4].close.toUpperCase() + ')');
          }
          if (weird) {
            q.title = 'LEARN BY OSMOSIS';
            q.ask = sigTxt + '. ACQUIRE ONE OF: ' + lackTxt.join('; ') + '. METHOD: PRESS YOUR FOREHEAD AGAINST A KNOWING ONE\'S FOREHEAD UNTIL THE KNOWLEDGE TRANSFERS. (THE FOREHEAD PART IS OPTIONAL. THE REAL METHOD: ' + SEEK_HOW.toUpperCase() + '. WE DO NOT KNOW THESE ONES OURSELVES. WE ARE THE WRONG SPECIES FOR THEM.)';
          } else {
            q.title = 'WHAT YOU LACK';
            q.ask = 'WE HAVE BEEN WATCHING YOUR... METRICS. ' + sigTxt + '. YOU LACK: ' + lackTxt.join('; ') + '. CLOSE ONE: ' + SEEK_HOW.toUpperCase() + '.';
          }
          q.need = { learnGaps: q.learnGaps.map(function (x) { return x.id; }) };
          q.needText = 'learn one of: ' + gnames.join(', ') + ' — ' + SEEK_HOW;
          q.rewardKind = R() < 0.6 ? 'ability' : 'supply';
        } else {
          var baseline = 0;
          try { baseline = Object.keys((this.state.codex || {}).plants || {}).length; } catch (e) {}
          q.baselinePlants = baseline;
          if (weird) {
            q.title = 'WHAT IS GREEN';
            q.ask = 'POINT AT THE GREEN THINGS AND SAY THEIR NAMES. LOUDLY. THE NAMES ARE THE MAGIC. TEACH US TWO (2) NEW GREEN THINGS AND WE WILL... UNDERSTAND. PROBABLY.';
          } else {
            q.title = 'SHOW YOUR WORK';
            q.ask = 'KNOWLEDGE IS THE ONLY CURRENCY WE RESPECT. IDENTIFY TWO (2) NEW PLANTS — NAME THEM, LEARN THEM, WRITE THEM DOWN. PROVE YOUR SPECIES PAYS ATTENTION.';
          }
          q.need = { plantsGain: 2 };
          q.needText = 'identify 2 new plants (' + baseline + ' known now)';
          q.rewardKind = R() < 0.6 ? 'ability' : 'supply';
        }
      }
      return q;
    },

    // answerAidQuest: take it or leave it. Refusing is free but the System
    // pouts — and the cooldown still runs (no re-rolling the offer).
    answerAidQuest(how) {
      var st = this.state;
      var q = st.pendingAidQuest;
      if (!q) { this.say('The System isn\'t offering. (It offers when you\'re hurting — days 7-21.)'); return null; }
      st.pendingAidQuest = null;
      if (how === 'accept') {
        st.activeAidQuest = q;
        this.sysSay('"EXCELLENT. WE WILL BE WATCHING. (WE ARE ALWAYS WATCHING. THIS TIME WE MEAN IT ENCOURAGINGLY.)"');
        this.say('Aid quest accepted: ' + q.title + ' — ' + q.needText + '. ' + (q.deadlineDay - _day(this)) + ' days to finish it.');
        return q;
      }
      this.sysSay('"OH. OKAY. WE WILL JUST... WATCH YOU STRUGGLE, THEN. IT IS FINE. WE ARE FINE."');
      try { if (this.journalNote) this.journalNote('system', 'aid', 'Refused an aid quest (' + q.kind + '), day ' + _day(this) + '.'); } catch (e) {}
      return 'refused';
    },

    // _questFetchMatch: does this inventory item count toward the fetch need?
    _questFetchMatch(item, need) {
      if (!item) return 0;
      if (need.meatKcal) {
        if (item.foodKind === 'meat') return (item.kcalEach || 0) * (item.units || 0);
        return 0;
      }
      if (need.plantUnits) {
        if (item.foodKind === 'plant' || item.plantId) return (item.units || 0);
        return 0;
      }
      if (need.stoneUnits) {
        if (item.material === 'stone') return (item.units || 0);
        return 0;
      }
      return 0;
    },

    // handInAidQuest: the fetch hand-over. Items REALLY leave the pack —
    // whole units, over-take honest (same doctrine as _removePantryKcal).
    handInAidQuest() {
      var st = this.state;
      var q = st.activeAidQuest;
      if (!q) { this.say('No active aid quest.'); return null; }
      if (q.kind !== 'fetch') { this.say('Nothing to hand over — this quest completes on its own terms (' + q.needText + ').'); return null; }
      var need = q.need || {};
      var inv = (st.scholar || {}).inventory || [];
      var have = 0;
      for (var i = 0; i < inv.length; i++) have += this._questFetchMatch(inv[i], need);
      var want = need.meatKcal || 0;
      var wantUnits = need.plantUnits || need.stoneUnits || 0;
      var met = want ? have >= want : have >= wantUnits;
      if (!met) {
        var haveTxt = want ? Math.round(have).toLocaleString() + ' / ' + want.toLocaleString() + ' kcal of meat'
          : Math.round(have) + ' / ' + wantUnits + ' units';
        this.say('Not enough yet for the System\'s asking: ' + haveTxt + '. (' + q.title + ')');
        return 'short';
      }
      // take it — whole units, from the oldest stacks first
      var remaining = want || wantUnits;
      var byUnit = !want;
      for (var j = inv.length - 1; j >= 0 && remaining > 0; j--) {
        var it = inv[j];
        var val = this._questFetchMatch(it, need);
        if (val <= 0) continue;
        if (byUnit) {
          var takeU = Math.min(it.units || 0, Math.ceil(remaining));
          it.units -= takeU; remaining -= takeU;
        } else {
          var per = it.kcalEach || 0;
          var takeU2 = Math.min(it.units || 0, Math.ceil(remaining / Math.max(1, per)));
          it.units -= takeU2; remaining -= takeU2 * per;
        }
        if ((it.units || 0) <= 0) inv.splice(j, 1);
      }
      this.sysSay('"RECEIVED. ' + (q.weird ? 'THE ROCKS ARE MAGNIFICENT. THE ART PROCEEDS.' : 'FLESH-FUEL / GREEN THINGS LOGGED. YOUR SPECIES PROVIDES.') + '"');
      return this._completeAidQuest(true);
    },

    // abandonAidQuest: walk away. The System remembers — failure counts
    // against the 3-quest budget.
    abandonAidQuest() {
      var st = this.state;
      var q = st.activeAidQuest;
      if (!q) { this.say('No active aid quest.'); return null; }
      st.activeAidQuest = null;
      var ledger = st.aidQuestLedger = st.aidQuestLedger || { lastOfferDay: 0, done: 0, failed: 0 };
      ledger.failed += 1;
      this.sysSay('"...OH. WE SEE HOW IT IS. THE WATCHING CONTINUES, BUT ENCOURAGEMENT IS CANCELLED."');
      try { if (this.journalNote) this.journalNote('system', 'aid', 'Abandoned aid quest (' + q.kind + '), day ' + _day(this) + '.'); } catch (e) {}
      return 'abandoned';
    },

    // aidQuestCheckTreat: called per day-part — the named sick one recovered?
    aidQuestCheckTreat() {
      var st = this.state;
      var q = st.activeAidQuest;
      if (!q || q.kind !== 'treat' || !q.targetVid) return null;
      var v = st.village || {};
      var vp = null;
      try { vp = this.vpOf(q.targetVid); } catch (e) {}
      if ((vp && vp.dead) || !((v.roster || []).indexOf(q.targetVid) >= 0)) {
        this.sysSay('"...THE SMALL SICK ONE IS GONE. WE DO NOT UNDERSTAND. WE ARE GOING TO BE QUIET FOR A WHILE."');
        return this._completeAidQuest(false);
      }
      if (!(v.sick || {})[q.targetVid]) {
        this.sysSay('"' + q.targetName.toUpperCase() + ' LIVES. ' + (q.weird ? 'THE HUGS WORKED. SCIENCE IS BAFFLED. WE ARE TAKING CREDIT.' : 'YOUR SPECIES TENDS ITS OWN. NOTED. RESPECTFULLY NOTED.') + '"');
        return this._completeAidQuest(true);
      }
      return null;
    },

    // aidQuestCheckLearn: called per day-part — codex grew?
    // Learn-gap quests complete when ANY suggested gap is actually learned
    // (level above its offer-time baseline) — the quest suggests, never
    // grants. Plant quests keep the old codex-grew check.
    aidQuestCheckLearn() {
      var st = this.state;
      var q = st.activeAidQuest;
      if (!q || q.kind !== 'learn') return null;
      if (q.need && q.need.learnGaps && q.need.learnGaps.length) {
        var learned = null;
        for (var li = 0; li < (q.learnGaps || []).length; li++) {
          var lg = q.learnGaps[li] || {};
          var lvl = 0;
          try { lvl = (((((st.codex || {}).skills || {})[lg.id]) || {}).level) || 0; } catch (e) {}
          if (lg.id && lvl > (lg.baseline || 0)) { learned = lg; break; }
        }
        if (learned) {
          this.sysSay('"' + String(learned.name || 'THE KNOWLEDGE').toUpperCase() + '. LEARNED. IT IS IN YOU NOW — THE HUMAN WAY, HAND TO HAND, NEVER SYSTEM TO SLOT. WE ARE... PROUD? IS THIS PRIDE? WE ARE KEEPING IT EITHER WAY."');
          return this._completeAidQuest(true);
        }
        return null;
      }
      var now = 0;
      try { now = Object.keys((st.codex || {}).plants || {}).length; } catch (e) {}
      if (now >= (q.baselinePlants || 0) + (q.need.plantsGain || 2)) {
        this.sysSay('"TWO NEW GREEN THINGS. THE NAMES HAVE BEEN SAID LOUDLY. WE... FEEL SOMETHING. IS THIS UNDERSTANDING? WE ARE KEEPING IT."');
        return this._completeAidQuest(true);
      }
      return null;
    },

    // _completeAidQuest: pay out. Supply = real pantry kcal with a parachute;
    // ability = the System's choice sheet (existing UI, slot-capped).
    _completeAidQuest(ok) {
      var st = this.state;
      var q = st.activeAidQuest;
      st.activeAidQuest = null;
      var ledger = st.aidQuestLedger = st.aidQuestLedger || { lastOfferDay: 0, done: 0, failed: 0 };
      if (!ok) {
        ledger.failed += 1;
        try { if (this.journalNote) this.journalNote('system', 'aid', 'Aid quest failed (' + (q && q.kind) + '), day ' + _day(this) + '.'); } catch (e) {}
        return 'failed';
      }
      ledger.done += 1;
      try { if (this.journalNote) this.journalNote('system', 'aid', 'Aid quest completed (' + q.kind + '), day ' + _day(this) + '.'); } catch (e) {}
      var rewardKind = q.rewardKind || 'supply';
      // slot check first: an ability with nowhere to land becomes supply
      if (rewardKind === 'ability') {
        var s = st.scholar || {};
        // ABILITY LANES (2026-10-14): fetch/treat rewards are human
        // competences (scrounger, tracker, swimmer / triage, field_medicine)
        // — those are SKILLS now, TAUGHT (no slot, no sheet). Teach the
        // first one not yet known; magic pools still go to the sheet below.
        var teachPool = q.kind === 'fetch' ? ['scrounger', 'tracker', 'swimmer']
          : q.kind === 'treat' ? ['triage', 'field_medicine'] : [];
        for (var tp = 0; tp < teachPool.length; tp++) {
          var tid = teachPool[tp];
          if (!(this.isSkillLane && this.isSkillLane(tid))) continue;
          if (this.hasAbility && this.hasAbility(tid)) continue;
          if (this.teachAbilitySkill(tid, 1, 'aid quest')) {
            this.say('The work taught you something. Nobody handed it to you — you did it, and now you know how.');
            return 'reward-skill';
          }
        }
        var maxSlots = 6;
        try { maxSlots = this.abilitySlots(); } catch (e) {}
        if ((s.abilities || []).length < maxSlots) {
          var pool = q.kind === 'fetch' ? ['scrounger', 'tracker', 'swimmer']
            : q.kind === 'treat' ? ['triage', 'field_medicine']
            : ['green_thumb', 'translator', 'night_eyes'];
          var owned = {};
          for (var i = 0; i < (s.abilities || []).length; i++) owned[(s.abilities[i] && s.abilities[i].id) || s.abilities[i]] = true;
          var cands = [];
          for (var j = 0; j < pool.length; j++) {
            var def = null;
            try { def = (this.data.abilities || []).find(function (a) { return a.id === pool[j]; }); } catch (e) {}
            if (def && def.lane !== 'skill' && !owned[def.id] && !(this.hasAbility && this.hasAbility(def.id))) {
              cands.push({ id: def.id, name: def.name, description: def.description || def.desc || '', flavor: q.weird ? 'It hums faintly. The System refuses to explain the humming.' : 'The System is extremely proud of this one.' });
            }
          }
          if (cands.length) {
            s.abilityChoices = cands.slice(0, 2);
            this.sysSay('"FOR YOUR SERVICE: A GIFT. CHOOSE. (THE SHEET WILL NOT TAKE NO FOR AN ANSWER. WE DESIGNED IT THAT WAY.)"');
            return 'reward-ability';
          }
        }
        rewardKind = 'supply'; // no room / nothing new — supply instead, said honestly below
      }
      var weirdSupply = q.weird && R() < 0.4;
      var kcal = 2400 + Math.floor(R() * 1200);
      var name = 'System aid cache';
      if (weirdSupply) {
        name = 'SYNTHETIC SUSTENANCE BRICKS';
        this.say('📦 A care package drops from the sky with a little parachute. Inside: gray bricks, warm, humming faintly.');
        this.sysSay('"SUSTENANCE. SYNTHESIZED. 2,800 KCAL PER BRICK-SLAB. TASTES LIKE... WE DID NOT TASTE IT. THE TASTING DIVISION RESIGNED."');
        this.say('The village eats the bricks. Nobody is happy about it. Everybody is alive about it. (+' + kcal.toLocaleString() + ' kcal, honestly counted.)');
      } else {
        this.say('📦 A care package drops from the sky with a little parachute. Real food — sealed, labeled in a cheerful alien hand: "FOR THE STRUGGLING ONES. EAT. GROW. CONFUSE US MORE."');
        this.sysSay('"EAT. GROW. WE ARE ROOTING FOR YOU. (THE GAMBLERS HAVE YOU AT LONG ODDS. PROVE THEM WRONG.)"');
        this.say('(+' + kcal.toLocaleString() + ' kcal into Haven\'s pantry — real pieces, real bins.)');
      }
      try { this.stockPantry(kcal, name, { pieceKcal: 400 }); } catch (e) {}
      return 'reward-supply';
    },

    // ---------- CRISIS RELIEF ----------

    // raiseRelief: a crisis hits; a NAMED VILLAGER proposes the relief path.
    // Villager-driven always — the System never speaks here, so pre-day-7
    // villages get the identical path. One relief at a time — but COMPOUND
    // CRISES (crisis-recovery 2026-10-13): if a relief is already open for a
    // different kind, the crisis escalated. Update the framing (the options
    // stand, the spent stay spent) — a village that's sick AND starving
    // doesn't get told "one crisis at a time".
    raiseRelief(kind, ctx) {
      ctx = ctx || {};
      var st = this.state;
      if (this.over) return null;
      if (st.relief && st.relief.kind !== kind) {
        // COMPOUND-ONCE (crisis leg r44 2026-10-23): the escalation beat fires
        // once per relief. Without this, a sickness relief open while hunger
        // persists would re-compound every sickness tick and every hungry day
        // — the "on top of it all" line spamming back and forth. The first
        // compounding stands; later different-kind raises ride silently.
        if (!st.relief.compounded) {
          // COMPOUND LABELS (crisis leg r45 2026-10-23): name every kind. The
          // r44 label only knew hunger/sickness — raid and storm compounds
          // read "And now this, on top of it all" in natural play (r45
          // panel: 4/6 firings). The beat names the NEW crisis landing on
          // the open relief.
          var kindLabel = { hunger: 'hunger', sickness: 'sickness', raid: 'a raid', storm: 'the storm' }[kind] || 'this';
          st.relief.kind = kind;
          st.relief.compounded = true;
          st.relief.partsLeft = Math.max(st.relief.partsLeft || 0, 6);
          this.say('🛟 ' + st.relief.speaker + ' looks up from the fire. "And now ' + kindLabel + ', on top of it all. The options stand — pick, before we lose the chance."');
          try { if (this.journalNote) this.journalNote('village', 'relief', 'Crisis compounded: ' + kind + ', day ' + _day(this) + '.'); } catch (e) {}
        }
        return st.relief;
      }
      if (st.relief) return null;
      var speakerVid = _speakerVid(this);
      var speaker = speakerVid ? _first(this, speakerVid) : 'Someone by the fire';
      // OWN VOICE (crisis leg 2026-10-12): the proposal speech was one fixed
      // string for every speaker — three different villagers said it
      // word-for-word in one outbreak. Each speaker now gets their own
      // phrasing, stable per person per crisis kind (hash of the speaker):
      // Hattie always sounds like Hattie. The OPTIONS stay legible — only
      // the phrasing varies, never the content.
      var openers = {
        sickness: [
          "We can't just watch the fever in the tents happen.",
          "People are going down and the tents are filling — we do something or we don't, but we decide.",
          "The sick can't wait us out. Somebody has to say it, so: we need a plan, tonight.",
        ],
        hunger: [
          "We can't just watch the empty bins happen.",
          "The bins are echoing and nobody's saying it — so I will: we need a plan, tonight.",
          "Another day like this and we're choosing who eats. Not yet — there's still moves to make.",
        ],
        _else: [
          "We can't just watch this happen.",
          "Nobody's saying it, so I will: we need a plan, tonight.",
          "We take the hit and we answer it — standing here isn't an answer.",
        ],
      };
      var details = {
        sickness: [
          "The sick need tending — triage tents, broth, boiled water. Or we tighten our belts and wait it out. Or the hale hunt while the sick lie still.",
          "Triage tents and broth for the sick, or half rations till it passes, or the healthy hunt hard to keep everyone fed. Pick — everything costs.",
          "We can nurse them through it, or go lean and ride it out, or send the strong out hunting while the sick rest. Say which.",
        ],
        hunger: [
          "The bins are echoing. We vote half rations — three days, everyone, no exceptions — or the hunters go out hungry and bring back more than hunger.",
          "Half rations for three days, voted and held — or a hard hunt now, hungry, to fill the bins before it's choosing-who-eats.",
          "We tighten our belts together, three days, no exceptions — or the hunters go out on empty stomachs and earn it back.",
        ],
        _else: [
          "There's hurt to tend and bellies to fill. Triage for the hurt, rations to stretch what's left, or a hard hunt to replace what we lost.",
          "Tend the hurt, stretch the food, or hunt it back — pick one, maybe two, but everything costs something.",
          "We can bind the wounds, or go lean, or hunt hard to replace what we lost. Say which — standing here isn't an answer.",
        ],
      };
      var hk = kind === 'sickness' ? 'sickness' : kind === 'hunger' ? 'hunger' : '_else';
      var h = 0;
      try {
        var hs = String(speakerVid || speaker) + '|' + kind;
        for (var hi = 0; hi < hs.length; hi++) h = (h * 31 + hs.charCodeAt(hi)) >>> 0;
      } catch (e) {}
      var opener = openers[hk][h % openers[hk].length];
      var detail = details[hk][(h >>> 3) % details[hk].length];
      st.relief = { kind: kind, sinceDay: _day(this), partsLeft: 12, used: {}, speaker: speaker };
      this.say('🛟 ' + speaker + ' stands up by the fire. "' + opener + ' Here\'s what we CAN do — pick one, maybe two, but everything costs something."');
      this.say('"' + detail + '"');
      this.say('"Or we rally," ' + speaker + ' adds. "Second shift, everybody. We work, we eat, we live — and we pay for it."');
      this.say('(Relief is open — triage, rations, hunt, or rally, from the beats row. Each option works once; the moment passes in ~3 days.)');
      try { if (this.journalNote) this.journalNote('village', 'relief', speaker + ' proposed relief (' + kind + '), day ' + _day(this) + '.'); } catch (e) {}
      return st.relief;
    },

    // triageTender(): who runs the tents. -> {ok, vid, name, skill, k} or
    // {ok:false, why}. k (0..1) is how much of the care their hands give.
    triageTender() {
      var v = this.state.village || {};
      var self = this, health = v.health || {};
      var heals = ['triage', 'field_medicine', 'herbal_remedy'];
      var skillOf = function (id) {
        if (id === self.villagerId) {
          for (var a = 0; a < heals.length; a++) if (self.hasAbility && self.hasAbility(heals[a])) return TRIAGE.full;
          return 0;
        }
        var c = 1;
        try { c = self.villagerCompetence(id, 'tend'); } catch (e) { console.warn('[safetynets] tend competence', e && e.message); }
        for (var b = 0; b < heals.length; b++) {
          try { if (self.npcHasAbility && self.npcHasAbility(id, heals[b])) c = Math.max(c, TRIAGE.full); } catch (e) { console.warn('[safetynets] tend ability', e && e.message); }
        }
        return c;
      };
      var fit = function (id) {
        if (id === self.villagerId) return true;
        if ((v.away || {})[id] || (v.sick || {})[id]) return false;
        var p = self.vpOf ? self.vpOf(id) : null;
        if (p && p.dead) return false;
        var hp = health[id];
        return hp === undefined || hp >= TRIAGE.minHealth;
      };
      var people = [];
      try { people = this.campPeopleIds ? this.campPeopleIds('haven') : (v.roster || []); } catch (e) { console.warn('[safetynets] tend people', e && e.message); people = v.roster || []; }
      var healer = null;
      try { healer = this.campHealerId ? this.campHealerId('haven') : null; } catch (e) { console.warn('[safetynets] tend healer', e && e.message); }
      var best = null, bestSkill = 0;
      for (var i = 0; i < people.length; i++) {
        var id = people[i];
        if (!fit(id)) continue;
        var sk = skillOf(id);
        if (id === healer) sk = Math.max(sk, TRIAGE.tendBar);
        if (sk < TRIAGE.tendBar) continue;
        if (sk > bestSkill || (sk === bestSkill && best !== null && String(id).localeCompare(String(best)) < 0)) { best = id; bestSkill = sk; }
      }
      if (!best) return { ok: false, why: 'No one at Haven knows how to tend the sick.' };
      var k = Math.max(0, Math.min(1, (bestSkill - TRIAGE.floor) / (TRIAGE.full - TRIAGE.floor)));
      var nm = best === this.villagerId ? 'You' : String(_first(this, best) || 'Someone');
      return { ok: true, vid: best, name: nm.charAt(0).toUpperCase() + nm.slice(1), skill: bestSkill, k: k };
    },

    // _triageRun: the triage choice, played. mode 'triage' (tend everyone),
    // 'triage-worst' (the severe cases get the care), 'triage-hale' (the
    // walking sick mend fast and get back to work). The wounded are tended
    // in every variant (+25) — the choice is about the SICK. One approach
    // per relief: answering any variant spends all three.
    _triageRun(mode, rel) {
      var v = this.state.village || {};
      var sickIds = Object.keys(v.sick || {});
      var wounded = [];
      try {
        for (var i = 0; i < (v.roster || []).length; i++) {
          var vid = v.roster[i];
          if (vid !== this.villagerId && (v.health || {})[vid] !== undefined && (v.health[vid] || 100) < 70) wounded.push(vid);
        }
      } catch (e) {}
      if (!sickIds.length && !wounded.length) { this.say('"Nobody\'s hurt enough to need the tents," says ' + rel.speaker + '. "Save it for when there is."'); return 'noneed'; }
      var tender = this.triageTender();
      if (!tender.ok) { this.say('"Tents are just cloth without someone who knows how to tend," says ' + rel.speaker + '. "' + tender.why + '" (No tender: nothing spent; the choice stays open.)'); return 'notender'; }
      var K = tender.k;
      var cost = mode === 'triage-worst' ? 1200 : 800;
      var paid = 0;
      try { paid = this._removePantryKcal(cost); } catch (e) {}
      if (paid < cost) { this.say('"The bins can\'t cover broth and bandages," says ' + rel.speaker + ', quietly. "We don\'t have ' + cost.toLocaleString() + ' kcal to burn on tending." (Triage needs ' + cost.toLocaleString() + ' kcal in the pantry — honest cost, honestly refused.)'); return 'short'; }
      rel.used.triage = true; rel.used['triage-worst'] = true; rel.used['triage-hale'] = true;
      var nurse = tender.name;
      // TRIAGE HYGIENE (fix-disease 2026-10-13): the tents mean boiled water
      // and clean bandages — the narration always promised it, the mechanics
      // never delivered. While the tents stand (3 days), the dirty-water gut
      // rot vector is suppressed and wound infection is halved. Ticks in the
      // brush are untouched — tents don't follow foragers. This is what stops
      // an outbreak from OUTRUNNING the triage: the care shortens the sick,
      // the hygiene stops the well from joining them.
      try {
        var day = (this.state.scholar || {}).day || 0;
        v.triageHygiene = { until: day + 3, by: nurse, tender: tender.vid };
      } catch (e) {}
      var worstNames = [];
      for (var s2 = 0; s2 < sickIds.length; s2++) {
        var rec = v.sick[sickIds[s2]];
        var sev = rec.severity || 1;
        var shift = 2;
        if (mode === 'triage-worst') {
          shift = sev >= 2 ? 4 : 1;
          if (sev >= 2 && K >= 1) {
            worstNames.push(_first(this, sickIds[s2]));
            // Intensive tending doesn't just shorten the fever — it takes the
            // edge off. Severe cases step down one severity (min 1). The
            // player's personal treatment does this too (treatSickVillager);
            // the tents do it slower and costlier, once per relief.
            rec.severity = Math.max(1, sev - 1);
          }
        }
        else if (mode === 'triage-hale') { shift = sev <= 1 ? 4 : 1; }
        rec.daysLeft = Math.max(1, (rec.daysLeft || 3) - Math.round(shift * K));
      }
      for (var w = 0; w < wounded.length; w++) {
        var vid2 = wounded[w];
        v.health = v.health || {};
        var _triBefore = ((v.health[vid2] !== undefined) ? v.health[vid2] : 100);
        v.health[vid2] = Math.min(100, _triBefore + Math.round(25 * K));
        // HEALER ROAD (XP coverage, 2026-11-05): a wounded person tended back
        // from the brink is a save (the care_survived shape) — record it for
        // the camp healer, who does the tending. noteCareRescue's own
        // presence check decides whether the scene counts; a non-critical
        // tending simply records nothing.
        try {
          var _triHealer = tender.vid;
          var _triScene = (this.campHealerId && this.campHealerId('haven')) ? 'haven' : 'camp';
          if (_triHealer && _triHealer !== this.villagerId && _triBefore <= 25 && v.health[vid2] > 25 && this.noteCareRescue)
            this.noteCareRescue(_triHealer, vid2, _triBefore, v.health[vid2], 100, 'triage', _triScene);
        } catch (e) {}
      }
      // HEALING DEED (XP coverage, 2026-11-05): running the triage tents is
      // healing work — the deed credits the camp healer who does the tending
      // (the player if the bearer is the healer). No healer, no credit: the
      // tents don't tend themselves.
      try {
        if (tender.vid !== this.villagerId && this.creditDeed) this.creditDeed(tender.vid, 'healing');
        else if (tender.vid === this.villagerId && this.noteDeed) this.noteDeed('healing');
      } catch (e) {}
      var dd = function (n) { var d = Math.round(n * K); return d === 1 ? 'a day' : d + ' days'; };
      var hands = K >= 1 ? '' : ' (' + nurse + ' knows the work, not all of it: the care goes as far as their hands do.)';
      if (mode === 'triage-worst') {
        this.say('⛺ Triage tents go up — the worst first. ' + nurse + ' doesn\'t leave their side: broth by the spoonful, the watch in shifts, no sleep. (-' + paid.toLocaleString() + ' kcal, said aloud and spent.)');
        this.say((worstNames.length ? worstNames.join(', ') : 'The worst') + ' get intensive tending: their fevers break ' + dd(4) + ' sooner' + (K >= 1 ? ' and the worst of it passes — they step back from the brink' : '') + '. The walking sick get broth and a blessing — ' + dd(1) + ' sooner. We\'re betting the mild pull through on their own.' + hands);
      } else if (mode === 'triage-hale') {
        this.say('⛺ Triage tents go up — the walking sick first. ' + nurse + ' gets the mild cases back on their feet fast: back to the treeline in days, not weeks. (-' + paid.toLocaleString() + ' kcal, said aloud and spent.)');
        this.say('The mild mend ' + dd(4) + ' sooner. The severe get broth and watching — ' + dd(1) + ' sooner. We\'re betting the strong pull through on their own.' + hands);
      } else {
        this.say('⛺ Triage tents go up. ' + nurse + ' runs them — broth, boiled water, clean bandages, no sleep. (-' + paid.toLocaleString() + ' kcal from the pantry, said aloud and spent.)');
        if (sickIds.length || wounded.length) this.say((sickIds.length ? 'The sick get real tending: every fever breaks ' + dd(2) + ' sooner. ' : '') + 'The hurt get stitched and splinted.' + hands);
      }
      this.say('And while the tents stand — three days — the water gets boiled and every wound gets cleaned. Nobody new should catch it from the cistern.');
      return mode;
    },

    // answerRelief: the options, each honest, each once per relief.
    // TRIAGE CHOICE (crisis-recovery 2026-10-13): 'triage' tends everyone;
    // 'triage-worst' puts the care on the severe cases; 'triage-hale' gets
    // the walking sick back to the treeline fast. Choosing who gets the
    // care IS the triage — one approach per relief, said aloud.
    answerRelief(opt) {
      var st = this.state;
      var rel = st.relief;
      if (!rel) { this.say('No relief on the table right now.'); return null; }
      if (rel.used[opt]) { this.say(rel.speaker + ' shakes their head. "Already done — we don\'t get to spend that twice."'); return 'used'; }
      var v = st.village || {};
      if (opt === 'triage' || opt === 'triage-worst' || opt === 'triage-hale') {
        return this._triageRun(opt, rel);
      }
      if (opt === 'rations') {
        rel.used.rations = true;
        var day = _day(this);
        v.rationing = { until: day + 3, votedDay: day };
        var before = v.morale;
        v.morale = 'strained';
        this.say('🗳️ The rationing vote passes — half rations, three days, everyone, no exceptions. (You eat half too: your evening pantry meal draws half, and you put the rest back in the bins.)');
        this.say('The vote costs something you can\'t eat: the village mood goes from "' + (before || 'steady') + '" to strained. Grumbling around the fire tonight.');
        try { if (this.leadShift) this.leadShift('unity', -1); } catch (e) {}
        try { if (this.journalNote) this.journalNote('village', 'relief', 'Rationing voted: half rations until day ' + (day + 3) + '.'); } catch (e) {}
        return 'rations';
      }
      if (opt === 'hunt') {
        var plan = this.reliefHuntPlan();
        if (!plan.ok) { this.say(plan.why); return 'noneed'; }
        var took = [], self0 = this;
        for (var hi = 0; hi < plan.hunters.length; hi++) {
          var ar = null;
          try { ar = this.assignTask(plan.hunters[hi], 'hunt'); } catch (e) { console.warn('[safetynets] hunt duty', e && e.message); }
          if (ar && ar.ok) took.push(plan.hunters[hi]);
        }
        if (!took.length) { this.say('"Nobody\'s taking the bows out tonight," says ' + rel.speaker + '. (Every hunter asked said no.)'); return 'refused'; }
        rel.used.hunt = true;
        this.say('🏹 ' + took.map(function (id) { return _first(self0, id); }).join(', ') + ' take up the hunt. What comes home is what they catch, and the wild fights back.');
        try { if (this.journalNote) this.journalNote('village', 'relief', 'Hunters sent out: ' + took.length + ', day ' + _day(this) + '.'); } catch (e) { console.warn('[safetynets] journal', e && e.message); }
        return 'hunt';
      }
      if (opt === 'rally') {
        // RALLY (crisis-recovery 2026-10-13): the leader rallies the village
        // at a cost. A NAMED villager (never the System, never the player)
        // spends themselves going tent to tent; the village works a second
        // shift for three days — food work yields half again. The cost is
        // said now, not later: the speaker doesn't sleep (-12 health), every
        // worker runs ragged (-2 health/day, -4 on empty stomachs), and if
        // the crisis takes someone during the push, unity pays (the speech
        // didn't save them). Once per relief.
        rel.used.rally = true;
        var rday = _day(this);
        var spkVid = _speakerVid(this);
        var spk = spkVid ? _first(this, spkVid) : 'Someone by the fire';
        var fallenAtStart = 0;
        try { fallenAtStart = (v.fallen || []).length; } catch (e) {}
        v.rally = { until: rday + 2, speaker: spkVid, speakerName: spk, fallenAtStart: fallenAtStart };
        if (spkVid) {
          v.health = v.health || {};
          var shp = (v.health[spkVid] !== undefined) ? v.health[spkVid] : 100;
          v.health[spkVid] = Math.max(1, shp - 12);
        }
        this.say('🔥 ' + spk + ' doesn\'t sit down for three days. Tent to tent, fire to fire: "We work. We eat. We live. Second shift — everybody."');
        this.say('For three days, food work — foraging, fishing, hunting — runs a second shift: every food duty is worked twice. The cost is said now, not later: everybody who works runs ragged (-2 health a day, -4 on empty stomachs), ' + spk + ' runs on fumes (-12 health, no sleep). And if the crisis takes someone while we\'re pushing, the village will remember the speech didn\'t save them.');
        try { if (this.journalNote) this.journalNote('village', 'relief', spk + ' rallied the village (3d second shift), day ' + rday + '.'); } catch (e) {}
        return 'rally';
      }
      if (opt === 'dismiss') {
        return this.resolveRelief('dismissed');
      }
      this.say('Triage (tend everyone, the worst first, or the walking sick first), a rationing vote, sending the hunters, or a rally — those are the options on the table.');
      return null;
    },

    // reliefHuntPlan(): who the speaker would send. The best hunters at
    // Haven by the hunt duty's own competence (villagerCompetence 'hunt'),
    // present, alive, fit for the treeline and not already hunting; ties by
    // id. -> {ok, hunters:[vid]} or {ok:false, why}
    reliefHuntPlan() {
      var v = this.state.village || {};
      var self = this, health = v.health || {}, asg = v.assignments || {};
      var anyHunting = false;
      var cands = (v.roster || []).filter(function (id) {
        if (id === self.villagerId) return false;
        if ((v.away || {})[id]) return false;
        try { if (self._isAwayVid && self._isAwayVid(id)) return false; } catch (e) { console.warn('[safetynets] away', e && e.message); }
        var p = self.vpOf ? self.vpOf(id) : null;
        if (p && p.dead) return false;
        if (asg[id] && asg[id].task === 'hunt') { anyHunting = true; return false; }
        var hp = health[id];
        return hp === undefined || hp >= RELIEF_HUNT.minHealth;
      });
      if (!cands.length) return { ok: false, why: anyHunting ? 'The hunters are already out on the hunt.' : 'No one fit to hunt: everyone\'s down or gone.' };
      var comp = {};
      for (var i = 0; i < cands.length; i++) { var c = 1; try { c = this.villagerCompetence(cands[i], 'hunt'); } catch (e) { console.warn('[safetynets] hunt competence', e && e.message); } comp[cands[i]] = c; }
      cands.sort(function (a, b) { return comp[b] - comp[a] || String(a).localeCompare(String(b)); });
      return { ok: true, hunters: cands.slice(0, RELIEF_HUNT.party) };
    },

    // resolveRelief: the moment passes.
    resolveRelief(why) {
      var st = this.state;
      var rel = st.relief;
      if (!rel) return null;
      st.relief = null;
      if (why === 'expired') this.say('The relief moment passes — the crisis runs its own course now. What you did stands; what you didn\'t, doesn\'t.');
      else if (why === 'dismissed') this.say(rel.speaker + ' nods slowly. "Then we endure it plain. So be it."');
      return why;
    },

    // ---------- NEIGHBOR-VILLAGE AID FLOWS ----------

    // _linkById: links are keyed by id in the UI; linkWith() takes a village id.
    _linkById(linkId) {
      try {
        var links = this.hierarchyState();
        for (var i = 0; i < links.length; i++) if (links[i].id === linkId) return links[i];
      } catch (e) {}
      return null;
    },

    // aidLedger: per-village memory of aid given/received.
    aidLedger(villageId) {
      var st = this.state;
      st.aidLedger = st.aidLedger || {};
      if (!st.aidLedger[villageId]) st.aidLedger[villageId] = { lastReqDay: -99, givenKcal: 0, receivedKcal: 0, ingratitude: 0 };
      return st.aidLedger[villageId];
    },

    // aidRequestable: can Haven ask this link for aid? Returns {kinds} or
    // {blocked: reason}. Knowledge-gated: the move must be LEARNED.
    aidRequestable(linkId) {
      var st = this.state;
      if (!st.aidKnown) return { blocked: 'Haven hasn\'t learned that villages ASK each other for aid — that knowledge arrives via gossip, travelers, or an offer.' };
      // _linkById: links are keyed by id in the UI; linkWith takes a village id.
      var link = this._linkById(linkId);
      if (!link || link.status !== 'active') return { blocked: 'No active link — no one to ask.' };
      if ((link.trust || 0) < AID_ASK_TRUST) return { blocked: 'Trust ' + (link.trust || 0) + ' < ' + AID_ASK_TRUST + ' — the ask wouldn\'t carry.' };
      var sg = this.aidQuestStruggle();
      if (!sg.struggling) return { blocked: 'Haven\'s stores are fine — the ask wouldn\'t carry. (Aid is for struggling villages, honestly.)' };
      var vid = _otherId(this, link);
      var led = this.aidLedger(vid);
      var day = _day(this);
      if (day - led.lastReqDay < 7) return { blocked: 'Already asked them ' + (day - led.lastReqDay) + 'd ago — one ask per village per week.' };
      var out = (st.aidOut || []).concat(st.aidInbound || []);
      for (var i = 0; i < out.length; i++) if (out[i].villageId === vid) return { blocked: 'Word is already on the road to them — wait for the answer.' };
      return { kinds: ['food', 'medicine', 'hands'] };
    },

    // requestAid: Haven asks. linkId is the hierarchy link id (what the UI
    // passes); the village id is derived from it. The ask travels by runner
    // (real day-parts); the far end decides when the runner arrives.
    requestAid(linkId, kind) {
      var link = this._linkById(linkId);
      var villageId = link ? _otherId(this, link) : null;
      if (!villageId) { this.say('No such link.'); return 'blocked'; }
      var chk = this.aidRequestable(linkId);
      if (chk.blocked) { this.say(chk.blocked); return 'blocked'; }
      if (chk.kinds.indexOf(kind) < 0) { this.say('Food, medicine, or hands — those are the asks.'); return null; }
      var vn = _vname(this, villageId);
      var parts = 2, face = _face(this, villageId);
      try { parts = Math.max(2, this.aidPartsFor(villageId)); } catch (e) {}
      var runner = _speaker(this);
      var amount = kind === 'food' ? 2000 : kind === 'medicine' ? 1 : 2;
      var req = { villageId: villageId, kind: kind, amount: amount, partsLeft: parts, face: face, askedDay: _day(this) };
      this.state.aidOut = this.state.aidOut || [];
      this.state.aidOut.push(req);
      this.aidLedger(villageId).lastReqDay = _day(this);
      var what = kind === 'food' ? '2,000 kcal of food' : kind === 'medicine' ? 'medicine for the sick' : 'two pairs of hands for a few days';
      this.say('🏃 ' + runner + ' takes the road to ' + vn + ' with Haven\'s plea: ' + what + '. (' + this.partWords(parts) + ' there, as long back with the answer. The road is real.)');
      try { if (this.journalNote) this.journalNote('village', 'aid', 'Asked ' + vn + ' for ' + kind + ', day ' + _day(this) + '.'); } catch (e) {}
      return req;
    },

    // resolveAidOut: the runner arrives; the far end decides — aloud, fast.
    resolveAidOut(req) {
      var st = this.state;
      var link = null, ov = null;
      try { link = this.linkWith(req.villageId); } catch (e) {}
      try { ov = this._otherVillage(req.villageId); } catch (e) {}
      var vn = _vname(this, req.villageId);
      var sp = _face(this, req.villageId);
      if (!link || link.status !== 'active') {
        this.say(req.face + ' comes home: the link with ' + vn + ' is gone — no one to ask anymore.');
        return 'nolink';
      }
      // THEIR SITUATION, honestly: mid-crisis villages can't give; poor
      // villages say so.
      if (ov && ov.crisis) {
        this.say('"' + sp + ' of ' + vn + ': "Our own door has teeth in it. We can\'t spare a grain — may your door hold." (Refused — their crisis, said aloud.)');
        try { this._linkNote(link, 'aid', 'Could not answer Haven\'s ' + req.kind + ' ask: mid-crisis.'); } catch (e) {}
        return 'refused';
      }
      var theirPantry = (ov && ov.pantryKcal) || 0;
      var cost = req.kind === 'food' ? 2000 : req.kind === 'medicine' ? 1500 : 3000;
      if (theirPantry < cost + 4000) {
        this.say('"' + sp + ' looks at their own bins, then at your runner. "' + vn + ' is thin ourselves — we can\'t spare it. Ask again when the green comes back." (Refused — their pantry is honestly bare: ~' + Math.round(theirPantry).toLocaleString() + ' kcal.)');
        try { this._linkNote(link, 'aid', 'Refused Haven\'s ' + req.kind + ' ask: pantry bare.'); } catch (e) {}
        link.trust = Math.max(0, (link.trust || 0) - 2);
        return 'refused';
      }
      var led = this.aidLedger(req.villageId);
      var score = (link.trust || 0) + R() * 24 - 12;
      if ((led.givenKcal || 0) > (led.receivedKcal || 0)) score += 10; // they owe you — credit is real
      if (req.kind === 'hands') score -= 5; // people are dear
      if (score < 45) {
        var reasons = [
          '"' + sp + ': "Our foragers can\'t leave our fields — not for this."',
          '"' + vn + ' has its own mouths," says ' + sp + '. "We\'re sorry. Truly."',
        ];
        this.say(reasons[Math.floor(R() * reasons.length)] + ' (Refused — the ask didn\'t carry. Trust ' + (link.trust || 0) + '.)');
        try { this._linkNote(link, 'aid', 'Refused Haven\'s ' + req.kind + ' ask: the ask didn\'t carry.'); } catch (e) {}
        link.trust = Math.max(0, (link.trust || 0) - 2);
        return 'refused';
      }
      // ACCEPTED: their stores thin for real; the delivery marches.
      ov.pantryKcal = Math.max(0, theirPantry - cost);
      var parts = 2;
      try { parts = Math.max(2, this.aidPartsFor(req.villageId)); } catch (e) {}
      var leader = null;
      try { leader = this.aidFaceFor(req.villageId); } catch (e) {}
      var del = { villageId: req.villageId, kind: req.kind, amount: req.amount, cost: cost, partsLeft: parts, face: (leader ? _faceName(leader) : sp), sentDay: _day(this) };
      st.aidInbound = st.aidInbound || [];
      st.aidInbound.push(del);
      if ((link.trust || 0) >= 60) {
        link.trust = Math.min(100, (link.trust || 0) + 3);
        this.say('"' + del.face + ' of ' + vn + ': "Old friends don\'t count the grain. ' + this.partWords(parts) + ' — hold on." (Trust ' + link.trust + '.)');
      } else {
        this.say('"' + del.face + ' of ' + vn + ': "We\'ll send it. ' + cost.toLocaleString() + ' kcal of our work, or the trust of it — remember it." ' + this.partWords(parts).replace(/^./, c => c.toUpperCase()) + '.');
        try { this._linkNote(link, 'aid', 'Sent Haven ' + req.kind + ' (' + cost.toLocaleString() + ' kcal cost to them).'); } catch (e) {}
      }
      return 'accepted';
    },

    // resolveAidInbound: the delivery walks in — real goods, real people.
    resolveAidInbound(del) {
      var vn = _vname(this, del.villageId);
      var led = this.aidLedger(del.villageId);
      led.receivedKcal = (led.receivedKcal || 0) + (del.cost || 0);
      if (del.kind === 'food') {
        try { this.stockPantry(del.amount, 'Aid from ' + vn, { pieceKcal: 500 }); } catch (e) {}
        this.say('🎁 ' + del.face + ' of ' + vn + ' walks in with pack-mules and full baskets: ' + del.amount.toLocaleString() + ' kcal, into Haven\'s bins — real pieces, honestly counted. "Eat. We\'ll settle the books when the green comes back."');
      } else if (del.kind === 'medicine') {
        // medicine for the sick: the sickest villager is treated, for real
        var v = this.state.village || {};
        var sickIds = Object.keys(v.sick || {});
        if (sickIds.length) {
          var target = sickIds[0], tl = 9999;
          for (var i = 0; i < sickIds.length; i++) {
            var rec = v.sick[sickIds[i]] || {};
            if ((rec.daysLeft || 99) < tl) { tl = rec.daysLeft || 99; target = sickIds[i]; }
          }
          delete v.sick[target];
          this.say('💊 ' + del.face + ' of ' + vn + ' brings bitter bark and careful hands — ' + _first(this, target) + '\'s fever breaks by nightfall. (Real cure: the sickness is gone, not eased.)');
          try { if (this.remember) this.remember(target, 'recovered', 'treated with ' + vn + ' medicine'); } catch (e) {}
        } else {
          this.say('💊 ' + del.face + ' of ' + vn + ' arrives with medicine — but nobody\'s sick anymore. They leave the remedies anyway: "For next time. There\'s always a next time."');
          try { this.stockPantry(600, 'Remedy stores from ' + vn, { pieceKcal: 300 }); } catch (e) {}
        }
      } else if (del.kind === 'hands') {
        this.state.aidHands = { villageId: del.villageId, daysLeft: 3, names: [del.face, 'a second pair of hands'] };
        try {
          var ov = this._otherVillage(del.villageId);
          var faces = (ov && ov.aidFaces) || [];
          if (faces[1]) this.state.aidHands.names = [del.face, _faceName(faces[1])];
        } catch (e) {}
        this.say('🤝 ' + this.state.aidHands.names.join(' and ') + ' of ' + vn + ' settle in for three days — their own bellies first, the surplus in your bins. (+1,200 kcal/day while they work your treeline.)');
      }
      try { if (this.journalNote) this.journalNote('village', 'aid', vn + ' delivered ' + del.kind + ' aid, day ' + _day(this) + '.'); } catch (e) {}
      return del.kind;
    },

    // aidCardsWaitOut(day): the one waiting rule (fireWaitOver). The food
    // offered was never in Haven's stores (answerAidOffer takes it from
    // their pantry only on accept), so walking home with it moves nothing.
    // Being left standing costs what the unanswered beg costs (opinion -4).
    // You hear it only if you were home to see them go. A card opened under
    // an older save (no waitsAtFire) closes on the next dawn, no penalty.
    aidCardsWaitOut(day) {
      var st = this.state;
      var here = false;
      try { here = !!(this.playerAtHaven && this.playerAtHaven()); } catch (e) { console.warn('[safetynets] aid wait presence', e); }
      var self = this;
      function walk(card, line) {
        if (!card.waitsAtFire) return;
        try { if (self._nudgeOpinion) self._nudgeOpinion(card.villageId, -4); } catch (e) { console.warn('[safetynets] aid wait opinion', e); }
        if (here) self.say(line);
      }
      var of = st.pendingAidOffer;
      if (of && (this.fireWaitOver(of.offerDay, day) || !of.waitsAtFire)) {
        st.pendingAidOffer = null;
        walk(of, (of.face || 'Their runner') + ' waits ' + this.fireWaitWords(this.fireWaitDays()) + ' at your fire with the mules loaded. Nobody answers. They lead them back to ' + _vname(this, of.villageId) + ', grain and all. They\'ll remember the silence.');
      }
      var beg = st.pendingAidBeg;
      if (beg && (this.fireWaitOver(beg.begDay, day) || !beg.waitsAtFire)) {
        st.pendingAidBeg = null;
        walk(beg, (beg.face || 'Their runner') + ' waits ' + this.fireWaitWords(this.fireWaitDays()) + ' at your fire, getting thinner. Nobody answers. They walk back to ' + _vname(this, beg.villageId) + ' with nothing. They\'ll remember the silence.');
      }
    },

    // answerAidOffer: a richer neighbor OFFERED. Accept with grace or refuse
    // with pride — both remembered.
    answerAidOffer(how) {
      if (this.over) return null; // epilogue guard (r335): no verbs past the ending
      var st = this.state;
      var of = st.pendingAidOffer;
      if (!of) { this.say('No aid offer on the table.'); return null; }
      st.pendingAidOffer = null;
      var link = null;
      try { link = this.linkWith(of.villageId); } catch (e) {}
      var vn = _vname(this, of.villageId);
      st.aidKnown = true;
      if (how === 'accept') {
        var parts = 2;
        try { parts = Math.max(2, this.aidPartsFor(of.villageId)); } catch (e) {}
        st.aidInbound = st.aidInbound || [];
        st.aidInbound.push({ villageId: of.villageId, kind: of.kind, amount: of.amount, cost: of.amount, partsLeft: parts, face: of.face, sentDay: _day(this) });
        try {
          var ov = this._otherVillage(of.villageId);
          if (ov) ov.pantryKcal = Math.max(0, (ov.pantryKcal || 0) - of.amount);
        } catch (e) {}
        if (link) link.trust = Math.min(100, (link.trust || 0) + 4);
        this.say('You accept ' + vn + '\'s ' + of.kind + ' — ' + of.amount.toLocaleString() + ' kcal on the road, ' + this.partWords(parts) + ' out. ' + of.face + ' clasps your runner\'s shoulder. "That\'s what the fire network is FOR." (Trust +4.)');
        try { if (this.journalNote) this.journalNote('village', 'aid', 'Accepted ' + vn + ' aid offer (' + of.kind + '), day ' + _day(this) + '.'); } catch (e) {}
        return 'accepted';
      }
      if (link) {
        link.trust = Math.max(0, (link.trust || 0) - 3);
        try { if (this._nudgeOpinion) this._nudgeOpinion(of.villageId, -5); } catch (e) {}
      }
      this.say('You refuse ' + vn + '\'s offer — pride, or principle. ' + of.face + '\'s face closes. "As you say." (Trust -3. Pride is expensive.)');
      return 'refused';
    },

    // answerAidBeg: a struggling neighbor begs from YOU. Give real food or
    // refuse aloud — ingratitude is ledgered and travels.
    answerAidBeg(how) {
      var st = this.state;
      var beg = st.pendingAidBeg;
      if (!beg) { this.say('No one is begging.'); return null; }
      st.pendingAidBeg = null;
      var link = null, ov = null;
      try { link = this.linkWith(beg.villageId); } catch (e) {}
      try { ov = this._otherVillage(beg.villageId); } catch (e) {}
      var vn = _vname(this, beg.villageId);
      st.aidKnown = true; // watching a beg teaches the move
      var led = this.aidLedger(beg.villageId);
      if (how === 'give') {
        var paid = 0;
        try { paid = this._removePantryKcal(beg.amount); } catch (e) {}
        if (paid < beg.amount) {
          this.say('"Our bins are bare too," you tell ' + beg.face + ' — and they can SEE it. No shame in an honest no. (' + paid.toLocaleString() + ' kcal was all there was — you say so, they see it.)');
          if (link) link.trust = Math.max(0, (link.trust || 0) - 2);
          return 'short';
        }
        try { if (ov) ov.pantryKcal = (ov.pantryKcal || 0) + paid; } catch (e) {}
        try { if (this.fedVillage) this.fedVillage(beg.villageId, paid); } catch (e) { console.warn('[ledger] fed', e); }
        led.givenKcal = (led.givenKcal || 0) + paid;
        if (link) {
          link.trust = Math.min(100, (link.trust || 0) + 4);
          link.aidCreditKcal = (link.aidCreditKcal || 0) + paid; // they owe you — future asks carry +10
          try { this._linkNote(link, 'aid', 'Gave ' + vn + ' ' + paid.toLocaleString() + ' kcal aid. Credit stands.'); } catch (e) {}
        }
        this.say('You give ' + vn + ' ' + paid.toLocaleString() + ' kcal from Haven\'s bins — real food, honestly counted. ' + beg.face + ' weeps, openly. "The fire network. That\'s what it\'s FOR." (Trust +4. They owe you — the ledger remembers.)');
        return 'gave';
      }
      // refuse
      try { if (this.applicantDeed) this.applicantDeed(beg.villageId, 'begRefused'); } catch (e) { console.warn('[safetynets] deed', e && e.message); }
      var debt = (led.receivedKcal || 0) > (led.givenKcal || 0);
      if (link) {
        var hit = debt ? 10 : 5;
        link.trust = Math.max(0, (link.trust || 0) - hit);
        if (debt) {
          led.ingratitude = (led.ingratitude || 0) + 1;
          try { this._linkNote(link, 'aid', 'REFUSED ' + vn + ' after taking their aid. Ingratitude noted. (trust -' + hit + ')'); } catch (e) {}
          this.say('You turn ' + beg.face + ' away — after ' + vn + ' fed YOU. The silence afterward is its own weather. (Trust -' + hit + '. Word travels: Haven forgot who fed them.)');
          try { if (this.leadShift) this.leadShift('unity', -1); } catch (e) {}
        } else {
          try { this._linkNote(link, 'aid', 'REFUSED ' + vn + ' aid request. (trust -' + hit + ')'); } catch (e) {}
          this.say('You refuse ' + vn + ' — gently, honestly, aloud. ' + beg.face + ' nods like they expected it. (Trust -' + hit + '.)');
        }
      }
      return 'refused';
    },

    // aidKnownTick: the request move is LEARNED — gossip, travelers, offers.
    aidKnownTick() {
      var st = this.state;
      if (st.aidKnown) return null;
      if (_day(this) < 3) return null;
      if (!_links(this).length) return null;
      // WORD WITH THE TRADERS (w5 2026-12-17, no roll): five days of having
      // a link is five days of traders' talk; on the fifth you have heard.
      st.aidHeardDays = (st.aidHeardDays || 0) + 1;
      if (st.aidHeardDays < 5) return null;
      var ovs = [];
      try { ovs = (st.otherVillages || []).filter(function (v) { return v.generated; }); } catch (e) {}
      var a = ovs.length ? ovs[Math.floor(R() * ovs.length)] : null;
      var an = a ? (a.name || 'a far fire') : 'a far fire';
      var b = ovs.length > 1 ? ovs[Math.floor(R() * ovs.length)] : null;
      var bn = (b && b !== a) ? (b.name || 'another') : 'another fire';
      st.aidKnown = true;
      this.say('🗣️ Word with the traders: ' + an + ' sent ' + bn + ' grain when their stores ran thin — no tribute, no ceremony, just food on the road. That\'s a thing villages DO now.');
      this.say('(Learned: Haven can REQUEST aid from linked villages — food, medicine, hands. Find it on the Haven panel, under your links.)');
      try { if (this.journalNote) this.journalNote('village', 'aid', 'Learned villages send each other aid — day ' + _day(this) + '.'); } catch (e) {}
      return true;
    },

    // ---------- TICKS ----------

    // safetyNetsDayTick: rides endDay. Offers, deadlines, inbound offers,
    // neighbor begs, quest auto-checks, relief expiry is part-based.
    safetyNetsDayTick() {
      if (this.over) return;
      var st = this.state;
      var day = _day(this);
      // HUNGER RELIEF, EARLY (crisis-recovery 2026-10-13): the old wiring
      // fired the hunger relief only via fireCrisis('hunger-winter') at
      // hungryStreak>=3 — the same tick the village scatters (hungryDays>=3).
      // The beat existed, but the game was over before anyone could answer
      // it: 0 recoveries by construction. Now a named villager speaks up on
      // the FIRST hungry day, while there's still time to act. Once per
      // hunger episode (the flag clears when the village eats again).
      try {
        var vv = this.state.village || {};
        if ((vv.hungryDays || 0) === 0) vv._hungerReliefEpisode = false;
        // HUNGER RELIEF, EARLY — compound-aware (crisis leg r44 2026-10-23):
        // hunger compounding onto an open non-hunger relief escalates the
        // framing ("And now hunger, on top of it all") instead of being
        // swallowed by the !st.relief guard. Same-kind re-raise still blocked.
        if ((!st.relief || st.relief.kind !== 'hunger') && (vv.hungryDays || 0) >= 1 && !vv._hungerReliefEpisode) {
          var opened = this.raiseRelief('hunger', { early: true });
          if (opened) vv._hungerReliefEpisode = true;
        }
      } catch (e) {}
      // RALLY upkeep: exhaustion, expiry, blood price.
      try {
        var vr = this.state.village || {};
        if (vr.rally) {
          var hungryPush = (vr.hungryDays || 0) >= 1;
          var exDmg = hungryPush ? 4 : 2;
          var worked = vr._rallyWorked || {};
          var ragged = 0;
          for (var wid in worked) {
            if (!worked.hasOwnProperty(wid)) continue;
            if ((this.vpOf(wid) || {}).dead) continue;
            vr.health = vr.health || {};
            var wh = (vr.health[wid] !== undefined) ? vr.health[wid] : 100;
            // the push weakens, never kills outright — exhaustion is honest,
            // not a second crisis
            vr.health[wid] = Math.max(1, wh - exDmg);
            ragged++;
          }
          vr._rallyWorked = {};
          if (day > vr.rally.until) {
            var rl = vr.rally; vr.rally = null;
            var bloodPrice = false;
            try { bloodPrice = (vr.fallen || []).length > (rl.fallenAtStart || 0); } catch (e) {}
            if (bloodPrice) {
              try { if (this.leadShift) this.leadShift('unity', -1); } catch (e) {}
              this.say('🔥 The rally ends. ' + ragged + ' worked themselves ragged — and the crisis took someone anyway. "' + (rl.speakerName || 'The speaker') + '\'s speech didn\'t save them," somebody says, quietly. The village remembers. (Unity -1.)');
            } else {
              this.say('🔥 The rally ends. ' + (ragged ? ragged + ' worked themselves ragged for three days — and nobody died on the push. ' : 'Nobody had the strength left to push — ') + (rl.speakerName || 'Someone') + ' finally sleeps.');
            }
            try { if (this.journalNote) this.journalNote('village', 'relief', 'Rally ended day ' + day + (bloodPrice ? ' (blood price).' : '.')); } catch (e) {}
          }
        }
      } catch (e) {}
      // quest offer
      try { this.offerAidQuest(); } catch (e) {}
      // pending offer expires
      if (st.pendingAidQuest && day > st.pendingAidQuest.offerDay + 2) {
        st.pendingAidQuest = null;
        this.sysSay('"...FINE. THE OFFER EXPIRES. WE WILL PRETEND WE NEVER CARED."');
      }
      // active quest: deadline + auto-checks
      var q = st.activeAidQuest;
      if (q) {
        if (day > q.deadlineDay) {
          st.activeAidQuest = null;
          var ledger = st.aidQuestLedger = st.aidQuestLedger || { lastOfferDay: 0, done: 0, failed: 0 };
          ledger.failed += 1;
          this.sysSay('"THE CLOCK RAN OUT. WE NOTICED. ENCOURAGEMENT: CANCELLED."');
          try { this.state.scholar.integration = Math.max(0, (this.state.scholar.integration || 0) - 2); } catch (e) {}
          try { if (this.journalNote) this.journalNote('system', 'aid', 'Aid quest expired (' + q.kind + '), day ' + day + '.'); } catch (e) {}
        } else {
          try { this.aidQuestCheckTreat(); } catch (e) {}
          try { this.aidQuestCheckLearn(); } catch (e) {}
        }
      }
      // aid-hands crews work their 3 days
      if (st.aidHands) {
        try { this.stockPantry(1200, 'Aid crew haul', { pieceKcal: 400 }); } catch (e) {}
        st.aidHands.daysLeft -= 1;
        if (st.aidHands.daysLeft <= 0) {
          var vn = _vname(this, st.aidHands.villageId);
          this.say('🤝 ' + (st.aidHands.names || []).join(' and ') + ' head home to ' + vn + ' — three days\' work in your bins, their own road under their feet. "That\'s what the fire network is FOR."');
          st.aidHands = null;
        }
      }
      // AN AID CARD WAITS AS A BEGGAR DOES (w12 2026-12-26): nobody stands
      // at your fire for weeks. Closed before a new one can open.
      try { this.aidCardsWaitOut(day); } catch (e) { console.warn('[safetynets] aid cards wait', e); }
      // SILENCE IS AN ANSWER (hierarchy.js silenceWaitOut): the System's
      // favour, the links' calls and a counter-offer, once heard at Haven.
      try { if (this.silenceWaitOut) this.silenceWaitOut(day); } catch (e) { console.warn('[safetynets] silence', e); }
      // and a letter asking to join (membership.js lettersWaitOut)
      try { if (this.lettersWaitOut) this.lettersWaitOut(day); } catch (e) { console.warn('[safetynets] letters', e); }
      // inbound AID OFFERS: a rich linked neighbor notices you're hurting
      try {
        if (!st.pendingAidOffer && (st.aidOfferCdDay || -99) + 5 <= day) {
          var sg = this.aidQuestStruggle();
          // WORD TRAVELS (w5 2026-12-17, no roll): a rich neighbour hears
          // after three hard days in a row.
          st.aidStruggleDays = sg.struggling ? (st.aidStruggleDays || 0) + 1 : 0;
          if (sg.struggling) {
            var rich = null;
            var links = _links(this);
            for (var i = 0; i < links.length; i++) {
              var lid = _otherId(this, links[i]);
              if (!lid || links[i].status !== 'active') continue;
              var ov = null;
              try { ov = this._otherVillage(lid); } catch (e) {}
              if (ov && (ov.pantryKcal || 0) > 20000 && (!rich || (ov.pantryKcal || 0) > (rich.pantryKcal || 0))) rich = ov;
            }
            if (rich && st.aidStruggleDays >= 3) {
              st.aidStruggleDays = 0;
              st.aidOfferCdDay = day;
              var face = _face(this, rich.id);
              var amt = 1500 + Math.floor(R() * 1500);
              st.pendingAidOffer = { villageId: rich.id, kind: 'food', amount: amt, face: face, offerDay: day, waitsAtFire: true };
              st.aidKnown = true;
              this.say('🏃 ' + face + ' of ' + rich.name + ' walks into Haven unannounced, pack-mules behind. "Heard your bins are echoing. ' + rich.name + ' has grain to spare — ' + amt.toLocaleString() + ' kcal, no tribute, no ceremony. Say the word."');
              this.say('(Aid offer — accept or refuse from the beats row. Refusing costs pride: trust -3.)');
            }
          }
        }
      } catch (e) {}
      // neighbor BEGS: a thin linked village asks YOU
      try {
        if (!st.pendingAidBeg && (st.aidBegCdDay || -99) + 6 <= day && R() < 0.12) {
          var links2 = _links(this);
          var thin = null;
          for (var j = 0; j < links2.length; j++) {
            var lid2 = _otherId(this, links2[j]);
            if (!lid2 || links2[j].status !== 'active') continue;
            var ov2 = null;
            try { ov2 = this._otherVillage(lid2); } catch (e) {}
            if (ov2 && (ov2.pantryKcal || 0) < 5000 && (!thin || (ov2.pantryKcal || 0) < (thin.pantryKcal || 0))) thin = ov2;
          }
          if (thin) {
            st.aidBegCdDay = day;
            var face2 = _face(this, thin.id);
            var amt2 = 1200 + Math.floor(R() * 800);
            st.pendingAidBeg = { villageId: thin.id, kind: 'food', amount: amt2, face: face2, begDay: day, waitsAtFire: true };
            st.aidKnown = true;
            this.say('🥣 ' + face2 + ' of ' + thin.name + ' stands at your fire, thinner than pride allows. "' + thin.name + ' is eating bark. We\'re asking — ' + amt2.toLocaleString() + ' kcal, whatever you can spare. We\'ll remember it."');
            this.say('(They beg — give from the beats row, or refuse aloud. If they once fed you, refusing costs double.)');
          }
        }
      } catch (e) {}
      // gossip teaches the request move
      try { this.aidKnownTick(); } catch (e) {}
    },

    // safetyNetsPartTick: rides advancePart. Deliveries march; relief ticks.
    safetyNetsPartTick() {
      if (this.over) return;
      var st = this.state;
      // outbound asks arrive at the far end
      var out = st.aidOut || [];
      for (var i = out.length - 1; i >= 0; i--) {
        out[i].partsLeft -= 1;
        if (out[i].partsLeft <= 0) {
          var req = out.splice(i, 1)[0];
          try { this.resolveAidOut(req); } catch (e) {}
        }
      }
      // inbound deliveries arrive
      var inbound = st.aidInbound || [];
      for (var j = inbound.length - 1; j >= 0; j--) {
        inbound[j].partsLeft -= 1;
        if (inbound[j].partsLeft <= 0) {
          var del = inbound.splice(j, 1)[0];
          try { this.resolveAidInbound(del); } catch (e) {}
        }
      }
      // quest auto-checks (treat/learn complete between day ticks)
      try { this.aidQuestCheckTreat(); } catch (e) {}
      try { this.aidQuestCheckLearn(); } catch (e) {}
      // relief countdown: ~3 days of parts
      if (st.relief) {
        st.relief.partsLeft -= 1;
        if (st.relief.partsLeft <= 0) this.resolveRelief('expired');
      }
    },

  };

  for (var k in methods) { if (methods.hasOwnProperty(k)) G[k] = methods[k]; }

  // safetyNetsDayTick rides endDay — offers, deadlines, inbound beats.
  var _endDayS = G.endDay;
  if (_endDayS) G.endDay = function () {
    var r = _endDayS.apply(this, arguments);
    try { if (this.safetyNetsDayTick) this.safetyNetsDayTick(); } catch (e) {}
    return r;
  };

  // safetyNetsPartTick rides advancePart — deliveries march, relief ticks.
  var _advancePartS = G.advancePart;
  if (_advancePartS) G.advancePart = function () {
    var r = _advancePartS.apply(this, arguments);
    try { if (this.safetyNetsPartTick) this.safetyNetsPartTick(); } catch (e) {}
    return r;
  };

  // RALLY (crisis-recovery 2026-10-13): while v.rally holds, food duties are
  // worked twice a part — the second shift. The second resolution is the duty
  // itself (its own animal from the wildlife, its own forage, its own risk),
  // so what the shift adds comes from the world; until 2026-12-17 it was
  // half the catch again, from nothing. Marks who worked for the exhaustion
  // tick. Chain-safe.
  var _roaRally = G.resolveOneAssignment;
  if (_roaRally) G.resolveOneAssignment = function (vid, a) {
    var v = this.state.village || {};
    var day = 0;
    try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
    var rally = v.rally && v.rally.until >= day ? v.rally : null;
    var foodTask = rally && a && (a.task === 'forage' || a.task === 'hunt' || a.task === 'fish');
    if (!foodTask) return _roaRally.apply(this, arguments);
    var r = _roaRally.apply(this, arguments);
    // the second shift: the same duty, worked again by someone still alive
    // and still on it after the first
    var still = (v.assignments || {})[vid];
    if (!(this.vpOf(vid) || {}).dead && still && still.task === a.task) {
      try { _roaRally.apply(this, arguments); } catch (e) { console.warn('[safetynets] rally second shift', e && e.message); }
      try {
        v._rallyWorked = v._rallyWorked || {};
        v._rallyWorked[vid] = true;
      } catch (e) { console.warn('[safetynets] rally worked', e && e.message); }
    }
    return r;
  };

  // SICKNESS CASCADE -> relief (villager-driven; the System never speaks).
  var _vstS = G.villageSicknessTick;
  if (_vstS) G.villageSicknessTick = function () {
    var r = _vstS.apply(this, arguments);
    try {
      var v = this.state.village || {};
      var sickN = Object.keys(v.sick || {}).length;
      // Compound-aware (crisis leg r44 2026-10-23): sickness compounding onto
      // an open non-sickness relief escalates instead of being swallowed.
      if (sickN >= 2 && (!this.state.relief || this.state.relief.kind !== 'sickness') && !this.over) this.raiseRelief('sickness', { sickN: sickN });
    } catch (e) {}
    return r;
  };

  // RAID AFTERMATH -> relief.
  var _racS = G.resolveAidCrisis;
  if (_racS) G.resolveAidCrisis = function (how) {
    var crisis = null;
    try { crisis = this.aidCrisis(); } catch (e) {}
    var r = _racS.apply(this, arguments);
    try {
      if (r === 'fought' && crisis && crisis.raiders && (!this.state.relief || this.state.relief.kind !== 'raid') && !this.over) this.raiseRelief('raid', {});
    } catch (e) {}
    return r;
  };

  // STORM AFTERMATH -> relief (only when the storm actually hurt).
  var _rsfS = G.resolveStormFront;
  if (_rsfS) G.resolveStormFront = function () {
    var had = false, sheltered = true;
    try {
      had = !!((this.state.scholar || {}).stormFront);
      sheltered = (this.playerAtHaven && this.playerAtHaven()) || (this.isSafeTile && this.isSafeTile(this.map.px, this.map.py));
    } catch (e) {}
    var r = _rsfS.apply(this, arguments);
    try {
      if (had && !sheltered && (!this.state.relief || this.state.relief.kind !== 'storm') && !this.over) this.raiseRelief('storm', {});
    } catch (e) {}
    return r;
  };

  // HUNGER WINTER -> relief (the rationing answer lives here).
  var _fcS = G.fireCrisis;
  if (_fcS) G.fireCrisis = function (kind, ctx) {
    var r = _fcS.apply(this, arguments);
    try {
      if (r === true && kind === 'hunger-winter' && (!this.state.relief || this.state.relief.kind !== 'hunger') && !this.over) this.raiseRelief('hunger', {});
    } catch (e) {}
    return r;
  };

  // RATIONING: villagers eat half while the vote holds. The need halves —
  // the pantry draw halves with it. Restored after the call.
  var _vmdS = G.villagerMealDay;
  if (_vmdS) G.villagerMealDay = function (vid, person, v, ctx) {
    var day = 0, ration = false, saved = null, had = false;
    try {
      day = (this.state.scholar || {}).day || 0;
      ration = !!(v && v.rationing && v.rationing.until >= day);
    } catch (e) {}
    if (ration && person && !person._rationHalf) {
      had = true; saved = person.kcalPerDay;
      person.kcalPerDay = Math.round((saved || 2000) * 0.5);
      person._rationHalf = true;
    }
    try { return _vmdS.apply(this, arguments); }
    finally { if (had) { person.kcalPerDay = saved; person._rationHalf = false; } }
  };

  // RATIONING: the player eats half too — the evening meal draws half, and
  // the rest goes back in the bins as real pieces. Said once per day.
  var _vmS = G.villageMeal;
  if (_vmS) G.villageMeal = function () {
    var day = 0, ration = false, v = null, returned = 0;
    var priorDeferred=this._harvestMealDeferred, priorMeal=this._harvestPantryMeal;
    this._harvestMealDeferred=true;
    this._harvestPantryMeal=null;
    try {
      v = this.state.village || {};
      day = (this.state.scholar || {}).day || 0;
      ration = !!(v.rationing && v.rationing.until >= day);
      var r = _vmS.apply(this, arguments);
      try {
      if (ration && v && (v.lastPlayerMeal || 0) > 0) {
        var give = Math.round(v.lastPlayerMeal / 2);
        if (give > 0) {
          var s = this.state.scholar;
          s.kcal = Math.max(0, (s.kcal || 0) - give);
          var meal=this._harvestPantryMeal;
          var shares=meal?this.blendHarvestShares(meal.draw.items.map(d=>({item:d.item,weight:d.units*d.effectiveKcal}))):{};
          const garden=meal?this.blendGardenShares(meal.draw.items.map(d=>({item:d.item,weight:d.units*d.effectiveKcal}))):{};
          if (this.stockPantry) this.stockPantry(give, 'Ration returned', { pieceKcal: 400, spoilBy: meal && this.drawSpoilBy ? this.drawSpoilBy(meal.draw) : undefined, risk: meal && this.drawReturnRisk ? this.drawReturnRisk(meal.draw) : undefined, harvestShares:shares, gardenShares:garden });
          returned=give;
          v.lastPlayerMeal = (v.lastPlayerMeal || 0) - give;
          if (v._rationSaidDay !== day) {
            v._rationSaidDay = day;
            this.say('You eat half and put the rest back in the bins. The vote holds — for everyone. (Rationing: -' + give.toLocaleString() + ' kcal from your meal, back in the pantry.)');
          }
        }
      }
      } catch (e) {
        // Preserve the original wrapper's recoverable return failure, with
        // a warning for the simulator instead of an empty catch.
        console.warn('[food] ration return failed',e);
        this._harvestPantryMeal=null;
      }
      var pending=this._harvestPantryMeal;
      if (pending) {
        var consumed=Math.max(0,pending.draw.taken-returned);
        var share=pending.draw.taken>0?consumed/pending.draw.taken:0;
        // A cap-clipped meal may refund more than it banked. No invented
        // nourishment: the observed primary credit minus the actual return.
        this.recordHarvestDraw(pending.eater,pending.draw,pending.route,
          Math.max(0,pending.nourishment-returned),share);
      }
      return r;
    } finally {
      if (priorDeferred===undefined) delete this._harvestMealDeferred;
      else this._harvestMealDeferred=priorDeferred;
      if (priorMeal===undefined) delete this._harvestPantryMeal;
      else this._harvestPantryMeal=priorMeal;
    }
  };

})();
