// @ontology
// system: titans
// description: The TITAN CLASS (Steve 2026-10-11) — the threat ladder that justifies the scale ladder. Three titans total, 1-2 per run: the Herald (wave 4, tutorial), one mid wave-5, the Finale (apocalypse). A titan is a FLAG (src/data/titans.json), never just HP. No solo fights — hard gate, not a stat check. Coalition warfare: allied villages commit named faces who fight blow-by-blow; they can die, and it costs. The call to arms, the war council, outfitting (real gear, real costs), and THE TURN (outfitted allies can turn — driven by real trust/opinion vs temptation, telegraphed, never random). The player's contribution is LOGISTICS: an army marches on its stomach.
// provides:
//   - isTitan(mid) / titanDef(mid) / titanCast()
//   - titanDawnTick() -> omen staging, escalation, muster upkeep, turn tick (called guarded from game.js dawn)
//   - titanWarCouncil(titanId) -> played beat: faces, intel, System ODDS (entertainment, not truth); All-Seeing ARMY map lean when Game.allSeeingCouncilLeanFor > 0
//   - soundTitanCall(titanId) -> the call to arms; allies answer aloud
//   - titanCommitOwn(titanId) -> the player commits HAVEN ITSELF: up to 3 named
//     villagers march with the muster (two-tap confirm). They leave the
//     workforce (isEngaged covers titanCommitted), eat from the muster upkeep,
//     count toward the hard gate, fight blow-by-blow as kind 'ally', and can
//     die (tbVillagerFalls + grief). Released on victory/defeat.
//   - titanVolunteers() -> available haven villagers by standing (commit pool)
//   - titanSelfActions() / titanSelfDo(id) -> the player-facing surface: war
//     council, call, and commit buttons in the camp self bar (app.js)
//   - titanOutfit(villageId, itemIds[]) -> real gear transfer; real effectiveness
//   - titanMusterState(titanId) / titanMusterReady(titanId)
//   - titanTargetFell(f, ids) -> is what the fight was for at 0 health, not fled, nothing more coming
//   - titanFellNote(result, f, ids, snap) / titanFellSaid(snap, title) -> a foe dead when the bearer's death loses the fight counts as fallen, at the price of the bearer
//   - titanFightRefusal(mid) -> null | {gate:'campaign'|'muster', why}: would startCombat refuse this titan now (no side effects; the startCombat wrap decides by it, the place scene reads it)
//   - titanCallReadiness(titanId) -> the faithful sum-readiness
//     projection: who the call would bring if sounded now
//     (refusal-respecting, on-demand only, momentary — see below)
//   - titanMusterGrowth(titanId) -> the dawn-safe growth projection:
//     what a re-sounded call would bring NOW (pure reads, no roster
//     generation — see below); titanMusterGrowthLine(day) says it aloud
//     once per growth for a short muster — called from game.js dawn,
//     last beat after the waiting outings set out (r236: the mid-dawn
//     tick reads a volunteer pool the dawn's own tail drains)
//   - titanHavenBlades(muster)
//   - titanRestoreAbsent() -> respawns a located, unslain titan whose world piece is missing (dawn)
//   - titanMend() -> titan and Network world pieces mend _coalition.mendPerDay of max HP per dawn
//   - titanPlacementTile(offset) -> a free, non-village tile inside the travel map, the march measured east from Haven, never the bearer's own place
//   - titanSiteWords(x, y) -> where a place is, in words: its name and how far and which way from Haven
//   - titanLeaveArena() -> map a large battlefield back to its world node
//   - titanReleaseCommitted(titanId) -> Haven's committed come home (shared with network-campaign.js)
//   - titanStandDown(titanId) -> break an out-of-combat muster, release its workforce and break the camp
//   - titanReconcileFieldSlain(day) -> dawn reconciliation (r232): a located, unslain titan whose monster is
//     absent AND whose death is recorded is marked slain, said aloud, and its muster released (upkeep stops).
//     Outcome 'slain-field' — distinct from the muster-fight 'slain'. No relic, no viewership, no System broadcast.
//   - titanSupplyCamp(titanId) -> the bearer carries food from the pack to the camp (the camp otherwise feeds itself: titanMusterUpkeep, Steve 2026-11-20)

//   - titanLastStandingContinuity() -> Unkillable ARMY last-standing refuse-rout when Game.unkillableLastStandingLeanFor > 0 and holder is last living ours blade
//   - titanBreachPourThrough() -> One-Person Army ARMY breach pour-through when Game.opaBreachLeanFor > 0 and holder opens the titan front
//   - titanWardAdvanceBehind() -> Undying Ward ARMY advance-behind when Game.wardAdvanceLeanFor > 0 and holder holds the titan line
//   - _titanTest (test hooks: internals exposed for proof tests)
//   - titanTemptation(villageId) -> {temptation, loyalty, verdict} (the turn's math, visible at council)
// rules:
//   - titan_is_a_flag: src/data/titans.json, never HP alone. A 2200-HP non-titan is a stat check; a titan is a coalition event. (code: titans.js)
//   - no_solo_titans: startCombat on a titan without a complete muster is HARD-REFUSED (said aloud), never a likely death. (code: titans.js) Except alone: when no neighbour has an adult left to send (roads.js titanAlone), the gate opens to Haven alone and says so (Steve 2026-12-16: "Yes, alone is allowed"). (code: titanMusterReady)
//   - titans_never_wander: monsterWavePool excludes titans. They arrive by omen only. (code: titans.js)
//   - faces_not_units: allied fighters are named people from allied rosters. Never a management screen. (code: titans.js)
//   - fights_are_real: coalition combat is blow-by-blow (kind:'ally' fighters), never RNG tables. (code: titans.js)
//   - ally_death_costs: a dead ally marks their home roster, costs trust, and the alliance remembers. (code: titans.js)
//   - the_turn_is_earned: temptation (gear value + visible resources) vs loyalty (trust + opinion). Telegraph via gossip + council. Never random. (code: titans.js)
//   - commit_own_is_explicit: Haven's blades join only via the player's two-tap titanCommitOwn (never auto-committed by the call). Up to 3, named, said aloud; they leave the workforce (titanCommitted reads as engaged), eat from muster upkeep, count toward the hard gate, and can die. (code: titans.js)
//   - stolen_gear_is_lost: the loot law holds. No refunds except by force. (code: titans.js)
//   - odds_are_entertainment: the System's posted odds are wrong on purpose. That's the joke. (code: titans.js)
//   - knowledge_gates_titans: omen stages 0 (something) -> 1 (named) -> 2 (located). No name before exposure. (code: titans.js)
//   - omens_have_causes: an omen starts and advances by a daily pull made of what the titan is and what the run gives it (titans.json _omens), never by a draw; the line that announces it says the strongest cause (code: titanPull, titanMaybeOmen, titanAdvanceOmen)
//   - garden_army_muster_feed: Living Garden ARMY scale — titanMusterUpkeep honors Game.gardenMusterFeedFor before/alongside playerPackSpend when an ascended Garden holder has harvestDay active; covered kcal skip pack debit and hunger trust bleed (code: titanMusterUpkeep, godverbs.js gardenMusterFeedFor; OVE-116)
//   - market_army_outfit_lean: Market God ARMY scale — titanOutfit honors Game.marketOutfitLeanFor so the same transferred pieces yield higher force wbonus/varmor/gearValue when an ascended Market holder is active (code: titanOutfit, godverbs.js marketOutfitLeanFor; OVE-120)
//   - all_seeing_army_council_lean: All-Seeing ARMY scale — titanWarCouncil honors Game.allSeeingCouncilLeanFor so readiness honesty, scout-intel clarity, and counter-hint reveal lean when an ascended All-Seeing holder is active (code: titanWarCouncil, godverbs.js allSeeingCouncilLeanFor; OVE-128)
//   - unkillable_last_standing_army_lean: Unkillable ARMY scale — titanLastStandingContinuity honors Game.unkillableLastStandingLeanFor so when the ascended Unkillable holder is the last living ours blade in a titan fight, refuse rout / steadiness + last-standing beat (code: titanLastStandingContinuity, godverbs.js unkillableLastStandingLeanFor; OVE-136)
//   - opa_breach_army_lean: One-Person Army ARMY scale — titanBreachPourThrough honors Game.opaBreachLeanFor so when the ascended OPA holder opens the front in a titan fight (adjacent to a living titan, or Turn the Pain lands on one), coalition blades pour through the breach — steadiness + pour-count + breach beat; does not re-label partyRallyAt or titanPain (code: titanBreachPourThrough, godverbs.js opaBreachLeanFor; OVE-140)
//   - ward_army_advance_lean: Undying Ward ARMY scale — titanWardAdvanceBehind honors Game.wardAdvanceLeanFor so when the ascended Ward holder holds the line in a titan fight (adjacent to a living titan, or Take the Wound redirects for the front), coalition blades advance behind the wall — steadiness + advance-count + advance beat; does not re-label Take the Wound PARTY/TITAN redirect (code: titanWardAdvanceBehind, godverbs.js wardAdvanceLeanFor; OVE-144)

