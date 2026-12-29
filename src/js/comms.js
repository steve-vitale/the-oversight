// @ontology
// system: comms
// description: Call-for-help chain (4 tiers) + the switchboard OFFICE — the mechanical core of inter-village cooperation.
// provides:
//   - aidCrisis()
//   - mustShowSaid(why, run, ask?): lines said inside run are flagged (ask() -> the day a decision they ask for is due: flagged missAsk, offered first) for the play loop's night and first light (systemFeed missFloor), for what a system says off-screen (world lane 2026-12-28)
//   - raiseAidCrisis(name, wave)
//   - resolveAidCrisis(how)
//   - callForHelp(tier, opts)
//   - aidSendRunner(opts)
//   - aidPickRunner()
//   - aidRunnerRoad(targetId) -> {path, parts, met, known}: the road a runner takes, around what it can, and what it cannot get past
//   - aidRunnerPreview() -> {targetId, name, road} for the nearest linked village, or null: what the card says before you send
//   - aidRunnerAway(vid)
//   - aidRoadHot()
//   - aidSignalFire()
//   - aidSystemRelay()
//   - aidCry(abilityId, targetId)
//   - aidCryAbilities()
//   - aidDistance(villageId)
//   - aidPartsFor(villageId)
//   - aidAskVillage(villageId, via, msg)
//   - aidAnswerOf(villageId, via, msg, wave) -> {ok, why, party, free, days, need, small}: whether a linked village can and will come, from its stores against the days its people are away, the people who would stand less its leader, and its leader's nerve (F2; no roll)
//   - aidFaceFor(villageId)
//   - aidHelpArrived(help)
//   - repayAidDebt(linkId)
//   - aidFight(vid, mdef, m, opts)
//   - aidAllyDown(villageId, face, allyName)
//   - commsTick()
//   - foreignCrisisTick()
//   - foreignCrisisVitals(ov) -> {parts:{door,raid,hunger,grief}, push}: what presses on another village today
//   - collectSystemFavor()
//   - answerSystemFavor(how)
//   - switchboard()
//   - switchboardLogWords(sw) -> what has passed through the relay, in words
//   - switchboardAvailable()
//   - switchboardCandidates()
//   - appointSwitchboard(vid)
//   - removeSwitchboard(why)
//   - switchboardRoute(msg)
//   - switchboardTalkerCost()
//   - switchboardStageTick()
//   - confrontSwitchboard()
// rules:
//   - holder_lifetime: committed death or permanent departure reopens the relay at actual death/removal/load/tick boundaries; temporary travel does not evict a living holder, and the successor must explicitly claim or accept the office (code: retireVacatedSwitchboard)
//   - four_tiers_honest_costs: runner (time in day-parts + real road danger), signal (loud/indiscriminate), system relay (garbled + favor owed), cry (build-gated, fast, honest). Help is never free and never guaranteed. (code: callForHelp)
//   - runner_road_danger: the runner can be hurt or die on the road, and only from what is on it: the runner walks the shortest road that keeps a tile from every monster; when none does, they must pass the nearest one and meet it in a played fight (fieldFight), dying, breaking away hurt and late, or getting through. No roll decides it (Steve 2026-12-17: "very few things in this should be dice driven"). The card says the road is dangerous, and names the thing at the door when the road must pass it. When the beacon's attention has made the road hot (attracted >= 2) nobody volunteers — said aloud. (code: aidRunnerRoad, aidSendRunner; havenLife.js aid ask)
//   - between_runner_army_lean: Between ARMY scale — aidPartsFor / aidSendRunner honor Game.betweenRunnerLeanFor so an ascended Between holder leans travel day-parts between camps (floor 1); does not re-label Voice Be Heard broadcast or retune Phase Out (code: aidPartsFor, aidSendRunner, godverbs.js betweenRunnerLeanFor; OVE-152)
//   - signal_is_indiscriminate: the beacon asks every linked village, but hostile known villages see it too (opinion -5, remembered), and the smoke draws company — crisis.attracted grows, arrives as real pack members in the fight (packBonus), and fleeing is blocked while it holds. (code: aidSignalFire)
//   - system_relay_garbled: needs integration stage 2+; the call is enthusiastic and mistranslated (what they heard is small, so at most two come and a timid leader stays home; wrong-threat comedy said aloud; the shout reaches a known stranger nearer Haven than every linked fire); the System takes a cut — a favor owed, narrated aloud and collected later as a played demand. (code: aidSystemRelay)
//   - cry_is_build_gated: war_cry's bellow (and kin) punch through — targeted, same-part muster, honest message; gated on actually having the ability. (code: aidCry)
//   - refusals_aloud_fast: aidAskVillage always speaks — acceptance, refusal, or no-link — never silent waiting. (code: aidAskVillage)
//   - raid_raises_crisis: raids raise the crisis reactively (havenGrowth.js havenRaidTick) — the "monster at your door" beat the chain was built for; raiseAidCrisis had no organic caller (0/120 runs). Lingering raiders are the persistent threat; the crisis resolves 'fought' when the treeline is clear, 'moved-on' on the 6-day valve (lingering cleared). (code: commsTick, 2026-10-10)
//   - raid_raises_siege: a RAID crisis (crisis.raiders) resolved 'fought' fires the 'the-siege' crisis kind (progression.js CRISIS_BEATS) — the peaceful-stable run's crisis: wealth drew teeth, teeth were answered. Generic monster-at-the-door aid crises don't qualify. Once per run (fireCrisis dedupes). (code: resolveAidCrisis, 2026-10-11)
//   - standing_ge_ask: only links with trust >= 35 can be asked; below that the refusal names the number. (code: aidAskVillage)
//   - mid_crisis_cant_come: a village with its own crisis says so aloud and stays home; foreign crises start and end from what presses on the village (monsters at its door, a raid suffered, hunger in the lean season, the people it lost), never by a roll or on a calendar. (code: aidAskVillage, foreignCrisisTick)
//   - capped_party_named_face: help is the people who would stand for the village (raidSources villageRaidParty), less its leader, led by one of the village's ~3 named faces (consistent across calls); the party marches real day-parts and can stand down aloud if the door goes quiet. (code: aidAskVillage, aidHelpArrived)
//   - cost_remembered: their foragers leave their fields — trust >= 60 forgives it into trust; otherwise it's aidDebtKcal on the link, repayable aloud via repayAidDebt. (code: aidAskVillage)
//   - help_fights_blow_by_blow: arrived parties join the crisis fight as real combatants through fieldFight (allyFromStart, real blows, real risk) — never an outcome table; a fallen ally costs trust and forgives debt in blood. (code: aidFight, aidAllyDown)
//   - office_is_not_god_path: the switchboard is an appointed villager who routes/delays/edits messages — the corruption surface is the point, not a power fantasy. (code: switchboardRoute)
//   - appointment_costs: every candidate costs something different — the best talker weakens moots (trial swing -8), the weakest forager breeds resentment (mood -8, trust -10); the appointment is public and televised, and the village reacts (pride/resentment/fear). (code: appointSwitchboard)
//   - corruption_surface: the holder can delay, soften, or sit on messages; tampering is logged, discoverable, and confrontable — a baseless confrontation costs the accuser. (code: switchboardRoute, confrontSwitchboard)
//   - scale_progression_not_skill_tree: the office's stage rides the game's own scale ladder (village relay -> regional switchboard -> national voice -> a name the planet knows), announced aloud, never a skill tree. (code: switchboardStageTick)
//   - messages_feed_ending_frame: clean routing feeds diplomacy/unity; tampering feeds fracture — via leadShift. (code: switchboardRoute)
//   - camera_rule: everything arrives through named people (runners, speakers, the holder); no region-management screen; knowledge never gates an aid call. (code: aidFaceFor)
// consumes:
//   - linkWith()
//   - hierarchyState()
//   - villageLinks()
//   - _otherVillage()
//   - _linkNote()
//   - _nudgeOpinion()
//   - scaleRank()
//   - knowsVillage()
//   - fieldFight()
//   - tickAction()
//   - say()
//   - sysSay()
//   - displayName()
//   - isMember()
//   - npcTemper()
//   - repOf()
//   - registerDeath()
//   - leadShift()
//   - integrationStage()
//   - hasAbility()
//   - genNameForOrigin()
//   - journalNote()
//   - _removePantryKcal()
//   - state.aidCrisis
//   - state.aidRunners
//   - state.pendingHelp
//   - state.switchboard
//   - state.systemFavorsOwed
/* CALL-FOR-HELP + SWITCHBOARD — src/js/comms.js
 *
 * PROGRESSION.md ("When a monster shows up at your door"): four tiers, each
 * with honest costs; help is never free and never guaranteed. Refusals arrive
 * aloud and fast. Help arrives as a capped party led by one of their named
 * faces (~3 per village, consistent). Cost to them: their foragers leave
 * their fields — remembered in trust or in tribute owed.
 *
 * PROGRESSION.md ("The switchboard is an OFFICE, not a god path", Steve
 * 2026-10-10): a villager is APPOINTED to run the relay. The deliberate
 * choice is who you lose — every candidate costs something different. The
 * appointment is a public, televised beat. The officeholder routes messages
 * and can prioritize/delay/EDIT. Their mini-progression rides the scale
 * ladder, never a skill tree. What they do with messages feeds the ending
 * frame. The office arrives with the regional game (gated on networkLive).
 *
 * Camera rule: you manage ONE village; everything through people. Knowledge
 * NEVER gates an aid call. Reactive, never calendar-scripted. No
 * region-management screen.
 *
 * Self-attaching module. Load after hierarchy.js. Chain-safe wraps.
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var HOME = 'haven';

  // Standing >= the ask. Below this, the refusal names the number.
  var AID_ASK_TRUST = 35;
  // Help parties are capped like yours.
  // Haven's tile on the 9x9.
  var HAVEN_X = 4, HAVEN_Y = 4;
  // A System favor comes due this many days after it was run up
  // (collectSystemFavor; no roll, w8 2026-12-18).
  var SYSTEM_FAVOR_TERM = 6;

  // _sayMust(self, text, why): say a line the play loop must offer if no
  // screen showed it (systemFeed.js missWeight reads the entry's missFloor;
  // flagged by what it is, never by its words). World lane 2026-12-28: a
  // crisis at the door, an aid party gone home with its debt, a linked fire
  // that cannot answer: the classic log showed them; unread, the play loop
  // dropped them.
  function _sayMust(self, text, why) {
    self.mustShowSaid(why, function () { self.say(text); });
  }
  function _day(self) { try { return (self.state.scholar || {}).day || 0; } catch (e) { return 0; } }
  function _part(self) { try { return self.dayPart || 0; } catch (e) { return 0; } }
  function _first(self, vid) {
    try { return String(self.displayName(vid)).split(' ')[0]; } catch (e) { return 'Someone'; }
  }
  function _vname(self, villageId) {
    try { var ov = self._otherVillage(villageId); return (ov && ov.name) || 'the other fire'; } catch (e) { return 'the other fire'; }
  }
  function _speakerName(self, villageId) {
    try {
      var link = self.linkWith(villageId);
      if (link && link.theirSpeaker && link.theirSpeaker.name) return String(link.theirSpeaker.name).split(' ')[0];
    } catch (e) {}
    return _vname(self, villageId);
  }
  function _links(self) {
    try { return self.villageLinks(HOME); } catch (e) { return []; }
  }
  // The bond as a word on screen, never the number (hierarchy.js trustWord).
  function _trustWord(self, t) {
    try { if (typeof self.trustWord === 'function') return self.trustWord(t); } catch (e) { console.warn('[comms] trust word', e && e.message); }
    return (t || 0) >= 50 ? 'steady' : 'thin';
  }

  function _otherId(self, link) {
    return link.primary === HOME ? link.subordinate : link.primary;
  }

  var methods = {
    // mustShowSaid(why, run): runs run(); every log line said inside it is
    // flagged on its entry as one the play loop must offer if no screen
    // showed it (systemFeed.js missWeight reads missFloor). For what a system
    // says off-screen, by itself, that the classic log alone used to show
    // (world lane 2026-12-28). Returns run()'s result.
    // ask (feed lane 2026-12-28): when what is said asks the player to
    // decide by a day (the audience trial's window), ask() -> that day,
    // read after run; the lines are flagged missAsk and the night and first
    // light offer them first, never dropped while the day is still to come
    // (systemFeed.js missRank). Must-show alone is news: it ranks by weight
    // and stays reachable past the cap, never above a decision.
    mustShowSaid(why, run, ask) {
      var l0 = this.log || [], last = l0.length ? l0[l0.length - 1] : null;
      try { return run(); }
      finally {
        try {
          var until = null;
          if (typeof ask === 'function') { var u = ask.call(this); if (typeof u === 'number' && isFinite(u)) until = u; }
          var log = this.log || [];
          for (var i = log.length - 1; i >= 0 && log[i] !== last; i--) {
            var e = log[i];
            if (!e || typeof e !== 'object') continue;
            if (!((e.missFloor | 0) >= 3)) { e.missFloor = 3; e.missWhy = why; }
            if (until != null) e.missAsk = until;
          }
        } catch (er) { console.warn('[comms] must-show', er && er.message); }
      }
    },

    // ---------- THE CRISIS ----------

    aidCrisis() {
      try { return this.state.aidCrisis || null; } catch (e) { return null; }
    },

    // raiseAidCrisis: a monster is at the door. The village looks to you.
    // Player-declared — reactive, never calendar-scripted.
    raiseAidCrisis(name, wave) {
      if (this.aidCrisis()) {
        // ENDDAYBEATS-FIX (sim-enddaybeats-fix-a 2026-11-05): the
        // already-at-the-door echo is spoken to a scholar at Haven.
        // Away, the crisis state above is untouched and the echo is
        // not said — the scholar hears nothing they cannot answer.
        if (this.scholarAtHaven()) this.say('There\'s already teeth at the door — one crisis at a time. Handle this one first.');
        return null;
      }
      this.state.aidCrisis = {
        kind: 'monster', name: name || 'something with teeth', wave: wave || 1,
        sinceDay: _day(this), sincePart: _part(this),
        calls: [], helpAtDoor: [], attracted: 0, resolved: false,
        // Who was home when the teeth came: the late war answered "without
        // loss" is read against this (table.js lateWarAnswer, Steve 2026-12-19).
        rosterAt: ((((this.state || {}).village) || {}).roster || []).slice(),
      };
      this.state.aidRunners = this.state.aidRunners || [];
      this.state.pendingHelp = this.state.pendingHelp || [];
      // ENDDAYBEATS-FIX (sim-enddaybeats-fix-a 2026-11-05): the summons
      // is actionable ONLY at Haven — a scholar asleep in the wild
      // cannot answer any of the four ways. GATE it (do NOT queue: a
      // queued summons would arrive stale, after the village already
      // fought or the crisis resolved). The crisis state above and the
      // journalNote below are untouched, and the 🐗 raid line carries
      // the news through the relay; a crisis still live on return
      // surfaces in the Haven panel with all four call buttons.
      if (this.scholarAtHaven()) _sayMust(this, '🚨 ' + this.state.aidCrisis.name + ' is at Haven\'s door. The village looks to you. Four ways to call: a RUNNER (slow, dangerous), a SIGNAL FIRE (fast, loud, everyone sees), the SYSTEM RELAY (if it can carry voices), or an ABILITY CRY (if your build has one). Each with honest costs.', 'a crisis at the door');
      try { if (this.journalNote) this.journalNote('village', 'aid', this.state.aidCrisis.name + ' at the door, day ' + _day(this) + '.'); } catch (e) {}
      return this.state.aidCrisis;
    },

    // resolveAidCrisis: the door goes quiet. Help heads home; debts stand.
    resolveAidCrisis(how) {
      var crisis = this.aidCrisis();
      if (!crisis) return null;
      if (how === 'fled' && (crisis.attracted || 0) >= 1) {
        this.say('You try to slip away — but the smoke told it exactly where your door is. It\'s waiting. (Fleeing is blocked while the beacon\'s attention holds.)');
        return 'blocked';
      }
      crisis.resolved = true;
      var doors = crisis.helpAtDoor || [];
      // LATE-WAR DEED (Steve 2026-12-19, "Yes, deeds count"): a wave-4/5
      // threat Haven ended without loss by a neighbour's help or a runner's
      // call is "the late war answered". A kill already counts as a kill
      // (waveKillLog), so a crisis that ended in a late-war kill is not
      // counted twice. Fleeing is not an answer.
      if ((how === 'fought' || how === 'moved-on') && typeof this.lateWarAnswer === 'function') {
        try {
          var cw = crisis.wave | 0;
          // Turned means it worked (Lead's ruling on Steve's option, "an apex
          // crisis turned by a runner"): help came to the door. Help fetched
          // by a runner counts as the runner's; a refused runner turned nothing.
          var runnerFetched = doors.some(function (h) { return (crisis.calls || []).some(function (c) { return c && c.tier === 'runner' && c.result === 'sent' && c.targetId === h.villageId; }); });
          var answeredBy = doors.length ? (runnerFetched ? 'runner' : 'help') : null;
          var self2 = this, roster2 = ((this.state.village || {}).roster) || [];
          var lost = (crisis.rosterAt || []).some(function (id) {
            if (roster2.indexOf(id) < 0) return true;
            var vp = null; try { vp = self2.vpOf(id); } catch (e) { console.warn('[comms] late-war vp', e && e.message); }
            return !!(vp && vp.dead);
          });
          var killed = ((this.state.waveKillLog) || []).some(function (e) { return e && (e.w | 0) >= 4 && (e.d | 0) >= (crisis.sinceDay | 0); });
          if (cw >= 4 && answeredBy && !lost && !killed) this.lateWarAnswer(answeredBy, cw, { name: crisis.name, raid: !!crisis.raiders });
          // Held the shelter through it: the wave-4/5 thing at the door went
          // away while Haven stayed inside, mustered, and nobody was lost.
          // The muster itself can hold for the rest of a run (its threat
          // still hunts the treeline; evidence/2026-12-21/late-war-deeds),
          // so the door going quiet is when they came through it.
          // Only those who DID something to hold it during the crisis (Lead's
          // ruling: sitting indoors is attendance, not a deed): stood the
          // watch, worked the partial muster, tended the hurt. Kept by
          // shelter.js musterHeldNote over the crisis's days (crisis.heldBy).
          var vm = this.state.village || {};
          if (cw >= 4 && !lost && vm.shelterMustered && this.lateWarNote) {
            try { if (this.musterHeldNote) this.musterHeldNote(); } catch (e) { console.warn('[comms] held note', e && e.message); }
            var hb = crisis.heldBy || {};
            for (var hid in hb) {
              if (roster2.indexOf(hid) < 0) continue;
              this.lateWarNote(hid, 'sheltered', cw, { threat: crisis.name, how: hb[hid] });
            }
          }
        } catch (e) { console.warn('[comms] late-war answer', e && e.message); }
      }
      for (var i = 0; i < doors.length; i++) {
        var p = doors[i];
        _sayMust(this, _speakerName(this, p.villageId) + ' of ' + _vname(this, p.villageId) + ' heads home — the door is quiet. The debt stands.', 'an aid debt');
      }
      this.state.aidCrisis = null;
      if (how === 'fought') {
        this.say('The door is quiet. Haven breathes.');
        // CRISIS (win-path lever 2026-10-11): raiders driven off = THE SIEGE —
        // a real setback the village weathered (wealth drew teeth; teeth were
        // answered). Fires only for raid crises (crisis.raiders, set by
        // havenRaidTick in havenGrowth.js) — generic monster-at-the-door aid
        // crises don't qualify. Once per run (fireCrisis dedupes).
        try { if (crisis.raiders && this.fireCrisis) this.fireCrisis('the-siege'); } catch (e) {}
        try { if (this.leadShift) this.leadShift('protection', 1); } catch (e) {}
      } else if (how === 'moved-on') {
        this.say('Whatever was at the door has moved on — or found easier meat. The call goes quiet.');
      }
      return how;
    },

    // ---------- THE FOUR TIERS ----------

    // callForHelp: the single entry. tier: runner | signal | system | cry.
    callForHelp(tier, opts) {
      opts = opts || {};
      var crisis = this.aidCrisis();
      if (!crisis) {
        this.say('No emergency at the door right now — nothing to call about.');
        return null;
      }
      if (tier === 'runner') return this.aidSendRunner(opts);
      if (tier === 'signal') return this.aidSignalFire();
      if (tier === 'system') return this.aidSystemRelay();
      if (tier === 'cry') return this.aidCry(opts.abilityId, opts.targetId);
      this.say('Runner, signal fire, System relay, or an ability cry — those are the four ways to call.');
      return null;
    },

    aidDistance(villageId) {
      try {
        var ov = this._otherVillage(villageId);
        if (!ov) return 3;
        return Math.max(1, Math.abs(HAVEN_X - (ov.x == null ? HAVEN_X : ov.x)) + Math.abs(HAVEN_Y - (ov.y == null ? HAVEN_Y : ov.y)));
      } catch (e) { return 3; }
    },

    // Day-parts one way. Never instant. Between ARMY lean (OVE-152) subtracts
    // god.play.runnerLean day-parts when an ascended Between holder is active —
    // still never instant (floor 1). Stripable via Game.betweenRunnerLeanFor.
    aidPartsFor(villageId) {
      var base = Math.max(1, Math.ceil(this.aidDistance(villageId) / 3));
      var lean = 0;
      try {
        if (typeof this.betweenRunnerLeanFor === 'function') lean = this.betweenRunnerLeanFor() || 0;
      } catch (e) { lean = 0; }
      if (!(lean > 0)) return base;
      return Math.max(1, base - lean);
    },

    aidRunnerAway(vid) {
      try {
        var rs = this.state.aidRunners || [];
        for (var i = 0; i < rs.length; i++) if (rs[i].vid === vid) return true;
      } catch (e) {}
      return false;
    },

    // The road is hot when the beacon's attention has the treeline watching.
    aidRoadHot() {
      var crisis = this.aidCrisis();
      return !!crisis && (crisis.attracted || 0) >= 2;
    },

    aidPickRunner() {
      try {
        var roster = (this.state.village.roster || []);
        var self = this;
        var holderId = null;
        try { holderId = (this.switchboard() || {}).holderId || null; } catch (e) {}
        var cands = roster.filter(function (id) {
          // the relay holder runs the relay — not the road
          return id !== self.villagerId && id !== holderId && self.isMember(id) && !self.aidRunnerAway(id);
        });
        if (!cands.length) return null;
        // The bold volunteer first.
        var bold = cands.filter(function (id) {
          try { return self.npcTemper(id) === 'bold'; } catch (e) { return false; }
        });
        var pool = bold.length ? bold : cands;
        // The fittest of them goes (no roll for who).
        var health = (this.state.village || {}).health || {};
        pool.sort(function (a, b) {
          var ha = health[a] === undefined ? 100 : health[a], hb = health[b] === undefined ? 100 : health[b];
          return hb - ha || String(a).localeCompare(String(b));
        });
        return pool[0];
      } catch (e) { return null; }
    },

    // aidRunnerRoad(targetId): the road a runner takes to that village. They
    // walk the shortest way (8-way steps; aidPartsFor, plus a part per three
    // tiles of detour) that keeps
    // a tile between them and every monster standing in the world; if no
    // such way exists, they take the straight road and must pass the first
    // monster on or beside it (met). known: the thing met stands within
    // three tiles of Haven (the village has seen it at the treeline).
    // -> {path:[[x,y]], parts, met:{m, mdef, at}|null, known}
    aidRunnerRoad(targetId) {
      var v = this.state.village || {};
      var hx = v.px != null ? v.px : HAVEN_X, hy = v.py != null ? v.py : HAVEN_Y;
      var ov = null;
      try { ov = this._otherVillage(targetId); } catch (e) { console.warn('[comms] road village', e && e.message); }
      var tx = ov && ov.x != null ? ov.x : hx, ty = ov && ov.y != null ? ov.y : hy;
      if (tx === hx && ty === hy) { tx = hx + 3; }
      var ms = [];
      try { ms = (this.worldMonsters() || []).filter(function (m) { return m && !(m.hp != null && m.hp <= 0) && m.tx != null && m.ty != null; }); } catch (e) { console.warn('[comms] road monsters', e && e.message); }
      var near = function (x, y) {
        for (var i = 0; i < ms.length; i++) if (Math.max(Math.abs(ms[i].tx - x), Math.abs(ms[i].ty - y)) <= 1) return ms[i];
        return null;
      };
      // The straight road takes aidPartsFor; a detour adds a part per three
      // extra tiles.
      var base = this.aidPartsFor(targetId), cheb = Math.max(Math.abs(tx - hx), Math.abs(ty - hy));
      var partsOf = function (n) { return base + Math.max(0, Math.ceil((n - cheb) / 3)); };
      // Shortest safe road (BFS inside a box around both ends).
      var x0 = Math.min(hx, tx) - 3, x1 = Math.max(hx, tx) + 3, y0 = Math.min(hy, ty) - 3, y1 = Math.max(hy, ty) + 3;
      var key = function (x, y) { return x + ',' + y; };
      var prev = {}, seen = {}, q = [[hx, hy]], found = false;
      seen[key(hx, hy)] = true;
      while (q.length && !found) {
        var cur = q.shift();
        for (var dx = -1; dx <= 1 && !found; dx++) for (var dy = -1; dy <= 1 && !found; dy++) {
          if (!dx && !dy) continue;
          var nx = cur[0] + dx, ny = cur[1] + dy, kk = key(nx, ny);
          if (nx < x0 || nx > x1 || ny < y0 || ny > y1 || seen[kk]) continue;
          if (near(nx, ny) && !(nx === tx && ny === ty)) continue;
          seen[kk] = true; prev[kk] = cur;
          if (nx === tx && ny === ty) { found = true; break; }
          q.push([nx, ny]);
        }
      }
      var path = [];
      if (found) {
        var c = [tx, ty];
        while (c && !(c[0] === hx && c[1] === hy)) { path.unshift(c); c = prev[key(c[0], c[1])]; }
        if (!near(tx, ty)) return { path: path, parts: partsOf(path.length), met: null, known: false };
      }
      // No safe road: the straight one, and the first thing on or beside it.
      path = [];
      var x = hx, y = hy, met = null, at = null;
      while (x !== tx || y !== ty) {
        x += Math.sign(tx - x); y += Math.sign(ty - y);
        path.push([x, y]);
        if (!met) { var m = near(x, y); if (m) { met = m; at = [x, y]; } }
      }
      var mdef = met ? ((this.data.monsters || []).find(function (d) { return d.id === met.id; }) || { id: met.id, name: met.name }) : null;
      var known = !!met && Math.max(Math.abs(met.tx - hx), Math.abs(met.ty - hy)) <= 3;
      return { path: path, parts: partsOf(path.length), met: met ? { m: met, mdef: mdef, at: at } : null, known: known };
    },

    // aidRunnerPreview(): the runner the card would send, to the nearest
    // linked village, and the road they would take.
    aidRunnerPreview() {
      var links = _links(this);
      if (!links.length) return null;
      var best = null, bd = 1e9, self = this;
      links.forEach(function (l) { var o = _otherId(self, l); var d = self.aidDistance(o); if (d < bd) { bd = d; best = o; } });
      if (!best) return null;
      return { targetId: best, name: _vname(this, best), road: this.aidRunnerRoad(best) };
    },

    // TIER 1 — RUNNER. Slow, dangerous, targeted. The plea passes through
    // the officeholder's hands (they choose the words).
    aidSendRunner(opts) {
      opts = opts || {};
      var crisis = this.aidCrisis();
      if (!crisis) return null;
      var links = _links(this);
      if (!links.length) {
        this.say('There\'s nobody linked to run to — Haven stands alone.');
        return 'nolink';
      }
      var targetId = opts.targetId;
      if (!targetId || !this.linkWith(targetId)) {
        var best = null, bd = 1e9, self = this;
        links.forEach(function (l) {
          var o = _otherId(self, l);
          var d = self.aidDistance(o);
          if (d < bd) { bd = d; best = o; }
        });
        targetId = best;
      }
      if (this.aidRoadHot()) {
        this.say('The road is hot — the beacon\'s smoke has the treeline watching. No runner volunteers to die for a message. (Light fewer fires, or wait for the attention to pass.)');
        return 'hot';
      }
      var vid = opts.runnerId || null;
      if (vid && !(this.isMember(vid) && vid !== this.villagerId && !this.aidRunnerAway(vid))) {
        this.say('They can\'t run — not available, not here, or already on the road.');
        return null;
      }
      if (!vid) vid = this.aidPickRunner();
      if (!vid) {
        this.say('There\'s nobody to send — every hand is needed at the door.');
        return null;
      }
      var road = this.aidRunnerRoad(targetId);
      var parts = road.parts;
      var runnerLean = 0;
      try {
        if (typeof this.betweenRunnerLeanFor === 'function') runnerLean = this.betweenRunnerLeanFor() || 0;
      } catch (e) { runnerLean = 0; }
      // The plea passes through the officeholder's hands.
      var route = { decision: 'routed', delay: 0 };
      try { route = this.switchboardRoute({ kind: 'aid-call', text: 'plea', targetId: targetId }) || route; } catch (e) {}
      var delay = Math.max(-1, route.delay || 0);
      var partsLeft = Math.max(1, parts + delay);
      // REAL DANGER: what stands on the road. A road around every monster
      // is safe; one that must pass a monster meets it in a played fight.
      var mishap = null;
      var rn = _first(this, vid);
      var vn = _vname(this, targetId);
      if (road.met) {
        var mm = road.met.m, md = road.met.mdef;
        var noun = md.name || 'something';
        try { noun = (this.monsterNoun ? this.monsterNoun(md.id) : noun) || noun; } catch (e) { console.warn('[comms] runner noun', e && e.message); }
        var rec = null;
        try { rec = this.fieldFight(vid, md, mm, {}); } catch (e) { console.warn('[comms] runner fight', e && e.message); }
        if (rec && rec.vTaken) { try { this.hurtVillager(vid, rec.vTaken, 'aid-runner', rec); } catch (e) { console.warn('[comms] runner hurt', e && e.message); } }
        var dead = false;
        try { dead = !!((this.vpOf(vid) || {}).dead) || (rec && rec.outcome === 'vDie'); } catch (e) { dead = !!(rec && rec.outcome === 'vDie'); }
        if (dead) {
          this.say(rn + ' takes the plea and the road — and ' + noun + ' is on it. They don\'t make it. The message dies with them.');
          crisis.calls.push({ tier: 'runner', day: _day(this), part: _part(this), targetId: targetId, runner: vid, result: 'died', met: md.id });
          return 'died';
        }
        if (rec && rec.outcome === 'vKill') {
          try { this.recordWaveKill(md.id, vid, 'aid-runner', this.trickSummary ? this.trickSummary(rec) : null); } catch (e) { console.warn('[comms] runner kill', e && e.message); }
          try { this.removeWorldMonster(mm); } catch (e) { console.warn('[comms] runner remove', e && e.message); }
          this.say(rn + ' meets ' + noun + ' on the road, and kills it.');
        } else {
          mishap = 'hurt';
          partsLeft += 1;
        }
      }
      this.state.aidRunners.push({
        vid: vid, targetId: targetId, phase: 'out', parts: parts, partsLeft: partsLeft, wave: crisis.wave | 0,
        mishap: mishap, msg: { softened: route.decision === 'edited' }, route: route,
        lean: runnerLean > 0 ? runnerLean : 0,
      });
      crisis.calls.push({ tier: 'runner', day: _day(this), part: _part(this), targetId: targetId, runner: vid, result: 'sent', lean: runnerLean > 0 ? runnerLean : 0 });
      try { this.tickAction(8); } catch (e) {}
      this.say(rn + ' sprints for ' + vn + ' — ' + this.partWords(parts) + ' each way, and the road isn\'t safe. That\'s the price. They\'re gone from Haven\'s hands until they\'re back.');
      if (runnerLean > 0) {
        this.say('The Between holds the road between camps — runners are on the road for less time (Between runner lean −' + runnerLean + ').');
      }
      if (mishap === 'hurt') this.say('Word comes back fast: ' + rn + ' got past what was on the road, hurt — limping, late, but moving.');
      return 'sent';
    },

    // TIER 2 — SIGNAL FIRE. Fast, loud, indiscriminate. Everyone in range
    // sees it — including hostile villages and everything between.
    aidSignalFire() {
      var crisis = this.aidCrisis();
      if (!crisis) return null;
      var day = _day(this), part = _part(this);
      try { this.tickAction(16); } catch (e) {}
      crisis.attracted = (crisis.attracted || 0) + 1;
      crisis.calls.push({ tier: 'signal', day: day, part: part });
      this.say('🔥 The beacon catches. Smoke climbs — black, deliberate, readable for miles. Every fire in range will see it.');
      var links = _links(this);
      if (!links.length) {
        this.say('The smoke climbs. Nobody\'s linked to read it — it rises for strangers.');
      } else {
        var self = this;
        links.forEach(function (l) { self.aidAskVillage(_otherId(self, l), 'signal', null); });
      }
      // INDISCRIMINATE: hostile known villages read smoke too.
      var seen = [];
      var ovs = [];
      try { ovs = this.state.otherVillages || []; } catch (e) {}
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!ov || ov.id === HOME) continue;
        var linked = false, known = false;
        try { linked = !!this.linkWith(ov.id); known = this.knowsVillage(ov); } catch (e) {}
        if (linked || !known) continue;
        if ((ov.opinion || 0) <= -20) {
          try { this._nudgeOpinion(ov.id, -5); } catch (e) {}
          ov.smokeSeenDay = day;
          seen.push(ov.name || 'a cold fire');
        }
      }
      if (seen.length) this.say('And the wrong eyes saw it too: ' + seen.join(', ') + ' read Haven\'s smoke. Desperation is information — they\'ll remember Haven burned daylight crying for help.');
      this.say('Something in the treeline reads smoke as well. The door just got more crowded — and while the beacon\'s attention holds, slipping away isn\'t an option.');
      return 'signal';
    },

    // TIER 3 — SYSTEM RELAY. Integration-gated. Enthusiastic, translated,
    // possibly wrong — and the System takes a cut, narrated aloud.
    aidSystemRelay() {
      var crisis = this.aidCrisis();
      if (!crisis) return null;
      var stage = 0;
      try { stage = this.integrationStage(); } catch (e) {}
      if (stage < 2) {
        this.say('The System can\'t carry voices yet — it has to know you better first. Runners and smoke still work.');
        return 'gated';
      }
      var links = _links(this);
      if (!links.length) {
        this.say('The System looks for someone to carry it to — and finds no one linked. Even the System needs a road.');
        return 'nolink';
      }
      this.state.systemFavorsOwed = (this.state.systemFavorsOwed || 0) + 1;
      this.say('◈ SYSTEM: "OH. Oh no. A CALL FOR HELP — I LOVE these. Loud, urgent, MINE to carry. Consider it CARRIED. (You\'re welcome.)"');
      this.say('The System takes the call — enthusiastic, and already translating. What arrives won\'t be quite what you said. And the System takes a cut: a favor owed. It keeps books you can\'t read.');
      var self = this;
      links.forEach(function (l) {
        var other = _otherId(self, l);
        self.say('What ' + _vname(self, other) + ' hears: "SMALL TEETH PROBLEM AT HAVEN. SEND HELP. (ENTHUSIASM INCLUDED.)"');
        self.aidAskVillage(other, 'system', { garbled: true });
      });
      // Wrong address: the System is enthusiastic, not precise. It shouts,
      // and the shout carries to whoever is nearer Haven than the fire it
      // was meant for (F2: the nearest known stranger closer than every
      // linked fire hears it; was a 0.2 roll and a random stranger).
      {
        var strangers = [];
        var ovs = [];
        try { ovs = this.state.otherVillages || []; } catch (e) {}
        for (var i = 0; i < ovs.length; i++) {
          var ov = ovs[i];
          if (!ov || ov.id === HOME) continue;
          var lk = false, kn = false;
          try { lk = !!this.linkWith(ov.id); kn = this.knowsVillage(ov); } catch (e) {}
          if (!lk && kn) strangers.push(ov);
        }
        var hxy = null, near = function (o) { return Math.max(Math.abs((o.x || 0) - hxy.x), Math.abs((o.y || 0) - hxy.y)); };
        try { hxy = this.havenNodeXY ? this.havenNodeXY() : null; } catch (e) { console.warn('[comms] relay haven', e && e.message); }
        var sv = null;
        if (hxy && strangers.length) {
          var linkedNear = Infinity;
          for (var li = 0; li < links.length; li++) {
            var lo = null;
            try { lo = this._otherVillage(_otherId(this, links[li])); } catch (e) { console.warn('[comms] relay link', e && e.message); }
            if (lo && lo.x != null) linkedNear = Math.min(linkedNear, near(lo));
          }
          strangers = strangers.filter(function (o) { return o.x != null && near(o) < linkedNear; }).sort(function (a, b) { return near(a) - near(b) || String(a.id).localeCompare(String(b.id)); });
          sv = strangers[0] || null;
        }
        if (sv) {
          this.say('The System also told ' + (sv.name || 'a strange fire') + ' — wrong address, wrong version. They heard "Haven is having a FESTIVAL."');
          try { this._nudgeOpinion(sv.id, -3); } catch (e) {}
        }
      }
      crisis.calls.push({ tier: 'system', day: _day(this), part: _part(this) });
      return 'relayed';
    },

    // TIER 4 — ABILITY CRIES. Earned, build-gated: shouts, flares,
    // beast-calls punch through. Targeted, fast, honest.
    aidCryAbilities() {
      var out = [];
      try {
        var CRY_IDS = ['war_cry'];
        var CRY_ACTIONS = ['bellow', 'war_horn', 'signal_flare', 'beast_call', 'thunder_call'];
        var abs = (this.data && this.data.abilities) || [];
        for (var i = 0; i < abs.length; i++) {
          var a = abs[i];
          var isCry = CRY_IDS.indexOf(a.id) >= 0;
          if (!isCry && a.actions) {
            for (var j = 0; j < a.actions.length; j++) {
              if (CRY_ACTIONS.indexOf(a.actions[j].id) >= 0) { isCry = true; break; }
            }
          }
          if (isCry && this.hasAbility(a.id)) out.push({ id: a.id, name: a.name || a.id });
        }
      } catch (e) {}
      return out;
    },

    aidCry(abilityId, targetId) {
      var crisis = this.aidCrisis();
      if (!crisis) return null;
      var ab = null;
      var cries = this.aidCryAbilities();
      for (var i = 0; i < cries.length; i++) if (cries[i].id === abilityId) ab = cries[i];
      if (!ab) {
        this.say('You don\'t have a cry that carries — no shout, no flare, no beast-call in your build. (Earn one, and the door gets louder.)');
        return 'gated';
      }
      var links = _links(this);
      if (!links.length) {
        this.say('The cry tears out of you — and finds no linked fire to land on. Haven stands alone.');
        return 'nolink';
      }
      if (!targetId || !this.linkWith(targetId)) {
        var best = null, bd = 1e9, self = this;
        links.forEach(function (l) {
          var o = _otherId(self, l);
          var d = self.aidDistance(o);
          if (d < bd) { bd = d; best = o; }
        });
        targetId = best;
      }
      try { this.state.scholar.kcal = Math.max(0, (this.state.scholar.kcal || 0) - 30); } catch (e) {}
      try { this.tickAction(2); } catch (e) {}
      this.say('You let out the ' + ab.name + ' — it punches through the treeline like a thrown spear. ' + _vname(this, targetId) + ' will hear the TRUTH of it, fast. No smoke, no translation, no road.');
      var res = this.aidAskVillage(targetId, 'cry', { cry: true });
      crisis.calls.push({ tier: 'cry', day: _day(this), part: _part(this), targetId: targetId, ability: abilityId, result: res });
      return res;
    },

    // ---------- WHO ANSWERS ----------

    // aidAskVillage: the far end decides — aloud, fast, never silent.
    // msg: {garbled, softened, cry}. Returns accepted|refused|nolink.
    aidAskVillage(villageId, via, msg) {
      msg = msg || {};
      var ov = null, link = null;
      try { ov = this._otherVillage(villageId); } catch (e) {}
      try { link = this.linkWith(villageId); } catch (e) {}
      var vn = _vname(this, villageId);
      var sp = _speakerName(this, villageId);
      if (!link || link.status !== 'active') {
        this.say('The ask has nowhere to land — ' + vn + ' isn\'t one organization with Haven. (No link, no call.)');
        return 'nolink';
      }
      if (via === 'runner' && msg.runnerName) {
        this.say(msg.runnerName + ' stumbles into ' + vn + ', half-dead from the road — Haven\'s plea in hand.');
      }
      // STANDING >= THE ASK.
      if ((link.trust || 0) < AID_ASK_TRUST) {
        this.say('"Haven asks a lot, and trust between us is ' + _trustWord(this, link.trust) + '," says ' + sp + ' of ' + vn + '. "Come back with more than ' + (via === 'signal' ? 'smoke' : 'words') + '." They stay home.');
        try { this._linkNote(link, 'aid', 'Refused Haven\'s call (' + via + '): trust ' + (link.trust || 0) + ' < ask ' + AID_ASK_TRUST + '.'); } catch (e) {}
        return 'refused';
      }
      // THEIR SITUATION: a village mid-crisis can't come — said aloud.
      if (ov && ov.crisis) {
        this.say('"Our own door has teeth in it," says ' + sp + ' of ' + vn + '. "We cannot come. May your door hold." (Refused — their crisis, not your standing.)');
        try { this._linkNote(link, 'aid', 'Could not answer (' + via + '): mid-crisis at their own door.'); } catch (e) {}
        return 'refused';
      }
      var crisis = this.aidCrisis();
      var wave = crisis ? (crisis.wave || 1) : 1;
      // THEY ANSWER FROM WHAT THEY ARE (F2, Steve 2026-12-29: "Rivals need to
      // play the game like any other village."): aidAnswerOf reads their
      // stores against the days the party is gone, the people they could
      // send, and their leader's nerve for what the plea says is at the door.
      // Was: trust + a roll of 24, less 5 for smoke, 12 softened, 10 at wave 3.
      var ans = this.aidAnswerOf(villageId, via, msg, wave);
      if (!ans.ok) {
        var why = {
          food: '"' + vn + ' has its own mouths," says ' + sp + '. "Our stores won\'t last until our people are home. We\'re sorry. Truly."',
          people: '"Our foragers can\'t leave the fields — there is nobody else to keep them," says ' + sp + '.',
          nerve: 'says ' + sp + ', not meeting the plea\'s eyes: "' + (ans.small ? 'It doesn\'t sound like much. Come back when it is."' : 'We know what comes at that size. We won\'t send our people into it."'),
        };
        this.say(why[ans.why] + ' (Refused — ' + (ans.why === 'food' ? 'their stores' : ans.why === 'people' ? 'nobody to send' : 'their leader\'s call') + '.)');
        try { this._linkNote(link, 'aid', 'Refused Haven\'s call (' + via + '): ' + ans.why + '.'); } catch (e) {}
        return 'refused';
      }
      // ACCEPTED: a capped party, led by a named face, marches real day-parts.
      var partySize = ans.party;
      var leader = this.aidFaceFor(villageId);
      var faces = [leader.name];
      try {
        var all = (ov && ov.aidFaces) || [];
        for (var fi = 1; fi < all.length && faces.length < 3; fi++) faces.push(all[fi].name);
      } catch (e) {}
      var parts = via === 'system' ? 1 : via === 'cry' ? 0 : this.aidPartsFor(villageId);
      var help = {
        villageId: villageId, via: via, partySize: partySize,
        leader: leader.name, leaderId: leader.id, faces: faces,
        partsLeft: parts, garbled: !!msg.garbled, askedDay: _day(this),
      };
      this.state.pendingHelp = this.state.pendingHelp || [];
      this.state.pendingHelp.push(help);
      // COST TO THEM: their foragers leave their fields — remembered in
      // trust or in tribute owed.
      var debt = partySize * 1200;
      if ((link.trust || 0) >= 60) {
        link.trust = Math.min(100, (link.trust || 0) + 3);
        this.say('"Old friends don\'t count the grain," says ' + leader.name + ' of ' + vn + '. "' + partySize + ' of us — we\'re coming. Hold the door." (Their trust runs ' + _trustWord(this, link.trust) + ' — the cost lands in trust, not tribute.)');
      } else {
        link.aidDebtKcal = (link.aidDebtKcal || 0) + debt;
        try { this._linkNote(link, 'aid', 'Sent ' + partySize + ' to Haven\'s aid (' + via + '). Debt +' + debt + ' kcal — foragers off their fields.'); } catch (e) {}
        this.say('"Our foragers leave our fields," says ' + leader.name + ' of ' + vn + '. "' + partySize + ' of us — give us ' + this.partWords(parts) + '. Remember it: ' + debt.toLocaleString() + ' kcal of work, or the trust of it."');
      }
      if (msg.garbled) this.say('(What they heard was the System\'s version. ' + leader.name + ' is bringing ' + partySize + ' — for "a small teeth problem." We\'ll see.)');
      return 'accepted';
    },

    // aidAnswerOf(villageId, via, msg, wave) -> {ok, why, party, free, days,
    // need, small}: whether a linked village can and will come (F2, no roll).
    //   food: not in famine, and their stores (2,000 kcal a head a day, as
    //     raidSources counts a village's days) must last until the party is
    //     home, there and back (aidPartsFor; four day-parts a day, game.js
    //     DAY_PARTS): the foragers are off the fields;
    //   people: those who would stand for them (raidSources villageRaidParty:
    //     grown, to goAgeMax, alive, and willing by temperament, its bold, its
    //     leader and its champion), less their leader, who stays, all of them;
    //     a plea that sounds small (softened or garbled, "a small teeth
    //     problem") brings their champion alone, if the champion is not the
    //     leader;
    //   nerve: a leader below goBold will not send people into a wave 3 or
    //     more (the old ask's "they know what wave 3 means"), nor come for a
    //     plea that sounds small.
    aidAnswerOf(villageId, via, msg, wave) {
      msg = msg || {};
      var out = { ok: false, why: null, party: 0, free: 0, days: 0, need: 0, small: !!(msg.softened || msg.garbled) };
      var ov = null;
      try { ov = this._otherVillage(villageId); } catch (e) { console.warn('[comms] aid village', e && e.message); }
      if (!ov) { out.why = 'people'; return out; }
      var A = ((this.data.migration || {}).raids) || {};
      var day = Math.max(1, ov.population | 0) * 2000;
      out.days = Math.max(0, ov.pantryKcal || 0) / day;
      var parts = via === 'system' ? 1 : via === 'cry' ? 0 : this.aidPartsFor(villageId);
      out.need = (2 * parts) / 4;
      if (ov.famine || out.days < out.need) { out.why = 'food'; return out; }
      var stand = [];
      try { stand = this.villageRaidParty ? this.villageRaidParty(ov) : []; } catch (e) { console.warn('[comms] aid stand', e && e.message); }
      var lead = null, champ = null;
      try { var f = this.ensureFaces ? this.ensureFaces(ov) : null; lead = f && f.leader ? String(f.leader.name || '').split(' ')[0] : null; champ = f && f.champion ? String(f.champion.name || '').split(' ')[0] : null; } catch (e) { console.warn('[comms] aid leader', e && e.message); }
      var go = stand.filter(function (p) { return !lead || String(p.name || '').split(' ')[0] !== lead; });
      if (out.small) go = go.filter(function (p) { return champ && String(p.name || '').split(' ')[0] === champ; });
      out.free = go.length;
      if (out.free < 1) { out.why = 'people'; return out; }
      var bold = 0.5;
      try { bold = this.villageLeaderBold ? this.villageLeaderBold(ov) : 0.5; } catch (e) { console.warn('[comms] aid nerve', e && e.message); }
      var goBold = A.goBold != null ? A.goBold : 0.6;
      if (bold < goBold && (wave >= 3 || out.small)) { out.why = 'nerve'; return out; }
      out.ok = true;
      out.party = out.free;
      return out;
    },

    // aidFaceFor: one of the village's ~3 named faces — consistent across
    // calls. The speaker first; then the village's own small cast.
    aidFaceFor(villageId) {
      try {
        var link = this.linkWith(villageId);
        if (link && link.theirSpeaker && link.theirSpeaker.name) {
          return { id: link.theirSpeaker.id, name: link.theirSpeaker.name };
        }
      } catch (e) {}
      var ov = null;
      try { ov = this._otherVillage(villageId); } catch (e) {}
      if (!ov) return { id: 'aidface_unknown', name: 'Someone' };
      ov.aidFaces = ov.aidFaces || [];
      while (ov.aidFaces.length < 3) {
        var nm = 'Someone';
        try { nm = this.genNameForOrigin('village', true); } catch (e) {}
        // genNameForOrigin returns {name, cultureId} — unwrap (safety-nets
        // 2026-10-10: the raw object printed as "[object Object]" in beats).
        if (nm && typeof nm === 'object') nm = nm.name || 'Someone';
        ov.aidFaces.push({ id: 'aidface_' + villageId + '_' + ov.aidFaces.length, name: nm });
      }
      return ov.aidFaces[0];
    },

    // aidHelpArrived: the party walks in — through people, aloud.
    aidHelpArrived(help) {
      var crisis = this.aidCrisis();
      var vn = _vname(this, help.villageId);
      if (!crisis || crisis.resolved) {
        this.say(help.leader + ' of ' + vn + ' reaches Haven\'s grounds — and the door is quiet. Finished or false alarm; they turn home. (No silent anything.)');
        return 'stood-down';
      }
      crisis.helpAtDoor = crisis.helpAtDoor || [];
      crisis.helpAtDoor.push({
        villageId: help.villageId, partySize: help.partySize,
        leader: help.leader, faces: help.faces, garbled: help.garbled,
      });
      var link = null;
      try { link = this.linkWith(help.villageId); } catch (e) {}
      if (link) link.trust = Math.min(100, (link.trust || 0) + 2);
      this.say('🥁 ' + help.leader + ' of ' + vn + ' walks in with ' + help.partySize + ' — ' + help.faces.join(', ') + '. "We\'re here. Where\'s the teeth?" (They showed up. Trust remembers.)');
      try { if (this.ledgerAdd) this.ledgerAdd('comms', 'aid-arrived:' + help.villageId + ':' + help.partySize); } catch (e) {}
      return 'arrived';
    },

    // repayAidDebt: the books, settled aloud. Partial payment is honored.
    repayAidDebt(linkId) {
      var link = null;
      try {
        var ls = this.hierarchyState();
        for (var i = 0; i < ls.length; i++) if (ls[i].id === linkId) link = ls[i];
      } catch (e) {}
      if (!link) { this.say('No such link on the books.'); return null; }
      var owed = link.aidDebtKcal || 0;
      if (owed <= 0) { this.say('The books are clean — ' + _vname(this, _otherId(this, link)) + ' is owed nothing for their aid.'); return 'clean'; }
      var paid = 0;
      try { paid = this._removePantryKcal(owed); } catch (e) {}
      link.aidDebtKcal = Math.max(0, owed - paid);
      if (link.aidDebtKcal <= 0) {
        link.trust = Math.min(100, (link.trust || 0) + 3);
        try { this._linkNote(link, 'aid', 'Aid debt repaid in full: ' + paid.toLocaleString() + ' kcal. Trust +3.'); } catch (e) {}
        this.say('Paid in full — ' + paid.toLocaleString() + ' kcal to ' + _vname(this, _otherId(this, link)) + '. The debt dies aloud, and trust grows teeth of its own. (+3)');
      } else {
        try { this._linkNote(link, 'aid', 'Aid debt partially repaid: ' + paid.toLocaleString() + ' kcal. ' + link.aidDebtKcal.toLocaleString() + ' kcal still owed.'); } catch (e) {}
        this.say('Partial — ' + paid.toLocaleString() + ' kcal of ' + owed.toLocaleString() + '. ' + _vname(this, _otherId(this, link)) + ' counts it, and counts what\'s left: ' + link.aidDebtKcal.toLocaleString() + ' kcal.');
      }
      return 'repaid';
    },

    // ---------- THE FIGHT (blow-by-blow, never a table) ----------

    // aidFight: the crisis fight with arrived allies as REAL combatants.
    aidFight(vid, mdef, m, opts) {
      opts = opts || {};
      var crisis = this.aidCrisis();
      var present = crisis ? (crisis.helpAtDoor || []) : [];
      if (present.length) {
        opts.allies = present.length;
        opts.allyVids = [];
        opts.foreignAllies = {};
        for (var i = 0; i < present.length; i++) {
          var p = present[i];
          var pid = 'aid:' + p.villageId + ':' + i;
          opts.allyVids.push(pid);
          opts.foreignAllies[pid] = { villageId: p.villageId, face: p.leader, name: p.leader };
        }
        opts.allyName = present[0].leader;
        opts.allyFromStart = true; // they came to fight, not to watch
      }
      if (crisis && crisis.attracted) opts.packBonus = crisis.attracted; // the smoke drew company
      var rec = null;
      try { rec = this.fieldFight(vid, mdef, m, opts); } catch (e) { return null; }
      // VILLAGER XP LAW (longsim wave lever r4 2026-10-12): a real villager
      // kill scores the ledger exactly like a wild kill. aidFight was the one
      // fieldFight call path that never reached recordWaveKill (channel audit
      // scripts/test-wave-kill-channels-20261012.js) — the ledger,
      // villageSlain (beasttricks channel), and unlock beats never saw an
      // aid-crisis kill. (Callers: resolvePatrol / resolveWildMonsterEncounter
      // in game.js route a LINGERING raider fight here while a crisis is
      // open, and skip their own patrol/wild scoring — one kill, one score.)
      if (rec && rec.outcome === 'vKill') {
        try { this.recordWaveKill(mdef && mdef.id, vid, 'aid-crisis', this.trickSummary ? this.trickSummary(rec) : null); } catch (e2) {}
      }
      if (crisis && rec && (rec.outcome === 'vKill' || rec.outcome === 'mFlee')) {
        // LINGERERS FIRST (journey crisis r59): the tick and the sortie
        // only call the door quiet when no living lingerer holds the
        // treeline — killing or driving off ONE beast while others
        // still gorge is not the door holding. A fled lingerer counts
        // as a threat: it did not leave the siege (it keeps lingering
        // and is re-pinned at dawn; only the sortie clears lingering
        // on a drive-off). A killed beast is NOT counted even though
        // its world hp is still pre-fight: fieldFight writes wounds
        // back onto m.hp only when the monster lives (fieldFights.js),
        // and the caller removes the corpse only AFTER aidFight
        // returns — so the corpse is excluded here by identity, not
        // by hp. The mid-fight guard mirrors commsTick.
        var threat = false, threatN = 0;
        try {
          var lings = this.lingeringRaiders ? this.lingeringRaiders() : [];
          for (var li = 0; li < lings.length; li++) {
            if (!lings[li] || (lings[li].hp || 0) <= 0) continue;
            if (rec.outcome === 'vKill' && lings[li] === m) continue;
            threat = true; threatN++;
          }
          if (!threat) {
            var tf = this.tbfight;
            if (tf && !tf.over && tf.worldOrigin && tf.worldOrigin.lingering) threat = true;
          }
        } catch (e) {}
        if (threat) {
          var holdWord = threatN === 1 ? ' still holds' : ' still hold';
          this.say('One down — but ' + (threatN ? threatN + holdWord : 'teeth still hold') + ' the treeline. The gorge goes on.');
        } else {
          this.say('The teeth break. The door holds — with ' + (present.length ? present.map(function (q) { return q.leader; }).join(' and ') + ' standing in Haven\'s dirt' : 'nobody\'s help but Haven\'s own') + '.');
          this.resolveAidCrisis('fought');
        }
      }
      return rec;
    },

    // aidAllyDown: their blood on our doorstep. Called by fieldFight.
    // DOWNEDTWICE (journey-crisis r274, FIX 1 for the r264 regression of
    // #2634): aidFight can be entered twice for the same fall in one tick
    // (two call sites / two tick passes), and the #2634 live->0 guard only
    // covers one fieldFight call — so the fall landed twice (trust -12,
    // 2,000 kcal forgiven, the goes-down block twice). Guard HERE, per
    // ally+day: a fallen ally is dragged clear and does not fall twice in
    // one day. The seen-map resets when the day changes, so it never
    // grows past one day's falls. Returns false when deduped.
    aidAllyDown(villageId, face, allyName) {
      var day = 0;
      try { day = _day(this); } catch (e) {}
      var who = (allyName || face || 'Their fighter');
      var key = String(villageId) + '|' + who + '|d' + day;
      try {
        var seen = this.state._aidAllyDownSeen;
        if (!seen || seen.day !== day) { seen = this.state._aidAllyDownSeen = { day: day, keys: {} }; }
        if (seen.keys[key]) return false;
        seen.keys[key] = 1;
      } catch (e) {}
      var link = null;
      try { link = this.linkWith(villageId); } catch (e) {}
      var vn = _vname(this, villageId);
      this.say((allyName || face || 'Their fighter') + ' of ' + vn + ' goes down in Haven\'s dirt. The ' + vn + ' party drags them clear — or doesn\'t. This will be sung about, badly, by both fires.');
      if (link) {
        link.trust = Math.max(0, (link.trust || 0) - 6);
        link.aidDebtKcal = Math.max(0, (link.aidDebtKcal || 0) - 1000);
        try { this._linkNote(link, 'aid', (allyName || face) + ' fell at Haven\'s door. Trust -6; 1,000 kcal of aid debt forgiven — paid in blood.'); } catch (e) {}
        this.say('They paid in blood. ' + vn + ' will remember — trust falls, and 1,000 kcal of what Haven owed is forgiven.');
      }
      try { if (this.journalNote) this.journalNote('village', 'aid', (allyName || face) + ' of ' + vn + ' fell at Haven\'s door.'); } catch (e) {}
      return true;
    },

    // ---------- THE TICK ----------

    // commsTick: runners walk, help marches, foreign doors rattle, the
    // officeholder's stage rides the scale ladder, the System collects.
    // Chain-wrapped onto advancePart.
    commsTick() {
      retireVacatedSwitchboard(this);
      var day = _day(this);
      // RUNNERS
      var runners = this.state.aidRunners || [];
      for (var i = runners.length - 1; i >= 0; i--) {
        var rn = runners[i];
        rn.partsLeft--;
        if (rn.partsLeft > 0) continue;
        var vn = _vname(this, rn.targetId);
        var fn = _first(this, rn.vid);
        if (rn.phase === 'out') {
          var res = this.aidAskVillage(rn.targetId, 'runner', { runnerName: fn, softened: !!(rn.msg && rn.msg.softened) });
          if (res === 'accepted') {
            runners.splice(i, 1); // travels home with the party
            // LATE-WAR DEED: ran for help in a wave-4/5 crisis and comes back
            // with it (Steve 2026-12-19). A runner who died on the road never
            // reaches this line.
            try { if ((rn.wave | 0) >= 4 && this.lateWarNote) this.lateWarNote(rn.vid, 'runner', rn.wave, { to: rn.targetId, help: true }); } catch (e) { console.warn('[comms] late-war runner', e && e.message); }
          } else {
            rn.phase = 'back';
            rn.partsLeft = rn.parts;
            var route = { decision: 'routed', delay: 0 };
            try { route = this.switchboardRoute({ kind: 'return-news', accepted: false, text: 'refused', targetId: rn.targetId }) || route; } catch (e) {}
            rn.route = route;
            if (route.decision === 'delayed') rn.partsLeft += 1;
            this.say(fn + ' turns home from ' + vn + ' — empty-handed.');
          }
        } else {
          var news = 'empty-handed — ' + vn + ' said no.';
          if (rn.route && rn.route.decision === 'edited') {
            var hn = 'the relay';
            try { hn = _first(this, this.switchboard().holderId); } catch (e) {}
            news = '"they\'re thinking it over," ' + hn + ' says. (The relay log tells a shorter story: they said no.)';
          } else if (rn.route && rn.route.decision === 'delayed') {
            news += ' (The word came ' + this.timeWords(128) + ' late — the relay sat on it.)';
          }
          this.say(fn + ' is back from ' + vn + ' — ' + news);
          runners.splice(i, 1);
          // LATE-WAR DEED: ran for help and came back, even empty-handed.
          try { if ((rn.wave | 0) >= 4 && this.lateWarNote) this.lateWarNote(rn.vid, 'runner', rn.wave, { to: rn.targetId, help: false }); } catch (e) { console.warn('[comms] late-war runner', e && e.message); }
        }
      }
      // MARCHING HELP
      var ph = this.state.pendingHelp || [];
      for (var j = ph.length - 1; j >= 0; j--) {
        ph[j].partsLeft--;
        if (ph[j].partsLeft <= 0) {
          var h = ph.splice(j, 1)[0];
          try { this.aidHelpArrived(h); } catch (e) {}
        }
      }
      try { this.foreignCrisisTick(); } catch (e) {}
      try { this.switchboardStageTick(); } catch (e) {}
      // THE SYSTEM COLLECTS.
      try { this.collectSystemFavor(); } catch (e) {}
      // RAID-RAISED CRISES (util audit 2026-10-10): a raid raises the crisis
      // (havenGrowth.js); it resolves 'fought' when no lingering raiders
      // hold the treeline anymore. Only for raid-raised crises (crisis.raiders),
      // and only once the crisis is 3+ parts old — the village looked to YOU,
      // so you get a real chance to answer (call, fight, or let the
      // defenders' work stand) before the door is declared quiet.
      var crisis = this.aidCrisis();
      if (crisis && !crisis.resolved && crisis.raiders) crisis.ageParts = (crisis.ageParts || 0) + 1;
      if (crisis && !crisis.resolved && crisis.raiders && (crisis.ageParts || 0) >= 3) {
        var threat = false;
        try {
          // LINGERING = BESIEGING (journey crisis r38 2026-10-21): the flag
          // is only ever set on unmet raid raiders holding the treeline
          // (havenGrowth.js). The old check also required the haven tile,
          // but a lingerer mid-map (chasing, or restored after a fled
          // fight before the next dawn re-pin) is still a threat — the tile
          // equality let the 'fought' resolution fire with a raider still
          // out there. Any living lingerer in the world is a threat.
          var lings = this.lingeringRaiders ? this.lingeringRaiders() : [];
          for (var i = 0; i < lings.length; i++) {
            if (lings[i] && (lings[i].hp || 0) > 0) { threat = true; break; }
          }
          // LINGERER MID-FIGHT: a lingerer lifted off the map for a scholar
          // fight is still a threat — it comes back to the treeline if the
          // scholar flees or loses (worldOrigin restore). Don't resolve
          // 'fought' mid-fight.
          if (!threat) {
            var tf = this.tbfight;
            if (tf && !tf.over && tf.worldOrigin && tf.worldOrigin.lingering) threat = true;
          }
        } catch (e) {}
        if (!threat) this.resolveAidCrisis('fought');
      }
      // SAFETY VALVE: a crisis that outlives attention moves on.
      if (crisis && !crisis.resolved && day - crisis.sinceDay > 6) {
        // the raiders drift off with the crisis — the treeline goes quiet
        try {
          var ms3 = this.worldMonsters ? this.worldMonsters() : [];
          for (var k = 0; k < ms3.length; k++) if (ms3[k] && ms3[k].lingering) {
            ms3[k].lingering = false;
            // ...and off Haven's tile (havenGrowth.js raiderWithdraw), not
            // left standing there to walk onto the bearer.
            try { if (this.raiderWithdraw) this.raiderWithdraw(ms3[k]); } catch (e2) { console.warn('[comms] moved-on withdraw', e2); }
          }
        } catch (e) {}
        this.resolveAidCrisis('moved-on');
      }
    },

    // foreignCrisisVitals(ov): what is pressing on another village today,
    // from its real state (Steve 2026-12-17: "ver few things in this should
    // be 'dice3 driven"; coordinator: "A village's crisis comes from its real
    // state: food, winter, the people it's lost, raids it suffered"). Pure
    // apart from noting the village's head count. migration.json crisis.
    foreignCrisisVitals(ov) {
      var C = ((((this.data || {}).migration) || {}).crisis) || {};
      var day = _day(this);
      var parts = { door: 0, raid: 0, hunger: 0, grief: 0 };
      // Something at their door: live monsters standing within reach of
      // their fire, weighed by how dangerous each is (its wave).
      if (ov.x != null && ov.y != null) {
        var ms = [];
        try { ms = this.worldMonsters ? (this.worldMonsters() || []) : []; } catch (e) { console.warn('[comms] crisis monsters', e && e.message); }
        var defs = ((this.data || {}).monsters) || [];
        for (var k = 0; k < ms.length; k++) {
          var m = ms[k];
          // A holder keeps its own place and comes to nobody's door; so does
          // a den's head and brood on the ground it claimed (raidSources):
          // they raid Haven, not the fire beside them (one out on a raid,
          // off its own ground, still counts). Counting them kept a
          // village next to a den in crisis for good (68% of village-days on
          // 63001-63008, w8 2026-12-17; the old roll gave a few per cent).
          if (!m || (m.hp | 0) <= 0 || m.tx == null || m.holds) continue;
          if ((m.claimsGround || m.broodOf) && (!m.raidHome || (m.raidHome.x === m.tx && m.raidHome.y === m.ty))) continue;
          if (Math.max(Math.abs(m.tx - ov.x), Math.abs(m.ty - ov.y)) > (C.reach != null ? C.reach : 1)) continue;
          var d = null;
          for (var q = 0; q < defs.length; q++) if (defs[q].id === m.id) { d = defs[q]; break; }
          parts.door += (C.door || 0) * ((d && d.wave) || 1);
        }
      }
      // A raid they suffered (a feud, a Haven strike) weighs for raidDays.
      if (ov.raidedDay != null && day - ov.raidedDay <= (C.raidDays || 0)) parts.raid = C.raid || 0;
      // Hunger: famine, or stores short of leanDays for their people; the
      // lean season (Haven's own season food factor) makes it bite harder.
      var pop = Math.max(1, ov.population | 0);
      var theirDays = Math.max(0, ov.pantryKcal || 0) / (pop * 2000);
      var hunger = 0;
      if (ov.famine) hunger += C.famine || 0;
      if (theirDays < (C.leanDays || 0)) hunger += (C.lean || 0) * (1 - theirDays / C.leanDays);
      var season = 1;
      try { if (this.seasonFoodFactor) { var sf = this.seasonFoodFactor(day); if (typeof sf === 'number' && isFinite(sf) && sf > 0) season = sf; } } catch (e) { console.warn('[comms] crisis season', e && e.message); }
      if (season < 1) hunger = hunger / season;
      parts.hunger = hunger;
      // The people they have lost (to raids, hunger, the road, Haven): grief
      // carries while it fades with the stock.
      ov.inner = ov.inner || {};
      var seen = ov.inner.popSeen;
      if (seen != null && (ov.population | 0) < seen) parts.grief = (C.lost || 0) * (seen - (ov.population | 0));
      return { parts: parts, push: parts.door + parts.raid + parts.hunger + parts.grief };
    },

    // foreignCrisisTick: other villages live their own game. A crisis is a
    // leaky stock of what presses on them (foreignCrisisVitals): it starts
    // when the stock reaches crisis.at, named for what pressed hardest, and
    // ends when it has eased below clearAt. Once a day. No roll.
    foreignCrisisTick() {
      var ovs = [];
      try { ovs = this.state.otherVillages || []; } catch (e) { return; }
      var C = ((((this.data || {}).migration) || {}).crisis) || {};
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!ov || ov.id === HOME) continue;
        var known = false, linked = false;
        try { known = this.knowsVillage(ov); linked = !!this.linkWith(ov.id); } catch (e) { console.warn('[comms] crisis known', e && e.message); }
        if (!known) continue;
        // Once a day (commsTick rides every part of the day).
        ov.inner = ov.inner || {};
        if (ov.inner.crisisDay === _day(this)) continue;
        ov.inner.crisisDay = _day(this);
        var vt = this.foreignCrisisVitals(ov);
        ov.inner.popSeen = ov.population | 0;
        var x = +((ov.inner.crisisPress || 0) * (1 - (C.fade || 0)) + vt.push).toFixed(4);
        ov.inner.crisisPress = x;
        if (ov.crisis) {
          if (x < (C.clearAt || 0)) {
            ov.crisis = null;
            if (linked) this.say('Word with the traders: ' + (ov.name || 'their') + ' door is clear again. Whatever had them, let go.');
          }
          continue;
        }
        if (x >= (C.at || 1)) {
          var kind = 'door', top = -1;
          for (var pk in vt.parts) if (vt.parts[pk] > top) { top = vt.parts[pk]; kind = pk; }
          ov.crisis = { kind: kind === 'door' ? 'monster' : kind, since: _day(this) };
          // Kept after it clears: its people feel it for a while (membership.js villageTroubleFor).
          ov.inner.lastCrisis = { kind: ov.crisis.kind, since: ov.crisis.since };
          var nm = ov.name || 'the other fire';
          var LINES = {
            door: 'Riders from ' + nm + ': something\'s at THEIR door now. They can\'t spare anyone — and they wanted Haven to know first.',
            raid: 'Riders from ' + nm + ': they were raided, and they are still counting what was taken. They can\'t spare anyone.',
            hunger: 'Riders from ' + nm + ': their stores are scraped bare and the season is against them. They can\'t spare anyone.',
            grief: 'Riders from ' + nm + ': they have buried too many of their own of late. They can\'t spare anyone.',
          };
          if (linked) _sayMust(this, LINES[kind] || LINES.door, 'a linked fire cannot answer');
        }
      }
    },

    // collectSystemFavor: the favor owed comes due — as a played demand.
    // ON ITS TERM, NOT A ROLL (Steve 2026-12-17: "ver few things in this
    // should be 'dice3 driven"): the oldest unpaid favor comes due
    // SYSTEM_FAVOR_TERM days after it was run up (the old 4% each of the
    // four parts of a day came due in about six days on average).
    collectSystemFavor() {
      var owed = 0;
      try { owed = this.state.systemFavorsOwed || 0; } catch (e) { console.warn('[comms] favors owed', e && e.message); }
      if (owed <= 0) { this.state.systemFavorSince = null; return null; }
      var today = _day(this);
      if (this.state.systemFavorSince == null) this.state.systemFavorSince = today;
      if (this.state.pendingSystemFavor) return null;
      if (today - this.state.systemFavorSince < SYSTEM_FAVOR_TERM) return null;
      this.state.systemFavorSince = today;
      this.state.pendingSystemFavor = { day: _day(this), demandKcal: 1500, waitsForAnswer: true };
      this.say('🔔 The System clears its throat. "About that favor you owe me — the relay wasn\'t free. 1,500 kcal of tribute, or we discuss what \'enthusiasm\' costs." (Answer: answerSystemFavor("pay") or ("refuse").)');
      return this.state.pendingSystemFavor;
    },

    answerSystemFavor(how) {
      var p = null;
      try { p = this.state.pendingSystemFavor; } catch (e) {}
      if (!p) { this.say('The System isn\'t asking. (It will.)'); return null; }
      this.state.pendingSystemFavor = null;
      this.state.systemFavorsOwed = Math.max(0, (this.state.systemFavorsOwed || 0) - 1);
      if (how === 'pay') {
        var paid = 0;
        try { paid = this._removePantryKcal(p.demandKcal); } catch (e) {}
        if (paid >= p.demandKcal) {
          this.say('Paid — 1,500 kcal into the System\'s nowhere. The books balance. (Somewhere, something nods.)');
        } else {
          this.say('The pantry only held ' + paid.toLocaleString() + ' kcal — the System takes it and notes the shortfall. It will remember differently.');
        }
      } else {
        try { this.state.scholar.integration = Math.max(0, (this.state.scholar.integration || 0) - 3); } catch (e) {}
        try { if (this.leadShift) this.leadShift('systemDefiant', 1); } catch (e) {}
        this.say('You refuse. The System goes very quiet — the cold kind. Integration slips. It will remember this differently than you do.');
      }
      return how;
    },

    // ---------- THE SWITCHBOARD OFFICE ----------

    switchboard() {
      try { return this.state.switchboard || null; } catch (e) { return null; }
    },

    // switchboardLogWords(sw): what has passed through the relay, in words,
    // never the tallies (lead 2026-12-28): "nothing has passed through it
    // yet", or what it has carried, held back and softened. The counts stay
    // on the office (sw.routed/delayed/edited) for the confrontation and
    // the bots.
    switchboardLogWords(sw) {
      try {
        sw = sw || this.switchboard() || {};
        const r = sw.routed | 0, d = sw.delayed | 0, e = sw.edited | 0;
        if (!r && !d && !e) return 'nothing has passed through it yet';
        const some = n => n === 1 ? 'one message' : n <= 4 ? 'a few messages' : n <= 15 ? 'many messages' : 'a great many messages';
        const bits = [];
        if (r) bits.push(`carried ${some(r)} straight through`);
        if (d) bits.push(`held ${d === 1 ? 'one' : d <= 4 ? 'a few' : 'many'} back`);
        if (e) bits.push(`softened ${e === 1 ? 'one' : e <= 4 ? 'a few' : 'many'}`);
        return bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1] : bits[0];
      } catch (err) { console.warn('[comms] relay log words', err && err.message); return 'its log could not be read'; }
    },

    // The office arrives with the regional game.
    switchboardAvailable() {
      try { return !!this.state.networkLive && !this.switchboard(); } catch (e) { return false; }
    },

    // switchboardCandidates: every candidate costs something different —
    // computed from who they actually are, said aloud up front.
    switchboardCandidates() {
      var out = [];
      try {
        var roster = (this.state.village.roster || []);
        var self = this;
        var holderId = null;
        try { holderId = (this.switchboard() || {}).holderId || null; } catch (e) {}
        var cands = roster.filter(function (id) {
          return id !== self.villagerId && id !== holderId && self.isMember(id) && !self.aidRunnerAway(id);
        });
        var talks = cands.map(function (id) { var t = 0; try { t = self.linkStanding(id); } catch (e) {} return { id: id, t: t }; });
        var works = cands.map(function (id) { var w = 0; try { w = self.agencyScore(id); } catch (e) {} return { id: id, w: w }; });
        var maxTalk = -1e9, minWork = 1e9;
        talks.forEach(function (x) { if (x.t > maxTalk) maxTalk = x.t; });
        works.forEach(function (x) { if (x.w < minWork) minWork = x.w; });
        cands.forEach(function (id) {
          var talk = 0, work = 0, honest = 0, temp = 'steady';
          try { talk = self.linkStanding(id); } catch (e) {}
          try { work = self.agencyScore(id); } catch (e) {}
          try { honest = (self.repOf(id) || {}).honest || 0; } catch (e) {}
          try { temp = self.npcTemper(id); } catch (e) {}
          var isTalker = talk >= maxTalk && cands.length > 1;
          var isWeakest = work <= minWork && cands.length > 1;
          var cost = 'Haven loses their hands — no forage, no runner duty, no moot vote while they run the relay.';
          if (isTalker) cost = 'BEST TALKER: the moots lose their voice — trial swing -8 while they hold the relay.';
          else if (isWeakest) cost = 'WEAKEST FORAGER: the appointment stings — a free rider honored. Resentment (village mood -8 for 14 days, trust toward them -10).';
          var corrupt = honest <= -10;
          out.push({
            id: id, name: _first(self, id), talk: talk, work: work,
            isTalker: isTalker, isWeakest: isWeakest, corrupt: corrupt,
            temper: temp, cost: cost,
            risk: corrupt ? 'HIGH — they\'ve been called scheming. The relay would be in scheming hands.' :
              (temp === 'prickly' || temp === 'intense') ? 'WATCH — they read every word twice. The relay would be... thorough.' : 'Steady hands.',
          });
        });
      } catch (e) {}
      return out;
    },

    // appointSwitchboard: public, televised, and the village reacts.
    appointSwitchboard(vid) {
      if (!this.switchboardAvailable()) {
        if (this.switchboard()) this.say('The relay already has hands — ' + _first(this, this.switchboard().holderId) + ' holds it.');
        else this.say('The relay is a regional thing — Haven isn\'t networked yet. (Link a village first.)');
        return null;
      }
      var cands = this.switchboardCandidates();
      var c = null;
      for (var i = 0; i < cands.length; i++) if (cands[i].id === vid) c = cands[i];
      if (!c) { this.say('They\'re not available for the relay — not here, not hale, or already on the road.'); return null; }
      var day = _day(this);
      this.state.switchboard = {
        holderId: vid, appointedDay: day, stage: 'village relay',
        routed: 0, delayed: 0, edited: 0, skimmed: 0, log: [],
        mootVoiceLost: !!c.isTalker, lastLeadDay: -1,
      };
      // FACILITATION (journey-endgame r17 2026-10-18): handing them the
      // relay is the 'relay' facilitation act (TABLE.md). Track it HERE,
      // at the verb — the Haven UI (app.js) and policies appoint through
      // this verb, never through tableFacilitate, so the architect's
      // credit was silently lost (the epilogue played OUTSHONE for
      // deliberately facilitated villagers). tableFacilitate('relay')
      // also calls this verb; the acts list is idempotent.
      try {
        const T = (typeof this.tableState === 'function') ? this.tableState() : null;
        if (T) {
          T.facilitated = T.facilitated || {};
          const f = T.facilitated[vid] || (T.facilitated[vid] = { acts: [] });
          if (f.acts.indexOf('relay') < 0) f.acts.push('relay');
        }
      } catch (e) {}
      // The appointment beat is answered — clear the pending flag.
      try { this.state.pendingSwitchboard = null; } catch (e) {}
      try { this.tickAction(16); } catch (e) {}
      // TELEVISED APPOINTMENT BEAT.
      try {
        this.sysSay('🔴 LIVE! THE RELAY! Haven names its voice — every message in and out passes through ONE pair of hands! The galaxy leans in!');
      } catch (e) {}
      this.say('📡 The village gathers. The System names ' + c.name + ' — Holder of the Relay. Every message in and out of Haven passes through their hands now: runners\' pleas, traders\' word, all of it. They can carry, hurry, sit on, or REWRITE what passes. Choose who holds the words carefully — you just did.');
      // THE COST, HONEST AND UP FRONT.
      if (c.isTalker) this.say('The cost, said aloud: ' + c.name + ' argued Haven\'s cases at the moots. The moots just lost their voice — trial swing -8 while they hold the relay.');
      else if (c.isWeakest) {
        this.say('The cost, said aloud: ' + c.name + ' was the weakest forager, and everyone knows it. The appointment stings — resentment moves through the fire like smoke.');
        try {
          var v = this.state.village;
          v.moodMods = v.moodMods || [];
          v.moodMods.push({ kind: 'resentment', amt: -8, untilDay: day + 14, why: 'relay appointment' });
          var t = v.trust || (v.trust = {});
          t[vid] = Math.max(0, (t[vid] || 10) - 10);
        } catch (e) {}
      } else {
        this.say('The cost, said aloud: Haven loses ' + c.name + '\'s hands — no forage, no runner duty, no moot vote while they run the relay.');
      }
      // THE VILLAGE REACTS: pride, resentment, fear.
      try {
        var vt = this.state.village.trust || (this.state.village.trust = {});
        if (c.corrupt) {
          this.say('Fear moves too — ' + c.name + ' has been called scheming, and now they hold every word. Nobody says it. Everybody thinks it.');
          vt[this.villagerId] = Math.max(0, (vt[this.villagerId] || 10) - 5);
        } else if (!c.isWeakest) {
          this.say('Pride moves through the fire — ' + c.name + ' stands straighter. An honor, honestly earned.');
          vt[vid] = Math.min(100, (vt[vid] || 10) + 5);
        }
      } catch (e) {}
      try { if (this.leadShift) this.leadShift('showmanship', 1); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('comms', 'switchboard:' + vid); } catch (e) {}
      return this.state.switchboard;
    },

    removeSwitchboard(why) {
      var sw = this.switchboard();
      if (!sw) return null;
      var nm = _first(this, sw.holderId);
      this.state.switchboard = null;
      this.say('📡 ' + nm + ' is out of the relay — ' + (why || 'done') + '. The messages go back to runners and smoke, unheld.');
      // The office stands vacant — the appointment beat returns.
      try {
        if (this.switchboardAvailable && this.switchboardAvailable()) {
          this.state.pendingSwitchboard = { day: _day(this) };
        }
      } catch (e) {}
      return true;
    },

    // switchboardTalkerCost: read by the moot tally — the moots lost their voice.
    switchboardTalkerCost() {
      var sw = this.switchboard();
      return !!(sw && sw.mootVoiceLost);
    },

    // switchboardRoute: every carried message passes through the holder's
    // hands. They can carry, hurry, sit on, or rewrite it. Returns
    // {decision, delay, msg}.
    switchboardRoute(msg) {
      msg = msg || {};
      var sw = this.switchboard();
      if (!sw) return { decision: 'routed', delay: 0, msg: msg };
      var holder = sw.holderId;
      var hn = _first(this, holder);
      var honest = 0, temp = 'steady';
      try { honest = (this.repOf(holder) || {}).honest || 0; } catch (e) {}
      try { temp = this.npcTemper(holder); } catch (e) {}
      // THE HANDS ARE A PERSON (F2, no roll): an honest holder puts a plea for
      // help first; a scheming one (honest -10 or less) softens what makes
      // Haven look weak (a plea, a refusal coming home) and sits on the rest;
      // a cautious one holds a refusal back until the road is right.
      // Was: rolls of 15%, 35%/25%, 8%/4% and 25%.
      var bad = msg.kind === 'aid-call' || (msg.kind === 'return-news' && msg.accepted === false);
      var decision = 'routed';
      if (honest >= 10) { if (msg.kind === 'aid-call') decision = 'priority'; }
      else if (honest <= -10) decision = bad ? 'edited' : 'delayed';
      if (decision === 'routed' && temp === 'cautious' && msg.kind === 'return-news' && msg.accepted === false) decision = 'delayed';
      var day = _day(this);
      if (decision === 'priority') {
        sw.routed++;
        this.say('📡 ' + hn + ' pushes it to the front of the relay — no waiting. The words fly.');
        if (sw.lastLeadDay !== day) { sw.lastLeadDay = day; try { if (this.leadShift) this.leadShift('diplomacy', 1); } catch (e) {} }
        return { decision: 'priority', delay: -1, msg: msg };
      }
      if (decision === 'delayed') {
        sw.delayed++;
        this.say('📡 ' + hn + ' sits on it — "the road wasn\'t right." It goes out ' + this.timeWords(128) + ' late. (The relay log notes the delay.)');
        sw.log.push({ day: day, kind: msg.kind, decision: 'delayed' });
        return { decision: 'delayed', delay: 1, msg: msg };
      }
      if (decision === 'edited') {
        sw.edited++;
        if (msg.kind === 'aid-call') msg.softened = true;
        if (msg.kind === 'return-news') msg.softenedNews = true;
        sw.log.push({ day: day, kind: msg.kind, decision: 'edited', note: 'softened' });
        try { if (this.leadShift) this.leadShift('fracture', 1); } catch (e) {}
        if (msg.kind === 'aid-call') {
          this.say('📡 The message came back wrong — softened, sanded down, somebody\'s hand in it. ' + hn + ' won\'t meet your eyes. (It\'s in the relay log, if you look.)');
        } else {
          this.say('📡 ' + hn + ' "chooses the words carefully." (The relay log will tell you what that cost — later.)');
        }
        return { decision: 'edited', delay: 0, msg: msg };
      }
      sw.routed++;
      if (sw.lastLeadDay !== day) { sw.lastLeadDay = day; try { if (this.leadShift) this.leadShift('diplomacy', 1); } catch (e) {} }
      return { decision: 'routed', delay: 0, msg: msg };
    },

    // switchboardStageTick: the office's mini-progression rides the scale
    // ladder — never a skill tree.
    switchboardStageTick() {
      var sw = this.switchboard();
      if (!sw) return null;
      var rank = 'village';
      try { rank = this.scaleRank(); } catch (e) {}
      var view = 0;
      try { view = this.havenViewership(); } catch (e) {}
      var want = 'village relay';
      if (view >= 40) want = 'a name the planet knows';
      else if (rank === 'global') want = 'national voice';
      else if (rank === 'national') want = 'regional switchboard';
      if (want === sw.stage) return null;
      sw.stage = want;
      var hn = _first(this, sw.holderId);
      var lines = {
        'regional switchboard': '📡 The relay grows teeth: ' + hn + ' isn\'t just Haven\'s voice anymore — the REGION\'s switchboard runs through their hands. Villages that never met Haven know the name.',
        'national voice': '📡 ' + hn + ' speaks and the polity listens — the national voice, carried on every fire\'s gossip. Televised, of course. Everything is, now.',
        'a name the planet knows': '📡 The planet knows ' + hn + '\'s name. Strangers light fires hoping the relay will carry THEIR words. The office outgrew the village — the village just hasn\'t noticed yet.',
      };
      var line = lines[want] || ('📡 The relay changes shape: ' + hn + ' is now ' + want + '.');
      try { this.sysSay('🔴 LIVE: THE RELAY GROWS — ' + hn.toUpperCase() + ', ' + want.toUpperCase() + '!'); } catch (e) {}
      this.say(line);
      try { if (this.ledgerAdd) this.ledgerAdd('comms', 'switchboard-stage:' + want); } catch (e) {}
      return want;
    },

    // confrontSwitchboard: the log is evidence. A baseless confrontation
    // costs the accuser — false accusations have social consequences.
    confrontSwitchboard() {
      var sw = this.switchboard();
      if (!sw) { this.say('There\'s no office to confront — the relay has no holder.'); return null; }
      var hn = _first(this, sw.holderId);
      if (!sw.edited) {
        this.say('You lay the relay log on the fire — it\'s clean. ' + hn + ' watches you read every line. The accusation dies in your throat, and the whole village saw you make it.');
        try {
          var t = this.state.village.trust || (this.state.village.trust = {});
          t[this.villagerId] = Math.max(0, (t[this.villagerId] || 10) - 8);
        } catch (e) {}
        try { if (this.leadShift) this.leadShift('fracture', 1); } catch (e) {}
        return 'baseless';
      }
      var honest = 0;
      try { honest = (this.repOf(sw.holderId) || {}).honest || 0; } catch (e) {}
      // A known schemer owns it, and anyone owns a single softened line;
      // several, from hands the village thought clean, are denied (F2; was a
      // 0.4 roll).
      var admits = honest < 0 || sw.edited === 1;
      if (admits) {
        this.say(hn + ' doesn\'t deny it. "' + (sw.edited === 1 ? 'One message' : sw.edited <= 4 ? 'A few messages' : 'Many messages') + '. I chose the words. Some words shouldn\'t travel raw — you\'d know that if you\'d ever carried them." The fire is very quiet.');
      } else {
        this.say(hn + ' denies it — but the log doesn\'t. ' + (sw.edited === 1 ? 'A softened message' : sw.edited <= 4 ? 'A few softened messages' : 'Many softened messages') + ', in their hand. The village believes the log.');
      }
      try {
        var t2 = this.state.village.trust || (this.state.village.trust = {});
        t2[sw.holderId] = Math.max(0, (t2[sw.holderId] || 10) - 15);
      } catch (e) {}
      try { if (this.leadShift) this.leadShift('fracture', 1); } catch (e) {}
      this.removeSwitchboard('fired for editing the relay');
      return admits ? 'confessed' : 'denied';
    },

    // switchboardLog: read the relay log aloud — evidence, not accusation.
    // (parity 2026-10-10: the office existed but had no UI surface; the log
    // is the discoverability half of the corruption surface. Reading is
    // safe; CONFRONTING on a clean log costs the accuser.)
    switchboardLog() {
      var sw = this.switchboard();
      if (!sw) { this.say('There\'s no office — the relay has no holder.'); return null; }
      var hn = _first(this, sw.holderId);
      var log = sw.log || [];
      this.say('📡 The relay log, in ' + hn + '\'s hand: ' + (sw.routed || 0) + ' routed, ' + (sw.delayed || 0) + ' delayed, ' + (sw.edited || 0) + ' edited.');
      if (!log.length) { this.say('(Nothing but clean carries. So far.)'); return 'clean'; }
      var recent = log.slice(-6);
      for (var i = 0; i < recent.length; i++) {
        var e = recent[i];
        this.say('· day ' + (e.day || '?') + ' — ' + (e.kind || 'a message') + ': ' + (e.decision || 'carried') + (e.note ? ' (' + e.note + ')' : '') + '.');
      }
      return 'read';
    },

  };

  for (var k in methods) { if (methods.hasOwnProperty(k)) G[k] = methods[k]; }

  // The office belongs to a living person. The committed death book includes
  // day zero; memorial/person flags recover saves from before that book.
  function retireVacatedSwitchboard(game) {
    var st = game.state || {}, sw = st.switchboard, v = st.village || {};
    if (!sw || !sw.holderId) return false;
    var id = sw.holderId;
    var seen = Object.prototype.hasOwnProperty.call(v.deathSeen || {}, id);
    var fallen = (v.fallen || []).some(function (p) { return p.villagerId === id; });
    var person = game.vpOf ? game.vpOf(id) : ((game.data || {}).villagers || []).find(function (p) { return p.id === id; });
    var dead = seen || fallen || !!(person && person.id === id && (person.dead || person.alive === false));
    var departed = !(v.roster || []).includes(id) && (v.exiles || []).some(function (p) { return p.vid === id; });
    if (!dead && !departed) return false;
    // A death the bearer has not heard of leaves the office held: the line waits for word (w9 death news).
    if (dead && !departed && game.bearerKnowsDeath && !game.bearerKnowsDeath(id)) return false;
    return game.removeSwitchboard(dead ? 'the holder died' : 'the holder left Haven') === true;
  }
  // Settle at real mutation boundaries. Reading office availability stays pure.
  var _relayDeath = G.registerDeath;
  if (_relayDeath) G.registerDeath = function () {
    var r = _relayDeath.apply(this, arguments);
    try { retireVacatedSwitchboard(this); } catch (e) { console.warn('[comms] relay death cleanup', e); }
    return r;
  };
  var _relayRemove = G.removeVillager;
  if (_relayRemove) G.removeVillager = function () {
    var r = _relayRemove.apply(this, arguments);
    try { retireVacatedSwitchboard(this); } catch (e) { console.warn('[comms] relay departure cleanup', e); }
    return r;
  };
  var _relayLoad = G.load;
  if (_relayLoad) G.load = function () {
    var r = _relayLoad.apply(this, arguments);
    if (r) {
      try { retireVacatedSwitchboard(this); } catch (e) { console.warn('[comms] relay load cleanup', e); }
    }
    return r;
  };

  // commsTick rides advancePart — runners walk, help marches, doors rattle.
  var _advancePartC = G.advancePart;
  if (_advancePartC) G.advancePart = function () {
    var r = _advancePartC.apply(this, arguments);
    try { if (this.commsTick) this.commsTick(); } catch (e) {}
    return r;
  };

})();
