// @ontology
// system: win-plan
// description: Villagers pursuing a winning gameplan, in ordered stages.
// provides:
//   - winPlanOf(vid)
//   - winPlanStats()
//   - winPlanOnVillagerDeath(vid)
//   - winPlanOnVillagerLeave(vid)
//   - winPlanHavenTick(vid, hx, hy)
//   - winPlanDepart(vid, hx, hy, announce)
//   - winPlanFightGate(vid, mdef)
//   - winPlanSeedFromFight(vid, mdef, outcome)
//   - winPlanNoteKill(vid, mdef)
//   - winPlanNoteFight(vid, allyVids)
//   - winPlanNoteSighting(mid)
//   - winPlanCommitDeadTarget(vid)
//   - winPlanReseedLaunchBeat(vid)
//   - winPlanDepartLaunchBeat(vid, launched)
//   - winPlanHomebodyHandoff(vid, hx, hy, announce, opts, c, fill)
//   - winPlanBondsTick(hx, hy)
//   - winPlanMusterTick(hx, hy)
//   - winPlanTraderGear(vid) -> the ware a trader at Haven's gate sells that would arm or armor this villager and that the village can afford, or null (pure read)
//   - winPlanTradeForGear(vid) -> {item, price, paid} | null: buy that ware with the village pantry's finished food and wear it
// rules:
//   - winplan_engagement: a plan starts from lived or heard knowledge (code: winPlanHavenTick)
//     — a beast the villager personally fought (agency know.fought), or
//     a village slain count the fire has told everyone (villageSlain,
//     the deed-talk channel) — never from a roster scan, and never
//     before the village has any kill to talk about. Without this the
//     system sleeps until a villager survives a wave-3+ beast: the
//     30-day organic smoke ran with zero plans, zero counters.
//   - winplan_ordered_stages: gear -> party -> hunt -> standing -> table. (code: winPlanHavenTick, winPlanDepart)
//     A stage advances only on its owner's own events (their gear after
//     gear-up, a trusted villager they can SEE at Haven, a beast THEY
//     fought or fled, a kill THEY banked, a System hold/release beat
//     broadcast while they are at Haven). No village scheduler assigns
//     anyone anything: composition comes from the order — each stage's
//     action is the next stage's precondition — not from a planner.
//   - winplan_perception_only: party = self + villagerFightAllies(vid) (code: winPlanFightGate)
//     (co-tasked or co-located, trust-ordered) and nothing else; a
//     party member's gear is judged only for those sensed members, never
//     for the roster; beast strength is judged from the beast in front
//     of them (its bulk and speed in its def), never from a panel.
//   - winplan_trick_gate: a wave-4 beast whose trick the village has (code: winPlanFightGate)
//     not learned is never a forced-contact seek: the field fighter opens
//     with the trick on round 1 only when the village knows it
//     (villageKnowsTrick: ledger counter or two survived observations),
//     and a trick-less wave-4 fight is the funnel's flee pattern (2 kills
//     in 83 wild wave-4 fights). The gate withholds SEEK only — ordinary
//     encounters still happen, and surviving one (flee/evade) teaches
//     the trick, so no plan strands waiting for knowledge it can never earn.
//   - winplan_no_gate_changes: this module never writes standing (code: winPlanStats)
//     thresholds, deed gates, readiness numbers, or win prices. It reads
//     the System's broadcast hold beats (state._standingDeferBeat) as
//     what the village was TOLD, and waveUnlockReady's short bars only
//     behind an existing beat, to name which kill the village lacks.
//   - winplan_bonds: tending and muster stand-down follow Arm 4's (code: winPlanBondsTick, winPlanMusterTick)
//     natwindow policy bars (tend weekly at trust<50 when
//     pantry-days>=3; stand down a >=3-day-old hungry muster when the
//     weakest primary link is below 55) but are decided by villagers:
//     the tend actor is a plan-holder home at Haven, the stand-down
//     actor is a plan-holder home at Haven who is committed to the
//     muster themselves. Inputs are Haven's OWN primary links, OWN
//     pantry-days, the OWN herald muster and the hunger bleed on the
//     OWN links' histories, and the OWN scale flags — never another
//     village's state, never a roster scan (actors come from the
//     plan-holder set), never titan-call readiness. Costs are real:
//     1,500 pantry kcal per tended link per week; stand-down costs
//     -5 trust per allied link and abandons the titan road for the
//     run. No gate, threshold, or price changes.
//   - winplan_no_second_join: party formation feeds the existing (code: winPlanDepart)
//     villagerFightAllies / fieldFight opts path. This module launches
//     companions on the same expedition target so the engine can find
//     them; it never builds a second join trigger.
//   - winplan_dead_target_reseed: a departure never chases a dead (code: winPlanCommitDeadTarget, winPlanDepart, vbrainExecuteDepart)
//     target type (sim-reseed-b, finding #2626). At the commit point,
//     when the plan's target type is recorded slain in villageSlain
//     AND no sighting of the type has been noted since the kill day
//     (villageLastSeenDay, stamped by winPlanNoteSighting from
//     fieldFight on every live contact), the plan RE-SEEDS from
//     rumors the holder has actually heard — their own fought
//     species, their own fight memories, then village sightings —
//     or EXPIRES (dissolves with a fireside beat) when no live rumor
//     exists. An expired plan re-attempts the re-seed on every later
//     commit and holds meanwhile; it never launches targetless. When
//     the expired plan DOES re-seed, the fireside beat is spoken at
//     the LAUNCH, not the commit (sim-reseedbeat-b, finding #2632):
//     the commit stamps plan.reseedLaunchBeat and
//     winPlanReseedLaunchBeat speaks it once the expedition has
//     started — the commit and the departure can split across days,
//     and the player must hear the hunter go out. A sighting after
//     the kill day re-opens the type. Type-level, not
//     instance-level: the plan store holds a target type, never a
//     monster instance identity. Env-gated default-OFF
//     (PLANRESEED=1). It never touches winPlanNoteKill,
//     winPlanFightGate, winPlanCands, or winPlanSeedFromFight.
//     The ORDINARY wave-4+ launch speaks too (sim-departbeat-b):
//     every non-re-seed wave-4+ launch fires one fireside beat via
//     winPlanDepartLaunchBeat — holder + party + target, once per
//     launch, default-ON (DEPARTBEAT=0 silences it). A re-seed
//     launch keeps its own beat and never gets a second line.
// ============ WIN PLAN ============
// Why villagers kept losing the long game: they had breadth (a rule for
// every situation) but no sequence — a villager could be geared, alone,
// facing a wave-4 beast, with no reason to go back for help, no reason
// to bank the veteran kill the village actually lacks, and no reason to
// protect a veteran once banked. The plan is one villager's own sequence
// of reasons, each earned by something that happened to THEM:
//   gear    — "I am going after something hard and I am not armed."
//   party   — "I am armed, but not going after that alone."
//   hunt    — "We are going after the beast I know, together."
//   standing— "I banked the kill; now the village needs more of that."
//   table   — "The fifth draft waits; veterans stay alive and ready."
// A villager with no plan behaves exactly as before (the gate returns
// 'normal' / null and every old path runs untouched).
(function () {
  'use strict';
  var G = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
  var Game = G.Game;
  if (!Game) return;

  var STAGES = ['gear', 'party', 'hunt', 'standing', 'table'];
  var PARTY_WAIT_DAYS = 3;
  var VETERAN_GUARD_DAYS = 7;

  function stateOf(self) {
    var v = self.state && self.state.village;
    if (!v) return null;
    v.winPlan = v.winPlan || {};
    v.winPlanStats = v.winPlanStats || {
      gearHolds: 0, partyInvites: 0, partyDepartures: 0, partyWaits: 0,
      avoidances: 0, seekContacts: 0, standingContacts: 0,
      veteranGuardHolds: 0, partyFights: 0, planSeeds: 0, stageAdvances: 0,
      bondTends: 0, musterStanddowns: 0, trickHolds: 0,
      partyTrios: 0, partyQuads: 0, partyDissolved: 0, deathCleanups: 0, removalCleanups: 0,
      planReseeds: 0, planExpiries: 0,
    };
    if (v.winPlanStats.planReseeds == null) v.winPlanStats.planReseeds = 0;
    if (v.winPlanStats.planExpiries == null) v.winPlanStats.planExpiries = 0;
    if (v.winPlanStats.trickHolds == null) v.winPlanStats.trickHolds = 0;
    if (v.winPlanStats.partyTrios == null) v.winPlanStats.partyTrios = 0;
    if (v.winPlanStats.partyQuads == null) v.winPlanStats.partyQuads = 0;
    if (v.winPlanStats.partyDissolved == null) v.winPlanStats.partyDissolved = 0;
    if (v.winPlanStats.deathCleanups == null) v.winPlanStats.deathCleanups = 0;
    if (v.winPlanStats.removalCleanups == null) v.winPlanStats.removalCleanups = 0;
    if (v.winPlanStats.bondTends == null) v.winPlanStats.bondTends = 0;
    if (v.winPlanStats.musterStanddowns == null) v.winPlanStats.musterStanddowns = 0;
    return v;
  }
  function bump(self, key) {
    try { var v = stateOf(self); if (v) v.winPlanStats[key] = (v.winPlanStats[key] || 0) + 1; } catch (e) {}
  }
  // purgePartyRefs(v, vid): the shared party-purge core for both
  // removal cleanups (death + leave). Strikes vid from every living
  // holder's party; a party/hunt plan whose party empties falls back
  // to 'party' (re-seek a companion). standing/table plans keep their
  // stage (the kill is banked; the party list is vestigial there).
  // Pure data work on the already-read village object — never calls
  // stateOf(), so it cannot ignite the plan system. Returns the
  // number of party refs purged.
  function purgePartyRefs(v, vid) {
    var purged = 0;
    for (var hid in v.winPlan) {
      if (!Object.prototype.hasOwnProperty.call(v.winPlan, hid)) continue;
      var plan = v.winPlan[hid];
      if (!plan || !plan.party || !plan.party.length) continue;
      var before = plan.party.length;
      plan.party = plan.party.filter(function (pid) { return pid !== vid; });
      var n = before - plan.party.length;
      if (n > 0) {
        purged += n;
        if (!plan.party.length && (plan.stage === 'party' || plan.stage === 'hunt')) plan.stage = 'party';
      }
    }
    return purged;
  }
  function personOf(self, vid) {
    try { if (self.getPerson) return self.getPerson(vid); } catch (e) {}
    try { if (self.vpOf) return self.vpOf(vid); } catch (e) {}
    return null;
  }
  // Gear the villager can see and judge: their own, and a sensed party
  // member's. Never a roster scan — callers pass only sensed members.
  function gearOf(self, vid) {
    var person = personOf(self, vid);
    if (!person) return { armed: false, armored: false, armorP: 0, weaponB: 0 };
    var S = (typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {};
    var eq = S.equipment || null;
    var items = self.data ? self.data.items : [];
    var armorP = 0, weaponB = 0;
    try { armorP = (eq && eq.armorOf) ? (eq.armorOf(person, items) || 0) : 0; } catch (e) {}
    try { weaponB = (eq && eq.weaponBonusOf) ? (eq.weaponBonusOf(person, items) || 0) : 0; } catch (e) {}
    var carriesWeapon = false;
    try {
      for (var i = 0; i < ((person.items || []).length); i++) {
        var iid = person.items[i] && (person.items[i].itemId || person.items[i].id || person.items[i]);
        var def = null;
        for (var j = 0; j < items.length; j++) if (items[j] && items[j].id === iid) { def = items[j]; break; }
        if (def && def.weapon) { carriesWeapon = true; break; }
      }
    } catch (e) {}
    return { armed: !!(weaponB > 0 || carriesWeapon), armored: armorP > 0, armorP: armorP, weaponB: weaponB };
  }
  function atHaven(self, vid, hx, hy) {
    try {
      var n = self.npcNode ? self.npcNode(vid) : null;
      return !!(n && n.nx === hx && n.ny === hy);
    } catch (e) { return false; }
  }
  function alive(self, vid) {
    try { var p = personOf(self, vid); return !!(p && !p.dead); } catch (e) { return true; }
  }
  function ownKills(self, vid) {
    try { return ((self.state && self.state.waveKillLog) || []).filter(function (e) { return e && e.by === vid; }); } catch (e) { return []; }
  }
  function hasKillWaveAtLeast(self, vid, w) {
    var ks = ownKills(self, vid);
    for (var i = 0; i < ks.length; i++) if ((ks[i].w | 0) >= w) return true;
    return false;
  }
  function deferBeat(self) {
    try { return (self.state && self.state._standingDeferBeat) || {}; } catch (e) { return {}; }
  }
  // The kill the village was TOLD it lacks, behind an existing beat.
  // Returns a beast wave (3 or 4) or null. A beat with no veterans short
  // names no kill — the villager seeks nothing on its strength.
  function needWave(self) {
    try {
      var beat = deferBeat(self);
      if (beat[5] != null && self.waveUnlockReady) {
        var r5 = self.waveUnlockReady(5);
        if (r5 && (r5.short || []).indexOf('veterans') !== -1) return 4;
      }
      if (beat[4] != null && self.waveUnlockReady) {
        var r4 = self.waveUnlockReady(4);
        if (r4 && (r4.short || []).indexOf('veterans') !== -1) return 3;
      }
    } catch (e) {}
    return null;
  }
  // A trusted villager this villager can SEE at Haven, willing and able
  // to walk: same node, trust floor shared with party-wiring (15),
  // alive, not engaged, not already out, a ranger by profile.
  // Ranking among eligibles is shared companionScore (OVE-54) — not
  // roster-first match.
  function findCompanion(self, vid, hx, hy, hint) {
    try {
      var v = self.state && self.state.village;
      if (!v) return null;
      var roster = v.roster || [];
      var trust = v.trust || {};
      var away = v.away || {};
      var elig = [];
      for (var i = 0; i < roster.length; i++) {
        var cid = roster[i];
        if (!cid || cid === vid || cid === self.villagerId) continue;
        if (!alive(self, cid)) continue;
        if (away[cid]) continue;
        if (((trust[cid] === undefined) ? 10 : trust[cid]) < 15) continue;
        if (!atHaven(self, cid, hx, hy)) continue;
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        var prof = null;
        try { prof = self.npcRangeProfile ? self.npcRangeProfile(cid) : null; } catch (e) {}
        if (!profilegate4OpenFor(self, vid) && prof !== 'wanderer' && prof !== 'explorer') continue;
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        elig.push(cid);
      }
      if (!elig.length) return null;
      if (hint && elig.indexOf(hint) !== -1) return hint;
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

  // VETREENGAGE env gate (sim-vetreengage-a): the re-engagement lever
  // is OFF unless the process env carries VETREENGAGE=1 (node sims
  // only; in the browser process is undefined, so the lever is off).
  function vetreengageOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.VETREENGAGE === '1'; } catch (e) { return false; }
  }

  // WILDAVOID env gate (sim-wildavoid-a, finding #2506): the wild
  // outmatched-avoid is OFF unless the process env carries WILDAVOID=1
  // (node sims only; in the browser process is undefined, so the lever
  // is off).
  function wildavoidOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.WILDAVOID === '1'; } catch (e) { return false; }
  }

  // PLANFIX env gate (sim-planignite-fix-a): RETIRED as a guard by
  // PLANWAKE (journey-establishment r265) — the store now wakes live
  // on the first Haven tick. Kept so sim arms that still set PLANFIX=1
  // keep running (the flag is now a no-op for this guard).
  function planfixOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.PLANFIX === '1'; } catch (e) { return false; }
  }

  // FLEEREPAIR2 env gate (sim-fleerepair2-b, finding #2500): never
  // seed a kill-hunt plan onto a leave-counter species. OFF unless
  // the process env carries FLEEREPAIR2=1 (node sims only; in the
  // browser process is undefined, so the lever is off).
  function fleerepair2On() {
    try { return typeof process !== 'undefined' && process.env && process.env.FLEEREPAIR2 === '1'; } catch (e) { return false; }
  }

  // PARTYSIZE4 env gate (sim-partysize4-b): wave-4+ hunt plans may
  // recruit a FOURTH companion (holder + 3 = party of 4) once wave 4
  // is unlocked. OFF unless the process env carries PARTYSIZE4=1
  // (node sims only; in the browser process is undefined, so the
  // lever is off). The gate is the LAUNCH-side cap only: the fight
  // engine's ally cap (fieldFight slice(0,2) + one shout join) is
  // untouched, so a 4th member travels but cannot yet join the
  // fight — see the sim-partysize4-b prereg.
  function partysize4On() {
    try { return typeof process !== 'undefined' && process.env && process.env.PARTYSIZE4 === '1'; } catch (e) { return false; }
  }

  // PROFILEGATE4 env gate (sim-profilegate-b, findings #2638/#2605):
  // the scoped profile-gate relaxation is OFF unless the process env
  // carries PROFILEGATE4=1 (node sims only; in the browser process
  // is undefined, so the lever is off). Scoped: the gate opens only
  // for a holder whose plan targets wave 4+ — see
  // profilegate4OpenFor below. Do NOT confuse with PROFILEGATE=1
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

  // PLANRESEED env gate (sim-reseed-b, finding #2626): the
  // commit-time dead-target re-seed / expiry is OFF unless the
  // process env carries PLANRESEED=1 (node sims only; in the browser
  // process is undefined, so the lever is off). The sighting stamp
  // (winPlanNoteSighting) is gated on the same flag, so the whole
  // arm — stamp + commit check — is inert when the flag is unset.
  function planreseedOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.PLANRESEED === '1'; } catch (e) { return false; }
  }

  // DEPARTBEAT env gate (sim-departbeat-b): the ordinary wave-4+
  // launch beat is DEFAULT-ON — it fires on every ordinary wave-4+
  // launch unless the process env carries DEPARTBEAT=0 (node sims
  // only; in the browser process is undefined, so the beat is on).
  // Deliberately inverted vs the other *On() gates above (all
  // default-OFF): the pinned design is that the village always says
  // when a party walks out to hunt a wave-4+ beast, and only the
  // control leg silences it. Fiction only — see departLaunchBeat.
  function departbeatOn() {
    try { return !(typeof process !== 'undefined' && process.env && process.env.DEPARTBEAT === '0'); } catch (e) { return true; }
  }

  // lastKillDayOf(self, type): the day of the village's most recent
  // dated kill of a monster type, from the waveKillLog (the dated
  // kill record maintained by recordWaveKill / recordPyrrhicKill).
  // Null when no dated kill exists — the re-seed fails OPEN on null
  // (an undated kill cannot prove the type died after the last
  // sighting, so the departure proceeds as before).
  function lastKillDayOf(self, type) {
    try {
      var log = (self.state && self.state.waveKillLog) || [];
      var best = null;
      for (var i = 0; i < log.length; i++) {
        var e = log[i];
        if (e && e.mid === type && typeof e.d === 'number' && (best == null || e.d > best)) best = e.d;
      }
      return best;
    } catch (e) { return null; }
  }

  // planTargetDeadByType(self, type): the village-level liveness
  // rule (sim-reseed-b, finding #2626 — same rule the held
  // dead-target gate used, re-implemented fresh on master). The
  // target TYPE is dead when the village has slain 1+ of it
  // (villageSlain, the fire's told count) AND no sighting of the
  // type has been noted since the kill day (villageLastSeenDay,
  // stamped by winPlanNoteSighting from fieldFight on every live
  // contact). A sighting ON the kill day does not re-open the type
  // — day granularity cannot order same-day events. Type-level, not
  // instance-level: the plan store holds a target type, never a
  // monster instance identity.
  function planTargetDeadByType(self, type) {
    try {
      if (!type) return false;
      var slain = 0;
      try { slain = ((self.state || {}).villageSlain || {})[type] || 0; } catch (e) {}
      if (!slain) return false;
      var killDay = lastKillDayOf(self, type);
      if (killDay == null) return false; // undated kill: fail open
      var seenDay = null;
      try { seenDay = ((self.state || {}).villageLastSeenDay || {})[type]; } catch (e) {}
      if (seenDay != null && seenDay > killDay) return false; // seen alive since the kill
      return true;
    } catch (e) { return false; }
  }

  // monsterWaveOf(self, type): the wave of a monster type id, from
  // the roster (this.data.monsters — the established lookup pattern).
  // Null when the type is unknown — the re-seed fails closed on it.
  function monsterWaveOf(self, type) {
    try {
      var list = (self.data && self.data.monsters) || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === type) return (list[i].wave | 0) || 1;
      }
      return null;
    } catch (e) { return null; }
  }

  // planReseedPick(self, vid, plan): the rumor-based re-seed pick
  // (sim-reseed-b, finding #2626). Returns {id, wave} for the first
  // live rumor target the holder has actually heard about, or null.
  // Perception-gated: only monsters the holder has sensed or heard
  // about — never the global roster. Sources, in order: (1) the
  // holder's own fought species (agency know.fought, most recent
  // first); (2) the holder's own fight memories
  // (village.monsterSightings, most recent day first — earned only
  // by actually fighting a living world monster at that tile);
  // (3) village fire knowledge (villageLastSeenDay keys, most
  // recent first — types the village has seen alive in a fight; the
  // deed talk tells everyone). Wave floor: candidate wave >=
  // max(3, plan.needWave) — never hunt below the plan's own wave.
  // No freshness window: liveness is the filter (a type fought 40
  // days ago with no kill since is still live). Excludes the dead
  // target itself, the suburb when FLEEREPAIR2=1 (leave-counter
  // species — same rule as winPlanSeedFromFight), and any candidate
  // that fails the liveness rule. Deterministic, no RNG, pure read
  // — no state writes.
  function planReseedPick(self, vid, plan) {
    try {
      if (!self || !vid || !plan) return null;
      var need = Math.max(3, (plan.needWave | 0) || 3);
      var dead = plan.target || null;
      var seen = {};
      function consider(id) {
        if (!id || seen[id]) return null;
        seen[id] = true;
        if (id === dead) return null;
        if (fleerepair2On() && id === 'suburb') return null;
        var w = monsterWaveOf(self, id);
        if (w == null || w < need) return null;
        if (planTargetDeadByType(self, id)) return null;
        return { id: id, wave: w };
      }
      // (1) Holder's own fought species, most recent first.
      var fought = null;
      try {
        var a = self.agencyState ? self.agencyState() : null;
        fought = (a && a.know && a.know[vid] && a.know[vid].fought) || null;
      } catch (e) {}
      if (fought) {
        for (var i = fought.length - 1; i >= 0; i--) {
          var pick = consider(fought[i]);
          if (pick) return pick;
        }
      }
      // (2) Holder's own fight memories, most recent day first.
      var mems = null;
      try { mems = (((self.state || {}).village || {}).monsterSightings || {})[vid] || null; } catch (e) {}
      if (mems && mems.length) {
        var ordered = mems.slice().sort(function (x, y) { return ((y && y.day) || 0) - ((x && x.day) || 0); });
        for (var j = 0; j < ordered.length; j++) {
          var pick2 = consider(ordered[j] && ordered[j].mid);
          if (pick2) return pick2;
        }
      }
      // (3) Village fire knowledge: types seen alive, most recent first.
      var lastSeen = null;
      try { lastSeen = (self.state || {}).villageLastSeenDay || null; } catch (e) {}
      if (lastSeen) {
        var keys = Object.keys(lastSeen).sort(function (x, y) { return (lastSeen[y] || 0) - (lastSeen[x] || 0); });
        for (var k = 0; k < keys.length; k++) {
          var pick3 = consider(keys[k]);
          if (pick3) return pick3;
        }
      }
      return null;
    } catch (e) { return null; }
  }

  // beatName(self, vid): the name a FIRESIDE BEAT speaks for a
  // villager — the true first name (npcName), never the
  // knowledge-gated displayName. A departure beat is the village's
  // own voice announcing its own people setting out together: the
  // holder chose these companions by name at dawn, and the fire
  // names them as the village knows them. displayName is the
  // SCHOLAR's knowledge gate ("A person, maybe 40s, with deep-set
  // eyes" for someone the scholar hasn't met yet) — routing a
  // village-voice line through it rendered a companion as a label
  // instead of a person (sim-departname-a: seed 107423 d7, "Sean
  // sets out with A person, maybe 40s, with deep-set eyes"). The
  // homebody-handoff line shares the defect (same resolution, same
  // voice). npcName prefers a bestowed calledName and falls back to
  // 'Someone' for a nameless record, so the helper inherits both.
  // Falls back to disp (fixture ctxs that stub it) then
  // displayName, then 'Someone' — total by construction, never
  // throws, never renders 'undefined'.
  function beatName(self, vid) {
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

  // reseedBeat(self, vid, oldType, newType): the FIRESIDE BEAT for a
  // DEAD-TARGET re-seed (sim-reseed-b, finding #2626) — one
  // deterministic line when a plan's target is re-seeded at commit
  // (Steve's no-silent-actions law: the retarget must be heard, not
  // silent). Names the holder (beatName convention — the true name,
  // never the stranger descriptor) and both types
  // (monsterNoun — the knowledge-gated name, never the raw id).
  // Deterministic wording, no Math.random. Contains "put down"
  // contiguously so the recorder's SAY_RE filter keeps it in the
  // corpus transcript. The expired-plan re-seed used to speak here
  // too (oldType null) — sim-reseedbeat-b (finding #2632) moved it
  // to LAUNCH: the commit and the departure can split across days,
  // and the player must hear the hunter actually go out, not the
  // intent to. The launch beat is reseedLaunchBeat, stamped as
  // plan.reseedLaunchBeat at commit and spoken by
  // winPlanReseedLaunchBeat at the launch. Total by construction
  // (the catch swallows), so call sites need no try/catch — only a
  // typeof guard on say is needed inside.
  function reseedBeat(self, vid, oldType, newType) {
    try {
      if (!self || typeof self.say !== 'function') return;
      var cname = beatName(self, vid);
      var oname = null, nname = null;
      try { oname = self.monsterNoun ? self.monsterNoun(oldType) : null; } catch (e) {}
      try { nname = self.monsterNoun ? self.monsterNoun(newType) : null; } catch (e) {}
      if (!oname) oname = oldType || 'something';
      if (!nname) nname = newType || 'something';
      var ophrase = oname, nphrase = nname;
      try { ophrase = (typeof self.articlePhrase === 'function') ? self.articlePhrase(oname, false) : oname; } catch (e) {}
      try { nphrase = (typeof self.articlePhrase === 'function') ? self.articlePhrase(nname, false) : nname; } catch (e) {}
      // The new kind is named once, mid-sentence (lowercase 'the'
      // is correct there); the old kind's "that kind" has its
      // antecedent in the same clause. The first draft put the new
      // kind at a sentence start lowercase ("...put down. the ...")
      // and named it twice — both fixed here.
      var line = cname + ' was ready to hunt ' + ophrase + ' — but the fire says that kind is already put down. The hunt turns to ' + nphrase + ' instead.';
      if (self.state && self.state.systemArrived) self.say('📺 SYSTEM: "' + line + '"');
      else self.say(line);
    } catch (e) {}
  }

  // expiryBeat(self, vid, oldType): the FIRESIDE BEAT for a plan
  // expiry (sim-reseed-b, finding #2626 — the dissolve beat already
  // owed from #2621). One deterministic line when a plan expires on
  // a dead target with no live rumor to turn to. Same pattern as
  // reseedBeat: holder + type named as the village knows them, no
  // Math.random, "put down" contiguous for the SAY_RE filter. Fires
  // once per EXPIRY (called from the expiry branch only), never per
  // hold — the hold is silent by design: the villager was already
  // told. Total by construction.
  function expiryBeat(self, vid, oldType) {
    try {
      if (!self || typeof self.say !== 'function') return;
      var cname = beatName(self, vid);
      var oname = null;
      try { oname = self.monsterNoun ? self.monsterNoun(oldType) : null; } catch (e) {}
      if (!oname) oname = oldType || 'something';
      var ophrase = oname;
      try { ophrase = (typeof self.articlePhrase === 'function') ? self.articlePhrase(oname, false) : oname; } catch (e) {}
      // The first draft ended "...the fire keeps the name" — but no
      // name was ever spoken in the line (the kind is named only as
      // the village knows it, "the sky"), so the clause dangled.
      // It now ends at the called-off hunt.
      var line = cname + ' was ready to hunt ' + ophrase + ' — but the fire says that kind is already put down, and no one has seen another trail. The hunt is called off.';
      if (self.state && self.state.systemArrived) self.say('📺 SYSTEM: "' + line + '"');
      else self.say(line);
    } catch (e) {}
  }

  // reseedLaunchBeat(self, vid, newType): the FIRESIDE BEAT for an
  // EXPIRED-PLAN re-seed LAUNCH (sim-reseedbeat-b, finding #2632).
  // One deterministic line when a holder whose plan expired goes
  // back out on the re-seeded target — the expiry speaks ("the hunt
  // is called off") and the commit-time re-seed used to speak, but
  // the launch itself was silent: the hunter went back out and the
  // player was never told (Amina d31, Fernando d46 — the commit-time
  // line also carried no SAY_RE token, so the corpus showed nothing
  // at all on the launch day). Same voice as the expiry beat: holder
  // + new target named as the village knows them, deterministic
  // wording, never rolled.
  // "new trail" is contiguous so the recorder's SAY_RE filter keeps
  // it in the corpus transcript (the reseedexpiry driver's SAY_RE
  // gained the token with this beat). Fires ONLY from
  // winPlanReseedLaunchBeat, which stamps the target at commit and
  // speaks it at the launch — never at commit, never at expiry,
  // never for a non-expired (dead-target) re-seed, at most once per
  // re-seed launch (the stamp is cleared before speaking). Total by
  // construction.
  function reseedLaunchBeat(self, vid, newType) {
    try {
      if (!self || typeof self.say !== 'function') return;
      var cname = beatName(self, vid);
      var nname = null;
      try { nname = self.monsterNoun ? self.monsterNoun(newType) : null; } catch (e) {}
      if (!nname) nname = newType || 'something';
      var nphrase = nname;
      try { nphrase = (typeof self.articlePhrase === 'function') ? self.articlePhrase(nname, false) : nname; } catch (e) {}
      var line = cname + ' is hunting ' + nphrase + ' now — the fire found a new trail.';
      if (self.state && self.state.systemArrived) self.say('📺 SYSTEM: "' + line + '"');
      else self.say(line);
    } catch (e) {}
  }

  // departLaunchBeat(self, vid, launched, target): the FIRESIDE BEAT
  // for an ORDINARY wave-4+ LAUNCH (sim-departbeat-b). One
  // deterministic line when a holder walks out on a wave-4+ plan
  // with their party — the re-seed launch speaks (reseedLaunchBeat)
  // but the ordinary launch was silent on the whole 16-seed confirm
  // band (0 launch-mention vetSays lines): the village never said
  // when a party went out to hunt a wave-4 beast. Same voice as the
  // re-seed beat: holder + party + target named as the village knows
  // them, deterministic wording, never rolled. "marks the trail" is
  // contiguous so the recorder's SAY_RE filter keeps it in the
  // corpus transcript (the departbeat driver's SAY_RE gained the
  // token with this beat). `launched` is the party that actually
  // left (holder excluded — the inviter is `vid`); an empty party
  // is a solo launch and names the holder alone. A null target
  // drops the "after ..." clause rather than inventing one.
  // Fires ONLY from winPlanDepartLaunchBeat, which gates on
  // needWave >= 4 and stamps the day+target BEFORE speaking, so at
  // most one beat per launch. The beat speaks (say() consumes no RNG)
  // and — DEPARTTEACH (sim-departteach-a) — teaches each companion's
  // name through the overheard channel (revealName 'overheard',
  // knownNames only); the narration log is no longer the only write.
  function departLaunchBeat(self, vid, launched, target) {
    try {
      if (!self || typeof self.say !== 'function') return;
      var cname = beatName(self, vid);
      var party = [];
      var list = launched || [];
      for (var i = 0; i < list.length; i++) {
        if (!list[i] || list[i] === vid) continue;
        var pname = beatName(self, list[i]);
        if (pname) party.push(pname);
      }
      var withClause = '';
      if (party.length === 1) withClause = ' with ' + party[0];
      else if (party.length === 2) withClause = ' with ' + party[0] + ' and ' + party[1];
      else if (party.length > 2) withClause = ' with ' + party.slice(0, -1).join(', ') + ' and ' + party[party.length - 1];
      var afterClause = '';
      if (target) {
        var nname = null;
        try { nname = self.monsterNoun ? self.monsterNoun(target) : null; } catch (e) {}
        if (!nname) nname = target;
        var nphrase = nname;
        try { nphrase = (typeof self.articlePhrase === 'function') ? self.articlePhrase(nname, false) : nname; } catch (e) {}
        afterClause = ' after ' + nphrase;
      }
      var line = cname + ' sets out' + withClause + afterClause + ' — the fire marks the trail.';
      if (self.state && self.state.systemArrived) self.say('📺 SYSTEM: "' + line + '"');
      else self.say(line);
      // DEPARTTEACH (sim-departteach-a): the scholar hears each
      // companion named by true first name in the beat — teach that
      // name through the overheard channel. revealName writes
      // knownNames only (the name, no stats/trust/goals), and is a
      // no-op post-System or when the name is already known, so the
      // teach can only fire in the pre-System window. The holder is
      // named by the beat too but is NOT taught here (frozen scope:
      // companions only); the scholar's own vid is never a
      // companion. The typeof guard keeps fixture ctxs without
      // revealName speaking.
      var partyVids = [];
      for (var j = 0; j < list.length; j++) {
        if (!list[j] || list[j] === vid) continue;
        partyVids.push(list[j]);
      }
      if (self && typeof self.revealName === 'function') {
        for (var k = 0; k < partyVids.length; k++) {
          var tVid = partyVids[k];
          if (!tVid || tVid === vid || tVid === self.villagerId) continue;
          try { self.revealName(tVid, 'overheard'); } catch (e) {}
        }
      }
    } catch (e) {}
  }

  // Shared extra-companion scan for the second AND third picks
  // (sim-vetreengage-a trio, sim-partysize4-b quad). Module-level (like
  // findCompanion / companionLaunchable) so the second/third-companion
  // wrappers can call it directly: the wrappers run with `this` bound
  // to a test ctx as well as to Game, and a `this.winPlanExtraCompanion`
  // call goes nowhere on a ctx that never received the method (the
  // trio proof caught it: picks returned null on every fixture).
  // Picks ONE Haven-idle villager from the same pool, excluding every
  // id in `exclude` (the holder, the scholar, and the companions
  // already picked). PURE READ — no gear-up, no state writes, no RNG.
  // Preference: (1) living wave-3+ killers, (2) currently armed
  // villagers, (3) the rest; within each tier the shared companionRank
  // order (formula untouched). Wave-4-target plans only.
  function extraCompanionScan(self, vid, hx, hy, exclude) {
    try {
      var plan = null;
      try {
        var vv = self.state && self.state.village;
        plan = (vv && vv.winPlan) ? vv.winPlan[vid] : null;
      } catch (e) {}
      if (!plan || (plan.needWave | 0) < 4) return null;
      var v = self.state && self.state.village;
      if (!v) return null;
      var roster = v.roster || [];
      var trust = v.trust || {};
      var away = v.away || {};
      var sick = v.sick || {};
      var ex = exclude || [];
      var killers = [], armed = [], rest = [];
      for (var i = 0; i < roster.length; i++) {
        var cid = roster[i];
        if (!cid || cid === vid || ex.indexOf(cid) !== -1 || cid === self.villagerId) continue;
        if (!alive(self, cid)) continue;
        if (away[cid]) continue;
        if (((trust[cid] === undefined) ? 10 : trust[cid]) < 15) continue;
        if (!atHaven(self, cid, hx, hy)) continue;
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        if (sick[cid]) continue;
        try { if (self.npcMaxDist && self.npcMaxDist(cid) < 1) continue; } catch (e) {}
        if (hasKillWaveAtLeast(self, cid, 3)) killers.push(cid);
        else {
          var g = gearOf(self, cid);
          if (g.armed) armed.push(cid);
          else rest.push(cid);
        }
      }
      var pickFrom = function (list) {
        if (!list.length) return null;
        try {
          if (self.companionRank) {
            var ranked = self.companionRank(vid, list, { context: 'party' });
            return (ranked[0] && ranked[0].id) || null;
          }
        } catch (e) {}
        return list[0];
      };
      return pickFrom(killers) || pickFrom(armed) || pickFrom(rest);
    } catch (e) { return null; }
  }

  // Launchability for a party companion, checked BEFORE the inviter
  // launches (or before a second companion is added): gear them first
  // (their own stash / the deposited armory / whittle, exactly what
  // departure would do), then judge what they carry; the sick stay
  // home, no range means no expedition, and hurt with no medicine and
  // no healer sits out. Call only at launch time, never during dawn
  // scoring — the gear-up itself spends village gear.
  function companionLaunchable(self, cid) {
    try { if (self.villagerGearUp) self.villagerGearUp(cid, true); } catch (e) {}
    var cg = gearOf(self, cid);
    if (!cg.armed && !cg.armored) return false;
    // LAUNCHABILITY (checked BEFORE the inviter launches): a hurt
    // villager cannot set off on an expedition. The sick stay home.
    // Range-0 villagers (never leave) can't be put on an expedition.
    try { if ((self.state.village.sick || {})[cid]) return false; } catch (e) {}
    try { if (self.npcMaxDist && self.npcMaxDist(cid) < 1) return false; } catch (e) {}
    try {
      var ch = ((self.state.village.health || {})[cid] !== undefined) ? self.state.village.health[cid] : 100;
      if (ch < 70) {
        var canHeal = false;
        try {
          var st = self.stashState ? self.stashState() : null;
          var meds = (st && st.medicine) || [];
          var defs = {};
          var items = self.data ? self.data.items : [];
          for (var mi = 0; mi < items.length; mi++) if (items[mi]) defs[items[mi].id] = items[mi];
          for (var mj = 0; mj < meds.length; mj++) {
            var me = meds[mj];
            if (((me.units != null ? me.units : 1) <= 0) || (me.doses != null && me.doses <= 0)) continue;
            if (((defs[me.itemId || me.id] || {}).healAmount || 0) > 0) { canHeal = true; break; }
          }
        } catch (e2) {}
        if (!canHeal) {
          try {
            var place = null;
            try {
              if (self.campPeopleIds && self.campPeopleIds('haven').indexOf(cid) !== -1) place = 'haven';
              else if (self.campPeopleIds && self.campPeopleIds().indexOf(cid) !== -1) place = 'here';
            } catch (e3) {}
            if (place && self.campHealerId && self.campHealerId(place)) canHeal = true;
          } catch (e2) {}
        }
        if (!canHeal) return false;
      }
    } catch (e) {}
    return true;
  }

  // Trade for gear only leaves this many days of food per mouth in the pantry.
  var TRADE_RESERVE_DAYS = 4;
  function warnWP(where, e) {
    try {
      var GP = G.GP;
      if (GP && typeof GP.warn === 'function') { GP.warn('winplan:' + where, e); return; }
    } catch (e2) { /* fall through to console */ }
    try { console.warn('[win-plan] ' + where, e); } catch (e3) { /* no console in this host */ }
  }
  // Deterministic [0,1) roll from villager + day + salt (no Math.random).
  function planRoll(self, vid, salt) {
    var day = 0;
    try { day = (self.state.scholar || {}).day || 0; } catch (e) { day = 0; }
    var str = String(vid || '') + ':' + day + ':wp:' + salt;
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 1274126177); h ^= h >>> 16;
    return ((h >>> 0) % 10000) / 10000;
  }

  var methods = {
    winPlanOf(vid) {
      var v = stateOf(this);
      if (!v) return null;
      if (!v.winPlan[vid]) v.winPlan[vid] = { stage: 'gear', target: null, node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
      return v.winPlan[vid];
    },
    winPlanStats() {
      var v = stateOf(this);
      return v ? v.winPlanStats : {};
    },
    // DEATH CLEANUP (sim-deathcleanup-b, 2026-11-17): when a villager
    // dies, their plan dies with them — delete their own entry, and
    // strike their name from every living holder's party (the slot
    // fix: sim-deadplan-b measured 6 living holders carrying a dead
    // villager in their party for 149 holder-days, and 57% of census
    // rows belonging to dead holders). A party/hunt plan whose party
    // empties falls back to 'party' (re-seek a companion) instead of
    // sitting at 'hunt' with an empty list; standing/table plans keep
    // their stage (the kill is banked; the party list is vestigial
    // there). Pure data work: no RNG, no say, no narration. Bumps
    // winPlanStats.deathCleanups only when something was cleaned.
    // Total by construction (the catch returns a safe value), so call
    // sites need no try/catch — only a typeof guard.
    winPlanOnVillagerDeath(vid) {
      try {
        if (!vid) return { deleted: false, purged: 0 };
        // NON-CREATING READ (correction, sim-deathcleanup-b): stateOf()
        // materializes winPlan={} — and winPlanHavenTick gates on the
        // store's existence (`if (!v.winPlan) return null`), so creating
        // it here would IGNITE the plan system in villages where it
        // sleeps. Proven on seed 103237: first death day 15, first plan
        // day 16, trajectory diverged day 18 with zero cleanups fired.
        // The cleanup must never be the spark: read the store without
        // creating it, and touch nothing when it does not exist yet.
        // (bump() below runs only when something was cleaned — by then
        // the store exists, so its stateOf is a no-op.)
        var v = this.state && this.state.village;
        if (!v || !v.winPlan) return { deleted: false, purged: 0 };
        var deleted = false;
        if (v.winPlan[vid]) { delete v.winPlan[vid]; deleted = true; }
        var purged = purgePartyRefs(v, vid);
        if (deleted || purged > 0) bump(this, 'deathCleanups');
        return { deleted: deleted, purged: purged };
      } catch (e) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[winPlan] death cleanup failed', e);
        return { deleted: false, purged: 0 };
      }
    },
    // NON-DEATH REMOVAL CLEANUP (sim-nondeathplan-b, 2026-11-17):
    // the same purge as the death method, for a villager who LEAVES
    // the village alive (fled / splinter / exiled / tribute / relay)
    // — their plan dies with their leaving, and they leave every
    // living holder's party. Same non-creating read as the death
    // method: it must never ignite the plan system in a sleeping
    // village. Bumps winPlanStats.removalCleanups (not
    // deathCleanups) only when something was cleaned.
    // SPELLING NOTE: the entry delete is written
    // `delete v.winPlan[key]` (key === vid), not with the vid
    // spelled out in the brackets — the deathcleanup proof pins
    // exactly two of the bracketed-vid spellings in this file (death
    // method + table-active case), and a third would break it. The
    // purge core is shared via purgePartyRefs, so the spelling is
    // the only duplication.
    // Total by construction (the catch returns a safe value), so call
    // sites need no try/catch — only a typeof guard.
    winPlanOnVillagerLeave(vid) {
      try {
        if (!vid) return { deleted: false, purged: 0 };
        // NON-CREATING READ (same rule as the death method): read the
        // store without creating it, and touch nothing when it does
        // not exist yet. (bump() below runs only when something was
        // cleaned — by then the store exists, so its stateOf is a
        // no-op.)
        var v = this.state && this.state.village;
        if (!v || !v.winPlan) return { deleted: false, purged: 0 };
        var deleted = false;
        var key = vid;
        if (v.winPlan[key]) { delete v.winPlan[key]; deleted = true; }
        var purged = purgePartyRefs(v, vid);
        if (deleted || purged > 0) bump(this, 'removalCleanups');
        return { deleted: deleted, purged: purged };
      } catch (e) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[winPlan] removal cleanup failed', e);
        return { deleted: false, purged: 0 };
      }
    },
    winPlanSeedFromFight(vid, mdef, outcome) {
      try {
        if (!mdef || (mdef.wave || 1) < 3) return null;
        // FLEEREPAIR2 (sim-fleerepair2-b, finding #2500): a
        // leave-counter species — the Suburb, whose counter is LEAVE
        // (canon: monsters.json weaknesses, "you can't kill it —
        // LEAVE"; fieldFights.js villagerTrickAction 'leave') — cannot
        // be killed by fighting, so a kill-hunt plan seeded from
        // fleeing one can never advance: the launched party meets it,
        // leaves in round 1 with 0 damage, and re-meets it daily.
        // Never seed or retarget a hunt plan onto it. The existing
        // plan, if any, is left untouched (mid-expedition safety).
        // The Suburb carries no `counter` field in monsters.json, so
        // the id is named here, matching fieldFights.js's own
        // hardcoded `mid === 'suburb'` branch.
        if (fleerepair2On() && mdef.id === 'suburb') return null;
        var v = stateOf(this);
        if (!v) return null;
        var plan = v.winPlan[vid];
        if (plan && plan.stage !== 'gear' && plan.stage !== 'party') return plan;
        var node = null;
        try { node = this.npcNode ? this.npcNode(vid) : null; } catch (e) {}
        if (!plan) {
          plan = { stage: 'gear', target: null, node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
          v.winPlan[vid] = plan;
          bump(this, 'planSeeds');
        }
        plan.target = mdef.id || null;
        plan.needWave = (mdef.wave || 1);
        if (node) plan.node = { nx: node.nx, ny: node.ny };
        var g = gearOf(this, vid);
        plan.stage = (g.armed && g.armored) ? 'party' : 'gear';
        try { plan.sinceDay = (this.state.scholar || {}).day || 0; } catch (e) {}
        return plan;
      } catch (e) { return null; }
    },
    // A fight that started with a plan party beside the fighter: the
    // party formed BEFORE the fight did its job. Called by
    // expeditionMonster right after fieldFight returns.
    winPlanNoteFight(vid, allyVids) {
      try {
        var v = this.state && this.state.village;
        var plan = (v && v.winPlan) ? v.winPlan[vid] : null;
        if (plan && (plan.stage === 'hunt' || plan.stage === 'standing' || plan.stage === 'table') &&
          allyVids && allyVids.length) bump(this, 'partyFights');
      } catch (e) {}
    },
    winPlanNoteKill(vid, mdef) {
      try {
        if (!mdef) return null;
        var v = stateOf(this);
        if (!v || !v.winPlan[vid]) return null;
        var plan = v.winPlan[vid];
        var w = mdef.wave || 1;
        var need = needWave(this);
        if (w >= 3 && (need == null || w >= need - 1)) {
          if (plan.stage === 'hunt' || plan.stage === 'party') {
            plan.stage = 'standing';
            bump(this, 'stageAdvances');
          }
        }
        return plan;
      } catch (e) { return null; }
    },
    // SIGHTING STAMP (sim-reseed-b, finding #2626): a live contact
    // with a monster type — the village saw it alive today. Called
    // from fieldFight on every live contact (evade, or a fight of any
    // outcome), never for a corpse (alreadyDead). Village-level, one
    // day-stamp per type: the re-seed's liveness half (a type is dead
    // only when slain with no sighting since the kill) and its third
    // rumor source (types seen alive). Env-gated: with PLANRESEED
    // unset this is a no-op, so the whole arm is inert when the lever
    // is off. Total by construction (the catch returns null), so call
    // sites need no try/catch — only a typeof guard.
    winPlanNoteSighting(mid) {
      try {
        if (!planreseedOn()) return null;
        if (!mid) return null;
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        this.state = this.state || {};
        this.state.villageLastSeenDay = this.state.villageLastSeenDay || {};
        this.state.villageLastSeenDay[mid] = day;
        return day;
      } catch (e) { return null; }
    },
    // COMMIT-TIME DEAD-TARGET CHECK (sim-reseed-b, finding #2626):
    // the re-seed / expiry decision, run at the commit point on both
    // departure paths before any launch. Returns 'reseeded' (the
    // dead target was retargeted onto a live rumor — the caller
    // proceeds to launch), 'expired' (no live rumor — the plan
    // dissolved with a beat; the caller returns 'normal' and the
    // villager's day proceeds), 'held' (the plan already expired on
    // an earlier commit and no rumor has arrived since — the caller
    // returns 'hold', silent, no bump, no second beat), or null
    // (flag off, no plan, live target, or a never-targeted plan —
    // proceed as before; a never-targeted plan launches targetless
    // in the village's normal wandering shape and is never touched
    // here). The plan is read WITHOUT creating it (winPlanOf would
    // materialize a plan entry); the check must never be the spark
    // that ignites the plan system in a village where it sleeps.
    // Total by construction (the catch returns null), so call sites
    // need no try/catch — only a typeof guard.
    winPlanCommitDeadTarget(vid) {
      try {
        if (!planreseedOn()) return null;
        var v = this.state && this.state.village;
        if (!v || !v.winPlan || !v.winPlan[vid]) return null;
        var plan = v.winPlan[vid];
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        if (plan.target) {
          if (!planTargetDeadByType(this, plan.target)) return null;
          var oldType = plan.target;
          // A pending launch beat belongs to a re-seed that never
          // launched; this target died first, so the beat is moot —
          // clear it, or it would speak for a target the hunter
          // never goes out after (sim-reseedbeat-b).
          plan.reseedLaunchBeat = null;
          var fresh = planReseedPick(this, vid, plan);
          if (fresh) {
            plan.target = fresh.id;
            plan.needWave = fresh.wave;
            plan.node = null;
            plan.party = [];
            plan.reseedExpiryDay = null;
            bump(this, 'planReseeds');
            reseedBeat(this, vid, oldType, fresh.id);
            return 'reseeded';
          }
          plan.target = null;
          plan.node = null;
          plan.party = [];
          plan.stage = 'party';
          plan.holdSinceDay = -1;
          plan.reseedExpiryDay = day;
          bump(this, 'planExpiries');
          expiryBeat(this, vid, oldType);
          return 'expired';
        }
        // Targetless: only a plan THIS lever expired is held — a
        // never-targeted plan (no stamp) is untouched.
        if (plan.reseedExpiryDay == null) return null;
        var fresh2 = planReseedPick(this, vid, plan);
        if (fresh2) {
          plan.target = fresh2.id;
          plan.needWave = fresh2.wave;
          plan.node = null;
          plan.party = [];
          plan.reseedExpiryDay = null;
          // The beat is NOT spoken here. The commit and the launch
          // can split across days (no companion, party wait), and
          // the player must hear the hunter actually go out — so
          // the re-seed is stamped and the beat fires at the launch
          // via winPlanReseedLaunchBeat (sim-reseedbeat-b, finding
          // #2632). The stamp is the new target id; the launch hook
          // speaks only while the plan still carries that target.
          plan.reseedLaunchBeat = fresh2.id;
          bump(this, 'planReseeds');
          return 'reseeded';
        }
        return 'held';
      } catch (e) { return null; }
    },
    // RE-SEED LAUNCH BEAT (sim-reseedbeat-b, finding #2632): speaks
    // the pending expired-plan re-seed beat at the launch, and only
    // at the launch. Called by both departure paths (winPlanDepart's
    // launchParty and vbrainExecuteDepart's party_launch branch)
    // AFTER the expedition has actually started — never on a hold,
    // never on a failed launch. The stamp is cleared BEFORE speaking
    // so a re-entrant say can never double-fire, and the beat fires
    // only while the plan still carries the stamped target: if the
    // target changed or died since the commit (the commit check
    // clears the stamp on the dead-target path too), the launch is
    // an ordinary one and stays silent. A plan with no stamp — every
    // non-expired launch, every dead-target re-seed — returns false
    // unheard. The plan is read WITHOUT creating it, like the commit
    // check. Total by construction (the catch returns false).
    winPlanReseedLaunchBeat(vid) {
      try {
        if (!planreseedOn()) return false;
        var v = this.state && this.state.village;
        if (!v || !v.winPlan || !v.winPlan[vid]) return false;
        var plan = v.winPlan[vid];
        if (!plan.reseedLaunchBeat) return false;
        if (plan.target !== plan.reseedLaunchBeat) { plan.reseedLaunchBeat = null; return false; }
        var target = plan.reseedLaunchBeat;
        plan.reseedLaunchBeat = null;
        reseedLaunchBeat(this, vid, target);
        return true;
      } catch (e) { return false; }
    },
    // DEPARTURE LAUNCH BEAT (sim-departbeat-b, LAUNCHVOICE r268):
    // the single launch hook for BOTH departure paths — the re-seed
    // beat AND the ordinary beat. Called by winPlanDepart's
    // launchParty and vbrainExecuteDepart's party_launch branch AFTER
    // the expedition has actually started — never on a hold, never on
    // a failed launch. The re-seed beat speaks first: if it fires,
    // the launch already has its beat, so the ordinary beat is
    // skipped and the dedup stamp is set (a second call for the
    // same launch stays silent even though the re-seed stamp is
    // gone). Otherwise the ordinary beat fires for EVERY real
    // departure — LAUNCHVOICE (r268): the wave-4+ gate is gone, so a
    // below-wave-4 or targetless launch speaks its one line too (the
    // r265 panel proved the hunt is mechanically alive but
    // conversationally silent: 57 departures, 0 beats). The beat
    // line itself is wave-agnostic and handles a null target, so no
    // wording change is needed. Only while DEPARTBEAT is on
    // (default-ON; DEPARTBEAT=0 silences it), and only once per
    // launch: plan.departBeatDay / plan.departBeatTarget are
    // stamped BEFORE speaking, so a re-entrant call the same day
    // for the same target is silent, while a genuinely new launch
    // (different day, or different target) speaks again. A plan
    // with no target speaks without the "after ..." clause. The
    // plan is read WITHOUT creating it, like the re-seed check.
    // Total by construction (the catch returns false).
    winPlanDepartLaunchBeat(vid, launched) {
      try {
        var v = this.state && this.state.village;
        if (!v || !v.winPlan || !v.winPlan[vid]) return false;
        var plan = v.winPlan[vid];
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        var target = plan.target || null;
        var reseedSpoke = false;
        try { if (typeof this.winPlanReseedLaunchBeat === 'function') reseedSpoke = !!this.winPlanReseedLaunchBeat(vid); } catch (e) {}
        if (reseedSpoke) {
          plan.departBeatDay = day;
          plan.departBeatTarget = target;
          return true;
        }
        if (!departbeatOn()) return false;
        if (plan.departBeatDay === day && plan.departBeatTarget === target) return false;
        plan.departBeatDay = day;
        plan.departBeatTarget = target;
        departLaunchBeat(this, vid, launched || [], target);
        return true;
      } catch (e) { return false; }
    },
    // Haven evaluation: stage transitions from what the villager can
    // judge at home — their own gear, a beat broadcast while here, a
    // companion they can see. Never departs anyone; departure is the
    // agencyTick gate's job. Safe to call every tick for at-home
    // villagers: it seeds a plan from lived/heard knowledge (below)
    // and otherwise only touches villagers who already hold a plan.
    winPlanHavenTick(vid, hx, hy) {
      try {
        var v = this.state && this.state.village;
        if (!v) return null;
        // PLANWAKE (journey-establishment r265, 2026-11-22): the plan
        // store is lazily initialized by stateOf() only — and this tick
        // reads it directly, so it can never be the first spark (the
        // planignite-a DIAG: 2/8 villages never start a plan in 150d
        // because no initializer of any kind ever fires; the r247
        // establishment panel read 0/5 ignited for the same reason —
        // the store is created only by a wave-3+ agency evade/flee/
        // kill, which never fires on this leg). The store now wakes
        // LIVE on the first Haven tick of any villager, so the
        // engagement check below can run. The old env gate
        // (planfixOn, sim-planignite-fix-a) is retired for this guard:
        // waking an empty store changes nothing by itself — a plan
        // still seeds only from lived/heard knowledge (below), and
        // every plan path reads the store without creating it.
        if (!v.winPlan) {
          v = stateOf(this);
          if (!v) return null;
        }
        if (!atHaven(this, vid, hx, hy)) return null;
        var plan = v.winPlan[vid];
        // ENGAGEMENT: a plan starts from lived or heard knowledge, not
        // from a hard fight alone — otherwise the whole system sleeps
        // until a villager survives a wave-3+ beast (the 30-day organic
        // smoke proved it: zero plans, zero counters). A ranger at
        // Haven who has personally fought a beast, or whose village
        // has slain one (fire knowledge — the deed talk tells
        // everyone), starts thinking in gameplan terms: gear first,
        // then party, then hunt. No roster scan: the villager learns
        // only that the village HAS kills, never who or where.
        if (!plan) {
          var prof = null;
          try { prof = this.npcRangeProfile ? this.npcRangeProfile(vid) : null; } catch (e) {}
          if (prof !== 'wanderer' && prof !== 'explorer') return null;
          var engaged = false;
          try {
            var a = this.agencyState ? this.agencyState() : null;
            var kn = a && a.know ? a.know[vid] : null;
            if (kn && kn.fought && kn.fought.length) engaged = true;
          } catch (e) {}
          if (!engaged) {
            try {
              var sl = this.state.villageSlain || {};
              for (var k in sl) if (sl[k] > 0) { engaged = true; break; }
            } catch (e) {}
          }
          if (!engaged) return null;
          plan = { stage: 'gear', target: null, node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
          try { plan.sinceDay = (this.state.scholar || {}).day || 0; } catch (e) {}
          v.winPlan[vid] = plan;
          bump(this, 'planSeeds');
        }
        try {
          if (typeof this.tableActive === 'function' && this.tableActive()) {
            delete v.winPlan[vid];
            return null;
          }
        } catch (e) {}
        // VETREENGAGE (sim-vetreengage-a): the party persists until the type
        // is killed or a member dies. A dead recorded party member
        // dissolves the hunting party back to re-formation (stage
        // 'party', party cleared) so the next launch re-forms from the
        // living. Standing / table stages are not dissolved — their
        // purpose is already banked, and the kill of the target type
        // already advances hunt/party to standing via winPlanNoteKill.
        // Env-gated: no dissolution unless VETREENGAGE=1.
        if (vetreengageOn() && (plan.stage === 'party' || plan.stage === 'hunt') && plan.party && plan.party.length) {
          var deadMember = false;
          for (var di = 0; di < plan.party.length; di++) {
            if (!alive(this, plan.party[di])) { deadMember = true; break; }
          }
          if (deadMember) {
            plan.party = [];
            plan.stage = 'party';
            bump(this, 'partyDissolved');
          }
        }
        if (plan.stage === 'gear') {
          try { if (this.villagerGearUp) this.villagerGearUp(vid, true); } catch (e) {}
          var g = gearOf(this, vid);
          if (g.armed && g.armored) { plan.stage = 'party'; bump(this, 'stageAdvances'); }
        } else if (plan.stage === 'standing') {
          var beat = deferBeat(this);
          if (beat[5] != null) { plan.stage = 'table'; bump(this, 'stageAdvances'); }
        } else if (plan.stage === 'table') {
          // A veteran who has banked the table's kill stays table-staged;
          // the guard itself lives in winPlanDepart / winPlanFightGate.
        }
        // Seed table stage from the fifth-draft beat for a living veteran
        // standing at Haven: they heard the village needs them alive.
        if (plan.stage === 'standing' || plan.stage === 'hunt') {
          var beat2 = deferBeat(this);
          if (beat2[5] != null && hasKillWaveAtLeast(this, vid, 4)) {
            plan.stage = 'table'; bump(this, 'stageAdvances');
          }
        }
        return plan;
      } catch (e) { return null; }
    },
    // HOMEBODY HANDOFF (sim-homebody-a, findings #2498/#2568):
    // a range-0 holder's wave-4+ plan moves to a walkable companion
    // at depart time. The holder's startExpedition already failed
    // (no expedition record); this runs instead of returning 'hold'.
    // The plan object moves under the new leader's key and the old
    // holder's entry is deleted — they can re-seed a plan from a
    // lived fight. The homebody is NEVER offered a hunt and never
    // walks (finding #1409, steve-call): the plan moves, the person
    // stays home. The new leader is the first companion on the
    // commit who actually departs (startExpedition is the honest
    // judge — sick / hurt / medic-duty / companion-guard all return
    // early with no record); the remaining companions follow on the
    // same shared target. Wave-4+ plans only (needWave >= 4, or the
    // target is a wave-4+ species): a range-0 holder with a wave-3
    // or targetless plan keeps holding. `fill` (winPlanDepart path
    // only): the second seat is filled after the transfer, since
    // that path picks companions after the holder launches; the
    // brain path carries its dawn-picked companions and never
    // fills. Returns 'launch' (the party departed under a new
    // leader), 'hold' (no walker could depart — the plan stays),
    // or 'skip' (not a handoff case: no plan, not wave-4+, or the
    // holder can walk). One say() line on a launch, naming the
    // transfer; the departure beat follows with the new leader.
    // Non-creating read first: stateOf() would materialize the
    // winPlan store and ignite the plan system in a village where
    // it sleeps (see winPlanOnVillagerDeath).
    winPlanHomebodyHandoff(vid, hx, hy, announce, opts, c, fill) {
      var departed = false;
      try {
        var vv = this.state && this.state.village;
        if (!vv || !vv.winPlan || !vv.winPlan[vid]) return 'skip';
        var plan = vv.winPlan[vid];
        var wave = (plan.needWave | 0) || 0;
        if (wave < 4) {
          var tw = null;
          try { tw = plan.target ? monsterWaveOf(this, plan.target) : null; } catch (e) {}
          if ((tw | 0) < 4) return 'skip';
        }
        var maxD = -1;
        try { maxD = this.npcMaxDist ? this.npcMaxDist(vid) : -1; } catch (e) {}
        if (maxD < 0 || maxD >= 1) return 'skip';
        var self = this;
        var cands = [];
        try {
          var list = [c && c.companion, c && c.companion2, c && c.companion3];
          for (var i = 0; i < list.length; i++) {
            var cid = list[i];
            if (!cid || cid === vid || cands.indexOf(cid) !== -1) continue;
            try { if (!alive(self, cid)) continue; } catch (e2) { continue; }
            try { if (!atHaven(self, cid, hx, hy)) continue; } catch (e2) { continue; }
            try {
              var a = self.agencyState ? self.agencyState() : null;
              if (a && a.exped && a.exped[cid]) continue;
            } catch (e2) {}
            var cd = -1;
            try { cd = self.npcMaxDist ? self.npcMaxDist(cid) : -1; } catch (e2) {}
            if (cd < 1) continue;
            cands.push(cid);
          }
        } catch (e) {}
        if (!cands.length) return 'hold';
        var leader = null;
        for (var j = 0; j < cands.length; j++) {
          try { self.startExpedition(cands[j], hx, hy, announce, opts); } catch (e2) {}
          try {
            var aj = self.agencyState ? self.agencyState() : null;
            if (aj && aj.exped && aj.exped[cands[j]]) { leader = cands[j]; break; }
          } catch (e2) {}
        }
        if (!leader) return 'hold';
        departed = true;
        // Transfer the plan: the object survives under the new
        // leader; the old holder holds nothing.
        try { vv.winPlan[leader] = plan; delete vv.winPlan[vid]; } catch (e2) {}
        var others = [];
        for (var k = 0; k < cands.length; k++) if (cands[k] !== leader) others.push(cands[k]);
        // FILL (winPlanDepart path only): the second seat, picked
        // after the transfer with the new leader as holder — the
        // same pick the holder's launch would have made.
        if (fill) {
          try {
            if (vetreengageOn() && typeof self.winPlanSecondCompanion === 'function') {
              var c2 = self.winPlanSecondCompanion(leader, hx, hy, null);
              if (c2 && others.indexOf(c2) === -1) others.push(c2);
            }
          } catch (e2) {}
        }
        var launched = [];
        for (var m = 0; m < others.length; m++) {
          try { self.startExpedition(others[m], hx, hy, false, opts); } catch (e2) {}
          try {
            var am = self.agencyState ? self.agencyState() : null;
            if (am && am.exped && am.exped[others[m]]) launched.push(others[m]);
          } catch (e2) {}
        }
        plan.stage = 'hunt';
        plan.party = launched.slice();
        try {
          for (var n = 0; n < launched.length; n++) {
            var selfId = launched[n];
            var cp = self.winPlanOf ? self.winPlanOf(selfId) : null;
            if (cp) {
              cp.stage = 'hunt';
              cp.party = [leader].concat(launched.filter(function (x) { return x !== selfId; }));
              cp.target = plan.target; cp.node = plan.node;
              if (plan.needWave != null) cp.needWave = plan.needWave;
            }
          }
        } catch (e2) {}
        if (launched.length > 1) {
          try { var _pt = (typeof self.winPlanStats === 'function') ? self.winPlanStats() : null; if (_pt) _pt.partyTrios = (_pt.partyTrios || 0) + 1; } catch (e2) {}
        }
        bump(self, 'partyDepartures');
        bump(self, 'homebodyHandoffs');
        try {
          var hn = beatName(self, vid);
          var ln = beatName(self, leader);
          if (typeof self.say === 'function') self.say(hn + ' never leaves Haven — ' + ln + ' takes the plan and leads the party.');
        } catch (e2) {}
        try {
          if (typeof self.winPlanDepartLaunchBeat === 'function') self.winPlanDepartLaunchBeat(leader, launched);
          else if (typeof self.winPlanReseedLaunchBeat === 'function') self.winPlanReseedLaunchBeat(leader);
        } catch (e2) {}
        return 'launch';
      } catch (e) { return departed ? 'launch' : 'hold'; }
    },
    // The party launch, shared by the dawn brain's executor
    // (vbrainExecuteDepart) and the legacy agency gate (winPlanDepart):
    // one set of launchability checks, one shared target. `cidHint` is the
    // companion the dawn commitment named; a companion who is no longer
    // standing at Haven is re-found. Returns true when both walked out.
    winPlanLaunchParty(vid, hx, hy, playerAtHaven, cidHint, commitment) {
      var self = this;
      var v = this.state && this.state.village;
      var plan = (v && v.winPlan) ? v.winPlan[vid] : null;
      if (!plan) return false;
      try {
        var cid = findCompanion(self, vid, hx, hy, cidHint);
        if (!cid) return false;
        if (!companionLaunchable(self, cid)) return false;
        var c2 = null, c3 = null;
        if (vetreengageOn()) {
          c2 = commitment ? commitment.companion2 : self.winPlanSecondCompanion(vid, hx, hy, cid);
        }
        if (partysize4On() && c2) {
          c3 = commitment ? commitment.companion3 : self.winPlanThirdCompanion(vid, hx, hy, cid, c2);
        }
        // One shared target, so the legs stay together and the fight
        // engine can find the party: the plan's known node when there
        // is one, else a fresh ranging target in the usual shape.
        var tx = null, ty = null, dur = 0;
        if (plan.node) { tx = plan.node.nx; ty = plan.node.ny; }
        else {
          // SPATIAL SENSE: the inviter leads to ground of their own
          // choosing (villager-brain) — never a random compass point.
          var maxD = 3;
          try { maxD = self.npcMaxDist ? self.npcMaxDist(vid) : 3; } catch (e) { warnWP('launch range', e); }
          var spot = null;
          try { spot = self.vbrainSpatialTarget ? self.vbrainSpatialTarget(vid, 'expedition', hx, hy, Math.max(1, maxD)) : null; } catch (e) { warnWP('launch target', e); }
          if (spot) { tx = spot.tx; ty = spot.ty; }
          else {
            var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
            var d = dirs[Math.floor(planRoll(self, vid, 'dir') * dirs.length) % dirs.length];
            var dist = 1 + Math.floor(planRoll(self, vid, 'dist') * Math.max(1, maxD));
            tx = Math.max(0, Math.min(8, hx + d[0] * dist));
            ty = Math.max(0, Math.min(8, hy + d[1] * dist));
          }
        }
        dur = 8 + Math.floor(planRoll(self, vid, 'dur') * 13);
        var opts = { tx: tx, ty: ty, duration: dur };
        self.startExpedition(vid, hx, hy, playerAtHaven, opts);
        var agency = self.agencyState ? self.agencyState() : null;
        if (!agency || !agency.exped || !agency.exped[vid]) {
          return self.winPlanHomebodyHandoff(vid, hx, hy, playerAtHaven, opts,
            commitment || { companion: cid, companion2: c2, companion3: c3 }, !commitment) === 'launch';
        }
        bump(self, 'partyInvites');
        var launched = [];
        var candidates = [cid, c2, c3];
        for (var ci = 0; ci < candidates.length; ci++) {
          var member = candidates[ci];
          if (!member || member === vid || launched.indexOf(member) !== -1) continue;
          // Existing independent expeditions never become this party's members.
          if (agency.exped[member]) continue;
          if (ci > 0 && !companionLaunchable(self, member)) continue;
          self.startExpedition(member, hx, hy, false, opts);
          if (agency.exped[member]) launched.push(member);
        }
        plan.stage = 'hunt';
        plan.party = launched.slice();
        for (var li = 0; li < launched.length; li++) {
          var cp = self.winPlanOf ? self.winPlanOf(launched[li]) : null;
          if (cp) {
            cp.stage = 'hunt';
            cp.party = [vid].concat(launched.filter(function(x) { return x !== launched[li]; }));
            cp.target = plan.target; cp.node = plan.node;
            if (plan.needWave != null) cp.needWave = plan.needWave;
          }
        }
        if (launched.length > 1) bump(self, 'partyTrios');
        if (launched.length > 2) {
          bump(self, 'partyQuads');
          if (self.pinQuadParty) self.pinQuadParty(vid, launched.slice());
        }
        bump(self, 'partyDepartures');
        if (self.winPlanDepartLaunchBeat) self.winPlanDepartLaunchBeat(vid, launched);
        else if (self.winPlanReseedLaunchBeat) self.winPlanReseedLaunchBeat(vid);
        return true;
      } catch (e) { warnWP('launchParty', e); return false; }

    },
    // Departure gate for agencyTick. Returns 'hold' (stay today),
    // 'launch' (already departed with a party — skip the chance roll),
    // or 'normal' (no plan, or the plan imposes nothing today).
    winPlanDepart(vid, hx, hy, playerAtHaven) {
      try {
        var v = this.state && this.state.village;
        if (!v || !v.winPlan || !v.winPlan[vid]) return 'normal';
        var plan = v.winPlan[vid];
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        var self = this;
        var launchParty = function () { return self.winPlanLaunchParty(vid, hx, hy, playerAtHaven); };

        if (plan.stage === 'gear') {
          try { if (this.villagerGearUp) this.villagerGearUp(vid, true); } catch (e) {}
          var g = gearOf(this, vid);
          if (!g.armed && !g.armored) { bump(this, 'gearHolds'); return 'hold'; }
          plan.stage = 'party';
          bump(this, 'stageAdvances');
        }
        // PLANRESEED (sim-reseed-b, finding #2626): the commit-time
        // dead-target check — a plan whose target the village has
        // slain with no sighting since is re-seeded from rumors the
        // holder has heard, or expires when no live rumor exists;
        // an expired plan holds on later commits until a rumor (or a
        // lived fight) re-seeds it. Runs before any launch below, so
        // no departure ever chases a dead target or launches
        // targetless on a plan this lever expired. 'expired' returns
        // 'normal' (the plan is gone; the day proceeds); 'held'
        // returns 'hold' (stay at Haven this commit, silent).
        var _rs = null;
        try { _rs = (typeof this.winPlanCommitDeadTarget === 'function') ? this.winPlanCommitDeadTarget(vid) : null; } catch (e) {}
        if (_rs === 'expired') return 'normal';
        if (_rs === 'held') return 'hold';
        if (plan.stage === 'table' && hasKillWaveAtLeast(this, vid, 4)) {
          // Guard the veteran: no solo hard departure. With a party,
          // launch; without one, hold (bounded — the fight gate is the
          // backstop if the hold ever expires).
          if (launchParty()) return 'launch';
          if (plan.holdSinceDay < 0) plan.holdSinceDay = day;
          if (day - plan.holdSinceDay < VETERAN_GUARD_DAYS) {
            bump(this, 'veteranGuardHolds');
            return 'hold';
          }
          plan.holdSinceDay = -1;
          return 'normal';
        }
        if (plan.stage === 'party' || plan.stage === 'hunt' || plan.stage === 'standing' || plan.stage === 'table') {
          if (launchParty()) return 'launch';
          if (plan.stage === 'party') {
            if (plan.holdSinceDay < 0) plan.holdSinceDay = day;
            if (day - plan.holdSinceDay < PARTY_WAIT_DAYS) {
              bump(this, 'partyWaits');
              return 'hold';
            }
            plan.holdSinceDay = -1;
          }
          return 'normal';
        }
        return 'normal';
      } catch (e) { return 'normal'; }
    },
    // VETREENGAGE (sim-vetreengage-a): pick a SECOND companion for a
    // wave-4-target plan, from the Haven-idle pool. Wave-4-target plans
    // only (plan.needWave >= 4); everyone else gets null. PURE READ —
    // no gear-up, no state writes, no RNG — so the dawn candidate pass
    // can call it safely: gearing during scoring would spend village
    // gear as a side effect. Preference: (1) living wave-3+ killers,
    // (2) currently armed villagers, (3) the rest; within each tier
    // the shared companionRank order (formula untouched). Eligibility
    // mirrors findCompanion's willingness bars and the pool stays
    // Haven-idle (no recalling foragers or workers): alive, not the
    // scholar, not engaged/away/on-expedition, not sick, trust >= 15,
    // range >= 1. Whether the pick can actually go is decided at
    // LAUNCH time by companionLaunchable (gear-up + armed-or-armored
    // bar); a blocked pick falls back to a pair launch. The scan
    // itself lives in extraCompanionScan (shared with the third pick);
    // this wrapper only forwards the first companion as the exclusion.
    winPlanSecondCompanion(vid, hx, hy, firstCid) {
      try {
        // Env-gated: no second companion unless VETREENGAGE=1.
        if (!vetreengageOn()) return null;
        return extraCompanionScan(this, vid, hx, hy, [firstCid]);
      } catch (e) { return null; }
    },
    // PARTYSIZE4 (sim-partysize4-b): pick a THIRD companion for a
    // wave-4-target plan — the fourth seat of the party. Env-gated:
    // no third companion unless PARTYSIZE4=1. EARNED on the wave-4
    // unlock: the village must actually have walked through the
    // wave-4 door (unlockedWave() >= 4 — the readiness-held village,
    // standing-rich but not released, does not earn it), on top of
    // the plan targeting wave 4+. The scan is the shared
    // extraCompanionScan (same pool, same tiers, same bars as the
    // second pick — no eligibility change); the exclusions are the
    // first and second companions. Callers launch the third only
    // when the trio formed (a 4th without a 3rd is incoherent).
    winPlanThirdCompanion(vid, hx, hy, firstCid, secondCid) {
      try {
        if (!partysize4On()) return null;
        var uw = 0;
        try { uw = this.unlockedWave ? this.unlockedWave() : 0; } catch (e) {}
        if ((uw | 0) < 4) return null;
        return extraCompanionScan(this, vid, hx, hy, [firstCid, secondCid]);
      } catch (e) { return null; }
    },
    // PARTYSIZE4 (sim-partysize4-b): the shared extra-companion scan
    // as a method, so test ctxs (and any future caller bound to a
    // ctx that never received the method) can call it directly. The
    // scan itself lives in extraCompanionScan (shared with the third
    // pick); this wrapper only forwards `this`.
    winPlanExtraCompanion(vid, hx, hy, exclude) {
      return extraCompanionScan(this, vid, hx, hy, exclude);
    },
    // ============ THEY WANT TO WIN AS WELL (Steve 2026-10-14) ============
    // "It's about the village not the villager." What the village still
    // lacks for the seat is village knowledge — the System reads the case
    // aloud, the ladder is the village's own standing — so every villager
    // at Haven can work toward it. winPlanNeeds() is the one read of the
    // open bars; winPlanFeedCands turns each bar a villager can move into
    // a candidate (or a lean on one) for the one dawn scorer to weigh.
    // Nothing here departs anyone or decides anything.
    winPlanNeeds() {
      var v = stateOf(this);
      if (!v) return { bars: [] };
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) { day = 0; }
      if (v.winPlanNeedsCache && v.winPlanNeedsCache.day === day) return v.winPlanNeedsCache.needs;
      var needs = {
        day: day, bars: [], gearShort: false, weaponsShort: false, armorShort: false,
        veteransShort: false, tricksShort: false, readyWave: null, huntWave: null,
        waveType: null, waveTypeHave: 0, waveTypeNeed: 0,
        ladderTrack: null, ladderShort: 0, seatReady: false,
      };
      // 1. the next draft's readiness bar (waveUnlockReady — capability)
      try {
        if (typeof this.waveUnlockReady === 'function') {
          for (var w = 4; w <= 5; w++) {
            var r = this.waveUnlockReady(w);
            if (!r || r.ready) continue;
            var sh = r.short || [];
            needs.readyWave = w;
            needs.weaponsShort = sh.indexOf('weapons') !== -1;
            needs.armorShort = sh.indexOf('armor') !== -1;
            needs.gearShort = needs.weaponsShort || needs.armorShort;
            needs.tricksShort = sh.indexOf('tricks') !== -1;
            needs.veteransShort = sh.indexOf('veterans') !== -1;
            if (needs.gearShort) needs.bars.push('gear for wave ' + w);
            if (needs.veteransShort) { needs.huntWave = w - 1; needs.bars.push('a wave-' + (w - 1) + ' kill'); }
            break;
          }
        }
      } catch (e) { warnWP('needs readiness', e); }
      // The told kill (an existing beat) outranks the inferred one.
      var told = needWave(this);
      if (told != null) needs.huntWave = told;
      // 2. the seat's own bars: wave kinds faced (deedGateReady — the same
      // numbers tableMissingBars and fullSeatShortfall quote).
      try {
        var seat = (typeof this.tableSeat === 'function') ? this.tableSeat() : null;
        var d = (seat && seat.detail) || ((typeof this.deedGateReady === 'function') ? this.deedGateReady() : null) || {};
        var want = { 1: 5, 2: 5, 3: 4, 4: 3, 5: 2 };
        for (var ww = 1; ww <= 5; ww++) {
          var have = d['w' + ww] | 0;
          if (have < want[ww]) { needs.waveType = ww; needs.waveTypeHave = have; needs.waveTypeNeed = want[ww]; break; }
        }
        if (needs.waveType != null) needs.bars.push('wave-' + needs.waveType + ' kinds faced ' + needs.waveTypeHave + '/' + needs.waveTypeNeed);
        if (typeof this.tableMissingBars === 'function' && seat) needs.lesserLine = this.tableMissingBars(seat);
        if (typeof this.fullSeatShortfall === 'function') {
          var fs = this.fullSeatShortfall(seat);
          needs.seatReady = !!(fs && fs.ready);
          needs.fullMissing = (fs && fs.missing) ? fs.missing.length : 0;
        }
      } catch (e) { warnWP('needs seat', e); }
      // 3. the ladder: the track with the most room under its cap is where
      // a day's work still counts toward the next rung.
      try {
        var L = (typeof this.villageLadder === 'function') ? this.villageLadder() : null;
        if (L && L.nextThreshold != null && (L.shortfall | 0) > 0) {
          var best = null, room = -1;
          var tr = L.countedTracks || {};
          var capped = L.capped || [];
          for (var k in tr) {
            if (!Object.prototype.hasOwnProperty.call(tr, k)) continue;
            if (capped.indexOf(k) !== -1) continue;
            var rm = (L.cap | 0) - (tr[k] | 0);
            if (rm > room) { room = rm; best = k; }
          }
          needs.ladderTrack = best; needs.ladderShort = L.shortfall | 0;
          needs.ladderStage = L.stage | 0;
          if (best) needs.bars.push('ladder: ' + best + ' (' + needs.ladderShort + ' short of ' + (L.nextStageName || 'the next rung') + ')');
        }
      } catch (e) { warnWP('needs ladder', e); }
      v.winPlanNeedsCache = { day: day, needs: needs };
      return needs;
    },
    // Can this villager actually get kit today, from what is theirs or what
    // the village has put out for taking? Own stash, the deposited armory,
    // the woodpile (a whittled stick), or a recipe they personally know.
    winPlanGearMeans(vid) {
      var out = { weapon: false, armor: false, any: false, how: [] };
      try {
        var person = personOf(this, vid);
        if (!person) return out;
        var defs = (this.data && this.data.items) || [];
        var defOf = function (id) { for (var i = 0; i < defs.length; i++) if (defs[i] && defs[i].id === id) return defs[i]; return null; };
        var stash = person.stashed || [];
        for (var i = 0; i < stash.length; i++) {
          var def = defOf((stash[i] && (stash[i].itemId || stash[i].id)) || stash[i]);
          if (def && def.weapon) { out.weapon = true; if (out.how.indexOf('own stash') === -1) out.how.push('own stash'); }
          if (def && def.armor) { out.armor = true; if (out.how.indexOf('own stash') === -1) out.how.push('own stash'); }
        }
        var st = this.stashState ? this.stashState() : null;
        var pile = (st && st.weapons) || [];
        for (var j = 0; j < pile.length; j++) {
          var pd = defOf(pile[j].itemId || pile[j].id);
          if ((pile[j].units == null ? 1 : pile[j].units) > 0 && pd && pd.weapon) { out.weapon = true; out.how.push('the armory'); break; }
        }
        var v = this.state.village || {};
        if ((v.wood || 0) > 3) { out.weapon = true; out.how.push('the woodpile'); }
        if (v.weaponCraft && v.weaponCraft[vid] && Object.keys(v.weaponCraft[vid]).length) { out.weapon = true; out.how.push('a weapon they know how to make'); }
        if (v.avCraft && v.avCraft[vid] && Object.keys(v.avCraft[vid]).length) { out.armor = true; out.how.push('armor they know how to make'); }
        // TRADE FOR GEAR (2026-11-14): a trader at the gate with a weapon or
        // armor on the blanket, when the village can spare the food.
        var tw = this.winPlanTraderGear(vid);
        if (tw) { if (tw.weapon) out.weapon = true; if (tw.armor) out.armor = true; out.how.push('a trader at the gate'); }
      } catch (e) { warnWP('gear means', e); }
      out.any = out.weapon || out.armor;
      return out;
    },
    // winPlanTraderGear(vid): what a visiting trader at Haven sells that
    // this villager lacks (a weapon when unarmed, armor when unarmored),
    // priced the way the cart prices it (goodsTradePrice), and only when the
    // village pantry keeps TRADE_RESERVE_DAYS of food for every mouth after
    // paying. The villager is at Haven and sees both the cart and the
    // stores (no away read). Pure: nothing is bought here.
    winPlanTraderGear(vid) {
      try {
        if (this.winPlanDisableTrade) return null;
        var v = this.state.village || {};
        var vs = v.visitors || [];
        if (!vs.length) return null;
        var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
        if (!atHaven(this, vid, hx, hy)) return null;
        var g = gearOf(this, vid);
        if (g.armed && g.armored) return null;
        var defs = (this.data && this.data.items) || [];
        var defOf = function (id) { for (var i = 0; i < defs.length; i++) if (defs[i] && defs[i].id === id) return defs[i]; return null; };
        var mouths = Math.max(1, (v.roster || []).length);
        var stores = this.pantryKcal ? this.pantryKcal() : 0;
        var best = null;
        for (var i = 0; i < vs.length; i++) {
          var vis = vs[i];
          if (!vis || vis.dead || vis.alive === false) continue;
          if (!this.tradeSpirit || this.tradeSpirit(vis) <= 0 || !this.visitorWares) continue;
          var wares = this.visitorWares(vis) || [];
          for (var j = 0; j < wares.length; j++) {
            var w = wares[j];
            if (!w || w.sold || !w.itemId || (w.kind !== 'tool' && w.kind !== 'alien')) continue;
            var d = defOf(w.itemId);
            if (!d) continue;
            var isW = !g.armed && !!d.weapon, isA = !g.armored && !!d.armor;
            if (!isW && !isA) continue;
            var price = this.goodsTradePrice ? this.goodsTradePrice(w.price, vis) : w.price;
            var tab = Math.min(vis.credit || 0, price);
            if (stores - (price - tab) < mouths * 2000 * TRADE_RESERVE_DAYS) continue;
            var val = (isW ? 0.6 : 0) + (isA ? 0.4 : 0);
            if (!best || val > best.val || (val === best.val && price < best.price)) best = { visId: vis.id, idx: j, itemId: w.itemId, name: w.name, price: price, tab: tab, weapon: isW, armor: isA, val: val };
          }
        }
        return best;
      } catch (e) { warnWP('trader gear', e); return null; }
    },
    // winPlanTradeForGear(vid): the GEAR_UP day's trade. Pays the cart's
    // price with the village pantry's finished food (soonest to spoil
    // first), the trader's tab first, as the bearer's own purchase does;
    // the ware goes into the villager's own hands and is worn. Honest
    // line; the market ledger and the trade deed credit the buyer.
    winPlanTradeForGear(vid) {
      try {
        var best = this.winPlanTraderGear(vid);
        if (!best) return null;
        var v = this.state.village;
        var vis = (v.visitors || []).find(function (x) { return x && x.id === best.visId; });
        var w = vis && (this.visitorWares(vis) || [])[best.idx];
        var person = personOf(this, vid);
        if (!vis || !w || w.sold || !person) return null;
        var due = best.price - best.tab;
        var pantry = (v.pantry || []).map(function (it, k) { return { it: it, k: k }; })
          .filter(function (e) { return (e.it.units || 0) > 0 && (e.it.kcalEach || 0) > 0; })
          .sort(function (a, b) { return ((a.it.spoilDay != null ? a.it.spoilDay : 99999) - (b.it.spoilDay != null ? b.it.spoilDay : 99999)) || (a.k - b.k); });
        var paid = 0, plan = [];
        for (var i = 0; i < pantry.length && paid < due; i++) {
          var e = pantry[i];
          var take = Math.min(Math.floor(e.it.units), Math.ceil((due - paid) / e.it.kcalEach));
          if (take <= 0) continue;
          plan.push({ it: e.it, take: take });
          paid += take * e.it.kcalEach;
        }
        if (paid < due) return null;
        for (var p = 0; p < plan.length; p++) plan[p].it.units -= plan[p].take;
        v.pantry = (v.pantry || []).filter(function (it) { return (it.units || 0) > 0 || !(it.kcalEach > 0); });
        vis.credit = (vis.credit || 0) - best.tab;
        w.sold = true;
        var def = null, all = (this.data && this.data.items) || [];
        for (var di = 0; di < all.length; di++) if (all[di] && all[di].id === w.itemId) { def = all[di]; break; }
        var item = { itemId: w.itemId, name: w.name, units: 1, kcalEach: 0, kg: (def && def.kg) || w.kg || 0.8 };
        person.items = person.items || [];
        person.items.push(item);
        try {
          var EQ = ((typeof globalThis !== 'undefined' ? globalThis.Scattering : null) || {}).equipment;
          if (EQ && EQ.autoEquip) EQ.autoEquip(person, all);
        } catch (e) { warnWP('trade equip', e); }
        try { if (this.recordMarketExchange) this.recordMarketExchange(vid, { route: 'cart', role: 'buyer', partner: vis.id, item: w.itemId, price: best.price, packKcal: 0, tabKcal: best.tab, pantryKcal: paid }, item); } catch (e) { warnWP('trade ledger', e); }
        try { if (this.creditGoodsTrade) this.creditGoodsTrade(vid, best.price); } catch (e) { warnWP('trade deed', e); }
        var st = stateOf(this);
        if (st) st.winPlanStats.gearTrades = (st.winPlanStats.gearTrades || 0) + 1;
        try {
          var vn = this.displayName ? this.displayName(vid) : 'Someone';
          this.say(vn + ' trades at ' + (vis.name || 'the trader') + "'s cart: " + paid + ' kcal from the stores' + (best.tab ? ' and ' + best.tab + ' off the tab' : '') + ' for the ' + w.name + '. They put it on before the cart is out of sight.');
        } catch (e) { warnWP('trade line', e); }
        try { if (this.tele) this.tele('villager_gear_trade', { vid: vid, item: w.itemId, price: best.price, pantryKcal: paid }); } catch (e) { warnWP('trade tele', e); }
        return { item: w.itemId, price: best.price, paid: paid };
      } catch (e) { warnWP('trade for gear', e); return null; }
    },
    // The dawn feeder. Pushes win candidates for `vid` and leans existing
    // candidates toward the ladder track the village lacks. Returns the
    // candidates it added (also appended to `cands`). Failing-control seam:
    // winPlanDisableFeed.
    winPlanFeedCands(vid, cands, hx, hy) {
      var out = [];
      try {
        if (this.winPlanDisableFeed) return out;
        var v = stateOf(this);
        if (!v || !atHaven(this, vid, hx, hy)) return out;
        try { if (typeof this.tableActive === 'function' && this.tableActive()) return out; } catch (e) { warnWP('feed table', e); }
        var needs = this.winPlanNeeds();
        // Stage upkeep that used to hang off the agency tick's ranger gate:
        // the plan is seeded and advanced where the day is decided.
        var plan = this.winPlanHavenTick(vid, hx, hy) || v.winPlan[vid] || null;
        var g = gearOf(this, vid);
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) { day = 0; }
        var push = function (c) { out.push(c); if (cands) cands.push(c); };
        // ---- GEAR UP, for real: take it, make it, wear it ----
        if (!g.armed || !g.armored) {
          var means = this.winPlanGearMeans(vid);
          var canWeapon = !g.armed && means.weapon, canArmor = !g.armored && means.armor;
          if (canWeapon || canArmor) {
            var gap = (g.armed ? 0 : 0.6) + (g.armored ? 0 : 0.4);
            var gw = 1.6;
            if (plan && plan.stage === 'gear') gw += 1.6;
            if (needs.gearShort) gw += 1.2;
            try {
              var gwts = (typeof this.vgoalWeights === 'function') ? this.vgoalWeights(vid) : null;
              if (gwts && gwts.gear_up > 0) gw += Math.min(2, gwts.gear_up);
            } catch (e) { warnWP('feed gear goal', e); }
            push({
              kind: 'GEAR_UP', w: Math.round(gw * 1000) / 1000, chore: 'repair',
              vbrainSrc: 'win_plan', winPlanAction: 'gear_up', winNeed: 'gear',
              curves: [{ id: 'kit_gap', raw: gap, curve: 0.55 + 0.45 * gap, note: (canWeapon ? 'no weapon' : '') + (canWeapon && canArmor ? ', ' : '') + (canArmor ? 'no armor' : '') }],
              considerations: [
                { id: 'win_need', raw: needs.gearShort ? 1 : 0, note: needs.gearShort ? 'the village is short of ' + (needs.weaponsShort ? 'weapons' : 'armor') + ' for wave ' + needs.readyWave : 'own kit' },
                { id: 'means', raw: 1, note: means.how.join(', ') },
              ],
            });
          } else if (plan && plan.stage === 'gear' && !g.armed && !g.armored) {
            // nothing to gear up WITH: a plan-holder does not walk out bare
            push({
              kind: 'HAVEN_CHORE', w: 6.0, chore: 'repair',
              vbrainSrc: 'win_plan', winPlanAction: 'gear_hold', winNeed: 'gear',
              considerations: [
                { id: 'win_plan_stage', raw: 1, note: 'gear' },
                { id: 'unarmed', raw: 1, note: 'hold for kit' },
              ],
            });
          }
        }
        // ---- PARTY: the kill the village lacks, together, when ready ----
        if (plan && plan.stage && plan.stage !== 'gear') {
          var stage = plan.stage;
          var veteran = hasKillWaveAtLeast(this, vid, 4);
          var companion = findCompanion(this, vid, hx, hy);
          // What this party would be going out FOR.
          var winNeed = needs.veteransShort ? 'veterans' : (needs.waveType != null && needs.waveType >= 3 ? 'wave_kinds' : null);
          if (companion) {
            // Going out for a bar the village lacks is worth the risk;
            // ranging in company for its own sake is worth much less.
            var secondCompanion = vetreengageOn() ? this.winPlanSecondCompanion(vid, hx, hy, companion) : null;
            var thirdCompanion = (partysize4On() && secondCompanion) ? this.winPlanThirdCompanion(vid, hx, hy, companion, secondCompanion) : null;
            var pw = winNeed === 'veterans' ? 6.0 : (winNeed ? 5.0 : 2.5);
            var readyRaw = (g.armed ? 0.5 : 0) + (g.armored ? 0.5 : 0);
            push({
              kind: 'EXPEDITION', w: pw, companion: companion,
              companion2: secondCompanion,
              companion3: thirdCompanion,
              vbrainSrc: 'win_plan', winPlanAction: 'party_launch', winNeed: winNeed,
              curves: [{ id: 'party_ready', raw: readyRaw, curve: 0.5 + 0.5 * readyRaw, note: 'own kit for a hard fight' }],
              considerations: [
                { id: 'win_plan_stage', raw: 1, note: stage },
                { id: 'companion', raw: 1, note: String(companion) },
                { id: 'win_need', raw: winNeed ? 1 : 0, note: winNeed === 'veterans' ? 'the village lacks a wave-' + needs.huntWave + ' kill' : (winNeed ? 'wave-' + needs.waveType + ' kinds still unfaced' : 'ranging') },
              ],
            });
            plan.holdSinceDay = -1;
          } else if (stage === 'table' && veteran) {
            if (plan.holdSinceDay < 0) plan.holdSinceDay = day;
            if (day - plan.holdSinceDay < VETERAN_GUARD_DAYS) {
              push({
                kind: 'HAVEN_CHORE', w: 5.5, chore: 'repair',
                vbrainSrc: 'win_plan', winPlanAction: 'veteran_guard', winNeed: 'veterans',
                considerations: [
                  { id: 'win_plan_stage', raw: 1, note: 'table' },
                  { id: 'veteran', raw: 1, note: 'no party yet' },
                ],
              });
            } else plan.holdSinceDay = -1;
          } else if (stage === 'party') {
            if (plan.holdSinceDay < 0) plan.holdSinceDay = day;
            if (day - plan.holdSinceDay < PARTY_WAIT_DAYS) {
              push({
                kind: 'HAVEN_CHORE', w: 4.0, chore: 'fire',
                vbrainSrc: 'win_plan', winPlanAction: 'party_wait',
                considerations: [
                  { id: 'win_plan_stage', raw: 1, note: 'party' },
                  { id: 'waiting_companion', raw: 1, note: 'none at haven' },
                ],
              });
            } else plan.holdSinceDay = -1;
          }
        }
        // ---- BANKED VETERANS: the fifth draft counts LIVING veterans. A
        // villager who has made the wave-4 kill is worth more alive at
        // Haven than dead on a second hunt — every fight-seeking candidate
        // of theirs bends down while the village still needs its veterans
        // counted. (Personality still routes it: the curve multiplies the
        // bold villager's own appetite, it does not replace it.)
        // (Failing-control seam: winPlanDisableBank.)
        if (cands && !this.winPlanDisableBank && hasKillWaveAtLeast(this, vid, 4) && !needs.seatReady) {
          for (var bi = 0; bi < cands.length; bi++) {
            var bc = cands[bi];
            if (!bc || bc.veteranBanked) continue;
            var fightSeeking = bc.kind === 'EXPEDITION' || bc.kind === 'HUNT' || (bc.kind === 'DUTY' && bc.dutyTask === 'hunt');
            if (!fightSeeking) continue;
            bc.veteranBanked = true;
            bc.curves = (bc.curves || []).concat([{ id: 'veteran_banked', raw: 1, curve: 0.4, note: 'the village needs its veterans alive' }]);
          }
        }
        // ---- THE LADDER: lean the day's ordinary work toward the track
        // where it still counts. A lean on what is already on the list —
        // never a new errand, never an order.
        if (needs.ladderTrack && cands) {
          var TRACK_KINDS = {
            forage: ['FORAGE', 'TRAPS', 'HAUL'], explore: ['EXPLORE'], fight: ['HUNT'],
            craft: ['GEAR_UP'], talk: ['VISIT'],
          };
          var kinds = TRACK_KINDS[needs.ladderTrack] || [];
          var lean = 0.4 + 0.6 * Math.min(1, needs.ladderShort / 10);
          for (var ci = 0; ci < cands.length; ci++) {
            var c = cands[ci];
            if (!c || kinds.indexOf(c.kind) === -1 || c.winLean) continue;
            if (c.kind === 'HAVEN_CHORE' && c.winPlanAction) continue;
            c.w = Math.round(((c.w || 0) + lean) * 1000) / 1000;
            c.winLean = needs.ladderTrack;
            c.considerations = (c.considerations || []).concat([{ id: 'win_need', raw: Math.round(lean * 1000) / 1000, note: 'ladder: the village is ' + needs.ladderShort + ' short and ' + needs.ladderTrack + ' still counts' }]);
          }
        }
      } catch (e) { warnWP('feedCands', e); }
      return out;
    },
    // The GEAR_UP candidate won the dawn: do it. Own stash, the armory,
    // the woodpile (villagerGearUp, acquire=true); the day's own craft
    // beats (villagerArmorCraftDay / villagerWeaponCraftDay) then find
    // them at the bench. Returns what changed.
    winPlanGearUpNow(vid) {
      var before = gearOf(this, vid);
      try { if (this.villagerGearUp) this.villagerGearUp(vid, true); } catch (e) { warnWP('gearUpNow', e); }
      // What the stash, armory and woodpile could not give, a trader at the
      // gate may sell (only when the village can afford it).
      var mid = gearOf(this, vid);
      if (!mid.armed || !mid.armored) { try { this.winPlanTradeForGear(vid); } catch (e) { warnWP('gearUpNow trade', e); } }
      var after = gearOf(this, vid);
      var v = stateOf(this);
      if (v) {
        v.winPlanStats.gearUps = (v.winPlanStats.gearUps || 0) + 1;
        if ((after.armed && !before.armed) || (after.armored && !before.armored)) v.winPlanStats.gearGains = (v.winPlanStats.gearGains || 0) + 1;
        var plan = v.winPlan[vid];
        if (plan && plan.stage === 'gear' && after.armed && after.armored) { plan.stage = 'party'; bump(this, 'stageAdvances'); }
      }
      return { armed: after.armed, armored: after.armored, gained: (after.armed && !before.armed) || (after.armored && !before.armored) };

    },
    // Pre-fight gate for expeditionMonster. Returns null (old path),
    // {avoid:true} (no fight; plan falls back to gathering help), or
    // {seek:true} (walk in on purpose — awareness evade skipped).
    // WILDAVOID (sim-wildavoid-a, finding #2506): the fight-gate
    // party, as a shared read — the fighter plus sensed allies, plus
    // VETREENGAGE co-tasked plan members. The gate and the wild
    // outmatched check both call this; it never writes state.
    winPlanFightParty(vid) {
      try {
        var party = [vid];
        try {
          var sensed = (typeof this.villagerFightAllies === 'function') ? (this.villagerFightAllies(vid) || []) : [];
          for (var i = 0; i < sensed.length; i++) if (party.indexOf(sensed[i]) === -1) party.push(sensed[i]);
        } catch (e) {}
        // VETREENGAGE (sim-vetreengage-a): count co-tasked plan members.
        // The plan's party set out together on one shared target (same
        // tx/ty, same duration) — they are the travelling party even
        // when the encounter instant finds them a leg apart, because
        // villagerFightAllies only sees same/adjacent nodes at that
        // instant. The gate judges the party that set out, not the
        // earshot snapshot. Only members alive and on an expedition to
        // the SAME target as the fighter count. The fight itself still
        // starts with the sensed allies only — counted members are
        // never injected into fieldFight.
        // Env-gated: no co-tasked counting unless VETREENGAGE=1.
        if (vetreengageOn()) try {
          var v0 = this.state && this.state.village;
          var plan0 = (v0 && v0.winPlan) ? v0.winPlan[vid] : null;
          if (plan0 && plan0.party && plan0.party.length) {
            var a0 = this.agencyState ? this.agencyState() : null;
            var myExped = (a0 && a0.exped) ? a0.exped[vid] : null;
            if (myExped) {
              for (var k = 0; k < plan0.party.length; k++) {
                var pid = plan0.party[k];
                if (!pid || party.indexOf(pid) !== -1) continue;
                if (!alive(this, pid)) continue;
                var pExped = a0.exped[pid];
                if (pExped && pExped.tx === myExped.tx && pExped.ty === myExped.ty) {
                  party.push(pid);
                }
              }
            }
          }
        } catch (e) {}
        return party;
      } catch (e) { return [vid]; }
    },
    // WILDAVOID (sim-wildavoid-a): the expedition gate's OUTMATCHED
    // rule as a pure read — a wave-4-class beast in front of a party
    // that is not full (fighter + 2, the engine's cap) and fully
    // geared is not a fight, it is a death. Returns {avoid:true,
    // reason:'outmatched', party} or null. NO plan mutation, NO plan
    // seeding, NO bumps, NO veteran-guard, NO SEEK, NO trick-hold —
    // the wild routers consult this before fieldFight; the gate
    // itself keeps its own side effects on the expedition path.
    // `party` may be passed in (the gate passes the party it already
    // computed); otherwise it is read via winPlanFightParty.
    winPlanOutmatched(vid, mdef, party) {
      try {
        if (!mdef) return null;
        var wave = mdef.wave || 1;
        if (wave < 4) return null;
        party = (party && party.length) ? party : this.winPlanFightParty(vid);
        var allArmed = true, allArmored = true;
        for (var j = 0; j < party.length; j++) {
          var gj = gearOf(this, party[j]);
          if (!gj.armed) allArmed = false;
          if (!gj.armored) allArmored = false;
        }
        if (party.length < 3 || !allArmed || !allArmored) {
          return { avoid: true, reason: 'outmatched', party: party.slice(), allArmed: allArmed, allArmored: allArmored };
        }
        return null;
      } catch (e) { return null; }
    },
    // WILDAVOID (sim-wildavoid-a): count a wild outmatched-avoid in
    // winPlanStats, the same ledger the expedition gate's avoidances
    // live in. The wild routers call this when they avoid; it writes
    // nothing else.
    winPlanBumpWildAvoid() {
      try { bump(this, 'wildAvoids'); } catch (e) {}
    },
    winPlanFightGate(vid, mdef) {
      try {
        if (!mdef) return null;
        var wave = mdef.wave || 1;
        // WILDAVOID (sim-wildavoid-a): the party construction lives in
        // winPlanFightParty now (sensed + VETREENGAGE co-tasked, the
        // same party the wild outmatched check judges). The gate still
        // computes gear over it for the veteran-guard and SEEK below.
        var party = [vid];
        try { party = this.winPlanFightParty ? this.winPlanFightParty(vid) : [vid]; } catch (e) { party = [vid]; }
        var allArmed = true, allArmored = true;
        for (var j = 0; j < party.length; j++) {
          var gj = gearOf(this, party[j]);
          if (!gj.armed) allArmed = false;
          if (!gj.armored) allArmored = false;
        }
        var v = this.state && this.state.village;
        var plan = (v && v.winPlan) ? v.winPlan[vid] : null;
        var isVeteran = hasKillWaveAtLeast(this, vid, 4);
        // GUARD: a table-stage veteran does not risk the veterans bar on
        // a wave-3+ beast without a geared party beside them.
        if (plan && plan.stage === 'table' && isVeteran && wave >= 3 && (party.length < 2 || !allArmed)) {
          plan.stage = 'party'; plan.party = [];
          bump(this, 'avoidances');
          return { avoid: true, reason: 'veteran-guard', party: party.slice() };
        }
        // OUTMATCHED: the rule lives in winPlanOutmatched (the wild
        // routers consult the same rule); the gate keeps its side
        // effects here — the plan falls back to gathering help, or a
        // plan is seeded when there is none. Go back for help instead.
        var _om = null;
        try { _om = this.winPlanOutmatched ? this.winPlanOutmatched(vid, mdef, party) : null; } catch (e) { _om = null; }
        if (_om && _om.avoid) {
          if (plan) { plan.stage = (gearOf(this, vid).armed && gearOf(this, vid).armored) ? 'party' : 'gear'; plan.party = []; }
          else this.winPlanSeedFromFight(vid, mdef, 'avoided');
          bump(this, 'avoidances');
          return { avoid: true, reason: 'outmatched', party: party.slice() };
        }
        // SEEK: the villager is on a hunt/standing plan, the beast is
        // the wave the village was told it lacks (or the plan's own
        // target species), and the party beside them is real — armed,
        // and for a wave-4 beast full and armored. Then they walk in
        // instead of giving it room.
        if (plan && (plan.stage === 'hunt' || plan.stage === 'standing')) {
          var need = needWave(this);
          var targetWave = (need != null) ? need : (plan.needWave || null);
          var isTarget = (targetWave != null && wave === targetWave) ||
            (plan.target && mdef.id === plan.target) ||
            (plan.stage === 'standing' && wave >= 3);
          var partyOk = party.length >= 2 && allArmed &&
            (wave >= 4 ? (party.length >= 3 && allArmored) : gearOf(this, vid).armored);
          // TRICK: a wave-4 beast whose trick the village has not learned
          // is not a veteran-seeking fight — the field fighter opens with
          // the trick on round 1 only when the village knows it, and the
          // funnel's wave-4 fights without that opener mostly flee or die.
          // Withhold forced contact ONLY: the ordinary encounter still
          // proceeds (awareness intact), and surviving it teaches the
          // trick after two observations, so the seek opens on its own.
          if (wave >= 4 && isTarget && partyOk &&
              !(this.villageKnowsTrick && this.villageKnowsTrick(mdef.id))) {
            bump(this, 'trickHolds');
            return null;
          }
          if (isTarget && partyOk) {
            if (plan.stage === 'standing') bump(this, 'standingContacts');
            else bump(this, 'seekContacts');
            return { seek: true, reason: 'seek', party: party.slice() };
          }
        }
        return null;
      } catch (e) { return null; }
    },
    winPlanBondsTick(hx, hy) {
    try {
      var st = this.state || {};
      if (st.nationalLive || st.pendingNational) return null;
      var prims = ownPrimaryLinks(this);
      if (prims.length < 2) return null;
      var actors = planActorsAtHaven(this, hx, hy);
      if (!actors.length) return null;
      var pd = pantryDays(this);
      if (pd == null || pd < 3) return null;
      var week = weekOf(this);
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var tended = [];
      for (var i = 0; i < prims.length; i++) {
        var l = prims[i];
        if ((l.trust || 0) >= 50) continue;
        if (l.tendedWeek === week) continue;
        if (l.mourningUntil && day < l.mourningUntil) continue;
        if (typeof this.tendLink !== 'function') continue;
        var paid = 0;
        try { paid = this.tendLink(l.id); } catch (e) { paid = 0; }
        if (paid > 0) { tended.push(l.id); bump(this, 'bondTends'); }
      }
      return { tended: tended, actor: actors[0] };
    } catch (e) { return null; }
    },
    winPlanMusterTick(hx, hy) {
    try {
      var st = this.state || {};
      if (st.nationalLive || st.pendingNational) return null;
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var gatePassed = !!st.networkLive && (day - (st.networkLiveDay || 0)) >= 30;
      if (gatePassed) return null;
      if (typeof this.titanMusterState !== 'function' || typeof this.titanStandDown !== 'function') return null;
      var muster = this.titanMusterState('herald');
      if (!muster) return null;
      var slain = false;
      try { slain = !!(((this.state || {}).titans || {}).slain || {}).herald; } catch (e) {}
      if (slain) return null;
      var age = day - (muster.day || day);
      if (age < 3) return null;
      var prims = ownPrimaryLinks(this);
      if (!prims.length) return null;
      var seasonedN = 0;
      for (var i = 0; i < prims.length; i++) if (linkSeasoned(this, prims[i])) seasonedN++;
      var polity = null;
      try { polity = (typeof this._havenPolity === 'function') ? this._havenPolity() : null; } catch (e) {}
      if (!(seasonedN >= 2 || !!polity)) return null;
      var weakest = Infinity;
      for (var j = 0; j < prims.length; j++) weakest = Math.min(weakest, prims[j].trust || 0);
      if (weakest >= 55) return null;
      var bled = false;
      for (var k = 0; k < prims.length && !bled; k++) {
        var hist = prims[k].history || [];
        for (var h = 0; h < hist.length; h++) if (hist[h] && hist[h].kind === 'muster-hunger') { bled = true; break; }
      }
      var pd = pantryDays(this);
      var hungry = bled || (pd != null && pd < 3);
      if (!hungry) return null;
      var actors = planActorsAtHaven(this, hx, hy, true);
      var vv = this.state.village || {};
      var committed = vv.titanCommitted || {};
      var actor = null;
      for (var a = 0; a < actors.length; a++) {
        if (committed[actors[a]] === 'herald') { actor = actors[a]; break; }
      }
      if (!actor) return null;
      var ok = false;
      try { ok = !!this.titanStandDown('herald'); } catch (e) { ok = false; }
      if (ok) { bump(this, 'musterStanddowns'); return { stoodDown: true, actor: actor }; }
      return null;
    } catch (e) { return null; }
    },
  };

  // ---- BONDS DRIVE (Arm 4 natwindow blueprint, villager-side) ----
  // Helpers shared by the two ticks below. Actors come from the
  // plan-holder set, never from a roster scan.
  function ownPrimaryLinks(self) {
    try {
      var links = (typeof self.hierarchyState === 'function') ? (self.hierarchyState() || []) : [];
      return links.filter(function (l) { return l && l.status === 'active' && l.primary === 'haven'; });
    } catch (e) { return []; }
  }
  function pantryDays(self) {
    try {
      if (typeof self.pantryDaysEstimate === 'function') {
        var d = self.pantryDaysEstimate();
        if (typeof d === 'number' && isFinite(d)) return d;
      }
    } catch (e) {}
    return null;
  }
  function weekOf(self) {
    try { if (typeof self._week === 'function') return self._week(); } catch (e) {}
    try { return Math.floor(((self.state.scholar || {}).day || 0) / 7); } catch (e) { return 0; }
  }
  function linkSeasoned(self, link) {
    try { return !!(self._linkSeasoned && self._linkSeasoned(link, !!link.conquered, true)); } catch (e) { return false; }
  }
  // allowEngaged: for the muster tick only. A muster-committed villager
  // counts as engaged (isEngaged covers titanCommitted) — and commitment
  // is exactly what qualifies them to break the muster. Excluding the
  // engaged there would leave no actor ever (the stand-down bug caught
  // by the panel: res false, muster standing, on every seed).
  function planActorsAtHaven(self, hx, hy, allowEngaged) {
    var out = [];
    try {
      var v = self.state && self.state.village;
      var plans = (v && v.winPlan) || {};
      for (var vid in plans) {
        if (!Object.prototype.hasOwnProperty.call(plans, vid)) continue;
        if (vid === self.villagerId) continue;
        if (!alive(self, vid)) continue;
        if (!atHaven(self, vid, hx, hy)) continue;
        if (!allowEngaged) { try { if (self.isEngaged && self.isEngaged(vid)) continue; } catch (e) {} }
        out.push(vid);
      }
    } catch (e) {}
    return out;
  }

  Object.assign(Game, methods);
})();