(function () {
  // ATTACH PATTERN (crisis 2026-10-11): game.js only sets
  // globalThis.Scattering.Game — a bare `Game` is a ReferenceError at load
  // LOAD-TIME BINDING (2026-10-12, combat-matrix + crisis legs converging):
  // bare `Game` here is a ReferenceError in every environment — game.js's
  // `const Game` is IIFE-scoped, never a global. Without this binding the
  // whole titan system silently never loaded (the IIFE threw at
  // Object.assign(Game, ...) and nothing attached). Sanctioned pattern
  // (betrayal.js, pods.js): read it from Scattering, bail if absent.
  var Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  var R = Math.random;

  // ---------- data ----------

  function titanDefs() {
    try {
      var raw = (Game.data && Game.data.titans) || {};
      var defs = {};
      Object.keys(raw).forEach(function (k) {
        if (k.charAt(0) !== '_') defs[k] = raw[k];
      });
      return defs;
    } catch (e) { return {}; }
  }

  // Per-run cast: the Herald + ONE apocalypse. Never all three.
  // Apocalypse pick: high-showmanship runs get the Nielsen (the ratings titan);
  // others get the Finale. Different endings get different climaxes.
  function titanCast() {
    var st = titanState();
    if (st.cast) return st.cast;
    var showmanship = 0;
    try { showmanship = (Game.state.ledger && Game.state.ledger.showmanship) || 0; } catch (e) {}
    var apocalypse = showmanship >= 20 ? 'nielsen' : 'finale';
    st.cast = { herald: 'herald', apocalypse: apocalypse }; // 2026-10-12: Herald is its own titan, not the Eater (Steve)
    return st.cast;
  }

  function titanState() {
    try {
      Game.state.titans = Game.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
      return Game.state.titans;
    } catch (e) { return { omens: {}, musters: {}, slain: {}, cast: null }; }
  }

  function titanOmen(titanId) {
    var st = titanState();
    st.omens[titanId] = st.omens[titanId] || { stage: 0, day: 0, warned: {} };
    return st.omens[titanId];
  }

  // Presence (titanghost 2026-11-02, Layer 1): a titan counts as present
  // while its monster — or, for campaign titans, any campaign node —
  // still stands in the world. A field kill removes the monster without
  // setting slain or resolving the omen, so presence, not omen stage,
  // is what stops the ghost: escalation, the call, and the commit all
  // refuse an absent titan instead of billing for it.
  function titanMonsterPresent(titanId) {
    var def = titanDefs()[titanId];
    if (!def) return false;
    var ids = [def.monster];
    // Campaign nodes come in two shapes: finale's are plain monster ids;
    // the Network's are objects ({id, monster}) — a live summoned Network
    // has all nine node monsters standing, heart included, so any of them
    // counts as the titan being present.
    if (def.campaign && Array.isArray(def.campaign.nodes)) def.campaign.nodes.forEach(function (n) {
      if (typeof n === 'string') ids.push(n);
      else if (n) { if (n.monster) ids.push(n.monster); if (n.id) ids.push(n.id); }
    });
    try {
      var mons = Game.worldMonsters ? Game.worldMonsters() : [];
      for (var i = 0; i < mons.length; i++) {
        if (mons[i] && ids.indexOf(mons[i].id) >= 0) return true;
      }
    } catch (e) {}
    return false;
  }

  // ---------- engagement-outcome record (2026-10-21, backlog #784) ----------
  // One structured record per titan muster engagement, appended to
  // state.titans.outcomes. Outcomes: 'refused' (hard gate, no fight),
  // 'fought' (a coalition fight started — resolved in place to 'slain' /
  // 'fled' at tbEnd), 'stood-down' (the muster broke before the fight —
  // the census's evaded class). Pure log writes: no game logic reads
  // this array, no RNG is drawn, no behavior changes. The wave-4/titan
  // census and the table audit join to it instead of guessing from
  // omens/musters (which cannot distinguish "never mustered" from "the
  // coalition broke and ran").
  function titanOutcomeDay() {
    try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; }
  }
  function titanOutcomeLog() {
    var st = titanState();
    st.outcomes = st.outcomes || [];
    return st.outcomes;
  }
  function titanRecordOutcome(titanId, outcome, detail) {
    try {
      titanOutcomeLog().push({
        titan: titanId,
        day: titanOutcomeDay(),
        outcome: outcome, // 'refused' | 'fought' | 'stood-down' | 'slain-field' (r232: a field kill reconciled at dawn)
        detail: detail || null,
      });
    } catch (e) {}
  }
  function titanResolveOutcome(titanId, outcome, result) {
    // Terminal for the most recent open 'fought' record of this titan.
    // Resolved in place so the census has exactly one record per
    // encounter; a terminal with no open 'fought' record (e.g. a dissolve
    // path that never called tbEnd) is written standalone so it never
    // inflates 'unresolved'.
    try {
      var recs = titanOutcomeLog();
      for (var i = recs.length - 1; i >= 0; i--) {
        var r = recs[i];
        if (r && r.titan === titanId && r.outcome === 'fought') {
          r.outcome = outcome; // 'slain' | 'fled'
          r.endDay = titanOutcomeDay();
          r.result = (result === undefined || result === null) ? null : String(result);
          return;
        }
      }
      recs.push({ titan: titanId, day: titanOutcomeDay(), outcome: outcome, result: (result === undefined || result === null) ? null : String(result), orphan: true });
    } catch (e) {}
  }

  // ---------- slain-field reconciliation (journey-deepening r232) ----------
  // r227 documented the defect: a villager field-kill of a titan removes
  // the world monster without setting state.titans.slain — the omen sits
  // at stage 2 and the muster keeps charging upkeep for a corpse. At each
  // dawn, for every located, unslain titan whose monster is absent from
  // the world AND whose death is recorded (telemetry death who=monster id,
  // OR state.villageSlain[monster] >= 1 — both engine kill records from
  // the same vKill branch; the OR covers the 300-entry telemetry cap),
  // mark it slain, say it aloud (naming the killer when the corpse names
  // one), release the committed, clear the muster (upkeep stops), ledger
  // 'slew:', record the moment, and record the outcome 'slain-field' —
  // distinctly from the muster-fight 'slain', so the census can tell them
  // apart. No relic, no viewership bump, no System broadcast: those are
  // muster-fight spectacle beats, and a field kill is not a spectacle.
  // The muster-fight path is untouched: titanVictory already sets slain,
  // so this never fires for a titan the coalition slew. This answers only
  // whether the corpse stops being billed — NOT whether villagers should
  // be able to grind titans by attrition (Steve design call, still owed).
  function titanFieldKillRecorded(monsterId) {
    try {
      var vs = (Game.state || {}).villageSlain || {};
      if ((vs[monsterId] || 0) >= 1) return true;
    } catch (e) {}
    try {
      var tel = (Game.state || {}).telemetry || [];
      for (var i = tel.length - 1; i >= 0; i--) {
        var r = tel[i];
        if (r && r.type === 'death' && r.who === monsterId) return true;
      }
    } catch (e) {}
    return false;
  }
  function titanFieldKillKiller(monsterId) {
    // Best-effort: the latest corpse for this monster names its killer.
    // Corpses cap at 40 and rot away, so the name may be gone by dawn —
    // the reconciliation does not depend on it.
    try {
      var list = (Game.corpses ? Game.corpses() : []) || [];
      var best = null;
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c && c.kind === 'monster' && c.monsterId === monsterId) {
          if (!best || (c.dayDied || 0) >= (best.dayDied || 0)) best = c;
        }
      }
      if (best && best.killerId) return best.killerId;
    } catch (e) {}
    return null;
  }
  // A climax fell: the show says what is left on the road to the Network (overtime.js networkKeyLine).
  function titanRoadSaid() {
    try { var keyLine = Game.networkKeyLine ? Game.networkKeyLine() : null; if (keyLine) Game.sysSay(keyLine); } catch (e) { console.warn('titan key line', e); }
  }
  function titanReconcileFieldSlain(day) {
    var st = titanState();
    var defs = titanDefs();
    Object.keys(defs).forEach(function (tid) {
      var def = defs[tid];
      if (!def || !def.monster) return;
      if (st.slain[tid]) return;
      var o = st.omens[tid];
      if (!o || (o.stage || 0) < 2) return; // never located: nothing to reconcile
      if (titanMonsterPresent(tid)) return; // still standing: not dead
      if (!titanFieldKillRecorded(def.monster)) return; // absent without a kill record: not ours to close
      var killerId = titanFieldKillKiller(def.monster);
      var killerName = null;
      if (killerId) {
        try {
          killerName = (killerId === 'player') ? 'you' : (Game.displayName ? Game.displayName(killerId) : null);
        } catch (e) { killerName = null; }
      }
      st.slain[tid] = true;
      titanReleaseCommitted(tid);
      st.musters[tid] = null;
      if (st.pendingCommit && st.pendingCommit.indexOf(tid + ':') === 0) st.pendingCommit = null;
      var line = killerName
        ? '⚔️ Word comes back from the field — ' + killerName + ' brought ' + def.title + ' down. No muster, no ceremony: the thing is dead, and the blades that were gathering against it can stand down.'
        : '⚔️ Word comes back from the field — ' + def.title + ' is dead. No muster, no ceremony: the thing fell to whoever was standing there, and the blades that were gathering against it can stand down.';
      Game.say(line);
      try { if (Game.ledgerAdd) Game.ledgerAdd('titan', 'slew:' + tid); } catch (e) {}
      try { if (Game.recordMoment) Game.recordMoment(def.title + ' slain in the field.'); } catch (e) {}
      titanRoadSaid();
      titanRecordOutcome(tid, 'slain-field', { killer: killerId || null });
    });
  }

  // ---------- dawn tick: omens, escalation, upkeep, the turn ----------

  function titanDawnTick() {
    try {
      titanReconcileBearer();
      var day = (Game.state.scholar || {}).day || 0;
      var cast = titanCast();
      // Herald omen: wave 4 unlocked + regional+
      var wave = 1;
      try { wave = Game.unlockedWave ? Game.unlockedWave() : 1; } catch (e) {}
      var rank = 'village';
      try { rank = Game.scaleRank ? Game.scaleRank() : 'village'; } catch (e) {}
      var rankOk4 = ['regional', 'national', 'global'].indexOf(rank) >= 0;
      var rankOk5 = ['national', 'global'].indexOf(rank) >= 0;
      if (wave >= 4 && rankOk4) titanMaybeOmen(cast.herald, day);
      // P2 (eggomen 2026-10-26, landed 2026-10-28): the FINALE's omen needs only regional.
      // A nielsen cast keeps the national leg — nielsen omens untouched.
      var rankOkApoc = (cast.apocalypse === 'finale') ? rankOk4 : rankOk5;
      if (wave >= 5 && rankOkApoc) titanMaybeOmen(cast.apocalypse, day);
      // OVERTIME (Steve 2026-10-14: "waiting should have a cost"): a run
      // that keeps the Table waiting gets the OTHER climax too — the
      // apocalypse this run did not cast airs as a rerun. Without it,
      // "all three titans slain" (the key's gate) could never happen.
      var live = [cast.herald, cast.apocalypse];
      var third = (typeof Game.overtimeThirdTitan === 'function') ? Game.overtimeThirdTitan() : null;
      if (third) {
        titanMaybeOmen(third, day);
        live.push(third);
      }
      // advance omens, escalation, muster upkeep, turn tick
      try { titanRestoreAbsent(); } catch (e) { console.warn('titan restore absent', e); }
      try { titanMend(); } catch (e) { console.warn('titan mend', e); }
      live.forEach(function (tid) {
        titanAdvanceOmen(tid, day);
        titanEscalate(tid, day);
      });
      // r232: reconcile field-killed titans BEFORE upkeep is charged, so no
      // upkeep is billed on the day the titan is already dead.
      titanReconcileFieldSlain(day);
      titanMusterUpkeep(day);
      // r236: the growth line is NOT called here. It reads the Haven
      // volunteer pool, and the dawn's own tail (waiting outings set out
      // at dawn, after this tick) drains that pool before anyone can act
      // — the line would promise blades the morning's own assignments
      // already took (r236 pilot: 3 of 4 lines named volunteers who were
      // gone by muster time). game.js dawn calls titanMusterGrowthLine
      // last, after attemptWaitingOutings, so the line names the pool a
      // call sounded that morning would actually find.
      titanTurnTick(day);
      delete titanState().pendingStand; // a tap yesterday is not half a yes today
      if (Game.networkMarchCheck) Game.networkMarchCheck();
    } catch (e) { console.warn('titan dawn', e); }
  }

  // ---------- how near it is ----------
  // A titan comes closer each dawn by what it is and by what the world gives
  // it, never by a draw (w14 2026-12-23). titans.json _omens holds, per titan,
  // what pulls it on and what holds it back; the counts below read the run.
  // The pull adds up: past `start` something stirs, past `name` it is named,
  // past `locate` it is found. People out in the world and the allied fires
  // help to name and find it, but do not bring it on.
  function titanOmenCfg() { return ((Game.data && Game.data.titans) || {})._omens || {}; }
  var OMEN_COUNTS = {
    fires: function () { return titanAlliedLinks().length; },
    dark: function () { return (Game.state.otherVillages || []).filter(function (v) { return v && v.id !== 'haven' && (v.extinct || v.famine); }).length; },
    watched: function () { return Math.max(0, Game.havenViewership() - 12); },
    moments: function (day) { return titanMomentsSince(day - 7).length; },
    quiet: function (day) { return titanMomentsSince(day - 4).length ? 0 : 1; },
    fallen: function () { var sl = titanState().slain || {}; return Object.keys(sl).filter(function (k) { return sl[k]; }).length; },
    standing: function (day, tid) { var st = titanState(); return Object.keys(st.omens).filter(function (k) { return k !== tid && k !== 'the_network' && st.omens[k].stage >= 2 && !st.slain[k]; }).length; },
    overtime: function () { return Game.overtimeTier ? Game.overtimeTier() : 0; },
    out: function () { return Object.keys((Game.state.village || {}).away || {}).length; }
  };
  // The run's notable events, less the ones the titans themselves make.
  function titanMomentsSince(from) {
    return ((Game.progState().moments) || []).filter(function (m) {
      return m && m.day >= from && !/^Titan omen|located\. The coalition|struck unanswered/.test(m.text || '');
    });
  }
  // titanPull(titanId, day) -> { total, parts: [{id, n, say}] }: today's step.
  // rerun: the climax this run did not cast, brought out by Overtime.
  function titanPull(titanId, day, rerun) {
    var cfg = titanOmenCfg(), own = (cfg.pulls || {})[titanId] || [], parts = [], total = cfg.base == null ? 1 : cfg.base;
    own.concat(rerun ? cfg.rerun || [] : []).forEach(function (c) {
      var n = 0;
      try { n = OMEN_COUNTS[c.count](day, titanId) || 0; } catch (e) { console.warn('titan pull ' + c.count, e); }
      n = Math.min(c.most, n * Math.abs(c.each)) * (c.each < 0 ? -1 : 1);
      if (n) parts.push({ id: c.count, n: n, say: c.say });
      total += n;
    });
    return { total: Math.max(cfg.least || 0.25, total), parts: parts };
  }
  function titanEyes(day) {
    var n = 0;
    (titanOmenCfg().eyes || []).forEach(function (c) {
      try { n += Math.min(c.most, (OMEN_COUNTS[c.count](day) || 0) * c.each); } catch (e) { console.warn('titan eyes ' + c.count, e); }
    });
    return n;
  }
  // The strongest cause over a stretch, in plain words ('' when it came at its own pace).
  function titanWhy(why, slow) {
    var best = null;
    Object.keys(why || {}).forEach(function (id) {
      var w = why[id];
      if (slow === undefined ? (!best || Math.abs(w.n) > Math.abs(best.n)) : ((w.n < 0) === slow && (!best || Math.abs(w.n) > Math.abs(best.n)))) best = w;
    });
    return best && best.say ? ' ' + best.say : '';
  }
  function titanAddWhy(o, pull) {
    o.why = o.why || {};
    pull.parts.forEach(function (p) {
      var w = o.why[p.id] = o.why[p.id] || { n: 0, say: p.say };
      w.n = Math.round((w.n + p.n) * 100) / 100;
    });
  }

  function titanMaybeOmen(titanId, day) {
    var st = titanState();
    if (st.slain[titanId] || st.omens[titanId]) return;
    st.nearing = st.nearing || {};
    var near = st.nearing[titanId] = st.nearing[titanId] || { n: 0, why: {} };
    var pull = titanPull(titanId, day, titanIsRerun(titanId));
    near.n += pull.total;
    titanAddWhy(near, pull);
    if (near.n < titanOmenCfg().start) return;
    delete st.nearing[titanId];
    st.omens[titanId] = { stage: 0, day: day, warned: {}, near: 0, why: {} };
    var def = titanDefs()[titanId];
    Game.say('🔭 Scouts come back pale. ' + (def ? def.omen0 : 'Something big is moving out there.') + titanWhy(near.why, false));
    try { if (Game.recordMoment) Game.recordMoment('Titan omen: something stirs.'); } catch (e) { console.warn('titan omen moment', e); }
  }
  function titanIsRerun(titanId) { return !!(Game.overtimeThirdTitan && Game.overtimeThirdTitan() === titanId); }

  function titanAdvanceOmen(titanId, day) {
    var st = titanState();
    var o = st.omens[titanId];
    if (!o || o.stage >= 2 || st.slain[titanId] || o.day === day) return;
    var def = titanDefs()[titanId];
    if (!def) return;
    var cfg = titanOmenCfg(), pull = titanPull(titanId, day, false);
    // A save from before the pull was counted: its days so far stand for it.
    if (o.near == null) o.near = Math.max(0, day - 1 - o.day);
    o.near += pull.total + titanEyes(day);
    titanAddWhy(o, pull);
    // stage 0 -> 1 (heard/named): word of it is put together
    if (o.stage === 0 && o.near >= cfg.name) {
      o.stage = 1;
      Game.say('📻 ' + (def.omen1 || ('They name it: ' + def.title + '.')) + titanWhy(o.why));
      o.why = {}; o.turn = null;
      return;
    }
    // stage 1 -> 2 (located): scouts find the lair — the titan is placed
    if (o.stage === 1 && o.near >= cfg.locate) {
      o.stage = 2;
      o.day = day;
      delete o.why; delete o.turn;
      titanPlace(titanId);
      return;
    }
    // Between the two: say it when what moves it changes sides.
    var turn = pull.total > (cfg.base || 1) ? 'on' : pull.total < (cfg.base || 1) ? 'back' : null;
    if (turn && turn !== o.turn) {
      if (o.turn) {
        var today = {};
        pull.parts.forEach(function (p) { today[p.id] = p; });
        Game.say((turn === 'on' ? '🔭 The scouts say it is coming on faster.' : '🔭 The scouts say it has slowed.') + titanWhy(today, turn === 'back'));
      }
      o.turn = turn;
    }
  }

  // Preserve the intended eastward march where it fits. At the edge, choose
  // the closest legal site rather than placing an objective outside travelTargets.
  // The march is measured from Haven, where the coalition musters, not from
  // wherever the bearer happens to stand (review 2026-12-17: it used the
  // player's tile, so the lair moved with whoever heard the news). Never on
  // the bearer's own place.
  function titanPlacementTile(offset) {
    var map = Game.map, tiles = map && map.tiles;
    if (!tiles) return null;
    var v = (Game.state && Game.state.village) || {};
    var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    var px = map.px, py = map.py, targetX = hx + offset, sites = [];
    for (var y = 0; y < Math.min(9, tiles.length); y++) {
      for (var x = 0; x < Math.min(9, (tiles[y] || []).length); x++) {
        if (!tiles[y][x] || (x === px && y === py) || Game.isSafeTile(x, y) || Game.monsterAt(x, y)) continue;
        sites.push({ x: x, y: y, d: Math.abs(x - targetX) + Math.abs(y - hy) });
      }
    }
    sites.sort(function (a, b) { return a.d - b.d || b.x - a.x || a.y - b.y; });
    return sites.length ? { x: sites[0].x, y: sites[0].y } : null;
  }

  // Where a place is, said the way people say it: its name and how far and
  // which way it lies from Haven (never map coordinates).
  function titanSiteWords(x, y) {
    var v = (Game.state && Game.state.village) || {};
    var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    var dx = x - hx, dy = y - hy, d = Math.abs(dx) + Math.abs(dy);
    var name = 'the wild';
    try { if (Game.nodeEpithet) name = Game.nodeEpithet(x, y); } catch (e) { console.warn('titan site name', e); }
    if (!d) return name;
    var dir = (dy < 0 ? 'north' : dy > 0 ? 'south' : '') + (dx > 0 ? 'east' : dx < 0 ? 'west' : '');
    return name + ', ' + d + ' place' + (d === 1 ? '' : 's') + ' ' + dir + ' of Haven';
  }
  // What a titan piece is called where people can hear it: the titan's
  // title, or the monster's shown name (knowledge-gated), never its id.
  function titanPieceName(m) {
    var defs = titanDefs();
    for (var tid in defs) if (defs[tid] && defs[tid].monster === m.id && defs[tid].title) return defs[tid].title;
    try { if (Game.monsterDisplayName) return Game.monsterDisplayName(m.id); } catch (e) { console.warn('titan piece name', e); }
    return 'it';
  }

  // Old saves may already contain an out-of-map lair. Repair only those
  // coordinates, retaining the same monster, damage, muster and campaign.
  function titanRepairPlacements() {
    var defs = titanDefs(), changed = false;
    var ids = Object.keys(defs).map(function (tid) { return defs[tid].monster; });
    ids.push('finale_crew', 'finale_opening');
    Game.worldMonsters().forEach(function (m) {
      if (m.networkNode || ids.indexOf(m.id) < 0) return;
      if (Number.isInteger(m.tx) && Number.isInteger(m.ty) && m.tx >= 0 && m.tx < 9 && m.ty >= 0 && m.ty < 9 &&
          Game.map.tiles[m.ty] && Game.map.tiles[m.ty][m.tx]) return;
      var site = titanPlacementTile(3);
      if (!site) { console.warn('titan placement repair: no free map tile', m.id); return; }
      m.tx = site.x; m.ty = site.y;
      changed = true;
      if (m.homeTx !== undefined) m.homeTx = site.x;
      if (m.homeTy !== undefined) m.homeTy = site.y;
      Game.say('🗺️ Scouts correct their map — ' + titanPieceName(m) + ' is at ' + titanSiteWords(site.x, site.y) + '.');
    });
    if (changed) Game.syncMonsterAlias();
  }

  // titanRestoreAbsent(): a located, unslain titan always has a body in the
  // world (endgame-reach 2026-11-14). The world AI could delete one (a lost
  // trail, a villager's field kill: evidence/2026-11-01/sim-heraldkill-a.md);
  // the omen then stayed "located" with nothing to march against, so the
  // titan could never be slain and the Network's key could never be met in
  // that run. game.js no longer removes titan pieces; this is the net under
  // it, and it mends saves made while the hole was open. Runs at dawn, never
  // during a fight (a piece in its own fight is off the map on purpose).
  // Returns the titan ids it put back.
  function titanRestoreAbsent() {
    var back = [];
    if (Game.tbfight && !Game.tbfight.over) return back;
    var st = titanState(), defs = titanDefs();
    Object.keys(defs).forEach(function (tid) {
      var def = defs[tid];
      if (!def || def.role === 'key') return; // the Network mends its own pieces (network-campaign.js)
      var o = st.omens[tid];
      if (!o || o.stage < 2 || st.slain[tid] || titanMonsterPresent(tid)) return;
      var mon = null;
      if (tid === 'finale' && typeof Game.finaleCampaignRestore === 'function') mon = Game.finaleCampaignRestore();
      else {
        var site = titanPlacementTile(3);
        if (site) mon = Game.spawnWorldMonster(def.monster, site.x, site.y, { titan: true });
      }
      if (!mon) { console.warn('titan restore: no free map tile', tid); return; }
      back.push(tid);
      Game.say('🗺️ Scouts pick up the trail again — ' + def.title + ' never left. It is at ' + titanSiteWords(mon.tx, mon.ty) + ', still waiting, and it still cannot be faced alone.');
      try { Game.tele('titan_restored', { titan: tid }); } catch (e) { console.warn('titan restore tele', e); }
    });
    return back;
  }

  // titanMend(): a wounded titan piece (lone titan, finale node, Network
  // piece) recovers _coalition.mendPerDay of its max HP each dawn
  // (endgame-reach 2026-11-14). Pieces keep their wounds between assaults
  // (game.js tbEnd); mending is what keeps that a siege rather than a slow
  // grind: an assault every few days loses ground. Never during a fight.
  function titanMend() {
    if (Game.tbfight && !Game.tbfight.over) return 0;
    var rate = 0.05;
    try { var c = (Game.data.titans || {})._coalition || {}; if (typeof c.mendPerDay === 'number') rate = c.mendPerDay; } catch (e) { console.warn('titan mend cfg', e); }
    var n = 0;
    Game.worldMonsters().forEach(function (m) {
      if (!(m.titan || m.networkNode) || !(m.maxHp > 0) || !(m.hp < m.maxHp)) return;
      m.hp = Math.min(m.maxHp, Math.round(m.hp + m.maxHp * rate));
      n++;
    });
    return n;
  }

  function titanPlace(titanId) {
    try {
      // FINALE CAMPAIGN (2026-10-12): the finale arrives as a three-node
      // march, not one lair. The campaign module places its own nodes.
      if (titanId === 'finale' && typeof Game.finaleCampaignPlace === 'function') {
        return Game.finaleCampaignPlace(titanId);
      }
      var def = titanDefs()[titanId];
      var site = titanPlacementTile(3);
      if (!site) { console.warn('titan placement: no free map tile', titanId); return null; }
      var tx = site.x, ty = site.y;
      var mon = Game.spawnWorldMonster(def.monster, tx, ty, { titan: true });
      Game.say('🗺️ Scouts found its lair — ' + titanSiteWords(tx, ty) + '. ' + def.title + ' — ' + (def.epithet || '') + '. It is WAITING. You cannot face it alone. Sound the call.');
      try { if (Game.recordMoment) Game.recordMoment(def.title + ' located. The coalition must answer.'); } catch (e) {}
      return mon;
    } catch (e) { return null; }
  }

  // Escalation: an unanswered titan feeds. Said aloud, real costs.
  function titanEscalate(titanId, day) {
    var st = titanState();
    var o = st.omens[titanId];
    if (!o || o.stage < 2 || st.slain[titanId]) return;
    if (o.resolved) return;
    if (!titanMonsterPresent(titanId)) return;
    // every 5 days unanswered, it strikes
    if ((day - o.day) % 5 !== 0) return;
    var def = titanDefs()[titanId];
    if (R() < 0.45) {
      // raids Haven's pantry
      var take = 2000 + Math.floor(R() * 2000);
      var got = 0;
      try { got = Game.playerPackSpend ? Game.playerPackSpend(take) : 0; } catch (e) {}
      Game.say('🌪️ ' + def.title + ' fed in the night — ' + got.toLocaleString() + ' kcal gone from your stores. It is eating the realm while you deliberate.');
    } else {
      // strikes an allied village: trust cost
      var links = titanAlliedLinks();
      if (!links.length) return;
      var link = links[Math.floor(R() * links.length)];
      var ov = null;
      try { ov = Game._otherVillage(Game._linkOther(link, 'haven')); } catch (e) {}
      var nm = (ov && ov.name) || 'an allied fire';
      link.trust = Math.max(0, (link.trust || 0) - 5);
      // journey-scale r36: book the move — the say line is heard in the
      // moment, but a player scrolling back could never find the −5.
      // Note only; the number above is unchanged.
      try { if (Game._linkNote) Game._linkNote(link, 'titan', def.title + ' struck ' + nm + ' in the night — trust −5; they notice who wasn\'t there.'); } catch (e) {}
      Game.say('🌪️ ' + def.title + ' struck ' + nm + ' in the night. They bled while the coalition talked. (trust −5 — they notice who wasn\'t there.)');
    }
    try { if (Game.recordMoment) Game.recordMoment(def.title + ' struck unanswered.'); } catch (e) {}
  }

  // ---------- allies ----------

  function titanAlliedLinks() {
    try {
      var links = Game.hierarchyState ? Game.hierarchyState() : [];
      return links.filter(function (l) { return l && l.status === 'active'; });
    } catch (e) { return []; }
  }

  // WHY A FIRE WILL NOT ANSWER (w8 2026-12-25, the lead): a debt between
  // Haven and an allied village keeps its people home, and the words say
  // which way it runs and how much, in food: they still owe, or we do.
  // Every reason that holds is named, not only the first.
  function titanRefuseWhy(trust, opinion, arrears, havenOwes) {
    var why = [];
    if (trust < 25) why.push('they do not trust this coalition with their people');
    if (opinion < -10) why.push('old blood between you');
    if ((arrears || 0) > 0) {
      var n = Math.round(arrears).toLocaleString();
      why.push(havenOwes ? 'Haven still owes them ' + n + ' kcal of tribute' : 'they still owe Haven ' + n + ' kcal of tribute');
    }
    return why.length > 1 ? why.slice(0, -1).join(', ') + ' and ' + why[why.length - 1] : (why[0] || 'debts unpaid between you');
  }

  function titanLinkOther(link) {
    try {
      if (Game._linkOther) return Game._linkOther(link, 'haven');
      return link.primary === 'haven' ? link.subordinate : link.primary;
    } catch (e) { return null; }
  }

  // One real person, one blade. Old saves can contain repeated calls' copies.
  function titanUniqueAllies(muster) {
    var seen = {};
    return ((muster && muster.allies) || []).filter(function (a) {
      if (!a || !a.vid) return false;
      var key = a.villageId + ':' + a.vid;
      if (seen[key]) return false;
      var ov = Game._otherVillage ? Game._otherVillage(a.villageId) : null;
      var person = ov && (ov.roster || []).find(function (r) { return r.id === a.vid; });
      if ((a.hp !== undefined && a.hp <= 0) || (person && (!person.alive || (person.health !== undefined && person.health <= 0)))) return false;
      seen[key] = true;
      return true;
    });
  }

  function titanNormalizeMuster(muster) {
    var unique = titanUniqueAllies(muster), byId = {};
    unique.forEach(function (a) { byId[a.villageId + ':' + a.vid] = a; });
    (muster.allies || []).forEach(function (a) {
      if (!a) return;
      var first = byId[a.villageId + ':' + a.vid];
      if (!first || first === a) return;
      // Real donations on old duplicate records still belong to this person.
      // Keep the actual item objects instead of deleting gifted equipment.
      first.outfitted = first.outfitted || [];
      (a.outfitted || []).forEach(function (g) { if (first.outfitted.indexOf(g) < 0) first.outfitted.push(g); });
      if (first.outfitted.length) {
        var wb = 0, ar = 0;
        first.outfitted.forEach(function (g) {
          var d = (Game.data.items || []).find(function (x) { return x.id === (g.itemId || g.id); });
          if (d && d.weapon) wb += d.weapon.bonus || 0;
          if (d && d.armor) ar += typeof d.armor === 'number' ? d.armor : 10;
        });
        first.wbonus = wb; first.varmor = Math.min(ar, 40);
        first.gearValue = first.outfitted.reduce(function (n, g) { return n + titanGearValue(g); }, 0);
      }
      first.hp = Math.min(first.hp == null ? 100 : first.hp, a.hp == null ? 100 : a.hp);
    });
    muster.allies = unique;
  }

  // Named faces from an allied roster: speaker first, then free living adults.
  // Missing age is retained for old saves; generated rosters carry real ages.
  // MUSTER-ROSTER (2026-11-01, build-muster-roster): the call is itself
  // the contact. A linked village never visited carries NO roster field
  // (rosters are only generated by catchUpSim on approach), so without
  // this the call reads an empty list and a trusted ally sends nobody.
  // The call is a heard signal the allies answer — generate their people
  // through the call, with the same generator approach uses, so the
  // responders are real named people. This is NOT a roster/list fed into
  // a decision: quota and refusal still come from trust/opinion only;
  // the roster only names who answers. Link creation rules are untouched,
  // and the village stays unvisited in every other sense (no generated
  // flag, no day advance — a later approach still catch-up-sims its days).
  function titanAlliedFaces(villageId, n, excluded) {
    var faces = [];
    try {
      var ov = Game._otherVillage(villageId);
      if (ov && (!ov.roster || !ov.roster.length) && Game.genVillageRoster) {
        try { Game.genVillageRoster(ov); } catch (e) {}
      }
      var roster = (ov && ov.roster) || [];
      var link = titanAlliedLinks().filter(function (l) { return titanLinkOther(l) === villageId; })[0];
      // Speaker backfill for a roster generated by the call, mirroring
      // _formLink/linkTick: the first living person speaks for the fire.
      if (link && !link.theirSpeaker && Game._designateSpeaker) {
        try { Game._designateSpeaker(link); } catch (e) {}
      }
      var speakerId = link && link.theirSpeaker ? link.theirSpeaker.id : null;
      var ordered = roster.filter(function (r) { return r && r.alive && (r.age == null || r.age >= 18) && (r.health === undefined || r.health > 0) && !(excluded && excluded[villageId + ':' + r.id]); });
      ordered.sort(function (a, b) { return (a.id === speakerId ? -1 : 0) - (b.id === speakerId ? -1 : 0); });
      for (var i = 0; i < Math.min(n, ordered.length); i++) {
        faces.push({ id: ordered[i].id, name: ordered[i].name || 'a fighter', villageId: villageId, hp: ordered[i].health === undefined ? 100 : ordered[i].health });
      }
    } catch (e) { console.warn('titan allied faces', villageId, e); }
    return faces;
  }

  // ---------- sum-readiness projection (2026-11-02, sim-sumdeploy-a) ----------

  // Game.titanCallReadiness(titanId): the faithful sum-readiness rule,
  // available at the decision point. Replicates soundTitanCall's
  // per-link math exactly — a refusing link (trust < 25, opinion <
  // -10, or arrears > 0) contributes 0; otherwise quota is 6 iff trust
  // >= trustedAt AND opinion >= trustedOpinion, else 2; contribution
  // is min(quota - already, freeAdults), where freeAdults counts the
  // link's roster AFTER the call's own roster generation — counted
  // through titanAlliedFaces itself, so the faces counted here are
  // the faces a sound would send. HavenProj = havenValid + min(3 -
  // havenValid, titanVolunteers().length). READY iff alliesProj +
  // havenProj >= def.minAllies. The naive sum (refusals ignored) is
  // returned as naiveTotal for evidence only, NEVER the verdict.
  // LAZY: this function is called ONLY on explicit demand — from
  // titanWarCouncil when the player sits the council, or directly by
  // a sim policy/test at its decision moment. It is never called
  // from dawn ticks, link ticks, upkeep, or self-bar rendering, so
  // no background path consumes RNG or mutates state through it.
  // At the explicit moment it DOES generate rosters for rosterless
  // fires (the call's own contact — a rosterless fire cannot be
  // counted without it); the roster persists, so an immediately
  // following sound reproduces the projection blade for blade.
  // MOMENTARY: nothing is cached; every call recomputes (Haven
  // availability moves within bursts). PURE CHECK: this function
  // creates no muster, moves no trust/opinion/arrears, touches no
  // omen, gate, stage, or ledger — the call's -8 refusal penalty
  // belongs to sounding, never to checking. It deliberately does
  // NOT duplicate the call's other gates (omen stage, monster
  // presence): those stay with the buttons and soundTitanCall, and
  // the council line only appears where the call is already a live
  // option. One function, one question: if the call were sounded
  // now, who would answer? Returns null for an unknown titan id.
  function titanCallReadiness(titanId) {
    var def = titanDefs()[titanId];
    if (!def) return null;
    var st = titanState();
    // Read, never create: a readiness check must not leave a muster
    // standing behind it.
    var muster = (st.musters || {})[titanId] || null;
    var committed = {};
    try {
      Object.keys(st.musters || {}).forEach(function (tid) {
        if (st.slain && st.slain[tid]) return;
        titanUniqueAllies(st.musters[tid]).forEach(function (a) { committed[a.villageId + ':' + a.vid] = true; });
      });
    } catch (e) {}
    var cfg = (Game.data.titans || {})._coalition || {};
    var trustedAt = cfg.trustedAt == null ? 70 : cfg.trustedAt;
    var trustedOpinion = cfg.trustedOpinion == null ? 10 : cfg.trustedOpinion;
    var trustedBlades = cfg.trustedBlades || 6;
    var baseBlades = cfg.baseBlades || 2;
    // A wounded titan needs fewer blades (roads.js titanNeed).
    var need = (typeof Game.titanNeed === 'function' ? Game.titanNeed(titanId) : null) || def.minAllies || 10;
    var out = { titanId: titanId, need: need, links: [], alliesProj: 0,
      havenProj: null, havenValid: 0, volunteers: 0, total: null,
      naiveTotal: 0, ready: false, generatedNow: [], errors: [] };
    titanAlliedLinks().forEach(function (link) {
      try {
        var vid = titanLinkOther(link);
        var ov = null;
        try { ov = Game._otherVillage(vid); } catch (e) {}
        var trust = link.trust || 0;
        var opinion = (ov && ov.opinion) || 0;
        var arrears = link.arrears || 0;
        // THE ROADS (roads.js): a yoked village sends its levy whatever it
        // thinks of Haven; a realm at national musters as a realm.
        var levy = typeof Game.titanLevyFor === 'function' ? Game.titanLevyFor(link) : 0;
        var wouldRefuse = levy ? false : (trust < 25 || opinion < -10 || arrears > 0);
        var quota = levy || ((trust >= trustedAt && opinion >= trustedOpinion ? trustedBlades : baseBlades) * (typeof Game.titanRealmQuotaMult === 'function' ? Game.titanRealmQuotaMult(link) : 1));
        var already = muster ? muster.allies.filter(function (a) { return a.villageId === vid; }).length : 0;
        // Pre-generation snapshot count (the undercounting number).
        var snapFree = 0;
        try {
          snapFree = ((ov && ov.roster) || []).filter(function (r) {
            return r && r.alive && (r.age == null || r.age >= 18) &&
              (r.health === undefined || r.health > 0) && !committed[vid + ':' + r.id];
          }).length;
        } catch (e) { snapFree = 0; }
        var rosterBefore = !!(ov && ov.roster && ov.roster.length);
        // The call's own face-picker: generates a rosterless fire's
        // roster (and designates its speaker, no RNG) and returns
        // exactly the faces a sound would send, capped at quota.
        // Called for refusing links too — the policy proof showed
        // generation happens at the projection regardless, and the
        // contribution is zeroed below, not the contact.
        var faces = [];
        try { faces = titanAlliedFaces(vid, Math.max(0, quota - already), committed); } catch (e) {
          out.errors.push('faces ' + vid + ': ' + String((e && e.message) || e).slice(0, 120));
        }
        var generatedHere = !rosterBefore && !!(ov && ov.roster && ov.roster.length);
        if (generatedHere) out.generatedNow.push({ villageId: vid, name: (ov && ov.name) || null, rosterLen: ov.roster.length });
        var freeAdults = 0;
        try {
          freeAdults = ((ov && ov.roster) || []).filter(function (r) {
            return r && r.alive && (r.age == null || r.age >= 18) &&
              (r.health === undefined || r.health > 0) && !committed[vid + ':' + r.id];
          }).length;
        } catch (e) { freeAdults = 0; }
        var contribution = wouldRefuse ? 0 : faces.length;
        out.links.push({ villageId: vid, name: (ov && ov.name) || null, trust: trust, opinion: opinion,
          arrears: arrears, havenOwes: link.subordinate === 'haven', quota: quota, already: already, snapFree: snapFree,
          generatedHere: generatedHere, freeAdults: freeAdults,
          wouldRefuse: wouldRefuse, contribution: contribution,
          naiveContribution: faces.length,
          faces: faces.map(function (f) { return f.name; }) });
        out.alliesProj += contribution;
        out.naiveTotal += faces.length;
      } catch (e) { out.errors.push('link: ' + String((e && e.message) || e).slice(0, 120)); }
    });
    // Haven projection: the two-tap commit pool, capped at 3.
    try {
      var havenValid = muster ? titanHavenBlades(muster).length : 0;
      var vols = (typeof Game.titanVolunteers === 'function') ? Game.titanVolunteers() : null;
      var volN = vols ? vols.length : 0;
      out.havenValid = havenValid;
      out.volunteers = volN;
      var hcap = typeof Game.titanHavenCap === 'function' ? Game.titanHavenCap() : 3;
      out.havenCap = hcap;
      out.havenProj = havenValid + Math.max(0, Math.min(hcap - havenValid, volN));
    } catch (e) {
      out.errors.push('volunteers: ' + String((e && e.message) || e).slice(0, 120));
      out.havenProj = null;
    }
    out.naiveTotal += (out.havenProj == null ? 0 : out.havenProj);
    out.total = (out.havenProj == null ? null : (out.alliesProj + out.havenProj));
    out.ready = (out.total != null && out.total >= need);
    return out;
  }

  // ---------- muster-growth projection (2026-11-17, journey-deepening r236) ----------

  // Game.titanMusterGrowth(titanId): the DAWN-SAFE answer to "would sounding
  // the call again bring more blades?" PURE READS ONLY — no roster
  // generation (unlike titanCallReadiness, which generates rosters for
  // rosterless fires and is therefore explicit-demand-only), no RNG, no
  // mutation. It replays the call's per-link math (refusal bars, trusted
  // quota 6 else 2, already committed, free adults from rosters AS THEY
  // STAND) + the Haven two-tap pool (cap 3, via titanVolunteers()). A link
  // whose roster was never generated counts 0 free adults — undercount,
  // never overclaim: the call itself generates the roster when sounded,
  // and a refused link that later recovers stays silent here by design
  // (its gain is unknowable without generation; the council still shows
  // the recovery live). Returns null for unknown titan / slain / no
  // muster. The dawn tick and the journey driver both read this one
  // function, so the game's word and the panel's instrument cannot
  // disagree about what a re-sounded call would bring.
  function titanMusterGrowth(titanId) {
    var def = titanDefs()[titanId];
    if (!def) return null;
    var st = titanState();
    if (st.slain[titanId]) return null;
    var muster = (st.musters || {})[titanId] || null;
    if (!muster) return null;
    var cfg = (Game.data.titans || {})._coalition || {};
    var trustedAt = cfg.trustedAt == null ? 70 : cfg.trustedAt;
    var trustedOpinion = cfg.trustedOpinion == null ? 10 : cfg.trustedOpinion;
    var trustedBlades = cfg.trustedBlades || 6;
    var baseBlades = cfg.baseBlades || 2;
    var need = def.minAllies || 10;
    // Committed faces across all live musters — a face marches once.
    var committed = {};
    try {
      Object.keys(st.musters || {}).forEach(function (tid) {
        if (st.slain && st.slain[tid]) return;
        titanUniqueAllies(st.musters[tid]).forEach(function (a) { committed[a.villageId + ':' + a.vid] = true; });
      });
    } catch (e) {}
    var out = { titanId: titanId, need: need, current: 0, harvestable: 0, total: 0,
      ready: false, wouldBeReady: false, links: [], havenGain: 0, havenValid: 0, volunteers: 0 };
    var currentAllies = 0;
    try { currentAllies = titanUniqueAllies(muster).length; } catch (e) {}
    var havenValid = 0;
    try { havenValid = titanHavenBlades(muster).length; } catch (e) {}
    out.current = currentAllies + havenValid;
    out.havenValid = havenValid;
    out.ready = out.current >= need;
    titanAlliedLinks().forEach(function (link) {
      try {
        var vid = titanLinkOther(link);
        var ov = null;
        try { ov = Game._otherVillage(vid); } catch (e) {}
        var trust = link.trust || 0;
        var opinion = (ov && ov.opinion) || 0;
        var arrears = link.arrears || 0;
        var wouldRefuse = trust < 25 || opinion < -10 || arrears > 0;
        var quota = trust >= trustedAt && opinion >= trustedOpinion ? trustedBlades : baseBlades;
        var already = muster ? muster.allies.filter(function (a) { return a.villageId === vid; }).length : 0;
        var freeAdults = 0;
        try {
          freeAdults = ((ov && ov.roster) || []).filter(function (r) {
            return r && r.alive && (r.age == null || r.age >= 18) &&
              (r.health === undefined || r.health > 0) && !committed[vid + ':' + r.id];
          }).length;
        } catch (e) { freeAdults = 0; }
        var gain = wouldRefuse ? 0 : Math.max(0, Math.min(quota - already, freeAdults));
        out.links.push({ villageId: vid, name: (ov && ov.name) || null, trust: trust, opinion: opinion,
          arrears: arrears, quota: quota, already: already, freeAdults: freeAdults,
          wouldRefuse: wouldRefuse, gain: gain });
        out.harvestable += gain;
      } catch (e) {}
    });
    try {
      var vols = (typeof Game.titanVolunteers === 'function') ? Game.titanVolunteers() : null;
      var volN = vols ? vols.length : 0;
      out.volunteers = volN;
      out.havenGain = Math.max(0, Math.min(3 - havenValid, volN));
    } catch (e) {}
    out.harvestable += out.havenGain;
    out.total = out.current + out.harvestable;
    out.wouldBeReady = out.total >= need;
    return out;
  }

  // ---------- war council ----------

  function titanWarCouncil(titanId) {
    var def = titanDefs()[titanId];
    if (!def) return null;
    var o = titanOmen(titanId);
    // All-Seeing ARMY (OVE-128): call allSeeingCouncilLeanFor through Game so
    // proofs can strip the helper — readiness honesty, scout-intel clarity,
    // and counter-hint reveal while the counter is still unknown.
    var lean = 0;
    try { lean = Game.allSeeingCouncilLeanFor ? Game.allSeeingCouncilLeanFor() : 0; } catch (e) { lean = 0; }
    if (!(lean > 0)) lean = 0;
    Game.say('⚔️ WAR COUNCIL — ' + def.title + '. The leaders sit as faces, not pieces.');
    // SUM-READINESS LINE (2026-11-02, sim-sumdeploy-a): the council
    // is the decision point — the one explicit moment the projection
    // is computed (lazy rule above). A failed projection says
    // nothing rather than breaking the council.
    var readiness = null;
    try {
      readiness = titanCallReadiness(titanId);
      if (titanId === 'the_network' && ((titanState().campaigns || {}).network || {}).started) {
        // No call can be sounded for a begun march: say who is on it instead.
        var onIt = Game.campaignSurvivors ? Game.campaignSurvivors(titanId) : 0;
        Game.say('\uD83D\uDCEF ' + onIt + (onIt === 1 ? ' person is' : ' people are') + ' on the march. Nobody new can join it while it marches; sent home, it can be called again.' + (Game.networkMarchThin ? Game.networkMarchThin() : ''));
      } else if (readiness && readiness.total != null) {
        var rLine = '📯 The call, sounded now, would bring ' + readiness.total + ' blades — ' +
          readiness.alliesProj + ' from allied fires and ' + readiness.havenProj +
          ' of Haven\u2019s own — against the ' + readiness.need + ' ' + def.title + ' demands.';
        if (readiness.ready) {
          rLine += ' The coalition is ready; the cost is named, not hidden.';
        } else {
          rLine += ' It is not enough yet.';
          var refusals = readiness.links.filter(function (l) { return l.wouldRefuse; });
          if (refusals.length) {
            rLine += ' ' + refusals.map(function (l) {
              var nm = l.name || 'them';
              var why = titanRefuseWhy(l.trust, l.opinion, l.arrears, l.havenOwes);
              return nm + ' cannot answer while ' + why + '.';
            }).join(' ');
          } else {
            rLine += ' Closer bonds would bring more volunteers.';
          }
        }
        Game.say(rLine);
        // Map lean: readiness numbers stay faithful; the map names the gap
        // between naive answers and true blades (refusal honesty).
        if (lean > 0) {
          var gap = Math.max(0, (readiness.naiveTotal || 0) - (readiness.alliesProj || 0));
          Game.say('🗺️ Your map names who answers and who will not — ' +
            readiness.alliesProj + ' blades true' +
            (gap > 0 ? ', ' + gap + ' lost to refusals on the plan' : ', every counted fire true') +
            ' (naive ' + readiness.naiveTotal + ').');
        }
      }
    } catch (e) {}
    var links = titanAlliedLinks();
    if (!links.length) {
      Game.say('No one sits with you. You have no coalition. The council is one chair.');
      return {
        allies: 0,
        lean: lean,
        counterKnown: false,
        counterRevealed: false,
        intelClarity: lean > 0,
        readinessGap: readiness ? Math.max(0, (readiness.naiveTotal || 0) - (readiness.alliesProj || 0)) : 0,
        readiness: readiness,
      };
    }
    links.forEach(function (link) {
      var vid = titanLinkOther(link);
      var ov = null;
      try { ov = Game._otherVillage(vid); } catch (e) {}
      var nm = (ov && ov.name) || 'them';
      var speaker = (link.theirSpeaker && link.theirSpeaker.name) || 'their speaker';
      var t = titanTemptation(vid);
      var loyalty = t.loyalty >= 70 ? 'steadfast' : t.loyalty >= 40 ? 'watchful' : 'hungry';
      var scoutLine = (t.intel || 'they will fight.');
      // Map lean: scout intel clarity — loyalty/temptation sit on the plan.
      if (lean > 0) {
        scoutLine = 'map loyalty ' + t.loyalty + ' / temptation ' + t.temptation + ' — ' + scoutLine;
      }
      Game.say('— ' + speaker + ' of ' + nm + ' (trust ' + (link.trust || 0) + ', ' + loyalty + '). Scouts: ' + scoutLine);
    });
    // scout intel: honest, knowledge-gated (counter hint only if known) —
    // All-Seeing map lean reveals the authored counter_hint even while unknown.
    var hint = '';
    var known = false;
    var counterRevealed = false;
    try {
      known = !!(Game.monsterCounterKnown && Game.monsterCounterKnown(def.monster));
      var reveal = known || lean > 0;
      if (reveal && def.counter_hint) {
        hint = known
          ? ' The scouts know its weakness: ' + def.counter_hint
          : ' Your map marks its weakness before the scouts learn it: ' + def.counter_hint;
        counterRevealed = true;
      } else {
        hint = ' Its weakness is unknown — the scouts came back pale.';
      }
    } catch (e) {}
    Game.say('Scouts report: ' + def.threat + hint);
    if (lean > 0 && counterRevealed && !known) {
      Game.say('🗺️ The coalition plans with your map — the weakness is on the table.');
    }
    // System ODDS: entertainment, not truth. Deliberately miscalibrated.
    var oddsN = 8 + Math.floor(R() * 20);
    Game.sysSay('"ODDS ARE UP! ' + def.title + ' vs the Haven coalition — ' + oddsN + ' to 1! The gamblers are THRILLED! (Our models have never seen a titan. Neither have you. This is fine.)"');
    try { if (Game.recordMoment) Game.recordMoment('War council sat for ' + def.title + '.'); } catch (e) {}
    return {
      allies: links.length,
      lean: lean,
      counterKnown: !!known,
      counterRevealed: !!counterRevealed,
      intelClarity: lean > 0,
      readinessGap: readiness ? Math.max(0, (readiness.naiveTotal || 0) - (readiness.alliesProj || 0)) : 0,
      readiness: readiness,
    };
  }

  // ---------- the call to arms ----------

  function soundTitanCall(titanId) {
    var def = titanDefs()[titanId];
    if (!def) return null;
    if (!titanMonsterPresent(titanId)) {
      Game.say('There is nothing located to march against — the sky is quiet. You commit no one into the dark.');
      return null;
    }
    var st = titanState();
    var muster = st.musters[titanId] = st.musters[titanId] || { allies: [], haven: [], day: (Game.state.scholar || {}).day || 0, outfitted: {} };
    titanNormalizeMuster(muster);
    var committed = {};
    Object.keys(st.musters).forEach(function (tid) {
      if (st.slain[tid]) return;
      titanUniqueAllies(st.musters[tid]).forEach(function (a) { committed[a.villageId + ':' + a.vid] = true; });
    });
    // GROWTH-LINE COOLED CALL (journey-deepening r245): the dawn line may
    // have promised allied blades the morning has since eaten (a contest
    // death after dawn, r244 105024 d86: the line promised 2, the call
    // brought 0). Recompute fresh BEFORE sounding: if a line promised
    // allied blades and none are free now, do NOT sound — say so honestly
    // instead. No empty ritual, no trust cost, no per-link refusal lines.
    // The Haven leg is separate: volunteers still free are named for the
    // commit, not the call. When no line promised allied growth, or the
    // fresh gain is still > 0, the call sounds exactly as before.
    try {
      var _fresh = titanMusterGrowth(titanId);
      if (_fresh && (muster._growthPromisedAllied || 0) > 0) {
        var _freshAllied = 0;
        (_fresh.links || []).forEach(function (l) { _freshAllied += (l.gain || 0); });
        if (_freshAllied <= 0) {
          var _cur = 0;
          try { _cur = titanMusterBladeCount(titanId); } catch (e2) {}
          var _cool = '📯 The fires have cooled since dawn — the growth the dawn promised is gone. No new blades answer.';
          _cool += (_cur >= def.minAllies)
            ? ' The muster already stands at ' + _cur + ' — enough.'
            : ' The muster stands at ' + _cur + ' of the ' + def.minAllies + ' ' + def.title + ' demands.';
          if ((_fresh.havenGain || 0) > 0) _cool += ' Haven still has ' + _fresh.havenGain + ' volunteer' + (_fresh.havenGain === 1 ? '' : 's') + ' free to march — the commit sends them.';
          Game.say(_cool);
          // Re-arm the dawn line on the fresh numbers, so it speaks again
          // only on fresh growth — a cooled promise must not repeat.
          try { muster._growthSaid = _fresh.harvestable; } catch (e3) {}
          muster._growthPromisedAllied = 0;
          return null;
        }
      }
    } catch (e) {}
    Game.say('📯 THE CALL GOES OUT — ' + def.title + ' must fall, and no one fire can do it.');
    var links = titanAlliedLinks();
    var answered = 0;
    links.forEach(function (link) {
      var vid = titanLinkOther(link);
      var ov = null;
      try { ov = Game._otherVillage(vid); } catch (e) {}
      var nm = (ov && ov.name) || 'them';
      var trust = link.trust || 0;
      var opinion = (ov && ov.opinion) || 0;
      var levy = typeof Game.titanLevyFor === 'function' ? Game.titanLevyFor(link) : 0;
      // refusal: fear, hatred, arrears, recent grief — said aloud with reasons.
      // A yoked village has no say (roads.js levy).
      if (!levy && (trust < 25 || opinion < -10 || (link.arrears || 0) > 0)) {
        var why = titanRefuseWhy(trust, opinion, link.arrears || 0, link.subordinate === 'haven');
        link.trust = Math.max(0, trust - 8);
        Game.say('— ' + nm + ' REFUSES. ' + why + '. (trust −8 — refusals are remembered.)');
        return;
      }
      var cfg = (Game.data.titans || {})._coalition || {};
      var quota = levy || ((trust >= (cfg.trustedAt || 70) && opinion >= (cfg.trustedOpinion == null ? 10 : cfg.trustedOpinion)
        ? (cfg.trustedBlades || 6) : (cfg.baseBlades || 2)) * (typeof Game.titanRealmQuotaMult === 'function' ? Game.titanRealmQuotaMult(link) : 1));
      var already = muster.allies.filter(function (a) { return a.villageId === vid; }).length;
      if (already >= quota) { Game.say('— ' + nm + '\u2019s volunteers already march. No new blades join.'); return; }
      var faces = titanAlliedFaces(vid, quota - already, committed);
      if (!faces.length) {
        Game.say('— ' + nm + ' has no free fighters to send. Their fire is thin.');
        return;
      }
      faces.forEach(function (f) {
        muster.allies.push({ villageId: vid, vid: f.id, name: f.name, hp: f.hp, outfitted: [], gearValue: 0, levy: !!levy });
        committed[vid + ':' + f.id] = true;
      });
      answered++;
      if (levy) {
        var LV = ((Game.data && Game.data.roads) || {}).levy || {};
        link.trust = Math.max(0, trust + (LV.trust | 0));
        try { if (Game._nudgeOpinion) Game._nudgeOpinion(vid, LV.opinion | 0, 'titan-levy'); } catch (e) { console.warn('titan levy opinion', e); }
        Game.say('— ' + nm + ' is under Haven’s yoke and sends its levy: ' + faces.map(function (f) { return f.name; }).join(' and ') + '. They march because they must. (trust ' + (LV.trust | 0) + ', opinion ' + (LV.opinion | 0) + ': a levied blade may turn.)');
        return;
      }
      Game.say('— ' + nm + ' answers! ' + faces.map(function (f) { return f.name; }).join(' and ') + ' will march. (trust holds — they are counting on you.)');
      if (quota === (cfg.baseBlades || 2)) Game.say('Closer bonds with ' + nm + ' could bring more volunteers. For now, these are the people they can spare.');
    });
    // HAVEN'S OWN (2026-10-13): the call no longer auto-commits anyone from
    // Haven. Committing your own people is the player's verb now —
    // titanCommitOwn, two taps, said aloud, costly. The muster tracks
    // muster.haven as [{vid}] (never bare ids).
    try { if (Game.recordMoment) Game.recordMoment('The call went out against ' + def.title + ': ' + answered + ' fires answered.'); } catch (e) {}
    // GROWTH-LINE RE-ARM (r236): the harvest just happened — store the
    // post-call harvestable (usually only uncommitted Haven volunteers
    // remain) so the dawn line stays silent on what was just harvested
    // and speaks again only on FRESH growth. R245: the call consumed
    // the line's allied promise — clear it with the re-arm.
    try { var _g = titanMusterGrowth(titanId); if (_g) muster._growthSaid = _g.harvestable; } catch (e) {}
    muster._growthPromisedAllied = 0;
    return muster;
  }

  // ---------- titanCommitOwn: Haven sends its own ----------

  // The commit pool: available Haven villagers, best standing first. Same
  // availability bar as _availableRepresentative (hierarchy.js): not away,
  // not traveling with the player, not engaged — and isEngaged covers
  // titanCommitted, so the already-marched can't volunteer twice.
  function titanVolunteers() {
    var out = [];
    try {
      var v = Game.state.village || {};
      var me = Game.villagerId;
      var withYou = {};
      try {
        var tw = Game.travelingWith ? Game.travelingWith() : [];
        for (var i = 0; i < tw.length; i++) withYou[tw[i]] = 1;
      } catch (e) {}
      var nodeAway = {};
      try { var va = v.away || {}; for (var k in va) nodeAway[k] = 1; } catch (e2) {}
      (v.roster || []).forEach(function (id) {
        if (!id || id === me) return;
        try { if (Game.isMember && !Game.isMember(id)) return; } catch (e) { return; }
        try { if (Game._isAwayVid && Game._isAwayVid(id)) return; } catch (e) {}
        if (nodeAway[id] || withYou[id]) return;
        try { if (Game.isEngaged && Game.isEngaged(id)) return; } catch (e) {}
        out.push(id);
      });
      out.sort(function (a, b) {
        var sa = 0, sb = 0;
        try { sa = Game.linkStanding ? Game.linkStanding(a) : 0; } catch (e) {}
        try { sb = Game.linkStanding ? Game.linkStanding(b) : 0; } catch (e) {}
        return sb - sa;
      });
    } catch (e) {}
    return out;
  }

  function titanBladeName(vid) {
    try {
      var n = Game.displayName ? Game.displayName(vid) : null;
      if (n) return String(n).split(' ')[0];
    } catch (e) {}
    return 'Someone';
  }

  function titanHavenBlades(muster) {
    var roster = ((Game.state || {}).village || {}).roster || [], seen = {};
    return ((muster && muster.haven) || []).map(function (h) { return typeof h === 'string' ? { vid: h } : h; }).filter(function (h) {
      if (!h || !h.vid || h.vid === Game.villagerId || seen[h.vid] || roster.indexOf(h.vid) < 0) return false;
      seen[h.vid] = true;
      return true;
    });
  }

  // You become that villager, not that villager plus their old NPC role.
  // Also reconciles old saves before a dawn upkeep/injection can count it.
  function titanReconcileBearer() {
    var state = Game.state || {}, st = state.titans, v = state.village || {};
    if (v.titanCommitted) delete v.titanCommitted[Game.villagerId];
    Object.keys((st && st.musters) || {}).forEach(function (tid) {
      var m = st.musters[tid];
      if (m) m.haven = titanHavenBlades(m);
    });
  }

  // titanCommitOwn(titanId): the player commits Haven itself to the titan.
  // Up to 3 named villagers march. Legible (two taps, names said aloud, cost
  // stated up front), costly (they leave the workforce, eat 1000 kcal/day
  // each from the muster upkeep, and can die — tbVillagerFalls removes them
  // from Haven's roster), consequential (they count toward the hard gate and
  // fight blow-by-blow via titanInjectAllies).
  function titanCommitOwn(titanId) {
    var def = titanDefs()[titanId];
    if (!def) return null;
    var st = titanState();
    if (st.slain[titanId]) { Game.say('It is already dead. The committed have nothing left to march against.'); return null; }
    if (titanId === 'the_network' && st.campaigns && st.campaigns.network && st.campaigns.network.started) {
      if (st.pendingCommit && st.pendingCommit.indexOf(titanId + ':') === 0) st.pendingCommit = null;
      Game.say('📯 No new blades join the Network march — not even Haven\u2019s. The coalition is the one you started with.');
      return null;
    }
    var o = titanOmen(titanId);
    if (!o || o.stage < 2 || !titanMonsterPresent(titanId)) {
      if (st.pendingCommit && st.pendingCommit.indexOf(titanId + ':') === 0) st.pendingCommit = null;
      Game.say('There is nothing located to march against — the sky is quiet. You commit no one into the dark.');
      return null;
    }
    var muster = st.musters[titanId] = st.musters[titanId] || { allies: [], haven: [], day: (Game.state.scholar || {}).day || 0, outfitted: {} };
    var blades = titanHavenBlades(muster);
    // hygiene: the dead don't march (roster already dropped them)
    var v = Game.state.village || {};
    var roster = v.roster || [];
    muster.haven = blades = blades.filter(function (h) { return h && roster.indexOf(h.vid) >= 0; });
    var hcap = typeof Game.titanHavenCap === 'function' ? Game.titanHavenCap() : 3;
    if (blades.length >= hcap) {
      Game.say('Haven\u2019s blades already march — ' + blades.map(function (h) { return titanBladeName(h.vid); }).join(', ') + '. Haven cannot empty itself; the coalition is the many, our part is the few.');
      return muster;
    }
    var have = {};
    blades.forEach(function (h) { have[h.vid] = 1; });
    var cands = titanVolunteers().filter(function (id) { return !have[id]; }).slice(0, hcap - blades.length);
    if (!cands.length) {
      Game.say('No one is free to march — every able body is away, engaged, or already committed. ' + def.title + ' waits. The coalition will have to be enough.');
      return null;
    }
    var names = cands.map(titanBladeName).join(', ');
    // TWO TAPS (the attackConfirm idiom): the first tap names the volunteers
    // and states the cost honestly. The second tap sends them.
    var pendKey = titanId + ':' + cands.join(',');
    if (st.pendingCommit !== pendKey) {
      st.pendingCommit = pendKey;
      Game.say('\uD83D\uDEE1\uFE0F ' + names + (cands.length === 1 ? ' steps' : ' step') + ' forward. ' +
        (cands.length === 1 ? 'They will' : 'They will') + ' march with the muster, eat from your stores (1000 kcal/day each), and stand in front of ' + def.title + '. ' +
        'They can die — Haven does not get them back, and the fire will be quieter. Tap again \u2014 Haven sends its own.');
      return 'confirm';
    }
    st.pendingCommit = null;
    cands.forEach(function (id) { muster.haven.push({ vid: id }); });
    v.titanCommitted = v.titanCommitted || {};
    cands.forEach(function (id) { v.titanCommitted[id] = titanId; });
    Game.say('\uD83D\uDEE1\uFE0F Haven commits its own: ' + names + ' march' + (cands.length === 1 ? 'es' : '') + ' with the muster. Not loaned. Not asked-for. Ours. The coalition counts ' + (muster.allies.length + muster.haven.length) + ' blades against ' + def.title + ' — it needs ' + ((typeof Game.titanNeed === 'function' ? Game.titanNeed(titanId) : null) || def.minAllies) + '.');
    try { if (Game.recordMoment) Game.recordMoment('Haven committed its own blades against ' + def.title + ': ' + names + '.'); } catch (e) {}
    try { if (Game.ledgerAdd) Game.ledgerAdd('titan', 'commit-own:' + titanId + ':' + cands.length); } catch (e) {}
    try { if (Game.save) Game.save(); } catch (e) {}
    // GROWTH-LINE RE-ARM (r236): same rule as the call — store the
    // post-commit harvestable so the dawn line stays silent on what was
    // just sent and speaks again only on fresh growth.
    try { var _g2 = titanMusterGrowth(titanId); if (_g2) muster._growthSaid = _g2.harvestable; } catch (e) {}
    return muster;
  }

  // The player-facing surface (app.js self bar, phoenixLinkActions pattern):
  // war council, the call, and the commit — camp verbs, never combat verbs.
  function titanSelfActions() {
    var acts = [];
    try {
      if (Game.tbfight) return acts;
      titanRepairPlacements();
      var st = titanState();
      var defs = titanDefs();
      Object.keys(defs).forEach(function (tid) {
        if (st.slain[tid]) return;
        var o = st.omens[tid];
        if (!o || o.stage < 2) return;
        // A lost march on the Network leaves nothing to sit a council over.
        if (tid === 'the_network' && ((st.campaigns || {}).network || {}).lost) return;
        var def = defs[tid];
        acts.push({
          id: 'titan:council:' + tid,
          label: '\u2694\uFE0F War council \u2014 ' + def.title,
          hint: 'Sit the council. Faces, scout intel, the System\u2019s odds (entertainment, not truth).'
        });
        var muster = st.musters[tid];
        var march = st.campaigns || {};
        var networkStarted = tid === 'the_network' && march.network && march.network.started;
        var havenN = muster ? titanHavenBlades(muster).length : 0;
        var alliedN = muster ? (muster.allies || []).length : 0;
        var hcapS = typeof Game.titanHavenCap === 'function' ? Game.titanHavenCap() : 3;
        if (havenN < hcapS && !networkStarted) {
          var pend = st.pendingCommit && st.pendingCommit.indexOf(tid + ':') === 0;
          acts.push(pend ? {
            id: 'titan:commit:' + tid,
            label: '\uD83D\uDEE1\uFE0F Send them \u2014 tap again',
            hint: 'Confirm: Haven\u2019s volunteers march. They eat, they bleed, they can die.'
          } : {
            id: 'titan:commit:' + tid,
            label: '\uD83D\uDEE1\uFE0F Commit Haven\u2019s blades',
            hint: 'Up to ' + hcapS + ' of ours march with the muster (' + alliedN + ' allied + ' + havenN + ' ours so far). They eat, they bleed, they can die.'
          });
        }
        // ARM THE ALLIES (2026-11-18): titanOutfit was built (real gear,
        // real effectiveness, the turn's temptation) and no button reached
        // it. Spare weapons and armour in the pack go to the fire sending
        // the most blades.
        var spare = titanSpareGear();
        if (muster && alliedN && spare.length) {
          acts.push({
            id: 'titan:outfit:' + tid,
            label: '\uD83C\uDF92 Arm the allies (' + spare.length + ' spare piece' + (spare.length === 1 ? '' : 's') + ')',
            hint: 'Your spare weapons and armour go to the fire sending the most blades \u2014 for good. Heavier blades; and armed allies are tempted allies.'
          });
        }
        // THE CHAOS ROAD (roads.js baitTitan): lead it through a rival's
        // land. The rival bleeds; the wounded titan needs fewer blades.
        try {
          if (typeof Game.baitTargets === 'function' && titanMonsterPresent(tid) && !networkStarted) {
            Game.baitTargets(tid).slice(0, 3).forEach(function (vid) {
              var ovb = Game._otherVillage ? Game._otherVillage(vid) : null;
              acts.push({
                id: 'titan:bait:' + tid + ':' + vid,
                label: '🌋 Lead it through ' + ((ovb && ovb.name) || 'them'),
                hint: 'Someone from Haven runs ahead of ' + def.title + ' and leads it through their land. They bleed for it; the titan comes out wounded and needs fewer blades. The runner may die. They will never forgive it.'
              });
            });
          }
        } catch (e) { console.warn('[titans] bait actions', e && e.message); }
        // THE CAMP (Steve 2026-11-20): the bearer can carry food out to it.
        if (muster && (alliedN + havenN) > 0 && (Game.playerPackKcal ? Game.playerPackKcal() : 0) > 0) {
          var lc = muster.lastCamp;
          acts.push({
            id: 'titan:supply:' + tid,
            label: '🎒 Carry food to the camp',
            hint: 'The camp feeds itself by foraging and from its own fires' + (lc ? ' (yesterday: ' + Math.round(lc.share * 100) + '% fed, ' + (alliedN + havenN) + ' people)' : '') + '. Hungry people walk home. Carry up to ' + ((campCfg().supplyKcal || 4000)).toLocaleString() + ' kcal out from your pack.'
          });
        }
        // A begun Network march takes no second call, so sending it home ends
        // it for the run: said on the button, and asked twice.
        if (muster && networkStarted) {
          var sure = st.pendingStand === tid;
          acts.push({
            id: 'titan:standdown:' + tid,
            label: sure ? '\uD83D\uDD4A\uFE0F Send the march home \u2014 tap again' : '\uD83D\uDD4A\uFE0F Send the march home',
            hint: (sure ? 'Confirm: this' : 'This') + ' sends the march on the Network home: what is down stays down, and the call can be sounded again. ' + (alliedN + havenN) + (alliedN + havenN === 1 ? ' person goes' : ' people go') + ' home; the fires that answered lose 5 trust.'
          });
        } else if (muster) {
          acts.push({
            id: 'titan:standdown:' + tid,
            label: '\uD83D\uDD4A\uFE0F Stand the muster down',
            hint: 'Break the muster (' + (alliedN + havenN) + ' blades). Haven\u2019s committed come home, the camp breaks up, answering fires lose 5 trust. The titan stays unanswered.'
          });
        }
        var finaleStarted = tid === 'finale' && march.finale && march.finale.started;
        if (!networkStarted && (!alliedN || !titanMusterReady(tid))) {
          acts.push({
            id: finaleStarted ? 'titan:reinforce:finale' : 'titan:call:' + tid,
            label: finaleStarted ? '\uD83D\uDCEF Call for reinforcements' : '\uD83D\uDCEF Sound the call',
            hint: finaleStarted ? 'New people can answer at a cost of 3 trust per answering fire. The dead stay dead.' : 'The call to arms \u2014 allied fires answer aloud, or refuse aloud. Refusals are remembered.'
          });
        }
      });
    } catch (e) { console.warn('[titans] self actions', e && e.message); }
    return acts;
  }

  // titanSpareGear(): pack indexes of weapons and armour not worn (worn gear
  // lives in the equipped slots), never a bonded or keepsake piece.
  function titanSpareGear() {
    var out = [];
    try {
      var inv = Game.state.scholar.inventory || [];
      for (var i = 0; i < inv.length; i++) {
        var it = inv[i];
        if (!it || it.bonded || it.keepsake) continue;
        var def = (Game.data.items || []).find(function (x) { return x.id === (it.itemId || it.id); });
        if (def && (def.weapon || def.armor)) out.push(i);
      }
    } catch (e) { console.warn('[titans] spare gear', e && e.message); }
    return out;
  }

  function titanSelfDo(id) {
    var bm = /^titan:bait:([^:]+):(.+)$/.exec(id || '');
    if (bm) return typeof Game.baitTitan === 'function' ? Game.baitTitan(bm[1], bm[2]) : null;
    var m = /^titan:(council|call|commit|reinforce|standdown|outfit|supply):(.+)$/.exec(id || '');
    if (!m) return null;
    if (m[1] !== 'standdown') delete titanState().pendingStand;
    if (m[1] === 'outfit') {
      var mu = titanState().musters[m[2]];
      if (!mu || !(mu.allies || []).length) return null;
      var by = {};
      mu.allies.forEach(function (a) { by[a.villageId] = (by[a.villageId] || 0) + 1; });
      var best = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0];
      return titanOutfit(m[2], best, titanSpareGear());
    }
    if (m[1] === 'council') return Game.titanWarCouncil(m[2]);
    if (m[1] === 'call') return Game.soundTitanCall(m[2]);
    if (m[1] === 'commit') return titanCommitOwn(m[2]);
    if (m[1] === 'reinforce' && m[2] === 'finale' && Game.finaleReinforce) return Game.finaleReinforce();
    if (m[1] === 'standdown') return titanStandDown(m[2]);
    if (m[1] === 'supply') return titanSupplyCamp(m[2]);
    return null;
  }

  // release the committed: victory, defeat, or the muster breaking. The
  // survivors come home; the flag clears so the workforce returns.
  function titanReleaseCommitted(titanId) {
    try {
      var v = Game.state.village || {};
      if (!v.titanCommitted) return;
      Object.keys(v.titanCommitted).forEach(function (vid) {
        if (v.titanCommitted[vid] === titanId) delete v.titanCommitted[vid];
      });
    } catch (e) {}
  }

  function titanStandDown(titanId) {
    if (Game.tbfight && !Game.tbfight.over) {
      Game.say('Finish or leave the fight before standing the muster down.');
      return null;
    }
    var def = titanDefs()[titanId];
    if (!def) return null;
    var st = titanState();
    var muster = st.musters[titanId];
    if (!muster) {
      Game.say('No muster stands against ' + def.title + '. There is nothing to stand down.');
      return null;
    }
    titanNormalizeMuster(muster);
    var o = st.omens[titanId];
    if (!o || st.slain[titanId]) return null;
    var marching = titanId === 'the_network' && ((st.campaigns || {}).network || {}).started;
    if (marching && st.pendingStand !== titanId) {
      st.pendingStand = titanId;
      Game.say('\uD83D\uDD4A\uFE0F Send them home, and the march on the Network stops where it stands: the pieces already down stay down, and the call can be sounded again once people have mended. Tap again to do it.');
      return 'confirm';
    }
    delete st.pendingStand;
    var havenN = titanHavenBlades(muster).length;
    var byVillage = {};
    (muster.allies || []).forEach(function (a) {
      if (a.villageId === 'haven') return;
      (byVillage[a.villageId] = byVillage[a.villageId] || []).push(a.name || 'a blade');
    });
    titanReleaseCommitted(titanId);
    st.musters[titanId] = null;
    if (st.pendingCommit && st.pendingCommit.indexOf(titanId + ':') === 0) st.pendingCommit = null;
    Object.keys(byVillage).forEach(function (vid) {
      var link = titanAlliedLinks().filter(function (l) { return titanLinkOther(l) === vid; })[0];
      if (link) link.trust = Math.max(0, (link.trust || 0) - 5);
    });
    var answered = Object.keys(byVillage).length;
    var line = marching ? '\uD83D\uDD4A\uFE0F THE MARCH TURNS FOR HOME \u2014 ' + def.title + ' still stands, and the blades go home to mend.' : '\uD83D\uDD4A\uFE0F THE MUSTER BREAKS \u2014 ' + def.title + ' still stands, unanswered, but the blades go home.';
    if (havenN) line += ' ' + havenN + ' of Haven\u2019s own come' + (havenN === 1 ? 's' : '') + ' home.';
    if (answered) {
      line += ' ' + answered + ' allied fire' + (answered === 1 ? '' : 's') +
        ' walk' + (answered === 1 ? 's' : '') + ' home thinner (trust \u22125' + (marching ? ').' : ' \u2014 they bled for a fight that never came).');
    } else {
      line += ' No one answered the call, so no one carries the cost \u2014 except the realm the titan still feeds on.';
    }
    if (!marching) line += ' The lair waits. Sound the call again when the coalition is real.';
    Game.say(line);
    if (marching) Game.networkMarchLost('home', havenN + (muster.allies || []).filter(function (a) { return a.villageId !== 'haven'; }).length);
    else try { if (Game.recordMoment) Game.recordMoment('The muster against ' + def.title + ' stood down \u2014 the blades went home.'); } catch (e) { console.warn('[titan] stand down', e); }
    try { if (Game.ledgerAdd) Game.ledgerAdd('titan', 'standdown:' + titanId); } catch (e) { console.warn('[titan] stand down', e); }
    titanRecordOutcome(titanId, 'stood-down', { haven: havenN, allied: answered });
    try { if (Game.save) Game.save(); } catch (e) { console.warn('[titan] stand down', e); }
    return true;
  }

  // ---------- outfitting: real gear, real costs, real effectiveness ----------

  function titanGearValue(item) {
    var v = 0;
    try {
      var def = null;
      if (Game.data && Game.data.items) def = Game.data.items.find(function (x) { return x.id === (item.itemId || item.id); });
      if (def) {
        if (def.weapon && def.weapon.bonus) v += def.weapon.bonus * 10;
        if (def.armor) v += (typeof def.armor === 'number' ? def.armor : 20) * 8;
        v += (def.lootTier || 0) * 150;
      }
      v += (item.kcalEach || 0) * (item.units || 0) * 0.5;
    } catch (e) {}
    return Math.round(v);
  }

  // titanOutfit(villageId, itemIndexes[]): transfer REAL items from the player's
  // inventory to an allied force. Items leave. Effectiveness is real.
  // Market ARMY (OVE-120): call marketOutfitLeanFor through Game so proofs can
  // strip the helper — same pieces, higher force wbonus/varmor/gearValue.
  function titanOutfit(titanId, villageId, itemIndexes) {
    var st = titanState();
    var muster = st.musters[titanId];
    if (!muster) { Game.say('No muster stands. Sound the call first.'); return null; }
    var inv = [];
    try { inv = Game.state.scholar.inventory || []; } catch (e) {}
    var force = muster.allies.filter(function (a) { return a.villageId === villageId; });
    if (!force.length) { Game.say('They march with no one. There is no force to outfit.'); return null; }
    var given = [];
    var idxs = (itemIndexes || []).slice().sort(function (a, b) { return b - a; });
    idxs.forEach(function (ix) {
      var it = inv[ix];
      if (!it || it.bonded) return;
      // split: whole stack or single unit? Whole non-food stacks; food by units stays pack logic. Keep simple: whole item.
      inv.splice(ix, 1);
      given.push(it);
    });
    if (!given.length) { Game.say('Nothing to give — or nothing you can part with.'); return null; }
    var leanPct = 0;
    try { leanPct = Game.marketOutfitLeanFor ? Game.marketOutfitLeanFor() : 0; } catch (e) { leanPct = 0; }
    if (!(leanPct > 0)) leanPct = 0;
    function leanScale(n) {
      if (!leanPct) return n;
      return Math.round(n * (100 + leanPct) / 100);
    }
    // distribute across the force's fighters; compute effectiveness
    var givenCount = given.length;
    var per = Math.floor(given.length / force.length), rem = given.length % force.length;
    force.forEach(function (f, i) {
      var n = per + (i < rem ? 1 : 0);
      for (var k = 0; k < n; k++) {
        var g = given.pop();
        if (!g) break;
        f.outfitted.push(g);
      }
      // effectiveness: recompute from all outfitted gear, then Market lean
      var wb = 0, ar = 0, gv = 0;
      f.outfitted.forEach(function (g) {
        var def = null;
        try { def = Game.data.items.find(function (x) { return x.id === (g.itemId || g.id); }); } catch (e) {}
        if (def && def.weapon && def.weapon.bonus) wb += def.weapon.bonus;
        if (def && def.armor) ar += (typeof def.armor === 'number' ? def.armor : 10);
        gv += titanGearValue(g);
      });
      f.wbonus = leanScale(wb);
      f.varmor = Math.min(leanScale(ar), 40);
      f.gearValue = leanScale(gv);
    });
    var totalV = force.reduce(function (s, f) { return s + f.gearValue; }, 0);
    var ov = null;
    try { ov = Game._otherVillage(villageId); } catch (e) {}
    var line = '🎒 Outfitted ' + ((ov && ov.name) || 'them') + ': ' + givenCount + ' piece' + (givenCount === 1 ? '' : 's') + ' left your pack — for good. Their blades are heavier now (+' + force.reduce(function (s, f) { return s + (f.wbonus || 0); }, 0) + ' strike, +' + force.reduce(function (s, f) { return s + (f.varmor || 0); }, 0) + ' guard across the force). What you gave is gone. What it bought is real.';
    if (leanPct > 0) {
      line += ' The Market quarters them — same gear, heavier blades (quartermaster lean +' + leanPct + '%).';
    }
    Game.say(line);
    try { if (Game.recordMoment) Game.recordMoment('Outfitted the ' + ((ov && ov.name) || 'allied') + ' force (' + totalV + ' value).'); } catch (e) {}
    // telegraph: arming someone is SEEN. Gossip notices.
    titanTelegraphArming(titanId, villageId);
    return { given: givenCount, value: totalV, lean: leanPct };
  }

  function titanTelegraphArming(titanId, villageId) {
    try {
      var ov = Game._otherVillage(villageId);
      var nm = (ov && ov.name) || 'them';
      var t = titanTemptation(villageId);
      if (t.verdict === 'watch') {
        Game.say('👀 Gossip at the fire: "' + nm + ' has been looking at your armory the way you look at a full pantry." Someone saw the giving and did the math.');
        var o = titanOmen(titanId);
        o.warned[villageId] = (o.warned[villageId] || 0) + 1;
      }
    } catch (e) {}
  }

  // ---------- temptation vs loyalty: the turn's math, visible at council ----------

  function titanTemptation(villageId) {
    var st = titanState();
    var loyalty = 50, temptation = 0, intel = '';
    try {
      var link = titanAlliedLinks().filter(function (l) { return titanLinkOther(l) === villageId; })[0];
      var ov = Game._otherVillage(villageId);
      var trust = link ? (link.trust || 0) : 0;
      var opinion = (ov && ov.opinion) || 0;
      loyalty = Math.max(0, Math.min(100, trust + opinion / 2 + 25));
      // temptation: gear value given + visible resources
      var gearV = 0;
      Object.keys(st.musters).forEach(function (tid) {
        var m = st.musters[tid];
        (m.allies || []).forEach(function (a) {
          if (a.villageId === villageId) gearV += (a.gearValue || 0);
        });
      });
      var packK = 0;
      try { packK = Game.playerPackKcal ? Game.playerPackKcal() : 0; } catch (e) {}
      // scaling (Steve 2026-10-11): temptation is real but slow. ~4000 value
      // of gear (a well-outfitted force) = 50 temptation; 15000 kcal visible
      // pack = 10. It only beats loyalty when trust has cratered.
      temptation = Math.max(0, Math.min(100, gearV / 80 + packK / 1500));
      intel = loyalty >= 70 ? 'they would die for this coalition' :
        loyalty >= 40 ? 'they weigh it daily' : 'their eyes keep drifting to your stores';
    } catch (e) {}
    var verdict = temptation > loyalty + 15 ? 'turn' : temptation > loyalty - 5 ? 'watch' : 'steadfast';
    return { loyalty: Math.round(loyalty), temptation: Math.round(temptation), verdict: verdict, intel: intel };
  }

  // The turn tick: never random. Driven by the real numbers, telegraphed first.
  function titanTurnTick(day) {
    var st = titanState();
    Object.keys(st.musters).forEach(function (titanId) {
      var muster = st.musters[titanId];
      if (!muster || st.slain[titanId]) return;
      var byVillage = {};
      (muster.allies || []).forEach(function (a) {
        (byVillage[a.villageId] = byVillage[a.villageId] || []).push(a);
      });
      Object.keys(byVillage).forEach(function (vid) {
        var t = titanTemptation(vid);
        var o = titanOmen(titanId);
        if (t.verdict === 'turn' && (o.warned[vid] || 0) >= 1 && !muster.turned) {
          titanTurn(titanId, vid);
        }
      });
    });
  }

  function titanTurn(titanId, villageId) {
    var st = titanState();
    var muster = st.musters[titanId];
    var def = titanDefs()[titanId];
    var ov = null;
    try { ov = Game._otherVillage(villageId); } catch (e) {}
    var nm = (ov && ov.name) || 'them';
    // remove their fighters from the muster — the gear goes WITH them. Loot law: lost.
    var seized = [];
    muster.allies = (muster.allies || []).filter(function (a) {
      if (a.villageId === villageId) {
        seized.push(a);
        return false;
      }
      return true;
    });
    var gearN = seized.reduce(function (s, a) { return s + (a.outfitted || []).length; }, 0);
    muster.turned = muster.turned || {};
    muster.turned[villageId] = true;
    // trust craters; the alliance remembers
    var link = titanAlliedLinks().filter(function (l) { return titanLinkOther(l) === villageId; })[0];
    if (link) {
      link.trust = 0;
      try { if (Game._linkNote) Game._linkNote(link, 'betrayal', 'Turned on the coalition muster — seized outfitted gear.'); } catch (e) {}
    }
    Game.say('🔪 THE TURN — ' + nm + ' takes the gear and walks. ' + seized.map(function (a) { return a.name; }).join(' and ') + ' were faces at your fire. Now they are gone, and ' + gearN + ' pieces of your gear with them. No refunds. No take-backs except by force. The gossip warned you. The council showed you. You read it — or you didn\'t.');
    try { if (Game.recordMoment) Game.recordMoment(nm + ' turned on the coalition — seized the outfitting.'); } catch (e) {}
    try { if (Game.ledgerAdd) Game.ledgerAdd('titan', 'turned:' + villageId); } catch (e) {}
  }

  // ---------- muster: food is the player's contribution ----------

  // ---------- the camp (Steve 2026-11-20) ----------
  // "Armies need to supply themselves. ... the army is made of the complex
  // villagers that live in this world. This game doesn't turn into risk all
  // of a sudden." / "They must have the intelligence like when exploring or
  // anything else to stock up on food and supplies."
  // A muster is a camp of people. Each one gets ready the way a villager
  // gets ready for an expedition (gear up, see to wounds, pocket ammo) and
  // packs food from their own home, as much as they think the trip needs
  // and their home can spare. In camp they share what the camp forages and
  // eat from their own packs; when a pack runs dry they go home to restock
  // and come back. Only when home has nothing to spare do they go hungry,
  // weaken, and in time walk home for good. No flat charge on anyone's
  // stores. Numbers in titans.json _camp.
  function campCfg() { return ((Game.data.titans || {})._camp) || {}; }

  // titanCampPerson(blade): who this blade is: { temper, skills, home }.
  function titanCampPerson(b) {
    var out = { temper: null, skills: 0, home: b.villageId || 'haven' };
    try {
      if (out.home === 'haven') {
        var p = Game.getPerson ? Game.getPerson(b.vid) : null;
        out.temper = p && p.personality ? p.personality.temperament : null;
        var known = (campCfg().foodSkills || []).filter(function (id) { return Game.npcHasAbility && Game.npcHasAbility(b.vid, id); });
        out.skills = known.length;
      } else {
        var ov = Game._otherVillage ? Game._otherVillage(out.home) : null;
        var r = ov && (ov.roster || []).find(function (x) { return x && x.id === b.vid; });
        out.temper = r ? (r.temperament || (r.personality && r.personality.temperament)) : null;
      }
    } catch (e) { console.warn('[titans] camp person', e && e.message); }
    return out;
  }

  // titanCampBlades(muster): every person in the camp, allies and Haven's.
  function titanCampBlades(muster) {
    var out = (muster.allies || []).filter(function (a) { return a && a.villageId !== 'haven'; }).map(function (a) { return { kind: 'ally', villageId: a.villageId, vid: a.vid, rec: a, name: a.name }; });
    titanHavenBlades(muster).forEach(function (h) {
      // Haven's entries may be bare ids in old saves: give them a record so
      // a pack and a hungry count can live on it.
      var rec = h;
      try {
        var idx = (muster.haven || []).findIndex(function (x) { return (typeof x === 'string' ? x : x && x.vid) === h.vid; });
        if (idx >= 0 && typeof muster.haven[idx] === 'string') { muster.haven[idx] = { vid: h.vid }; }
        if (idx >= 0) rec = muster.haven[idx];
      } catch (e) { console.warn('[titans] camp haven record', e && e.message); }
      out.push({ kind: 'haven', villageId: 'haven', vid: h.vid, rec: rec, name: Game.displayName ? Game.displayName(h.vid) : 'one of ours' });
    });
    return out;
  }

  // titanHomeSpare(b): what this person's home can spare without going
  // hungry itself: its stores less reserveDays of food for everyone there.
  function titanHomeSpare(b) {
    var C = campCfg(), need = C.needKcal || 2000, days = C.reserveDays == null ? 3 : C.reserveDays;
    try {
      if (b.kind === 'haven') {
        var v = Game.state.village || {};
        var stock = Game.pantryKcal ? Game.pantryKcal() : 0;
        return Math.max(0, stock - ((v.roster || []).length * need * days));
      }
      var ov = Game._otherVillage ? Game._otherVillage(b.villageId) : null;
      if (!ov || ov.extinct) return 0;
      return Math.max(0, (ov.pantryKcal || 0) - ((ov.population | 0) * need * days));
    } catch (e) { console.warn('[titans] home spare', e && e.message); return 0; }
  }

  // titanTakeFromHome(b, kcal): actually take food from this person's home.
  function titanTakeFromHome(b, kcal) {
    if (!(kcal > 0)) return 0;
    try {
      if (b.kind === 'haven') {
        var r = Game.pantryDraw ? Game.pantryDraw(Game.state.village, kcal) : null;
        return Math.round((r && r.taken) || 0);
      }
      var ov = Game._otherVillage ? Game._otherVillage(b.villageId) : null;
      if (!ov) return 0;
      var got = Math.min(Math.max(0, ov.pantryKcal || 0), kcal);
      ov.pantryKcal = (ov.pantryKcal || 0) - got;
      return Math.round(got);
    } catch (e) { console.warn('[titans] take from home', e && e.message); return 0; }
  }

  // titanCampPack(b): pack for the trip. How many days of food a person
  // packs is their own judgement (their temperament: the cautious pack
  // more), never more than one person can carry, never more than home can
  // spare.
  function titanCampPack(b) {
    var C = campCfg(), need = C.needKcal || 2000;
    var days = ((C.packDays || {})[b.who.temper]);
    if (days == null) days = C.packDaysDefault || 3;
    var want = Math.max(0, Math.min(C.carryKcal || 8000, days * need) - (b.rec.packKcal || 0));
    var got = titanTakeFromHome(b, Math.min(want, titanHomeSpare(b)));
    b.rec.packKcal = (b.rec.packKcal || 0) + got;
    return got;
  }

  // titanCampReady(b): the first camp day is the departure: they get ready
  // the way a villager gets ready for an expedition, then pack.
  function titanCampReady(b) {
    if (b.rec.provisioned) return 0;
    b.rec.provisioned = true;
    if (b.kind === 'haven') {
      try { if (Game.villagerGearUp) Game.villagerGearUp(b.vid, true); } catch (e) { console.warn('[titans] camp gear up', e && e.message); }
      try { if (Game.villagerPocketAmmo) Game.villagerPocketAmmo(b.vid); } catch (e) { console.warn('[titans] camp ammo', e && e.message); }
    }
    return titanCampPack(b);
  }

  // titanSupplyCamp(titanId): the bearer carries food from the pack out to
  // the camp. A choice, never automatic.
  function titanSupplyCamp(titanId) {
    var C = campCfg(), st = titanState(), muster = st.musters[titanId];
    if (!muster) return null;
    var want = C.supplyKcal || 4000;
    var got = 0;
    try { got = Game.playerPackSpend ? Game.playerPackSpend(want) : 0; } catch (e) { console.warn('[titans] supply camp', e && e.message); }
    if (!(got > 0)) { Game.say('You have nothing in your pack to carry out to the camp.'); return null; }
    muster.campStores = (muster.campStores || 0) + got;
    Game.say('🎒 You carry ' + got.toLocaleString() + ' kcal out to the camp. It goes into the common pot.');
    return { ok: true, kcal: got, stores: muster.campStores };
  }

  function titanMusterUpkeep(day) {
    var st = titanState(), C = campCfg();
    Object.keys(st.musters).forEach(function (titanId) {
      var muster = st.musters[titanId];
      if (!muster || st.slain[titanId]) return;
      titanNormalizeMuster(muster);
      var blades = titanCampBlades(muster);
      if (!blades.length) return;
      if (muster.lastUpkeep === day) return;
      muster.lastUpkeep = day;
      muster.campDays = (muster.campDays || 0) + 1;
      var need = C.needKcal || 2000;
      var title = (titanDefs()[titanId] || {}).title || 'the titan';
      // Who they are, and the newly arrived get ready and pack.
      var packed = 0;
      blades.forEach(function (b) { b.who = titanCampPerson(b); packed += titanCampReady(b); });
      // The land around a standing camp is picked over day by day.
      var land = Math.max(C.landFloor == null ? 0.3 : C.landFloor, 1 - (C.landDecay || 0) * (muster.campDays - 1));
      var foraged = 0;
      blades.forEach(function (b) {
        foraged += Math.round(((C.forageKcal || 0) + Math.min(C.skillCap || 3, b.who.skills) * (C.skillKcal || 0)) * land);
      });
      // The Living Garden god can feed the multitude on a harvest day.
      var garden = 0;
      try { garden = Game.gardenMusterFeedFor ? Math.max(0, Game.gardenMusterFeedFor(blades.length * need) || 0) : 0; } catch (e) { console.warn('[titans] camp garden', e && e.message); }
      // The common pot (what was foraged, what the Garden gave, what the
      // bearer carried out) is shared first; each then eats from their pack.
      var pot = (muster.campStores || 0) + foraged + garden;
      var potEach = pot / blades.length;
      var v = Game.state.village || {};
      var restocked = [], hungry = 0, fedAll = 0, leave = [], mended = 0;
      blades.forEach(function (b) {
        var ate = Math.min(need, potEach);
        pot -= ate;
        var fromPack = Math.min(need - ate, Math.max(0, b.rec.packKcal || 0));
        b.rec.packKcal = Math.max(0, (b.rec.packKcal || 0) - fromPack);
        ate += fromPack;
        // A pack running dry: go home and restock while home can spare it.
        // They eat at home that day and come back with a fresh pack.
        if ((b.rec.packKcal || 0) < need && titanHomeSpare(b) > 0) {
          var home = titanTakeFromHome(b, Math.max(0, need - ate));
          ate += home;
          if (titanCampPack(b) > 0 || home > 0) restocked.push(String(b.name || 'someone').split(' ')[0]);
        }
        fedAll += ate;
        if (b.kind === 'haven') { try { var n = Game.npcNeeds ? Game.npcNeeds(b.vid) : null; if (n) n.hunger = ate >= need ? Math.max(0, (n.hunger || 0) - 25) : Math.min(100, (n.hunger || 0) + Math.round(25 * (1 - ate / need))); } catch (e) { console.warn('[titans] camp needs', e && e.message); } }
        if (ate >= need * (C.fedShare || 0.8)) {
          b.rec.campHungry = 0;
          // A fed night in camp mends an allied blade as it mends anyone at
          // Haven (game.js: +3 a day when nobody starves). Haven's own already
          // mended; an ally's wounds were for life, so waiting between two
          // fights of a march only cost food (w14 2026-12-23).
          if (b.kind === 'ally' && (b.rec.hp == null ? 100 : b.rec.hp) < 100) {
            b.rec.hp = Math.min(100, b.rec.hp + (C.restHp || 0));
            var theirs = Game._otherVillage ? Game._otherVillage(b.villageId) : null;
            ((theirs && theirs.roster) || []).forEach(function (r) { if (r && r.id === b.vid) r.health = b.rec.hp; });
            mended++;
          }
          return;
        }
        hungry++;
        b.rec.campHungry = (b.rec.campHungry || 0) + 1;
        var hurt = Math.round((C.hungerHp || 0) * (1 - ate / need));
        if (b.kind === 'ally') b.rec.hp = Math.max(1, (b.rec.hp == null ? 100 : b.rec.hp) - hurt);
        else if (v.health && v.health[b.vid] != null) v.health[b.vid] = Math.max(1, v.health[b.vid] - hurt);
        var patience = ((C.patience || {})[b.who.temper]);
        if (patience == null) patience = C.patienceDefault || 4;
        if (b.rec.campHungry >= patience) leave.push(b);
      });
      muster.campStores = Math.max(0, Math.round(pot));
      var packs = blades.reduce(function (t, b) { return t + (b.rec.packKcal || 0); }, 0);
      muster.lastCamp = { day: day, blades: blades.length, foraged: foraged, garden: garden, packed: packed, packs: Math.round(packs), restocked: restocked.length, hungry: hungry, share: Math.round(fedAll / (blades.length * need) * 100) / 100, land: Math.round(land * 100) / 100 };
      if (packed > 0) Game.say('🎒 The camp against ' + title + ' fills: they come geared up, with ' + packed.toLocaleString() + ' kcal packed from home.');
      if (garden > 0) Game.say('🌿 The Living Garden feeds the camp — ' + garden.toLocaleString() + ' kcal from the harvest. The coalition marches because you feed it.');
      if (mended) Game.say('🩹 The camp against ' + title + ' eats and sleeps. ' + mended + (mended === 1 ? ' wounded blade mends' : ' wounded blades mend') + ' a little.');
      if (restocked.length) Game.say('🏠 ' + restocked.join(', ') + (restocked.length === 1 ? ' went' : ' went') + ' home to restock and came back with a full pack.');
      if (leave.length) titanCampDesert(titanId, muster, leave, day);
      else if (hungry) Game.say('🍲 The camp against ' + title + ' ate short today: ' + hungry + ' of ' + blades.length + ' went hungry, with nothing left at home to spare. The land nearby is ' + (land < 0.6 ? 'picked over' : 'thinning') + '.');
    });
  }

  // titanCampDesert: hungry people walk home. An ally's fire remembers the
  // hunger (link trust, once per person); Haven's own come back to work.
  function titanCampDesert(titanId, muster, leave, day) {
    var C = campCfg(), v = Game.state.village || {};
    var names = [];
    leave.forEach(function (b) {
      names.push(String(b.name || 'someone').split(' ')[0]);
      if (b.kind === 'ally') {
        muster.allies = (muster.allies || []).filter(function (a) { return !(a.villageId === b.villageId && a.vid === b.vid); });
        var link = titanAlliedLinks().filter(function (l) { return titanLinkOther(l) === b.villageId; })[0];
        if (link) {
          link.trust = Math.max(0, (link.trust || 0) - (C.desertTrust || 2));
          try { link.history = link.history || []; link.history.push({ day: day, kind: 'camp-hunger', amount: -(C.desertTrust || 2), note: (b.name || 'One of theirs') + ' walked home hungry from the camp.' }); if (link.history.length > 40) link.history.shift(); } catch (e) { console.warn('[titans] desert history', e && e.message); }
        }
      } else {
        muster.haven = (muster.haven || []).filter(function (h) { return (typeof h === 'string' ? h : h && h.vid) !== b.vid; });
        if (v.titanCommitted) delete v.titanCommitted[b.vid];
      }
    });
    Game.say('🚶 Hungry, ' + names.join(', ') + (names.length === 1 ? ' walks' : ' walk') + ' home from the camp against ' + ((titanDefs()[titanId] || {}).title || 'the titan') + '. ' + titanCampBlades(muster).length + ' remain.');
  }

  // GROWTH LINE (2026-11-17, journey-deepening r236): a short muster is a
  // silent stall — r235's 103601 sat at 9 blades for 27 days while its
  // links' trust kept moving, and nothing said the call would now bring
  // more. Once per growth (never daily): when a re-sounded call would
  // bring more blades than the muster holds, say so aloud, naming the
  // fire that warmed most and the Haven volunteers if any. The dedupe
  // lives on the muster (muster._growthSaid = last announced harvestable
  // count); sounding the call or committing Haven's own re-arms it (both
  // verbs recompute and store the post-act harvestable), so fresh growth
  // after a harvest speaks again while harvested growth never repeats.
  // Ready, slain, titan-absent, and empty musters stay silent — the march,
  // not the line, owns a ready muster, and the line never urges a call
  // into the dark (titanMonsterPresent is the call's own gate).
  function titanMusterGrowthLine(day) {
    var st = titanState();
    Object.keys(st.musters || {}).forEach(function (titanId) {
      try {
        var muster = st.musters[titanId];
        if (!muster || st.slain[titanId]) return;
        if (titanMusterReady(titanId)) return;
        if (!titanMonsterPresent(titanId)) return;
        var g = titanMusterGrowth(titanId);
        if (!g || !(g.harvestable > 0)) return;
        if ((muster._growthSaid || 0) >= g.harvestable) return;
        muster._growthSaid = g.harvestable;
        // R245 (journey-deepening r245): remember what this line promised
        // on the ALLIED leg — the call brings allies only, and the morning
        // can eat the growth after dawn (a contest death, r244 105024
        // d86). soundTitanCall re-validates against this promise: if the
        // promised blades are gone, the call says so instead of sounding
        // an empty ritual. The promise is consumed by the call (or voided
        // by a cooled call); the commit does not clear it — Haven's leg
        // is a separate verb and the allied promise survives it.
        var _promisedAllied = 0;
        (g.links || []).forEach(function (l) { _promisedAllied += (l.gain || 0); });
        muster._growthPromisedAllied = _promisedAllied;
        var top = null;
        g.links.forEach(function (l) { if (l.gain > 0 && (!top || l.gain > top.gain)) top = l; });
        var def = titanDefs()[titanId];
        // R245: the line reports DAWN state ("at dawn, … would send …")
        // and qualifies the imperative ("enough, if the morning holds") —
        // the numbers are the dawn's, and the morning can move them. The
        // exact prefix and the parsed number phrases are unchanged (the
        // journey driver matches the prefix; the analyzer reads the
        // projection, not the prose).
        var line = '📯 The fires have warmed since the call — at dawn, ';
        var parts = [];
        if (top) parts.push((top.name || 'an allied fire') + ' would send ' + top.gain + ' more blade' + (top.gain === 1 ? '' : 's') + ' if the call were sounded again');
        // r236 pilot-2: the Haven clause used to carry no verb — a player
        // who heard "Haven has 2 volunteers free to march" sounded the
        // call and got 0 Haven blades, because the call only brings
        // ALLIED blades; Haven marches on the commit. Name the commit.
        if (g.havenGain > 0) parts.push('Haven has ' + g.havenGain + ' volunteer' + (g.havenGain === 1 ? '' : 's') + ' free to march — the commit sends them');
        line += parts.join(', and ') + '. The muster would stand at ' + g.total + ' of the ' + g.need + ' ' + (def ? def.title : 'titan') + ' demands';
        // R245: "enough, if the morning holds" — the dawn's arithmetic is
        // a promise the morning can break; the call re-validates before
        // sounding (see soundTitanCall). The "still short" branch is
        // unchanged.
        if (g.wouldBeReady) line += ' — enough, if the morning holds. Sound the call' + (g.havenGain > 0 ? ', and send Haven\u2019s own.' : '.');
        else line += '. Still short — but the gap is closing.';
        Game.say(line);
      } catch (e) {}
    });
  }

  // F2 (journey-deepening r243): the spoken refusal count and the hard
  // gate must agree — both read the same blade count (unique living
  // allies + committed Haven blades). The wrapper used to say
  // muster.allies.length (raw allies only: duplicates and the dead
  // counted, Haven excluded), so a village standing at 9 heard
  // "you have 6". One helper, read by both, so they cannot drift again.
  function titanMusterBladeCount(titanId) {
    var muster = (titanState().musters || {})[titanId] || null;
    var allies = 0, haven = 0;
    try { allies = titanUniqueAllies(muster).length; } catch (e) {}
    try { haven = new Set(titanHavenBlades(muster).map(function (h) { return h.vid; })).size; } catch (e) {}
    return allies + haven;
  }

  function titanMusterReady(titanId) {
    var st = titanState();
    var muster = st.musters[titanId];
    var def = titanDefs()[titanId];
    // ALONE IS ALLOWED (Steve 2026-12-16): when no neighbour has an adult
    // left to send (roads.js titanAlone), there is no coalition to wait for;
    // Haven may go with whoever it has, the bearer alone if need be. The
    // titan is the same titan.
    if (def && typeof Game.titanAlone === 'function' && Game.titanAlone()) return true;
    if (!muster || !def) return false;
    var turned = muster.turned ? Object.keys(muster.turned).length : 0;
    // HAVEN COUNTS (2026-10-13): committed Haven blades are allied blades —
    // the player's own commitment moves the hard gate. The coalition is
    // still mostly the many (cap 3 ours), never a solo with extra steps.
    return titanMusterBladeCount(titanId) >= ((typeof Game.titanNeed === 'function' ? Game.titanNeed(titanId) : null) || def.minAllies);

  }

  // ---------- combat integration ----------

  // The finale march's own gate, when it answers (finale-campaign.js).
  function titanGateAnswer(titanId) {
    try { return (typeof Game.titanEntryGate === 'function') ? Game.titanEntryGate(titanId) : null; }
    catch (e) { console.warn('[titans] entry gate', e && e.message); return null; }
  }
  // titanFightRefusal(mid): would startCombat refuse this titan now? Null
  // when the fight can start; else {gate:'campaign'|'muster', why, gateAns}.
  // No side effects: the place scene reads it before anything is pressed,
  // and the startCombat wrap below decides by it.
  function titanFightRefusal(mid) {
    if (!mid || !titanDefs()[mid]) return null;
    var gateAns = titanGateAnswer(mid);
    if (gateAns && !gateAns.ok) return { gate: 'campaign', why: gateAns.reason, gateAns: gateAns };
    if (!gateAns && !titanMusterReady(mid)) {
      var def = titanDefs()[mid];
      var need = (typeof Game.titanNeed === 'function' ? Game.titanNeed(mid) : null) || def.minAllies;
      var have = 0;
      try { have = titanMusterBladeCount(mid); } catch (e) { console.warn('[titans] blade count', e && e.message); }
      return { gate: 'muster', why: 'Not alone: sound the call and muster ' + need + ' blades (you have ' + have + ')', need: need, have: have, gateAns: gateAns };
    }
    return null;
  }

  function titanWrapCombat() {
    if (!Game.startCombat || Game.startCombat.__titanWrapped) return;
    var orig = Game.startCombat;
    var wrapped = function (mid) {
      // TABLE-TRIAL BYPASS (2026-10-12): when the galactic table summons the
      // champion (table-feared's trial-by-combat), the open-world finale
      // campaign gates — three-node march order, muster of 20 allied blades
      // — do NOT apply. The table issues the challenge; the System brings the
      // champion to the ring directly, as a single blow-by-blow fight. The
      // flag is consumed here (never leaks into open-world combat): the
      // campaign march, muster marking, and ally injection are all skipped.
      if (mid === 'finale' && (Game._tableTrialDirect || (arguments[1] && arguments[1].tableTrial))) {
        Game._tableTrialDirect = false;
        return orig.call(this, mid, Object.assign({}, arguments[1], { tableTrial: true }));
      }
      var mdef = null;
      try { mdef = (Game.data.monsters || []).find(function (m) { return m.id === mid; }); } catch (e) {}
      var titanId = mid && titanDefs()[mid] ? mid : null;
      if (titanId) {
        // ENTRY GATE OVERRIDE (finale-campaign 2026-10-12): the finale's
        // three-node march has its own gate (campaign progression + surviving
        // muster). When the override answers, it replaces the flat minAllies
        // gate below — never both.
        // One read decides it (titanFightRefusal), the same read the place
        // scene shows before you press anything (standoff.js).
        var refusal = titanFightRefusal(titanId);
        var gateAns = refusal ? refusal.gateAns : titanGateAnswer(titanId);
        if (refusal && refusal.gate === 'campaign') {
          Game.say(gateAns.reason);
          titanRecordOutcome(titanId, 'refused', { gate: 'campaign', reason: gateAns.reason });
          return null;
        }
        // HARD GATE: no solo titans. Not a likely death — a refusal.
        if (refusal && refusal.gate === 'muster') {
          var def = titanDefs()[titanId];
          // F2 (journey-deepening r243): the spoken count is the GATE
          // count — unique living allies + committed Haven blades. The
          // old read (raw muster.allies.length) understated the muster
          // whenever Haven stood with it (9 blades heard as 6).
          var have = 0;
          var needNow = (typeof Game.titanNeed === 'function' ? Game.titanNeed(titanId) : null) || def.minAllies;
          try { have = titanMusterBladeCount(titanId); } catch (e) {}
          var needNow = (typeof Game.titanNeed === 'function' ? Game.titanNeed(titanId) : null) || def.minAllies;
          // REFUSAL SPAM (journey-scale r233, r232-owed): the line is said
          // ONCE per titan per day — a scholar camped at a lair was
          // refused 10x in one day (103402) and heard the same line every
          // time. The outcome is still recorded on EVERY refusal (the log
          // stays honest for the census); only the spoken line is deduped.
          // The per-day record lives in titan state (saved with the run);
          // a missing field on old saves reads as never-said.
          var _st = titanState();
          _st.refusalSaidDay = _st.refusalSaidDay || {};
          if (_st.refusalSaidDay[titanId] !== titanOutcomeDay()) {
            Game.say('⛔ ' + def.title + ' does not notice you the way prey notices a hunter. It notices you the way weather notices a field. You cannot face this alone — sound the call, muster ' + needNow + ' allied blades (you have ' + have + '). This is not courage. This is arithmetic.');
            _st.refusalSaidDay[titanId] = titanOutcomeDay();
          }
          titanRecordOutcome(titanId, 'refused', { gate: 'muster', have: have, need: needNow });

          return null;
        }
        // ALONE (roads.js titanAlone): said once a titan a day, when the gate
        // opened only because nobody is left to send.
        try {
          if (!gateAns && typeof Game.titanAlone === 'function' && Game.titanAlone()) {
            var _sa = titanState();
            _sa.aloneSaidDay = _sa.aloneSaidDay || {};
            if (_sa.aloneSaidDay[titanId] !== titanOutcomeDay()) {
              var _da = titanDefs()[titanId];
              Game.say('🕯️ No fire in the region has anyone left to send. Nobody is coming. You walk out to ' + ((_da && _da.title) || 'it') + ' with what Haven has, and that is all there is.');
              _sa.aloneSaidDay[titanId] = titanOutcomeDay();
            }
          }
        } catch (e) { console.warn('[titans] alone line', e && e.message); }
        // mark the fight so tbEnd can resolve it
        try { Game.state.titans._fight = { titan: titanId, day: (Game.state.scholar || {}).day || 0 }; } catch (e) {}
      }
      // A muster's blades join right after the fight is built: the opening
      // line must not say you are on your own first (titanInjectAllies says
      // who joins).
      var _joining = 0;
      if (titanId) {
        try { var _ms = titanState().musters[titanId] || { allies: [] }; _joining = titanUniqueAllies(_ms).length + titanHavenBlades(_ms).length; } catch (e) { console.warn('[titans] joining', e); }
      }
      Game._titanJoining = _joining;
      var r;
      try { r = orig.apply(this, arguments); } finally { Game._titanJoining = 0; }
      // inject allied fighters after the fight is built
      if (titanId && r !== null) {
        // A broken injection is reported (the fight would go on with the
        // muster missing and nothing said why).
        try { titanInjectAllies(titanId); } catch (e) { console.warn('[titans] allies', e && e.message); }
        // the engagement began: one 'fought' record per fight, resolved in
        // place to 'slain'/'fled' at tbEnd (titanResolveFight)
        var blades = 0;
        try { blades = titanUniqueAllies(titanState().musters[titanId] || { allies: [] }).length; } catch (e) {}
        titanRecordOutcome(titanId, 'fought', { blades: blades });
      }
      return r;
    };
    wrapped.__titanWrapped = true;
    Game.startCombat = wrapped;

    // monsterWavePool: titans never wander. They arrive by omen only.
    if (Game.monsterWavePool && !Game.monsterWavePool.__titanWrapped) {
      var origPool = Game.monsterWavePool;
      var poolWrapped = function () {
        var pool = origPool.apply(this, arguments);
        var defs = titanDefs();
        return pool.filter(function (m) { return !defs[m.id]; });
      };
      poolWrapped.__titanWrapped = true;
      Game.monsterWavePool = poolWrapped;
    }

    // tbEnd: resolve titan victory/defeat + allied deaths
    if (Game.tbEnd && !Game.tbEnd.__titanWrapped) {
      var origEnd = Game.tbEnd;
      var endWrapped = function (result) {
        var snap = null;
        try {
          var tf = (Game.state.titans || {})._fight; // no titan state yet: an ordinary fight
          if (tf && this.tbfight && this.tbfight.fighters && !(this.tableTrialFight && this.tableTrialFight())) {
            snap = {
              titan: tf.titan,
              result: result,
              allies: this.tbfight.fighters.filter(function (f) { return f.kind === 'ally'; })
                // injected ally fighters carry their id as villagerId (titanInjectAllies), not vid
                .map(function (f) { return { key: f.key, name: f.name, villageId: f.villageId, vid: f.vid || f.villagerId, alive: !!f.alive }; })
            };
            var tdef = titanDefs()[tf.titan];
            if (tdef) Game.titanFellNote(result, this.tbfight, [tdef.monster], snap);
          }
        } catch (e) { console.warn('[titans] fight snapshot', e); }
        var r = origEnd.apply(this, arguments);
        try {
          if (snap) {
            Game.state.titans._fight = null;
            titanResolveFight(snap);
          }
        } catch (e) { console.warn('[titans] fight resolve', e); }
        return r;
      };
      endWrapped.__titanWrapped = true;
      Game.tbEnd = endWrapped;
    }
  }

  function titanPrepareArena(muster) {
    var f = Game.tbfight;
    if (!f || (Game.tableTrialFight && Game.tableTrialFight())) return;
    if (f.coalitionArena) { f.gridSize = f.coalitionArena.gridSize; return; }
    if (muster.allies.length + titanHavenBlades(muster).length < 10) return;
    var cfg = (Game.data.titans || {})._coalition || {};
    var grid = cfg.arenaGrid || 24, size = cfg.titanFootprint || 10;
    var s = Game.state.scholar;
    f.gridSize = grid;
    f.coalitionArena = {gridSize:grid,origin:{mx:s.mx,my:s.my,bearer:Game.villagerId,tx:Game.map.px,ty:Game.map.py},corpseIds:(Game.state.corpses || []).map(function(c){return c.id;})};
    var lead = f.fighters.find(function(m){return m.kind === 'monster';});
    f.fighters.forEach(function(m){
      // Campaign venues and Network nodes are also the army's main opponent;
      // their ordinary escorts keep their own smaller bodies.
      if (m.kind !== 'monster') return;
      if (m === lead || Game.isTitan(m.monsterId || (m.mdef && m.mdef.id))) m.battleSize = size;
      var max = grid - Game.fighterSize(m), x = Math.min(max,m.mx), y = Math.min(max,m.my), spot = null;
      for (var r = 0; !spot && r < grid; r++) for (var dy = -r; dy <= r && !spot; dy++) for (var dx = -r; dx <= r; dx++) {
        var nx=x+dx,ny=y+dy;
        if(nx>=0&&ny>=0&&nx<=max&&ny<=max&&Game.tbCanOccupy(m,nx,ny)){spot={x:nx,y:ny};break;}
      }
      if(!spot){delete m.battleSize;console.warn('No legal titan footprint in coalition arena');return;}
      m.mx=spot.x;m.my=spot.y;
    });
  }

  function titanLeaveArena() {
    var f=Game.tbfight,a=f&&f.coalitionArena;
    if(!a||a.returned)return;
    var o=a.origin;
    var detail=Game.genDetail(o.tx,o.ty);
    function worldPoint(x,y){
      var cx=Math.max(0,Math.min(8,Math.round(x*8/(a.gridSize-1)))),cy=Math.max(0,Math.min(8,Math.round(y*8/(a.gridSize-1))));
      for(var r=0;r<9;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){
        var nx=cx+dx,ny=cy+dy;
        if(nx>=0&&ny>=0&&nx<=8&&ny<=8&&detail[ny][nx]!=='door'&&!Game.cellProps(detail[ny][nx]).blocks)return{mx:nx,my:ny};
      }
      return{mx:o.mx,my:o.my};
    }
    f.fighters.forEach(function(p){var q=worldPoint(p.mx,p.my);p.mx=q.mx;p.my=q.my;});
    (Game.state.corpses||[]).forEach(function(c){
      if(a.corpseIds.indexOf(c.id)>=0||!c.node||c.node.x!==o.tx||c.node.y!==o.ty)return;
      var q=worldPoint(c.mx,c.my);c.mx=q.mx;c.my=q.my;
    });
    if(Game.villagerId===o.bearer&&Game.map.px===o.tx&&Game.map.py===o.ty){Game.state.scholar.mx=o.mx;Game.state.scholar.my=o.my;}
    a.returned=true;
  }

  function titanInjectAllies(titanId) {
    var st = titanState();
    var muster = st.musters[titanId];
    if (!muster || !Game.tbfight || !Game.tbfight.fighters) return;
    titanNormalizeMuster(muster);
    titanPrepareArena(muster);
    var fighters = Game.tbfight.fighters;
    // The shared placement validates terrain, doors and full enemy bodies.
    var p = null;
    try { p = Game.tbFighter('p'); } catch (e) {}
    var px = p ? p.mx : 4, py = p ? p.my : 4;
    // GRID SIZE (Steve 2026-10-11): titan fights use 12x12 — spread allies across the full grid.
    var _gmax = (Game.tbGridMax ? Game.tbGridMax() : 8);
    var spot = 0;
    function placeBlade(o) {
      if (!o || !(o.hp > 0)) return;
      // A Haven member can already be present as a nearby villager or party
      // member. They are one person, never an additional coalition body.
      // Either way they came by muster, and walk in on what they mustered against (combat.js villagerDecide).
      var here = fighters.find(function (f) { return f.villagerId === o.villagerId && (f.villageId || 'haven') === (o.villageId || 'haven'); });
      if (here) { here.mustered = true; return; }
      o.mustered = true;
      o.mx = Math.max(0, Math.min(_gmax, Game.tbfight.coalitionArena ? px - 4 + (spot % 6) * 2 : px - 3 + (spot % 4)));
      o.my = Math.max(0, Math.min(_gmax, Game.tbfight.coalitionArena ? py + 2 + Math.floor(spot / 6) * 2 : py + 1 + Math.floor(spot / 4)));
      fighters.push(o);
      Game.tbPlaceHumans(fighters, _gmax);
      if (fighters.indexOf(o) < 0) return;
      if (Array.isArray(Game.tbfight.order) && Game.tbfight.order.indexOf(o.key) < 0) {
        Game.tbfight.order.push(o.key); Game.tbfight.orderDirty = true;
      }
      spot++;
    }
    muster.allies.forEach(function (a) {
      placeBlade({
        key: 'a_' + a.vid, kind: 'ally', villagerId: a.vid, villageId: a.villageId,
        name: a.name, emoji: '🛡️',
        hp: a.hp === undefined ? 100 : a.hp, maxHp: Math.max(100, a.hp || 0), speed: (Game.villagerSpeed ? Game.villagerSpeed(a.vid) : 3), mx: 4, my: 4,
        alive: true, fled: false, ai: 'brave',
        wbonus: a.wbonus || 0, varmor: a.varmor || 0,
      });
    });
    // HAVEN'S OWN (2026-10-13): committed blades fight too — this was the
    // vestige (muster.haven tracked, never injected). Villagers, not heroes:
    // brave AI, modest swing. Their deaths go through tbVillagerFalls.
    titanHavenBlades(muster).forEach(function (h) {
      placeBlade(Game.tbHumanFighter(h.vid, 'ally', {mx:4,my:4}, {
        key: 'a_h_' + h.vid, villageId: 'haven', emoji: '🛡️', ai: 'brave',
      }));
    });
    var count = fighters.filter(function (f) { return f.kind === 'ally' && f.alive && !f.fled; }).length;
    Game.say('🛡️ ' + count + ' allies join you on the field.');
  }

  function titanSyncAllyHealth(f) {
    if (!f || f.kind !== 'ally' || !f.villageId || f.villageId === 'haven' || !Number.isFinite(f.hp)) return;
    var hp = Math.max(0, f.hp), st = titanState();
    Object.keys(st.musters || {}).forEach(function (tid) {
      var m = st.musters[tid];
      for (var a of (m && m.allies) || []) if (a.vid === f.villagerId && a.villageId === f.villageId) a.hp = hp;
    });
    var home = Game._otherVillage(f.villageId);
    for (var person of (home && home.roster) || []) if (person.id === f.villagerId) person.health = hp;
  }

  // titanTargetFell(f, ids): is what this fight was for really dead? Every
  // fighter that is the target (ids; none given: every monster on the field)
  // is at 0 health and did not run, and no more of them are on the way. The
  // one place the coalition's resolvers ask it (here, finale-campaign.js,
  // network-campaign.js). Helpers do not count for it, nor against it.
  function titanTargetFell(f, ids) {
    if (!f || !f.fighters) return false;
    if (Game._pendingPack && Game._pendingPack.count > 0) return false;
    var t = f.fighters.filter(function (x) {
      return x.kind === 'monster' && (!ids || ids.indexOf((x.mdef || {}).id || x.monsterId) >= 0);
    });
    return t.length > 0 && t.every(function (x) { return !x.fled && !((x.hp || 0) > 0); });
  }
  // titanFellNote(result, f, ids, snap): the fight is LOST when the bearer
  // dies, even with the foe dead too (game.js tbEndCheck, DOUBLE-KO), and the
  // death and the mantle run as for any loss. The foe is still dead: this
  // says so to the resolver. No save can fall between the two: tbEnd commits
  // whole (timeSettlement.js).
  function titanFellNote(result, f, ids, snap) {
    if (result !== 'lost' || !titanTargetFell(f, ids)) return false;
    snap.fell = true;
    try { snap.bearer = Game.displayName ? Game.displayName(Game.villagerId) : null; } catch (e) { console.warn('[titans] bearer name', e); }
    return true;
  }
  // The price, said once, before the fall is told.
  function titanFellSaid(snap, title) {
    if (!snap.fell) return;
    // What the last ending says if nobody is left to carry the Codex (villageLostCopy).
    titanState().fellWith = { title: title, name: snap.bearer || null, day: (Game.state.scholar || {}).day || 0 };
    Game.say('🕯️ ' + (snap.bearer || 'The bearer') + ' did not come out of that fight. Neither did ' + title + '. It is dead, and that was the price.');
  }
  // What leaving ends, said before you choose it: the bearer's flight ends the
  // whole assault, blades and all (w14 2026-12-24). Empty when no blades came.
  // The callers ask only when leaving really ends the fight. What is said is
  // what the resolvers do: a march falls back (networkResolve,
  // finaleResolveNode), unless too few are left for the Network's; any other
  // titan's muster is spent (titanResolveFight). Wounds stay (tbEnd).
  function assaultLeaveNote(f) {
    f = f || Game.tbfight;
    var tf = (Game.state.titans || {})._fight;
    if (!f || f.over || !tf || (Game.tableTrialFight && Game.tableTrialFight())) return '';
    var blades = f.fighters.filter(function (x) { return x.kind === 'ally' && x.alive; });
    if (!blades.length) return '';
    var node = String(tf.campaign || ''), net = node.indexOf('network:') === 0, march = net || node === 'finale_crew' || node === 'finale_opening';
    var lead = f.fighters.find(function (m) { return m.kind === 'monster' && m.alive && !m.fled && Game.tbUnmoved(m); });
    var kept = lead && lead.hp < lead.maxHp ? ' It keeps its wounds' : '';
    if (net && Game.networkBreaksUp && Game.networkBreaksUp(f)) return 'The march goes home from here: too few blades are left to go on. What is down stays down.';
    // The crew is several bodies: who is left, and how hurt, is what you leave.
    if (node === 'finale_crew' && Game.finaleStillToFace) return 'The assault ends. Still to face: ' + Game.finaleStillToFace(f) + '.';
    if (march) return 'The assault ends here.' + (kept ? kept + '; your' : ' Your') + ' blades fall back with you.';
    return 'The assault ends here' + (kept ? '.' + kept + '; the' : ', and the') + ' muster breaks up.';
  }

  function titanResolveFight(snap) {
    var st = titanState();
    var def = titanDefs()[snap.titan];
    if (!def) return;
    // allied deaths: mark home rosters, cost trust, grief aloud
    var dead = snap.allies.filter(function (a) { return !a.alive; });
    var seenVillages = {};
    dead.forEach(function (a) {
      try {
        var ov = Game._otherVillage(a.villageId);
        var roster = (ov && ov.roster) || [];
        for (var i = 0; i < roster.length; i++) {
          if (roster[i] && roster[i].id === a.vid) { roster[i].alive = false; break; }
        }
        // speaker succession: reuse the mirror beat if the speaker fell
        var link = titanAlliedLinks().filter(function (l) { return titanLinkOther(l) === a.villageId; })[0];
        if (link) {
          link.trust = Math.max(0, (link.trust || 0) - 10);
          if (link.theirSpeaker && link.theirSpeaker.id === a.vid) {
            try { if (Game._designateSpeaker) Game._designateSpeaker(link); } catch (e) {}
            Game.say('🕯️ ' + a.name + ' — their speaker — fell. ' + ((ov && ov.name) || 'Their fire') + ' names another. The link holds, thinner. (trust −10 — they count their dead.)');
          }
        }
        if (!seenVillages[a.villageId]) {
          seenVillages[a.villageId] = 1;
          var homeName = (ov && ov.name) || (a.villageId === 'haven' ? 'Haven' : 'an allied fire');
          Game.say('🕯️ ' + a.name + ' of ' + homeName + ' did not get up. They were a face at your fire. The alliance remembers.');
        }
      } catch (e) {}
    });
    // HAVEN'S OWN dead (2026-10-13): tbVillagerFalls already took them off
    // Haven's roster mid-fight. The fire feels it: cheer drops, said aloud.
    var havenDead = dead.filter(function (a) { return a.villageId === 'haven'; }).length;
    if (havenDead > 0) {
      try {
        var vv = Game.state.village || {};
        vv.cheer = Math.max(0, (vv.cheer || 0) - 2 * havenDead);
        Game.say('🕯️ The fire is quieter tonight — Haven sent its own, and ' + (havenDead === 1 ? 'one is' : havenDead + ' are') + ' not coming home.');
      } catch (e) {}
    }
    titanReleaseCommitted(snap.titan);
    if (snap.result === 'won' || snap.fell) {
      titanFellSaid(snap, def.title);
      titanVictory(snap.titan, def);
      titanResolveOutcome(snap.titan, 'slain', snap.result);
    } else {
      // defeat: the titan remains, the muster breaks
      Game.say('💀 ' + def.title + ' remains. The coalition breaks and runs. The muster is spent — sound the call again, if anyone still answers.');
      st.musters[snap.titan] = null;
      try { if (Game.recordMoment) Game.recordMoment(def.title + ' broke the coalition.'); } catch (e) {}
      titanResolveOutcome(snap.titan, 'fled', snap.result);
    }
  }

  function titanVictory(titanId, def) {
    var st = titanState();
    st.slain[titanId] = true;
    st.musters[titanId] = null;
    // remove the world monster
    try {
      var wm = Game.worldMonsters().find(function (m) { return m.id === def.monster; });
      if (wm) Game.removeWorldMonster(wm);
    } catch (e) {}
    Game.say('🌅 ' + def.title + ' FALLS. The realm exhales. ' + (def.role === 'herald' ? 'That was the herald. The sky is still getting bigger.' : 'The sky stops getting bigger.'));
    // strategic drop: realm secured, table path opened, world state changed
    try { if (Game.ledgerAdd) Game.ledgerAdd('titan', 'slew:' + titanId); } catch (e) {}
    try { if (Game.recordMoment) Game.recordMoment(def.title + ' slain by the coalition.'); } catch (e) {}
    try {
      // The old write went to state.viewership, which nothing reads;
      // Haven's audience lives on state.village.viewership (ledger.js).
      var vv = Game.state && Game.state.village;
      if (vv) vv.viewership = (vv.viewership == null && Game.havenViewership ? Game.havenViewership() : (vv.viewership || 0)) + 10;
    } catch (e) {}
    Game.sysSay('"UNBELIEVABLE! ' + def.title + ' — SLAIN! The ratings are HISTORIC! The sponsors are weeping! WE are weeping! (We do not weep. Moving on!)"');
    // What the fall was a third of: the road to the Network, said out loud.
    titanRoadSaid();
    if (Game.over) return; // nobody left at Haven to carry anything home to
    // relic drop: apex-tier, LOW rate, on its own terms. Never a fountain.
    if (def.relic && R() < 0.25) {
      titanGrantRelic(def.relic);
    } else {
      Game.say('The titan leaves nothing but quiet. (The relics are rare — the realm secured is the real prize.)');
    }
    // survivors return, said aloud
    Game.say('The coalition walks home. Fewer than marched out. The fires will tell this one for years.');
  }

  function titanGrantRelic(relic) {
    try {
      var s = Game.state.scholar;
      s.inventory = s.inventory || [];
      s.inventory.push({ id: relic.id, itemId: relic.id, name: relic.name, units: 1, titanRelic: true, relicEffect: relic.effect, desc: relic.desc });
      Game.say('✨ RELIC — ' + relic.name + '. ' + relic.desc);
      try { if (Game.recordMoment) Game.recordMoment('Titan relic claimed: ' + relic.name + '.'); } catch (e) {}
    } catch (e) {}
  }

  // ---------- Unkillable ARMY: last-standing continuity (OVE-136) ----------
  // god.scale.army: "The coalition's last one standing."
  // When an ascended Unkillable holder is the sole living ours blade in a
  // titan/coalition fight, refuse rout: steadiness flag + last-standing beat.
  // Called from tactical flee paths (and proofs) through Game so the helper
  // can be stripped. Does not invent free Phoenix for every blade.
  function titanOursAlive(f) {
    var out = [];
    ((f && f.fighters) || []).forEach(function (x) {
      if (!x || x.alive === false || x.fled || (x.hp || 0) <= 0) return;
      if (x.kind === 'player' || x.key === 'p' || x.kind === 'villager' || x.kind === 'ally') out.push(x);
    });
    return out;
  }
  function titanFighterIsUnkillableHolder(x) {
    try {
      if (!x) return false;
      if (x.kind === 'player' || x.key === 'p') return Game.holderGod && Game.holderGod('player') === 'unkillable';
      if (x.villagerId) return Game.holderGod && Game.holderGod(x.villagerId) === 'unkillable';
    } catch (e) {}
    return false;
  }
  function titanFightLive() {
    try {
      var tf = (Game.state && Game.state.titans && Game.state.titans._fight) || null;
      if (tf && tf.titan) return true;
    } catch (e) {}
    try {
      var f = Game.tbfight;
      if (!f || f.over) return false;
      if (f.titan) return true;
      return (f.fighters || []).some(function (x) {
        return x && (x.titan || (x.kind === 'monster' && titanDefs()[x.id]));
      });
    } catch (e2) { return false; }
  }
  function titanLastStandingContinuity(opts) {
    var lean = 0;
    try { lean = Game.unkillableLastStandingLeanFor ? Game.unkillableLastStandingLeanFor() : 0; } catch (e) { lean = 0; }
    if (!(lean > 0)) lean = 0;
    var f = Game.tbfight;
    var empty = {
      lean: lean,
      titan: false,
      lastStanding: false,
      refusedRout: false,
      steadiness: 0,
      oursAlive: 0,
      holderAlive: false,
    };
    if (!f || f.over) return empty;
    var titan = titanFightLive();
    var ours = titanOursAlive(f);
    var holders = ours.filter(titanFighterIsUnkillableHolder);
    var out = {
      lean: lean,
      titan: !!titan,
      lastStanding: false,
      refusedRout: false,
      steadiness: 0,
      oursAlive: ours.length,
      holderAlive: holders.length > 0,
    };
    if (!titan || !(lean > 0) || ours.length !== 1 || holders.length !== 1) return out;
    out.lastStanding = true;
    out.refusedRout = true;
    out.steadiness = lean;
    var holder = holders[0];
    holder.fled = false;
    holder.alive = true;
    holder.rallied = Math.max(holder.rallied || 0, 2);
    holder.lastStanding = true;
    f.lastStandingHold = true;
    f.lastStandingSteadiness = lean;
    if (opts && opts.forFighter) {
      opts.forFighter.fled = false;
      opts.forFighter.rallied = Math.max(opts.forFighter.rallied || 0, 2);
    }
    if (!f._lastStandingSaid) {
      f._lastStandingSaid = true;
      Game.say('\uD83D\uDD25 The coalition\'s last one standing holds — blades refuse to rout.');
    }
    return out;
  }

  // ---------- One-Person Army ARMY: breach pour-through (OVE-140) ----------
  // god.scale.army: "You are the breach the coalition pours through."
  // When an ascended OPA holder opens the front in a titan/coalition fight
  // (adjacent to a living titan, or Turn the Pain lands on one), coalition
  // blades pour through: steadiness + pour-count + breach beat. Called from
  // Turn the Pain (and proofs) through Game so the helper can be stripped.
  // Distinct from PARTY partyRallyAt and TITAN titanPain.
  function titanCheb(a, b) {
    return Math.max(Math.abs(((a && a.mx) || 0) - ((b && b.mx) || 0)),
      Math.abs(((a && a.my) || 0) - ((b && b.my) || 0)));
  }
  function titanFighterIsOpaHolder(x) {
    try {
      if (!x) return false;
      if (x.kind === 'player' || x.key === 'p') return Game.holderGod && Game.holderGod('player') === 'one_person_army';
      if (x.villagerId) return Game.holderGod && Game.holderGod(x.villagerId) === 'one_person_army';
    } catch (e) {}
    return false;
  }
  function titanLiveMons(f) {
    var out = [];
    ((f && f.fighters) || []).forEach(function (x) {
      if (!x || x.alive === false || x.fled || (x.hp || 0) <= 0) return;
      if (x.kind === 'monster' || x.kind === 'hostile' || x.titan) out.push(x);
    });
    return out;
  }
  function titanBreachPourThrough(opts) {
    var lean = 0;
    try { lean = Game.opaBreachLeanFor ? Game.opaBreachLeanFor() : 0; } catch (e) { lean = 0; }
    if (!(lean > 0)) lean = 0;
    var f = Game.tbfight;
    var empty = {
      lean: lean,
      titan: false,
      breachOpen: false,
      poured: 0,
      steadiness: 0,
      oursAlive: 0,
      holderAlive: false,
      adjacent: false,
      openedBy: (opts && opts.openedBy) || null,
    };
    if (!f || f.over) return empty;
    var titan = titanFightLive();
    var ours = titanOursAlive(f);
    var holders = ours.filter(titanFighterIsOpaHolder);
    var out = {
      lean: lean,
      titan: !!titan,
      breachOpen: false,
      poured: 0,
      steadiness: 0,
      oursAlive: ours.length,
      holderAlive: holders.length > 0,
      adjacent: false,
      openedBy: (opts && opts.openedBy) || null,
    };
    if (!titan || !(lean > 0) || !holders.length) return out;
    var opener = (opts && opts.opener) || null;
    if (opener && holders.indexOf(opener) < 0) {
      // Only an OPA holder can open the breach for this army lean.
      if (!titanFighterIsOpaHolder(opener)) return out;
      holders = [opener];
    }
    var mons = titanLiveMons(f).filter(function (m) {
      return !!(m.titan || (m.id && titanDefs()[m.id]) || m.kind === 'monster');
    });
    if (!mons.length) return out;
    var holder = null;
    var adjacent = false;
    var forceOpen = !!(opts && (opts.forceOpen || opts.openedBy === 'turn_the_pain'));
    for (var i = 0; i < holders.length; i++) {
      var h = holders[i];
      for (var j = 0; j < mons.length; j++) {
        if (titanCheb(h, mons[j]) <= 1) { holder = h; adjacent = true; break; }
      }
      if (adjacent) break;
    }
    if (!adjacent && forceOpen && holders.length) {
      // Turn the Pain already required reach-1 contact; proofs may stamp
      // forceOpen when the opener is known to have opened the front.
      holder = (opener && titanFighterIsOpaHolder(opener)) ? opener : holders[0];
      adjacent = true;
    }
    out.adjacent = adjacent;
    if (!adjacent || !holder) return out;
    var coalition = ours.filter(function (x) { return x !== holder; });
    if (!coalition.length) return out;
    out.breachOpen = true;
    out.steadiness = lean;
    out.poured = coalition.length;
    f.breachOpen = true;
    f.breachPoured = coalition.length;
    f.breachSteadiness = lean;
    var rounds = Math.max(2, lean + 1);
    coalition.forEach(function (a) {
      a.pouredThrough = true;
      a.rallied = Math.max(a.rallied || 0, rounds);
      a.rallyBuff = Math.max(a.rallyBuff || 0, rounds);
    });
    holder.breachOpen = true;
    if (!f._breachPourSaid) {
      f._breachPourSaid = true;
      Game.say('\u2694\uFE0F You are the breach the coalition pours through \u2014 ' +
        coalition.length + ' blade' + (coalition.length === 1 ? '' : 's') + ' surge' +
        (coalition.length === 1 ? 's' : '') + ' in.');
    }
    return out;
  }

  // ---------- Undying Ward ARMY: advance behind the wall (OVE-144) ----------
  // god.scale.army: "The army advances behind you."
  // When an ascended Ward holder holds the line in a titan/coalition fight
  // (adjacent to a living titan, or Take the Wound redirects for the front),
  // coalition blades advance behind the wall: steadiness + advance-count +
  // advance beat. Called from Take the Wound (and proofs) through Game so
  // the helper can be stripped. Distinct from PARTY/TITAN Take the Wound
  // redirect coverage — does not invent weep contests.
  function titanFighterIsWardHolder(x) {
    try {
      if (!x) return false;
      if (x.kind === 'player' || x.key === 'p') return Game.holderGod && Game.holderGod('player') === 'undying_ward';
      if (x.villagerId) return Game.holderGod && Game.holderGod(x.villagerId) === 'undying_ward';
    } catch (e) {}
    return false;
  }
  function titanWardAdvanceBehind(opts) {
    var lean = 0;
    try { lean = Game.wardAdvanceLeanFor ? Game.wardAdvanceLeanFor() : 0; } catch (e) { lean = 0; }
    if (!(lean > 0)) lean = 0;
    var f = Game.tbfight;
    var empty = {
      lean: lean,
      titan: false,
      advanceBehind: false,
      advanced: 0,
      steadiness: 0,
      oursAlive: 0,
      holderAlive: false,
      adjacent: false,
      openedBy: (opts && opts.openedBy) || null,
    };
    if (!f || f.over) return empty;
    var titan = titanFightLive();
    var ours = titanOursAlive(f);
    var g = f._gv || {};
    var holders = ours.filter(function (x) {
      if (!titanFighterIsWardHolder(x)) return false;
      // Collapsed Ward is no longer the wall for a direct hold-the-line call.
      if (g.collapsed && g.collapsed[x.key]) return false;
      return true;
    });
    var out = {
      lean: lean,
      titan: !!titan,
      advanceBehind: false,
      advanced: 0,
      steadiness: 0,
      oursAlive: ours.length,
      holderAlive: holders.length > 0,
      adjacent: false,
      openedBy: (opts && opts.openedBy) || null,
    };
    if (!titan || !(lean > 0)) return out;
    var wall = (opts && opts.wall) || null;
    var forceOpen = !!(opts && (opts.forceOpen || opts.openedBy === 'take_the_wound'));
    // Take the Wound just proved the wall — allow that fighter even if this
    // hit is about to collapse them (strain stamped before the army advances).
    if (forceOpen && wall && titanFighterIsWardHolder(wall)) {
      holders = [wall];
      out.holderAlive = true;
    }
    if (!holders.length) return out;
    var mons = titanLiveMons(f).filter(function (m) {
      return !!(m.titan || (m.id && titanDefs()[m.id]) || m.kind === 'monster');
    });
    if (!mons.length) return out;
    var holder = null;
    var adjacent = false;
    for (var i = 0; i < holders.length; i++) {
      var h = holders[i];
      for (var j = 0; j < mons.length; j++) {
        if (titanCheb(h, mons[j]) <= 1) { holder = h; adjacent = true; break; }
      }
      if (adjacent) break;
    }
    if (!adjacent && forceOpen && holders.length) {
      holder = (wall && titanFighterIsWardHolder(wall)) ? wall : holders[0];
      adjacent = true;
    }
    out.adjacent = adjacent;
    if (!adjacent || !holder) return out;
    var coalition = ours.filter(function (x) { return x !== holder; });
    if (!coalition.length) return out;
    out.advanceBehind = true;
    out.steadiness = lean;
    out.advanced = coalition.length;
    f.advanceBehind = true;
    f.advanceAdvanced = coalition.length;
    f.advanceSteadiness = lean;
    var rounds = Math.max(2, lean + 1);
    coalition.forEach(function (a) {
      a.advancedBehind = true;
      a.rallied = Math.max(a.rallied || 0, rounds);
      a.rallyBuff = Math.max(a.rallyBuff || 0, rounds);
    });
    holder.wallHolding = true;
    if (!f._wardAdvanceSaid) {
      f._wardAdvanceSaid = true;
      Game.say('\uD83D\uDEE1\uFE0F The army advances behind you \u2014 ' +
        coalition.length + ' blade' + (coalition.length === 1 ? '' : 's') + ' press' +
        (coalition.length === 1 ? 'es' : '') + ' forward.');
    }
    return out;
  }

  // ---------- attach ----------

  var methods = {
    isTitan: function (mid) { return !!(titanDefs()[mid]); },
    titanDef: function (mid) { return titanDefs()[mid] || null; },
    titanCast: titanCast,
    titanDawnTick: titanDawnTick,
    titanPull: titanPull,
    titanMaybeOmen: titanMaybeOmen,
    titanAdvanceOmen: titanAdvanceOmen,
    titanWarCouncil: titanWarCouncil,
    soundTitanCall: soundTitanCall,
    titanCommitOwn: titanCommitOwn,
    titanVolunteers: titanVolunteers,
    titanSelfActions: titanSelfActions,
    titanSelfDo: titanSelfDo,
    titanStandDown: titanStandDown,
    titanSupplyCamp: titanSupplyCamp,
    titanLastStandingContinuity: titanLastStandingContinuity,
    titanBreachPourThrough: titanBreachPourThrough,
    titanWardAdvanceBehind: titanWardAdvanceBehind,
    titanOutfit: titanOutfit,
    titanTemptation: titanTemptation,
    titanMusterReady: titanMusterReady,
    titanFightRefusal: titanFightRefusal,
    titanCallReadiness: titanCallReadiness,
    titanMusterGrowth: titanMusterGrowth,
    titanMusterGrowthLine: titanMusterGrowthLine,
    titanHavenBlades: titanHavenBlades,
    titanPlacementTile: titanPlacementTile,
    titanSiteWords: titanSiteWords,
    titanLeaveArena: titanLeaveArena,
    titanMusterState: function (titanId) { return titanState().musters[titanId] || null; },
    // exposed for the finale campaign (allied injection into campaign nodes)
    titanInjectAllies: titanInjectAllies,
    titanSyncAllyHealth: titanSyncAllyHealth,
    // exposed for THE NETWORK (network-campaign.js): the committed come home
    titanReleaseCommitted: titanReleaseCommitted,
    titanRestoreAbsent: titanRestoreAbsent,
    titanTargetFell: titanTargetFell,
    titanFellNote: titanFellNote,
    assaultLeaveNote: assaultLeaveNote,
    titanFellSaid: titanFellSaid,
    titanMend: titanMend,
  };

  Object.assign(Game, methods);

  // ledger.js sets the new bearer before calling mantleBecome. Keep role
  // cleanup here with the muster rather than duplicating it in the ledger.
  if (Game.mantleBecome) {
    var become = Game.mantleBecome;
    Game.mantleBecome = function () {
      var result = become.apply(this, arguments);
      titanReconcileBearer();
      return result;
    };
  }

  // test hooks (proof tests exercise internals without faking combat)
  Game._titanTest = {
    titanInjectAllies: titanInjectAllies,
    titanResolveFight: titanResolveFight,
    titanTurn: titanTurn,
    titanTurnTick: titanTurnTick,
    titanVictory: titanVictory,
    titanGearValue: titanGearValue,
    titanEscalate: titanEscalate,
    titanMusterUpkeep: titanMusterUpkeep,
    titanCallReadiness: titanCallReadiness,
    titanMusterGrowth: titanMusterGrowth,
    titanMusterGrowthLine: titanMusterGrowthLine,
    titanOmen: titanOmen,
    titanState: titanState,
    titanTemptation: titanTemptation,
    titanCommitOwn: titanCommitOwn,
    titanVolunteers: titanVolunteers,
    titanReleaseCommitted: titanReleaseCommitted,
    titanRecordOutcome: titanRecordOutcome,
    titanResolveOutcome: titanResolveOutcome,
    titanOutcomeLog: titanOutcomeLog,
    titanReconcileFieldSlain: titanReconcileFieldSlain,
    titanFieldKillRecorded: titanFieldKillRecorded,
    titanLastStandingContinuity: titanLastStandingContinuity,
    titanBreachPourThrough: titanBreachPourThrough,
    titanWardAdvanceBehind: titanWardAdvanceBehind,
  };

  // wraps must apply after game.js defines the originals
  try { titanWrapCombat(); } catch (e) {}

  // dawn hook: game.js calls this guarded (same pattern as podIntrusionTick)
  Game.titanDawnTick = titanDawnTick;
})();
