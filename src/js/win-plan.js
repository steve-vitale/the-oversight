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
//   - winplan_w5seek: a lesser-offer holder whose village has heard (code: winPlanHavenTick)
//     the fifth draft released and still lacks the wave-5 deed (2 distinct
//     faced) retargets their plan at wave 5 — target species only from
//     heard channels (know.fought / villageLastSeenDay / villageSlain),
//     never a worldMonsters scan — and a w5seek party of 2+ armed walks
//     in to MEET a Producer (facing counts on flee) instead of giving it
//     room (code: winPlanFightGate). W5SEEK default ON, opt-out =0 (see w5seekOn).
//   - winplan_seekoneparty: one party per Producer: a holder takes a (code: otherSeekParty)
//     wave-5 seek only when no other living holder seeks the same Producer
//     outside its own party; the rest keep their work (w10 2026-12-27, the
//     lead's call). Opt-out SEEKONEPARTY=0 exact old.
//   - winplan_w5first: with no seat yet, when a Producer faced is the only (code: seatErrand)
//     term the lesser seat lacks (table.js lesserShort), the same holder
//     goes to meet one; done once one is faced, or carries on for the
//     second when the lesser seat opens (w10 2026-12-27, the lead's call
//     (a)). Opt-out W5SEEK_FIRST=0 exact old.
//   - winplan_vetseek: while veterans bind the fifth draft (code: winPlanHavenTick)
//     (capped standing clears t5, readiness5 short veterans, living
//     veterans < demand), a holder who has heard of a wave-4 species
//     (know.fought / villageSlain / wavesFaced / villageLastSeenDay,
//     never a worldMonsters scan, never the Suburb) retargets at
//     wave 4 and launches as a geared trio (VETREENGAGE machinery,
//     vetseek-stamped plans only) so the fight gate's SEEK branch is
//     reachable. Env-gated VETSEEK (see vetseekOn). (sim-vetseek-a)
//   - winplan_vettrick: vetseek target preference for a heard
//     wave-4 species whose trick the village knows
//     (villageKnowsTrick), falling back to the exact old
//     first-heard pick when none is trick-known; the preference
//     expresses in expedition ranging (villager-agency.js,
//     MEETSUPPLY idiom) because plan.target alone is a label.
//     Env-gated VETTRICK layered on VETSEEK (see vettrickOn).
//     (sim-vettrick-a)
//   - winplan_vetpair: while veterans bind the fifth draft
//     (code: winPlanHavenTick) (deferral live, readiness5
//     short veterans, living veterans <=1), a candidate who
//     has NOT blooded a wave-4 beast holds the plan and the
//     living veteran (Haven-sensed only; unsensed = no plan)
//     is the named partner who walks with them, voiced with
//     true names/counts, trio launch + seek via the vetseek
//     machinery. Env-gated VETPAIR (see vetpairOn).
//     (sim-vetpair-a)
//   - winplan_vetask: dawn-ask pair launch, vetpair's
//     successor (code: winPlanHavenTick) — while veterans
//     bind, a Haven-sensed candidate+partner pair (the
//     living veteran when one exists; either may initiate
//     the ask) is voiced once per pair and LAUNCHED as a
//     trio from the Haven tick itself, or stands down
//     voiced if the window closes unlaunched. VETASK
//     default ON, opt-out =0 (see vetaskOn;
//     sim-dawnask-a, flipped sim-seekflip-a).
//   - winplan_seekcontact: dawnask's successor — the
//     launched trio actively seeks perceived wave-4 sign
//     (village.seekSigns from live contacts a villager
//     survived to tell, age <= 14d, trick-known species
//     preferred), ranges to the sign node for a long trip,
//     and launches only gate-ready (armed+armored trio).
//     Never a worldMonsters/spawn scan; no fresh sign =
//     dawnask blind ranging, counted. SEEKCONTACT
//     default ON layered on VETASK, opt-out =0 (see
//     seekcontactOn; sim-seekcontact-a, flipped
//     sim-seekflip-a).
//   - winplan_seekdecay: conversion-cost cap — after the
//     first SEEK contact of a directed launch, the trio's
//     expeditions are stamped and the sign weight decays
//     to zero for that walk (villager-agency.js reads the
//     stamp); one meeting per walk is the errand, voiced
//     once per launch. SEEKDECAY default ON layered
//     on SEEKCONTACT+VETASK+SIGNWEIGHT, opt-out =0
//     (see seekdecayOn; sim-seekdecay-a, flipped
//     sim-seekflip-a).
//   - winplan_deedparty: a w5seek holder who is armed may ask ANY
//     Haven-sensed villager to walk (code: winPlanDepart) — profile
//     gate waived, trust floor 10, up to 3 ranked candidates tried
//     through the same launchability bar, pick must be armed; the
//     ask is voiced when the companion is widened-only or a fallback.
//     DEEDPARTY default ON, opt-out =0, inert unless W5SEEK (see deedpartyOn).
//   - winplan_meetsupply: a w5seek deed party ranges toward
//     the freshest Producer sign a villager actually perceived
//     and told the village (species/place/day/source/kind in
//     village.meetSigns, age <= 14d), and sign ground is
//     Producer country in the expedition encounter pick
//     (code: winPlanMeetAim, winPlanNoteSighting,
//     expeditionMonster). Never a worldMonsters/spawn scan;
//     no usable sign = exactly the old blind ranging; stale
//     sign is voiced as gone cold, empty return voiced empty.
//     MEETSUPPLY default ON, opt-out =0, inert unless W5SEEK
//     (see meetsupplyOn). (sim-meetsupply-a)
//   - winplan_signscholar: the scholar's own perceived
//     Producer contact also leaves sign — pending at
//     startCombat (place = the scholar's map node), noted at
//     tbEnd only if that same scholar survived to tell it;
//     a dead scholar tells nobody. Directed/stale voice is
//     first person when source == speaker, and Haven-tile
//     signs (no direction in them) never voice as gone cold.
//     SIGNSCHOLAR default ON, opt-out =0, layered on
//     MEETSUPPLY+W5SEEK (see signscholarOn). (sim-signscholar-a)
//   - winplan_signlaunch: a fresh usable Producer sign is
//     itself a reason to launch — a w5seek holder at Haven,
//     deed unmet, actively launches a directed deed party
//     toward the sign (code: winPlanHavenTick) instead of
//     waiting for a party to happen by. Existing gates stand
//     (armed holder + companion through companionLaunchable,
//     Haven-sensed companion at findCompanion's willingness
//     bars, pantry-days>=3, 7-day directed cooldown); the
//     launch reason is spoken naming source/species/
//     direction/age. Env-gated SIGNLAUNCH, layered on
//     MEETSUPPLY+W5SEEK (see signlaunchOn).
//     (sim-signlaunch-a)
//   - winplan_holdersucc: when the stamped w5seek holder dies or is
//     unfit (health<70 launchability bar, or sick) and no living fit
//     holder remains, a Haven-sensed armed villager who heard the deed
//     shortfall takes the stamp, voiced naming predecessor + reason
//     (code: holderSuccTick). Env-gated HOLDERSUCC under W5SEEK.
//   - winplan_initstamp: wave 5 released, deed unmet, and no fit
//     w5seek holder — a Haven-sensed armed villager takes the stamp
//     with no predecessor required, voiced naming the person
//     (code: initStampTick). Env-gated INITSTAMP under W5SEEK.
//   - winplan_firstcontact: fit w5seek holder, deed unmet, no
//     fresh usable Producer sign — blind far sweep with a
//     Haven-sensed companion (direction chosen rotating by
//     day, never sensed; edge target, 20-part duration,
//     5-day cooldown) because expedition first contact is a
//     ranging lottery and sign levers need a prior sign
//     (code: firstContactDawnAsk). FIRSTCONTACT default ON,
//     opt-out =0, under W5SEEK. (sim-firstcontact-a)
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
      planReseeds: 0, planExpiries: 0, holderSuccStamps: 0, holderSuccVoices: 0,
      initStamps: 0, initVoices: 0,
    };
    if (v.winPlanStats.planReseeds == null) v.winPlanStats.planReseeds = 0;
    if (v.winPlanStats.planExpiries == null) v.winPlanStats.planExpiries = 0;
    if (v.winPlanStats.holderSuccStamps == null) v.winPlanStats.holderSuccStamps = 0;
    if (v.winPlanStats.holderSuccVoices == null) v.winPlanStats.holderSuccVoices = 0;
    if (v.winPlanStats.initStamps == null) v.winPlanStats.initStamps = 0;
    if (v.winPlanStats.initVoices == null) v.winPlanStats.initVoices = 0;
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
        if (!profilegate4OpenFor(self, vid) && prof !== 'wanderer' && prof !== 'explorer'
            && !(holderlaunchOn() && holderlaunchWeaponOf(self, cid))) continue;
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

  // HOLDERLAUNCH (sim-holderlaunch-b, gearaccess NO-GO follow-up):
  // paired with the GEARACCESS deposit, launch-party selection
  // prefers a villager visibly carrying an equipped tier>1 weapon
  // (companionScore party bonus, companion-score.js). Here: (1)
  // findCompanion's wanderer/explorer profile gate is waived for
  // such a holder at haven — every other eligibility gate stands;
  // (2) the launch beat voices the holder volunteering / being
  // asked and counts the fire (winPlanDepartLaunchBeat). Env-gated
  // OFF by default; off = no writes, no RNG, byte-identical.
  function holderlaunchOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.HOLDERLAUNCH === '1'; } catch (e) { return false; }
  }
  // Equipped tier>1 weapon def for a villager, or null (melee or
  // ranged slot; gearaccess tier-weapon definition). Pure read.
  function holderlaunchWeaponOf(self, vid) {
    try {
      var p = personOf(self, vid);
      if (!p || p.dead || !p.equipped) return null;
      var items = (self.data && self.data.items) || [];
      var slots = ['melee', 'ranged'];
      for (var i = 0; i < slots.length; i++) {
        var e = p.equipped[slots[i]];
        var iid = e && (e.itemId || e.id);
        if (!iid) continue;
        for (var j = 0; j < items.length; j++) {
          var d = items[j];
          if (d && d.id === iid) {
            if (d.weapon && ((d.tier || d.lootTier || 1) > 1)) return d;
            break;
          }
        }
      }
    } catch (e) {}
    return null;
  }

  // LAUNCHREPEAT (sim-launchrepeat-b): holder-launch voice
  // rotation + cross-plan same-day dedup. Built default-ON inside
  // HOLDERLAUNCH and judged pooled NO-GO on the frozen
  // same-speaker bar (40.6% vs <=35%; exact-line and same-day
  // dedup bars passed) — per the prereg enablement rule the
  // default does NOT stand: opt-in LAUNCHREPEAT=1 only, unset/=0
  // is the exact holderlaunch
  // beat (first holder in party order, day % 3 line, per-plan
  // dedup, no memory read or written). The launchcapture corpus
  // measured the old beat repeating robotically: same speaker on
  // 161/306 consecutive pairs, exact line back-to-back 83/306, 37
  // same-day exact duplicates across plans. Rotation mirrors the
  // stayrepeat shape: village-level least-recently / least-used
  // memory in v.holderBeatMemory (plain JSON on village state —
  // absent or malformed = fresh, survives save/load shape-safely),
  // deterministic tiebreaks, no RNG draw, voice-only. A
  // speaker+weapon already voiced today (any plan) does not voice
  // again that day; a deduped beat stamps the plan but does NOT
  // increment holderLaunchFires, so captured lines == fires holds.
  function launchrepeatOn() {
    try { return holderlaunchOn() && typeof process !== 'undefined' && process.env &&
      process.env.LAUNCHREPEAT === '1'; } catch (e) { return false; }
  }
  // Normalized holder-beat memory, or null if village state will
  // not hold it. Every field is shape-checked; junk resets that
  // field only, never throws.
  function holderBeatMemoryOf(v) {
    try {
      var m = v.holderBeatMemory;
      if (!m || typeof m !== 'object' || Array.isArray(m)) {
        m = { seq: 0, lastSeq: {}, lineCounts: {}, lastLine: -1, voicedDay: null, voiced: {} };
        v.holderBeatMemory = m;
      }
      if (!(typeof m.seq === 'number' && isFinite(m.seq) && m.seq >= 0)) m.seq = 0;
      if (!m.lastSeq || typeof m.lastSeq !== 'object' || Array.isArray(m.lastSeq)) m.lastSeq = {};
      if (!m.lineCounts || typeof m.lineCounts !== 'object' || Array.isArray(m.lineCounts)) m.lineCounts = {};
      if (!(m.lastLine === 0 || m.lastLine === 1 || m.lastLine === 2)) m.lastLine = -1;
      if (!m.voiced || typeof m.voiced !== 'object' || Array.isArray(m.voiced)) m.voiced = {};
      return m;
    } catch (e) { return null; }
  }
  // Deterministic string hash (stayrepeat salt shape), no RNG.
  function holderBeatHash(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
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

  // W5SEEK (sim-w5seek-a): wave-5 seek drive for lesser-offer
  // holders in the floor-wait. Measured (sim-w5contact-a): nobody
  // seeks wave-5 — 2 incidental seeks in 165 window launches,
  // plan-target-w5 holder-days 0/16, deed voiced only at the sit
  // audit; unlock d59-90 vs sit d90-108, supply honest once
  // unlocked, facing counts on flee. Default ON
  // (sim-stackflip-a, after stackenable GO pooled 16);
  // opt-out W5SEEK=0 exact old. Browser-safe: no process
  // at all reads ON. Historical drivers that delete this
  // env var now run stack-ON unless they pin =0.
  function w5seekOn() {
    try { return !(typeof process !== 'undefined' && process.env && process.env.W5SEEK === '0'); } catch (e) { return true; }
  }
  // Heard wave-5 species not yet deed-faced, or null. Channels
  // that actually exist: villageLastSeenDay (seen alive in a
  // fight, deed talk tells everyone), villageSlain, holders'
  // agency know.fought. No location channel exists (lastSeen
  // carries no tile), so no node is ever set from this — the
  // expedition ranges in the usual shape. Never scans
  // worldMonsters (perception law). Deterministic, no RNG.
  // TABLE UNNAMED (w13 2026-12-24): before the Table is set the villagers say
  // "the ledger"; once it is set, the authored seat lines come back.
  function tableSet(self) { try { return !!(self.tableKnown && self.tableKnown()); } catch (e) { warnWP('table known', e); return false; } }
  function w5seekHeardTarget(self, vid) {
    try {
      var faced = {};
      try { faced = (((self.state.scholar || {}).prog || {}).deeds || {}).wavesFaced || {}; } catch (e) {}
      var cands = [];
      var lastSeen = (self.state || {}).villageLastSeenDay || {};
      Object.keys(lastSeen).sort(function (x, y) { return (lastSeen[y] || 0) - (lastSeen[x] || 0); })
        .forEach(function (id) { cands.push(id); });
      Object.keys((self.state || {}).villageSlain || {}).forEach(function (id) { cands.push(id); });
      try {
        var know = (((self.state.village || {}).agency || {}).know || {})[vid] || {};
        (know.fought || []).slice().reverse().forEach(function (id) { cands.push(id); });
      } catch (e) {}
      for (var i = 0; i < cands.length; i++) {
        var id = cands[i];
        if (!id || faced[id]) continue;
        if (monsterWaveOf(self, id) === 5) return id;
      }
    } catch (e) {}
    return null;
  }
  // Deed voice: the missing wave-5 deed spoken truthfully in the
  // floor-wait, once per faced-count state (0, then 1) per
  // village — not spam. Counts come from tableSeat detail.w5.
  function w5seekVoice(self, v, vid, faced, want, waves) {
    try {
      want = want === 1 ? 1 : 2;
      var wk = (waves || [5]).join(',');
      var stamp = v.w5seekVoice || {};
      if (stamp.faced === faced && (stamp.want || 2) === want && (stamp.waves || '5') === wk) return false;
      v.w5seekVoice = { faced: faced, want: want, waves: wk };
      if (typeof self.say !== 'function') return false;
      var name = beatName(self, vid);
      var h = 0; var key = String(vid) + ':' + faced;
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      // FIRST PRODUCER: no seat yet, and a Producer faced is all the
      // ledger still wants for the lesser one.
      // SEAT ERRAND: the ledger still lacks other kinds of the late war
      // (the holder knows the ledger; the kinds are not named).
      var lines = (want === 1 && wk !== '5') ? [
        name + ': "The ledger still wants kinds of the late war we have never faced. I\'m going out to meet them \u2014 meeting counts, even if we run."',
        '"We are short of beasts we have never stood in front of," ' + name + ' says. "I\'m going out to be seen by them \u2014 if they run us off, that still counts."',
      ] : want === 1 ? [
        (tableSet(self) ? name + ': "The table won\'t give us even the lesser seat until we\'ve faced a Producer. Everything else it asks, we have. I\'m going out to meet one \u2014 meeting counts, even if we run."' : name + ': "The ledger still wants a Producer faced. Everything else it asks, we have. I\'m going out to meet one \u2014 meeting counts, even if we run."'),
        (tableSet(self) ? '"One thing stands between us and a seat," ' + name + ' says. "We have never faced a Producer. I\'m going out to be seen by one \u2014 if it runs us off, that still counts."' : '"One thing is missing from the ledger," ' + name + ' says. "We have never faced a Producer. I\'m going out to be seen by one \u2014 if it runs us off, that still counts."'),
      ] : faced === 0 ? [
        name + ': "The table\'s ledger wants two different Producers faced before it calls our seat the full one. We\'ve faced none. I\'m going out to meet one \u2014 meeting counts, even if we run."',
        name + ' looks at the offer and shakes their head. "A lesser seat, unless we face two different Producers. None so far. Somebody has to go and be seen by one \u2014 might as well be us."',
      ] : [
        (tableSet(self) ? name + ': "One Producer faced, one to go \u2014 the ledger wants two different Producers for the full seat. I\'m going out after a second face. We don\'t have to kill it. We have to meet it."' : name + ': "One Producer faced, one to go \u2014 the ledger wants two different Producers. I\'m going out after a second face. We don\'t have to kill it. We have to meet it."'),
        (tableSet(self) ? '"We\'ve faced one of the Producers," ' + name + ' says. "The full seat wants two different Producers. I\'m going out to find the other kind \u2014 and if it runs us off, that still counts as facing it."' : '"We\'ve faced one of the Producers," ' + name + ' says. "The ledger wants two different Producers. I\'m going out to find the other kind \u2014 and if it runs us off, that still counts as facing it."'),
      ];
      self.say(lines[h % lines.length]);
      bump(self, 'w5seekVoices');
      return true;
    } catch (e) { return false; }
  }
  // (Was w5seekWants, folded into seatErrand below.) How many different Producers the village
  // is short of for the seat it is waiting on, or 0. A lesser seat wants
  // two for the full one. FIRST PRODUCER (w10 2026-12-27, the lead's
  // call (a)): with no seat yet, when a Producer faced is the only term
  // the lesser seat still lacks (table.js lesserShort), the ledger wants
  // one, and the holder goes to meet it. Any other term short: 0, as
  // before (a wave-5 hunt cannot buy crises, contests or scale).
  // Opt-out W5SEEK_FIRST=0 is the old rule exactly.
  function w5seekFirstOn() {
    try { return !(typeof process !== 'undefined' && process.env && process.env.W5SEEK_FIRST === '0'); } catch (e) { return true; }
  }
  // SEAT ERRAND (C49, the lead 2026-12-29): one errand rule reads the
  // seat's missing list (table.js lesserShort).
  // seatNeedWaves: the late-war waves whose kinds the seat still needs. A
  // lesser seat needs a second Producer for the full one. With no seat
  // yet, the wave legs the lesser seat lacks (w3, w4, w5); with none of
  // them lacked, a second Producer for the full seat.
  function seatShort(self, seat) {
    if (!seat || !seat.detail || seat.seat !== 'none' || typeof self.lesserShort !== 'function') return null;
    try { return self.lesserShort(seat.detail) || []; } catch (e) { warnWP('lesser short', e); return null; }
  }
  function seatNeedWaves(self, seat) {
    if (!seat || !seat.detail || seat.detail.w5 == null || seat.seat === 'full') return [];
    var two = (seat.detail.w5 | 0) < 2 ? [5] : [];
    if (seat.seat === 'lesser') return two;
    var short = seatShort(self, seat) || [];
    var waves = [];
    for (var i = 0; i < short.length; i++) { var m = /^w([345])$/.exec(short[i]); if (m) waves.push(+m[1]); }
    return waves.length ? waves.sort() : two;
  }
  // seatErrand -> {want, waves}: what the errand goes out for. A lesser
  // seat: a second Producer (want 2). No seat yet: when a Producer faced is
  // the only term the lesser seat lacks (FIRST PRODUCER, w10), want 1; and
  // once the Producer leg is met, while every term still lacked is a wave-3
  // or wave-4 kind, the errand keeps going after those (want 1). Any other
  // term short (crises, contests, scale...): nothing to go out for.
  function seatErrand(self, seat) {
    var none = { want: 0, waves: [] };
    if (!seat || !seat.detail || seat.detail.w5 == null) return none;
    if (seat.seat === 'lesser') return (seat.detail.w5 | 0) < 2 ? { want: 2, waves: [5] } : none;
    if (seat.seat !== 'none' || !w5seekFirstOn()) return none;
    var short = seatShort(self, seat);
    if (!short || !short.length) return none;
    if (short.length === 1 && short[0] === 'w5') return { want: 1, waves: [5] };
    if (short.indexOf('w5') !== -1) return none;
    var waves = [];
    for (var i = 0; i < short.length; i++) {
      var m = /^w([34])$/.exec(short[i]);
      if (!m) return none;
      waves.push(+m[1]);
    }
    return { want: 1, waves: waves.sort() };
  }
  // A kind the seat still needs: its wave is in seatNeedWaves and the
  // village has not faced it (deedState wavesFaced). Sign for any other
  // kind is no reason to walk (C49, the lead 2026-12-29). Pure read.
  function seatLacksKind(self, mid) {
    try {
      var w = monsterWaveOf(self, mid);
      if (!(w >= 3 && w <= 5)) return false;
      var d = self.deedState ? self.deedState() : null;
      if (((d && d.wavesFaced) || {})[mid] != null) return false;
      var seat = self.tableSeat ? self.tableSeat() : null;
      return seatNeedWaves(self, seat).indexOf(w) !== -1;
    } catch (e) { warnWP('seat lacks kind', e); return false; }
  }
  // ONE PARTY PER PRODUCER (w10 2026-12-27, the lead's call; agent decision,
  // not Steve's words): a holder takes a wave-5 seek only when no other
  // living holder already seeks the same Producer (the same heard kind, or
  // "a Producer" when none is heard) outside the holder's own party. The
  // party that goes is a holder and the hands it lacks (the deed party's
  // pair); everyone else keeps their work. When that party stands down or
  // its holder dies, the next holder's tick takes the seek: caused by need,
  // no cap number. Opt-out SEEKONEPARTY=0 is the old rule exactly.
  function seekonepartyOn() {
    try { return !(typeof process !== 'undefined' && process.env && process.env.SEEKONEPARTY === '0'); } catch (e) { return true; }
  }
  function otherSeekParty(self, v, vid, plan, target) {
    try {
      var wp = (v && v.winPlan) || {};
      var mine = (plan && plan.party) || [];
      for (var hid in wp) {
        if (!Object.prototype.hasOwnProperty.call(wp, hid) || hid === vid) continue;
        var hp = wp[hid];
        if (!hp || !hp.w5seek || (hp.needWave | 0) !== 5) continue;
        if ((hp.target || null) !== (target || null)) continue;
        if (!alive(self, hid)) continue;
        if ((hp.party || []).indexOf(vid) >= 0 || mine.indexOf(hid) >= 0) continue;
        return hid;
      }
    } catch (e) { warnWP('one party', e); }
    return null;
  }
  // Retarget one holder's plan at wave 5 when the deed state
  // calls for it; stand a w5seek plan down when the deed is met.
  // Returns true when the plan was (re)targeted this tick.
  function w5seekTick(self, v, vid, plan) {
    try {
      if (!w5seekOn() || !plan || vid === self.villagerId) return false;
      var seat = null;
      try { seat = self.tableSeat ? self.tableSeat() : null; } catch (e) {}
      var faced = (seat && seat.detail && seat.detail.w5 != null) ? (seat.detail.w5 | 0) : null;
      var er = seatErrand(self, seat);
      var want = er.want;
      // SEAT ERRAND: the seek stands down only when the seat lacks no
      // kind it can seek; meeting the Producer while a wave-3 or wave-4
      // kind is still lacked keeps it going after those.
      // A first seek, or one past two Producers, ends when nothing is left
      // to go out for; an initial stamp keeps seeking a second Producer.
      if (plan.w5seek && faced != null && !want && (faced >= 2 || (plan.w5first && faced >= 1))) {
        plan.w5seek = false;
        plan.w5first = false;
        plan.seekWaves = null;
        if (plan.stage === 'hunt' || plan.stage === 'party') plan.stage = 'standing';
        bump(self, 'w5seekStanddowns');
        return false;
      }
      if (plan.w5seek && !want) plan.seekWaves = seatNeedWaves(self, seat);
      if (!want || faced == null) return false;
      if (er.waves.indexOf(5) !== -1 && faced >= want) return false;
      var uw = 0;
      try { uw = self.unlockedWave ? self.unlockedWave() : 0; } catch (e) {}
      if ((uw | 0) < 5) return false;
      if (plan.stage === 'table') return false;
      var target = er.waves.indexOf(5) !== -1 ? w5seekHeardTarget(self, vid) : null;
      if (plan.w5seek && (plan.needWave | 0) === 5 && (plan.target || null) === target) {
        plan.seekWaves = er.waves.slice();
        plan.w5first = want === 1;
        w5seekVoice(self, v, vid, faced, want, er.waves);
        return false;
      }
      if (seekonepartyOn() && otherSeekParty(self, v, vid, plan, target)) {
        bump(self, 'w5seekOnePartyKeeps');
        return false;
      }
      plan.needWave = 5;
      plan.w5seek = true;
      plan.w5first = want === 1;
      plan.seekWaves = er.waves.slice();
      plan.target = target;
      plan.node = null;
      plan.party = [];
      plan.holdSinceDay = -1;
      var g = gearOf(self, vid);
      plan.stage = (g.armed && g.armored) ? 'party' : 'gear';
      bump(self, 'w5seekRetargets');
      if (want === 1) bump(self, 'w5seekFirstRetargets');
      w5seekVoice(self, v, vid, faced, want, er.waves);
      return true;
    } catch (e) { return false; }
  }

  // VETSEEK (sim-vetseek-a): wave-4 seek party when veterans
  // are the binding term. Unlocksit census (pooled 16):
  // never-unlock 7/11 deed-unmet, ALL readiness5 veterans
  // (standing 220-365 vs bar 200, gated pinned 199, wave-4
  // gate seek 0/16, gate party never 3 — the SEEK branch
  // demands a geared trio and trio formation was gated
  // behind VETREENGAGE, off-substrate). Opt-in VETSEEK=1
  // during measurement; =0/unset exact old. Demand 2 is
  // Steve's bar — read, never tuned here.
  function vetseekOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.VETSEEK === '1'; } catch (e) { return false; }
  }
  // VETTRICK (sim-vettrick-a): trick-aware vetseek target
  // preference, layered on VETSEEK. Vetseek pooled NO-GO:
  // trio launches worked but trickHolds 81 vs 28 — the trio
  // met trick-unknown wave-4 species, seek withheld, evade/
  // flee. Opt-in VETTRICK=1; =0/unset exact old. No
  // trick-learning here (separate named blank).
  function vettrickOn() {
    try { return vetseekOn() && typeof process !== 'undefined' && process.env && process.env.VETTRICK === '1'; } catch (e) { return false; }
  }
  // Heard wave-4 species, or null. Channels that exist:
  // holder's agency know.fought (personally fought),
  // villageSlain (fire knowledge), deed-ledger wavesFaced
  // (faced types the village talks about), villageLastSeenDay
  // (read if present; this lever never stamps it). Never a
  // worldMonsters scan (perception law). The Suburb is never
  // a target: leave-counter, unkillable by fighting.
  function vetseekHeardTarget(self, vid) {
    try {
      var cands = [];
      try {
        var know = (((self.state.village || {}).agency || {}).know || {})[vid] || {};
        (know.fought || []).slice().reverse().forEach(function (id) { cands.push(id); });
      } catch (e) {}
      Object.keys((self.state || {}).villageSlain || {}).forEach(function (id) { cands.push(id); });
      try {
        var faced = (((self.state.scholar || {}).prog || {}).deeds || {}).wavesFaced || {};
        Object.keys(faced).forEach(function (id) { if ((faced[id] | 0) === 4) cands.push(id); });
      } catch (e) {}
      var lastSeen = (self.state || {}).villageLastSeenDay || {};
      Object.keys(lastSeen).sort(function (x, y) { return (lastSeen[y] || 0) - (lastSeen[x] || 0); })
        .forEach(function (id) { cands.push(id); });
      var heard = [];
      for (var i = 0; i < cands.length; i++) {
        var id = cands[i];
        if (!id || id === 'suburb') continue;
        if (monsterWaveOf(self, id) === 4 && heard.indexOf(id) === -1) heard.push(id);
      }
      if (!heard.length) return null;
      // VETTRICK: first heard species whose trick the village
      // knows wins; none trick-known = exact old first-heard.
      if (vettrickOn() && self.villageKnowsTrick) {
        for (var j = 0; j < heard.length; j++) {
          var known = false;
          try { known = !!self.villageKnowsTrick(heard[j]); } catch (e) {}
          if (known) return { id: heard[j], pref: heard[j] !== heard[0] };
        }
      }
      return { id: heard[0], pref: false };
    } catch (e) {}
    return null;
  }
  // VETTRICK voice: once per village per species, only when
  // the preference actually overrode the first-heard pick.
  // Truthful by construction (villageKnowsTrick checked in
  // vetseekHeardTarget); beast named as village knows it.
  function vettrickVoice(self, v, vid, target) {
    try {
      var stamp = v.vettrickVoice || {};
      if (stamp[target]) return false;
      stamp[target] = true; v.vettrickVoice = stamp;
      if (typeof self.say !== 'function') return false;
      var name = beatName(self, vid);
      var noun = null;
      try { noun = self.monsterNoun ? self.monsterNoun(target) : null; } catch (e) {}
      if (!noun) noun = target;
      var phrase = noun;
      try { phrase = (typeof self.articlePhrase === 'function') ? self.articlePhrase(noun, false) : noun; } catch (e) {}
      self.say(name + ': "We know the trick of ' + phrase + ' — that is the fourth-draft beast we hunt. Three strong, geared, and we open with what the fire taught us."');
      bump(self, 'vettrickVoices');
      return true;
    } catch (e) { return false; }
  }
  // Binding read: capped standing clears t5 (deferral holds)
  // and veterans short. Returns living veterans or null.
  function vetseekBinding(self) {
    try {
      if (!self.standingDeferral || !self.waveUnlockReady) return null;
      var d = self.standingDeferral(5);
      if (!d || !d.deferred) return null;
      var r = self.waveUnlockReady(5);
      if (!r || (r.short || []).indexOf('veterans') === -1) return null;
      var vets = r.veterans | 0;
      var demand = (r.demand && r.demand.veterans) || 2;
      if (vets >= demand) return null;
      return vets;
    } catch (e) { return null; }
  }
  // Voice: once per veterans-count state per village,
  // truthful counts — the shortfall is already voiced weekly
  // by standing.js; this names the party intent, not spam.
  function vetseekVoice(self, v, vid, vets) {
    try {
      var stamp = v.vetseekVoice || {};
      if (stamp.vets === vets) return false;
      v.vetseekVoice = { vets: vets };
      if (typeof self.say !== 'function') return false;
      var name = beatName(self, vid);
      var h = 0; var key = String(vid) + ':' + vets;
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      var lines = vets === 0 ? [
        name + ': "Standing isn\'t what holds the fifth draft — blood is. Nobody living has killed a fourth-draft beast. We go out three strong, geared, and we change that."',
        '"We have the standing and none of the blood," ' + name + ' says. "The fifth draft wants two of us blooded on the fourth. A party of three, armed and armored — that\'s the hunt now."',
      ] : [
        name + ': "One of us is blooded on the fourth draft; the fifth wants two alive at once. We hunt in three until somebody else comes home with that kill."',
        '"One blooded fighter isn\'t the price — two is," ' + name + ' says. "So we walk out geared, three together, after a fourth-draft beast. Somebody else has to live through killing one."',
      ];
      self.say(lines[h % lines.length]);
      bump(self, 'vetseekVoices');
      return true;
    } catch (e) { return false; }
  }
  // Retarget one holder's plan at wave 4 while veterans bind;
  // stand the stamp down when they no longer do.
  function vetseekTick(self, v, vid, plan) {
    try {
      if (!vetseekOn() || !plan || vid === self.villagerId) return false;
      var vets = vetseekBinding(self);
      if (vets == null) {
        if (plan.vetseek) { plan.vetseek = false; bump(self, 'vetseekStanddowns'); }
        return false;
      }
      if (plan.w5seek || plan.stage === 'table') return false;
      if (plan.stage === 'standing' && hasKillWaveAtLeast(self, vid, 4)) return false;
      var picked = vetseekHeardTarget(self, vid);
      if (!picked) return false;
      var target = picked.id;
      if (plan.vetseek && (plan.needWave | 0) === 4 && plan.target === target) {
        vetseekVoice(self, v, vid, vets);
        return false;
      }
      if (picked.pref) { bump(self, 'vettrickPrefs'); vettrickVoice(self, v, vid, target); }
      plan.needWave = 4;
      plan.vetseek = true;
      if (plan.target !== target) { plan.target = target; plan.node = null; }
      plan.holdSinceDay = -1;
      if (plan.stage !== 'hunt') {
        var g = gearOf(self, vid);
        plan.stage = (g.armed && g.armored) ? 'party' : 'gear';
      }
      bump(self, 'vetseekRetargets');
      vetseekVoice(self, v, vid, vets);
      return true;
    } catch (e) { return false; }
  }

  // VETPAIR (sim-vetpair-a): second-veteran pair-hunt drive.
  // Wave5gate census: B1 readiness-held 4/16, living w4+
  // killers 0-1, diagnosis voiced, nobody voices a PLAN to
  // blood a second fighter. Vetseek (trio, any holder) and
  // vettrick both NO-GO pooled. Here the CANDIDATE (not yet
  // a wave-4 killer) holds the plan and the living veteran
  // is the named partner. Opt-in VETPAIR=1; =0/unset exact
  // old. Browser-safe typeof guard.
  function vetpairOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.VETPAIR === '1'; } catch (e) { return false; }
  }
  // Haven-sensed partner: findCompanion's willingness bars
  // (same node, trust>=15, alive, not away/engaged/exped,
  // ranger profile). wantVeteran: only a living wave-4+
  // killer the candidate can actually see at Haven — an
  // unsensed veteran is never named (perception law).
  function vetpairPartner(self, vid, hx, hy, wantVeteran) {
    try {
      var v = self.state && self.state.village;
      if (!v) return null;
      var roster = v.roster || [], trust = v.trust || {}, away = v.away || {};
      var elig = [];
      for (var i = 0; i < roster.length; i++) {
        var cid = roster[i];
        if (!cid || cid === vid || cid === self.villagerId) continue;
        if (!alive(self, cid) || away[cid]) continue;
        if (((trust[cid] === undefined) ? 10 : trust[cid]) < 15) continue;
        if (!atHaven(self, cid, hx, hy)) continue;
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        var prof = null;
        try { prof = self.npcRangeProfile ? self.npcRangeProfile(cid) : null; } catch (e) {}
        if (prof !== 'wanderer' && prof !== 'explorer') continue;
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        if (wantVeteran && !hasKillWaveAtLeast(self, cid, 4)) continue;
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
    } catch (e) { return null; }
  }
  // Voice: once per village per (vets,partner) state, naming
  // candidate + partner + true count. People planning, not
  // a rota announcement.
  function vetpairVoice(self, v, vid, pid, vets) {
    try {
      var stamp = v.vetpairVoice || {};
      var key = vets + ':' + pid;
      if (stamp.key === key) return false;
      v.vetpairVoice = { key: key };
      if (typeof self.say !== 'function') return false;
      var cand = beatName(self, vid), part = beatName(self, pid);
      var h = 0, ks = String(vid) + ':' + key;
      for (var i = 0; i < ks.length; i++) h = ((h * 31) + ks.charCodeAt(i)) >>> 0;
      var lines = vets === 1 ? [
        cand + ': "' + part + ' is the only one of us blooded on the fourth draft, and the fifth wants two alive at once. So ' + part + ' walks with me — I\'m the second, or I don\'t come home trying."',
        '"Here\'s the plan," ' + cand + ' says. "' + part + ' has the fourth-draft kill; I don\'t. We hunt together, geared, three strong, until I do. One blooded fighter holds the fifth draft shut."',
      ] : [
        cand + ': "Nobody living has blooded a fourth-draft beast, and the fifth wants two. ' + part + ' and I start it — geared, together, after a fourth-draft beast. Somebody has to be first."',
        '"We have the standing and none of the blood," ' + cand + ' says. "' + part + ', you\'re with me. We hunt in three until one of us comes home with a fourth-draft kill — then we do it again for the second."',
      ];
      self.say(lines[h % lines.length]);
      bump(self, 'vetpairVoices');
      return true;
    } catch (e) { return false; }
  }
  // Stamp/refresh the candidate's pair-hunt plan while
  // veterans bind; stand down when they no longer do.
  function vetpairTick(self, v, vid, hx, hy, plan) {
    try {
      if (!vetpairOn() || !plan || vid === self.villagerId) return false;
      var vets = vetseekBinding(self);
      if (vets == null || vets > 1) {
        if (plan.vetpair) { plan.vetpair = false; plan.vetpairPartner = null; bump(self, 'vetpairStanddowns'); }
        return false;
      }
      if (plan.w5seek || plan.stage === 'table') return false;
      if (hasKillWaveAtLeast(self, vid, 4)) return false;
      var picked = vetseekHeardTarget(self, vid);
      if (!picked) return false;
      var pid = vetpairPartner(self, vid, hx, hy, vets === 1);
      if (!pid) return false;
      if (plan.vetpair && (plan.needWave | 0) === 4 &&
          plan.target === picked.id && plan.vetpairPartner === pid) {
        vetpairVoice(self, v, vid, pid, vets);
        return false;
      }
      plan.needWave = 4;
      plan.vetpair = true;
      plan.vetpairPartner = pid;
      if (plan.target !== picked.id) { plan.target = picked.id; plan.node = null; }
      plan.holdSinceDay = -1;
      if (plan.stage !== 'hunt') {
        var g = gearOf(self, vid);
        plan.stage = (g.armed && g.armored) ? 'party' : 'gear';
      }
      bump(self, 'vetpairPlans');
      vetpairVoice(self, v, vid, pid, vets);
      return true;
    } catch (e) { return false; }
  }

  // VETASK (sim-dawnask-a): dawn-ask pair launch, vetpair's
  // successor. Vetpair NO-GO killed-at-pilot: plans stamped
  // only in zero-veteran windows, the one-veteran seed never
  // stamped (candidate-holder + sensed-veteran co-presence
  // under trust>=15 + ranger partner bars is rare), the
  // stamp never caused a departure (brain owns dawn), and
  // the voice repeated weekly (flip-flop re-keyed it). Here
  // the ask itself launches the named pair as a trio from
  // the Haven tick (deedparty/signlaunch seat), either
  // member may initiate, the partner pool is the widened
  // Haven-sensed deedparty pool (trust>=10, profile waived),
  // voice is once per PAIR, and a window that closes
  // unlaunched stands down voiced. Default ON
  // (sim-seekflip-a flip, pooled GO vs shipped);
  // opt-out VETASK=0 exact old. Browser = ON.
  function vetaskOn() {
    try { return !(typeof process !== 'undefined' && process.env && process.env.VETASK === '0'); } catch (e) { return true; }
  }
  var VETASK_COOLDOWN_DAYS = 7;
  // SEEKCONTACT (sim-seekcontact-a): dawnask's successor.
  // Dawnask pooled: launches 10, SEEK contacts 1, trickHolds
  // +12 vs control — trios met wave-4 beasts ranging blind
  // (random direction) and the gate withheld SEEK (trick
  // unknown / not all armored). Here the trio walks
  // perceived wave-4 sign (MEETSUPPLY idiom, wave 4),
  // preferring trick-known species, gate-ready or blocked.
  // Default ON layered on VETASK (sim-seekflip-a
  // flip); opt-out SEEKCONTACT=0 exact dawnask.
  // Browser = ON.
  function seekcontactOn() {
    try { return vetaskOn() && !(typeof process !== 'undefined' && process.env && process.env.SEEKCONTACT === '0'); } catch (e) { return true; }
  }
  // SEEKDECAY (sim-seekdecay-a): conversion-cost cap.
  // Signweight/signflip: directed trios convert, but
  // repeat meetings on one walk priced a village-lost
  // tail twice (248109 contacts 8, 251103 contacts 5).
  // After the first vetask SEEK contact of a directed
  // launch, stamp every trio member's expedition
  // (seekSign.seekDecayContacts) and voice once per
  // launch; villager-agency.js then applies no sign leg
  // boost and no weighted pick for that walk. Ordinary
  // encounters proceed; the 7-day relaunch cooldown can
  // send another trio. Perception-clean: only the trio's
  // own perceived contact + their own stamps are read.
  // Default ON layered on SEEKCONTACT+VETASK+
  // SIGNWEIGHT (sim-seekflip-a flip); opt-out
  // SEEKDECAY=0 (or SIGNWEIGHT=0): exact old stack,
  // no stamp/stat/voice. Browser = ON.
  function seekdecayOn() {
    try { return seekcontactOn() && !(typeof process !== 'undefined' && process.env && (process.env.SIGNWEIGHT === '0' || process.env.SEEKDECAY === '0')); } catch (e) { return true; }
  }
  function seekDecayStamp(self, vid, plan) {
    try {
      if (!seekdecayOn()) return false;
      var members = [vid];
      var party = (plan && plan.party) || [];
      for (var i = 0; i < party.length; i++)
        if (party[i] && members.indexOf(party[i]) < 0) members.push(party[i]);
      var ae = null;
      try { ae = self.agencyState ? self.agencyState() : null; } catch (e) {}
      var stamped = 0, voicedAlready = false;
      for (var m = 0; m < members.length; m++) {
        var ex = ae && ae.exped && ae.exped[members[m]];
        if (ex && ex.seekSign) {
          if (ex.seekSign.seekDecayVoiced) voicedAlready = true;
          ex.seekSign.seekDecayContacts =
            (ex.seekSign.seekDecayContacts || 0) + 1;
          stamped++;
        }
      }
      if (!stamped) { bump(self, 'seekDecayUnstampedContacts'); return false; }
      bump(self, 'seekDecayStamps');
      if (!voicedAlready) {
        for (var n = 0; n < members.length; n++) {
          var ex2 = ae && ae.exped && ae.exped[members[n]];
          if (ex2 && ex2.seekSign) ex2.seekSign.seekDecayVoiced = true;
        }
        var nm = 'Someone';
        try { nm = self.displayName ? self.displayName(vid) : nm; } catch (e) {}
        if (self.say) self.say('◈ ' + nm + ': "One meeting on this sign is the errand. Whatever happens here, we don\'t court it again this walk."');
        bump(self, 'seekDecayVoices');
      }
      return true;
    } catch (e) { return false; }
  }
  var SEEK_SIGN_MAX_AGE = 14;
  // Note one perceived wave-4 sign. Teller must be alive, or
  // an ally who was there alive to tell it; solo death tells
  // nobody. Place is where the teller perceived it.
  function seekSignNote(self, mid, vid, kind, allies, place) {
    try {
      if (!seekcontactOn() || !mid || !vid || mid === 'suburb') return null;
      if (monsterWaveOf(self, mid) !== 4) return null;
      var isScholar = !!(self.villagerId && vid === self.villagerId);
      var teller = null;
      if (alive(self, vid)) teller = vid;
      else if (!isScholar) {
        var list = allies || [];
        for (var i = 0; i < list.length; i++) if (list[i] && alive(self, list[i])) { teller = list[i]; break; }
      }
      if (!teller) return null;
      var node = null;
      if (place && place.x != null && place.y != null) node = { nx: place.x, ny: place.y };
      else if (isScholar) {
        try { if (self.map && self.map.px != null && self.map.py != null) node = { nx: self.map.px, ny: self.map.py }; } catch (e) {}
      } else {
        try { node = self.npcNode ? self.npcNode(vid) : null; } catch (e) {}
        if (!node && teller !== vid) { try { node = self.npcNode ? self.npcNode(teller) : null; } catch (e) {} }
      }
      if (!node || node.nx == null || node.ny == null) return null;
      var v = self.state && self.state.village;
      if (!v) return null;
      v.seekSigns = v.seekSigns || [];
      var day = (place && place.day != null) ? place.day : meetDay(self);
      for (var j = 0; j < v.seekSigns.length; j++) {
        var e = v.seekSigns[j];
        if (e && e.mid === mid && e.day === day && e.source === teller && e.x === node.nx && e.y === node.ny) return e;
      }
      var sign = { mid: mid, x: node.nx, y: node.ny, day: day, source: teller, kind: kind || 'met' };
      v.seekSigns.push(sign);
      while (v.seekSigns.length > 16) v.seekSigns.shift();
      bump(self, 'seekSignsNoted');
      return sign;
    } catch (e) { return null; }
  }
  // Freshest usable wave-4 sign for ranging from Haven, or
  // null. Preference: target+trick-known, trick-known,
  // target, freshest — the gate's SEEK opens only on a
  // trick the village knows, so sign of a known beast is
  // worth more than fresher sign of an unknown one.
  function seekAimSign(self, hx, hy, targetId) {
    try {
      var v = self.state && self.state.village;
      var signs = (v && v.seekSigns) || [];
      if (!signs.length) return null;
      var day = meetDay(self);
      var best = null, bestScore = -1;
      for (var i = 0; i < signs.length; i++) {
        var sg = signs[i];
        if (!sg || sg.x == null || sg.y == null) continue;
        if (sg.x === hx && sg.y === hy) continue;
        if (day - sg.day > SEEK_SIGN_MAX_AGE) continue;
        var trick = false;
        try { trick = !!(self.villageKnowsTrick && self.villageKnowsTrick(sg.mid)); } catch (e) {}
        var score = (trick ? 2 : 0) + (sg.mid === targetId ? 1 : 0);
        if (score > bestScore || (score === bestScore && best && sg.day > best.day)) {
          best = sg; bestScore = score;
        }
      }
      return best;
    } catch (e) { return null; }
  }
  // Directed-launch voice: source/species/direction/age all
  // from the sign store, truthful by construction; trick
  // claimed only when the village knows it.
  function seekDirectedVoice(self, cand, sg, hx, hy) {
    try {
      if (typeof self.say !== 'function') return false;
      var holder = beatName(self, cand);
      var src = beatName(self, sg.source);
      var sp = meetSpeciesPhrase(self, sg.mid);
      var dir = meetDirection(hx, hy, sg.x, sg.y);
      var age = meetAgePhrase(meetDay(self) - sg.day);
      var saw = sg.kind === 'gave-room' ? 'saw' : sg.kind === 'evaded' ? 'slipped past' : 'met';
      var who = sg.source === cand ? 'I ' + saw : src + ' ' + saw;
      var trick = false;
      try { trick = !!(self.villageKnowsTrick && self.villageKnowsTrick(sg.mid)); } catch (e) {}
      var lines = trick ? [
        holder + ': "' + who + ' ' + sp + ' ' + dir + ' of here ' + age + ', and we know its trick. We walk that sign, three strong and armored, until it shows."',
        '"' + who + ' ' + sp + ' ' + dir + ' of Haven, ' + age + '," ' + holder + ' says. "That is fourth-draft country and the fire taught us its trick. We hunt the sign, not the whole wild."',
      ] : [
        holder + ': "' + who + ' ' + sp + ' ' + dir + ' of here ' + age + '. We do not know its trick yet — we walk that sign three strong and learn it or leave it."',
        '"' + who + ' ' + sp + ' ' + dir + ' of Haven, ' + age + '," ' + holder + ' says. "No more ranging blind after a fourth-draft kill. We go where one was seen."',
      ];
      self.say(lines[meetHash(String(cand) + ':seek:' + meetDay(self)) % lines.length]);
      bump(self, 'seekVoices');
      return true;
    } catch (e) { return false; }
  }
  function vetaskPairKey(a, b) {
    return [String(a), String(b)].sort().join('|');
  }
  // Ask voice: once per unordered pair EVER (pair-keyed map
  // on the village), naming candidate + partner + true
  // count. Flip-flop (partner asks candidate next week)
  // hits the same key and stays silent.
  function vetaskVoice(self, v, cand, part, vets) {
    try {
      var seen = v.vetaskVoicePairs || {};
      var key = vetaskPairKey(cand, part);
      if (seen[key]) return false;
      seen[key] = true; v.vetaskVoicePairs = seen;
      if (typeof self.say !== 'function') return false;
      var cn = beatName(self, cand), pn = beatName(self, part);
      var h = 0, ks = key + ':' + vets;
      for (var i = 0; i < ks.length; i++) h = ((h * 31) + ks.charCodeAt(i)) >>> 0;
      var lines = vets === 1 ? [
        cn + ' asks ' + pn + ' straight out at Haven: "You\'re the only one of us blooded on the fourth draft, and the fifth wants two alive at once. Walk with me — I\'m the second, or I don\'t come home trying." ' + pn + ' picks up their weapon. "Then we walk. Three strong."',
        '"Here\'s the ask," ' + cn + ' says to ' + pn + '. "You have the fourth-draft kill; I don\'t. We hunt together, geared, three strong, until I do. One blooded fighter holds the fifth draft shut." ' + pn + ' nods. "Together, then."',
      ] : [
        cn + ' asks ' + pn + ' straight out at Haven: "Nobody living has blooded a fourth-draft beast, and the fifth wants two. Start it with me — geared, three strong, after a fourth-draft beast. Somebody has to be first." ' + pn + ' picks up their weapon. "Then we walk."',
        '"We have the standing and none of the blood," ' + cn + ' says to ' + pn + '. "You\'re with me. We hunt in three until one of us comes home with a fourth-draft kill — then we do it again for the second." ' + pn + ' nods. "Together, then."',
      ];
      self.say(lines[h % lines.length]);
      bump(self, 'vetaskVoices');
      return true;
    } catch (e) { return false; }
  }
  // Standdown voice: the window closed unlaunched. Speaker
  // is the living candidate, else the living partner; both
  // dead is counted silent by the caller.
  function vetaskStanddownVoice(self, cand, part, reason) {
    try {
      var speaker = alive(self, cand) ? cand : (alive(self, part) ? part : null);
      if (!speaker || typeof self.say !== 'function') return false;
      var cn = beatName(self, cand), pn = beatName(self, part);
      var sn = beatName(self, speaker);
      var why = reason === 'blooded'
        ? 'the second kill is banked — the fifth draft has its two'
        : reason === 'dead'
          ? 'one of us isn\'t coming back to walk it'
          : 'the fifth draft no longer waits on our blood';
      self.say(sn + ': "' + cn + ' and ' + pn + ' were going to hunt the fourth draft together. That ask stands down — ' + why + '."');
      return true;
    } catch (e) { return false; }
  }
  // Close the active pair if its window ended unlaunched:
  // binding gone, candidate blooded by other means, or a
  // member dead. Voiced once, then cleared so a new pair
  // may form under a later window.
  function vetaskCloseWindow(self, v, vets) {
    try {
      var pair = v.vetaskPair;
      if (!pair || pair.launched) return false;
      var reason = null;
      if (vets == null || vets > 1) reason = 'window';
      else if (hasKillWaveAtLeast(self, pair.cand, 4)) reason = 'blooded';
      else if (!alive(self, pair.cand) || !alive(self, pair.part)) reason = 'dead';
      if (!reason) return false;
      vetaskStanddownVoice(self, pair.cand, pair.part, reason);
      bump(self, 'vetaskStanddowns');
      v.vetaskPair = null;
      return true;
    } catch (e) { return false; }
  }
  // LAUNCHCENSUS (sim-launchsupply-a): gate-by-gate census
  // of the dawn-ask path. Opt-in LAUNCHCENSUS=1 only;
  // unset/=0/browser exact old (no writes, no RNG, no
  // voice, no extra reads — detail builders run only
  // under the flag). One deduped note per
  // (day, initiator, outcome code) on v.launchCensus.
  function launchCensusOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.LAUNCHCENSUS === '1'; } catch (e) { return false; }
  }
  function launchCensusNote(v, day, vid, code, detail) {
    if (!launchCensusOn() || !v) return;
    try {
      var c = v.launchCensus || (v.launchCensus = { log: [], seen: {}, calls: 0 });
      c.calls++;
      var key = day + '|' + vid + '|' + code;
      if (c.seen[key]) return;
      c.seen[key] = 1;
      var row = { day: day, vid: vid, code: code };
      if (detail) for (var k in detail) row[k] = detail[k];
      c.log.push(row);
    } catch (e) {}
  }
  // Census-only alternative scan: sensed pool members
  // (deedpartyCandidates, perception-clean) other than
  // the named ids who already carry weapon+armor
  // (gearOf pure read, no gear-up) — a skipped usable
  // alternative is what makes a block silent/defective
  // rather than truthful unreadiness.
  function launchCensusAlts(self, vid, hx, hy, exclude) {
    var out = [];
    try {
      var pool = deedpartyCandidates(self, vid, hx, hy);
      for (var i = 0; i < pool.length; i++) {
        var cid = pool[i].id;
        if (exclude.indexOf(cid) !== -1) continue;
        var g = gearOf(self, cid);
        if (g.armed && g.armored) out.push(cid);
      }
    } catch (e) {}
    return out;
  }

  // ASKSWEEP (sim-launchsupply-a): ask-seat supply.
  // Census 267101-116: binding dawns 352, deepest gate
  // no-initiator 210/345 blocked (61%) — the ask only
  // evaluates on a ranger's Haven tick (agency profile
  // gate), and rangers are usually out; plan-holders
  // at Haven on 73 of those dawns never got the tick.
  // Sweep seat: winPlanBondsTick runs every agency
  // tick; plan-holders home at Haven (bonds actor
  // idiom, perception-clean) attempt the dawn ask,
  // mirroring agency night/indoor/danger gates.
  // Opt-in ASKSWEEP=1 only; unset/=0/browser exact
  // old (no sweep, hunt stage still blocks).
  function asksweepOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.ASKSWEEP === '1'; } catch (e) { return false; }
  }
  // ASKGATE (sim-askgate-a): ASKSWEEP cost gate.
  // Launchsupply pilot NO-GO people 45->58: cost was
  // timing/repeats (267105 three vets=0 launches
  // d49/57/66; 267103 binding 4 dawns, sweep launch
  // d48, people +7), not blind walks (all launches
  // directed; heard target already required inside
  // vetaskDawnAsk). Gate BOTH sweep effects (seat +
  // lesser-hunt veto removal): open only after
  // veterans bind continuously >= 7 days (one weekly
  // standing-voice cycle for the ordinary ask) AND
  // (vets==1 one-away OR never launched first-blood).
  // Closed = exact shipped ask. Opt-in ASKGATE=1
  // layered on ASKSWEEP=1; alone/off/browser exact
  // old (no stamps/stats/voice). Perception-clean:
  // binding/vets is the voiced shortfall, last
  // launch is the village's own memory.
  var ASKGATE_WAIT_DAYS = 7;
  function askgateOn() {
    try { return asksweepOn() && typeof process !== 'undefined' && process.env && process.env.ASKGATE === '1'; } catch (e) { return false; }
  }
  // Stamp/clear binding persistence, judge openness.
  // vets null = not binding (clear, closed). Called
  // only under askgateOn.
  function askgateOpen(self, v, vets, day) {
    try {
      if (vets == null || vets > 1) {
        if (v && v.askgateBindSinceDay != null)
          v.askgateBindSinceDay = null;
        return false;
      }
      if (v.askgateBindSinceDay == null)
        v.askgateBindSinceDay = day;
      if (day - v.askgateBindSinceDay < ASKGATE_WAIT_DAYS)
        return false;
      return vets === 1 || v.vetaskLastLaunchDay == null;
    } catch (e) { return false; }
  }
  function askSweepTick(self, hx, hy) {
    try {
      if (!asksweepOn() || !vetaskOn()) return false;
      var v = self.state && self.state.village;
      if (!v || !v.winPlan) return false;
      var sweepVets = vetseekBinding(self);
      if (askgateOn()) {
        var sweepDay = meetDay(self);
        if (!askgateOpen(self, v, sweepVets, sweepDay)) {
          if (sweepVets != null) {
            if (v.askgateBlockStatDay !== sweepDay) {
              v.askgateBlockStatDay = sweepDay;
              bump(self, 'askGateSweepBlockedDays');
            }
            launchCensusNote(v, sweepDay, 'sweep',
              'askgate-closed', { vets: sweepVets,
                bindSinceDay: v.askgateBindSinceDay != null
                  ? v.askgateBindSinceDay : null,
                lastLaunchDay: v.vetaskLastLaunchDay != null
                  ? v.vetaskLastLaunchDay : null });
          }
          return false;
        }
        if (v.askgateOpenStatDay !== sweepDay) {
          v.askgateOpenStatDay = sweepDay;
          bump(self, 'askGateSweepOpenDays');
        }
      } else if (sweepVets == null) return false;
      try { if (self.isNight && self.isNight()) return false; } catch (e) {}
      var actors = planActorsAtHaven(self, hx, hy);
      for (var i = 0; i < actors.length; i++) {
        var vid = actors[i];
        var plan = v.winPlan[vid];
        if (!plan || plan.w5seek) continue;
        try {
          if (self.objOf) {
            var oo = self.objOf(vid);
            if (oo && oo.indoor && oo.state === 'indoor') {
              var brainExped = false;
              try {
                if (typeof self.vbrainCommit === 'function') {
                  var bc = self.vbrainCommit(vid);
                  brainExped = !!(bc && bc.kind === 'EXPEDITION' &&
                    bc.day === ((self.state.scholar || {}).day || 0));
                }
              } catch (e2) {}
              if (!brainExped) continue;
            }
          }
          if (self.npcTrigger && self.npcTrigger(vid, 'expedition_launch')) continue;
        } catch (e) {}
        bump(self, 'askSweepTries');
        if (vetaskDawnAsk(self, v, vid, hx, hy, plan)) {
          bump(self, 'askSweepLaunches');
          return true;
        }
      }
      return false;
    } catch (e) { return false; }
  }

  // Dawn ask + launch. Initiator vid is at Haven on the
  // agency tick (upstream ranger/commit/Haven/night/danger
  // gates reused, not bypassed). Candidate-initiated
  // (stage gear/party, non-killer) or veteran-initiated
  // (vets==1, the living veteran asks a sensed candidate).
  // Partner/candidate from the widened Haven-sensed pool;
  // an unsensed veteran is never named. Launch is a trio
  // or nothing today (fight-gate SEEK needs three).
  function vetaskDawnAsk(self, v, vid, hx, hy, plan) {
    try {
      if (!vetaskOn() || !plan || vid === self.villagerId) return false;
      if (!alive(self, vid)) return false;
      var day = meetDay(self);
      var vets = vetseekBinding(self);
      vetaskCloseWindow(self, v, vets);
      if (vets == null || vets > 1) {
        if (launchCensusOn()) {
          var sub = 'other', det = { vets: vets };
          try {
            var df = self.standingDeferral ? self.standingDeferral(5) : null;
            var rd = self.waveUnlockReady ? self.waveUnlockReady(5) : null;
            det.deferred = !!(df && df.deferred);
            det.grandfathered = !!(df && df.grandfathered);
            det.capped = df && df.capped != null ? df.capped : null;
            det.threshold = df && df.threshold != null ? df.threshold : null;
            det.short = rd ? (rd.short || []) : null;
            det.rdVets = rd ? (rd.veterans | 0) : null;
            if (det.grandfathered) sub = 'wave5-released';
            else if (det.deferred) sub = 'veterans-met';
            else if (rd && rd.ready) sub = 'readiness-met';
            else if (det.capped != null && det.threshold != null &&
                     det.capped < det.threshold) sub = 'standing-short';
          } catch (e) {}
          det.sub = sub;
          launchCensusNote(v, day, vid, 'binding-none', det);
        }
        return false;
      }
      if (plan.w5seek) {
        launchCensusNote(v, day, vid, 'w5seek-plan', { vets: vets, stage: plan.stage || null });
        return false;
      }
      if (plan.vetaskTryDay === day) {
        launchCensusNote(v, day, vid, 'tryday', { vets: vets });
        return false;
      }
      try {
        if ((v.away || {})[vid]) {
          launchCensusNote(v, day, vid, 'away-engaged-exped', { vets: vets, which: 'away' });
          return false;
        }
        if (self.isEngaged && self.isEngaged(vid)) {
          launchCensusNote(v, day, vid, 'away-engaged-exped', { vets: vets, which: 'engaged' });
          return false;
        }
        var a0 = self.agencyState ? self.agencyState() : null;
        if (a0 && a0.exped && a0.exped[vid]) {
          launchCensusNote(v, day, vid, 'away-engaged-exped', { vets: vets, which: 'exped' });
          return false;
        }
      } catch (e) {}
      var vidKiller = hasKillWaveAtLeast(self, vid, 4);
      var cand = null, part = null;
      if (!vidKiller) {
        // ASKSWEEP (sim-launchsupply-a): a lesser hunt
        // (needWave<4, target wave<4 or none) does not
        // veto the ask while veterans bind — census:
        // stage-blocked hunt plans were mostly targetless
        // pair hunts. Table/standing and wave-4+ hunts
        // still block. Opt-in only; off exact old.
        var lesserHunt = plan.stage === 'hunt' && asksweepOn() &&
          (!askgateOn() || askgateOpen(self, v, vets, day)) &&
          (plan.needWave | 0) < 4 &&
          (!plan.target || (monsterWaveOf(self, plan.target) | 0) < 4);
        if (!lesserHunt && plan.stage === 'hunt' && askgateOn() &&
            (plan.needWave | 0) < 4 &&
            (!plan.target || (monsterWaveOf(self, plan.target) | 0) < 4))
          launchCensusNote(v, day, vid, 'askgate-closed',
            { vets: vets, stage: plan.stage,
              bindSinceDay: v.askgateBindSinceDay != null
                ? v.askgateBindSinceDay : null,
              lastLaunchDay: v.vetaskLastLaunchDay != null
                ? v.vetaskLastLaunchDay : null });
        if (!lesserHunt &&
            (plan.stage === 'table' || plan.stage === 'standing' ||
            plan.stage === 'hunt')) {
          launchCensusNote(v, day, vid, 'stage-blocked', { vets: vets, stage: plan.stage });
          return false;
        }
        cand = vid;
      } else if (vets === 1) {
        part = vid; // veteran initiates; candidate picked below
      } else {
        launchCensusNote(v, day, vid, 'killer-not-candidate', { vets: vets, stage: plan.stage || null });
        return false;
      }
      // One active pair per village: a voiced unlaunched
      // pair retries; no second pair voices over it. A
      // launched pair may re-launch after cooldown.
      var active = v.vetaskPair || null;
      if (active && !active.launched &&
          active.cand !== cand && active.part !== part &&
          !(cand && active.cand === cand) &&
          !(part && active.part === part)) {
        // Another pair holds the ask; only its members retry.
        if (vid !== active.cand && vid !== active.part) {
          launchCensusNote(v, day, vid, 'active-pair-other',
            { vets: vets, pairCand: active.cand, pairPart: active.part,
              pairDay: active.day != null ? active.day : null,
              pairAge: active.day != null ? day - active.day : null });
          return false;
        }
      }
      var picked = vetseekHeardTarget(self, cand || part);
      if (!picked) {
        launchCensusNote(v, day, vid, 'heard-none', { vets: vets, cand: cand, part: part });
        return false;
      }
      plan.vetaskTryDay = day;
      // Resolve the other member from the widened sensed pool.
      var pool = deedpartyCandidates(self, vid, hx, hy);
      var tries = 0;
      var lcWrong = 0, lcMismatch = 0, lcTryFails = [], lcUntried = [];
      for (var i = 0; i < pool.length && tries < 3; i++) {
        var cid = pool[i].id;
        if (cand) {
          // Partner: the sensed living veteran, or (0 vets)
          // any widened sensed partner.
          if (vets === 1 && !hasKillWaveAtLeast(self, cid, 4)) { lcWrong++; continue; }
          if (active && !active.launched && active.cand === cand &&
              active.part !== cid) { lcMismatch++; continue; }
        } else {
          // Candidate: non-killer, no w5seek/table plan.
          if (hasKillWaveAtLeast(self, cid, 4)) { lcWrong++; continue; }
          var cp0 = (v.winPlan || {})[cid] || null;
          if (cp0 && (cp0.w5seek || cp0.stage === 'table')) { lcWrong++; continue; }
          if (active && !active.launched && active.part === part &&
              active.cand !== cid) { lcMismatch++; continue; }
        }
        tries++;
        var lcLaunch = companionLaunchable(self, cid);
        var lcGear = gearOf(self, cid);
        if (lcLaunch && lcGear.armed) {
          if (cand) part = cid; else cand = cid;
          break;
        }
        if (launchCensusOn()) lcTryFails.push({ id: cid, launchable: !!lcLaunch,
          armed: !!lcGear.armed, armored: !!lcGear.armored,
          health: (v.health || {})[cid] != null ? v.health[cid] : 100,
          sick: !!((v.sick || {})[cid]) });
      }
      if (!cand || !part) {
        bump(self, 'vetaskBlocks');
        if (launchCensusOn()) {
          // Eligible-type pool members past the tries cap
          // who already carry weapon+armor: skipped usable
          // alternatives (silent block evidence).
          for (var ui = 0; ui < pool.length; ui++) {
            var uid = pool[ui].id;
            if (lcTryFails.some(function (f) { return f.id === uid; })) continue;
            if (cand && vets === 1 && !hasKillWaveAtLeast(self, uid, 4)) continue;
            if (!cand && hasKillWaveAtLeast(self, uid, 4)) continue;
            var ug = gearOf(self, uid);
            if (ug.armed && ug.armored) lcUntried.push(uid);
          }
          launchCensusNote(v, day, vid, 'pool-none',
            { vets: vets, cand: cand, part: part, poolSize: pool.length,
              tries: tries, wrongType: lcWrong, pairMismatch: lcMismatch,
              tryFails: lcTryFails, untriedArmedArmored: lcUntried,
              sub: !pool.length ? 'pool-empty'
                : tries >= 3 ? 'tries-exhausted'
                : lcMismatch && !tries ? 'pair-mismatch-only'
                : !tries ? 'wrong-type-only' : 'tries-failed' });
        }
        return false;
      }
      // Candidate must be armed + launchable (gear them as
      // departure would); the veteran partner likewise when
      // they initiated (pool path already judged them).
      var candLaunch = companionLaunchable(self, cand);
      var candGear = gearOf(self, cand);
      if (!candLaunch || !candGear.armed) {
        bump(self, 'vetaskBlocks');
        launchCensusNote(v, day, vid, candLaunch ? 'cand-unarmed' : 'cand-unlaunchable',
          { vets: vets, cand: cand, part: part, armed: !!candGear.armed,
            armored: !!candGear.armored,
            health: (v.health || {})[cand] != null ? v.health[cand] : 100,
            sick: !!((v.sick || {})[cand]) });
        return false;
      }
      if (part === vid) {
        var partLaunch = companionLaunchable(self, part);
        var partGear = gearOf(self, part);
        if (!partLaunch || !partGear.armed) {
          bump(self, 'vetaskBlocks');
          launchCensusNote(v, day, vid, partLaunch ? 'part-unarmed' : 'part-unlaunchable',
            { vets: vets, cand: cand, part: part, armed: !!partGear.armed,
              armored: !!partGear.armored,
              health: (v.health || {})[part] != null ? v.health[part] : 100,
              sick: !!((v.sick || {})[part]) });
          return false;
        }
      }
      // Form/refresh the active pair and voice once per pair.
      if (!active || active.cand !== cand || active.part !== part) {
        active = { cand: cand, part: part, day: day, launched: false };
        v.vetaskPair = active;
        bump(self, 'vetaskAsks');
      }
      vetaskVoice(self, v, cand, part, vets);
      // Launch gates: cooldown + pantry. Blocked today =
      // voiced pair stays active, retries silently.
      if (v.vetaskLastLaunchDay != null &&
          day - v.vetaskLastLaunchDay < VETASK_COOLDOWN_DAYS) {
        bump(self, 'vetaskBlocks');
        launchCensusNote(v, day, vid, 'cooldown',
          { vets: vets, cand: cand, part: part, lastLaunchDay: v.vetaskLastLaunchDay });
        return false;
      }
      var pd = pantryDays(self);
      if (pd != null && pd < 3) {
        bump(self, 'vetaskBlocks');
        launchCensusNote(v, day, vid, 'pantry',
          { vets: vets, cand: cand, part: part, pantryDays: pd });
        return false;
      }
      // Stamp the candidate plan so the trio scan + fight
      // gate read it; third from the Haven-sensed scan.
      var cplan = null;
      try { cplan = self.winPlanOf ? self.winPlanOf(cand) : null; } catch (e) {}
      if (!cplan) {
        bump(self, 'vetaskBlocks');
        launchCensusNote(v, day, vid, 'no-cplan', { vets: vets, cand: cand, part: part });
        return false;
      }
      cplan.needWave = 4;
      cplan.vetask = true;
      cplan.vetaskPartner = part;
      if (cplan.target !== picked.id) { cplan.target = picked.id; cplan.node = null; }
      var third = null;
      try {
        third = self.winPlanSecondCompanion
          ? self.winPlanSecondCompanion(cand, hx, hy, part) : null;
      } catch (e) { third = null; }
      var thirdLaunch = (third && third !== cand && third !== part)
        ? companionLaunchable(self, third) : false;
      var thirdGear = third ? gearOf(self, third) : { armed: false, armored: false };
      if (!third || third === cand || third === part ||
          !thirdLaunch || !thirdGear.armed) {
        bump(self, 'vetaskBlocks');
        if (launchCensusOn()) launchCensusNote(v, day, vid,
          !third || third === cand || third === part ? 'third-none'
            : thirdLaunch ? 'third-unarmed' : 'third-unlaunchable',
          { vets: vets, cand: cand, part: part, third: third,
            armed: !!thirdGear.armed, armored: !!thirdGear.armored,
            health: third && (v.health || {})[third] != null ? v.health[third] : null,
            sick: third ? !!((v.sick || {})[third]) : null,
            altsArmedArmored: launchCensusAlts(self, vid, hx, hy,
              [vid, cand, part, third].filter(Boolean)) });
        return false;
      }
      var members = [cand, part, third];
      // SEEKCONTACT gate-ready trio: the fight gate's SEEK
      // needs three armed AND armored; sending less only
      // earns an outmatched avoid. Block today, pair retries.
      if (seekcontactOn()) {
        for (var gi = 0; gi < members.length; gi++) {
          var gg = gearOf(self, members[gi]);
          if (!gg.armed || !gg.armored) {
            bump(self, 'vetaskBlocks');
            bump(self, 'seekArmorBlocks');
            if (launchCensusOn()) launchCensusNote(v, day, vid, 'armor-block',
              { vets: vets, cand: cand, part: part, third: third,
                member: members[gi],
                role: gi === 0 ? 'cand' : gi === 1 ? 'part' : 'third',
                armed: !!gg.armed, armored: !!gg.armored,
                memberGear: members.map(function (mm) {
                  var mg = gearOf(self, mm);
                  return { id: mm, armed: !!mg.armed, armored: !!mg.armored };
                }),
                altsArmedArmored: launchCensusAlts(self, vid, hx, hy,
                  [vid, cand, part, third].filter(Boolean)) });
            return false;
          }
        }
      }
      // Shared ranging target, deedparty shape. SEEKCONTACT:
      // fresh perceived wave-4 sign aims the trio (long trip,
      // work the sign ground); no fresh sign = blind dawnask
      // ranging below, counted at launch.
      var seekAim = seekcontactOn() ? seekAimSign(self, hx, hy, picked.id) : null;
      var tx = null, ty = null, dur = null;
      if (seekAim) {
        tx = seekAim.x; ty = seekAim.y; dur = 20;
        cplan.target = seekAim.mid; cplan.node = null;
      } else if (cplan.node) { tx = cplan.node.nx; ty = cplan.node.ny; }
      else {
        var maxD = 3;
        try { maxD = self.npcMaxDist ? self.npcMaxDist(cand) : 3; } catch (e) {}
        var dist = 1 + Math.floor(Math.random() * Math.max(1, maxD));
        var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
        var d = dirs[Math.floor(Math.random() * dirs.length)];
        tx = Math.max(0, Math.min(8, hx + d[0] * dist));
        ty = Math.max(0, Math.min(8, hy + d[1] * dist));
      }
      if (dur == null) dur = 8 + Math.floor(Math.random() * 13);
      for (var m = 0; m < members.length; m++) {
        self.startExpedition(members[m], hx, hy, false,
          { tx: tx, ty: ty, duration: dur });
        var am = null;
        try { am = self.agencyState ? self.agencyState() : null; } catch (e) {}
        if (am && !(am.exped && am.exped[members[m]])) {
          bump(self, 'vetaskBlocks');
          launchCensusNote(v, day, vid, 'exped-fail',
            { vets: vets, cand: cand, part: part, third: third,
              member: members[m], memberIndex: m });
          return false;
        }
        if (m === 0) bump(self, 'partyInvites');
      }
      cplan.stage = 'hunt';
      cplan.party = [part, third];
      cplan.holdSinceDay = -1;
      [part, third].forEach(function (mid) {
        try {
          var mp = self.winPlanOf ? self.winPlanOf(mid) : null;
          if (mp && !mp.w5seek) {
            mp.stage = 'hunt';
            mp.party = members.filter(function (x) { return x !== mid; });
            mp.target = cplan.target; mp.node = cplan.node;
            mp.needWave = 4; mp.vetask = true;
            if (mid === part) mp.vetaskPartner = cand;
          }
        } catch (e) {}
      });
      active.launched = true;
      active.launchDay = day;
      v.vetaskLastLaunchDay = day;
      bump(self, 'partyDepartures');
      bump(self, 'partyTrios');
      bump(self, 'vetaskLaunches');
      bump(self, 'vetaskTrios');
      if (seekcontactOn()) {
        if (seekAim) {
          bump(self, 'seekDirectedLaunches');
          try {
            var ae = self.agencyState ? self.agencyState() : null;
            for (var mi = 0; mi < members.length; mi++) {
              var ex = ae && ae.exped && ae.exped[members[mi]];
              if (ex) ex.seekSign = { mid: seekAim.mid, x: seekAim.x, y: seekAim.y, day: seekAim.day, source: seekAim.source, holder: cand };
            }
          } catch (e) {}
          seekDirectedVoice(self, cand, seekAim, hx, hy);
        } else bump(self, 'seekBlindLaunches');
      }
      try {
        if (typeof self.winPlanDepartLaunchBeat === 'function')
          self.winPlanDepartLaunchBeat(cand, [part, third]);
      } catch (e) {}
      launchCensusNote(v, day, vid,
        seekAim ? 'launched-directed' : 'launched-blind',
        { vets: vets, cand: cand, part: part, third: third });
      return true;
    } catch (e) { return false; }
  }

  // HOLDERSUCC (sim-holdersucc-a): holder succession. Measured
  // (sim-unlocksit-a seed 191107): sole w5seek holder stamped at
  // health 6 on unlock day, died next day, no successor ever
  // stamped in 31d runway — stamping is opportunistic per-holder
  // HavenTick, death deletes the plan, no memory survives.
  // Opt-in HOLDERSUCC=1 under W5SEEK during measurement;
  // =0/unset exact old (no stamp, no voice, no memory write).
  function holdersuccOn() {
    try { return w5seekOn() && typeof process !== 'undefined' && process.env && process.env.HOLDERSUCC === '1'; } catch (e) { return false; }
  }
  function healthOf(self, v, vid) {
    try { var h = (v.health || {})[vid]; return h != null ? h : 100; } catch (e) { return 100; }
  }
  // Fit to carry the deed: alive, health at/above the 70
  // launchability bar (companionLaunchable), not sick. Away /
  // on-expedition fit holders count — they are doing the job.
  function holderFit(self, v, vid) {
    try {
      if (!alive(self, vid)) return false;
      if ((v.sick || {})[vid]) return false;
      return healthOf(self, v, vid) >= 70;
    } catch (e) { return false; }
  }
  function holderSuccVoice(self, succVid, predName, reason, faced) {
    try {
      if (typeof self.say !== 'function') return false;
      var name = beatName(self, succVid);
      var why = reason === 'died' ? predName + ' is dead'
        : reason === 'sick' ? predName + ' is sick in bed'
        : predName + ' is hurt too badly to walk out';
      var deed = faced === 1 ? 'one Producer faced, one still to meet'
        : 'two different Producers still to face';
      var lines = [
        name + ': "' + why + ', and the ledger still wants ' + deed + '. I\'ll carry that errand now — meeting one counts, even if we run."',
        (tableSet(self) ? '"' + why + '," ' + name + ' says at the fire. "The full seat still wants ' + deed + '. Somebody has to go and be seen by one. I\'ll go."' : '"' + why + '," ' + name + ' says at the fire. "The ledger still wants ' + deed + '. Somebody has to go and be seen by one. I\'ll go."'),
        name + ' takes up the errand ' + predName + ' was carrying. "' + why + ' — but the deed doesn\'t die with that. We still need ' + deed + ', and I\'m fit to walk."',
      ];
      var h = 0; var key = String(succVid) + ':' + predName + ':' + reason;
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      self.say(lines[h % lines.length]);
      bump(self, 'holderSuccVoices');
      return true;
    } catch (e) { return false; }
  }
  // Succession tick: piggybacks winPlanBondsTick head (agency
  // calls it every tick; bonds' national early-return is after).
  // Stamps a successor only when a predecessor holder existed
  // and no living fit holder remains. Successor is Haven-sensed
  // (atHaven filter, findCompanion precedent), armed, fit, can
  // walk; ranking deterministic, no RNG. No eligible successor
  // = no stamp, no voice (retried next tick).
  function holderSuccTick(self, hx, hy) {
    try {
      if (!holdersuccOn()) return false;
      var v = self.state && self.state.village;
      if (!v || !v.winPlan) return false;
      var seat = null;
      try { seat = self.tableSeat ? self.tableSeat() : null; } catch (e) {}
      var faced = (seat && seat.detail && seat.detail.w5 != null) ? (seat.detail.w5 | 0) : null;
      var er = seatErrand(self, seat);
      if (!er.want || faced == null) return false;
      if (er.waves.indexOf(5) !== -1 && faced >= er.want) return false;
      var uw = 0;
      try { uw = self.unlockedWave ? self.unlockedWave() : 0; } catch (e) {}
      if ((uw | 0) < 5) return false;
      var day = 0;
      try { day = (self.state.scholar || {}).day || 0; } catch (e) {}
      var holders = [];
      for (var hid in v.winPlan) {
        if (!Object.prototype.hasOwnProperty.call(v.winPlan, hid)) continue;
        var hp = v.winPlan[hid];
        if (hp && hp.w5seek && (hp.needWave | 0) === 5) holders.push(hid);
      }
      for (var i = 0; i < holders.length; i++) {
        if (holderFit(self, v, holders[i])) {
          v.holderSuccMemory = { vid: holders[i], name: beatName(self, holders[i]), day: day };
          return false;
        }
      }
      if (holders.length) {
        // Remember the unfit holder too: if they die before the
        // next tick their plan is deleted, and memory is the only
        // record a deed holder ever existed (191107 shape).
        v.holderSuccMemory = { vid: holders[0], name: beatName(self, holders[0]), day: day };
      }
      // No fit holder. Predecessor: a living unfit holder, else
      // the remembered holder (dead/gone — plan was deleted).
      var pred = null, reason = null;
      for (var j = 0; j < holders.length; j++) {
        if (alive(self, holders[j])) {
          pred = { vid: holders[j], name: beatName(self, holders[j]) };
          reason = (v.sick || {})[holders[j]] ? 'sick' : 'hurt';
          break;
        }
      }
      if (!pred) {
        var mem = v.holderSuccMemory;
        if (!mem || !mem.vid) return false; // no predecessor: initial stamping unchanged
        pred = { vid: mem.vid, name: mem.name || beatName(self, mem.vid) };
        reason = alive(self, mem.vid) ? ((v.sick || {})[mem.vid] ? 'sick' : 'hurt') : 'died';
        if (alive(self, mem.vid) && holderFit(self, v, mem.vid)) return false;
      }
      // Haven-sensed successor candidates.
      var roster = v.roster || [];
      var cands = [];
      for (var r = 0; r < roster.length; r++) {
        var cid = roster[r];
        if (!cid || cid === self.villagerId || cid === pred.vid) continue;
        if (!holderFit(self, v, cid)) continue;
        if ((v.away || {})[cid]) continue;
        if (!atHaven(self, cid, hx, hy)) continue;
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        var maxD = -1;
        try { maxD = self.npcMaxDist ? self.npcMaxDist(cid) : -1; } catch (e) {}
        if (maxD < 1) continue;
        var cg = gearOf(self, cid);
        if (!cg.armed) continue;
        var cplan = v.winPlan[cid];
        if (cplan && cplan.stage === 'table') continue;
        cands.push({ vid: cid, hasPlan: !!cplan, armored: !!cg.armored, health: healthOf(self, v, cid) });
      }
      if (!cands.length) return false;
      cands.sort(function (x, y) {
        if (x.hasPlan !== y.hasPlan) return x.hasPlan ? -1 : 1;
        if (x.armored !== y.armored) return x.armored ? -1 : 1;
        if (x.health !== y.health) return y.health - x.health;
        return x.vid < y.vid ? -1 : (x.vid > y.vid ? 1 : 0);
      });
      var succ = cands[0].vid;
      var plan = v.winPlan[succ];
      if (!plan) {
        plan = { stage: 'gear', target: null, node: null, party: [], sinceDay: day, holdSinceDay: -1 };
        v.winPlan[succ] = plan;
        bump(self, 'planSeeds');
      }
      plan.needWave = 5;
      plan.w5seek = true;
      plan.seekWaves = er.waves.slice();
      plan.target = er.waves.indexOf(5) !== -1 ? w5seekHeardTarget(self, succ) : null;
      plan.node = null;
      plan.party = [];
      plan.holdSinceDay = -1;
      var g = gearOf(self, succ);
      plan.stage = (g.armed && g.armored) ? 'party' : 'gear';
      plan.holderSucc = { from: pred.vid, fromName: pred.name, day: day, reason: reason };
      v.holderSuccMemory = { vid: succ, name: beatName(self, succ), day: day };
      bump(self, 'holderSuccStamps');
      holderSuccVoice(self, succ, pred.name, reason, faced);
      return true;
    } catch (e) { return false; }
  }

  // INITSTAMP (sim-initstamp-a): initial w5seek stamp. Measured
  // (sim-holdersucc-a pooled 16): zero succession events; all 20
  // no-fit runway days were pre-first-stamp lag (195112 never
  // stamped in 23d runway) — stamping is opportunistic per
  // plan-holder HavenTick and nobody owns "a fit holder exists".
  // Measured GO pooled 16 (sim-initstamp-a: no-fit runway
  // 42 -> 3, stamps 12, guardrails equal): default ON under
  // W5SEEK unless INITSTAMP=0 (exact old, no stamp/voice).
  function initstampOn() {
    try { return w5seekOn() && !(typeof process !== 'undefined' && process.env && process.env.INITSTAMP === '0'); } catch (e) { return false; }
  }
  // RANGERSTAMP (sim-rangerstamp-a): opt-in ranking. Sweepgate
  // census: INITSTAMP stamped forager holders agencyTick never
  // HavenTicks (profile gate, villager-agency.js), so the dawn
  // sweep ask was never evaluated (50 never-asked pre-deed
  // days). Armed: wanderer/explorer candidates rank first in
  // initStampTick; fallback to old ranking when none eligible.
  // Unset/=0 exact old sort + voice. Profiles are cached and
  // never switch, and initStampTick already computes them via
  // npcMaxDist, so reading profile here freezes nothing new.
  function rangerstampOn() {
    try { return typeof process !== 'undefined' && process.env && process.env.RANGERSTAMP === '1'; } catch (e) { return false; }
  }
  function initStampVoice(self, vid, faced, ranger) {
    try {
      if (typeof self.say !== 'function') return false;
      var name = beatName(self, vid);
      var deed = faced === 1 ? 'one Producer faced, one still to meet'
        : 'two different Producers still to face';
      var need = faced === 1 ? 'one more Producer faced'
        : 'two different Producers faced';
      var lines = [
        name + ': "The ledger still wants ' + deed + ', and nobody is carrying that errand. I\'ll take it up — meeting one counts, even if we run."',
        '"Nobody has taken up the Producer errand," ' + name + ' says at the fire. "The ledger wants ' + deed + '. Somebody has to go and be seen by one. I\'ll go."',
        name + ' takes up the unclaimed errand. "We still need ' + need + ', and I\'m fit to walk. I\'m going out to meet one."',
      ];
      // RANGERSTAMP fallback voice: a non-ranger holder does not
      // range alone, so the line must not claim solo walking --
      // carrying the errand and walking out with a party is the
      // truthful shape (party_launch commit can still launch).
      if (rangerstampOn() && ranger === false) {
        lines = [
          name + ': "The ledger still wants ' + deed + ', and nobody is carrying that errand. I\'ll carry it -- and walk out with a party when one forms."',
          '"Nobody has taken up the Producer errand," ' + name + ' says at the fire. "The ledger wants ' + deed + '. I\'ll hold the errand until we can go out together."',
          name + ' takes up the unclaimed errand. "We still need ' + need + '. I don\'t range far alone, but I\'ll carry this until a party walks."',
        ];
      }
      var h = 0; var key = String(vid) + ':' + faced;
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      self.say(lines[h % lines.length]);
      bump(self, 'initVoices');
      return true;
    } catch (e) { return false; }
  }
  // Initial-stamp tick: piggybacks winPlanBondsTick head after
  // holderSuccTick. Stamps whenever wave 5 is released, the deed
  // is unmet, and no living fit holder exists — no predecessor
  // required (subsumes the succession shape). Candidate is
  // Haven-sensed (atHaven filter, HOLDERSUCC precedent), armed,
  // fit, can walk; ranking deterministic, no RNG. No eligible
  // candidate = no stamp, no voice (retried next tick).
  function initStampTick(self, hx, hy) {
    try {
      if (!initstampOn()) return false;
      var v = self.state && self.state.village;
      if (!v || !v.winPlan) return false;
      var seat = null;
      try { seat = self.tableSeat ? self.tableSeat() : null; } catch (e) {}
      var faced = (seat && seat.detail && seat.detail.w5 != null) ? (seat.detail.w5 | 0) : null;
      if (faced == null || faced >= 2) return false;
      var er = { waves: seatNeedWaves(self, seat) };
      var uw = 0;
      try { uw = self.unlockedWave ? self.unlockedWave() : 0; } catch (e) {}
      if ((uw | 0) < 5) return false;
      var day = 0;
      try { day = (self.state.scholar || {}).day || 0; } catch (e) {}
      for (var hid in v.winPlan) {
        if (!Object.prototype.hasOwnProperty.call(v.winPlan, hid)) continue;
        var hp = v.winPlan[hid];
        if (hp && hp.w5seek && (hp.needWave | 0) === 5 && holderFit(self, v, hid)) return false;
      }
      var roster = v.roster || [];
      var cands = [];
      for (var r = 0; r < roster.length; r++) {
        var cid = roster[r];
        if (!cid || cid === self.villagerId) continue;
        if (!holderFit(self, v, cid)) continue;
        if ((v.away || {})[cid]) continue;
        if (!atHaven(self, cid, hx, hy)) continue;
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        var maxD = -1;
        try { maxD = self.npcMaxDist ? self.npcMaxDist(cid) : -1; } catch (e) {}
        if (maxD < 1) continue;
        var cg = gearOf(self, cid);
        if (!cg.armed) continue;
        var cplan = v.winPlan[cid];
        if (cplan && cplan.stage === 'table') continue;
        var ranger = false;
        if (rangerstampOn()) {
          try { var prof = self.npcRangeProfile ? self.npcRangeProfile(cid) : null;
            ranger = (prof === 'wanderer' || prof === 'explorer'); } catch (e) {}
        }
        cands.push({ vid: cid, hasPlan: !!cplan, armored: !!cg.armored, health: healthOf(self, v, cid), ranger: ranger });
      }
      if (!cands.length) return false;
      cands.sort(function (x, y) {
        if (rangerstampOn() && x.ranger !== y.ranger) return x.ranger ? -1 : 1;
        if (x.hasPlan !== y.hasPlan) return x.hasPlan ? -1 : 1;
        if (x.armored !== y.armored) return x.armored ? -1 : 1;
        if (x.health !== y.health) return y.health - x.health;
        return x.vid < y.vid ? -1 : (x.vid > y.vid ? 1 : 0);
      });
      var succ = cands[0].vid;
      var plan = v.winPlan[succ];
      if (!plan) {
        plan = { stage: 'gear', target: null, node: null, party: [], sinceDay: day, holdSinceDay: -1 };
        v.winPlan[succ] = plan;
        bump(self, 'planSeeds');
      }
      plan.needWave = 5;
      plan.w5seek = true;
      plan.seekWaves = er.waves.slice();
      plan.target = er.waves.indexOf(5) !== -1 ? w5seekHeardTarget(self, succ) : null;
      plan.node = null;
      plan.party = [];
      plan.holdSinceDay = -1;
      var g = gearOf(self, succ);
      plan.stage = (g.armed && g.armored) ? 'party' : 'gear';
      plan.initStamp = { day: day, faced: faced };
      bump(self, 'initStamps');
      initStampVoice(self, succ, faced, cands[0].ranger);
      return true;
    } catch (e) { return false; }
  }

  // DEEDPARTY (sim-deedparty-a): companion supply for w5seek
  // deed parties. w5seek measured holders waiting at party
  // stage: findCompanion's wanderer/explorer profile gate +
  // trust>=15 (default trust 10 excluded) + single-pick-no-
  // fallback starve launchParty late game, while the trio
  // scan (extraCompanionScan) has no profile gate at all.
  // Default ON (sim-stackflip-a); opt-out DEEDPARTY=0 exact
  // old; inert unless W5SEEK on and plan w5seek-stamped.
  // Browser-safe: no process reads ON.
  function deedpartyOn() {
    try { return w5seekOn() && !(typeof process !== 'undefined' && process.env && process.env.DEEDPARTY === '0'); } catch (e) { return true; }
  }
  // Ranked Haven-sensed candidates for a w5seek holder: same
  // sensed gates as findCompanion (alive, not scholar/away/
  // engaged/on-expedition, at Haven) with profile gate
  // waived and trust floor 10. Perception-only: nobody the
  // holder has not sensed at Haven is ever listed. Each
  // entry flags widened-only (non-ranger profile or
  // trust <15 — ineligible under the old gates). Pure read.
  function deedpartyCandidates(self, vid, hx, hy) {
    try {
      var v = self.state && self.state.village;
      if (!v) return [];
      var roster = v.roster || [];
      var trust = v.trust || {};
      var away = v.away || {};
      var elig = [];
      for (var i = 0; i < roster.length; i++) {
        var cid = roster[i];
        if (!cid || cid === vid || cid === self.villagerId) continue;
        if (!alive(self, cid)) continue;
        if (away[cid]) continue;
        var tv = (trust[cid] === undefined) ? 10 : trust[cid];
        if (tv < 10) continue;
        if (!atHaven(self, cid, hx, hy)) continue;
        try { if (self.isEngaged && self.isEngaged(cid)) continue; } catch (e) {}
        try {
          var a = self.agencyState ? self.agencyState() : null;
          if (a && a.exped && a.exped[cid]) continue;
        } catch (e) {}
        var prof = null;
        try { prof = self.npcRangeProfile ? self.npcRangeProfile(cid) : null; } catch (e) {}
        elig.push({ id: cid, widened: !!(tv < 15 || (prof !== 'wanderer' && prof !== 'explorer')) });
      }
      if (!elig.length) return [];
      try {
        if (self.companionRank) {
          var ranked = self.companionRank(vid, elig.map(function (e) { return e.id; }), { context: 'party' });
          var byId = {};
          elig.forEach(function (e) { byId[e.id] = e; });
          var out = [];
          (ranked || []).forEach(function (r) { if (r && byId[r.id]) { out.push(byId[r.id]); delete byId[r.id]; } });
          elig.forEach(function (e) { if (byId[e.id]) out.push(e); });
          return out;
        }
      } catch (e) {}
      return elig;
    } catch (e) {}
    return [];
  }
  // ASKVOICE (sim-askvoice-a): faced-aware ask wording +
  // voiced residual companion block. The old ask templates
  // claim "a second Producer faced" even at faced 0, and a
  // dawn ask that finds no companion is silent. Default ON
  // (sim-stackflip-a, after askvoice GO identity exact);
  // opt-out ASKVOICE=0 exact old lines, no block voice.
  // Layered under deedpartyOn (W5SEEK); browser-safe.
  function askvoiceOn() {
    try { return deedpartyOn() && !(typeof process !== 'undefined' && process.env && process.env.ASKVOICE === '0'); } catch (e) { return true; }
  }
  // Ask voice: holder asks, companion agrees — one truthful
  // line naming both, <=1/day village stamp. Only for
  // widened-only or fallback picks; ordinary picks keep the
  // depart beat alone. Deterministic template, no RNG.
  // ASKVOICE: pool chosen by true deed-ledger faced count
  // (deedFaced5) so the count word matches the ledger;
  // faced >=2 never claims the ledger still wants the deed.
  function deedpartyAskVoice(self, v, vid, cid, day) {
    try {
      if (v.deedpartyVoiceDay === day) return false;
      v.deedpartyVoiceDay = day;
      if (typeof self.say !== 'function') return false;
      var hn = beatName(self, vid);
      var cn = beatName(self, cid);
      var h = 0; var key = String(vid) + ':' + String(cid) + ':' + day;
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      var lines;
      if (askvoiceOn()) {
        var faced = deedFaced5(self);
        if (faced === 0) lines = [
          hn + ' asks ' + cn + ' straight out: "The ledger wants two different Producers faced and we\'ve faced none yet. I won\'t meet the first one alone. Walk with me?" ' + cn + ' picks up their weapon. "Then we walk."',
          '"I need somebody beside me when a Producer looks at us," ' + hn + ' says to ' + cn + '. "We\'ve faced none yet — meeting the first Producer counts, even if we run." ' + cn + ' nods. "I\'ll be beside you."',
          (tableSet(self) ? hn + ' finds ' + cn + ' at Haven. "Not one Producer faced yet, and the full seat wants two different kinds. Come and be seen by the first one with me — we don\'t have to kill it." ' + cn + ' agrees: "Together, then."' : hn + ' finds ' + cn + ' at Haven. "Not one Producer faced yet, and the ledger wants two different kinds. Come and be seen by the first one with me — we don\'t have to kill it." ' + cn + ' agrees: "Together, then."'),
        ];
        else if (faced === 1) lines = [
          hn + ' asks ' + cn + ' straight out: "One Producer faced, one to go — the ledger wants a second Producer faced, and I won\'t meet it alone. Walk with me?" ' + cn + ' picks up their weapon. "Then we walk."',
          '"I need somebody beside me when a Producer looks at us," ' + hn + ' says to ' + cn + '. "We\'ve faced one kind so far; meeting a second Producer counts, even if we run." ' + cn + ' nods. "I\'ll be beside you."',
          (tableSet(self) ? hn + ' finds ' + cn + ' at Haven. "The full seat wants two different Producers faced and we have one Producer faced. Come and be seen by a second one with me — we don\'t have to kill it." ' + cn + ' agrees: "Together, then."' : hn + ' finds ' + cn + ' at Haven. "The ledger wants two different Producers faced and we have one Producer faced. Come and be seen by a second one with me — we don\'t have to kill it." ' + cn + ' agrees: "Together, then."'),
        ];
        else lines = [
          (tableSet(self) ? hn + ' asks ' + cn + ' straight out: "The ledger already counts two Producers faced, so this walk isn\'t for the seat. I still won\'t meet one alone. Walk with me?" ' + cn + ' picks up their weapon. "Then we walk."' : hn + ' asks ' + cn + ' straight out: "The ledger already counts two Producers faced, so this walk isn\'t for the ledger. I still won\'t meet one alone. Walk with me?" ' + cn + ' picks up their weapon. "Then we walk."'),
          '"The deed is met — two different Producers faced," ' + hn + ' says to ' + cn + '. "I\'m walking out anyway, and I\'d rather have somebody beside me when one looks at us." ' + cn + ' nods. "I\'ll be beside you."',
          hn + ' finds ' + cn + ' at Haven. "Two Producers already faced; the ledger asks nothing more of us there. Come out with me anyway — we don\'t have to kill anything." ' + cn + ' agrees: "Together, then."',
        ];
      } else lines = [
        hn + ' asks ' + cn + ' straight out: "The ledger wants a second Producer faced, and I won\'t meet one alone. Walk with me?" ' + cn + ' picks up their weapon. "Then we walk."',
        '"I need somebody beside me when a Producer looks at us," ' + hn + ' says to ' + cn + '. "Meeting one counts, even if we run." ' + cn + ' nods. "I\'ll be beside you."',
        (tableSet(self) ? hn + ' finds ' + cn + ' at Haven. "The full seat wants two Producers faced. Come and be seen by one with me — we don\'t have to kill it." ' + cn + ' agrees: "Together, then."' : hn + ' finds ' + cn + ' at Haven. "The ledger wants two Producers faced. Come and be seen by one with me — we don\'t have to kill it." ' + cn + ' agrees: "Together, then."'),
      ];
      self.say(lines[h % lines.length]);
      bump(self, 'deedpartyVoices');
      return true;
    } catch (e) { return false; }
  }
  // ASKVOICE residual companion block voice: the dawn ask
  // reached the no-companion outcome (old gates cannot
  // supply, widened top-3 none launchable/armed) — say so,
  // naming the holder, <=1/day village-wide. Deterministic
  // template, no RNG. Only called from that residual.
  function deedpartyBlockVoice(self, v, vid, day) {
    try {
      if (!askvoiceOn()) return false;
      if (v.deedpartyBlockVoiceDay === day) return false;
      v.deedpartyBlockVoiceDay = day;
      if (typeof self.say !== 'function') return false;
      var hn = beatName(self, vid);
      var h = 0; var key = String(vid) + ':block:' + day;
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      var lines = [
        hn + ' asks around Haven: "Who walks out with me today?" Nobody asked can walk. "Then I wait," ' + hn + ' says. "I won\'t go alone."',
        '"I need somebody beside me out there," ' + hn + ' says at Haven, asking around. No one asked can go today, so ' + hn + ' stays, weapon in hand, watching the edge of Haven.',
        hn + ' asks at Haven for a companion for the walk out, and everybody asked has to stay today. "Tomorrow, then," ' + hn + ' says. "I\'ll ask again."',
      ];
      self.say(lines[h % lines.length]);
      bump(self, 'deedpartyBlockVoices');
      return true;
    } catch (e) { return false; }
  }

  // DEEDPARTY dawn ask (sim-deedparty-a): the brain owns dawn
  // in live sims (vbrainOwnsDawn -> winPlanDepart never runs;
  // pilot v1 dpLaunches 0 on identical legs proved it), and
  // the brain's companion pick is its own findCompanion copy
  // in villager-brain.js. The supply gap is therefore filled
  // here, on the Haven tick the agency loop still runs: a
  // w5seek holder at party/hunt stage, armed, whom the OLD
  // gates cannot supply (findCompanion null — same gates as
  // the brain copy) asks a widened-pool villager straight
  // out, once per day, and the pair walks on one shared
  // target. When old supply exists this never fires — the
  // ordinary brain launch owns the day. Returns true when
  // the pair departed.
  function deedpartyDawnAsk(self, v, vid, hx, hy, plan) {
    try {
      if (!deedpartyOn() || !plan.w5seek || (plan.needWave | 0) !== 5) return false;
      if (plan.stage !== 'party' && plan.stage !== 'hunt') return false;
      var day = 0;
      try { day = (self.state.scholar || {}).day || 0; } catch (e) {}
      if (plan.deedpartyAskDay === day) return false;
      if (!gearOf(self, vid).armed) return false;
      try {
        var a0 = self.agencyState ? self.agencyState() : null;
        if (a0 && a0.exped && a0.exped[vid]) return false;
      } catch (e) {}
      if (findCompanion(self, vid, hx, hy)) return false;
      plan.deedpartyAskDay = day;
      var cands = deedpartyCandidates(self, vid, hx, hy);
      var cid = null, pick = null;
      for (var ci = 0; ci < Math.min(3, cands.length); ci++) {
        if (companionLaunchable(self, cands[ci].id) && gearOf(self, cands[ci].id).armed) {
          cid = cands[ci].id;
          pick = { widened: cands[ci].widened, fallback: ci > 0 };
          break;
        }
      }
      if (!cid) {
        // Residual companion block: old gates cannot supply
        // and no widened candidate can walk. Counted under
        // DEEDPARTY either ASKVOICE leg (stat only, auditable
        // in control); voiced unless ASKVOICE=0 (sim-askvoice-a/flip).
        bump(self, 'deedpartyResidualBlocks');
        deedpartyBlockVoice(self, v, vid, day);
        return false;
      }
      var tx = null, ty = null;
      if (plan.node) { tx = plan.node.nx; ty = plan.node.ny; }
      else {
        var maxD = 3;
        try { maxD = self.npcMaxDist ? self.npcMaxDist(vid) : 3; } catch (e) {}
        var dist = 1 + Math.floor(Math.random() * Math.max(1, maxD));
        var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
        var d = dirs[Math.floor(Math.random() * dirs.length)];
        tx = Math.max(0, Math.min(8, hx + d[0] * dist));
        ty = Math.max(0, Math.min(8, hy + d[1] * dist));
      }
      var dur = 8 + Math.floor(Math.random() * 13);
      var meetAim = null;
      try { meetAim = self.winPlanMeetAim ? self.winPlanMeetAim(vid, hx, hy, [vid, cid]) : null; } catch (e) {}
      if (meetAim && meetAim.sign) { tx = meetAim.sign.x; ty = meetAim.sign.y; }
      self.startExpedition(vid, hx, hy, false, { tx: tx, ty: ty, duration: dur });
      try {
        var a1 = self.agencyState ? self.agencyState() : null;
        if (a1 && !a1.exped[vid]) return false;
      } catch (e) {}
      bump(self, 'partyInvites');
      self.startExpedition(cid, hx, hy, false, { tx: tx, ty: ty, duration: dur });
      try {
        var a2 = self.agencyState ? self.agencyState() : null;
        if (a2 && !a2.exped[cid]) return false;
      } catch (e) {}
      plan.stage = 'hunt';
      plan.party = [cid];
      try {
        var cplan = self.winPlanOf ? self.winPlanOf(cid) : null;
        if (cplan) {
          cplan.stage = 'hunt';
          cplan.party = [vid];
          cplan.target = plan.target; cplan.node = plan.node;
          if (plan.needWave != null) cplan.needWave = plan.needWave;
        }
      } catch (e) {}
      bump(self, 'partyDepartures');
      bump(self, 'deedpartyLaunches');
      if (pick.widened) bump(self, 'deedpartyWidened');
      if (pick.fallback) bump(self, 'deedpartyFallbacks');
      deedpartyAskVoice(self, v, vid, cid, day);
      try { if (self.winPlanMeetLaunched) self.winPlanMeetLaunched(vid, [vid, cid], meetAim, hx, hy); } catch (e) {}
      try {
        if (typeof self.winPlanDepartLaunchBeat === 'function') self.winPlanDepartLaunchBeat(vid, [cid]);
      } catch (e) {}
      return true;
    } catch (e) { return false; }
  }


  // MEETSUPPLY (sim-meetsupply-a): meeting supply for deed
  // hunts. Dec 6: w5seek retarget+voice works but faced flat;
  // deedparty companion supply concept-dead — parties range
  // to a random shared target, meetings don't follow
  // launches. Audit: no location channel exists for heard
  // Producers (villageLastSeenDay is day-only, know.fought
  // place-less, plan.node cleared by w5seek retarget). This
  // lever keeps WHERE a Producer was perceived and WHO told
  // the village, ranges the deed party toward that sign,
  // and weights the expedition encounter pick toward
  // Producers on sign ground (the crew works that ground).
  // Perception law: sign comes only from live contacts a
  // villager perceived and survived to tell (or allies did);
  // never worldMonsters, spawn tables, unperceived coords.
  // Default ON (sim-stackflip-a); opt-out MEETSUPPLY=0
  // exact old; inert unless W5SEEK on + w5seek-stamped.
  var MEET_SIGN_MAX_AGE = 14;
  function meetsupplyOn() {
    try { return w5seekOn() && !(typeof process !== 'undefined' && process.env && process.env.MEETSUPPLY === '0'); } catch (e) { return true; }
  }
  // SIGNSCHOLAR (sim-signscholar-a): scholar-perceived sign
  // + first-person voice, layered on MEETSUPPLY+W5SEEK.
  // Default ON (sim-stackflip-a); opt-out =0 exact old
  // meetsupply behavior. Browser-safe typeof guard (was
  // bare process.env — dead gate in the browser).
  function signscholarOn() {
    try { return meetsupplyOn() && !(typeof process !== 'undefined' && process.env && process.env.SIGNSCHOLAR === '0'); } catch (e) { return true; }
  }
  // SIGNLAUNCH (sim-signlaunch-a): sign + launch together.
  // Opt-in =1 only, layered on MEETSUPPLY+W5SEEK; unset/=0
  // exact old (no launch, stamps, voice, RNG, or stats).
  function signlaunchOn() {
    try { return meetsupplyOn() && typeof process !== 'undefined' && process.env && process.env.SIGNLAUNCH === '1'; } catch (e) { return false; }
  }
  // COMPWIDE (sim-compwide-a): widened companion eligibility
  // for the signlaunch directed launch ONLY. Opt-in =1 only,
  // layered on SIGNLAUNCH; unset/=0 exact signlaunch behavior
  // (no widened tries, stats, voice, or RNG). See the
  // fallback pass in signlaunchDawnAsk.
  function compwideOn() {
    try { return signlaunchOn() && typeof process !== 'undefined' && process.env && process.env.COMPWIDE === '1'; } catch (e) { return false; }
  }
  function meetDay(self) {
    try { return (self.state.scholar || {}).day || 0; } catch (e) { return 0; }
  }
  // Note one perceived Producer sign. kind: 'met' (fight),
  // 'evaded', 'gave-room'. Teller must be alive, or an ally
  // who was there alive to tell it; a solo death tells nobody.
  function meetSignNote(self, mid, vid, kind, allies, place, seen) {
    try {
      if (!meetsupplyOn() || !mid || !vid) return null;
      // C49: sign is kept for a kind the seat still lacks (was: Producers).
      if (!seatLacksKind(self, mid)) return null;
      // Scholar contact: only under SIGNSCHOLAR, only the
      // scholar themself tells it (no ally substitution —
      // the pending tbEnd path already proved survival),
      // and place is the scholar's map node, never
      // npcNode(villagerId) (which defaults to Haven).
      var isScholar = !!(self.villagerId && vid === self.villagerId);
      if (isScholar && !signscholarOn()) return null;
      var teller = null;
      if (alive(self, vid)) teller = vid;
      else if (!isScholar) {
        var list = allies || [];
        for (var i = 0; i < list.length; i++) if (list[i] && alive(self, list[i])) { teller = list[i]; break; }
      }
      if (!teller) return null;
      var node = null;
      if (place && place.x != null && place.y != null) node = { nx: place.x, ny: place.y };
      else if (isScholar) {
        try { if (self.map && self.map.px != null && self.map.py != null) node = { nx: self.map.px, ny: self.map.py }; } catch (e) {}
      } else {
        try { node = self.npcNode ? self.npcNode(vid) : null; } catch (e) {}
        if (!node && teller !== vid) { try { node = self.npcNode ? self.npcNode(teller) : null; } catch (e) {} }
      }
      if (!node || node.nx == null || node.ny == null) return null;
      var v = self.state && self.state.village;
      if (!v) return null;
      v.meetSigns = v.meetSigns || [];
      var day = (place && place.day != null) ? place.day : meetDay(self);
      // KNOWN (fights lane, lead 2026-12-28): what the village already knows
      // of a Producer (at the door, within reach of the yard, a den) is one
      // account of one place: a later sighting of it there makes that sign
      // as old as the later sighting; it never makes a second sign.
      if (place && place.known) {
        for (var q = 0; q < v.meetSigns.length; q++) {
          var kq = v.meetSigns[q];
          if (kq && kq.known && kq.mid === mid && kq.kind === (kind || 'met') && kq.x === node.nx && kq.y === node.ny) {
            if (day > kq.day) { kq.day = day; kq.source = teller; kq.told = signTellerAtHaven(self, teller); }
            return kq;
          }
        }
      }
      for (var j = 0; j < v.meetSigns.length; j++) {
        var e = v.meetSigns[j];
        // A field account is its own sign, never folded into a known one.
        if (e && !e.known && e.mid === mid && e.day === day && e.source === teller && e.x === node.nx && e.y === node.ny) {
          if (seen) e.seen = signSeenWorse(e.seen, seen);
          return e;
        }
      }
      var sign = { mid: mid, x: node.nx, y: node.ny, day: day, source: teller, kind: kind || 'met' };
      // SIGNSEEN (w13, lead 2026-12-24): what the witnesses saw.
      if (seen) sign.seen = seen;
      if (isScholar) sign.scholar = true;
      if (place && place.known) { sign.known = true; bump(self, 'meetSignsKnown'); }
      // HEARD (w13, lead 2026-12-24): told only once its teller is back at
      // Haven (winPlanTellerHome); a fight on Haven ground is told at once.
      sign.told = signTellerAtHaven(self, teller);
      v.meetSigns.push(sign);
      while (v.meetSigns.length > 16) v.meetSigns.shift();
      bump(self, 'meetSignsNoted');
      if (isScholar) {
        bump(self, 'scholarSignsNoted');
        var hx0 = v.px != null ? v.px : 4, hy0 = v.py != null ? v.py : 4;
        if (node.nx === hx0 && node.ny === hy0) bump(self, 'scholarHavenSigns');
      }
      return sign;
    } catch (e) { return null; }
  }
  // Freshest usable sign for ranging from Haven (hx,hy), or
  // {stale} when signs exist but every one is too old / at
  // Haven. Pure read, deterministic, no RNG.
  // SIGNSEEN: of two accounts of one meeting, keep the one that cost
  // more (deaths first, then a hopeless flight).
  function signSeenWorse(a, b) {
    if (!a) return b; if (!b) return a;
    if ((b.died | 0) !== (a.died | 0)) return (b.died | 0) > (a.died | 0) ? b : a;
    if (!!b.fled !== !!a.fled) return b.fled ? b : a;
    return b;
  }
  // SIGNJUDGE (w13, lead 2026-12-24): a party judges a sign by what the
  // walk is for. Every walk aimed at a sign is a w5seek deed walk: the
  // full seat wants Producers faced, and facing counts even if they run
  // (winPlanFightGate). So the question is not whether they can win but
  // whether they can get away again, by what the witnesses of that kind
  // saw: most of the people who met it came home, and nobody in this
  // party is within the hardest blow seen (one blow like it would drop
  // them before they could leave). Every account of this kind no older than
  // a sign itself (MEET_SIGN_MAX_AGE) counts together, the sign's own among
  // them, so one bad meeting is weighed against the others and closes the
  // kind for at most that long: a fresher account, the bad one ageing out,
  // the party healing past the blow, another sign, or ordinary ranging (the
  // launch still goes out, it only stops aiming at this sign) reopen it.
  // With no fight seen of this kind, nothing argues against going (agent
  // decision): first contact is how it is learned. No roll.
  // HEARD (w13, lead 2026-12-24): what a party can know is what was told at
  // Haven or what one of them lived. A sign is told when its teller comes
  // home (the same return that brings explorers' news); a teller who dies
  // on the way tells nobody. Signs from before this have no told field and
  // stand as told.
  function signTellerAtHaven(self, t) {
    try {
      if (!t || !alive(self, t)) return false;
      if (self.villagerId && t === self.villagerId) return !!(self.playerAtHaven && self.playerAtHaven());
      var v = (self.state && self.state.village) || {};
      if ((v.away || {})[t]) return false;
      var a = self.agencyState ? self.agencyState() : null;
      return !(a && a.exped && a.exped[t]);
    } catch (e) { warnWP('teller at haven', e); return false; }
  }
  function signHeardBy(sg, members) {
    if (!sg || sg.told !== false) return true;
    return !!(members && members.indexOf(sg.source) !== -1);
  }
  // signs arrive already filtered to what the party heard (meetAimSign).
  function meetSignAccount(signs, mid, day, members) {
    var acc = null;
    for (var i = 0; i < signs.length; i++) {
      var s = signs[i];
      if (!s || s.mid !== mid || !s.seen || !(s.seen.rounds > 0)) continue;
      if (day - s.day > MEET_SIGN_MAX_AGE) continue;
      acc = acc || { n: 0, died: 0, hardest: 0 };
      acc.n += Math.max(0, s.seen.n | 0); acc.died += Math.max(0, s.seen.died | 0);
      acc.hardest = Math.max(acc.hardest, s.seen.hardest | 0);
    }
    return acc;
  }
  function meetSignEscapable(self, signs, sg, members) {
    var seen = meetSignAccount(signs, sg.mid, meetDay(self), members);
    if (!seen) return true;
    var hv = ((self.state && self.state.village) || {}).health || {};
    var n = 0, minHp = Infinity;
    for (var i = 0; i < (members || []).length; i++) {
      var id = members[i];
      if (!id || !alive(self, id)) continue;
      var h = hv[id]; h = (h === undefined || h === null) ? 100 : Number(h);
      if (!Number.isFinite(h) || h <= 0) continue;
      n++; if (h < minHp) minHp = h;
    }
    if (!n) return false;
    var died = seen.died, home = Math.max(0, seen.n - died);
    if (home <= died) return false;
    if (seen.hardest > 0 && minHp <= seen.hardest) return false;
    return true;
  }
  function meetAimSign(self, hx, hy, members) {
    try {
      var v = self.state && self.state.village;
      // HEARD (w13, lead 2026-12-24): a party aims only at a sign it could
      // know of: told at Haven, or seen by one of its own.
      // C49: sign for a kind the seat no longer lacks is no reason to walk.
      var signs = ((v && v.meetSigns) || []).filter(function (sg) { return signHeardBy(sg, members) && seatLacksKind(self, sg.mid); });
      if (!signs.length) return null;
      var day = meetDay(self);
      var sorted = signs.slice().sort(function (a, b) {
        return (b.day - a.day) || String(a.mid).localeCompare(String(b.mid)) || String(a.source).localeCompare(String(b.source));
      });
      var judged = 0;
      for (var i = 0; i < sorted.length; i++) {
        var sg = sorted[i];
        if (!sg || sg.x == null || sg.y == null) continue;
        if (sg.x === hx && sg.y === hy) continue;
        if (day - sg.day <= MEET_SIGN_MAX_AGE) {
          if (members && !meetSignEscapable(self, signs, sg, members)) { judged++; continue; }
          if (judged) bump(self, 'meetSignJudgedPast');
          return { sign: sg };
        }
      }
      if (judged) { bump(self, 'meetSignJudgedOff'); return null; }
      if (signscholarOn()) {
        // A Haven-tile sign has no direction in it; it is
        // not cold sign and must not voice as gone cold.
        for (var k = 0; k < sorted.length; k++) {
          var s2 = sorted[k];
          if (s2 && !(s2.x === hx && s2.y === hy)) return { stale: s2 };
        }
        return null;
      }
      return { stale: sorted[0] };
    } catch (e) { return null; }
  }
  function meetDirection(hx, hy, x, y) {
    var dx = x - hx, dy = y - hy;
    var ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '';
    var ew = dx > 0 ? 'east' : dx < 0 ? 'west' : '';
    if (ns && ew) return ns + ew;
    return ns || ew || 'out';
  }
  function meetAgePhrase(age) {
    if (age <= 0) return 'today';
    if (age === 1) return 'yesterday';
    return age + ' days ago';
  }
  function meetSpeciesPhrase(self, mid) {
    var nname = null;
    try { nname = self.monsterNoun ? self.monsterNoun(mid) : null; } catch (e) {}
    if (!nname) nname = mid;
    try { return (typeof self.articlePhrase === 'function') ? self.articlePhrase(nname, false) : nname; } catch (e) { return nname; }
  }
  function meetHash(key) {
    var h = 0;
    for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
    return h;
  }
  // Voice + stamp + count, only once the party is actually
  // out. Directed: name holder, source, species, direction,
  // age — all from the sign store, truthful by construction.
  // Stale: say the sign has gone cold; ranging was old.
  function meetLaunched(self, vid, members, aim, hx, hy) {
    try {
      if (!meetsupplyOn() || !aim) return false;
      var v = self.state && self.state.village;
      if (!v) return false;
      var day = meetDay(self);
      var holder = beatName(self, vid);
      if (aim.sign) {
        var sg = aim.sign;
        try {
          var a = self.agencyState ? self.agencyState() : null;
          var list = members || [vid];
          for (var i = 0; i < list.length; i++) {
            var ex = a && a.exped && a.exped[list[i]];
            if (ex) ex.meetSign = { mid: sg.mid, wave: monsterWaveOf(self, sg.mid) || 5, x: sg.x, y: sg.y, day: sg.day, source: sg.source, holder: vid, metW5: false };
          }
        } catch (e) {}
        bump(self, 'meetDirectedLaunches');
        // SIGNLAUNCH cooldown stamp: any directed launch (any
        // path) starts the 7-day clock. Armed only, so the
        // control leg writes nothing new.
        if (signlaunchOn()) v.meetDirectedLastDay = day;
        if (signscholarOn()) {
          if (sg.scholar) bump(self, 'meetDirectedScholarSign');
          try {
            var faced = (((self.state.scholar || {}).prog || {}).deeds || {}).wavesFaced || {};
            var faced5 = 0;
            for (var fk in faced) if ((faced[fk] | 0) === 5) faced5++;
            if (faced5 < 2) bump(self, 'meetDirectedDeedUnmet');
          } catch (e) {}
        }
        if (v.meetVoiceDay !== day && typeof self.say === 'function') {
          v.meetVoiceDay = day;
          var src = beatName(self, sg.source);
          var sp = meetSpeciesPhrase(self, sg.mid);
          var dir = meetDirection(hx, hy, sg.x, sg.y);
          var age = meetAgePhrase(day - sg.day);
          var saw = sg.kind === 'gave-room' ? 'saw' : sg.kind === 'evaded' ? 'slipped past' : 'met';
          var lines = [
            holder + ': "' + src + ' ' + saw + ' ' + sp + ' ' + dir + ' of here ' + age + '. Producer country — we range that way and meet one of them."',
            '"' + src + ' brought word of ' + sp + ' ' + dir + ' of Haven, ' + age + '," ' + holder + ' says. "That\'s where the Producers are working. We walk the sign."',
            holder + ' points ' + dir + '. "' + src + ' ' + saw + ' ' + sp + ' out that way ' + age + '. No more ranging blind — we go where one was seen."',
          ];
          if (signscholarOn() && sg.source === vid) {
            // First person: the speaker is the source.
            lines = [
              holder + ': "I ' + saw + ' ' + sp + ' ' + dir + ' of here ' + age + '. Producer country — we range that way and meet one of them."',
              '"I brought word of ' + sp + ' ' + dir + ' of Haven, ' + age + '," ' + holder + ' says. "That\'s where the Producers are working. We walk the sign."',
              holder + ' points ' + dir + '. "I ' + saw + ' ' + sp + ' out that way ' + age + '. No more ranging blind — we go where one was seen."',
            ];
            bump(self, 'meetFirstPersonVoices');
          }
          self.say(lines[meetHash(String(vid) + ':' + day) % lines.length]);
          bump(self, 'meetVoices');
        }
        return true;
      }
      if (aim.stale) {
        if (v.meetVoiceDay !== day && typeof self.say === 'function') {
          v.meetVoiceDay = day;
          var st = aim.stale;
          var ssrc = beatName(self, st.source);
          var ssp = meetSpeciesPhrase(self, st.mid);
          var sage = meetAgePhrase(day - st.day);
          var slines = [
            holder + ' shakes their head. "' + ssrc + '\'s sign of ' + ssp + ' is from ' + sage + ' — gone cold. We range blind and hope."',
            '"The last Producer sign we have is ' + ssrc + '\'s, ' + sage + '," ' + holder + ' says. "Too old to walk. We go out and listen."',
          ];
          if (signscholarOn() && st.source === vid) {
            slines = [
              holder + ' shakes their head. "My sign of ' + ssp + ' is from ' + sage + ' — gone cold. We range blind and hope."',
              '"The last Producer sign we have is mine, ' + sage + '," ' + holder + ' says. "Too old to walk. We go out and listen."',
            ];
            bump(self, 'meetFirstPersonVoices');
          }
          self.say(slines[meetHash(String(vid) + ':stale:' + day) % slines.length]);
          bump(self, 'meetStaleVoices');
        }
        return true;
      }
    } catch (e) {}
    return false;
  }

  // Distinct wave-5 species faced, from the deed ledger —
  // the same read meetDirectedDeedUnmet uses. Pure read.
  // SEEK MET (C49, the lead 2026-12-29: one errand rule reads the seat's
  // missing list): a seek for wave-3 or wave-4 kinds (plan.seekWaves
  // without 5) is met when the seat lacks nothing it can seek
  // (seatErrand); any other seek is met at two Producers faced, as before.
  function seekMet(self, plan, faced5) {
    var w = plan && plan.seekWaves;
    if (w && w.length && w.indexOf(5) === -1) {
      try { return !seatErrand(self, self.tableSeat ? self.tableSeat() : null).want; } catch (e) { warnWP('seek met', e); return true; }
    }
    return faced5 >= 2;
  }
  function deedFaced5(self) {
    try {
      var faced = (((self.state.scholar || {}).prog || {}).deeds || {}).wavesFaced || {};
      var n = 0;
      for (var k in faced) if ((faced[k] | 0) === 5) n++;
      return n;
    } catch (e) { return 0; }
  }
  // SIGNLAUNCH launch-reason voice: spoken on every
  // signlaunch launch, naming companion, sign source
  // (first person when source == speaker, second person
  // when source == companion), species, direction, age,
  // and the faced count that makes the deed unmet — all
  // from the sign store / deed ledger, truthful by
  // construction. Replaces the meet directed line that
  // day (caller pre-stamps meetVoiceDay), never doubles it.
  function signlaunchVoice(self, v, vid, cid, sg, hx, hy, day, faced5) {
    try {
      if (typeof self.say !== 'function') return false;
      var holder = beatName(self, vid);
      var comp = beatName(self, cid);
      var src = beatName(self, sg.source);
      var sp = meetSpeciesPhrase(self, sg.mid);
      var dir = meetDirection(hx, hy, sg.x, sg.y);
      var age = meetAgePhrase(day - sg.day);
      var saw = sg.kind === 'gave-room' ? 'saw' : sg.kind === 'evaded' ? 'slipped past' : 'met';
      var who = sg.source === vid ? 'I ' + saw
        : sg.source === cid ? 'You ' + saw
        : src + ' ' + saw;
      var facedPhrase = faced5 === 0 ? 'we have faced none of them yet'
        : 'we have faced only one kind so far';
      var lines = [
        holder + ': "' + comp + ', with me. ' + who + ' ' + sp + ' ' + dir + ' of here ' + age + '. The ledger wants two different Producers faced and ' + facedPhrase + ' — we walk that sign now, while it is fresh."',
        '"' + who + ' ' + sp + ' ' + dir + ' of Haven, ' + age + '," ' + holder + ' says to ' + comp + '. "That is Producer country and the deed is still short — ' + facedPhrase + '. We go and meet one."',
        holder + ' points ' + dir + '. "' + comp + ' — ' + who + ' ' + sp + ' out that way ' + age + '. No waiting for a party to happen by: the sign is fresh, so we are the party."',
      ];
      self.say(lines[meetHash(String(vid) + ':signlaunch:' + day) % lines.length]);
      bump(self, 'signLaunchVoices');
      bump(self, 'meetVoices');
      return true;
    } catch (e) { return false; }
  }
  // COMPWIDE ask voice: the holder asks a present neighbour
  // straight out and they agree — one truthful line naming
  // both, no claim about why they were outside the usual
  // pool (trust or profile), so it holds for either reason.
  // Deterministic template, no RNG.
  function compwideAskVoice(self, vid, cid, day) {
    try {
      if (typeof self.say !== 'function') return false;
      var hn = beatName(self, vid);
      var cn = beatName(self, cid);
      var lines = [
        hn + ' asks ' + cn + ' straight out: "The sign is fresh and I will not walk it alone. Walk it with me?" ' + cn + ' picks up their weapon. "I will walk it with you."',
        '"I need somebody beside me on this sign, and you are here," ' + hn + ' says to ' + cn + '. "Walk it with me?" ' + cn + ' nods. "I will walk."',
        hn + ' finds ' + cn + ' at Haven. "Fresh Producer sign, deed still short. Walk it with me — we meet one together, or we come home and say so." ' + cn + ' agrees: "Together, then."',
      ];
      self.say(lines[meetHash(String(vid) + ':compwide:' + String(cid) + ':' + day) % lines.length]);
      bump(self, 'compWideVoices');
      return true;
    } catch (e) { return false; }
  }
  // SIGNLAUNCH dawn ask (sim-signlaunch-a): the sign is the
  // reason. A w5seek holder at Haven (party/hunt stage),
  // deed unmet (distinct wave-5 faced < 2), with a fresh
  // usable Producer sign in the village store, actively
  // launches a directed deed party toward the sign on the
  // Haven tick the agency loop already runs — the same
  // seat as deedpartyDawnAsk, upstream agency gates
  // (ranger/commit, Haven, night, indoor objective,
  // village danger) reused, not bypassed. Gates, all
  // documented in the prereg: 7-day directed cooldown
  // (meetDirectedLastDay, any path), one try per holder
  // per day, pantry-days >= 3 when measurable (the bonds/
  // muster hungry threshold), holder + companion through
  // companionLaunchable and armed (the w5seek seek gate is
  // party>=2 all-armed), companion Haven-sensed at
  // findCompanion's willingness bars (trust>=15, ranger
  // profile — deedpartyCandidates non-widened only, up to
  // 3 ranked tries; no roster recall). COMPWIDE=1 adds a
  // fallback pass over the widened pool (trust>=10, profile
  // waived, still Haven-sensed) only when the usual pool
  // supplied nobody.
  // Perception law: sign only from the perceived +
  // survived-to-tell store; people only Haven-sensed.
  // Returns true when the pair departed.
  var SIGNLAUNCH_COOLDOWN_DAYS = 7;
  function signlaunchDawnAsk(self, v, vid, hx, hy, plan) {
    try {
      if (!signlaunchOn() || !plan || !plan.w5seek || (plan.needWave | 0) !== 5) return false;
      if (plan.stage !== 'party' && plan.stage !== 'hunt') return false;
      if (vid === self.villagerId || !alive(self, vid)) return false;
      var day = meetDay(self);
      if (plan.signLaunchTryDay === day) return false;
      var faced5 = deedFaced5(self);
      if (faced5 >= 2) return false;
      var uw = 0;
      try { uw = self.unlockedWave ? self.unlockedWave() : 0; } catch (e) {}
      if ((uw | 0) < 5) return false;
      if (v.meetDirectedLastDay != null && day - v.meetDirectedLastDay < SIGNLAUNCH_COOLDOWN_DAYS) return false;
      var aim0 = meetAimSign(self, hx, hy);
      if (!aim0 || !aim0.sign) return false;
      try {
        if ((v.away || {})[vid]) return false;
        if (self.isEngaged && self.isEngaged(vid)) return false;
        var a0 = self.agencyState ? self.agencyState() : null;
        if (a0 && a0.exped && a0.exped[vid]) return false;
      } catch (e) {}
      // A real try: stamp it so a blocked holder does not
      // re-gear/re-ask every tick today. Armed only.
      plan.signLaunchTryDay = day;
      var pd = pantryDays(self);
      if (pd != null && pd < 3) { bump(self, 'signLaunchBlocks'); return false; }
      if (!companionLaunchable(self, vid) || !gearOf(self, vid).armed) {
        bump(self, 'signLaunchBlocks'); return false;
      }
      var allCands = deedpartyCandidates(self, vid, hx, hy);
      var cands = allCands.filter(function (e) { return e && !e.widened; });
      var cid = null, widenedPick = false;
      for (var ci = 0; ci < Math.min(3, cands.length); ci++) {
        if (companionLaunchable(self, cands[ci].id) && gearOf(self, cands[ci].id).armed) {
          cid = cands[ci].id;
          break;
        }
      }
      // COMPWIDE fallback: only when the usual pool supplied
      // nobody, ask a widened-pool neighbour who is present
      // at Haven (trust>=10, profile waived — the
      // deedpartyCandidates widened flag) through the same
      // launchable + armed gates, up to 3 ranked tries.
      if (!cid && compwideOn()) {
        var wide = allCands.filter(function (e) { return e && e.widened; });
        for (var wi = 0; wi < Math.min(3, wide.length); wi++) {
          if (companionLaunchable(self, wide[wi].id) && gearOf(self, wide[wi].id).armed) {
            cid = wide[wi].id;
            widenedPick = true;
            break;
          }
        }
      }
      if (!cid) {
        bump(self, 'signLaunchBlocks');
        bump(self, 'signLaunchNoCompanion');
        return false;
      }
      // Aim reads any member's w5seek stamp (holder carries
      // it here; the call shape is the shared one).
      var meetAim = null;
      try { meetAim = self.winPlanMeetAim ? self.winPlanMeetAim(vid, hx, hy, [vid, cid]) : null; } catch (e) {}
      if (!meetAim || !meetAim.sign) { bump(self, 'signLaunchBlocks'); return false; }
      var sg = meetAim.sign;
      var dur = 8 + Math.floor(Math.random() * 13);
      self.startExpedition(vid, hx, hy, false, { tx: sg.x, ty: sg.y, duration: dur });
      try {
        var a1 = self.agencyState ? self.agencyState() : null;
        if (a1 && !a1.exped[vid]) { bump(self, 'signLaunchBlocks'); return false; }
      } catch (e) {}
      bump(self, 'partyInvites');
      self.startExpedition(cid, hx, hy, false, { tx: sg.x, ty: sg.y, duration: dur });
      try {
        var a2 = self.agencyState ? self.agencyState() : null;
        if (a2 && !a2.exped[cid]) { bump(self, 'signLaunchBlocks'); return false; }
      } catch (e) {}
      plan.stage = 'hunt';
      plan.party = [cid];
      try {
        var cplan = self.winPlanOf ? self.winPlanOf(cid) : null;
        if (cplan) {
          cplan.stage = 'hunt';
          cplan.party = [vid];
          cplan.target = plan.target; cplan.node = plan.node;
          if (plan.needWave != null) cplan.needWave = plan.needWave;
        }
      } catch (e) {}
      bump(self, 'partyDepartures');
      bump(self, 'signLaunchLaunches');
      if (widenedPick) {
        bump(self, 'compWideLaunches');
        compwideAskVoice(self, vid, cid, day);
      }
      // The launch-reason line replaces the meet directed
      // line today: pre-stamp its <=1/day stamp, then speak
      // ours (source/species/direction/age + deed state).
      v.meetVoiceDay = day;
      try { if (self.winPlanMeetLaunched) self.winPlanMeetLaunched(vid, [vid, cid], meetAim, hx, hy); } catch (e) {}
      signlaunchVoice(self, v, vid, cid, sg, hx, hy, day, faced5);
      try {
        if (typeof self.winPlanDepartLaunchBeat === 'function') self.winPlanDepartLaunchBeat(vid, [cid]);
      } catch (e) {}
      return true;
    } catch (e) { return false; }
  }

  // FIRSTCONTACT (sim-firstcontact-a): blind far sweep for
  // first Producer contact given a fit holder. Expedition
  // contact draws uniformly from monsterWavePool (10/69
  // wave-5 at uw5) per leg, encounter chance rising with
  // distance from Haven; MEETSUPPLY/SIGNLAUNCH both need a
  // prior perceived sign, so faced-0/no-sign contact is a
  // ranging lottery. A fit w5seek holder at Haven, deed
  // unmet, NO fresh usable sign, sweeps far (edge target,
  // direction rotating by day — chosen, never sensed) and
  // long (20 parts, top of ordinary range) with a
  // Haven-sensed non-widened companion, 5-day cooldown.
  // Default ON (sim-stackflip-a) under W5SEEK; opt-out
  // FIRSTCONTACT=0 exact old. Browser-safe: no process ON.
  function firstcontactOn() {
    try { return w5seekOn() && !(typeof process !== 'undefined' && process.env && process.env.FIRSTCONTACT === '0'); } catch (e) { return true; }
  }
  // FRAGILESWEEP (sim-fragilesweep-a): fragility-priced
  // restraint on the blind sweep. firstflip NO-GO: sweep
  // bought contact at village deaths +2.625/run; 206104
  // starvation cluster followed a sweep the pantry>=3
  // gate allowed — 3 days is shorter than the 20-part
  // (~5-day) trip itself. Fragile = pantryDaysEstimate()
  // < 7 (trip + 2-day buffer), village-local state the
  // holder can see. Withhold today only; daily ask
  // delays, never denies. Opt-in FRAGILESWEEP=1 layered
  // on FIRSTCONTACT; unset/=0 exact old behavior.
  function fragilesweepOn() {
    try { return firstcontactOn() && typeof process !== 'undefined' && process.env && process.env.FRAGILESWEEP === '1'; } catch (e) { return false; }
  }
  var FRAGILESWEEP_PANTRY_DAYS = 7;
  function fragileSweepVoice(self, vid, pantryDays, day, faced5) {
    try {
      if (typeof self.say !== 'function') return false;
      var holder = beatName(self, vid);
      var facedPhrase = faced5 === 0 ? 'we have faced none of them yet'
        : 'we have faced only one kind so far';
      var lines = [
        holder + ': "No blind sweep today. The pantry holds about ' + pantryDays + ' days, and two of us gone ranging would eat into that — ' + facedPhrase + ', but we range when the stores can spare us."',
        '"Hold the sweep," ' + holder + ' says. "About ' + pantryDays + ' days of food in the pantry is too thin to send two people far out. We wait until the stores can spare us."',
      ];
      self.say(lines[meetHash(String(vid) + ':fragilesweep:' + day) % lines.length]);
      bump(self, 'fragileSweepVoices');
      return true;
    } catch (e) { return false; }
  }
  // WINDOWRESTRAINT (sim-windowrestraint-a): window-aware
  // restraint. sweepcombo 216107: FRAGILESWEEP withheld
  // 10 thin-pantry days through the contact window; late
  // sweeps faced none, deed+full lost vs control ranging
  // unaided. Restraint priced pantry, not calendar. The
  // window term is the holder's own prior withheld asks
  // in this deed-unmet window (plan.windowHeldDays,
  // written only when armed; reset on pantry recovery
  // or sweep launch): after 2 held days, a third fragile
  // ask (3 <= pantry < 7 — never bypassing the pd<3
  // hard floor) overrides withholding and sweeps,
  // voiced truthfully. Opt-in WINDOWRESTRAINT=1 layered
  // on FRAGILESWEEP=1; unset/=0 exact old behavior.
  function windowrestraintOn() {
    try { return fragilesweepOn() && typeof process !== 'undefined' && process.env && process.env.WINDOWRESTRAINT === '1'; } catch (e) { return false; }
  }
  var WINDOWRESTRAINT_HELD_DAYS = 2;
  function windowOverrideVoice(self, vid, cid, dirName, day, faced5, heldDays, pantryDaysN) {
    try {
      if (typeof self.say !== 'function') return false;
      var holder = beatName(self, vid);
      var comp = beatName(self, cid);
      var facedPhrase = faced5 === 0 ? 'we have faced none of them yet'
        : 'we have faced only one kind so far';
      var lines = [
        holder + ': "' + comp + ', with me. I held this sweep ' + heldDays + ' days for a pantry of about ' + pantryDaysN + ' days, and ' + facedPhrase + ' — the window is closing, so we sweep far ' + dirName + ' now. No fresh Producer sign to walk; meeting one counts, even if we run."',
        '"The stores are still thin — about ' + pantryDaysN + ' days," ' + holder + ' says to ' + comp + '. "But I have held this sweep ' + heldDays + ' days already and ' + facedPhrase + '. The window is closing. We range far ' + dirName + ' together."',
      ];
      self.say(lines[meetHash(String(vid) + ':windowrestraint:' + day) % lines.length]);
      bump(self, 'windowOverrideVoices');
      return true;
    } catch (e) { return false; }
  }
  var FIRSTCONTACT_COOLDOWN_DAYS = 5;
  function firstContactVoice(self, vid, cid, dirName, day, faced5, waves) {
    try {
      if (typeof self.say !== 'function') return false;
      var holder = beatName(self, vid);
      var comp = beatName(self, cid);
      // A seek for wave-3 or wave-4 kinds says so, not "Producer" (C49).
      if (waves && waves.length && waves.indexOf(5) === -1) {
        var late = [
          holder + ': "' + comp + ', with me. Nobody has brought word of the kinds the ledger still wants, so we sweep far ' + dirName + ' and listen. Meeting one counts, even if we run."',
          '"No sign worth walking," ' + holder + ' says to ' + comp + '. "The ledger still wants a kind of the late war we have never faced. We range far ' + dirName + ' together."',
        ];
        self.say(late[meetHash(String(vid) + ':firstcontact:' + day) % late.length]);
        bump(self, 'firstContactVoices');
        return true;
      }
      var facedPhrase = faced5 === 0 ? 'we have faced none of them yet'
        : 'we have faced only one kind so far';
      var lines = [
        holder + ': "' + comp + ', with me. No fresh Producer sign to walk, and ' + facedPhrase + ' — we sweep far ' + dirName + ' and listen. Meeting one counts, even if we run."',
        '"No sign worth walking," ' + holder + ' says to ' + comp + '. "So we range far ' + dirName + ' together — the ledger wants two different Producers faced and ' + facedPhrase + '."',
        holder + ' points ' + dirName + '. "' + comp + ' — blind sweep, far out. Nobody has brought word of a Producer, so we go and be seen by one."',
      ];
      self.say(lines[meetHash(String(vid) + ':firstcontact:' + day) % lines.length]);
      bump(self, 'firstContactVoices');
      return true;
    } catch (e) { return false; }
  }
  function firstContactDawnAsk(self, v, vid, hx, hy, plan) {
    try {
      if (!firstcontactOn() || !plan || !plan.w5seek || (plan.needWave | 0) !== 5) return false;
      if (plan.stage !== 'party' && plan.stage !== 'hunt') return false;
      if (vid === self.villagerId || !alive(self, vid)) return false;
      var day = meetDay(self);
      if (plan.firstContactTryDay === day) return false;
      var faced5 = deedFaced5(self);
      if (seekMet(self, plan, faced5)) return false;
      var uw = 0;
      try { uw = self.unlockedWave ? self.unlockedWave() : 0; } catch (e) {}
      if ((uw | 0) < 5) return false;
      if (v.firstContactLastDay != null && day - v.firstContactLastDay < FIRSTCONTACT_COOLDOWN_DAYS) return false;
      // Blind case only: a fresh usable sign is meetsupply/
      // signlaunch territory, never swept over.
      var aim0 = meetAimSign(self, hx, hy);
      if (aim0 && aim0.sign) return false;
      try {
        if ((v.away || {})[vid]) return false;
        if (self.isEngaged && self.isEngaged(vid)) return false;
        var a0 = self.agencyState ? self.agencyState() : null;
        if (a0 && a0.exped && a0.exped[vid]) return false;
      } catch (e) {}
      plan.firstContactTryDay = day;
      var pd = pantryDays(self);
      var windowOverride = false;
      if (fragilesweepOn() && pd != null && pd < FRAGILESWEEP_PANTRY_DAYS) {
        if (windowrestraintOn() && pd >= 3
            && (plan.windowHeldDays | 0) >= WINDOWRESTRAINT_HELD_DAYS) {
          // Window closing: restraint already held its
          // days; sweep proceeds through unchanged gates.
          windowOverride = true;
        } else {
          bump(self, 'fragileSweepWithheld');
          if (windowrestraintOn()) plan.windowHeldDays = (plan.windowHeldDays | 0) + 1;
          if (plan.fragileVoiceDay == null || day - plan.fragileVoiceDay >= FIRSTCONTACT_COOLDOWN_DAYS) {
            plan.fragileVoiceDay = day;
            fragileSweepVoice(self, vid, pd, day, faced5);
          }
          return false;
        }
      } else if (windowrestraintOn() && pd != null && pd >= FRAGILESWEEP_PANTRY_DAYS) {
        plan.windowHeldDays = 0;
      }
      if (pd != null && pd < 3) { bump(self, 'firstContactBlocks'); return false; }
      if (!companionLaunchable(self, vid) || !gearOf(self, vid).armed) {
        bump(self, 'firstContactBlocks'); return false;
      }
      var cands = deedpartyCandidates(self, vid, hx, hy).filter(function (e) { return e && !e.widened; });
      var cid = null;
      for (var ci = 0; ci < Math.min(3, cands.length); ci++) {
        if (companionLaunchable(self, cands[ci].id) && gearOf(self, cands[ci].id).armed) {
          cid = cands[ci].id;
          break;
        }
      }
      if (!cid) {
        bump(self, 'firstContactBlocks');
        bump(self, 'firstContactNoCompanion');
        return false;
      }
      // Far sweep target: direction rotates by day (chosen,
      // not sensed); reach is the holder's own maxDist,
      // target clamped to the 9x9 board edge.
      var dirs = [[1, 0, 'east'], [1, 1, 'southeast'], [0, 1, 'south'], [-1, 1, 'southwest'],
        [-1, 0, 'west'], [-1, -1, 'northwest'], [0, -1, 'north'], [1, -1, 'northeast']];
      var maxD = 3;
      try { maxD = self.npcMaxDist ? self.npcMaxDist(vid) : 3; } catch (e) {}
      if (maxD < 1) { bump(self, 'firstContactBlocks'); return false; }
      var reach = Math.max(3, maxD);
      var d = dirs[((day % 8) + 8) % 8];
      var tx = Math.max(0, Math.min(8, hx + d[0] * reach));
      var ty = Math.max(0, Math.min(8, hy + d[1] * reach));
      if (tx === hx && ty === hy) { bump(self, 'firstContactBlocks'); return false; }
      var dur = 20;
      self.startExpedition(vid, hx, hy, false, { tx: tx, ty: ty, duration: dur });
      try {
        var a1 = self.agencyState ? self.agencyState() : null;
        if (a1 && !a1.exped[vid]) { bump(self, 'firstContactBlocks'); return false; }
      } catch (e) {}
      bump(self, 'partyInvites');
      self.startExpedition(cid, hx, hy, false, { tx: tx, ty: ty, duration: dur });
      try {
        var a2 = self.agencyState ? self.agencyState() : null;
        if (a2 && !a2.exped[cid]) { bump(self, 'firstContactBlocks'); return false; }
      } catch (e) {}
      plan.stage = 'hunt';
      plan.party = [cid];
      try {
        var cplan = self.winPlanOf ? self.winPlanOf(cid) : null;
        if (cplan) {
          cplan.stage = 'hunt';
          cplan.party = [vid];
          cplan.target = plan.target; cplan.node = plan.node;
          if (plan.needWave != null) cplan.needWave = plan.needWave;
        }
      } catch (e) {}
      v.firstContactLastDay = day;
      bump(self, 'partyDepartures');
      bump(self, 'firstContactSweeps');
      if (windowOverride) {
        bump(self, 'windowOverrideSweeps');
        windowOverrideVoice(self, vid, cid, d[2], day, faced5, plan.windowHeldDays | 0, pd);
        plan.windowHeldDays = 0;
      } else {
        if (windowrestraintOn()) plan.windowHeldDays = 0;
        firstContactVoice(self, vid, cid, d[2], day, faced5, plan.seekWaves);
      }
      try {
        if (typeof self.winPlanDepartLaunchBeat === 'function') self.winPlanDepartLaunchBeat(vid, [cid]);
      } catch (e) {}
      return true;
    } catch (e) { return false; }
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
    // HEARD: a teller back at Haven tells what they saw.
    winPlanTellerHome(vid) {
      try {
        var v = this.state && this.state.village;
        var signs = (v && v.meetSigns) || [];
        if (!vid || !alive(this, vid)) return 0;
        var n = 0;
        for (var i = 0; i < signs.length; i++) if (signs[i] && signs[i].source === vid && signs[i].told === false) { signs[i].told = true; n++; }
        return n;
      } catch (e) { warnWP('teller home', e); return 0; }
    },
    // KNOWN (fights lane, lead 2026-12-28): what the village already knows
    // about a Producer counts as sign for the errand, through the same
    // sighting path as a field contact. m is the monster as the village saw
    // it (at the door, within reach of the yard, on its den); kind names
    // how it is known. The teller is someone at Haven who lives to tell it
    // (roster order); nobody home tells nobody. Producers only.
    winPlanVillageKnows(m, kind, at) {
      try {
        if (!m || !m.id || !seatLacksKind(this, m.id)) return null;
        var x = at && at.x != null ? at.x : m.tx, y = at && at.y != null ? at.y : m.ty;
        if (x == null || y == null) return null;
        var v = (this.state && this.state.village) || {};
        var teller = null;
        var roster = v.roster || [];
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (!id || id === this.villagerId) continue;
          if (signTellerAtHaven(this, id)) { teller = id; break; }
        }
        if (!teller) return null;
        var day = at && at.day != null ? at.day : meetDay(this);
        return this.winPlanNoteSighting(m.id, teller, kind, null, null, { x: x, y: y, day: day, known: true });
      } catch (e) { warnWP('village knows', e); return null; }
    },
    winPlanNoteSighting(mid, vid, kind, allies, seen, place) {
      try {
        // MEETSUPPLY: a perceived Producer contact also leaves
        // sign (place/source/day) for deed hunts. Independent
        // of PLANRESEED; a no-op unless MEETSUPPLY+W5SEEK.
        // place: where and when it was known (KNOWN); a field contact
        // leaves it out and is placed where its teller stands.
        try { meetSignNote(this, mid, vid, kind, allies, place || null, seen || null); } catch (e) {}
        // SEEKCONTACT: a perceived wave-4 contact also leaves
        // sign for the dawn-ask trio hunt. No-op unless
        // SEEKCONTACT+VETASK.
        try { seekSignNote(this, mid, vid, kind, allies, place || null); } catch (e) {}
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
    // MEETSUPPLY aim for a deed-party launch: {sign} to range
    // on, {stale} when only cold sign exists, null for exact
    // old ranging. W5seek-stamped plans only. Pure read.
    winPlanMeetAim(vid, hx, hy, members) {
      try {
        if (!meetsupplyOn()) return null;
        var v = this.state && this.state.village;
        if (!v || !v.winPlan) return null;
        // The deed party is the unit: the launcher is often a
        // table/veteran holder while the w5seek stamp rides on
        // the companion (pilot v1 inert: signs noted, directed
        // 0, launcher plan w5seek=false on every post-sign
        // launch). Any party member's w5seek plan aims the party.
        var list = (members && members.length) ? members : [vid];
        var deedParty = false;
        for (var i = 0; i < list.length; i++) {
          var plan = v.winPlan[list[i]];
          if (plan && plan.w5seek && (plan.needWave | 0) === 5) { deedParty = true; break; }
        }
        if (!deedParty) return null;
        return meetAimSign(this, hx, hy, list);
      } catch (e) { return null; }
    },
    winPlanMeetLaunched(vid, members, aim, hx, hy) {
      return meetLaunched(this, vid, members, aim, hx, hy);
    },
    // MEETSUPPLY empty return: a directed holder who met no
    // Producer says so once, on coming home. A party that met
    // one never claims empty (metW5 stamped at the meeting).
    winPlanMeetReturn(vid, ex) {
      try {
        if (!meetsupplyOn() || !ex || !ex.meetSign) return false;
        if (ex.meetSign.holder !== vid || ex.meetSign.metW5) return false;
        if (typeof this.say !== 'function') return false;
        // Shared <=1/day voice stamp with directed/stale lines
        // (pilot v2: empty return + directed launch spoke the
        // same day, breaking the frozen voice construction).
        var v = this.state && this.state.village;
        if (v && v.meetVoiceDay === meetDay(this)) return false;
        if (v) v.meetVoiceDay = meetDay(this);
        var holder = beatName(this, vid);
        var lines = [
          holder + ' comes home empty-handed from the sign ground. "No Producer showed. The sign lied, or it moved on."',
          '"We walked the sign and found nothing with a face," ' + holder + ' says. "Producer country, and no Producer."',
        ];
        this.say(lines[meetHash(String(vid) + ':empty:' + meetDay(this)) % lines.length]);
        bump(this, 'meetEmptyReturns');
        return true;
      } catch (e) { return false; }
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
        // HOLDERLAUNCH voice + fire counter (sim-holderlaunch-b):
        // when the launched party (leader + launched companions)
        // includes an equipped tier>1 holder, the holder is heard
        // volunteering / being asked by name, weapon named — not a
        // silent sort. Dedup per plan per day, stamped BEFORE
        // speaking; deterministic line rotation, no RNG draw.
        // Independent of DEPARTBEAT (its own beat). Off = nothing.
        try {
          if (holderlaunchOn() && plan.holderBeatDay !== day) {
            var _hlParty = [vid].concat(launched || []);
            // Eligible equipped tier>1 holders, party order (the
            // old pick was simply the first of these).
            var _hlEligible = [];
            for (var _hli = 0; _hli < _hlParty.length; _hli++) {
              var _hlVid0 = _hlParty[_hli];
              if (!_hlVid0 || _hlVid0 === this.villagerId) continue;
              var _hlDef0 = holderlaunchWeaponOf(this, _hlVid0);
              if (!_hlDef0) continue;
              _hlEligible.push({ vid: _hlVid0, def: _hlDef0 });
            }
            if (_hlEligible.length) {
              var _hlPick = _hlEligible[0];
              var _hlLineIdx = Math.abs(day) % 3;
              var _hlMem = launchrepeatOn() ? holderBeatMemoryOf(v) : null;
              if (_hlMem) {
                // LAUNCHREPEAT: cross-plan same-day dedup first —
                // a speaker+weapon already voiced today (any plan)
                // is out of the pool; another holder may speak
                // instead. Nobody left = deduped beat: stamp the
                // plan (no retry today), do NOT count a fire.
                if (_hlMem.voicedDay !== day) { _hlMem.voicedDay = day; _hlMem.voiced = {}; }
                var _hlPool = _hlEligible.filter(function (c) {
                  return !_hlMem.voiced[c.vid + '|' + (c.def.id || c.def.name)];
                });
                if (!_hlPool.length) {
                  plan.holderBeatDay = day;
                  _hlPick = null;
                } else {
                  // Holder rotation: least-recently-spoken wins;
                  // never-spoken is least recent; ties keep party
                  // order (strict <), so fresh memory picks the
                  // old first holder.
                  _hlPick = _hlPool[0];
                  var _hlBestSeq = (typeof _hlMem.lastSeq[_hlPick.vid] === 'number')
                    ? _hlMem.lastSeq[_hlPick.vid] : 0;
                  for (var _hlj = 1; _hlj < _hlPool.length; _hlj++) {
                    var _hlSeq = (typeof _hlMem.lastSeq[_hlPool[_hlj].vid] === 'number')
                      ? _hlMem.lastSeq[_hlPool[_hlj].vid] : 0;
                    if (_hlSeq < _hlBestSeq) { _hlBestSeq = _hlSeq; _hlPick = _hlPool[_hlj]; }
                  }
                  // Line rotation: least-used for this speaker,
                  // village's last-spoken index excluded when an
                  // alternative exists, hash tiebreak within the
                  // candidate set (stayrepeat shape, no RNG).
                  var _hlCounts = _hlMem.lineCounts[_hlPick.vid];
                  if (!Array.isArray(_hlCounts) || _hlCounts.length !== 3 ||
                      _hlCounts.some(function (c) { return !(typeof c === 'number' && isFinite(c) && c >= 0); })) {
                    _hlCounts = [0, 0, 0];
                    _hlMem.lineCounts[_hlPick.vid] = _hlCounts;
                  }
                  var _hlMin = Math.min(_hlCounts[0], _hlCounts[1], _hlCounts[2]);
                  var _hlCand = [0, 1, 2].filter(function (i) { return _hlCounts[i] === _hlMin; });
                  if (_hlCand.length > 1 && _hlMem.lastLine >= 0) {
                    var _hlF = _hlCand.filter(function (i) { return i !== _hlMem.lastLine; });
                    if (_hlF.length) _hlCand = _hlF;
                  }
                  _hlLineIdx = _hlCand[holderBeatHash(_hlPick.vid + '|' + day) % _hlCand.length];
                }
              }
              if (_hlPick) {
                plan.holderBeatDay = day;
                v.holderLaunchFires = (v.holderLaunchFires || 0) + 1;
                var _hlVid = _hlPick.vid;
                var _hlDef = _hlPick.def;
                if (_hlMem) {
                  _hlMem.seq += 1;
                  _hlMem.lastSeq[_hlVid] = _hlMem.seq;
                  _hlMem.lineCounts[_hlVid][_hlLineIdx] += 1;
                  _hlMem.lastLine = _hlLineIdx;
                  _hlMem.voiced[_hlVid + '|' + (_hlDef.id || _hlDef.name)] = 1;
                }
                var _hlNm = 'Someone';
                try { _hlNm = beatName(this, _hlVid).split(' ')[0]; } catch (e2) {}
                var _hlWpn = _hlDef.name || _hlDef.id;
                var _hlLines = [
                  _hlNm + ' hefts the ' + _hlWpn + '. "This thing didn\'t come to me to hang on a wall. I\'m walking with you."',
                  '"Ask ' + _hlNm + '," someone says at the fire. "That ' + _hlWpn + ' of theirs is the best argument we\'ve got." ' + _hlNm + ' is already shouldering a pack.',
                  _hlNm + ' checks the ' + _hlWpn + ' one last time. "If I\'m carrying this, I\'m carrying it out there. Lead on."',
                ];
                try { if (this.say) this.say(_hlLines[_hlLineIdx]); } catch (e2) {}
              }
            }
          }
        } catch (e) {}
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
        // W5SEEK (sim-w5seek-a): lesser-offer holder + wave 5
        // released + deed unmet -> plan retargets at wave 5.
        w5seekTick(this, v, vid, plan);
        // VETSEEK (sim-vetseek-a): veterans bind the fifth
        // draft -> plan retargets at a heard wave-4 species.
        vetseekTick(this, v, vid, plan);
        // VETPAIR (sim-vetpair-a): candidate + named veteran
        // pair-hunt while veterans bind. No-op unless VETPAIR=1.
        vetpairTick(this, v, vid, hx, hy, plan);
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
        if ((plan.stage === 'standing' || plan.stage === 'hunt') && !plan.w5seek) {
          var beat2 = deferBeat(this);
          if (beat2[5] != null && hasKillWaveAtLeast(this, vid, 4)) {
            plan.stage = 'table'; bump(this, 'stageAdvances');
          }
        }
        // VETASK dawn ask: candidate+veteran pair launch
        // (see vetaskDawnAsk). Default ON; VETASK=0 no-op.
        vetaskDawnAsk(this, v, vid, hx, hy, plan);
        // DEEDPARTY dawn ask: fill the companion supply gap
        // the old gates leave for a w5seek holder (see
        // deedpartyDawnAsk). No-op unless DEEDPARTY+W5SEEK.
        deedpartyDawnAsk(this, v, vid, hx, hy, plan);
        // SIGNLAUNCH dawn ask: a fresh usable Producer sign
        // launches the directed deed party itself (see
        // signlaunchDawnAsk). No-op unless SIGNLAUNCH +
        // MEETSUPPLY + W5SEEK.
        signlaunchDawnAsk(this, v, vid, hx, hy, plan);
        // FIRSTCONTACT dawn ask: no fresh sign + fit holder ->
        // blind far sweep (see firstContactDawnAsk). No-op
        // unless FIRSTCONTACT + W5SEEK.
        firstContactDawnAsk(this, v, vid, hx, hy, plan);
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
            if ((vetreengageOn() || vetseekOn() || vetpairOn()) && typeof self.winPlanSecondCompanion === 'function') {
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
              if (plan.needWave != null) cp.needWave = plan.needWave; if (plan.vetseek) cp.vetseek = true; if (plan.vetpair) cp.vetpair = true;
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
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) { warnWP('launch day', e); }
      try {
        // DEEDPARTY (sim-deedparty-a, main): a w5seek holder who is
        // armed asks from the widened Haven-sensed pool, up to 3 ranked
        // candidates through the launchability bar, pick must be armed
        // (party of 2+ armed, never a solo deed hunt). VETPAIR: the
        // named partner walks first if still Haven-sensed at launch;
        // else honest fallback. Both live on the legacy agency gate
        // (no dawn commitment), as on main; a dawn commitment keeps the
        // companion the brain named (main's deed party asks at dawn via
        // deedpartyDawnAsk). Everyone else: cidHint or the usual pick.
        var deedpartyPick = null;
        var vetpairPick = false;
        var cid = null;
        if (!commitment && deedpartyOn() && plan.w5seek && (plan.needWave | 0) === 5 && gearOf(self, vid).armed) {
          var cands = deedpartyCandidates(self, vid, hx, hy);
          for (var dci = 0; dci < Math.min(3, cands.length); dci++) {
            if (companionLaunchable(self, cands[dci].id) && gearOf(self, cands[dci].id).armed) {
              cid = cands[dci].id;
              deedpartyPick = { widened: cands[dci].widened, fallback: dci > 0 };
              break;
            }
          }
          if (!cid) return false;
        } else if (!commitment && vetpairOn() && plan.vetpair && plan.vetpairPartner) {
          var _vp = plan.vetpairPartner;
          if (_vp !== vid && alive(self, _vp) && atHaven(self, _vp, hx, hy) &&
              companionLaunchable(self, _vp)) { cid = _vp; vetpairPick = true; }
          else { cid = findCompanion(self, vid, hx, hy, cidHint); if (cid) bump(self, 'vetpairFallbacks'); }
          if (!cid) return false;
        } else {
          cid = findCompanion(self, vid, hx, hy, cidHint);
          if (!cid) return false;
        }
        if (!deedpartyPick && !vetpairPick && !companionLaunchable(self, cid)) return false;
        var c2 = null, c3 = null;
        // VETSEEK / VETPAIR (main): a wave-4+ vetseek or vetpair plan
        // goes out as a trio like VETREENGAGE does.
        var vetTrio = ((vetseekOn() && plan.vetseek) || (vetpairOn() && plan.vetpair)) && (plan.needWave | 0) >= 4;
        if (vetreengageOn() || vetTrio) {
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
        // MEETAIM (main): a perceived sign the party walks to find
        // overrides the ranging target.
        var meetAim = null;
        try { meetAim = self.winPlanMeetAim ? self.winPlanMeetAim(vid, hx, hy, [vid, cid, c2, c3].filter(Boolean)) : null; } catch (e) { warnWP('meet aim', e); }
        if (meetAim && meetAim.sign) { tx = meetAim.sign.x; ty = meetAim.sign.y; }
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
            // VETSEEK / VETPAIR flags ride with the first two companions (main).
            if (li < 2) { if (plan.vetseek) cp.vetseek = true; if (plan.vetpair) cp.vetpair = true; }
          }
        }
        if (vetpairOn() && plan.vetpair && plan.vetpairPartner &&
            launched.indexOf(plan.vetpairPartner) !== -1) bump(self, 'vetpairLaunches');
        if (launched.length > 1) bump(self, 'partyTrios');
        if (launched.length > 2) {
          bump(self, 'partyQuads');
          if (self.pinQuadParty) self.pinQuadParty(vid, launched.slice());
        }
        bump(self, 'partyDepartures');
        // DEEDPARTY (main): count the widened-path launch only once the
        // party is actually out; voice the ask when the companion was
        // widened-only or a fallback pick.
        if (deedpartyPick) {
          bump(self, 'deedpartyLaunches');
          if (deedpartyPick.widened) bump(self, 'deedpartyWidened');
          if (deedpartyPick.fallback) bump(self, 'deedpartyFallbacks');
          if (deedpartyPick.widened || deedpartyPick.fallback) {
            try { deedpartyAskVoice(self, v, vid, cid, day); } catch (e) { warnWP('deedparty voice', e); }
          }
        }
        try { if (self.winPlanMeetLaunched) self.winPlanMeetLaunched(vid, [vid].concat(launched), meetAim, hx, hy); } catch (e) { warnWP('meet launched', e); }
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
        // Env-gated: no second companion unless VETREENGAGE=1,
        // or VETSEEK=1 for a vetseek-stamped plan (sim-vetseek-a).
        if (!vetreengageOn()) {
          var _vsPlan = null;
          try { var _vsV = this.state && this.state.village; _vsPlan = (_vsV && _vsV.winPlan) ? _vsV.winPlan[vid] : null; } catch (e) {}
          if (!((vetseekOn() && _vsPlan && _vsPlan.vetseek) ||
                (vetpairOn() && _vsPlan && _vsPlan.vetpair) ||
                (vetaskOn() && _vsPlan && _vsPlan.vetask))) return null;
        }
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
            // VETSEEK (sim-vetseek-a, main): a vetseek-stamped wave-4
            // plan also picks a second companion — the trio is the party
            // the fight gate demands. Stamped plans only.
            var vetseekTrio = vetseekOn() && plan.vetseek && (plan.needWave | 0) >= 4;
            var secondCompanion = (vetreengageOn() || vetseekTrio) ? this.winPlanSecondCompanion(vid, hx, hy, companion) : null;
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
        // Env-gated: no co-tasked counting unless VETREENGAGE=1,
        // or VETSEEK=1 for a vetseek-stamped plan (sim-vetseek-a:
        // the trio that set out together is the party judged).
        var _vsCo = vetreengageOn();
        if (!_vsCo && (vetseekOn() || vetpairOn() || vetaskOn())) {
          try { var _vsV2 = this.state && this.state.village; var _vsP2 = (_vsV2 && _vsV2.winPlan) ? _vsV2.winPlan[vid] : null; _vsCo = !!(_vsP2 && ((vetseekOn() && _vsP2.vetseek) || (vetpairOn() && _vsP2.vetpair) || (vetaskOn() && _vsP2.vetask))); } catch (e) {}
        }
        if (_vsCo) try {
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
        // SEEKCONTACT instrumentation (measurement under
        // VETASK, both legs; no behavior change): every
        // vetask-stamped wave-4 gate encounter, split below
        // into seek / trick-hold / avoid / other.
        var _vaW4 = !!(vetaskOn() && plan && plan.vetask && wave === 4);
        if (_vaW4) bump(this, 'vetaskGateW4');
        var isVeteran = hasKillWaveAtLeast(this, vid, 4);
        // GUARD: a table-stage veteran does not risk the veterans bar on
        // a wave-3+ beast without a geared party beside them.
        if (plan && plan.stage === 'table' && isVeteran && wave >= 3 && (party.length < 2 || !allArmed)) {
          plan.stage = 'party'; plan.party = [];
          bump(this, 'avoidances');
          if (_vaW4) bump(this, 'vetaskGateAvoid');
          return { avoid: true, reason: 'veteran-guard', party: party.slice() };
        }
        // W5SEEK deed-seek (sim-w5seek-a): a w5seek party meeting a
        // Producer walks in to FACE it — the deed wants meetings,
        // not kills, and facing counts on flee. Exempt from the
        // outmatched avoid + trick-withhold below, which otherwise
        // make every pair give a Producer room and never face it.
        // Solo or unarmed still falls through to the old avoid.
        if (w5seekOn() && plan && plan.w5seek && seatLacksKind(this, mdef.id) &&
            (plan.stage === 'hunt' || plan.stage === 'standing') &&
            party.length >= 2 && allArmed) {
          bump(this, 'seekContacts');
          bump(this, 'w5seekContacts');
          return { seek: true, reason: 'w5seek', party: party.slice() };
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
          if (_vaW4) bump(this, 'vetaskGateAvoid');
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
            if (_vaW4) bump(this, 'vetaskGateTrick');
            return null;
          }
          if (isTarget && partyOk) {
            if (plan.stage === 'standing') bump(this, 'standingContacts');
            else bump(this, 'seekContacts');
            if (vetseekOn() && plan.vetseek && wave === 4) bump(this, 'vetseekContacts');
            if (vetpairOn() && plan.vetpair && wave === 4) bump(this, 'vetpairContacts');
            if (vetaskOn() && plan.vetask && wave === 4) {
              bump(this, 'vetaskContacts');
              // SEEKDECAY: first SEEK contact stamps the
              // launch; sign weight decays for this walk.
              seekDecayStamp(this, vid, plan);
            }
            return { seek: true, reason: 'seek', party: party.slice() };
          }
        }
        if (_vaW4) bump(this, 'vetaskGateOther');
        return null;
      } catch (e) { return null; }
    },
    winPlanBondsTick(hx, hy) {
    try { holderSuccTick(this, hx, hy); } catch (e) {}
    try { initStampTick(this, hx, hy); } catch (e) {}
    try { askSweepTick(this, hx, hy); } catch (e) {}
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

  // SIGNSCHOLAR pending scholar contact: stash at
  // startCombat (armed only; place = scholar's map node at
  // perception), note at tbEnd only if that same scholar
  // survived to tell it. Pass-through otherwise: no writes,
  // no RNG, exact old when SIGNSCHOLAR=0 or layers missing.
  try {
    var _ssStart = Game.startCombat, _ssEnd = Game.tbEnd;
    if (typeof _ssStart === 'function' && typeof _ssEnd === 'function' && !Game._signScholarWrapped) {
      Game._signScholarWrapped = true;
      Game.startCombat = function () {
        var pre = this.tbfight || null;
        var r = _ssStart.apply(this, arguments);
        try {
          if ((signscholarOn() || seekcontactOn()) && this.tbfight && this.tbfight !== pre && !this.tbfight.over) {
            var fighters = this.tbfight.fighters || [], mid = null;
            for (var i = 0; i < fighters.length; i++) {
              if (fighters[i] && fighters[i].kind === 'monster' && fighters[i].monsterId) { mid = fighters[i].monsterId; break; }
            }
            var _sw = mid ? monsterWaveOf(this, mid) : 0;
            if (mid && ((_sw === 5 && signscholarOn()) || (_sw === 4 && seekcontactOn())) && this.map && this.map.px != null && this.map.py != null) {
              var v = this.state && this.state.village;
              if (v) v._signScholarPending = { mid: mid, wave: _sw, x: this.map.px, y: this.map.py, day: meetDay(this), scholarId: this.villagerId };
            }
          }
        } catch (e) {}
        return r;
      };
      Game.tbEnd = function (result) {
        var v = this.state && this.state.village;
        var pend = v && v._signScholarPending;
        var r = _ssEnd.apply(this, arguments);
        try {
          if (pend && v) {
            delete v._signScholarPending;
            if (result !== 'lost' && this.villagerId === pend.scholarId && alive(this, pend.scholarId)) {
              if (pend.wave === 4) seekSignNote(this, pend.mid, pend.scholarId, 'met', [], pend);
              else if (signscholarOn()) meetSignNote(this, pend.mid, pend.scholarId, 'met', [], pend);
            }
          }
        } catch (e) {}
        return r;
      };
    }
  } catch (e) {}
})();
