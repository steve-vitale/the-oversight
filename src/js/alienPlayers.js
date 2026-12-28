// @ontology
// system: alienPlayers
// description: Late-game sentient aliens impersonating humans in an exclusive encounter pool. Twelve meddlers across seven dispositions — sadistic trophy hunters, neutral participants, benevolent sympathizers, a fussy adjuster, a dutiful executioner, a raging psychopath, and a spoiled heir — with full ability sets, alien tech, off-screen rivals, secret allies, fan favor, and the System as referee. Steve (2026-11-07): they are meddlers, not contestants — "more like adversarial villagers. Monsters with intelligence and personality, characters." They rig outcomes and meddle, never fight IN a contest as opponents.
// provides:
//   - apState()
//   - apPersonas()
//   - apDispositionWeight(disp) -> encounter/activation weight for one disposition (all seven, explicit)
//   - apActivationWeight(disp) -> playground-activation weight for one disposition (all seven, explicit)
//   - apMeddlerMoves(pid) -> the persona's meddlerMoves from alienPlayers.json (or [])
//   - apPersona(pid)
//   - apRec(pid) -> what is kept of a stranger (state.alienPlayers.met), made if missing
//   - apLearned(pid) -> fights they learned from (a look or a quiet parting teaches nothing)
//   - apBodyMax(pid) -> full health of the body they wear
//   - apMissing(pid) -> health they are still missing today (mends each day)
//   - apPurse(pid) -> bodies they can still buy; never shown
//   - apMeansOf(pid) -> written wealth, or 'broke' for the rich with nothing left to buy with
//   - apFit(pid) -> whether they would come out today, hurt as they are
//   - apBuyBody(pid) -> true when they leave this body for a new one
//   - apBoughtGear(pid) -> whether a rich one has paid for the better gear
//   - apLeave(pid, how, by, left) -> writes down how a visit ended and what it left on them
//   - apSpentLine(pid) -> what someone you know says when their money is gone, once, or ''
//   - apReturnLook(pid) -> what can be seen of it when they come back, or ''
//   - apEligible()
//   - apEncounterEligible()
//   - apRollEncounter() -> the stranger who meets you here today, or null (no roll: apStrangersHere)
//   - apHash(str), apHaunts(pid), apOutToday(pid, day), apTracking(pid), apStrangersHere() -> where strangers walk and who would meet you here
//   - apBuildFighter(pid)
//   - apAbilityKit(pid)
//   - apAlienTech(pid)
//   - apStartEncounter(pid, opts) -> opts.at {mx,my} (where they stood), opts.unaware (they hesitate a turn), opts.met (no treeline intro)
//   - apMaybeBeamAttack(fighter, target) -> raises the beam at the bearer (telegraph kind apBeam, a lane); never fires on the raise
//   - apFireBeam(fighter) -> {hit, dmg}: fires a raised beam down its lane from where they stand (blocked by ground and sight)
//   - apBeamWhy(fighter, t) -> '' | enraged | cruel | hurt | long | fallen: whether they raise it now (who they are and the fight, no roll)
//   - apBeamName(pid)
//   - apStrangerIntent(pid) -> 'hunt' | 'watch'
//   - strangerSight(pid) -> a stranger seen coming on this place (state.strangerNear), met through standoff.js
//   - strangerHere() -> {m, mdef} | null: the stranger on this place in the standoff's shape
//   - strangerTurn() -> their turn after each of yours (wraps monsterTurn)
//   - apPlaygroundPrey(pid, roster) -> the resident a stranger can take off-screen, or null
//   - strangerKeeps() -> '' or the line that shows they keep the beam at their side as you leave (minds.js apBeamKept)
//   - strangerRaise() -> the hunter raises their beam at you, seen (fires on their next turn if they still see you)
//   - strangerFight(opts) -> starts the fight from where they and you stand; a raised beam still on you fires as it opens
//   - strangerTalk() -> {ok, turned}: talk turns away anyone not cruel you have never beaten
//   - strangerPaidToLeave(n) -> kcal paid: a hostile talk settled with goods at Haggle's price, the crowd counted, for a holder of Paid to Leave through Crowd Favorite + Haggle (C38)
//   - strangerName()
//   - (stranger_beam) the beam is raised one alien turn (pointed down a lane at the bearer) and fires the next; out of the lane or behind beam-blocking ground it finds no one; raised only with a line to the bearer and by who they are (enraged, sadistic/raging, or hurt/long fight/one of theirs fallen); a beam that finds the bearer at 90%+ leaves BEAM_FLOOR of health (review 2026-12-17; Steve: "It should be a fight. A hard one.") (code: apMaybeBeamAttack, apBeamWhy, apFireBeam, apBeamHit, tbAlienTurn)
//   - (stranger_haunts) strangers keep their own haunts (wild places fixed for the run, more of them later on the difficulty curve) and go out on their own rhythm (sadistic and raging every second day, the rest every third); you meet one on a haunt on their day, a tracker anywhere on theirs, and a group of three or more from next door; tracker first, then the keenest; a team of rivals is two or three of those; no roll (review 2026-12-17) (code: apStrangersHere, apRollEncounter, apRollGroupEncounter)
//   - (stranger_standoff) a stranger is seen coming on the place (checkEncounter calls strangerSight), never straight into a fight: hunters close on what they see and start the fight beside you, lose you out of sight in 4 turns; watchers keep 3-4 paces and make up their mind after STRANGER_WATCH turns; talk, cover, back off, go on and a first strike from cover all answer them (review 2026-12-17) (code: strangerSight, strangerTurn, standoff.js)
//   - (stranger_prey) a stranger's off-screen kill takes only a resident alone on one of that stranger's haunts on a day they are out, carrying no weapon; no one like that, no kill (dice census 2026-12-17) (code: apPlaygroundPrey, apPlaygroundKill)
//   - (stranger_raise_at_leaver) a hunter who carries a beam and sees you pull away (you gained a pace on them, or you stand at the edge to slip out) stops and raises it, seen; on their next turn, if they still see you, it fires and the fight opens from where you both stand; out of their sight they lower it; leaving while it is raised is turning down their line; their pace is the same as yours (every stranger moves at 4), so the line, not speed, decides the escape (lead 2026-12-17) (code: strangerTurn, strangerFight, standoff.js leaveOf)
//   - apCombatIntro(pid)
//   - apCombatLine(pid, situation)
//   - apSayCombat(pid, situation, chance)
//   - apCombatChatter(pid, event, fighter, playerHpRatio)
//   - apPilotTaunt(pid)
//   - apWealthOf(pid)
//   - apIsCombat(pid)
//   - apIsDead(pid) -> met-record death flag (break-it r12: kills are permanent)
//   - apWealthStance(pid, fighter)
//   - apApplyWealthStance(pid, fighter)
//   - apProgressRate(pid)
//   - apProgressLevel(pid)
//   - apProgressiveKit(pid)
//   - apProgressiveTech(pid)
//   - apGroupEligible()
//   - apRollGroupEncounter()
//   - apGroupBanter(pids)
//   - apStartGroupEncounter(pids)
//   - apOnCombatEnd(pid, outcome, opts)
//   - apDailyTick()
//   - apActive()
//   - apPlaygroundTick()
//   - apMaybeActivate()
//   - apStareRead(pid, fighter, menace) -> {turns, why}: whether a look turns this stranger, from who they are and how hurt (no roll)
//   - apBearing(fighter, menace) -> how a stranger carries themselves, in words anyone can see ('enjoying this', 'looking for a way out')
//   - apMenace() -> the bearer's weight behind a look (social.intimidate)
//   - apStarePlan(m, starerKey, menace) -> {does: turns|waits|draws|nothing, why}: what a look would do now
//   - apStareDown(m, {key, name, menace}) -> does it, for the bearer and for a villager
//   - apVillagerLook(v) -> true when this villager spent the turn looking a stranger down (once a fight, when it would matter)
//   - apMaybeDeactivate()
//   - apDeactivate(pid, why) -> true: an active stranger leaves now (the village drove them off)
//   - apPlaygroundAction()
//   - apNearMiss(vid, sawIt, atHome) -> someone met a stranger and lived: they remember it, first light has it, and it goes round from them and whoever saw
//   - apPlaygroundKill()
//   - apPlaygroundBurn()
//   - apPlaygroundRaid()
//   - apPlaygroundRookieMistake()
//   - apPlaygroundDuel()
//   - apFactionAligned()
//   - apVillagerFear()
//   - apBeamResistPieces()
//   - apBeamResistLevel()
//   - apBeamResistText()
//   - apReadinessCheck()
//   - apHasBeam(pid)
//   - apStasisFieldLive()
//   - apBeamHit(targetKey, dmg, sourceLabel, opts)
//   - apArmorName()
//   - apMaybeBeamAttack(fighter)
//   - apIsArsonist()
//   - apExperience()
//   - apFavor() -> loudest fan-club lane (max of fight/survival/social/showbiz)
//   - apFanLane(lane) -> one club's favor
//   - apTopLane() -> loudest club id
//   - apClubName(lane) -> plain-language club name
//   - apAdjustFavor(n, why, lane)
//   - apPackageClubLine() -> " — your X fans" credit for care packages
//   - apClubBoon() -> a loud club (50+) votes a small favor, max 1/5 days
//   - apDeadDrop()
//   - apFeedMessage()
//   - apContestInterference(ac, opts)
//   - apPersonaPackage()
//   - apEventFeed()
//   - apCodexEntry(pid)
//   - apVillageGossip()
//   - apContactedVillager()
//   - apContactWarning()
//   - apKnowsAlien(pid)
//   - apRevealAlien(pid, how)
//   - apCarePackage()
//   - apWackyGift(tier) -> alien curio def or null (wacky, never dinner; shared by apCarePackage + apClubBoon)
//   - apGrantItem(itemId)
//   - apDousePlayerFire()
// rules:
//   - (separation) alien players are HUMANS, not monsters. Exclusive pool, separate spawn logic. Monsters stay monsters. (Steve 2026-10-07) (code: alienPlayers.js)
//   - (gating) alien encounters only post-System arrival, wave 2+, separate roll from monster encounters (code: alienPlayers.js)
//   - (knowledge) alien identity hidden until earned: reveal, System feed slip, 3rd encounter with same persona, or spotting Wren at a dead drop (break-it 2026-10-08 r4: Wren never fights, so she had no reveal path) (code: alienPlayers.js)
//   - (limits) dead drops max 1 per 3 days; feed max 1 per day; same-rival hunts min 2 days apart (sporting rules); group encounters max 1 per 14 days, cooldown recorded on successful start only (break-it 2026-10-08 r4); benevolent help is deniable and subtle (code: alienPlayers.js)
//   - (favor) fan favor -100..100; high favor improves care packages and contest lean; low favor makes the crowd bloodthirsty (code: alienPlayers.js)
//   - (fan_clubs_per_lane) four audience clubs (fight/survival/social/showbiz); apFavor() is the loudest lane; legacy favor seeds all lanes on migration; drift is per-lane toward 0, -1 per 3 days (code: apState, apFavor, apAdjustFavor, apDailyTick, audit-shows 2026-10-09; decay slowed longsim contests r4 2026-10-11 — -1/day erased every highlight between shows)
//   - (club_boons_vote) a lane at 25+ may vote a small favor — fight: +10 health, survival: +300 kcal pantry, social: +1 unity, showbiz: wacky curio — max 1 per 5 days, always announced (code: apClubBoon, audit-shows 2026-10-09; gate 50->25 longsim contests r4 2026-10-11 — the old gate never fired in 16 long runs)
//   - (package_club_credit) care packages name the loudest club (gate 20->12, longsim contests r4); feed messages get per-lane lines at 25+ (code: apCarePackage, apPackageClubLine, apFeedMessage, audit-shows 2026-10-09)
//   - (integration) woven into contests (rigging/lifelines), codex (discoverable truth), village gossip, and NPC contacts (code: alienPlayers.js)
//   - (knowledge_alien_word) the word "alien" IS the alien truth and never appears in player-facing copy pre-reveal — the beam-horror lesson, sadistic package, contact establishment, duel feed, and Pip's rookie mistakes all gate on apKnowsAlien; stripping alien armor off a body reveals the persona on the spot (the item is literally named "Alien <piece>") — same class as the gated "MULTIPLE alien players" line (break-it 2026-10-09 r7) (code: alienPlayers.js)
//   - (knowledge_persona_names) persona names ("Countess Sable", "K'thari Expeditionary") are the alien truth too — there are no cover names in the data, so group banter, feed lines, and combat cards all gate names on apKnowsAlien (break-it 2026-10-10 r11: group encounters fire at 2 encounters, before the 3rd-encounter auto-reveal — the banter was naming them outright) (code: apGroupBanter, alienPlayers.js)
//   - (lifeline_player_only) the benevolent lifeline fires only at the player's own death roll — apContestInterference(ac, {forPlayer:true}) from contestChoose's killing-blow check and from tbEnd's arena-loss branch (break-it 2026-10-08: arena deaths never checked the lifeline). The save converts death into 'lost' and leaves the player barely alive (break-it 2026-10-08: 0-HP saves died at the next endDay). The verdict call never passes forPlayer, so deathSave is always false there — a villager's played death is never converted by a hidden roll (break-it 2026-10-08: the old playerIn-only gate fired the lifeline at VERDICT, wasting the 7-day cooldown on a non-death and erasing a villager's earned death) (code: apContestInterference, contestChoose, tbEnd)
//   - (people) they are PEOPLE: full ability sets, alien tech, they remember past encounters, escalate or soften, speak in their own voice (code: alienPlayers.js)
//   - (commentary) heavy unhinged mid-combat dialogue: onHit/onHurt/onWinning/onLosing/unhinged per persona, 15+ lines each, knowledge-gated (code: alienPlayers.js)
//   - (salvage_kill_only) alien armor salvage fires only on a real kill: a retreating persona ends the fight 'won' (drove them off) but leaves no body to strip — sibling honesty with monster 'routed' ("no meat, no trophy") (break-it 2026-10-09) (code: apOnCombatEnd)
//   - (death_permanent) a persona killed in combat (opts.killed) stays dead: rec.dead + deadDay, released from the playground, named honestly once (knowledge-gated), then excluded from EVERY pool — encounters, activation, groups, packages, dead drops, feed, rigging, lifelines, gossip, duels. Duel losers who can't afford another body die too (apBuyBody). The codex keeps the entry and records the fate. (break-it 2026-10-10 r12) (code: apOnCombatEnd, apIsDead)
//   - (outcome_lines) persona victoryLines are spoken when the PERSONA wins (player lost/fled); defeatLines when the persona loses (player won, drove them off). A killed persona speaks no post-fight line — the death beat replaces it. (break-it 2026-10-10 r12: the mapping was inverted) (code: apOnCombatEnd)
//   - (top_lane_ties) apTopLane breaks ties toward showbiz (the default crowd), per its contract (break-it 2026-10-10 r12: strict > gave ties to fight) (code: apTopLane)
//   - (wealth) broke personas retreat when losing (can't afford another body); rich never retreat and enrage when hurt (death is an inconvenience) (code: alienPlayers.js)
//   - (progression) alien players level alongside you: kit grows 3->6 abilities, tech upgrades; rich progress faster (buy, out of the purse their bodies come from), broke slower (earn) (code: alienPlayers.js)
//   - (groups) rare late-game 2-3 persona team encounters (day 40+, 3%, 14-day cooldown, needs 2+ established rivals) with inter-alien banter; they join the fight in turn via the tbEnd chain (wired break-it 2026-10-08 — was dead code) (code: alienPlayers.js, encounters.js)
//   - (playground) active aliens persist for days: kill villagers/monsters/animals, burn map (Sable/Vex), raid pantry/fire/trust (veterans), fight each other; max 3 active (code: alienPlayers.js)
//   - (meddling) personas with a `meddlerMoves` array in alienPlayers.json rig contests their own way via apContestInterference (verdict-only, one interference per contest, 5-day cooldown shared with the sadistic rig gate so a contest never takes two leans). They never fight IN a contest — no contest code builds an alien-player fighter (Steve 2026-11-07) (code: apContestInterference, alienPlayers.js).
//   - (dispositions) SEVEN dispositions: sadistic, neutral, benevolent, meddling, dutiful, raging, spoiled. Every disposition-keyed site handles all seven explicitly — apDispositionWeight (encounter/activation weights), apPlaygroundAction (off-screen behavior), apPersonaPackage (care packages), apFactionAligned (alliances). Nothing falls through to a wrong family silently (2026-11-07 alien expansion) (code: apDispositionWeight, apPlaygroundAction, apPersonaPackage, apFactionAligned, alienPlayers.js).
//   - (stare_by_state) Stare Down on a stranger is answered by who they are and how hurt they are, one rule for the bearer and the villagers, no roll: it turns the shy, and the hurt who cannot buy another body; anyone else loses their next action to it once a fight, or turns from the person they were after to the one looking; the bearing it depends on is on the screen first (code: apStareRead, apStareDown; tbAlienTurn)
//   - (rival_remembers) a visit leaves something on them: wounds that mend 3 health a day, a purse that starts at their written wealth and buys the next body or better gear, and what they learned; the cruel come back at six tenths of their health, the raging in any state they would not run from, the rest whole; a new face, a held arm or a mended coat is how it shows, never a number (code: apLeave, apFit, apReturnLook)
//   - (near_miss_told) whoever meets a stranger and lives is heard about: first light, their own talk, and round the fire; what is said is what was seen, never who or what (code: apNearMiss; game.js askAbout near_miss, convoTopics.js t2LatelyEvent)
//   - (veterans) most aliens played before: exploit pantry/fire/trust mechanics; Pip is the rookie who makes charming mistakes (code: alienPlayers.js)
// consumes:
//   - state.systemArrived, unlockedWave(), endDay (wrapped)
//   - sysSay, say, displayName
/* ALIEN PLAYERS — src/js/alienPlayers.js
 *
 * Steve (2026-10-07): "They should be impersonating humans but with full
 * ability sets and alien technology they shouldn't have. There should be
 * an exclusive pool for this set."
 *
 * NOT monsters. These are human-impersonator encounters from an exclusive
 * pool, separate from the monster spawn table. They look human, fight like
 * players (full ability kits), and carry alien tech that breaks the rules.
 *
 * Seven dispositions (Steve 2026-11-07: the twelve must range across real
 * personalities — meddling, benign, neutral, dutiful executioner, raging
 * psychopath, spoiled child — not just the original three):
 * - SADISTIC: pay-to-play trophy hunters. Theatrical, cruel, escalating.
 * - NEUTRAL: here for the experience. Unpredictable, not cruel.
 * - BENEVOLENT: think the games are wrong. Help secretly, deniably.
 * - MEDDLING: fussy adjusters. Never fight head-on; rearrange the world —
 *   re-file pantries, lean contests by a hair, forge fan letters.
 * - DUTIFUL: procedural executioners. Serve warrants, apologize, carry out
 *   the sentence cleanly. Cannot be reasoned with, bribed, or angered.
 * - RAGING: genuinely unstable, not theatrical. Scream mid-swing, laugh,
 *   weep, talk to things that aren't there. Unpredictable by design.
 * - SPOILED: young, obscenely rich, bored. Sloppy fighters, terrible losers:
 *   lose, tantrum, buy a bigger body, hire someone to bother you.
 *
 * Alien players are MEDDLERS, not contestants (Steve 2026-11-07: "more like
 * adversarial villagers. Monsters with intelligence and personality,
 * characters."). They rig outcomes and meddle, never fight IN a contest as
 * opponents — no contest code builds an alien-player fighter. Wild fights
 * follow the existing alien-player fight path; contests get interference
 * only (apContestInterference: sadistic rigging, benevolent lifeline,
 * meddler moves).
 *
 * Off-screen social layer: rivals remember you, allies leave dead drops,
 * the fan club's favor shapes care packages and contests, and the System
 * enforces sporting rules on everyone — including the aliens.
 */
(function (_g) {
  'use strict';
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var S = _g.Scattering;
  // The share of max health a beam leaves the bearer when it finds them
  // at 90%+ (apBeamHit). Set by the round 6 stranger panels.
  // Where someone who cannot buy another body starts thinking of leaving
  // (apWealthStance), and where a look can turn them (apStareRead).
  var CAUTIOUS_BROKE = 0.6, CAUTIOUS_COMFORTABLE = 0.45;
  var BEAM_FLOOR = 0.1;
  // What a stranger's written wealth buys: bodies past the one they are in.
  // Never shown as a number (apReturnLook says it in what they wear).
  var PURSE = { rich: 3, comfortable: 1, broke: 0 };
  // Health a hurt stranger gets back in a day, and how whole each kind waits
  // to be before they come out again.
  var MEND_A_DAY = 3, HUNTS_HURT = 0.6;
  // Turns a watching stranger watches you before they make up their mind.
  var STRANGER_WATCH = 6;

  // Personas who appear as human combatants. Wren (benevolent) never fights —
  // her avatar is non-combat. She acts only through dead drops and warnings.
  // "Pilot" = the alien wearing the human sleeve. They are PEOPLE, not monsters.
  var COMBAT_PILOTS = ['vex_marlowe', 'countess_sable', 'rax_dentist', 'pip_quindle', 'sarge', 'dr_fenwick', 'old_tam'];

  // GALACTIC CAST STAGES 3-4 (audit 2026-10-14; handoff in
  // evidence/2026-10-11/galactic-cast.md): the encounter system drives the
  // cross-layer cast registry past stage 2. Only the five cast personae
  // (CAST_PERSONAS) are tracked. KNOWLEDGE GATE: a stage-0 persona is never
  // advanced by a fight with a stranger — castKnows() would then render a
  // name the player never learned. They reach 3 when the player knows who
  // they are (heard on the show, or the alien reveal).
  function _castAdvance(self, pid, stage, why) {
    try {
      if (!self.advanceCastStage || !self.CAST_PERSONAS || self.CAST_PERSONAS.indexOf(pid) < 0) return;
      var knows = (self.castKnows && self.castKnows(pid)) || (self.apKnowsAlien && self.apKnowsAlien(pid));
      if (!knows) return;
      self.advanceCastStage(pid, stage, why);
    } catch (e) {
      try { console.warn('[galactic-cast] advance failed', pid, stage, e && e.message); } catch (e2) { /* no console */ }
    }
  }
  function _castFlag(self, pid, flag, val) {
    try {
      if (self.castFlag && self.CAST_PERSONAS && self.CAST_PERSONAS.indexOf(pid) >= 0) self.castFlag(pid, flag, val);
    } catch (e) {
      try { console.warn('[galactic-cast] flag failed', pid, flag, e && e.message); } catch (e2) { /* no console */ }
    }
  }

  // CONTEST DETERMINISM (audit 2026-10-14): apContestInterference sits in
  // the contest resolution path (verdict + the player's killing-blow check),
  // which contestEngine promises is Math.random-free — same state, same
  // fate; reloading replays it. Its rolls draw from the contest's own seed
  // (_cxSeed: day, contest id, participants, stat snapshot) salted per roll,
  // not Math.random. Math.random is only the fallback with no contest.
  function _apContestDraw(self, ac, salt) {
    try {
      if (ac && typeof self._cxSeed === 'function') {
        var pids = (ac.participants && ac.participants.length) ? ac.participants.slice() : [ac.participant];
        var a = self._cxSeed(pids, { id: String(ac.contestId || ac.showId || '?') + '#ap:' + salt }) | 0;
        a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      }
    } catch (e) {
      try { console.warn('[alienPlayers] contest seed failed', e && e.message); } catch (e2) { /* no console */ }
    }
    return Math.random();
  }

  var methods = {
    // ---------- state ----------
    apState: function () {
      var s = this.state;
      s.alienPlayers = s.alienPlayers || {
        met: {},           // pid -> { encounters, lastOutcome, lastDay, bond }
        favor: 0,          // legacy aggregate (kept in sync = loudest lane)
        lastDropDay: -999,
        lastFeedDay: -999,
        lastHuntDay: {},   // pid -> day (sporting rules)
        known: {},         // pid -> how the player learned (knowledge gate)
      };
      // FAN CLUBS PER LANE (audit-shows 2026-10-09): canon (docs/CONTESTS.md)
      // says "audience segments per lane that send care packages, vote, and
      // grow with highlights. Whatever you do, there's a club for it." The
      // old single favor is now four clubs: fight (Blood), survival
      // (Endurance), social (Moot), showbiz (Weird + TV shows). Migration:
      // legacy favor seeds every lane, so nothing earned is lost.
      var ap = s.alienPlayers;
      if (!ap.fanClubs) {
        var legacy = ap.favor || 0;
        ap.fanClubs = { fight: legacy, survival: legacy, social: legacy, showbiz: legacy };
      }
      return ap;
    },

    apEligible: function () {
      try {
        return !!(this.state.systemArrived && this.unlockedWave && this.unlockedWave() >= 2);
      } catch (e) { return false; }
    },

    apPersonas: function () {
      return this.data.alienPlayers || [];
    },

    apPersona: function (pid) {
      var list = this.apPersonas();
      for (var i = 0; i < list.length; i++) if (list[i].id === pid) return list[i];
      return null;
    },

    // Encounter/activation weight for one disposition — ALL SEVEN, explicit.
    // (2026-11-07 alien expansion: the old ternary chains defaulted every
    // new disposition to the benevolent weight silently. The numbers for the
    // original three are unchanged: sadistic 4, neutral 4.5, benevolent 1.5.)
    // Meddling shows up often (always fiddling); dutiful on schedule (3);
    // raging hunts hard (4.5); spoiled when bored (3). Unknown dispositions
    // take the benevolent weight deliberately, never by accident.
    apDispositionWeight: function (disp) {
      if (disp === 'sadistic') return 4;
      if (disp === 'neutral') return 4.5;
      if (disp === 'benevolent') return 1.5;
      if (disp === 'meddling') return 4;
      if (disp === 'dutiful') return 3;
      if (disp === 'raging') return 4.5;
      if (disp === 'spoiled') return 3;
      return 1.5;
    },

    // Playground-activation weight — same shape, different scale from the
    // encounter weight (sadistic 3 / neutral 2 / benevolent 1, unchanged).
    // Meddling and raging go active eagerly (3); dutiful and spoiled on the
    // neutral pace (2). One scale per site, never one helper quietly serving
    // two different ratios.
    apActivationWeight: function (disp) {
      if (disp === 'sadistic') return 3;
      if (disp === 'neutral') return 2;
      if (disp === 'benevolent') return 1;
      if (disp === 'meddling') return 3;
      if (disp === 'dutiful') return 2;
      if (disp === 'raging') return 3;
      if (disp === 'spoiled') return 2;
      return 1;
    },

    // Meddler moves: how this persona rigs/interferes WITHOUT fighting in a
    // contest. Data lives in alienPlayers.json (`meddlerMoves`: [{id, name,
    // lean, line}]); the interference path (apContestInterference) consumes
    // them. Personas without the field meddle nothing — they are not forced
    // into a move set they were never written with.
    apMeddlerMoves: function (pid) {
      var p = this.apPersona(pid);
      return (p && Array.isArray(p.meddlerMoves)) ? p.meddlerMoves : [];
    },

    // ---------- knowledge gating ----------
    apKnowsAlien: function (pid) {
      // KNOWLEDGE GATE (Steve 2026-10-07): delegates to the unified canShow.
      try { return this.canShow('alien', pid, 'name'); }
      catch (e) { return !!(this.apState().known[pid]); }
    },

    apRevealAlien: function (pid, how) {
      var ap = this.apState();
      if (ap.known[pid]) return;
      ap.known[pid] = how || 'revealed';
      var p = this.apPersona(pid);
      // Their body, if it lies somewhere, is theirs now: named, not 'Stranger'
      // (corpses.js keeps alienPid; the place's word on it reads the name).
      try { if (p && this.corpses) this.corpses().forEach(function (c) { if (c && c.alienPid === pid) c.name = p.name; }); } catch (eC) { console.warn('[alien] reveal body', eC); }
      if (p && this.state.systemArrived) {
        this.say('◈ You understand now: that wasn\'t human. That was ' + p.name + ' — ' + p.title + ' — wearing a person like a suit. (' + how + ')');
        // FIRST LIGHT (C2, 2026-12-27): learning who a stranger is must show in
        // the play loop's "Said overnight" (systemFeed missWeight reads the
        // entry's missFloor); unflagged it ranked as routine and was dropped.
        try {
          var _re = this.log && this.log[this.log.length - 1];
          if (_re && typeof _re === 'object' && /^◈ You understand now/.test(String(_re.text || ''))) { _re.missFloor = 4; _re.missWhy = 'reveal'; }
        } catch (eRf) { console.warn('[alien] reveal flag', eRf); }
      }
      // CODEX (Steve 2026-10-08): the book catches up to the truth.
      try { this.apCodexEntry(pid); } catch (e) {}
      // GALACTIC CAST: a revealed persona has been faced (stage 3).
      _castAdvance(this, pid, 3, 'persona revealed');
    },

    // ---------- EXCLUSIVE POOL: human-impersonator encounters ----------
    // Steve (2026-10-07): NOT monsters. These are human opponents from an
    // exclusive pool — separate spawn logic, separate from the monster table.
    // They look human, fight like players (full ability kits), and carry
    // alien tech that breaks the rules.

    // When can alien players appear? Post-System, wave 2+, not in safe zones.
    apEncounterEligible: function () {
      if (!this.apEligible()) return false;
      try {
        var px = this.map.px, py = this.map.py;
        if (this.isSafeTile && this.isSafeTile(px, py)) return false;
        return true;
      } catch (e) { return false; }
    },

    // WHERE STRANGERS WALK (review 2026-12-17; Steve 2026-12-17: "ver few
    // things in this should be 'dice3 driven"). This used to be a roll: 8%
    // a place (15% with a sadistic rival due), then a weighted draw for who.
    // Now each stranger keeps their own haunts (wild places, fixed for the
    // run; fewer early, more late on the difficulty curve) and goes out on
    // their own rhythm (the cruel every second day, the rest every third).
    // You meet one when you come onto a place they haunt on a day they are
    // out; one who is tracking you (a sadistic rival you have met, or the
    // flags.trackedBy mark) finds you wherever you are on their day; a
    // group of three or more is heard from a place next to a haunt. The
    // sporting rule stands (two days between hunts by the same stranger).
    // Who comes first: the tracker, then the keenest by disposition and
    // history. No roll anywhere.
    apHash: function (str) {
      var h = 2166136261;
      str = String(str);
      for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return h >>> 0;
    },
    apHaunts: function (pid) {
      var ap = this.apState();
      ap.haunts = ap.haunts || {};
      var n = 2;
      try { if (this.curveValue) n = Math.round(2 * Math.max(0, this.curveValue('alienEncounter', 1))); } catch (e) { console.warn('[curve] alien haunts', e); }
      n = Math.max(1, Math.min(4, n));
      var have = ap.haunts[pid];
      if (have && have.length >= n) return have.slice(0, n);
      var seed = String(this.state.worldSeed || this.state.startLocation || '') + ':' + pid;
      var cands = [];
      for (var y = 0; y < 9; y++) for (var x = 0; x < 9; x++) {
        try { if (this.isSafeTile && this.isSafeTile(x, y)) continue; if (this.tileAt && !this.tileAt(x, y)) continue; } catch (e) { continue; }
        cands.push({ x: x, y: y, h: this.apHash(seed + ':' + x + ',' + y) });
      }
      cands.sort(function (a, b) { return a.h - b.h || a.y - b.y || a.x - b.x; });
      ap.haunts[pid] = cands.slice(0, 4).map(function (c) { return [c.x, c.y]; });
      return ap.haunts[pid].slice(0, n);
    },
    apOutToday: function (pid, day) {
      var per = this.apPersona(pid) || {};
      var every = (per.disposition === 'sadistic' || per.disposition === 'raging') ? 2 : 3;
      return ((day + (this.apHash(pid) % every)) % every) === 0;
    },
    apTracking: function (pid) {
      var ap = this.apState();
      var s0 = this.state.scholar || {};
      if (s0.flags && s0.flags.trackedBy === pid) return true;
      var per = this.apPersona(pid) || {};
      return per.disposition === 'sadistic' && !!(ap.met[pid] && ap.met[pid].encounters >= 1);
    },
    // The strangers who would meet you here, today, keenest first.
    apStrangersHere: function () {
      if (!this.apEncounterEligible()) return [];
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      var px = this.map.px, py = this.map.py;
      var group = 1;
      try { group = this.groupWithYou ? this.groupWithYou() : 1; } catch (e) { console.warn('[stranger] group', e); }
      var out = [];
      var personas = this.apPersonas();
      for (var i = 0; i < personas.length; i++) {
        var pid = personas[i].id;
        if (!this.apIsCombat(pid) || this.apIsDead(pid)) continue;
        if (day - (ap.lastHuntDay[pid] || -999) < 2) continue; // sporting rule
        if (!this.apOutToday(pid, day)) continue;
        if (!this.apFit(pid)) continue; // still mending from the last time
        var tracking = this.apTracking(pid);
        var why = tracking ? 'tracking' : '';
        if (!why) {
          var hs = this.apHaunts(pid);
          for (var k = 0; k < hs.length; k++) {
            var d = Math.abs(hs[k][0] - px) + Math.abs(hs[k][1] - py);
            if (d === 0) { why = 'haunt'; break; }
            if (d === 1 && group >= 3) why = 'noise';
          }
        }
        if (!why) continue;
        var w = this.apDispositionWeight(personas[i].disposition);
        if (ap.met[pid] && ap.met[pid].encounters > 0) w *= 2;
        out.push({ pid: pid, why: why, w: w });
      }
      var rank = { tracking: 0, haunt: 1, noise: 2 };
      out.sort(function (a, b) { return rank[a.why] - rank[b.why] || b.w - a.w || (a.pid < b.pid ? -1 : 1); });
      return out;
    },
    // Kept under its old name for every caller: the stranger who meets you
    // here, or null. No roll.
    apRollEncounter: function () {
      var here = this.apStrangersHere();
      return here.length ? here[0].pid : null;
    },

    // Ability kits: each combat persona gets 6 abilities that fit their style.
    // HONEST (break-it 2026-10-08): the old comment claimed "these are real
    // abilities from the game's pool — they fight like players." The kit ids
    // must be real pool ids (two weren't: pattern_recognition,
    // forage_identification). USED SINCE 2026-11-14: the kit carried on the
    // fighter is read by minds.js (apKitTurn / apStrikeMod / apChooseTarget,
    // called from tbAlienTurn) — each ability id maps to a move or a passive
    // there, weighted by the persona's own mind record (alienPlayers.json
    // mind). An id minds.js has no move for is still flavor only.
    // DATA-DRIVEN (Steve 2026-10-07): kits live in alienPlayers.json; the
    // hardcoded table below is a fallback for unknown pids only.
    apAbilityKit: function (pid) {
      var p = this.apPersona(pid);
      if (p && Array.isArray(p.abilityKit)) return p.abilityKit;
      var KITS = {
        // Vex: the hunter — tracking, patience, the perfect shot
        'vex_marlowe': ['tracker', 'patient_aim', 'soft_step', 'game_sense', 'adrenaline_control', 'eagle_eye'],
        // Sable: the despair collector — fear, presence, breaking wills
        'countess_sable': ['adrenaline_control', 'eyes_in_back', 'soft_step', 'game_sense', 'patient_aim', 'diplomat'],
        // Rax: the pain researcher — precision wounding, staying power
        'rax_dentist': ['triage', 'steady_hands', 'patient_aim', 'adrenaline_control', 'third_eye', 'soft_step'],
        // Pip: the tourist — enthusiastic, random, surprisingly lucky
        'pip_quindle': ['scrounger', 'soft_step', 'game_sense', 'adrenaline_control', 'squirrel_friend', 'rain_dancer'],
        // Sarge: the veteran — solid, honorable, fundamentals
        'sarge': ['adrenaline_control', 'patient_aim', 'triage', 'steady_hands', 'night_eyes', 'game_sense'],
        // Fenwick: the researcher — observation, analysis, adaptation
        'dr_fenwick': ['evidence_board', 'game_sense', 'patient_aim', 'soft_step', 'adrenaline_control', 'taste_vision'],
        // Old Tam: the atoner — deliberately holds back (throws fights)
        'old_tam': ['adrenaline_control', 'triage', 'game_sense', 'soft_step', 'patient_aim', 'generous'],
      };
      return KITS[pid] || ['adrenaline_control', 'game_sense', 'soft_step', 'patient_aim', 'eagle_eye', 'triage'];
    },

    // Alien tech: 1-2 pieces per persona that break normal rules.
    // This is what makes them scary — they're cheating and they know it.
    // DATA-DRIVEN (Steve 2026-10-07): tech lives in alienPlayers.json; the
    // hardcoded table below is a fallback for unknown pids only.
    apAlienTech: function (pid) {
      var p = this.apPersona(pid);
      if (p && Array.isArray(p.alienTech)) return p.alienTech;
      var TECH = {
        'vex_marlowe': [
          { id: 'phase_net', name: 'Phase-net', desc: 'Phase-laced filament net, worn like a shawl. It hums when you think about running.' },
          { id: 'trophy_scope', name: 'Trophy Scope', desc: 'A scope that drinks in every detail. Vex notices everything \u2014 especially you.' },
        ],
        'countess_sable': [
          { id: 'dread_projector', name: 'Dread Projector', desc: 'Projects your worst memory on loop. Her strikes leave you Afraid \u2014 and fear makes her hit harder.' },
          { id: 'crystal_lattice', name: 'Crystal Lattice', desc: 'A crystal lattice that drinks in dread. Her strikes land harder on an Afraid target \u2014 fear in, damage out.' },
        ],
        'rax_dentist': [
          { id: 'nerve_mapper', name: 'Nerve Mapper', desc: 'Maps your nerves in real time. Rax always knows exactly where it hurts \u2014 and likes to prolong it.' },
          { id: 'stasis_field', name: 'Stasis Field', desc: 'Prevents fleeing. You leave when Rax says you leave.' },
        ],
        'pip_quindle': [
          { id: 'tourist_cam', name: 'Tourist Cam', desc: 'Records everything. Pip gets stronger the longer the fight goes (more footage).' },
        ],
        'sarge': [
          { id: 'veteran_plate', name: 'Veteran Plate', desc: 'Military-grade armor. Reduces all damage by 2. Sarge earned this.' },
        ],
        'dr_fenwick': [
          { id: 'specimen_scanner', name: 'Specimen Scanner', desc: 'A specimen scanner, always humming. Fenwick catalogues everything \u2014 wingspan, stride, the way you favor your left. For the collection, he says. Probably.' },
        ],
        'old_tam': [
          // Old Tam deliberately uses NO alien tech — he's trying to fight fair.
        ],
      };
      return TECH[pid] || [];
    },

    // Build a combat fighter for an alien player.
    // kind: 'hostile' — treated as an enemy in combat, but NOT a monster.
    apBuildFighter: function (pid, mx, my) {
      var p = this.apPersona(pid);
      if (!p) return null;
      var maxHp = this.apBodyMax(pid);
      var hp = Math.max(1, maxHp - this.apMissing(pid));
      var speed = 4;

      // PROGRESSION (Steve 2026-10-07): kit and tech grow with encounters.
      // Rich personas progress faster (they buy upgrades).
      var tech = this.apProgressiveTech(pid);
      var kit = this.apProgressiveKit(pid);
      var wealth = this.apWealthOf(pid);
      var progLevel = this.apProgressLevel(pid);

      return {
        key: 'ap_' + pid,
        kind: 'hostile',  // NOT 'monster' — this is a person
        alienPid: pid,
        name: this.apKnowsAlien(pid) ? p.name : 'Stranger',
        emoji: '🧑',  // Looks human
        hp: hp, maxHp: maxHp, startHp: hp, speed: speed,
        mx: mx, my: my,
        alive: true, fled: false,
        abilities: kit,
        alienTech: tech,
        // WEALTH (Steve 2026-10-07): affects self-preservation behavior.
        // broke = retreats when losing; rich = never retreats, enrages when hurt.
        wealth: wealth,
        progLevel: progLevel,
        _stance: 'normal',
        _enraged: false,
        _wantsRetreat: false,
        // They fight like players: they use abilities, they adapt
        ai: 'adaptive',
      };
    },

    // ============ WHAT THE LAST TIME LEFT (2026-12-23) ============
    // Everyone came back whole and unchanged however it had gone: one hunter
    // walked out of the trees sixteen times in a run. Now a visit leaves
    // something behind, kept on ap.met[pid]:
    //   ends    the last twelve endings {day, how, by, hp}
    //   hurt    {missing, day}: wounds, mending MEND_A_DAY a day
    //   purse   bodies they can still buy (starts at their written wealth)
    //   body    which body this is; learned: fights they learned from
    // A save from before this has none of it: whole, and with the full purse.
    apRec: function (pid) {
      var ap = this.apState();
      if (!ap.met[pid]) ap.met[pid] = { encounters: 0, bond: 0 };
      return ap.met[pid];
    },
    apLearned: function (pid) {
      var rec = this.apState().met[pid] || {};
      return rec.learned != null ? rec.learned : (rec.encounters || 0);
    },
    // The health of the body they wear: it grows with fights they learned
    // from. Hunters wear combat sleeves; Pip a tourist's; Old Tam holds back;
    // Bibi is sloppy in a bought one; Howl does not stop.
    apBodyMax: function (pid) {
      var p = this.apPersona(pid) || {};
      var hp = 80 + this.apLearned(pid) * 10;
      if (p.disposition === 'sadistic') hp += 20;
      if (pid === 'pip_quindle') hp -= 20;
      if (pid === 'old_tam') hp = Math.min(hp, 70);
      if (pid === 'bibi') hp -= 10;
      if (pid === 'howl') hp += 10;
      return hp;
    },
    apMissing: function (pid) {
      var h = (this.apState().met[pid] || {}).hurt;
      if (!h) return 0;
      var day = (this.state.scholar || {}).day || 1;
      return Math.max(0, Math.round(h.missing - MEND_A_DAY * Math.max(0, day - h.day)));
    },
    apPurse: function (pid) {
      var rec = this.apState().met[pid] || {};
      return rec.purse != null ? rec.purse : (PURSE[this.apWealthOf(pid)] || 0);
    },
    // What they can afford to lose now. The rich fight as if a body were
    // nothing because they can buy the next one; with the purse empty this is
    // the only one they have, and they fight like anyone else who has one.
    apMeansOf: function (pid) {
      var wealth = this.apWealthOf(pid);
      return wealth === 'rich' && this.apPurse(pid) < 1 ? 'broke' : wealth;
    },
    // Will they come out today? The cruel don't wait to be whole. The raging
    // don't wait at all, short of the state they would run from. Everyone
    // else has the sense to mend first.
    apFit: function (pid) {
      var gone = this.apMissing(pid);
      if (!gone) return true;
      var max = this.apBodyMax(pid), disp = (this.apPersona(pid) || {}).disposition;
      if (disp === 'raging') return this.apWealthStance(pid, { hp: max - gone, maxHp: max }) !== 'retreating';
      return disp === 'sadistic' && (max - gone) / max >= HUNTS_HURT;
    },
    // A body too hurt to be worth keeping is left behind if another can be
    // bought: the rich won't wear one that is half gone, the comfortable only
    // when there is nearly nothing left of it. Returns true when they buy.
    apBuyBody: function (pid) {
      var purse = this.apPurse(pid);
      if (purse < 1) return false;
      var rec = this.apRec(pid);
      rec.purse = purse - 1;
      rec.body = (rec.body || 1) + 1;
      delete rec.hurt;
      return true;
    },
    // Write down how it ended and what it left. left: health left / full.
    apLeave: function (pid, how, by, left) {
      var rec = this.apRec(pid);
      var day = (this.state.scholar || {}).day || 1;
      var max = this.apBodyMax(pid), wealth = this.apWealthOf(pid);
      left = Math.max(0, Math.min(1, left == null ? 1 : left));
      rec.ends = (rec.ends || []).concat([{ day: day, how: how, by: by, hp: Math.round(left * 100) / 100 }]).slice(-12);
      if (rec.dead || how === 'killed') return rec;
      if (left < 1) rec.hurt = { missing: Math.round((1 - left) * max), day: day }; else delete rec.hurt;
      if ((wealth === 'rich' && left < 0.5) || (wealth === 'comfortable' && left <= 0.2)) this.apBuyBody(pid);
      // The good versions of their gear are bought too, out of the same purse.
      if (wealth === 'rich' && !this.apBoughtGear(pid) && this.apProgressLevel(pid) >= 2 && this.apPurse(pid) >= 1) {
        rec.purse = this.apPurse(pid) - 1;
        rec.gear = true;
      }
      return rec;
    },
    apBoughtGear: function (pid) {
      var rec = this.apState().met[pid] || {};
      return !!rec.gear || rec.learned == null;
    },
    // Someone you know, out of money, says so once in their own words.
    apSpentLine: function (pid) {
      var p = this.apPersona(pid) || {}, rec = this.apState().met[pid];
      if (!rec || rec.saidSpent || !p.spentLine || this.apPurse(pid) >= 1 || !this.apKnowsAlien(pid)) return '';
      rec.saidSpent = true;
      return p.spentLine;
    },
    // What can be seen of it when they come back. Plain sight only: nothing
    // here names what they are, or counts what they have left.
    apReturnLook: function (pid) {
      var rec = this.apState().met[pid];
      if (!rec || !(rec.encounters >= 1)) return '';
      var body = rec.body || 1, seen = rec.seenBody || 1;
      rec.seenBody = body;
      if (body > seen) return this.apKnowsAlien(pid) ? 'Another face again. The walk is the same.' : 'You don\'t know the face. The walk, you have seen before.';
      if (this.apMissing(pid) >= this.apBodyMax(pid) * 0.1) return 'They carry one arm close. Something hurt them, and it has not mended.';
      if (this.apPurse(pid) < 1 && this.apWealthOf(pid) !== 'broke') return 'Their coat has been mended by hand, badly. It was a finer coat once.';
      return '';
    },

    // Start an alien-player encounter. Called from the encounter roll.
    apStartEncounter: function (pid, opts) {
      opts = opts || {};
      var p = this.apPersona(pid);
      if (!p) return false;
      // DEAD (break-it r12): refuse to start a fight with a corpse — debug
      // spawns and group chains alike. No phantom, just a refusal.
      if (this.apIsDead(pid)) return false;

      // Find a spot near the player
      var s = this.state.scholar;
      var px = s.mx ?? 4, py = s.my ?? 4;
      var detail = this.genDetail(this.map.px, this.map.py);

      // Place them 3-4 tiles away (they approach, they don't ambush from
      // adjacent) — or where they stood when the place met them
      // (strangerFight: opts.at).
      var mx = Math.max(0, Math.min(8, px + (Math.random() < 0.5 ? 3 : -3)));
      var my = Math.max(0, Math.min(8, py + (Math.random() < 0.5 ? 3 : -3)));
      if (opts.at && opts.at.mx != null) { mx = opts.at.mx; my = opts.at.my; }

      var fighter = this.apBuildFighter(pid, mx, my);
      if (!fighter) return false;
      // From cover or unseen: you move first and they lose a turn finding you.
      // Not one with the trophy scope: it had you before you moved.
      var scoped = !!(this.apHasGear && this.apHasGear(fighter, 'trophy_scope'));
      if (opts.unaware && !scoped) fighter.hesitate = 1;

      // Start combat with this fighter as the opponent
      // We use a synthetic "monster" wrapper for combat compatibility,
      // but the fighter kind is 'hostile' not 'monster'
      try {
        // Only the pid persists: the fighter itself rides the tbfight
        // snapshot in syncRun (and goes stale the moment the fight advances).
        // Storing it here too duplicated it in every mid-fight alien save and
        // nothing ever read the copy (break-it persistence 2026-10-11 r10).
        this.state.alienEncounter = { pid: pid };
        if (!opts.met) {
          this.say('👤 A figure steps out of the treeline. Human-shaped. But something\'s wrong.');
          this.say('They move like someone who\'s done this before. Many times. On many worlds.');
          var back = this.apReturnLook(pid);
          if (back) this.say('👁 ' + back);
        }
        this.apCombatIntro(pid);
        // BEAM READINESS (Steve 2026-10-08): the player should KNOW when
        // they're not ready. apBeamResistText was dead code — now it's the
        // pre-fight warning, once per player, when facing a KNOWN beam-user
        // (pre-reveal it would name the alien truth; the horror beat covers
        // the mid-fight lesson for the unready).
        try {
          var s0 = this.state.scholar || {};
          if (!s0._beamReadoutSeen && this.apKnowsAlien(pid) && this.apHasBeam(pid)) {
            s0._beamReadoutSeen = true;
            this.say(this.apBeamResistText());
          }
        } catch (e0) {}
        // Trigger combat with the hostile fighter
        // (Combat system handles 'hostile' kind as an enemy)
        // HONEST (break-it 2026-10-08): startAlienCombat returns null when a
        // fight is already active. Returning true anyway left a phantom
        // alienEncounter (and let apStartGroupEncounter re-arm alienGroup)
        // around a fight that never began — the next tbEnd then recorded a
        // phantom met-encounter for combat that never happened.
        if (this.startAlienCombat) {
          if (!this.startAlienCombat(fighter)) {
            try { delete this.state.alienEncounter; } catch (e2b) {}
            return false;
          }
          // GALACTIC CAST: the fight began — the player FACES them (stage 3).
          _castAdvance(this, pid, 3, 'alien encounter');
        } else {
          // Fallback: use the standard combat flow
          this.say('(The stranger raises their hands. This is going to hurt.)');
          // HONEST (break-it 2026-10-09): no fight started on this path —
          // leaving state.alienEncounter set would let a LATER unrelated
          // tbEnd read it as this fight's persona and record a phantom
          // encounter (favor, met-count, armor). Clear it.
          try { delete this.state.alienEncounter; } catch (e2d) {}
        }
        // SPORTING RULES (break-it 2026-10-08): a hunt happened — record it.
        // The roll used to record lastHuntDay before the fight started (and
        // the group chain never recorded it at all), so chained personas
        // could be re-rolled by the single pool the very next day. Record on
        // success only: a refused start is not a hunt.
        try { this.apState().lastHuntDay[pid] = (this.state.scholar || {}).day || 1; } catch (e2c) {}
        return true;
      } catch (e) {
        // HONEST (break-it 2026-10-09): the two inner failure paths clear
        // state.alienEncounter, but this outer catch didn't — any throw
        // between the state write and the guarded paths (combat intro,
        // beam readout, startAlienCombat itself) left a PHANTOM
        // alienEncounter. The next unrelated tbEnd then read it as this
        // fight's persona and recorded a phantom encounter (favor,
        // met-count, armor strip) for combat that never began.
        try { delete this.state.alienEncounter; } catch (e2e) {}
        return false;
      }
    },

    apCombatIntro: function (pid) {
      var p = this.apPersona(pid);
      if (!p) return;
      var ap = this.apState();
      var rec = ap.met[pid] || { encounters: 0 };
      var known = this.apKnowsAlien(pid);

      if (!known) {
        // MYSTERY: this person is wrong, but you don't know why.
        var mystery = [
          'They move wrong. Too smooth. Too... practiced?',
          'Their eyes track you like a targeting system. That\'s not human.',
          'Something about their gear — it hums. Nothing from Earth hums like that.',
        ];
        this.say('👁 ' + mystery[Math.floor(Math.random() * mystery.length)]);
        // 30%: they slip — an alien word, a wrong gesture.
        if (Math.random() < 0.3) {
          this.say('...did they just speak? Not English. Not anything. You imagined it.');
        }
        return;
      }

      // KNOWN: they speak in their own voice.
      var line;
      // The money ran out, and it shows in how they talk about the body.
      var spent = this.apSpentLine(pid);
      if (spent) line = spent;
      else if (rec.encounters >= 1 && p.escalationLines && p.escalationLines.length) {
        line = p.escalationLines[Math.floor(Math.random() * p.escalationLines.length)];
      } else if (p.introLines && p.introLines.length) {
        line = p.introLines[Math.floor(Math.random() * p.introLines.length)];
      }
      if (line) { this.say('🎭 ' + p.name + ': "' + line + '"'); this.apSpeak(pid, line); }
      // Signature behavior note (knowledge-gated coaching)
      if (p.signature) this.say('(' + p.signature + ')');
      // Alien tech warning (knowledge-gated)
      var tech = this.apAlienTech(pid);
      if (tech && tech.length) {
        var tnames = tech.map(function(t) { return t.name; }).join(', ');
        this.say('⚠ Alien tech detected: ' + tnames + '. They\'re cheating. Play accordingly.');
      }
    },

    apPilotTaunt: function (pid) {
      var p = this.apPersona(pid);
      if (!p || !p.taunts || !p.taunts.length) return;
      if (!this.apKnowsAlien(pid)) return;
      if (Math.random() < 0.35) {
        var _tl = p.taunts[Math.floor(Math.random() * p.taunts.length)];
        this.say('🎭 ' + p.name + ': "' + _tl + '"');
        this.apSpeak(pid, _tl);
      }
    },

    // ============ UNHINGED COMBAT COMMENTARY (Steve 2026-10-07) ============
    // Heavy mid-combat dialogue. Each persona has 15+ lines across 5 situations.
    // This is what makes them feel like PEOPLE, not stat blocks.

    // Pick a combat line for a situation. Returns null if none/not known.
    apCombatLine: function (pid, situation) {
      var p = this.apPersona(pid);
      if (!p || !p.combatLines) return null;
      var pool = p.combatLines[situation];
      if (!pool || !pool.length) return null;
      if (!this.apKnowsAlien(pid)) return null; // knowledge-gated
      return pool[Math.floor(Math.random() * pool.length)];
    },

    // Say a combat line. situation: onHit, onHurt, onWinning, onLosing, unhinged.
    apSayCombat: function (pid, situation, chance) {
      var line = this.apCombatLine(pid, situation);
      if (!line) return false;
      if (chance === undefined) chance = 0.5;
      if (Math.random() > chance) return false;
      var p = this.apPersona(pid);
      this.say('🎭 ' + p.name + ': "' + line + '"');
      this.apSpeak(pid, line);
      return true;
    },

    // ============ PERSONA VOICES (Piper TTS, Steve 2026-10-11) ============
    // Personas aren't villagers, so Game.vpOf can't resolve them. Each persona
    // gets a fixed, characterful voice cast below — the same persona always
    // sounds like themselves (voiceProfileFor hashes id+name deterministically).
    // apSpeak routes a persona's SPOKEN line through the Piper hook; the text
    // is always knowledge-gated by the caller, so this never voices a line the
    // UI wouldn't show. Fire-and-forget: mute/toggle/unlock/foreign gates live
    // inside Game.convoSpeakLine, not here.
    apVoiceCast: {
      'vex_marlowe':    { gender: 'f', age: 38, temperament: 'intense' },     // trophy hunter — performative, fast
      'countess_sable': { gender: 'f', age: 54, temperament: 'stoic' },       // despair collector — deliberate, cold
      'rax_dentist':    { gender: 'm', age: 58, temperament: 'intense' },     // pain researcher — older, menacing
      'pip_quindle':    { gender: 'm', age: 24, temperament: 'mischievous' }, // extreme tourist — young, excitable
      'sarge':          { gender: 'm', age: 61, temperament: 'stoic' },        // veteran — measured, gravelly
      'dr_fenwick':     { gender: 'm', age: 47, temperament: 'precise' },     // xenobiologist — clinical, even
      'wren':           { gender: 'f', age: 22, temperament: 'gentle' },      // student — young, earnest
      'old_tam':        { gender: 'm', age: 71, temperament: 'withdrawn' },    // atoner — weary, slow
    },

    // Build a stable person-like record for a persona (for voiceProfileFor).
    apVoiceRecord: function (pid) {
      var p = this.apPersona(pid);
      if (!p) return null;
      var c = (this.apVoiceCast && this.apVoiceCast[pid]) || { gender: 'm', age: 35, temperament: 'steady' };
      return {
        id: 'ap:' + pid,
        name: p.name,
        gender: c.gender,
        age: c.age,
        personality: { temperament: c.temperament },
      };
    },

    // Voice one spoken persona line. Returns the convoSpeakLine status
    // (off | muted | locked | speaking-piper | speaking-fallback | ...),
    // or 'no-hook' when the voice module isn't loaded (node tests, etc).
    apSpeak: function (pid, text) {
      try {
        if (!text) return 'empty';
        if (typeof Game.convoSpeakLine !== 'function') return 'no-hook';
        var rec = this.apVoiceRecord(pid);
        if (!rec) return 'no-persona';
        return Game.convoSpeakLine('ap:' + pid, text, { persona: rec });
      } catch (e) { return 'error'; }
    },

    // Situational commentary driver. Call with the fighter and what happened.
    // event: 'hit' (they landed a hit), 'hurt' (they took a hit),
    //        'winning' (their HP high, yours low), 'losing' (reverse),
    //        'banter' (random unhinged observation)
    apCombatChatter: function (pid, event, fighter, playerHpRatio) {
      var p = this.apPersona(pid);
      if (!p || !this.apKnowsAlien(pid)) return;
      var situation = null, chance = 0.4;
      if (event === 'hit') { situation = 'onHit'; chance = 0.45; }
      else if (event === 'hurt') { situation = 'onHurt'; chance = 0.45; }
      else if (event === 'winning') { situation = 'onWinning'; chance = 0.35; }
      else if (event === 'losing') { situation = 'onLosing'; chance = 0.4; }
      else if (event === 'banter') { situation = 'unhinged'; chance = 0.25; }
      if (!situation) return;
      // Rich personas talk MORE (they're performing for an audience)
      var wealth = this.apWealthOf(pid);
      if (wealth === 'rich') chance = Math.min(0.75, chance + 0.2);
      if (wealth === 'broke') chance = Math.max(0.15, chance - 0.1);
      this.apSayCombat(pid, situation, chance);
    },

    // ============ WEALTH-BASED SELF-PRESERVATION (Steve 2026-10-07) ============
    // Broke: can't afford another body — fights cautiously, retreats when losing.
    // Comfortable: fights hard but won't throw life away — tactical retreats.
    // Rich: death is an inconvenience — never retreats, gets MORE aggressive hurt,
    // for as long as they can buy the next body (apMeansOf).

    apWealthOf: function (pid) {
      var p = this.apPersona(pid);
      return (p && p.wealth) || 'comfortable';
    },

    // DATA-DRIVEN (Steve 2026-10-07): is this persona a combatant?
    // Reads the `combat` flag from alienPlayers.json; falls back to the
    // hardcoded COMBAT_PILOTS list for unknown pids.
    apIsCombat: function (pid) {
      var p = this.apPersona(pid);
      if (p && typeof p.combat === 'boolean') return p.combat;
      return COMBAT_PILOTS.includes(pid);
    },

    // DEATH IS PERMANENT (break-it 2026-10-10 r12): apOnCombatEnd marks
    // rec.dead on a real kill. Every selection pool below consults this —
    // a corpse never re-encounters, never activates, never raids, never
    // rigs, never lifelines, never gossips.
    apIsDead: function (pid) {
      try {
        var rec = (this.apState().met || {})[pid];
        return !!(rec && rec.dead);
      } catch (e) { return false; }
    },

    // Current tactical stance based on wealth + HP. Returns:
    // 'normal', 'cautious' (broke/comfortable pulling back),
    // 'retreating' (broke at critical HP — WILL flee),
    // 'enraged' (rich at low HP — MORE dangerous, not less)
    apWealthStance: function (pid, fighter) {
      var wealth = this.apMeansOf(pid);
      if (!fighter || !fighter.maxHp) return 'normal';
      var ratio = fighter.hp / fighter.maxHp;

      if (wealth === 'rich') {
        // The rich don't retreat. They escalate, while another body can be had.
        if (ratio < 0.5) return 'enraged';
        return 'normal';
      }
      if (wealth === 'broke') {
        // Can't afford another body. Survival first.
        if (ratio < 0.35) return 'retreating';
        if (ratio < CAUTIOUS_BROKE) return 'cautious';
        return 'normal';
      }
      // comfortable: tactical
      if (ratio < 0.2) return 'retreating';
      if (ratio < CAUTIOUS_COMFORTABLE) return 'cautious';
      return 'normal';
    },

    // Apply wealth stance to a fighter. Called when HP changes significantly.
    // Sets flags the combat AI can read. Rich enrage = +damage. Broke retreat = flee check.
    apApplyWealthStance: function (pid, fighter) {
      if (!fighter) return;
      var stance = this.apWealthStance(pid, fighter);
      var prev = fighter._stance;
      fighter._stance = stance;

      // MECHANICS ARE KNOWLEDGE-FREE (break-it 2026-10-10 r13): the (wealth)
      // canon rule — broke retreats when losing, rich enrages when hurt —
      // is unconditional. The old code set _enraged/_wantsRetreat ONLY
      // inside the apKnowsAlien announcement gate, so a rich persona fought
      // pre-reveal never enraged (no 1.5x damage, no beam +0.2) and broke
      // personas skipped their retreat flag on fights 1-2. Theatrics are
      // announced; the stance itself always applies.
      if (stance === 'enraged') fighter._enraged = true;
      if (stance === 'retreating') fighter._wantsRetreat = true;

      // Anyone can see a person start to think about leaving.
      if (stance === 'cautious' && prev === 'normal' && !this.apKnowsAlien(pid) && this.apStareRead(pid, fighter, 0).turns) {
        this.say('The stranger gives ground, and looks to the trees.');
      }
      // Announce stance changes (they're theatrical about it)
      if (stance !== prev && this.apKnowsAlien(pid)) {
        var p = this.apPersona(pid);
        if (stance === 'enraged') {
          var enrageLines = {
            'vex_marlowe': "Oh, you've made a MISTAKE. I'm buying a better body AFTER I kill you with this one.",
            'countess_sable': "You DARE? You dare HURT me? I'll preserve your SCREAMS.",
            'rax_dentist': "PAIN DATA SPIKE! This is INCREDIBLE! MORE!",
            'bibi': "DADDY! Daddy, they HURT me! Buy me a BIGGER body! A BETTER one!",
          };
          var el = enrageLines[pid] || "You've made me angry. That was expensive.";
          this.say('🎭 ' + p.name + ': "' + el + '"');
          this.apSpeak(pid, el);
          this.say('(⚠ ' + p.name + ' is ENRAGED — hitting harder, fighting recklessly.)');
        } else if (stance === 'retreating') {
          var retreatLines = {
            'pip_quindle': "Okay okay okay I can't afford another one of these! I'm OUT! Great fight though!",
            'sarge': "...Tactical withdrawal. Nothing personal.",
            'dr_fenwick': "The data suggests I should NOT be here anymore! Withdrawing!",
            'old_tam': "That's enough. I'm too old and too poor for this.",
            'howl': "NO NO NO I can't— I can't afford— DON'T LOOK AT ME—",
            'quill': "This is— this is NOT how the ledger balances! I'm filing a complaint! I'm LEAVING!",
            'kess': "Warrant... suspended. Temporarily. I will return with the correct paperwork.",
          };
          var rl = retreatLines[pid] || "I can't afford to die here. Falling back!";
          this.say('🎭 ' + p.name + ': "' + rl + '"');
          this.apSpeak(pid, rl);
        } else if (stance === 'cautious' && prev === 'normal') {
          this.apSayCombat(pid, 'onLosing', 0.5);
        }
      }
      return stance;
    },

    // ============ A LOOK, AND WHO IS LOOKED AT (2026-12-23) ============
    // Stare Down on a stranger was a coin, the same for a hunter who came
    // for you whole as for one bleeding and looking for the trees. In w5's
    // runs one stranger was sent off by it 14 times in 15, after one turn,
    // and was back each time. The answer comes from who they are and the
    // state they are in now, and can be seen before you try (apBearing):
    //   - the raging never read it, and the dutiful wait for you to finish;
    //   - those written to slip away when it turns (mind.shy) go;
    //   - the rich never back away (apWealthStance: another body can be had);
    //   - anyone else goes once they are hurt enough to be thinking of it:
    //     the line where they turn cautious, sooner for someone who frightens
    //     people (menace: social.intimidate). Never when whole.
    // Same person, same state, same answer.
    // Returns { turns, why }.
    apStareRead: function (pid, fighter, menace) {
      var per = this.apPersona(pid) || {};
      var disp = per.disposition || 'neutral';
      if (disp === 'raging' || disp === 'dutiful') return { turns: false, why: disp };
      if (per.mind && per.mind.shy > 0) return { turns: true, why: 'shy' };
      var wealth = this.apMeansOf(pid);
      if (wealth === 'rich') return { turns: false, why: disp };
      var ratio = fighter && fighter.maxHp ? fighter.hp / fighter.maxHp : 1;
      var line = Math.min(0.95, (wealth === 'broke' ? CAUTIOUS_BROKE : CAUTIOUS_COMFORTABLE) + Math.max(0, menace || 0));
      return ratio < line ? { turns: true, why: 'hurt' } : { turns: false, why: disp };
    },
    // How they carry themselves, as anyone can see it. Never a name or a
    // nature you have not earned. starer: 'p' or a villager fighter.
    apBearing: function (fighter, menace) {
      if (!fighter || !fighter.alienPid) return '';
      if (fighter._enraged) return 'furious';
      var r = this.apStareRead(fighter.alienPid, fighter, menace);
      if (r.turns) return r.why === 'shy' ? 'ready to be gone' : 'looking for a way out';
      return { sadistic: 'enjoying this', raging: 'past hearing anyone', dutiful: 'in no hurry', spoiled: 'used to getting their way',
        benevolent: 'almost sorry to be here', neutral: 'steady' }[r.why] || 'steady';
    },
    // The bearer's own weight behind a look.
    apMenace: function () {
      try { return Math.max(0, this.modTarget('social.intimidate', 0, {}) || 0); } catch (e) { console.warn('[stare] menace', e); return 0; }
    },
    // Would a look do anything now? Against one it cannot turn it does one of
    // two things: takes them off whoever they were after and onto you, or,
    // when it is you they are after already (or their blow is already up),
    // costs them their next action. The second works once in a fight.
    apStarePlan: function (m, starerKey, menace) {
      var r = this.apStareRead(m.alienPid, m, menace);
      if (r.turns) return { does: 'turns', why: r.why };
      var f = this.tbfight || {};
      var after = null;
      if (m._cbTarget) after = m._cbTarget;
      else { try { var ne = S.combat.nearestEnemy(f.fighters || [], m); after = ne && ne.f ? ne.f.key : null; } catch (e) { console.warn('[stare] after', e); } }
      if (m._drawnBy && m._drawnTurns > 0) after = m._drawnBy;
      if (!m._stareHeld && (m.telegraph || after === starerKey || !after)) return { does: 'waits', why: r.why };
      if (after && after !== starerKey) return { does: 'draws', why: r.why };
      return { does: 'nothing', why: r.why };
    },
    // The look itself, for you and for a villager. who: {key, name|null (you), menace}.
    // Returns what it did ('turns' | 'waits' | 'draws' | 'nothing').
    apStareDown: function (m, who) {
      var plan = this.apStarePlan(m, who.key, who.menace);
      var you = !who.name;
      var them = m.name && m.name !== 'Stranger' ? m.name : 'The stranger';
      var open = you ? 'You lock eyes and don\'t look away. ' : who.name + ' locks eyes and doesn\'t look away. ';
      var on = you ? 'you' : who.name;
      if (plan.does === 'turns') {
        this.say(open + them + (plan.why === 'shy' ? ' looks away first, at the ground, at the way they came, and takes it.' : ' holds it a moment, one hand pressed to the hurt. Then they back away, and are gone into the trees.') + ' (Stare Down)');
        m._end = 'stared';
        m.fled = true;
        this.tbEndCheck();
        return plan.does;
      }
      var HOLDS = {
        sadistic: ' smiles, and is in no hurry to stop.',
        raging: ' looks through ' + (you ? 'you' : 'them') + ', at something else, and laughs at it.',
        dutiful: ' waits politely for ' + (you ? 'you' : 'them') + ' to finish.',
        spoiled: ' stares back. Nobody looks at them like that.',
        benevolent: ' meets it, and nods, as if to say: good.',
        neutral: ' meets it, and nods once. They are not going anywhere.',
      };
      this.say(open + them + (HOLDS[plan.why] || HOLDS.neutral) + ' (Stare Down)');
      if (plan.does === 'waits') {
        m._stareHeld = true; m._stareWait = on;
        this.applyControl(m, 'hesitate', 1, { mode: 'max', by: who.key });
        this.say(them + ' has eyes for nothing else. They lose their next move.' + this.windupNote(m));
      } else if (plan.does === 'draws') {
        m._drawnBy = who.key; m._drawnTurns = 2; m._cbTarget = who.key;
        this.say(them + ' forgets who they were after. It is ' + on + ' they want now.');
      }
      return plan.does;
    },

    // A villager who has the presence for it looks a stranger down, once a
    // fight, when it would matter: it would turn them, or their blow is up,
    // or the one they are after is in a worse way than the one looking.
    apVillagerLook: function (v) {
      var f = this.tbfight;
      if (!f || f.over || !v || v._vStared || !v.villagerId || !this.npcHasAbility(v.villagerId, 'intimidating_presence')) return false;
      var m = (f.fighters || []).find(function (x) { return x && x.alienPid && x.alive && !x.fled; });
      if (!m) return false;
      var does = this.apStarePlan(m, v.key, 0).does;
      if (does === 'draws') {
        var after = this.tbFighter(m._cbTarget);
        var hurt = function (x) { return x && x.maxHp ? x.hp / x.maxHp : 1; };
        if (!after || hurt(after) >= 0.5 || hurt(v) <= hurt(after)) return false;
      } else if (does !== 'turns' && !(does === 'waits' && m.telegraph)) return false;
      v._vStared = true;
      this.apStareDown(m, { key: v.key, name: v.name, menace: 0 });
      return true;
    },

    // ============ PROGRESSION (Steve 2026-10-07) ============
    // Alien players level up alongside you. Rich ones buy upgrades (fast).
    // Broke ones earn them (slow). Tracked in ap.met[pid].sessions.

    // How fast does this persona progress? Rich = 1.0, comfortable = 0.7, broke = 0.4
    apProgressRate: function (pid) {
      var w = this.apWealthOf(pid);
      return w === 'rich' ? 1.0 : w === 'comfortable' ? 0.7 : 0.4;
    },

    // Current progression level (0-5). Grows with encounters, scaled by wealth.
    apProgressLevel: function (pid) {
      var rate = this.apProgressRate(pid);
      // Level = fights they learned from * rate, capped at 5. Rich hits 5 in
      // ~5, broke in ~12. A look that sent them off taught them nothing.
      return Math.min(5, Math.floor(this.apLearned(pid) * rate));
    },

    // Progressive ability kit: starts with 3-4 core abilities, grows to full 6.
    // Rich personas unlock faster. Each level adds depth, not just power.
    apProgressiveKit: function (pid) {
      var fullKit = this.apAbilityKit(pid);
      var level = this.apProgressLevel(pid);
      // Level 0: 3 abilities. Each level adds depth. Level 3+: full kit.
      var count = Math.min(fullKit.length, 3 + level);
      return fullKit.slice(0, count);
    },

    // Progressive alien tech: base tech at level 0, upgrades at levels 2 and 4.
    // Rich personas get enhanced versions (they buy the good stuff).
    apProgressiveTech: function (pid) {
      var base = this.apAlienTech(pid);
      var level = this.apProgressLevel(pid);
      var wealth = this.apWealthOf(pid);
      var tech = base.map(function (t) {
        return { id: t.id, name: t.name, desc: t.desc };
      });

      // Level 2+: tech gets a "+" upgrade (rich only get the best versions)
      if (level >= 2 && wealth === 'rich' && this.apBoughtGear(pid)) {
        tech = tech.map(function (t) {
          return { id: t.id + '_plus', name: t.name + ' Mk.II', desc: t.desc + ' (Upgraded. Of course.)' };
        });
      } else if (level >= 4 && wealth !== 'rich') {
        // Broke/comfortable eventually catch up (they earn it)
        tech = tech.map(function (t) {
          return { id: t.id + '_plus', name: t.name + ' (tuned)', desc: t.desc + ' (Carefully maintained.)' };
        });
      }
      return tech;
    },

    // ============ RARE GROUP ENCOUNTERS (Steve 2026-10-07) ============
    // Sometimes (rare, late-game) you face 2-3 alien players together.
    // They have team dynamics. This is a MAJOR EVENT, not a regular fight.

    // Can a group encounter happen? Very late game, low chance, needs rivals.
    apGroupEligible: function () {
      if (!this.apEncounterEligible()) return false;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day < 40) return false; // LATE GAME only
      // Need at least 2 personas you've met 2+ times (real rivals)
      var rivals = 0;
      for (var pid in ap.met) {
        if (ap.met[pid].encounters >= 2 && this.apIsCombat(pid) && !this.apIsDead(pid)) rivals++;
      }
      if (rivals < 2) return false;
      // Cooldown: max 1 group encounter per 14 days
      if (day - (ap.lastGroupDay || -999) < 14) return false;
      return true;
    },

    // Roll for a group encounter. 3% when eligible. Returns array of pids or null.
    // A team of rivals: two or three established rivals (met twice or more)
    // who would each meet you here today (WHERE STRANGERS WALK above) come
    // together, keenest first. It used to be a 3% roll and a shuffle.
    apRollGroupEncounter: function () {
      if (!this.apGroupEligible()) return null;
      var ap = this.apState();
      var candidates = this.apStrangersHere().filter(function (c) {
        return ap.met[c.pid] && ap.met[c.pid].encounters >= 2;
      }).map(function (c) { return c.pid; });
      if (candidates.length < 2) return null;
      var group = candidates.slice(0, Math.min(3, candidates.length));

      // HONEST (break-it 2026-10-08 r4): the 14-day cooldown used to burn at
      // ROLL time — a refused start (fight already active) wasted it with no
      // fight. Recorded in apStartGroupEncounter on success instead.
      return group;
    },

    // Team banter: they talk to EACH OTHER, not just you.
    apGroupBanter: function (pids) {
      if (!pids || pids.length < 2) return;
      // KNOWLEDGE GATE (break-it 2026-10-10 r11): the banter above named
      // personas outright pre-reveal — but there are no cover names in the
      // data. p.name ("Countess Sable", "K'thari Expeditionary (Ret.)") IS
      // the alien truth: the fighter card says "Stranger" and the combat
      // intro stays silent pre-reveal. A group encounter can fire at 2
      // encounters, BEFORE the 3rd-encounter auto-reveal, so the banter
      // must gate too. Pre-reveal the team-up is anonymous: generic lines
      // only.
      var self = this;
      var _allKnown = true;
      for (var _gi = 0; _gi < pids.length; _gi++) {
        try { if (!self.apKnowsAlien(pids[_gi])) { _allKnown = false; break; } } catch (e) { _allKnown = false; break; }
      }
      var names = pids.map(function (pid) {
        var p = self.apPersona(pid);
        if (!p) return 'A stranger';
        return _allKnown ? p.name : 'A stranger';
      });

      if (_allKnown) {
        this.say('👥 ' + names.join(' and ') + ' step out together. This is... not good.');
      } else {
        this.say('👥 ' + (pids.length >= 3 ? 'Three figures' : 'Two figures') + ' step out together. You don\'t know their names. This is... not good.');
      }

      // Personality-driven team dynamics (known personas speak in their own
      // voice; pre-reveal the team-up stays anonymous)
      var hasVex = _allKnown && pids.includes('vex_marlowe');
      var hasSable = _allKnown && pids.includes('countess_sable');
      var hasSarge = _allKnown && pids.includes('sarge');
      var hasPip = _allKnown && pids.includes('pip_quindle');
      var hasRax = _allKnown && pids.includes('rax_dentist');
      var hasFenwick = _allKnown && pids.includes('dr_fenwick');
      var hasTam = _allKnown && pids.includes('old_tam');

      if (hasVex && hasSable) {
        this.say('🎭 Vex Marlowe: "Sable. Darling. Try not to break this one before I get my shot."');
        this.apSpeak('vex_marlowe', 'Sable. Darling. Try not to break this one before I get my shot.');
        this.say('🎭 Countess Sable: "Try not to bore it to death first, Vex. We all have our collections."');
        this.apSpeak('countess_sable', 'Try not to bore it to death first, Vex. We all have our collections.');
      } else if (hasSarge) {
        this.say('🎭 Sarge: "Formation. No heroics. We do this clean."');
        this.apSpeak('sarge', 'Formation. No heroics. We do this clean.');
        if (hasPip) {
          this.say('🎭 Pip Quindle: "Ooh, formation! Like in the movies! Which one am I?"');
          this.apSpeak('pip_quindle', 'Ooh, formation! Like in the movies! Which one am I?');
        }
      } else if (hasRax && hasFenwick) {
        this.say('🎭 Dr. Fenwick: "Fascinating — a multi-subject trial! Rax, you take pain responses, I\'ll take behavioral."');
        this.apSpeak('dr_fenwick', "Fascinating — a multi-subject trial! Rax, you take pain responses, I'll take behavioral.");
        this.say('🎭 Rax "The Dentist": "Dibs on the screaming data."');
        this.apSpeak('rax_dentist', 'Dibs on the screaming data.');
      } else if (hasPip) {
        this.say('🎭 Pip Quindle: "OH WOW, it\'s a TEAM UP! This is just like the season finale!"');
        this.apSpeak('pip_quindle', "OH WOW, it's a TEAM UP! This is just like the season finale!");
      } else if (hasTam) {
        this.say('🎭 Old Tam: "...I didn\'t agree to this. But I\'m here. Let\'s get it over with."');
        this.apSpeak('old_tam', "...I didn't agree to this. But I'm here. Let's get it over with.");
      } else if (_allKnown) {
        // Generic team-up, known speakers only: pre-reveal the strangers stay
        // silent (a distinctive voice would identify them through the mask).
        this.say('🎭 ' + names[0] + ': "Together, then. Don\'t get in my way."');
        this.apSpeak(pids[0], "Together, then. Don't get in my way.");
        this.say('🎭 ' + names[1] + ': "Wouldn\'t dream of it. Probably."');
        this.apSpeak(pids[1], "Wouldn't dream of it. Probably.");
      } else {
        // PRE-REVEAL fallback: anonymous text only, intentionally unvoiced
        // (a distinctive voice would identify the strangers through the mask).
        this.say('🎭 ' + names[0] + ': "Together, then. Don\'t get in my way."');
        this.say('🎭 ' + names[1] + ': "Wouldn\'t dream of it. Probably."');
      }

      if (_allKnown) {
        this.say('(⚠ MULTIPLE alien players. This is a major event. The System is watching closely.)');
      } else {
        this.say('(⚠ Multiple hostiles — and they\'re coordinating. This is a major event. The System is watching closely.)');
      }
      // HONEST (break-it 2026-10-10 r11): the old copy claimed the player
      // "survived a group encounter setup" at FIGHT START — nothing has been
      // survived yet. The favor is for facing it.
      try { this.apAdjustFavor(5, 'faced down a group encounter — the crowd loves a spectacle', 'fight'); } catch (e) {}
    },

    // Start a group encounter with 2-3 alien players
    apStartGroupEncounter: function (pids) {
      if (!pids || pids.length < 2) return false;
      // DEAD (break-it r12): a group is only as alive as its members.
      pids = pids.filter(function (pid) { return !this.apIsDead(pid); }, this);
      if (pids.length < 2) return false;
      // Build fighters for each (they'll be added to the encounter)
      // They join the fight IN TURN: the tbEnd wrap chains the next persona
      // via state.alienGroup when the current fight is won (fleeing or
      // losing disperses the group). Break-it 2026-10-08: state.alienGroup
      // was written here and never read — "they'll join in turn" was a lie.
      var first = pids[0];
      try {
        this.state.alienGroup = { pids: pids, current: 0 };
      } catch (e) {}
      var ok = false;
      try { ok = !!this.apStartEncounter(first); } catch (e2) { ok = false; }
      if (!ok) { try { delete this.state.alienGroup; } catch (e3) {} return false; }
      // HONEST (break-it 2026-10-08 r4): the 14-day cooldown burned at roll
      // time, so a refused start wasted it. Record on success only — and the
      // banter plays for a fight that actually begins, not a phantom one.
      try { this.apState().lastGroupDay = (this.state.scholar || {}).day || 1; } catch (e4) {}
      // GALACTIC CAST: the whole circle is faced, not just the first in.
      for (var gi = 0; gi < pids.length; gi++) _castAdvance(this, pids[gi], 3, 'alien encounter');
      this.apGroupBanter(pids);
      this.say('(The others are circling. They\'ll join the fight in turn.)');
      return true;
    },


    apOnCombatEnd: function (pid, outcome, opts) {
      var p = this.apPersona(pid);
      if (!p) return;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      var rec = ap.met[pid] || { encounters: 0, bond: 0 };
      ap.met[pid] = rec;
      var how = (opts && opts.how) || { won: 'broke_off', lost: 'beat_you', parted: 'parted' }[outcome] || 'you_ran';
      if (opts && opts.killed) how = 'killed';
      // They learn from a fight, not from a look or a quiet parting.
      rec.learned = this.apLearned(pid) + (how === 'stared' || how === 'parted' ? 0 : 1);
      rec.encounters++;
      rec.lastOutcome = how === 'stared' || how === 'walked' ? how : outcome;
      rec.lastDay = day;

      // Knowledge: 3rd encounter with the same persona reveals them (pattern recognition)
      if (rec.encounters >= 3 && !ap.known[pid]) {
        this.apRevealAlien(pid, 'you recognized the fighting style');
      }

      var killed = !!(opts && opts.killed);
      // DEATH IS PERMANENT (break-it 2026-10-10 r12): a killed persona used
      // to keep no record of dying — every selection pool (encounters,
      // activation, groups, packages, feed, rigging, the playground itself)
      // kept re-picking the corpse, and each re-kill re-granted favor and
      // another armor roll. People stay dead, like villagers.
      if (killed) {
        rec.dead = true;
        rec.deadDay = day;
        try { delete this.apActive()[pid]; } catch (e0d) {}
        // The dead do not give post-fight quotes. The kill is said out loud,
        // knowledge-gated like every other naming.
        var _dk = false;
        try { _dk = !!this.apKnowsAlien(pid); } catch (e0dk) {}
        if (_dk) this.say('🎭 ' + p.name + ' goes still. The suit stops moving. Whatever was wearing it is gone. They are not coming back.');
        else this.say('🎭 The stranger goes still. Whoever they were wearing, it\'s empty now. They are not coming back.');
        try { this.sysSay('◈ "One less player in the game. The feed observes a moment of silence. Then the betting resumes."'); } catch (e0ds) {}
      } else {
        // Pilot-specific outcome lines.
        // HONEST (break-it 2026-10-10 r12): the mapping was INVERTED — a
        // player win played the persona's VICTORY lines (the loser gloating
        // "Magnificent. Truly. The moment the light went out") and a player
        // loss played their DEFEAT lines ("You BEAT me!"). victoryLines are
        // spoken when the PERSONA wins; defeatLines when the persona loses.
        var lines = how === 'stared' || how === 'walked' || outcome === 'parted' ? null : outcome === 'won' ? p.defeatLines : p.victoryLines;
        if (lines && lines.length && this.apKnowsAlien(pid)) {
          var _ol = lines[Math.floor(Math.random() * lines.length)];
          this.say('🎭 ' + p.name + ': "' + _ol + '"');
          this.apSpeak(pid, _ol);
        }
      }

      this.apLeave(pid, how, 'you', opts && opts.left);

      // ALIEN ARMOR SALVAGE (Steve 2026-10-07): defeating an alien player
      // lets you strip their armor. This is how you GET beam-resistant gear.
      // The transition: kill them (hard, risky) → take their armor → survive beams.
      // KILL-ONLY (break-it 2026-10-09): a broke persona that retreats ends the
      // fight 'won' (you drove them off) — but there is no body to strip. The
      // old code salvaged armor off a fled opponent 60% of the time, with copy
      // claiming "from their body. It's warm." Sibling honesty: a monster
      // 'routed' gives "no meat, no trophy" (game.js) — the alien pool matches.
      if (outcome === 'won' && killed) {
        try {
          var armorPool = ['alien_helm', 'alien_carapace', 'alien_greaves', 'alien_gauntlets', 'alien_boots'];
          // Don't drop what you already have
          var have = {};
          try {
            var eq = (this.state.scholar || {}).equipped || {};
            for (var sk in eq) {
              var it = eq[sk];
              if (it) have[it.itemId || it.id] = true;
            }
            var inv2 = (this.state.scholar || {}).inventory || [];
            for (var ii = 0; ii < inv2.length; ii++) {
              if (inv2[ii]) have[inv2[ii].itemId || inv2[ii].id] = true;
            }
          } catch (e) {}
          var available = armorPool.filter(function(id) { return !have[id]; });
          if (available.length > 0 && Math.random() < 0.6) {
            var dropId = available[Math.floor(Math.random() * available.length)];
            var dropDef = null;
            var allItems = this.data.items || [];
            for (var di = 0; di < allItems.length; di++) {
              if (allItems[di].id === dropId) { dropDef = allItems[di]; break; }
            }
            if (dropDef) {
              // HONEST (break-it 2026-10-09): this.grantItem never existed —
              // the old `if (this.giveItem)` branch was dead and every
              // salvage fell into the else, pushing a bare {itemId,id}
              // brick (no name, no units): the exact brick class r4 fixed
              // in apCarePackage/apPersonaPackage via apGrantItem, missed
              // here. The armor transition's core reward — kill them, strip
              // their armor, survive beams — never actually worked.
              try { this.apGrantItem(dropId); } catch (e) {}
              this.say('◈ You strip ' + dropDef.name.toLowerCase() + ' from their body. It\'s warm. It\'s still humming. This will stop beam weapons.');
              // HONEST (break-it 2026-10-09 r7): the armor is literally named
              // "Alien <piece>" — holding humming alien hardware off a warm
              // body IS learning the truth firsthand. The strip reveals them,
              // so the item name never precedes the knowledge. (A kill with
              // no salvage still follows the normal reveal paths.)
              try { if (!this.apKnowsAlien(pid)) this.apRevealAlien(pid, 'you stripped their armor'); } catch (e) {}
            }
          } else if (available.length === 0) {
            this.say('◈ They were wearing standard gear — nothing you don\'t already have.');
          }
        } catch (e) {}
      }

      // Fan favor: the audience judges your performance
      // KNOWLEDGE GATE (break-it 2026-10-10 r13): the why-copy names the
      // persona and apAdjustFavor sysSays it when |n|>=3 — pre-reveal that
      // put "defeated Countess Sable" on the System feed on fight 1-2
      // (the 3rd-encounter reveal runs earlier in this function, so fight 3
      // names honestly). Pre-reveal the crowd cheers a stranger.
      var _favKnown = false;
      try { _favKnown = !!this.apKnowsAlien(pid); } catch (e0fk) {}
      var _foe = _favKnown ? p.name : 'the stranger';
      if (how === 'stared') {
        // Sent off by a look: the crowd likes it, but nobody was beaten.
        this.apAdjustFavor(1, _foe + ' backed down', 'fight');
      } else if (how === 'walked') {
        // They lost interest, or were paid to go. Nobody won that.
      } else if (outcome === 'won') {
        // Stylish wins please the crowd; stomping a tourist doesn't
        var gain = (p.disposition === 'sadistic') ? 6 : (p.id === 'pip_quindle' ? 1 : 4);
        this.apAdjustFavor(gain, 'defeated ' + _foe, 'fight');
      } else if (outcome === 'lost') {
        this.apAdjustFavor(-2, 'lost to ' + _foe, 'fight');
      } else if (outcome === 'fled') {
        this.apAdjustFavor(-5, 'fled from ' + _foe + ' — the crowd boos', 'fight');
      }

      // Benevolent bond deepens
      if (p.disposition === 'benevolent' && outcome === 'won') {
        rec.bond = (rec.bond || 0) + 1;
      }

      ap.met[pid] = rec;

      // GALACTIC CAST history flags + stage 4 (handoff vocabulary): fought
      // always; killed / spared (won, persona broke and left alive) /
      // beat_player. A decisive end (won or lost — not fled) makes them
      // KNOWN (stage 4), knowledge-gated like stage 3.
      _castFlag(this, pid, 'fought', day);
      if (killed) _castFlag(this, pid, 'killed', day);
      else if (outcome === 'won') _castFlag(this, pid, 'spared', day);
      if (outcome === 'lost') _castFlag(this, pid, 'beat_player', day);
      if (outcome === 'won' || outcome === 'lost') {
        _castAdvance(this, pid, 3, 'alien encounter');
        _castAdvance(this, pid, 4, outcome === 'won' ? 'faced and survived' : 'faced and fell');
      }

      // CODEX (Steve 2026-10-08): every encounter is discoverable truth.
      // Knowledge-gated inside apCodexEntry — pre-reveal the entry reads
      // as the human persona, never the alien truth.
      try { this.apCodexEntry(pid); } catch (e) {}
    },

    // ---------- fan favor (per-lane clubs) ----------
    // apFavor() is the CROWD'S MOOD: the lane with the strongest feeling,
    // sign preserved. A club that loves you (+100) unlocks the favor gates;
    // a club that hates you (-100) makes the crowd bloodthirsty — the old
    // -100..100 threshold semantics (care packages >= 20, booing <= -30)
    // keep working, now driven by whichever club feels most.
    apFavor: function () {
      var ap = this.apState();
      var fc = ap.fanClubs;
      if (!fc) return ap.favor || 0;
      var best = 0, bestAbs = -1;
      var lanes = ['fight', 'survival', 'social', 'showbiz'];
      for (var i = 0; i < lanes.length; i++) {
        var v = fc[lanes[i]] || 0;
        var a = Math.abs(v);
        if (a > bestAbs) { bestAbs = a; best = v; }
      }
      return best;
    },

    // One club's favor.
    apFanLane: function (lane) {
      var fc = this.apState().fanClubs || {};
      return fc[lane] || 0;
    },

    // Which club is loudest right now (ties -> showbiz, the default crowd).
    apTopLane: function () {
      var fc = this.apState().fanClubs || {};
      var best = 'showbiz', bestV = -101;
      var lanes = ['fight', 'survival', 'social', 'showbiz'];
      for (var i = 0; i < lanes.length; i++) {
        var v = fc[lanes[i]] || 0;
        // HONEST (break-it 2026-10-10 r12): the comment always promised ties
        // break toward showbiz, but strict > let the first lane (fight) win
        // every tie. >= with showbiz last in the order keeps the promise.
        if (v >= bestV) { bestV = v; best = lanes[i]; }
      }
      return best;
    },

    // Legacy mirror: state.alienPlayers.favor always equals apFavor(),
    // so direct readers of the field keep working.
    apSyncFavor: function () {
      var ap = this.apState();
      ap.favor = this.apFavor();
      return ap.favor;
    },

    // Plain-language club names for announcements (descriptive, not proper
    // nouns — the clubs are audience segments, not characters).
    apClubName: function (lane) {
      return { fight: 'your fight fans', survival: 'your survival fans',
        social: 'your moot crowd', showbiz: 'your showbiz fans' }[lane] || 'your fans';
    },

    apAdjustFavor: function (n, why, lane) {
      var ap = this.apState();
      var L = lane || 'showbiz';
      ap.fanClubs = ap.fanClubs || { fight: 0, survival: 0, social: 0, showbiz: 0 };
      if (typeof ap.fanClubs[L] !== 'number') ap.fanClubs[L] = 0;
      ap.fanClubs[L] = Math.max(-100, Math.min(100, ap.fanClubs[L] + n));
      // Legacy mirror stays in sync (direct readers of
      // state.alienPlayers.favor keep working).
      this.apSyncFavor();
      // WHAT THE WATCHERS SAW (w5 2026-12-17): every favor the crowd gives
      // is something it saw you do; the fan club's care package goes out
      // once enough has been seen since the last one (apDailyTick).
      if (n > 0) ap.seenSincePackage = (ap.seenSincePackage || 0) + n;
      if (why && Math.abs(n) >= 3 && this.state.systemArrived) {
        var dir = n > 0 ? '📈' : '📉';
        this.sysSay(dir + ' ' + this.apClubName(L) + ' ' + (n > 0 ? '+' : '') + n + ' — ' + why + ' (favor: ' + ap.fanClubs[L] + ')');
      }
    },

    // Grant a real inventory entry for an item id (package gifts). Builds the
    // entry from the item def — name, units, kg — so the thing is actually
    // usable: useItem reads item.name and decrements item.units, and a bare
    // {itemId,id} entry crashed the first and NaN'd the second (break-it
    // 2026-10-08 r4: the "beautiful alien medkit" was an unusable brick).
    apGrantItem: function (itemId, voiceSource, voiceSender) {
      var def = null;
      try {
        var items = this.data.items || [];
        for (var i = 0; i < items.length; i++) {
          if (items[i].id === itemId) { def = items[i]; break; }
        }
      } catch (e) {}
      var entry = {
        itemId: itemId,
        id: itemId + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 9999),
        name: (def && def.name) || itemId,
        units: 1,
      };
      if (def && def.kg != null) entry.kg = def.kg;
      if (def && def.kcalEach != null) entry.kcalEach = def.kcalEach;
      var rewardIds = Object.values((((this.data || {}).rewardEconomy || {}).extraItems) || {}).reduce(function(a, b) { return a.concat(b); }, []);
      if (def && (def.origin === 'alien' || rewardIds.indexOf(def.id) >= 0)) {
        entry.alienLoot = true;
        entry.alienEffectHidden = true;
      }
      try {
        var s = this.state.scholar;
        s.inventory = s.inventory || [];
        s.inventory.push(entry);
      } catch (e2) {}
      // GRANTVOICE (sim-grantvoice-b): true fan/show grants voice the
      // scholar recipient; salvage strip passes no voiceSource.
      if (voiceSource) { try { this._gearVoice('grant', { itemId: itemId, speakerId: this.villagerId, source: voiceSource, sender: voiceSender }); } catch (e3) {} }
      return entry;
    },

    // Wacky gift pool (canon; break-it fame-seeker 2026-10-10): fan gifts
    // are curios, NEVER dinner — docs/CONTESTS.md "fan care packages
    // (wacky, never dinner)". The "Can labeled BEANS" (350 kcal, class
    // food) is dinner wearing a joke label; the _showEnd prize filter
    // excluded it 2026-10-09 but apCarePackage and the club-boon curio
    // kept granting it. One helper, one rule — both fan paths call this.
    // Returns the item def, or null when the vault is shy (never falls
    // back to food — callers say the shyness out loud).
    apWackyGift: function (tier) {
      var items = [];
      try { items = this.data.items || []; } catch (e) {}
      var t = tier || 1;
      // FUSION SINGULARITY (Steve 2026-10-12): once the world's reactor is
      // taken, no new installable pellet is handed out (same rule as
      // game.js rollAlienLoot). This path had no filter (diagnosis 2026-10-15).
      var taken = !!(this.state && this.state.fusionReactorHolder);
      var cands = items.filter(function (it) {
        var extras = ((((this.data || {}).rewardEconomy || {}).extraItems || {})[it.lootTier || it.tier || 1] || []);
        return (it.origin === 'alien' || extras.indexOf(it.id) >= 0) && (it.lootTier || it.tier || 1) <= t
          && !it.kcalEach && it.class !== 'food'
          && !(taken && it.id === 'fusion_pellet');
      }, this);
      if (!cands.length) return null;
      // Hot packages usually deliver their earned tier, while keeping the
      // fuel/medicine curios in circulation. Removing those entirely also
      // removed the reactor seed from established careers (18 -> 5 final
      // bearers in the first 64-seed screen). One draw, no extra RNG call.
      var best = Math.max.apply(null, cands.map(function(it) { return it.lootTier || it.tier || 1; }));
      var starter = cands.filter(function(it) { return (it.lootTier || it.tier || 1) === 1; });
      var hot = cands.filter(function(it) { return (it.lootTier || it.tier || 1) === best; });
      var cfg = (((this.data || {}).rewardEconomy || {}).broadcast) || {};
      var chance = best > 1 && starter.length ? ((cfg.starterGiftChance || [0, 0.45, 0.3])[best - 1] || 0) : 0;
      var roll = Math.random();
      if (roll < chance) return starter[Math.floor(roll / chance * starter.length)];
      return hot[Math.min(hot.length - 1, Math.floor((roll - chance) / (1 - chance) * hot.length))];
    },

    // Care package: the fan club sends supplies. Quality and frequency scale
    // with favor. Deepens the existing "wacky and available, not core" rule.
    apCarePackage: function () {
      var ap = this.apState();
      var favor = this.apFavor(); // wired (break-it 2026-10-08): apFavor had no runtime callers
      // HIGHLIGHT GROWTH (longsim contests r4 2026-10-11): the old gate (20)
      // was reachable in 1 of 16 long runs — clubs could never grow enough to
      // send packages, so "fan clubs send care packages" was decoration. 12
      // is a good month of television, not a miracle.
      if (favor < 12) return false; // the crowd doesn't love you enough yet
      var day = (this.state.scholar || {}).day || 1;
      if (day - (ap.lastPackageDay || -999) < 4) return false; // max 1 per 4 days

      ap.lastPackageDay = day;
      ap.seenSincePackage = 0;
      // Package quality scales with favor
      var tier = this.broadcastRewardTier ? this.broadcastRewardTier('player') : (favor >= 70 ? 3 : favor >= 40 ? 2 : 1);
      // WACKY, NEVER DINNER (canon; break-it fame-seeker 2026-10-10): the
      // "Can labeled BEANS" (350 kcal, class food) used to be grantable
      // here — dinner wearing a joke label. The _showEnd prize filter
      // learned this 2026-10-09; this path had the same hole. One helper,
      // one rule (code: apWackyGift).
      var gift = this.apWackyGift ? this.apWackyGift(tier) : null;

      // Plus some practical supplies (the fans know you need to eat)
      // WACKY, NEVER DINNER (canon; break-it shows 2026-10-09): the old
      // formula (300 + rand*400 + favor*5) handed over up to ~800+ kcal — a
      // free day of food every 4 days, and a kcal-positive loop with the
      // ratings stunt (200 kcal cost, 400+ back). The package is the wacky
      // gift; the snacks are a taste, not a meal.
      var kcal = 30 + Math.floor(Math.random() * 40);

      this.say('📦 A care package drops from the sky with a little parachute. There\'s a note: "WE LOVE YOU!' + this.apPackageClubLine() + '"');
      // AUDIO (break-it 2026-10-09, sibling of the silent alien beam): the
      // fanPackageDrop voice was built for exactly this beat (descent
      // whistle, silk flutter, thump) but only the fan-package unboxing
      // fired it — the alien care package fell silently.
      try { this.audioEvent('fanPackageDrop'); } catch (e) {}
      if (gift) {
        this.say('Inside: ' + (gift.name || gift.id) + (gift.desc ? ' — ' + gift.desc : ''));
        // HONEST (break-it 2026-10-08): the gift used to land in
        // state.scholar.pack — an array no system reads, so the item was
        // invisible and unusable. Inventory is what equipping reads.
        // HONEST (break-it 2026-10-08 r4): the bare {itemId,id} entry had no
        // name and no units — useItem crashed on item.name.toLowerCase()
        // (TypeError) and item.units-- went NaN, so the "gift" was a brick.
        // apGrantItem builds a real, usable entry from the item def.
        try { this.apGrantItem(gift.id, 'fan'); } catch (e) {}
      } else {
        // Said out loud, never a silent pocket (no-silent-actions rule).
        this.say('The vault was feeling shy tonight — just the snacks. The thought is televised.');
      }
      this.say('Plus ' + kcal + ' kcal of fan-approved snacks.');
      try { var _cap = this.kcalCap ? this.kcalCap() : 2400;
        var _nourish=Math.max(0,Math.min(kcal,_cap-(this.state.scholar.kcal || 0)));
        this.state.scholar.kcal = this.bellyAfter((this.state.scholar.kcal || 0) + kcal);
        this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:kcal,nourishment:_nourish}],'alien-food');
      } catch (e) { console.warn('[food] alien meal failed',e); }
      return true;
    },

    // Club credit: the package comes from your LOUDEST club, said out loud.
    apPackageClubLine: function () {
      try {
        var top = this.apTopLane();
        if ((this.apFanLane(top) || 0) >= 20) return ' — ' + this.apClubName(top);
      } catch (e) {}
      return '';
    },

    // CLUB BOONS (audit-shows 2026-10-09): the clubs "vote" (docs/CONTESTS.md:
    // "the audience can vote small favors"). A lane at 25+ may vote you a
    // small favor — max 1 per 5 days, always announced, always real. This is
    // the vote mechanic; the care package is the gift mechanic.
    // HIGHLIGHT GROWTH (longsim contests r4 2026-10-11): the old gate (50)
    // never fired in 16 long runs (max lane ever: 17) — "the audience can
    // vote small favors" was dead canon. 25 is a genuine hot streak, not a
    // drip.
    apClubBoon: function () {
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day - (ap.lastBoonDay || -999) < 5) return false;
      if (Math.random() > 0.15) return false;
      var top = this.apTopLane();
      if ((this.apFanLane(top) || 0) < 25) return false;
      ap.lastBoonDay = day;
      var club = this.apClubName(top);
      if (top === 'fight') {
        this.say('📦 ' + club.charAt(0).toUpperCase() + club.slice(1) + ' voted: a training stimulant, military-grade, questionably legal. You feel dangerous.');
        try { var s = this.state.scholar; s.health = Math.min(this.maxHealth(), (s.health || 0) + 10); } catch (e) {}
        this.say('(+10 health. The crowd approves of your continued breathing.)');
      } else if (top === 'survival') {
        this.say('📦 ' + club.charAt(0).toUpperCase() + club.slice(1) + ' voted: trail rations for the pantry. They want you ALIVE out there.');
        try {
          var pday = (this.state.scholar || {}).day || 1;
          var share = { name: "Fan-voted trail rations", kcalEach: 150, units: 2, spoilDay: pday + 9, safe: true };
          var added = (typeof this.pantryAdd === 'function') ? this.pantryAdd(share) : false;
          this.say(added ? '(+300 kcal to the pantry, voted by your fans.)' : '(The pantry is full — the village eats the voted rations on the spot.)');
        } catch (e) {}
      } else if (top === 'social') {
        this.say('📦 ' + club.charAt(0).toUpperCase() + club.slice(1) + ' voted: a spotlight segment on your people. The village stands a little taller today.');
        try { this.leadShift('unity', 1); } catch (e) {}
        this.say('(+1 unity. Being seen, together.)');
      } else {
        this.say('📦 ' + club.charAt(0).toUpperCase() + club.slice(1) + ' voted: a wacky curio, gift-wrapped, no note. The note would have explained it. There is no note.');
        try {
          // WACKY, NEVER DINNER (canon; break-it fame-seeker 2026-10-10):
          // same BEANS hole as apCarePackage had — one helper, one rule.
          var wg = this.apWackyGift ? this.apWackyGift(1) : null;
          if (wg) this.apGrantItem(wg.id, 'fan');
          else this.say('(The vault was shy — the thought counts. The thought is televised.)');
        } catch (e) {}
      }
      return true;
    },

    // ---------- off-screen: dead drops ----------
    // Benevolent allies leave supplies. Subtle, deniable, limited.
    apDeadDrop: function () {
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day - ap.lastDropDay < 3) return false; // LIMIT: max 1 per 3 days

      // Find a benevolent ally you've met (or Wren, who helps from the start)
      var helper = null;
      var personas = this.apPersonas();
      for (var i = 0; i < personas.length; i++) {
        var per = personas[i];
        if (per.disposition !== 'benevolent') continue;
        if (this.apIsDead(per.id)) continue; // the dead leave no drops (break-it r12)
        if (per.id === 'wren' || (ap.met[per.id] && ap.met[per.id].bond > 0)) { helper = per; break; }
      }
      if (!helper) return false;
      // WATCHING YOU GO WITHOUT (w5 2026-12-17; no roll): a deniable
      // bundle is left when they have watched you end a day hungry, hurt
      // or parched, and not otherwise.
      var s0 = this.state.scholar || {};
      var cap0 = this.kcalCap ? this.kcalCap() : 2400;
      var want0 = (s0.kcal || 0) < cap0 * 0.5 || (s0.health == null ? 100 : s0.health) < 60 || (s0.hydration == null ? 100 : s0.hydration) < 40;
      if (!want0) return false;

      ap.lastDropDay = day;
      var li = helper.helpLines && helper.helpLines.length
        ? Math.floor(Math.random() * helper.helpLines.length) : -1;
      var line = li >= 0 ? helper.helpLines[li] : '"Supplies. No questions. — a friend."';
      // WREN CACHE-NOTE VARIETY (journey-crisis r241 2026-11-18): the cache
      // note is the helpLines slot marked by cacheNoteIndex, and the drop pick
      // is uniform over 4 lines, so the same note reprinted verbatim 5-9x per
      // seed (r238 logged 9x; r241: 9x on 14532, 6x on 14531, 7x on 14534).
      // Each drop leaves a NEW note, so Wren writes a fresh short note each
      // time: rotate through helper.cacheNotes (variant 0 = the original note
      // verbatim) with a counter on ap state. Deterministic, no new RNG draw,
      // so the seeded draw sequence is untouched. Other helpers are
      // unaffected (only Wren carries cacheNoteIndex/cacheNotes).
      if (li >= 0 && typeof helper.cacheNoteIndex === 'number' && li === helper.cacheNoteIndex &&
          Array.isArray(helper.cacheNotes) && helper.cacheNotes.length) {
        var ci = (typeof ap.cacheNoteIdx === 'number' ? ap.cacheNoteIdx : 0) % helper.cacheNotes.length;
        line = helper.cacheNotes[ci];
        ap.cacheNoteIdx = ci + 1;
      }

      // DENIABLE: small, practical, never tier 3+
      var kcal = 200 + Math.floor(Math.random() * 300);
      this.say('🎁 You find a small bundle tucked where you\'ll find it. No one saw it left there.');
      this.say(line);
      this.say('(' + kcal + ' kcal of dried meat and clean water. Nothing traceable.)');
      try { var _cap = this.kcalCap ? this.kcalCap() : 2400;
        var _nourish=Math.max(0,Math.min(kcal,_cap-(this.state.scholar.kcal || 0)));
        this.state.scholar.kcal = this.bellyAfter((this.state.scholar.kcal || 0) + kcal);
        this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:kcal,nourishment:_nourish}],'alien-food');
      } catch (e) { console.warn('[food] alien meal failed',e); }
      // WREN (break-it 2026-10-08 r4): she never fights, so she had no
      // encounters and no reveal path — apKnowsAlien('wren') was forever
      // false and her introLines/signature were dead content. Her data says
      // "eventually Wren risks direct contact": after repeated drops you may
      // spot her at the cache, and then you know.
      try {
        if (helper.id === 'wren') {
          ap.wrenDrops = (ap.wrenDrops || 0) + 1;
          // SPOTTED (w5 2026-12-17): by her sixth drop you have learned
          // where she leaves them, and you see her go.
          if (ap.wrenDrops >= 6 && !ap.known.wren) {
            var wIntro = (helper.introLines && helper.introLines[0]) || '"...don\'t react."';
            this.say('👁 ' + wIntro);
            this.apRevealAlien('wren', 'you spotted her leaving a cache');
          }
        }
      } catch (e2w) {}
      return true;
    },

    // ---------- off-screen: System feed ----------
    // You hear what the aliens are saying about you. Gossip, rivalry, odds.
    apFeedMessage: function () {
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day - ap.lastFeedDay < 1) return false; // LIMIT: max 1 per day
      if (Math.random() > 0.4) return false;

      ap.lastFeedDay = day;
      var favor = this.apFavor(); // wired (break-it 2026-10-08)
      var msgs = [];
      var msgPids = []; // parallel: which persona (if any) this message names

      // Rival gossip (sadistic pilots you've met talk about you)
      for (var pid in ap.met) {
        var per = this.apPersona(pid);
        // DEAD (break-it r12): the dead are not "overheard saying" things.
        if (per && per.disposition === 'sadistic' && ap.met[pid].encounters > 0 && !this.apIsDead(pid)) {
          msgs.push('"' + per.name.toUpperCase() + ' was overheard saying the human is \'still interesting. For now.\' Your people just felt the room turn against them."');
          msgPids.push(pid);
        }
      }

      // Fan chatter scales with favor
      // HIGHLIGHT GROWTH (longsim contests r4 2026-10-11): the celebrity beat
      // (50) could never fire — same unreachable gate as the vote. 25 is the
      // vote threshold: the club is loud enough to be heard, so the feed
      // hears it too. Favorite -> celebrity, said out loud.
      if (favor >= 25) {
        msgs.push('"Your fan club is GROWING. There\'s fan art. It\'s... surprisingly good. The System is confused but supportive."'); msgPids.push(null);
        msgs.push('"Betting pools favor you 3-to-1 now. The smart money says you\'re learning faster than the monsters."'); msgPids.push(null);
      } else if (favor <= -30) {
        msgs.push('"The crowd is getting restless. \'BORING,\' says the feed. The sadistic ones are smiling."'); msgPids.push(null);
        msgs.push('"Your approval rating just dropped. Someone in the audience threw a tomato. Through the screen. How."'); msgPids.push(null);
      } else {
        msgs.push('"The audience is watching. The gamblers are watching. Everyone\'s watching. No pressure."'); msgPids.push(null);
      }

      // FAN CLUBS PER LANE (audit-shows 2026-10-09; gates lowered to the vote
      // threshold by longsim contests r4 2026-10-11): a loud club (25+) gets
      // its own feed line — the gossip lane has its own celebrities, and
      // the feed should know which crowd is chanting.
      try {
        if (this.apFanLane('fight') >= 25) { msgs.push('"The fight clubs are making banners. Your name, in fire. The sadistic ones are taking it personally."'); msgPids.push(null); }
        if (this.apFanLane('survival') >= 25) { msgs.push('"The long-haul fans are sending trail mix. Actual trail mix. Through the screen. Nobody knows how."'); msgPids.push(null); }
        if (this.apFanLane('social') >= 25) { msgs.push('"The moot crowd has a chant for you now. It rhymes. It\'s devastating in debates."'); msgPids.push(null); }
        if (this.apFanLane('showbiz') >= 25) { msgs.push('"Your showbiz fans voted you \'most watchable human\' three weeks running. The trophy is a small moon."'); msgPids.push(null); }
      } catch (e) {}

      // Benevolent whispers (deniable)
      var wren = this.apPersona('wren');
      if (wren && Math.random() < 0.2) {
        msgs.push('"A message board post, quickly deleted: \'stay away from the northern treeline for a while. trust me.\' — the System claims it saw nothing."');
        msgPids.push(null);
      }

      if (msgs.length) {
        var _mi = Math.floor(Math.random() * msgs.length);
        this.sysSay(msgs[_mi]);
        // HONEST (break-it 2026-10-09): the old line named the rival on the
        // feed and then revealed them only 30% of the time — the other 70%
        // you HEARD the name but the system still called them "Stranger".
        // Naming someone on the System feed IS the reveal path ("the System
        // feed named them"); it fires whenever the naming is actually heard.
        var _np = msgPids[_mi];
        if (_np && !this.apKnowsAlien(_np)) {
          try { this.apRevealAlien(_np, 'the System feed named them'); } catch (e2n) {}
        }
      }
      return true;
    },

    // ---------- daily off-screen tick ----------
    apDailyTick: function () {
      if (!this.apEligible()) return;
      var ap = this.apState();
      // Favor drifts toward 0 (the crowd forgets) — per lane, SLOWLY.
      // HIGHLIGHT GROWTH (longsim contests r4 2026-10-11): the old -1/day
      // erased every highlight before the next show (TV runs ~0.5/week, so
      // a +8 win decayed to zero in 8 days) — clubs could never accumulate,
      // and the vote/package gates were decoration. Now -1 per 3 days: a
      // highlight month carries, a quiet stretch still fades.
      var _day = (this.state.scholar || {}).day || 1;
      var fc = ap.fanClubs || {};
      var lanes = ['fight', 'survival', 'social', 'showbiz'];
      if (_day % 3 === 0) {
        for (var li = 0; li < lanes.length; li++) {
          var L = lanes[li];
          if ((fc[L] || 0) > 0) fc[L] = Math.max(0, fc[L] - 1);
          else if ((fc[L] || 0) < 0) fc[L] = Math.min(0, fc[L] + 1);
        }
      }
      this.apSyncFavor();

      // Off-screen actions (each self-limited by cooldowns)
      try { this.apDeadDrop(); } catch (e) {}
      try { this.apFeedMessage(); } catch (e) {}
      // Care packages are rarer — check every day, gate inside
      // WHAT THE WATCHERS SAW (w5 2026-12-17, no roll): the club ships
      // once it has seen 6 favor's worth of you since its last package.
      try { if ((ap.seenSincePackage || 0) >= 6) this.apCarePackage(); } catch (e) { console.warn('[alien] care package', e); }
      // CLUB BOONS (audit-shows 2026-10-09): canon says clubs "vote" —
      // a loud club (lane >= 25) votes you small favors. Max 1 per 5 days.
      try { this.apClubBoon(); } catch (e) {}
      // Playground: persistent aliens act (kill, burn, raid, duel)
      try { this.apPlaygroundTick(); } catch (e) {}
      // Deep integration ticks
      try { this.apVillageGossip(); } catch (e) {}
      try { this.apContactWarning(); } catch (e) {}
      try { this.apPersonaPackage(); } catch (e) { console.warn('[alien] persona package', e); }
      try { this.apEventFeed(); } catch (e) {}
      // Try to establish a contacted villager
      try { this.apContactedVillager(); } catch (e) {}
    },

    // ============ DEEP INTEGRATION (Steve 2026-10-07) ============
    // Alien players woven into existing systems, not bolted on.

    // ---------- contest integration ----------
    // Alien players interfere in contests: sadistic rigs, benevolent saves,
    // fan favor moves the needle. Called from wrapped _contestVerdict.
    apContestInterference: function (ac, opts) {
      if (!this.apEligible()) return { winMod: 0, deathSave: false, note: null };
      var ap = this.apState();
      var result = { winMod: 0, deathSave: false, note: null };
      var day = (this.state.scholar || {}).day || 1;
      // FOR-PLAYER (break-it 2026-10-08): the verdict-only call site can never
      // have the player as a participant, so the benevolent lifeline below
      // was unreachable in real play. contestChoose calls with
      // {forPlayer:true} at the player's death roll — sadistic rigging and
      // fan favor are verdict-only fiction (they bend verdict performance,
      // which doesn't exist on the playable path), so they're skipped here;
      // only the lifeline is evaluated.
      var forPlayer = !!(opts && opts.forPlayer);

      // SADISTIC RIGGING: a rival who's met you may rig the contest
      if (!forPlayer) {
      for (var pid in ap.met) {
        var per = this.apPersona(pid);
        if (!per || per.disposition !== 'sadistic') continue;
        if (ap.met[pid].encounters < 2) continue; // needs a real rivalry
        if (this.apIsDead(pid)) continue; // the dead rig nothing (break-it r12)
        if (day - (ap.lastRigDay || -999) < 5) continue; // LIMIT: max 1 rig per 5 days
        if (_apContestDraw(this, ac, 'rig:' + pid) < 0.35) {
          ap.lastRigDay = day;
          result.winMod -= 0.12;
          result.note = '📺 ' + per.name + ' is in the judging booth. They\'re smiling. That\'s never good.';
          if (this.apKnowsAlien(pid)) {
            this.say(result.note + ' "' + (per.taunts[0] || 'Enjoy the show.') + '"');
          } else {
            this.say('📺 One of the judges is smiling too widely. Your people just felt the room turn against them.');
          }
          break;
        }
      }
      } // end SADISTIC RIGGING (verdict-only)

      // MEDDLER MOVES (2026-11-07, alien expansion): personas with a
      // `meddlerMoves` array in alienPlayers.json rig the contest their own
      // way — never as fighters, only as interference. Verdict-only, like
      // the sadistic rig: it never fires on the forPlayer killing-blow path
      // (that path is the lifeline's alone), and it never stacks with a rig
      // that already fired (result.note set) — one interference per contest.
      // Max 1 meddle per 5 days (ap.lastMeddleDay), needs a real meeting
      // (encounters >= 1); the dead meddle nothing (break-it r12). Each move
      // carries its own lean (winMod delta, negative = against the player's
      // side) and its own spoken line — the move IS the character. Draws use
      // _apContestDraw (contest-seeded determinism), never Math.random.
      if (!forPlayer && !result.note) {
        for (var mpid in ap.met) {
          var mper = this.apPersona(mpid);
          var moves = this.apMeddlerMoves ? this.apMeddlerMoves(mpid) : [];
          if (!mper || !moves.length) continue;
          if (ap.met[mpid].encounters < 1) continue; // must have met you once
          if (this.apIsDead(mpid)) continue; // the dead meddle nothing (break-it r12)
          if (day - (ap.lastMeddleDay || -999) < 5) continue; // LIMIT: max 1 per 5 days
          var mi = Math.floor(_apContestDraw(this, ac, 'meddle-pick:' + mpid) * moves.length);
          var mv = moves[mi % moves.length];
          // KNOWLEDGE (2026-11-14): System Architecture L3 (system.hide) —
          // "uninteresting on purpose": a meddler does not bother rigging
          // against someone the cameras slide off. Helpful leans still land.
          var _hide = 0;
          try { _hide = this.modTarget ? this.modTarget('system.hide', 0) : 0; } catch (eH) { console.warn('[knowledge] system.hide', eH); }
          if (_hide > 0 && !(typeof mv.lean === 'number' && mv.lean >= 0)) continue;
          if (_apContestDraw(this, ac, 'meddle:' + mpid + ':' + (mv.id || mi)) < 0.35) {
            ap.lastMeddleDay = day;
            result.winMod += (typeof mv.lean === 'number' ? mv.lean : -0.05);
            // KNOWLEDGE GATE: the line itself names no one, but the speaker
            // is the alien truth — pre-reveal it is "someone in the booth".
            var _mknown = false;
            try { _mknown = !!this.apKnowsAlien(mpid); } catch (e0m) {}
            result.note = '📺 ' + (_mknown ? mper.name : 'Someone in the judging booth') + ': "' + (mv.line || 'Enjoy the show.') + '"';
            this.say(result.note);
            break;
          }
        }
      }

      // BENEVOLENT LIFELINE: a bonded ally may save you from death.
      // HONEST (Steve 2026-10-08): the note promises "the killing blow
      // misses". The lifeline fires ONLY at the player's own death roll —
      // contestChoose calls with {forPlayer:true} at the killing blow, and
      // tbEnd's arena-loss branch calls the same way (break-it 2026-10-08).
      // HONEST (break-it 2026-10-08): the old gate was `playerIn` alone, so
      // _contestVerdict's call (no forPlayer) fired the lifeline for the
      // player's own contest reaching VERDICT — consuming the 7-day cooldown
      // and announcing "the killing blow misses" when the player wasn't
      // dying (the verdict auto-resolves the player as 'lost'), then
      // converting a VILLAGER's real played death into 'lost' via a hidden
      // 40% roll. Contests are played, not RNG: gate on forPlayer.
      var playerIn = ac && (((ac.participants || []).indexOf('player') >= 0) || ac.participant === 'player');
      if (forPlayer && !result.note && playerIn) {
        for (var pid2 in ap.met) {
          var per2 = this.apPersona(pid2);
          if (!per2 || per2.disposition !== 'benevolent') continue;
          if ((ap.met[pid2].bond || 0) < 2) continue;
          if (this.apIsDead(pid2)) continue; // the dead save no one (break-it r12)
          if (day - (ap.lastLifelineDay || -999) < 7) continue; // LIMIT: max 1 per week
          if (_apContestDraw(this, ac, 'lifeline:' + pid2) < 0.4) {
            ap.lastLifelineDay = day;
            result.deathSave = true;
            result.note = '📺 Somewhere in the control room, a feed cuts to static for exactly three seconds. When it returns, the killing blow... misses. No one can explain it.';
            this.say(result.note);
            break;
          }
        }
      }

      // FAN FAVOR: the crowd's love is real (stacks with existing cheer).
      // Verdict-only: it bends verdict performance, which doesn't exist on
      // the playable path (break-it 2026-10-08).
      if (!forPlayer) {
      var favor = this.apFavor(); // wired (break-it 2026-10-08)
      if (favor >= 40) {
        result.winMod += 0.08;
        this.sysSay('📺 The crowd is CHANTING your name. The judges can hear it. (the people love you — it steadies them)');
      } else if (favor <= -40) {
        result.winMod -= 0.08;
        this.sysSay('📺 The crowd is BOOING. Someone threw something. The judges look nervous. (the crowd wants blood — it shakes them)');
      }
      }

      return result;
    },

    // ---------- persona care packages ----------
    // Fans have names now. Sadistic fans send traps. Benevolent send help.
    apPersonaPackage: function () {
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day - (ap.lastPersonaPackageDay || -999) < 6) return false; // LIMIT

      // WHO SAW YOU (w5 2026-12-17, no roll): a persona sends a package
      // after meeting you again since its last one; the most recent
      // meeting sends first (then the one who has met you most).
      var candidates = [];
      for (var pid in ap.met) {
        var mr = ap.met[pid];
        if (mr.encounters >= 1 && !this.apIsDead(pid) && (mr.encounters || 0) > (mr.encountersAtPackage || 0)) candidates.push(pid);
      }
      if (!candidates.length) return false;
      candidates.sort(function (a, b) { return ((ap.met[b].lastDay || 0) - (ap.met[a].lastDay || 0)) || ((ap.met[b].encounters || 0) - (ap.met[a].encounters || 0)); });
      var pid = candidates[0];
      var per = this.apPersona(pid);
      if (!per) return false;

      ap.lastPersonaPackageDay = day;
      ap.met[pid].encountersAtPackage = ap.met[pid].encounters || 0;

      if (per.disposition === 'sadistic') {
        // CRUEL GIFT: looks helpful, isn't — it's real AND it's a tracker.
        // KNOWLEDGE GATE (break-it 2026-10-10 r13): there are no cover names
        // in the data — per.name IS the alien truth (same class as the r11
        // group-banter fix). The old card read "With love, Countess Sable"
        // on encounter 1, naming them before the 3rd-encounter reveal.
        // Pre-reveal the card is unsigned; the creep is the point.
        var _pkgKnown = false;
        try { _pkgKnown = !!this.apKnowsAlien(pid); } catch (e0p) {}
        this.say('📦 A package arrives, wrapped in black ribbon. ' + (_pkgKnown
          ? 'The card reads: "With love, ' + per.name + '."'
          : 'The card reads: "With love." No name. You don\'t like that.'));
        // KNOWLEDGE GATE (break-it 2026-10-09 r7): "alien medkit" names the
        // alien truth — the word "alien" is gated like "MULTIPLE alien
        // players" above. Pre-reveal it's advanced tech from a sender you
        // can't place yet. (Post-reveal the card is signed — they signed it.)
        this.say('Inside: a beautiful ' + (_pkgKnown ? 'alien ' : '') + 'medkit. It\'s... ticking? No — it\'s humming. It\'s humming your name.');
        // HONEST (break-it 2026-10-08): the copy promised a medkit but none
        // was ever given. The medkit is real and usable — and it's a tracker.
        // (The old "smash it or keep it" choice was never implemented; the
        // copy no longer promises one. The tracking cost is real: trackedBy
        // triples their encounter weight in apRollEncounter.)
        // HONEST (break-it 2026-10-08 r4): granted via apGrantItem — a bare
        // {itemId,id} entry crashed useItem (no name) and never consumed
        // (no units). The medkit must actually heal when used.
        try { this.apGrantItem('medfoam_canister', 'fan'); } catch (e) {}
        // KNOWLEDGE GATE (break-it 2026-10-10 r13): per.name pre-reveal.
        this.say('(' + (_pkgKnown ? 'It\'s a tracker. ' + per.name + ' now knows where you sleep.'
          : 'It\'s a tracker. Whoever sent this now knows where you sleep.') + ' The medkit is real, though — out here you don\'t throw those away.)');
        // Player choice would go here — for now, knowledge-gated warning
        try {
          var s = this.state.scholar;
          s.flags = s.flags || {};
          s.flags.trackedBy = pid; // future systems can use this
        } catch (e) {}
        return true;
      } else if (per.disposition === 'benevolent') {
        // REAL HELP: practical, warm, deniable
        var kcal = 400 + Math.floor(Math.random() * 300);
        this.say('📦 A plain package, no card. Inside: real food, clean bandages, and a note in handwriting you almost recognize:');
        this.say('"Eat. Rest. They\'re watching the skies, not the ground. — a friend"');
        try { var _cap = this.kcalCap ? this.kcalCap() : 2400;
        var _nourish=Math.max(0,Math.min(kcal,_cap-(this.state.scholar.kcal || 0)));
        this.state.scholar.kcal = this.bellyAfter((this.state.scholar.kcal || 0) + kcal);
        this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:kcal,nourishment:_nourish}],'alien-food');
      } catch (e) { console.warn('[food] alien meal failed',e); }
        return true;
      } else if (per.disposition === 'meddling') {
        // MEDDLING (2026-11-07): Quill "re-files" your mail — a forged fan
        // letter in your own handwriting, plus snacks that were re-filed
        // from someone else's pantry. Small, real, and deeply annoying.
        this.say('📦 A package arrives, wrapped in brown paper and string, labeled in triplicate. Inside: a fan letter. In YOUR handwriting. You did not write it.');
        this.say('"Dear human, you are doing GREAT. Love, your biggest fan (you)." The snacks underneath are real, at least — re-filed from someone else\'s pantry, 100 kcal of them.');
        try { var _cap2 = this.kcalCap ? this.kcalCap() : 2400;
          var _nourish2=Math.max(0,Math.min(100,_cap2-(this.state.scholar.kcal || 0)));
          this.state.scholar.kcal = this.bellyAfter((this.state.scholar.kcal || 0) + 100);
          this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:100,nourishment:_nourish2}],'alien-food');
        } catch (e) { console.warn('[food] alien snack failed',e); }
        return true;
      } else if (per.disposition === 'dutiful') {
        // DUTIFUL (2026-11-07): Kess sends procedure, not gifts. A warrant
        // notice — no gift, no threat, just the sentence, in writing. The
        // copy says so honestly: nothing was taken, nothing was given.
        this.say('📦 A crisp envelope, delivered by hand, receipt requested. Inside: a single sheet of paper. No gift.');
        this.say('"WARRANT SEVEN-ONE-NINE. This notice confirms that proceedings are underway. No action is required of you at this time. We apologize for the inconvenience. — K."');
        return true;
      } else if (per.disposition === 'raging') {
        // RAGING (2026-11-07): Howl sends a smashed box and a scream. No
        // gift — the gift IS the fear. Honest copy: nothing usable inside.
        this.say('📦 A package arrives torn open, contents everywhere, the box itself screaming. Inside: nothing usable — just a note scrawled in something red:');
        this.say('"I WAS HERE. I SAW YOU. LOOK AT ME NEXT TIME." You decide not to keep the box.');
        return true;
      } else if (per.disposition === 'spoiled') {
        // SPOILED (2026-11-07): Bibi sends extravagance — rich snacks and a
        // wacky curio, loudly, so everyone sees how generous Bibi is. The
        // curio is real and usable (apWackyGift + apGrantItem, same rule as
        // the care package); the snacks are 400 kcal of the expensive kind.
        var _wg = null;
        try { _wg = this.apWackyGift ? this.apWackyGift(1) : null; } catch (e) {}
        this.say('📦 A package arrives wrapped in gold ribbon, far too big for what\'s inside. The card reads: "A gift! From ME! Everyone look how generous I am! — B."');
        if (_wg) {
          this.say('Inside: ' + (_wg.name || _wg.id) + (_wg.desc ? ' — ' + _wg.desc : '') + '. Plus 400 kcal of snacks that cost more than your house.');
          try { this.apGrantItem(_wg.id, 'fan'); } catch (e) {}
        } else {
          this.say('Inside: 400 kcal of snacks that cost more than your house. The vault was shy about the curio.');
        }
        try { var _cap3 = this.kcalCap ? this.kcalCap() : 2400;
          var _nourish3=Math.max(0,Math.min(400,_cap3-(this.state.scholar.kcal || 0)));
          this.state.scholar.kcal = this.bellyAfter((this.state.scholar.kcal || 0) + 400);
          this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:400,nourishment:_nourish3}],'alien-food');
        } catch (e) { console.warn('[food] alien snack failed',e); }
        return true;
      } else {
        // NEUTRAL: weird, enthusiastic, mostly harmless
        // KNOWLEDGE GATE (break-it 2026-10-10 r13): the card and photo named
        // the persona pre-reveal — same class as the sadistic card above.
        var _npk = false;
        try { _npk = !!this.apKnowsAlien(pid); } catch (e0n) {}
        this.say('📦 A package covered in stickers. ' + (_npk
          ? 'The card: "' + per.name + '!! Hope you\'re doing great! Here\'s some stuff from home!"'
          : 'The card, in loopy handwriting: "Hope you\'re doing great! Here\'s some stuff from home!"'));
        this.say('Inside: snacks that taste like purple, a tiny flag, and a photo of ' + (_npk ? per.name : 'someone') + ' giving a thumbs-up.');
        try { var _cap = this.kcalCap ? this.kcalCap() : 2400;
          var _nourish=Math.max(0,Math.min(200,_cap-(this.state.scholar.kcal || 0)));
          this.state.scholar.kcal = this.bellyAfter((this.state.scholar.kcal || 0) + 200);
          this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:200,nourishment:_nourish}],'alien-food');
        } catch (e) { console.warn('[food] alien snack failed',e); }
        return true;
      }
    },

    // ---------- event-referencing feed ----------
    // The feed talks about YOUR actual game, not generic banter.
    apEventFeed: function () {
      var ap = this.apState();
      var s = this.state.scholar;
      var day = s.day || 1;
      if (day - ap.lastFeedDay < 1) return false;
      if (Math.random() > 0.35) return false;
      // HONEST (break-it 2026-10-08 r4): the cooldown burned even when msgs
      // came up empty (early game: no rivals, small village) — and it shares
      // lastFeedDay with apFeedMessage, which ALWAYS has something to say.
      // An empty event feed must not eat the day's feed slot. Record only
      // when a message actually goes out.
      var msgs = [];
      var wins = this.state.combatWins || 0;
      var losses = this.state.combatLosses || 0;

      // Reference real outcomes
      if (wins >= 5) {
        msgs.push('"Five wins. FIVE. The human is on a streak and the bookmakers are sweating."');
      }
      if (losses >= 3) {
        msgs.push('"Three losses. The crowd is getting that look. You know the look."');
      }
      // Reference specific rivals
      for (var pid in ap.met) {
        var per = this.apPersona(pid);
        var rec = ap.met[pid];
        if (!per || rec.encounters < 2) continue;
        if (this.apIsDead(pid)) continue; // the dead request nothing (break-it r12)
        if (per.disposition === 'sadistic') {
          // KNOWLEDGE GATE (break-it 2026-10-10): the old line named the
          // rival with no gate and no reveal — the same class r7 fixed in
          // apFeedMessage. Naming on the feed IS the reveal path.
          var _rknown = false;
          try { _rknown = !!this.apKnowsAlien(pid); } catch (e0rk) {}
          if (_rknown) { msgs.push('"' + per.name + ' has requested you specifically for the next exhibition. That\'s... not good."'); }
          else { msgs.push('"Someone out there has requested you specifically for the next exhibition. That\'s... not good."'); }
        } else if (per.disposition === 'benevolent' && rec.bond > 1) {
          msgs.push('"Someone in the audience keeps voting for you. The System can\'t trace the votes. Curious."');
        }
      }
      // Reference village
      var vcount = (this.state.village && this.state.village.roster || []).length;
      if (vcount >= 10) {
        msgs.push('"Your village is getting big. The audience loves an underdog collective. The gamblers are taking notes."');
      }

      if (msgs.length) {
        ap.lastFeedDay = day;
        this.sysSay(msgs[Math.floor(Math.random() * msgs.length)]);
        return true;
      }
      return false;
    },

    // ---------- codex entries ----------
    // Learning who pilots what is discoverable truth. Codex records it.
    apCodexEntry: function (pid) {
      var p = this.apPersona(pid);
      if (!p) return null;
      this.state.codex = this.state.codex || {};
      this.state.codex.aliens = this.state.codex.aliens || {};
      var entry = this.state.codex.aliens[pid] || {};
      var ap = this.apState();
      var rec = ap.met[pid] || { encounters: 0 };

      var known = !!ap.known[pid];
      // KNOWLEDGE GATE (break-it 2026-10-10): the old line stored the
      // persona's true name ungated ("safe pre-reveal") — but the fighter
      // card, combat intro, feed lines, and reveal message all treat p.name
      // as the alien truth, and the codex renderer prints entry.name
      // verbatim. Pre-reveal the entry is filed under "someone"; the reveal
      // re-runs this entry and the name lands then.
      entry.name = known ? p.name : 'someone';
      entry.title = known ? p.title : 'stranger';
      entry.species = known ? p.species : 'unknown';
      entry.disposition = known ? p.disposition : 'unknown';
      // Progressive disclosure
      if (rec.encounters >= 1) {
        entry.stage = 'encountered';
        // Pre-reveal: suspicion, never conclusion. The alien truth stays hidden.
        entry.note = known
          ? 'That wasn\'t a person. It moved like someone wearing a human suit.'
          : 'A stranger crossed you out in the wild. Moved wrong — too smooth, too practiced. You can\'t place why.';
      }
      if (ap.known[pid]) {
        entry.stage = 'identified';
        entry.note = p.name + ' — ' + p.title + '. ' + p.backstory.slice(0, 200) + '...';
      }
      if (known && rec.encounters >= 5) {
        entry.stage = 'understood';
        entry.note = p.name + ' — ' + p.title + '. ' + p.backstory + ' Motivation: ' + p.motivation;
      }
      this.state.codex.aliens[pid] = entry;
      // DEAD (break-it r12): the codex is a historical record — it keeps the
      // entry, but the fate is written down. The dead don't get new stages.
      if (rec.dead) {
        entry.fate = 'dead' + (rec.deadDay ? ' — killed on day ' + rec.deadDay : '');
      }
      return entry;
    },

    // ---------- village reactions ----------
    // Villagers have opinions about the alien players. Affects gossip/morale.
    apVillageGossip: function () {
      if (!this.apEligible()) return false;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day - (ap.lastGossipDay || -999) < 2) return false; // LIMIT
      if (Math.random() > 0.4) return false;

      var roster = (this.state.village && this.state.village.roster) || [];
      if (!roster.length) return false;
      // HONEST (break-it 2026-10-09): the cooldown used to burn before the
      // roster check — an empty village ate the 2-day slot with no gossip
      // (same class as the apEventFeed r4 fix). Record only when gossip
      // actually goes out.
      ap.lastGossipDay = day;
      var vid = roster[Math.floor(Math.random() * roster.length)];
      var vname = 'Someone';
      try { vname = this.displayName(vid) || 'Someone'; } catch (e) {}

      var lines = [];
      // General awareness (post-System, villagers know about the audience).
      // SENSE (longsim winpath r3 2026-10-12): four villagers said the single
      // audience line VERBATIM in one run — a pool of one is a script, not
      // people. Variants, each a different person's own words for the same
      // unease. Per-villager dedup: don't repeat a villager's own line.
      var apSeen = ap.seenLines || (ap.seenLines = {});
      var general = [
        vname + ' says: "Do you think they\'re watching right now? The... audience? I try not to think about it."',
        vname + ' mutters: "Smile for the sky, they said. I hate how easy it was to start doing it."',
        vname + ' says: "My brother asked if the watchers have favorites. I didn\'t know what to tell him."',
        vname + ' whispers: "Mara swears she met a stranger who knew things. Things no one should know. I told her she\'s tired."',
        vname + ' says: "If they\'re watching, let them watch me work. That\'s all I\'ve got."',
        vname + ' says: "Do you ever feel it? Like the air leans in when something happens."',
      ];
      var fresh = general.filter(function (l) { return !apSeen[vname + '|' + l]; });
      if (!fresh.length) {
        // said them all — reset this villager's pool rather than go silent
        for (var k in apSeen) if (k.indexOf(vname + '|') === 0) delete apSeen[k];
        fresh = general;
      }
      var pick = fresh[Math.floor(Math.random() * fresh.length)];
      apSeen[vname + '|' + pick] = 1;
      lines.push(pick);

      // Specific pilot gossip (only if known)
      for (var pid in ap.known) {
        var per = this.apPersona(pid);
        if (!per) continue;
        if (this.apIsDead(pid)) continue; // gossip about the living (break-it r12)
        if (per.disposition === 'sadistic') {
          lines.push(vname + ' says: "That ' + per.name + '... I don\'t like the way it looks at you. Be careful."');
        } else if (per.disposition === 'benevolent') {
          // BENEVOLENT-VOICE (sim-findings #440, loop B sim-ambientfix-b
          // 2026-10-17): the benevolent-pilot line was one verbatim
          // template across all speakers and both pilots — one voice
          // wearing eight faces. Now the line varies per pilot persona
          // (name + drop spot + 4-voice pool); see apPilotFoodLine.
          // VOICE ONLY: no gates, no rates, no RNG draws change.
          lines.push(this.apPilotFoodLine(vid, pid, per, apSeen));
        }
      }

      if (lines.length) {
        this.say('💬 ' + lines[Math.floor(Math.random() * lines.length)]);
        return true;
      }
      return false;
    },

    // ---------- benevolent-pilot food gossip (sim-findings #440) ----------
    // #440 (loop B sim-trig6-b sense-read 2026-10-17): the benevolent-pilot
    // line was one verbatim template across all speakers and both pilots —
    // one voice wearing eight faces. Each KNOWN pilot now gets its own
    // 4-variant pool (variant 0 = the original line verbatim). The pilot is
    // NAMED — a known alien with a name deserves a name in the gossip — and
    // each pilot's drop spot comes from their own canon (Wren's hollow
    // caches, Old Tam's fire-pit jerky — src/data/alienPlayers.json
    // helpLines/backstories). Meaning is preserved in every variant: food
    // keeps showing up from outside, and the speaker knows it wasn't one of
    // us. VOICE ONLY: selection is a pure function of (speaker vid, pilot
    // id, day) via this._hashStr — never R()/Math.random() (findings
    // #263/#264: any RNG draw-count change shifts downstream sims and fails
    // the det-gate). Per-speaker dedup: a villager never repeats their own
    // line about a pilot until all four are said (CONVERSATIONS.md: no
    // repeats, ever — apSeen is keyed vname|pid|line so the general-pool
    // reset is untouched).
    apPilotFoodLine: function (vid, pid, per, apSeen) {
      var vname = 'Someone';
      try { vname = this.displayName(vid) || 'Someone'; } catch (e) {}
      var pname = (per && per.name) || 'the watcher';
      var spot = 'by the old path';
      if (pid === 'wren') spot = 'by the hollow';
      else if (pid === 'old_tam') spot = 'by the fire pit';
      var pool = [
        function () { return 'says: "Someone\'s been leaving food out. Good food. Don\'t ask me how I know it wasn\'t one of us."'; },
        function () { return 'says: "' + pname + ' again. There was food ' + spot + ' this morning — good food. Don\'t ask me how I know it wasn\'t one of us."'; },
        function () { return 'mutters: "Found a parcel ' + spot + '. Dried meat, clean water. That has ' + pname + ' written all over it."'; },
        function () { return 'whispers: "Someone\'s been leaving food out, and ' + pname + ' won\'t admit a thing. Don\'t ask me how I know it wasn\'t one of us."'; },
      ];
      var n = pool.length, day = 0, i = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      try { i = this._hashStr(String(vid) + '|' + String(pid) + '|' + day) % n; } catch (e) {}
      if (apSeen) {
        var t;
        for (t = 0; t < n; t++) {
          var cand = pool[(i + t) % n]();
          if (!apSeen[vname + '|' + String(pid) + '|' + cand]) { i = (i + t) % n; break; }
        }
        if (t >= n) {
          // said them all — reset this villager's pilot pool, keep the pick
          for (var k in apSeen) if (k.indexOf(vname + '|' + String(pid) + '|') === 0) delete apSeen[k];
        }
      }
      var line = pool[i]();
      if (apSeen) apSeen[vname + '|' + String(pid) + '|' + line] = 1;
      return vname + ' ' + line;
    },

    // ---------- NPC connections ----------
    // A villager has been contacted. They've seen through the fiction, a little.
    apContactedVillager: function () {
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (ap.contactedVid) return ap.contactedVid; // already established
      if (day < 20) return null; // needs time
      if (Math.random() > 0.3) return null;

      var roster = (this.state.village && this.state.village.roster) || [];
      // HONEST (break-it 2026-10-09): the roster keeps the dead (corpses.js
      // never removes them) — the old pick could establish a corpse as your
      // contact, and dead contacts kept whispering dream warnings. Only
      // the living get contacted.
      var living = roster.filter(function (rid) {
        try { return !(this.vpOf(rid) || {}).dead; } catch (e) { return true; }
      }, this);
      if (living.length < 3) return null;
      var vid = living[Math.floor(Math.random() * living.length)];
      ap.contactedVid = vid;

      var vname = 'Someone';
      try { vname = this.displayName(vid) || 'Someone'; } catch (e) {}
      this.say('💬 ' + vname + ' pulls you aside. "I need to tell you something. Last night I... dreamed? No. I was AWAKE. And something spoke to me. Not the System — something else. It said: \'Tell the human to watch the northern treeline.\' Then it was gone."');
      // KNOWLEDGE GATE (break-it 2026-10-09 r7): the parenthetical is
      // narrator voice — "alien player" names the alien truth to a player
      // who may never have earned it. Gate on knowing ANY alien; otherwise
      // the contact is just "something".
      var _anyKnown = false;
      try { for (var _ck in (this.apState().known || {})) { _anyKnown = true; break; } } catch (e0c) {}
      this.say('(' + vname + ' has been contacted by ' + (_anyKnown ? 'an alien player' : 'something') + '. They don\'t understand what happened. But they\'ll warn you when they dream again.)');
      return vid;
    },

    // Contacted villager warnings (called from daily tick)
    apContactWarning: function () {
      var ap = this.apState();
      if (!ap.contactedVid) return false;
      // HONEST (break-it 2026-10-09): a contact who died since establishment
      // is released, not kept whispering from the grave.
      try {
        var cvp = this.vpOf ? this.vpOf(ap.contactedVid) : null;
        if (cvp && cvp.dead) { delete ap.contactedVid; return false; }
      } catch (e) {}
      var day = (this.state.scholar || {}).day || 1;
      if (day - (ap.lastContactWarningDay || -999) < 4) return false;
      if (Math.random() > 0.4) return false;
      ap.lastContactWarningDay = day;

      var vname = 'Your contact';
      try { vname = this.displayName(ap.contactedVid) || 'Your contact'; } catch (e) {}
      var warnings = [
        vname + ' says: "Dreamed again. They showed me teeth. Lots of teeth. Be ready to fight soon."',
        vname + ' says: "The voice said \'north.\' Just... north. I don\'t know what it means."',
        vname + ' says: "They said you\'re doing well. It sounded... proud? Can they feel proud?"',
      ];
      this.say('💬 ' + warnings[Math.floor(Math.random() * warnings.length)]);
      return true;
    },
    // ============ PLAYGROUND (Steve 2026-10-07) ============
    // Alien players are PERSISTENT. Once they enter your game, they stay for
    // days — killing villagers, monsters, and animals, burning the map,
    // fighting each other, raiding your pantry, and exploiting every mechanic
    // they know. Most have played before. This is their playground.

    // Active presence: pids currently "in the game" (not just encountered).
    // active[pid] = { enteredDay, lastActionDay }
    apActive: function () {
      var ap = this.apState();
      ap.active = ap.active || {};
      return ap.active;
    },

    // Maybe an alien player ENTERS the game (becomes persistent).
    // Called from the daily tick. Separate from encounter rolls.
    apMaybeActivate: function () {
      if (!this.apEncounterEligible()) return null;
      var ap = this.apState();
      var active = this.apActive();
      var day = (this.state.scholar || {}).day || 1;

      // Max 3 active at once (balance: spice, not the whole meal)
      var count = Object.keys(active).length;
      if (count >= 3) return null;

      // Don't activate too often — max 1 new per 4 days
      if (day - (ap.lastActivateDay || -999) < 4) return null;
      if (Math.random() > 0.3) return null;

      // Pick from combat personas not already active
      var candidates = [];
      var personas = this.apPersonas();
      for (var i = 0; i < personas.length; i++) {
        var cp = personas[i];
        if (!this.apIsCombat(cp.id)) continue;
        if (active[cp.id]) continue;
        if (this.apIsDead(cp.id)) continue; // the dead don't enter (break-it r12)
        if (!this.apFit(cp.id)) continue; // nor do the hurt, until they mend
        // Weight: sadistic more likely to go active (they're here to play) —
        // see apActivationWeight (all seven, explicit)
        var w = this.apActivationWeight(cp.disposition);
        candidates.push({ p: cp, w: w });
      }
      if (!candidates.length) return null;

      var total = 0, k;
      for (k = 0; k < candidates.length; k++) total += candidates[k].w;
      var r = Math.random() * total, chosen = null;
      for (k = 0; k < candidates.length; k++) { r -= candidates[k].w; if (r <= 0) { chosen = candidates[k].p.id; break; } }
      if (!chosen) chosen = candidates[candidates.length - 1].p.id;

      active[chosen] = { enteredDay: day, lastActionDay: day };
      ap.lastActivateDay = day;

      var per = this.apPersona(chosen);
      if (per && this.state.systemArrived) {
        // They don't announce themselves — you hear about it
        // HONEST (break-it 2026-10-08 r4): "the odds just got interesting"
        // was the same stale odds register (see apFeedMessage fix above) —
        // broadcast color, not a mechanical claim.
        // KNOWLEDGE GATE (break-it 2026-10-10): the old line named the
        // persona outright on first entry — every other naming site gates on
        // apKnowsAlien (the r7 feed-naming precedent), and this naming never
        // registered a reveal. Pre-reveal they're "a stranger".
        var _aknown = false;
        try { _aknown = !!this.apKnowsAlien(chosen); } catch (e0ak) {}
        this.sysSay('◈ The System feed flickers: "' + (_aknown ? per.name : 'A stranger') + ' has entered the game. The feed just got a lot more interesting."');
      }
      return chosen;
    },

    // Maybe an active alien LEAVES (they get bored, they die, they move on).
    apMaybeDeactivate: function (pid) {
      var active = this.apActive();
      var rec = active[pid];
      if (!rec) return;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      var per = this.apPersona(pid);

      // Rich ones stay longer (they can afford to). Broke ones leave sooner.
      var wealth = this.apWealthOf(pid);
      var maxStay = wealth === 'rich' ? 12 : wealth === 'comfortable' ? 8 : 5;
      var daysIn = day - rec.enteredDay;

      // Leave if: been too long, or random boredom (neutral especially)
      var bored = per && per.disposition === 'neutral' && Math.random() < 0.15;
      if (daysIn >= maxStay || bored) {
        delete active[pid];
        if (per && this.state.systemArrived && Math.random() < 0.5) {
          // KNOWLEDGE GATE (break-it 2026-10-10): sibling of the activation
          // leak — the exit announcement named the persona pre-reveal.
          var _dknown = false;
          try { _dknown = !!this.apKnowsAlien(pid); } catch (e0dk) {}
          this.sysSay('◈ "' + (_dknown ? per.name : 'A stranger') + ' has left the game. ' +
            (bored ? 'Said something about dinner reservations.' : 'The feed goes quiet.') + '"');
        }
      }
    },

    // apDeactivate(pid, why) -> true when they were here and are gone now.
    // apVillagerRetaliate has called this since 2026-10-13 and it never
    // existed: a village that drove a stranger off had them killing again
    // the next day (found 2026-12-23).
    apDeactivate: function (pid, why) {
      var active = this.apActive();
      if (!active[pid]) return false;
      delete active[pid];
      try { this.tele && this.tele('alien_left', { pid: pid, why: why || '' }); } catch (e) { console.warn('[alien] left', e); }
      return true;
    },

    // THE PLAYGROUND TICK: each active alien does something every day.
    // Called from apDailyTick.
    apPlaygroundTick: function () {
      if (!this.apEncounterEligible()) return;
      var active = this.apActive();
      var pids = Object.keys(active);
      if (!pids.length) {
        // No one active — maybe someone enters
        try { this.apMaybeActivate(); } catch (e) {}
        return;
      }

      for (var i = 0; i < pids.length; i++) {
        var pid = pids[i];
        try {
          // DEAD (break-it r12): a killed-then-active persona must never act
          // from beyond the grave. Release the slot; the dead don't raid.
          if (this.apIsDead(pid)) { delete active[pid]; continue; }
          // Each active alien acts (not every day — they're busy)
          if (Math.random() < 0.6) this.apPlaygroundAction(pid);
          // Maybe they leave
          this.apMaybeDeactivate(pid);
        } catch (e) {}
      }

      // Aliens may fight EACH OTHER (rare, dramatic)
      try { this.apPlaygroundDuel(); } catch (e) {}

      // Maybe someone new enters
      try { this.apMaybeActivate(); } catch (e) {}
    },

    // One active alien's daily off-screen action.
    apPlaygroundAction: function (pid) {
      var per = this.apPersona(pid);
      if (!per) return;
      if (this.apIsDead(pid)) return false; // corpses take no actions (break-it r12)
      if (!this.apFit(pid)) return false; // laid up, mending
      var active = this.apActive();
      var day = (this.state.scholar || {}).day || 1;
      if (active[pid]) active[pid].lastActionDay = day;

      var disp = per.disposition;
      var exp = this.apExperience(pid); // 'veteran' or 'rookie'

      // Choose an action (weighted by disposition and personality)
      var roll = Math.random();

      // VETERANS exploit mechanics. Rookies make mistakes.
      var isVeteran = (exp === 'veteran');

      if (disp === 'sadistic') {
        if (roll < 0.25) return this.apPlaygroundKill(pid, 'villager');
        if (roll < 0.40) return this.apPlaygroundKill(pid, 'monster');
        if (roll < 0.50) return this.apPlaygroundKill(pid, 'animal');
        if (roll < 0.65 && this.apIsArsonist(pid)) return this.apPlaygroundBurn(pid);
        if (roll < 0.80 && isVeteran) return this.apPlaygroundRaid(pid);
        return this.apPlaygroundKill(pid, 'monster'); // default: hunt
      } else if (disp === 'neutral') {
        if (roll < 0.20) return this.apPlaygroundKill(pid, 'monster'); // hunting
        if (roll < 0.30) return this.apPlaygroundKill(pid, 'animal'); // foraging/fun
        if (roll < 0.40 && isVeteran) return this.apPlaygroundRaid(pid); // opportunistic
        if (roll < 0.45 && !isVeteran) return this.apPlaygroundRookieMistake(pid); // Pip!
        return null; // neutral often just... watches
      } else if (disp === 'meddling') {
        // MEDDLING (2026-11-07): Quill never fights head-on — they re-file.
        // A raid IS a pantry "re-filed" into the river (veteran: knows the
        // mechanics). Otherwise Quill just... watches, and takes notes.
        if (roll < 0.4 && isVeteran) return this.apPlaygroundRaid(pid);
        return null; // taking notes
      } else if (disp === 'dutiful') {
        // DUTIFUL (2026-11-07): Kess serves warrants — a sentence carried
        // out (rare villager kill), or a confiscation (raid). Mostly the
        // Ledger is quiet, and so is Kess.
        if (roll < 0.15) return this.apPlaygroundKill(pid, 'villager');
        if (roll < 0.4 && isVeteran) return this.apPlaygroundRaid(pid);
        return null; // awaiting orders
      } else if (disp === 'raging') {
        // RAGING (2026-11-07): Howl is erratic violence with no plan — kills
        // whatever is nearest, villager or beast. No burning, no raiding:
        // Howl doesn't plan far enough ahead for arson or theft.
        if (roll < 0.3) return this.apPlaygroundKill(pid, 'villager');
        if (roll < 0.5) return this.apPlaygroundKill(pid, 'monster');
        if (roll < 0.65) return this.apPlaygroundKill(pid, 'animal');
        return this.apPlaygroundKill(pid, 'monster'); // default: hunt
      } else if (disp === 'spoiled') {
        // SPOILED (2026-11-07): Bibi hires someone to bother you — a raid
        // by Daddy's staff, who take the good stuff. Otherwise Bibi is
        // bored, and bored Bibi just watches (or leaves).
        if (roll < 0.25) return this.apPlaygroundRaid(pid);
        return null; // bored, watching
      } else {
        // Benevolent: they don't kill. They help, they warn, they watch.
        // Old Tam might hunt monsters (he's atoning, not passive)
        if (pid === 'old_tam' && roll < 0.3) return this.apPlaygroundKill(pid, 'monster');
        return null; // Wren stays hidden
      }
    },

    // Who's an arsonist? Sable always. Vex sometimes (spectacle).
    apIsArsonist: function (pid) {
      if (pid === 'countess_sable') return true;
      if (pid === 'vex_marlowe' && Math.random() < 0.4) return true;
      return false;
    },

    // Experience: most have played before. Pip is new.
    apExperience: function (pid) {
      var per = this.apPersona(pid);
      if (per && per.experience) return per.experience;
      // Default: veterans. Pip is the rookie.
      return (pid === 'pip_quindle') ? 'rookie' : 'veteran';
    },

    // Who a stranger can take off-screen: a resident (roster order) who is
    // out on one of the stranger's haunts on a day they are out
    // (apHaunts, apOutToday), alone there (no other resident on that
    // ground), and carrying no weapon (equipment.weaponBonusOf melee and
    // ranged both 0). Null when no one is.
    apPlaygroundPrey: function (pid, roster) {
      var day = (this.state.scholar || {}).day || 1;
      if (!this.apOutToday(pid, day)) return null;
      var haunts = this.apHaunts(pid) || [];
      var Sx = globalThis.Scattering || {}, items = (this.data && this.data.items) || [];
      for (var i = 0; i < roster.length; i++) {
        var rid = roster[i], node = null;
        try { node = this.npcNode ? this.npcNode(rid) : null; } catch (e) { console.warn('[alien] prey node', e); }
        if (!node || node.nx == null) continue;
        var onHaunt = haunts.some(function (h) { return h[0] === node.nx && h[1] === node.ny; });
        if (!onHaunt) continue;
        var others = [];
        try { others = (this.npcsOnNode ? this.npcsOnNode(node.nx, node.ny) : []).filter(function (x) { return x !== rid && roster.indexOf(x) >= 0; }); } catch (e) { console.warn('[alien] prey company', e); }
        if (others.length) continue;
        var armed = false;
        try {
          var p = (this.data.villagers || []).find(function (x) { return x.id === rid; }) || (this.data.background_survivors || []).find(function (x) { return x.id === rid; }) || this.vpOf(rid) || {};
          if (Sx.equipment && Sx.equipment.weaponBonusOf) armed = (Sx.equipment.weaponBonusOf(p, items, 'melee') || 0) + (Sx.equipment.weaponBonusOf(p, items, 'ranged') || 0) > 0;
        } catch (e) { console.warn('[alien] prey armed', e); }
        if (armed) continue;
        return rid;
      }
      return null;
    },

    // KILL: an active alien kills something off-screen.
    // SOMEONE MET A STRANGER AND LIVED (2026-12-24): they remember it, and it
    // goes round like any news, from them and from whoever stood there. What
    // they say is what they saw: a stranger. atHome: they walked home with it
    // while you were elsewhere, so it is told at first light too.
    apNearMiss: function (vid, sawIt, atHome) {
      try {
        var you = vid === this.villagerId;
        if (!you) {
          this.remember(vid, 'left_for_dead', 'I met a stranger and barely walked away', { sticky: true });
          if (atHome && this.nightNote) this.nightNote('word', this.displayName(vid) + ' met a stranger and barely walked away.');
        }
        var heard = (you ? [] : [vid]).concat((sawIt || []).filter(function (id) { return id !== vid; }));
        // Out there alone, nobody saw it but you.
        if (heard.length && this.seedGossip) this.seedGossip('near_miss', { who: you ? 'player' : vid }, heard, true);
      } catch (e) { console.warn('[alienPlayers] near miss', e); }
    },

    apPlaygroundKill: function (pid, target) {
      var per = this.apPersona(pid);
      if (!per) return false;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;

      if (target === 'villager') {
        // Kill a villager (not the player — that's a direct encounter)
        var v = this.state.village || {};
        var roster = (v.roster || []).filter(function (rid) {
          return rid !== this.villagerId && !(this.vpOf(rid) || {}).dead;
        }, this);
        if (!roster.length) return false;
        // Don't kill too often — max 1 villager per 5 days TOTAL (shared
        // cooldown, not per-alien; break-it 2026-10-10: the old comment said
        // "per alien" but the engine has always used one shared key).
        if (day - (ap.lastVillagerKillDay || -999) < 5) return false;

        // WHO IS OUT THERE (Steve 2026-12-17: "ver few things in this
        // should be 'dice3 driven"): the victim used to be any resident, by
        // a pick. Now it is someone alone on one of this stranger's haunts on
        // their day, with no weapon to hold them off (apPlaygroundPrey). No
        // one like that, no kill.
        var victim = this.apPlaygroundPrey(pid, roster);
        if (!victim) return false;
        var vp = this.vpOf(victim) || {};
        var vname = this.displayName ? this.displayName(victim) : (vp.name || 'a villager');

        // A REFUSAL OF DEATH IS ASKED FIRST (2026-12-24), as for any wound
        // taken out in the world (game.js hurtVillager): the stranger leaves
        // them for dead, and they walk home.
        try {
          if (this.standsAgain(victim, { was: (v.health || {})[victim], cause: 'alien', blow: true })) { ap.lastVillagerKillDay = day; this.apNearMiss(victim, [], true); return true; }
        } catch (e) { console.warn('[alienPlayers] refusal of death', e); }

        // Mark dead and register
        try {
          vp.dead = true;
          if (this.registerDeath) {
            this.registerDeath({ kind: 'person', villagerId: victim, name: vname, cause: 'alien', killerId: 'ap_' + pid });
          }
          // FALLEN RECORD (journey-scale r126): registerDeath makes the
          // corpse + grief + case, but village.fallen is pushed by each
          // death path separately — and this path never pushed it, so an
          // alien-murdered villager vanished from the village's own death
          // record while every other death is recorded there (r125 census:
          // tele-only 'alien' rows). Cause is 'a stranger', never 'alien':
          // the memorial roll renders the cause verbatim in the Codex
          // (fallen-memorial.js), and the canon says the death record
          // says 'a stranger', never 'an alien' (docs/ALIEN-PLAYERS.md).
          // The census already buckets 'a stranger' as alien
          // (deathcensus-analyze-20261110.js ALIEN_CAUSES). Mirrors the
          // betrayal.js ambush-murder push (journey-social r125).
          try {
            const v = this.state.village; v.fallen = v.fallen || [];
            v.fallen.push({ villagerId: victim, day: this.state.scholar.day,
              cause: 'a stranger', name: this.fallenName ? this.fallenName(victim) : vname });
          } catch (e2) { console.warn('[alienPlayers] fallen push failed', e2 && e2.message); }
          // PHANTOM EATER (break-it food 2026-10-09): the old code marked
          // dead but left them in the roster — villageEats kept feeding the
          // corpse (they ate AND produced). Every other death path pairs
          // registerDeath with removeVillager; this one does too.
          if (this.removeVillager) this.removeVillager(victim, 'killed');
        } catch (e) {}

        ap.lastVillagerKillDay = day;
        // Villagers react: fear, gossip
        try { this.apVillagerFear(pid, vname); } catch (e) {}
        // Villagers may fight back (Steve 2026-10-13)
        try { this.apVillagerRetaliate(pid, victim); } catch (e) {}

        // System feed reports it (if you have the feed)
        if (this.state.systemArrived && Math.random() < 0.7) {
          var known = this.apKnowsAlien(pid);
          var who = known ? per.name : 'a stranger';
          this.sysSay('◈ "' + vname + ' was found dead near the treeline. ' + who + ' was seen in the area. The village is terrified."');
        }
        return true;

      } else if (target === 'monster') {
        // Kill a monster (competing for the hunt, or clearing the board)
        // This is abstract — we don't track individual off-screen monsters,
        // but we report it and it affects the monster population feel
        if (this.state.systemArrived && Math.random() < 0.5) {
          var known2 = this.apKnowsAlien(pid);
          var who2 = known2 ? per.name : 'Someone';
          var msgs = [
            '◈ "' + who2 + ' just took down a monster near the ridge. Show-off."',
            '◈ "Another monster down. ' + who2 + ' is clearing the board."',
            '◈ "The feed shows ' + who2 + ' standing over a monster corpse. They\'re not even breathing hard."',
          ];
          this.sysSay(msgs[Math.floor(Math.random() * msgs.length)]);
        }
        return true;

      } else if (target === 'animal') {
        // Kill an animal (fun, resources, or accident)
        if (this.state.systemArrived && Math.random() < 0.3) {
          this.sysSay('◈ "Something\'s hunting the wildlife. The deer are nervous."');
        }
        return true;
      }
      return false;
    },

    // BURN: an arsonist burns part of the map.
    apPlaygroundBurn: function (pid) {
      var per = this.apPersona(pid);
      if (!per) return false;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;

      // Limit: max 1 burn per 7 days (balance) — recorded only when the burn
      // actually lands (break-it r4: a fizzled burn must not eat the cooldown).
      if (day - (ap.lastBurnDay || -999) < 7) return false;

      // Burn some tiles — mark them as burned in the detail
      // HONEST (break-it 2026-10-08 r4): burnedTiles was write-only — "the
      // next time the player visits, tiles are ash" never happened. Now the
      // burn scorches the current node's grid for real: tiles become rubble
      // (scavengeable ash). Arsonists torch the wild, not Haven.
      try {
        var s = this.state.scholar;
        s.burnedTiles = s.burnedTiles || {};
        var key = this.map.px + ',' + this.map.py;
        s.burnedTiles[key] = s.burnedTiles[key] || [];
        var tile = null;
        try { tile = this.tileAt ? this.tileAt(this.map.px, this.map.py) : null; } catch (e0b) {}
        if (tile && tile.type === 'haven') return false; // not Haven. Never Haven.
        // SWEEP FIRST (break-it alien r14 2026-10-11, sibling of the r10
        // apDousePlayerFire fix): expired-but-unswept fires still read 'fire'
        // on the grid. Without the sweep, the purge below removes an entry
        // whose flame was already gone and the burn announces "Your fire
        // dies in the burn" about a pit that burned down on its own — the
        // same copy-vs-engine class the douse path fixed. Sweep, then only
        // live fires can be named as lost.
        try { if (typeof this.sweepDeadFires === 'function') this.sweepDeadFires(); } catch (e0s) {}
        var bd = this.genDetail(this.map.px, this.map.py);
        var bpx = (s.mx == null ? 4 : s.mx), bpy = (s.my == null ? 4 : s.my);
        var want = 3 + Math.floor(Math.random() * 3), scorched = 0, btries = 0, burnedPlayerFire = false;
        while (scorched < want && btries++ < 80) {
          var bx = Math.floor(Math.random() * 9), by = Math.floor(Math.random() * 9);
          if (bx === bpx && by === bpy) continue;
          var bc = bd[by] && bd[by][bx];
          if (!bc || bc === 'rubble' || bc === 'tent' || bc === 'wall' || bc === 'water' || bc === 'lodge') continue;
          // BURN HONESTY (break-it camps 2026-10-11): a player fire caught in
          // the burn dies WITH its cell. The old code rubbled the grid cell
          // but left the tracked entry live — playerFireAt stayed true on
          // rubble, so "Feed the fire" was offered on ash and fuel was spent
          // into the void while hasCampfireNearby (grid-checked) said no
          // fire. Purge the entry (same class as destroyCell's smashed-fire
          // purge) and name the loss — no phantom fires, no split brain.
          if (bc === 'fire') {
            try {
              var bffs = this.state.fires || [];
              for (var bfi = bffs.length - 1; bfi >= 0; bfi--) {
                var bff = bffs[bfi];
                if (!bff.inside && bff.tx === this.map.px && bff.ty === this.map.py && bff.cx === bx && bff.cy === by) {
                  bffs.splice(bfi, 1);
                  burnedPlayerFire = true;
                }
              }
            } catch (e0c) {}
          }
          bd[by][bx] = 'rubble';
          s.burnedTiles[key].push({ mx: bx, my: by, day: day, by: pid });
          scorched++;
        }
        if (burnedPlayerFire) {
          this.say('Your fire dies in the burn — the cell is rubble now, the flame gone with it.');
        }
        if (scorched < 3) return false; // couldn't scorch: no burn, no cooldown
      } catch (e) {}
      ap.lastBurnDay = day;

      // Villagers are terrified
      try { this.apVillagerFear(pid, null, 'burn'); } catch (e) {}

      if (this.state.systemArrived) {
        var known = this.apKnowsAlien(pid);
        var who = known ? per.name : 'Someone';
        this.say('🔥 You smell smoke. A column rises from the treeline. ' + who + ' is burning the map. For fun. For the spectacle. Because they can.');
        this.sysSay('◈ "' + who + ' just torched the old camp area. The feed is eating it up. Sickos."');
      }
      return true;
    },

    // RAID: veterans exploit game mechanics they know.
    // Douse the player's nearest lit fire on the current tile: the grid cell
    // goes cold AND the tracked fire entry is removed, so hasCampfireNearby,
    // cooking, and fireLastsTillDawn all agree the fire is out. Returns true
    // when a fire was actually doused. (break-it 2026-10-08 r4: fire
    // sabotage used to write a write-only flag while the fire kept burning.)
    apDousePlayerFire: function () {
      // FIRE HONESTY (break-it camps R10 2026-10-10, sibling sweep): the old
      // scan took the nearest 'fire' CELL — map hearths, edge-blended wild
      // fires, and burned-out cells nobody swept yet all qualified. The raid
      // then announced "Your fire is out. Not burned down — doused." about a
      // hearth that was never yours, or a pit that burned down on its own —
      // the same copy-vs-engine class as breakCamp's cold-pit lie. Sweep
      // first, then take only the player's LIVE tracked fire; otherwise
      // refuse and the raid falls through to trust sabotage honestly.
      try {
        if (typeof this.sweepDeadFires === 'function') this.sweepDeadFires();
        var detail = this.genDetail(this.map.px, this.map.py);
        var s = this.state.scholar || {};
        var px = (s.mx == null ? 4 : s.mx), py = (s.my == null ? 4 : s.my);
        var bx = -1, by = -1, best = 1e9;
        for (var y = 0; y < 9; y++) {
          for (var x = 0; x < 9; x++) {
            if (detail[y] && detail[y][x] === 'fire') {
              var mine = false;
              try { mine = this.playerFireAt(x, y); } catch (e2) { mine = false; }
              if (!mine) continue;
              var d2 = Math.abs(x - px) + Math.abs(y - py);
              if (d2 < best) { best = d2; bx = x; by = y; }
            }
          }
        }
        if (bx < 0) return false;
        detail[by][bx] = 'dirt';
        var fires = this.state.fires || [];
        for (var i = fires.length - 1; i >= 0; i--) {
          var f = fires[i];
          if (f.tx === this.map.px && f.ty === this.map.py && f.cx === bx && f.cy === by) fires.splice(i, 1);
        }
        return true;
      } catch (e) { return false; }
    },

    apPlaygroundRaid: function (pid) {
      var per = this.apPersona(pid);
      if (!per) return false;
      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;

      // Limit: max 1 raid per 6 days
      if (day - (ap.lastRaidDay || -999) < 6) return false;

      var roll = Math.random();
      var didSomething = false;

      if (roll < 0.35) {
        // PANTRY RAID: they know about the pantry.
        // HONEST (break-it 2026-10-08 r4): the pantry is a LIST of food
        // items (game.js), not a kcal scalar — the old code read
        // v.pantry.kcal (always undefined), stole 0, and the raid was a
        // silent no-op. Now it takes real pieces off the pile.
        try {
          var v = this.state.village || {};
          v.pantry = v.pantry || [];
          var want = 500 + Math.floor(Math.random() * 500);
          var stolen = 0;
          for (var si = v.pantry.length - 1; si >= 0 && stolen < want; si--) {
            var pit = v.pantry[si];
            var pku = pit.kcalEach || 0, pun = pit.units || 1;
            if (!(pku > 0)) continue;
            // Take units, not whole pieces — a 12000-kcal slab doesn't vanish.
            var takeUnits = Math.min(pun, Math.ceil((want - stolen) / pku));
            stolen += takeUnits * pku;
            if (takeUnits >= pun) v.pantry.splice(si, 1);
            else pit.units = pun - takeUnits;
          }
          if (stolen > 0) {
            ap.lastRaidDay = day;
            didSomething = true;
            this.say('🥷 Your pantry is lighter (' + stolen + ' kcal gone). Someone knew exactly where it was. Someone who\'s played this game before.');
            if (this.state.systemArrived) {
              var known = this.apKnowsAlien(pid);
              this.sysSay('◈ "' + (known ? per.name : 'Someone') + ' just raided a pantry. Textbook. They\'ve done this before."');
            }
          }
        } catch (e) {}
      } else if (roll < 0.60) {
        // FIRE SABOTAGE: douse the player's fire — for real.
        // HONEST (break-it 2026-10-08 r4): the old branch wrote a write-only
        // s.fireSabotaged flag while the fire kept burning, and announced
        // "your fire is out" even with no fire lit. Now it douses the
        // nearest lit fire (grid cell + tracked fire); with no fire nearby
        // they poison trust instead of lying about it.
        var doused = false;
        try { doused = !!this.apDousePlayerFire(); } catch (e0f) { doused = false; }
        if (doused) {
          try {
            ap.lastRaidDay = day;
            didSomething = true;
            this.say('🔥 Your fire is out. Not burned down — doused. Deliberately. Someone knows that fire is life out here.');
          } catch (e) {}
        } else {
          roll = 0.99; // no fire to douse — fall through to trust sabotage
        }
      }
      if (roll >= 0.60) {
        // TRUST SABOTAGE: turn villagers against you
        // TRUST≠REP (break-it 2026-10-09, canon): gossip/rumors move REP
        // only, never trust. The old code wrote v.trust[target] -= 15
        // directly — an off-screen rumor campaign bypassing the entire
        // social resolver. Now it seeds a REAL rumor: the village's OPINION
        // of you sours (rep dims, which spread via spreadGossip), and trust
        // is untouched. The social damage is real — it just lands where
        // talk lands.
        try {
          var v2 = this.state.village || {};
          var roster = (v2.roster || []).filter(function (rid) {
            return rid !== this.villagerId && !(this.vpOf(rid) || {}).dead;
          }, this);
          if (roster.length) {
            var target = roster[Math.floor(Math.random() * roster.length)];
            if (typeof this.seedGossip === 'function') {
              this.seedGossip('alien_smear', { honest: -8, generous: -5, who: this.villagerId }, [target], true);
            }
            ap.lastRaidDay = day;
            didSomething = true;
            var tname = this.displayName ? this.displayName(target) : 'Someone';
            this.say('🗣️ ' + tname + ' is giving you strange looks. Someone\'s been talking. Someone who knows how trust works here.');
          }
        } catch (e) {}
      }
      return didSomething;
    },

    // ROOKIE MISTAKE: Pip does something newbie and charming.
    apPlaygroundRookieMistake: function (pid) {
      var per = this.apPersona(pid);
      if (!per || pid !== 'pip_quindle') return false;

      // KNOWLEDGE GATE (break-it 2026-10-09 r7): "alien currency" names the
      // alien truth on the System feed. Pre-reveal it's coins that chime
      // wrong — the joke lands either way.
      var _pipKnown = false;
      try { _pipKnown = !!this.apKnowsAlien('pip_quindle'); } catch (e0m) {}
      var mistakes = [
        '◈ "Pip just tried to pet a monster. It did not go well. Pip is fine. The monster is confused."',
        '◈ "Pip set up camp in a monster den. By accident. They\'re having a great time. The monster left."',
        '◈ "Pip tried to trade with a villager using ' + (_pipKnown ? 'alien currency' : 'coins that chime wrong') + '. The villager now thinks Pip is a god. Pip is delighted."',
        '◈ "Pip got lost. Again. The System had to give them directions. The feed is laughing WITH them, not at them. Mostly."',
      ];
      if (this.state.systemArrived && Math.random() < 0.6) {
        this.sysSay(mistakes[Math.floor(Math.random() * mistakes.length)]);
      }
      return true;
    },

    // DUEL: two active aliens encounter each other and fight.
    // Rare, dramatic, reported on the feed.
    apPlaygroundDuel: function () {
      var active = this.apActive();
      var pids = Object.keys(active);
      if (pids.length < 2) return false;
      if (Math.random() > 0.15) return false; // rare

      // Pick two
      var a = pids[Math.floor(Math.random() * pids.length)];
      var b = pids[Math.floor(Math.random() * pids.length)];
      if (a === b) return false;

      var pa = this.apPersona(a), pb = this.apPersona(b);
      if (!pa || !pb) return false;
      // DEAD (break-it r12): the dead don't duel.
      if (this.apIsDead(a) || this.apIsDead(b)) return false;

      var ap = this.apState();
      var day = (this.state.scholar || {}).day || 1;
      if (day - (ap.lastDuelDay || -999) < 10) return false; // max 1 per 10 days
      ap.lastDuelDay = day;

      // Faction check: are they aligned or rivals?
      var aligned = this.apFactionAligned(a, b);

      if (this.state.systemArrived) {
        var na = this.apKnowsAlien(a) ? pa.name : 'a stranger';
        var nb = this.apKnowsAlien(b) ? pb.name : 'another stranger';
        if (aligned) {
          this.sysSay('◈ "' + na + ' and ' + nb + ' were seen together. Coordinating. That\'s... not great for you."');
        } else {
          // They fight! One might get hurt, might leave
          var loser = Math.random() < 0.5 ? a : b;
          var winner = loser === a ? b : a;
          var pw = this.apPersona(winner), pl = this.apPersona(loser);

          this.sysSay('◈ "' + na + ' and ' + nb + ' just threw down. ' +
            (this.apKnowsAlien(winner) ? pw.name : 'One of them') + ' walked away. The other... didn\'t."');

          // Loser leaves the game (they lost, they're done)
          // Unless they're rich — rich ones come back
          // The body is gone. DEAD (break-it r12) unless the purse runs to
          // another: the rich can, a few times; the comfortable once.
          var lw = this.apWealthOf(loser);
          var _lm = this.apRec(loser);
          var bought = this.apBuyBody(loser);
          _lm.ends = (_lm.ends || []).concat([{ day: day, how: bought ? 'duel_lost' : 'killed', by: winner, hp: 0 }]).slice(-12);
          if (!bought) { _lm.dead = true; _lm.deadDay = day; }
          if (!bought || lw !== 'rich' || Math.random() < 0.5) {
            delete active[loser];
            if (this.state.systemArrived && Math.random() < 0.5) {
              // KNOWLEDGE GATE (break-it 2026-10-09 r7): the old line gated
              // the NAME but still said "aliens" to a player who never earned
              // the truth. The whole sentence follows the gate now.
              var _duelKnown = false;
              try { _duelKnown = !!this.apKnowsAlien(loser); } catch (e0d) {}
              this.sysSay('◈ "' + (_duelKnown ? pl.name : 'The loser') + ' has left the game. ' + (_duelKnown ? 'Even aliens have limits.' : 'Even they have limits.') + ' Well, some of them."');
            }
          }
        }
      }
      return true;
    },

    // FACTION ALIGNMENT: are two aliens inclined to team up?
    // Sadistic coordinate (loosely). Benevolent warn each other.
    // Neutral goes with whoever benefits them. But alliances are fragile.
    apFactionAligned: function (pidA, pidB) {
      var pa = this.apPersona(pidA), pb = this.apPersona(pidB);
      if (!pa || !pb) return false;

      var da = pa.disposition, db = pb.disposition;

      // Same disposition: likely aligned (but not guaranteed)
      if (da === db) {
        // Sadistic alliances are fragile — 70% aligned, 30% they turn
        if (da === 'sadistic') return Math.random() < 0.7;
        // Benevolent are solid — 90% aligned
        if (da === 'benevolent') return Math.random() < 0.9;
        // Neutral: 50/50, depends on mood
        return Math.random() < 0.5;
      }

      // Sadistic + Neutral: neutral might join for profit (40%)
      if ((da === 'sadistic' && db === 'neutral') || (da === 'neutral' && db === 'sadistic')) {
        return Math.random() < 0.4;
      }

      // Benevolent + Neutral: neutral might help for goodwill (30%)
      if ((da === 'benevolent' && db === 'neutral') || (da === 'neutral' && db === 'benevolent')) {
        return Math.random() < 0.3;
      }

      // NEW DISPOSITIONS (2026-11-07, alien expansion): every pair involving
      // meddling / dutiful / raging / spoiled gets an explicit rule here, so
      // none of them silently inherits the sadistic+benevolent "never" below.
      // Meddling works with anyone briefly (files their paperwork too);
      // dutiful works with anyone procedural; raging aligns with almost no
      // one; spoiled buys alignment where money works. Pairs not listed here
      // (raging + neutral/benevolent/dutiful/spoiled, spoiled + raging) are
      // never aligned — stated, not defaulted.
      var _pair = function (a, b) { return (da === a && db === b) || (da === b && db === a); };
      if (_pair('meddling', 'neutral') || _pair('meddling', 'sadistic') || _pair('meddling', 'dutiful') || _pair('meddling', 'spoiled')) {
        return Math.random() < 0.4;
      }
      if (_pair('meddling', 'benevolent') || _pair('meddling', 'raging')) {
        return Math.random() < 0.15;
      }
      if (_pair('dutiful', 'neutral') || _pair('dutiful', 'spoiled')) {
        return Math.random() < 0.4;
      }
      if (_pair('dutiful', 'sadistic')) {
        return Math.random() < 0.3;
      }
      if (_pair('dutiful', 'benevolent')) {
        return Math.random() < 0.5;
      }
      if (_pair('raging', 'sadistic')) {
        return Math.random() < 0.2;
      }
      if (_pair('spoiled', 'neutral')) {
        return Math.random() < 0.5;
      }
      if (_pair('spoiled', 'sadistic')) {
        return Math.random() < 0.4;
      }
      if (_pair('spoiled', 'benevolent')) {
        return Math.random() < 0.1;
      }

      // Sadistic + Benevolent: NEVER aligned. They're enemies.
      // (Also: raging + neutral/benevolent/dutiful/spoiled, and spoiled +
      // raging — never, per the explicit block above.)
      return false;
    },

    // VILLAGER FEAR: villagers react to alien activity.
    apVillagerFear: function (pid, victimName, kind) {
      var per = this.apPersona(pid);
      if (!per) return;
      var v = this.state.village || {};
      var roster = (v.roster || []).filter(function (rid) {
        return rid !== this.villagerId && !(this.vpOf(rid) || {}).dead;
      }, this);

      // Everyone's fear goes up
      for (var i = 0; i < roster.length; i++) {
        var rid = roster[i];
        try {
          var needs = this.npcNeeds ? this.npcNeeds(rid) : null;
          if (needs) needs.fear = Math.min(100, (needs.fear || 0) + 20);
        } catch (e) {}
      }

      // They talk about it (gossip)
      if (victimName && Math.random() < 0.6) {
        var known = this.apKnowsAlien(pid);
        var who = known ? per.name : 'that stranger';
        this.say('😨 The village is whispering. "' + victimName + ' is dead. ' + who + ' did it. We\'re not safe."');
      } else if (kind === 'burn' && Math.random() < 0.6) {
        this.say('😨 "Did you see the fire? They\'re burning everything. What do they WANT?" The village huddles closer to the fire.');
      }
    },

    // ============ VILLAGER RETALIATION (Steve 2026-10-13) ============
    // When an alien kills a villager, the village doesn't just cower.
    // Nearby villagers may engage the alien in combat via fieldFight.
    // This makes alien predation risky, not free.
    apVillagerRetaliate: function (pid, victimId) {
      try {
        var v = this.state.village || {};
        var roster = (v.roster || []).filter(function (rid) {
          return rid !== this.villagerId && rid !== victimId && !(this.vpOf(rid) || {}).dead;
        }, this);
        if (roster.length < 2) return; // Need at least 2 to even consider it

        // Who's brave enough? Bold/intense temperaments, or those with high bravery.
        // Groups are braver than individuals.
        var brave = [];
        for (var i = 0; i < roster.length; i++) {
          var rid = roster[i];
          var t = this.npcTemper ? this.npcTemper(rid) : 'steady';
          var bravery = 0;
          if (t === 'bold') bravery += 30;
          else if (t === 'intense') bravery += 20;
          else if (t === 'prickly') bravery += 10;
          // Fear reduces bravery
          try {
            var needs = this.npcNeeds ? this.npcNeeds(rid) : null;
            if (needs) bravery -= (needs.fear || 0) * 0.5;
          } catch (e) {}
          // Group courage: more villagers present = braver
          bravery += Math.min(20, roster.length * 3);
          if (bravery >= 25 && Math.random() < (bravery / 100)) brave.push(rid);
        }

        if (!brave.length) return;

        var per = this.apPersona(pid);
        var aname = per ? per.name : 'the stranger';
        var bnames = brave.map(function (id) {
          return this.displayName ? this.displayName(id) : 'a villager';
        }, this).join(', ');

        this.say('⚔️ ' + bnames + ' grab weapons and go after ' + aname + '! The village fights back!');

        // Build the alien fighter and run fieldFight for the bravest villager
        // (with others as allies)
        var fighter = null;
        try {
          if (this.apBuildFighter) fighter = this.apBuildFighter(pid, 4, 4);
        } catch (e) {}
        if (!fighter) return;

        var leader = brave[0];
        var allies = brave.length - 1;
        var rec = null;
        try {
          if (this.fieldFight) {
            // Convert alien fighter to mdef format for fieldFight
            var mdef = {
              id: 'alien_' + pid,
              name: aname,
              alienPid: pid, // a look in this fight reads them too (apStareRead)
              attack: { name: 'alien strike', damage: [10, 16] },
              // The body they wear, with what it is missing. Field fights
              // use every beast's own health; until 2026-12-26 a stranger
              // stood in them with 20, and one villager killed any of them.
              hp: [fighter.hp, fighter.maxHp],
              speed: 4,
              wave: 2,
            };
            rec = this.fieldFight(leader, mdef, { name: aname, hp: fighter.hp, maxHp: fighter.maxHp }, { allies: allies, allyVids: brave.slice(1) });
          }
        } catch (e2) {}

        if (rec) {
          // Felled in the field they get away with what they have left, or
          // leave that body and buy the next (backup bodies per canon).
          var drove = rec.outcome === 'vKill' || rec.outcome === 'mFlee';
          this.apLeave(pid, drove ? 'driven_off' : 'fought_off', leader, rec.outcome === 'vKill' ? 0.1 : (rec.mHpLeft || 0) / fighter.maxHp);
          if (rec.outcome === 'vKill' || rec.outcome === 'mFlee') {
            this.say('🎉 They drove ' + aname + ' off! The village cheers — they fought back and won.');
            // Alien retreats, doesn't die (backup bodies per canon)
            this.apDeactivate(pid, 'driven off by villagers');
          } else {
            this.say('💔 ' + aname + ' fought them off. The village mourns — bravery wasn\'t enough this time.');
          }
        }
      } catch (e) { console.warn('[alien] retaliate', e); }
    },

    // ============ ALIEN ARMOR TRANSITION (Steve 2026-10-07) ============
    // Alien beam weapons vs human armor = nearly instant lethal.
    // Alien armor = resistant. (2026-10-14, Steve: the old 'bonded sentimental
    // vest blocks beams' line "was never a rule" — removed; no keepsake has
    // armor in data, so it never fired.)
    // Until you have a full set, every alien encounter is tremendous risk.
    //
    // The three concepts stay separate:
    // - MONSTER TIERS (wave 1/2/veterans) = how hard the monster is
    // - LOOT TIERS (1-4) = how strong the item is
    // - BEAM RESISTANCE = whether your gear stops alien beam weapons
    // Beam resistance is its own axis. It doesn't care about waves or tiers.

    // apBeamResistPieces: count beam-resistant pieces the player is wearing.
    // One source: alien armor (armor.beamResist:true in items.json) — grown,
    // not made — EQUIPPED in head/torso/legs/hands/shoes. Weapons and
    // accessories never count.
    // Full-body sets count per covered slot (head+torso+legs+shoes = 4).
    // Optional holder is the actual target; omission keeps the player readout.
    // Returns array of {slot, itemId, source:'alien'}.
    apBeamResistPieces: function (holder) {
      var pieces = [];
      try {
        var s = holder === undefined ? (this.state.scholar || {}) : (holder || {});
        var equipped = s.equipped || {};
        // Armor slots only. 'feet' kept as legacy alias for old saves.
        var slots = ['head', 'torso', 'legs', 'hands', 'shoes', 'feet'];
        for (var i = 0; i < slots.length; i++) {
          var slot = slots[i];
          var item = equipped[slot];
          if (!item) continue;
          if (typeof item === 'object' && item.units != null && !(item.units > 0)) continue;
          var itemId = typeof item === 'string' ? item : item.itemId || item.id;
          if (!itemId) continue;
          var def = null;
          try {
            var items = this.data.items || [];
            for (var j = 0; j < items.length; j++) {
              if (items[j].id === itemId) { def = items[j]; break; }
            }
          } catch (e) {}
          if (!def) continue;
          // Full-body set on torso: counts per covered slot.
          var isFS = false;
          try {
            if (typeof S !== 'undefined' && S.equipment && S.equipment.isFullSet(itemId, def)) isFS = true;
          } catch (e) {}
          // Source 1: alien armor
          if (def.armor && def.armor.beamResist) {
            if (isFS && slot === 'torso') {
              // Riot-gear-style full set: one piece per covered body slot.
              var covered = ['head', 'torso', 'legs', 'shoes'];
              for (var c = 0; c < covered.length; c++) {
                pieces.push({ slot: covered[c], itemId: itemId, source: 'alien' });
              }
            } else {
              pieces.push({ slot: slot, itemId: itemId, source: 'alien' });
            }
            continue;
          }
        }
      } catch (e) {}
      return pieces;
    },

    // apBeamResistLevel: none (0), partial (1-2), substantial (3-4), full (5+).
    // 5 armor slots; a full set on torso counts per covered slot, so 5 is the
    // practical max. Only EQUIPPED armor counts (break-it 2026-10-10: the old
    // comment claimed bonded keepsakes in inventory could push beyond 5 —
    // the engine only scans equipped slots, so the comment was the lie).
    apBeamResistLevel: function () {
      var n = this.apBeamResistPieces().length;
      if (n <= 0) return 'none';
      if (n <= 2) return 'partial';
      if (n <= 4) return 'substantial';
      return 'full';
    },

    // apBeamResistText: player-facing resistance readout.
    // The player should KNOW when they're not ready.
    apBeamResistText: function () {
      var level = this.apBeamResistLevel();
      var pieces = this.apBeamResistPieces();
      if (level === 'none') {
        return '⚠ BEAM VULNERABILITY: CRITICAL — no resistant gear. Alien beam weapons will nearly kill you outright.';
      } else if (level === 'partial') {
        return '⚠ Beam resistance: PARTIAL (' + pieces.length + '/5). You might survive a glancing hit. You will not survive a second.';
      } else if (level === 'substantial') {
        return '◈ Beam resistance: SUBSTANTIAL (' + pieces.length + '/5). You can take a hit. Don\'t get cocky.';
      }
      return '◈ Beam resistance: FULL (' + pieces.length + '). You can stand against beam weapons. Still a hard fight.';
    },

    // apReadinessCheck: spawn gating. Don't spawn alien players until the
    // player has at least a slight chance with a party.
    // Factors: party size, threat rating, day, System integration.
    // Returns { ready: bool, score, reasons[] }.
    apReadinessCheck: function () {
      var reasons = [];
      var score = 0;
      try {
        var s = this.state.scholar || {};
        var day = s.day || 1;
        // Party: each ally is 25 points (Steve: "slight chance with a party")
        var party = (this.state.party || []).length;
        score += party * 25;
        if (party >= 2) reasons.push(party + ' allies at your side');
        else reasons.push('only ' + party + ' ' + (party === 1 ? 'ally' : 'allies') + ' (need 2+)');
        // Threat rating: existing system, gear + stats + party + performance
        var threat = 0;
        try { threat = this.threatRating() || 0; } catch (e) {}
        score += Math.min(threat, 100);
        if (threat >= 60) reasons.push('threat rating ' + threat + ' (solid)');
        else reasons.push('threat rating ' + threat + ' (need 60+)');
        // Day: day 30+ is a bonus, not a gate (break-it 2026-10-09: the old
        // comment claimed "no aliens before day 30" but the formula never
        // enforced it — a strong early player scores 100+ without it).
        if (day >= 30) { score += 25; reasons.push('day ' + day + ' (seasoned)'); }
        else reasons.push('day ' + day + ' (young — needs allies and threat to compensate)');
        // System integration: must have arrived (already gated, but count it)
        var sysInt = this.state.systemIntegration || 0;
        if (sysInt >= 1) { score += 25; }
        // Beam resistance: having ANY resistant gear is a big plus
        var resistPieces = this.apBeamResistPieces().length;
        score += resistPieces * 15;
        if (resistPieces > 0) reasons.push(resistPieces + ' beam-resistant ' + (resistPieces === 1 ? 'piece' : 'pieces'));
      } catch (e) {}
      // Threshold: 100. A day-30 player with 2 allies (50), threat 60 (60),
      // day bonus (25) = 135. Ready. A solo day-10 player = ~30. Not ready.
      var ready = score >= 100;
      return { ready: ready, score: Math.round(score), reasons: reasons };
    },

    // apBeamHit: alien beam weapon damage resolution.
    // Called from the tbDamage wrap when damageType is 'alien_beam'.
    // Normal armor does NOTHING. Only beam-resistant gear helps.
    // 0 pieces: nearly instant lethal (90-110% of max HP).
    // Each piece multiplies damage by 0.7. Full set (5): ~17% — hard but fair.
    apBeamHit: function (targetKey, dmg, sourceLabel, opts) {
      var s = this.state.scholar || {};
      // Engine keys the player fighter as 'p'; 'player' is the module's
      // display convention. Resolve the fighter with the engine key so beam
      // damage actually lands — tbFighter('player') is undefined and beams
      // used to announce then silently whiff (Steve 2026-10-08).
      var engineKey = (targetKey === 'player') ? 'p' : targetKey;
      var t = this.tbFighter(engineKey);
      if (!t || !t.alive || !(t.hp > 0)) return 0;
      var player = t.kind === 'player';
      var maxHp = t.maxHp || (player ? s.maxHp : null) || 100;
      var holder = player ? s : (!t._echoed && t.villagerId ? this.getPerson(t.villagerId) : t);
      var pieces = this.apBeamResistPieces(holder);
      var n = pieces.length;
      // (The most it can do is apBeamMost, below.)
      // Base beam damage: devastating. This is the "oh shit" weapon.
      var base = Math.round(maxHp * (0.9 + Math.random() * 0.2));
      // Each resistant piece multiplies by 0.7
      var mult = Math.pow(0.7, n);
      var final = Math.max(1, Math.round(base * mult));
      // THE "OH SHIT" MOMENT: first beam hit with no resistance.
      // The game tells you, clearly: your armor will not save you from this.
      if (player && n === 0 && !s._beamHorrorSeen) {
        s._beamHorrorSeen = true;
        this.say('💀 The beam doesn\'t care about your armor. It goes through like it isn\'t there.');
        // KNOWLEDGE GATE (break-it 2026-10-09 r7): "alien armor" names the
        // alien truth. Pre-reveal the lesson is wordless: their armor stops
        // it, yours doesn't. (The raise above already gates "The stranger" /
        // "a beam weapon" the same way.)
        var _beamKnown = false;
        try { _beamKnown = !!((opts && opts.pid) && this.apKnowsAlien(opts.pid)); } catch (e0b) {}
        this.say('💀 Your ' + this.apArmorName() + ' might as well be paper. ' + (_beamKnown ? 'You need alien armor — or something you love enough to resonate.' : 'Whatever they\'re wearing stops this. Yours doesn\'t.'));
        this.say('💀 THIS IS NOT A FAIR FIGHT. Run, or find resistant gear.');
        try { this.drama('beamHorror', s.mx, s.my); } catch (e) {}
      } else if (player && n > 0 && n < 5 && !s._beamPartialSeen) {
        s._beamPartialSeen = true;
        this.say('◈ Your resistant gear flares — ' + n + ' ' + (n === 1 ? 'piece' : 'pieces') + ' catching the beam. It helps. It\'s not enough for a second hit.');
      } else if (player && n >= 5 && !s._beamFullSeen) {
        s._beamFullSeen = true;
        this.say('◈ Your full resistant set sings — the beam breaks across it like water on stone. You can fight them now. It\'s still going to hurt.');
      }
      // Apply the damage via the normal path (bypassing armor since we
      // already calculated final — damage is applied directly below).
      // DEAD CODE (break-it 2026-10-10): an orphaned flag object used to be
      // built here and marked "beam final", but nothing ever read it — the
      // tbDamage wrap's matching branch was removed (break-it 2026-10-08)
      // and apBeamHit never re-enters tbDamage.
      // AUDIO (break-it 2026-10-09): the beam DISCHARGES here — the resolve
      // sounds like any machine beam (droneBeam via the impact dispatcher),
      // whether or not the target is still standing to take it. Was: the
      // game's most devastating attack played nothing.
      try { this.audioEvent('impact', { pattern: 'beam' }); } catch (e) {}
      try {
        if (t && t.alive) {
          final = this.wornDamage(player ? this.villagerId : t.villagerId, final, { scene: 'tactical', body: t });
          // FROM FULL, ALIVE (review 2026-12-17: 8 of 11 stranger kills
          // came from 90+ HP): a beam that finds the bearer whole leaves
          // them standing on BEAM_FLOOR of their health. A fight, a hard
          // one: the next beam, or a blow, still kills.
          var hp0 = (t.hp || maxHp);
          if (player && final > 0 && hp0 >= maxHp * 0.9) {
            var floorHp = Math.max(1, Math.round(maxHp * BEAM_FLOOR));
            if (hp0 - final < floorHp) {
              final = Math.max(0, hp0 - floorHp);
              this.say('💀 It should have killed you. Something in you refuses — you are still on your feet, barely.');
            }
          }
          t.hp = Math.max(0, hp0 - final);
          if (player) s.health = t.hp;
          var who = player ? 'You take' : (t.name || 'They take');
          this.say('🔆 ' + who + ' ' + final + ' beam damage' + (n > 0 ? ' (' + n + ' resistant ' + (n === 1 ? 'piece' : 'pieces') + ' absorbing)' : ' (no resistance)') + ' — ' + sourceLabel + '.');
          // ONE ROUTE TO DEATH (w6, 2026-12-24: two people holding Molt and
          // Ember Heart died to a beam and nothing asked). A beam used to do
          // its own killing here; it now asks and falls the way any blow does
          // (game.js tbWouldFall, tbPersonFalls). The bearer's own refusals
          // are asked in tbEndCheck, as after any blow.
          this.tbWouldFall(t);
          if (t.hp <= 0 && !this.tbPersonFalls(t, { cause: 'alien_beam' })) t.alive = false;
          this.tbSyncHumanHealth(t);
          if (!t.alive) this.trig('onKill', { actor: (opts && opts.by) || null, target: t, amount: final, label: sourceLabel });
        }
      } catch (e) { console.warn('apBeamHit damage', e && e.message); return 0; }
      return final;
    },

    // ---------- strangers met in the place (standoff.js) ----------
    // Review 2026-12-17: a stranger used to step out of the treeline
    // straight into a fight, no standoff, no way to leave, hide or talk.
    // Now they are seen coming: they stand on this place's own 9x9 and the
    // standoff's choices (into cover, back off, close in, lie low, go on,
    // fight) answer them, plus talk. What they do comes from who they are
    // and what they can see (Steve 2026-12-17: "ver few things in this
    // should be 'dice3 driven"):
    //   - hunters (sadistic, raging, or a persona tracking you) come
    //     straight at you while they can see you, and go where they last
    //     saw you when they cannot; four turns without you and they give up;
    //   - everyone else watches from three or four paces; after
    //     STRANGER_WATCH turns watching you they have made up their mind and
    //     come; out of their sight three turns, they leave;
    //   - beside you, a hunter starts the fight;
    //   - talking turns away anyone who is not cruel, if you have never
    //     beaten them; the cruel smile and keep coming.
    apStrangerIntent: function (pid) {
      var per = this.apPersona(pid) || {};
      var s = this.state.scholar || {};
      if (per.disposition === 'sadistic' || per.disposition === 'raging') return 'hunt';
      if (s.flags && s.flags.trackedBy === pid) return 'hunt';
      return 'watch';
    },

    // Seen coming: they stand where they can see you, four to six paces
    // off, the farthest such square (the edge they came from).
    strangerSight: function (pid) {
      if (!this.apPersona(pid) || this.apIsDead(pid)) return false;
      var s = this.state.scholar || {};
      var px = s.mx == null ? 4 : s.mx, py = s.my == null ? 4 : s.my;
      var detail = this.genDetail(this.map.px, this.map.py);
      var best = null, bestKey = -1;
      for (var y = 0; y <= 8; y++) for (var x = 0; x <= 8; x++) {
        var d = Math.max(Math.abs(x - px), Math.abs(y - py));
        if (d < 4 || d > 6) continue;
        var c = detail[y] && detail[y][x];
        if (!c || this.cellProps(c).blocks || c === 'door') continue;
        var sees = false;
        try { sees = this.canSee(x, y, px, py); } catch (e) { console.warn('[stranger] sight', e); }
        var key = (sees ? 100 : 0) + d * 10 + (x === 0 || y === 0 || x === 8 || y === 8 ? 1 : 0);
        if (key > bestKey) { bestKey = key; best = { x: x, y: y }; }
      }
      if (!best) return false;
      var intent = this.apStrangerIntent(pid);
      this.state.strangerNear = { pid: pid, tx: this.map.px, ty: this.map.py, mx: best.x, my: best.y,
        intent: intent, lastSeen: { x: px, y: py }, lost: 0, watched: 0, day: s.day || 1 };
      var known = false;
      try { known = !!this.apKnowsAlien(pid); } catch (e) { console.warn('[stranger] knows', e); }
      var per = this.apPersona(pid) || {};
      this.say('👤 ' + (known ? per.name : 'A figure') + ' at the edge of the clearing, ' + Math.max(Math.abs(best.x - px), Math.abs(best.y - py)) + ' paces off. Human-shaped. But something\'s wrong.');
      var back = this.apReturnLook(pid);
      var spent = this.apSpentLine(pid);
      if (spent) { back = '"' + spent + '"'; this.apSpeak(pid, spent); }
      // One line, since the phone shows the last one said.
      var scope = this.apHasGear && this.apHasGear({ alienTech: this.apAlienTech(pid) }, 'trophy_scope');
      this.say((back ? back + ' ' : '') + (intent === 'hunt' ? 'They have seen you, and they are coming.' : 'They have seen you. They stand and watch.')
        + (scope ? ' Glass glints at one eye. Cover will not get you the first blow.' : ''));
      try { this.apState().lastHuntDay[pid] = s.day || 1; } catch (e) { console.warn('[stranger] hunt day', e); }
      return true;
    },

    // The stranger on this place, in the standoff's shape: {m, mdef}.
    strangerHere: function () {
      var n = this.state.strangerNear;
      if (!n) return null;
      if (n.tx !== this.map.px || n.ty !== this.map.py || this.apIsDead(n.pid)) { this.state.strangerNear = null; return null; }
      if (this.inCombat && this.inCombat()) return null;
      var per = this.apPersona(n.pid) || {};
      // A hunter who carries a beam: turning to go in their sight is when
      // they raise it (standoff.js leaveOf).
      var armed = false;
      try { armed = n.intent === 'hunt' && !!this.apHasBeam(n.pid) && !this.strangerKeeps(); } catch (eB) { console.warn('[stranger] armed', eB); }
      var m = { id: 'stranger', stranger: true, pid: n.pid, mx: n.mx, my: n.my,
        stance: n.intent === 'hunt' ? 'hunting' : 'curious', noticed: true, raised: !!n.raised, armed: armed };
      var mdef = { id: 'stranger', follows: n.intent === 'hunt', speed: 4, stance: m.stance, person: per.disposition || 'neutral' };
      return { m: m, mdef: mdef };
    },

    strangerName: function () {
      var n = this.state.strangerNear;
      if (!n) return 'a stranger';
      var known = false;
      try { known = !!this.apKnowsAlien(n.pid); } catch (e) { console.warn('[stranger] knows', e); }
      return known ? ((this.apPersona(n.pid) || {}).name || 'a stranger') : 'a stranger';
    },

    // The beam is kept for its moment on the place as in the fight (minds.js
    // apBeamKept): '' when they would raise it at you as you are now, else
    // the line that shows they are not.
    strangerKeeps: function () {
      var n = this.state.strangerNear, s = this.state.scholar || {};
      if (!n || !this.apBeamKept) return '';
      var who = this.strangerName().replace(/^a /, 'The ');
      return this.apBeamKept({ alienPid: n.pid, name: who, abilities: this.apAbilityKit(n.pid) },
        { kind: 'player', key: 'p', hp: s.health, maxHp: this.maxHealth(), statuses: s.statuses || [] });
    },

    // Their turn, after each of yours (monsterTurn's wrap below): step by
    // step, from what they can see.
    strangerTurn: function () {
      var n = this.state.strangerNear;
      if (!n || (this.inCombat && this.inCombat()) || !this.strangerHere()) return;
      var s = this.state.scholar || {};
      var px = s.mx == null ? 4 : s.mx, py = s.my == null ? 4 : s.my;
      var sees = true;
      try { sees = this.canSee(n.mx, n.my, px, py); } catch (e) { console.warn('[stranger] sight', e); }
      var d = Math.max(Math.abs(px - n.mx), Math.abs(py - n.my));
      var self = this;
      var step = function (tx, ty, away) {
        var detail = self.genDetail(self.map.px, self.map.py);
        var bx = n.mx, by = n.my, bd = away ? -1 : 99;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          var x = n.mx + dx, y = n.my + dy;
          if (x < 0 || y < 0 || x > 8 || y > 8 || (x === px && y === py)) continue;
          var c = detail[y] && detail[y][x];
          if (!c || self.cellProps(c).blocks) continue;
          var nd = Math.max(Math.abs(tx - x), Math.abs(ty - y));
          if (away ? nd > bd : nd < bd) { bd = nd; bx = x; by = y; }
        }
        n.mx = bx; n.my = by;
      };
      if (sees) {
        n.lastSeen = { x: px, y: py }; n.lost = 0;
        if (n.intent === 'watch') {
          n.watched = (n.watched || 0) + 1;
          if (n.watched >= STRANGER_WATCH) {
            n.intent = 'hunt';
            this.say('👤 The stranger has made up their mind. They come at you.');
          } else if (d > 4) step(px, py, false);
          else if (d < 3) step(px, py, true);
          return;
        }
        var who = this.strangerName().replace(/^a /, 'The ');
        // Raised last turn, and you are still in their line: it fires, and
        // the fight is on from where you both stand.
        if (n.raised) {
          this.say('🔆 ' + who + ' fires down the line at you.');
          this.strangerFight({ fire: true });
          return;
        }
        // Pulling away from a hunter who carries a beam, in their sight (you
        // gained ground on them, or you are at the edge to slip out): they
        // stop and raise it. Seen, so it can be answered: get out of their
        // line, behind something solid, before their next turn.
        var edge = px === 0 || py === 0 || px === 8 || py === 8;
        var away = n.lastD != null && d > n.lastD;
        var beam = false;
        try { beam = !!this.apHasBeam(n.pid); } catch (eB) { console.warn('[stranger] beam', eB); }
        if (d > 1 && beam && (away || edge)) {
          var kept = this.strangerKeeps();
          if (!kept) {
            n.lastD = d;
            this.strangerRaise();
            return;
          }
          // Seen once, and they come on.
          if (n.kept !== kept) { n.kept = kept; this.say(kept); }
        }
        if (d > 1) step(px, py, false);
        d = Math.max(Math.abs(px - n.mx), Math.abs(py - n.my));
        n.lastD = d;
        if (d <= 1) {
          this.say('👤 ' + who + ' is on you.');
          this.strangerFight({});
        }
        return;
      }
      n.lost = (n.lost || 0) + 1;
      if (n.raised) {
        n.raised = false;
        this.say('👤 They lower the weapon. They have lost their line on you.');
      }
      if (n.intent === 'hunt') {
        if (n.lastSeen) step(n.lastSeen.x, n.lastSeen.y, false);
        if (n.lost >= 4) { this.say('👤 The stranger loses you, and is gone into the trees.'); this.state.strangerNear = null; }
      } else if (n.lost >= 3) {
        this.say('👤 The stranger stops watching for you, and leaves.');
        this.state.strangerNear = null;
      }
    },

    // Raise the beam at you, seen (strangerTurn when you pull away;
    // standoff.js when you turn to leave in their sight).
    strangerRaise: function () {
      var n = this.state.strangerNear;
      if (!n || n.raised) return false;
      n.raised = true;
      var who = this.strangerName().replace(/^a /, 'The ');
      this.say('🔆 ' + who + ' stops, raises ' + this.apBeamName(n.pid) + ' and points it at you. (It fires on their next turn: get out of their line, behind something solid.)');
      try { this.audioEvent('telegraph', { pattern: 'beam', urgency: 1 }); } catch (eA) { console.warn('[stranger] beam audio', eA); }
      return true;
    },

    // The fight, from where they and you stand.
    strangerFight: function (opts) {
      var n = this.state.strangerNear;
      if (!n) return false;
      this.state.strangerNear = null;
      var ok = this.apStartEncounter(n.pid, { at: { mx: n.mx, my: n.my }, unaware: !!(opts && opts.unaware), met: true });
      // Their beam was up and you stayed in its line: it goes off as the
      // fight opens (apFireBeam: the lane decides who it finds; apBeamHit
      // keeps its floor for someone at full strength).
      if (ok && n.raised && !(opts && opts.unaware)) {
        try {
          var f = this.tbfight, me = this.tbFighter && this.tbFighter('p');
          var al = f && !f.over ? f.fighters.find(function (x) { return x && x.alienPid === n.pid; }) : null;
          if (al && me) {
            al.telegraph = { kind: 'apBeam', pid: n.pid, beamName: this.apBeamName(n.pid), aim: { x: me.mx, y: me.my }, aimKey: 'p',
              cells: this.tbBeamCells(al.mx, al.my, me.mx, me.my).cells, attackName: this.apBeamName(n.pid), turnsLeft: 0, seen: true };
            f._beamCooldown = 3;
            // It goes off as the fight opens, so it is their opening: not a blow
            // more before you have had a turn (the others act after this call).
            if (f.order.indexOf(al.key) < f.order.indexOf('p')) al.openingSpent = true;
            this.apFireBeam(al);
          }
        } catch (e) { console.warn('[stranger] fire', e); }
      }
      return ok;
    },

    // Talk, from where you stand. Who they are decides, not a die.
    strangerTalk: function () {
      var n = this.state.strangerNear;
      if (!n) return { ok: false };
      var per = this.apPersona(n.pid) || {};
      var rec = (this.apState().met || {})[n.pid] || {};
      var cruel = per.disposition === 'sadistic' || per.disposition === 'raging';
      var beaten = rec.lastOutcome === 'won' || rec.lastOutcome === 'killed';
      if (cruel || beaten) {
        // PAID TO LEAVE (C38; Steve's pick 2026-12-28: "Settle a hostile talk
        // with goods at Haggle's price, the crowd counted."): a holder of the
        // Crowd Favorite + Haggle pairing ends it here instead.
        var paid = this.strangerPaidToLeave(n);
        if (paid) return { ok: true, turned: true, paid: paid };
        this.say('💬 You call out. ' + (cruel ? 'They smile, and keep coming. Talk is the part they skip.' : 'They remember the last time. They keep coming.'));
        n.intent = 'hunt';
        return { ok: true, turned: false };
      }
      this.say('💬 You call out to them. They answer — the words are ordinary, the timing is wrong. They lower their hands, watch you a moment longer, and leave.');
      this.state.strangerNear = null;
      return { ok: true, turned: true };
    },

    // strangerPaidToLeave(n) -> kcal paid, or 0. PAID TO LEAVE through Crowd
    // Favorite + Haggle (C38; Steve's pick 2026-12-28: "Settle a hostile talk
    // with goods at Haggle's price, the crowd counted."). Neither half acts
    // on the board, so this pairing pays off in the talk: the price is the
    // System's own for sending a foe back (Bribe's Pay Off), at Haggle's
    // price (trade.price_mult), divided by the watching crowd as Crowd
    // Favorite counts it (buildarounds socialMult). Paid in trade goods as a
    // trader is paid, pantry first, then the pack; short, nothing is taken.
    // strangerPaidToLeaveOffer(n) -> {price, base, crowd} or null: what a
    // holder would offer, if their stores cover it; nothing is taken. The
    // Talk choice shows it before you press (C38; a price shown before it
    // is paid, as an ability's is).
    strangerPaidToLeaveOffer: function (n) {
      try {
        var s = this.state.scholar || {};
        if (!n || (s.activeSynergies || []).indexOf('paid_to_leave') < 0) return null;
        if (!this.hasAbility('crowd_favorite') || !this.hasAbility('haggle')) return null;
        var bribe = (this.data.abilities || []).find(function (a) { return a.id === 'bribe'; }) || {};
        var act = (bribe.actions || []).find(function (a) { return a.id === 'pay_off'; }) || {};
        var base = (act.cost || {}).kcal || 0;
        if (!(base > 0)) return null;
        var BA = (globalThis.Scattering || {}).buildarounds;
        var crowd = BA && BA.socialMult ? Math.max(1, BA.socialMult(this) || 1) : 1;
        var price = Math.max(1, Math.round(this.modTarget('trade.price_mult', base, {}) / crowd));
        var stock = function (items) { return (items || []).reduce(function (t, i) { return t + ((i && i.kcalEach > 0 && i.units > 0) ? i.kcalEach * i.units : 0); }, 0); };
        var pack = (s.inventory || []).filter(function (i) { return i && !i.bonded && !i.bookId; });
        if (stock((this.state.village || {}).pantry) + stock(pack) < price) return null;
        return { price: price, base: base, crowd: crowd };
      } catch (e) { console.warn('[stranger] paid offer', e); return null; }
    },

    strangerPaidToLeave: function (n) {
      try {
        var s = this.state.scholar || {};
        var offer = this.strangerPaidToLeaveOffer(n);
        if (!offer) return 0;
        var price = offer.price, base = offer.base, crowd = offer.crowd;
        var fromPantry = this._evTakePantryKcal(price);
        var fromPack = fromPantry < price ? this._evTakePlayerFoodKcal(price - fromPantry) : 0;
        if (fromPantry + fromPack < price) {
          if (fromPantry > 0) { try { this.stockPantry(fromPantry, 'Goods taken back'); } catch (eR) { console.warn('[stranger] paid refund', eR); } }
          return 0;
        }
        var fans = s.fans || 0;
        var given = fromPantry + fromPack; // food goes in whole pieces, as a trader is paid
        this.say('💬 You call out, and hold up what you have. ' + price + ' kcal of goods, a price you name and they take' + (given > price ? ' (' + given + ' in whole pieces)' : '') + '.' + (fans ? ' People are watching who know your face; nobody wants to be the one who robbed you in front of them.' : '') + ' They take it, and go.');
        this.state.strangerNear = null;
        try { this.tele('paid_to_leave', { kcal: price, base: base, crowd: crowd }); } catch (eT) { console.warn('[stranger] paid tele', eT); }
        return price;
      } catch (e) { console.warn('[stranger] paid to leave', e); return 0; }
    },

    // apArmorName: what the player is currently wearing (for the horror text).
    apArmorName: function () {
      try {
        var s = this.state.scholar || {};
        var eq = (s.equipped || {}).torso;
        if (eq) {
          var def = null;
          var items = this.data.items || [];
          var id = eq.itemId || eq.id;
          for (var i = 0; i < items.length; i++) {
            if (items[i].id === id) { def = items[i]; break; }
          }
          if (def) return def.name.toLowerCase();
        }
      } catch (e) {}
      return 'armor';
    },

    // apMaybeBeamAttack: called when an alien fighter attacks. Chance to use
    // beam weapon instead of normal attack. Rich/sadistic ones use it more.
    // Who fields a beam weapon? Everyone but Old Tam (he fights fair).
    // Shared by apMaybeBeamAttack (firing) and apStartEncounter (readiness
    // warning) — one source of truth, not two hardcoded lists.
    apHasBeam: function (pid) {
      return this.apIsCombat(pid) && pid !== 'old_tam';
    },

    // apStasisFieldLive: is a stasis field active in the current fight?
    // HONEST (break-it 2026-10-08): Rax's Stasis Field promises "Prevents
    // fleeing. You leave when Rax says you leave." — the barrier exit had no
    // stasis check, so fleeing worked fine. This scans the live fight for a
    // hostile fielding the tech (base or upgraded id). Returns the persona
    // id (for knowledge-gated messaging) or false.
    apStasisFieldLive: function () {
      try {
        var f = this.tbfight;
        if (!f || f.over || !f.fighters) return false;
        for (var i = 0; i < f.fighters.length; i++) {
          var m = f.fighters[i];
          if (!m || m.kind !== 'hostile' || !m.alive || m.fled || !m.alienPid) continue;
          var tech = m.alienTech || [];
          for (var t = 0; t < tech.length; t++) {
            var id = tech[t] && tech[t].id;
            if (id === 'stasis_field' || id === 'stasis_field_plus') return m.alienPid;
          }
        }
      } catch (e) {}
      return false;
    },

    // apMaybeBeamAttack(fighter, target): the alien's own turn decides
    // whether to RAISE the beam. The raise is its own turn (Steve: "It
    // should be a fight. A hard one." / "contests are to be played, not as
    // RNG."): the weapon comes up and points down a lane at its target,
    // and fires on the alien's NEXT turn (apFireBeam). Between the two the
    // target can answer it: step out of the lane, get something solid
    // between you (beam-blocking ground stops it, as it stops the deer's),
    // or leave. Review 2026-12-17: the raise and the hit used to land on
    // the same turn, and the bearer's top killer (29 of 74 deaths) gave no
    // answer at all. Returns true when the beam was raised.
    apMaybeBeamAttack: function (fighter, target) {
      try {
        if (!fighter || !fighter.alienPid) return false;
        var pid = fighter.alienPid;
        var per = this.apPersona(pid);
        if (!per) return false;
        // SINGLE SOURCE OF TRUTH (break-it 2026-10-08): apHasBeam decides
        // who fields a beam weapon — not a second hardcoded list. Old Tam
        // fights fair: no beam, ever.
        if (!this.apHasBeam(pid)) return false;
        // Cooldown ticks on the alien's own turn: max one beam per ~3 rounds.
        var f = this.tbfight;
        if (f && f._beamCooldown > 0) { f._beamCooldown--; return false; }
        // Beam weapons are for the player (the bearer): the lane points at
        // you, whoever else the alien was closing on. An ally who stands
        // in that lane when it fires takes it instead.
        var t = (this.tbFighter && this.tbFighter('p')) || target;
        if (!t || !t.alive) return false;
        // WHO THEY ARE, NOT A DIE (Steve 2026-12-17: "ver few things in
        // this should be 'dice3 driven"): apBeamWhy says whether this
        // person raises it now, from their nature and the fight.
        var why = this.apBeamWhy(fighter, t);
        if (!why) return false;
        // WHAT THEY WANT IT FOR (lead 2026-12-24): each of the cruel ones
        // keeps it for their own moment (minds.js apBeamKept), and shows it.
        var kept = this.apBeamKept ? this.apBeamKept(fighter, t) : '';
        if (kept) {
          fighter._apKept = fighter._apKept || {};
          if (!fighter._apKept[kept]) { fighter._apKept[kept] = true; this.say(kept); }
          return false;
        }
        if (f) f._beamCooldown = 3;
        var beamName = this.apBeamName(pid);
        var lane = this.tbBeamCells(fighter.mx, fighter.my, t.mx, t.my).cells;
        fighter.telegraph = { kind: 'apBeam', pid: pid, beamName: beamName, aim: { x: t.mx, y: t.my }, aimKey: t.key,
          cells: lane, attackName: beamName, turnsLeft: 1, seen: true };
        var _known = false;
        try { _known = !!this.apKnowsAlien(pid); } catch (e0k) { console.warn('[alien] knows', e0k); }
        var _who = _known ? per.name : 'The stranger';
        var at = t.kind === 'player' ? 'you' : (t.name || 'one of yours');
        this.say('🔆 ' + _who + ' raises ' + beamName + ' and points it at ' + at + '. The air tastes like copper. (It fires on their next turn: get out of its line, or behind something solid.)');
        // AUDIO (break-it 2026-10-09): the raise is the telegraph.
        try { this.audioEvent('telegraph', { pattern: 'beam', urgency: 1 }); } catch (e) { console.warn('[alien] beam audio', e); }
        return true;
      } catch (e) { console.warn('[alien] beam raise', e); return false; }
    },

    // apBeamWhy(fighter, t): does this person raise the beam at t now, and
    // why. Never a roll. They need a line to t (nothing solid between, and
    // in sight: get behind cover and there is nothing to raise it at).
    // Then who they are and the fight decide:
    //   - enraged (hurt and rich, apWealthStance): always;
    //   - sadistic and raging people want you to see it: whenever they can;
    //   - everyone else uses it when the fight turns serious: hurt below
    //     60%, or the fight has gone on (their 4th turn or later), or one of
    //     theirs has fallen.
    // Returns '' (no) or a short reason, for the raise line and tests.
    apBeamWhy: function (fighter, t) {
      try {
        if (!fighter || !t || !t.alive) return '';
        var lane = this.tbBeamCells(fighter.mx, fighter.my, t.mx, t.my).cells;
        var reaches = this.fighterInCells ? this.fighterInCells(t, new Set(lane.map(function (c) { return c.cx + ',' + c.cy; })))
          : lane.some(function (c) { return c.cx === t.mx && c.cy === t.my; });
        if (!reaches) return '';
        if (this.canSee && !this.canSee(fighter.mx, fighter.my, t.mx, t.my)) return '';
        var per = this.apPersona(fighter.alienPid) || {};
        if (fighter._enraged) return 'enraged';
        if (per.disposition === 'sadistic' || per.disposition === 'raging') return 'cruel';
        if (fighter.maxHp && fighter.hp < fighter.maxHp * 0.6) return 'hurt';
        if ((fighter.apTurns || 0) >= 4) return 'long';
        var f = this.tbfight;
        var fallen = f && (f.fighters || []).some(function (o) { return o && o.kind === 'hostile' && o !== fighter && (!o.alive || o.fled); });
        if (fallen) return 'fallen';
        return '';
      } catch (e) { console.warn('[alien] beam why', e); return ''; }
    },

    // The most a beam can do to them as they stand (apBeamHit's own sum).
    apBeamMost: function (t) {
      if (!t) return 0;
      var player = t.kind === 'player';
      var holder = player ? this.state.scholar : (!t._echoed && t.villagerId ? this.getPerson(t.villagerId) : t);
      return Math.round((t.maxHp || 100) * 1.1 * Math.pow(0.7, this.apBeamResistPieces(holder).length));
    },

    // The beam's name, as far as you know who holds it.
    apBeamName: function (pid) {
      var per = this.apPersona(pid) || {};
      var beamNames = {
        'vex_marlowe': 'Vex\'s phase lance',
        'countess_sable': 'Sable\'s dread beam',
        'rax_dentist': 'Rax\'s nerve scalpel',
        'pip_quindle': 'Pip\'s tourist zapper (it\'s set to "stun"! mostly)',
        'sarge': 'Sarge\'s service beam',
        'dr_fenwick': 'Fenwick\'s specimen beam',
        'quill': 'Quill\'s ledger beam',
        'kess': 'Kess\'s warrant beam',
        'howl': 'Howl\'s raw beam',
        'bibi': 'Bibi\'s daddy-bought beam',
      };
      // KNOWLEDGE GATE (break-it 2026-10-09): pre-reveal the fighter is a
      // "Stranger"; the weapon is "a beam weapon".
      var _known = false;
      try { _known = !!this.apKnowsAlien(pid); } catch (e0k) { console.warn('[alien] knows', e0k); }
      return _known ? (beamNames[pid] || (per.name + '\'s beam weapon')) : 'a beam weapon';
    },

    // apFireBeam(fighter): the raised beam fires down the lane it pointed
    // at, from where the alien stands now. Beam-blocking ground stops it
    // (tbBeamCells), and so does anything it cannot see past; the first
    // person in the lane takes it (apBeamHit). Someone who stepped out of
    // the lane, or got behind cover, is not hit.
    apFireBeam: function (fighter) {
      var tg = fighter && fighter.telegraph;
      if (!tg || tg.kind !== 'apBeam') return null;
      fighter.telegraph = null;
      var f = this.tbfight;
      if (!f || f.over) return null;
      var mName = fighter.name || 'The stranger';
      var lane = this.tbBeamCells(fighter.mx, fighter.my, tg.aim.x, tg.aim.y).cells;
      var hit = null;
      for (var i = 0; i < lane.length && !hit; i++) {
        var c = lane[i];
        try { if (this.canSee && !this.canSee(fighter.mx, fighter.my, c.cx, c.cy)) break; } catch (eS) { console.warn('[alien] beam sight', eS); }
        for (var j = 0; j < f.fighters.length; j++) {
          var o = f.fighters[j];
          if (!o || !o.alive || o.fled || o.key === fighter.key) continue;
          var foe = false;
          try { foe = S.combat.isFoe(fighter, o); } catch (eF) { console.warn('[alien] beam foe', eF); }
          if (!foe) continue;
          if (this.fighterInCells ? this.fighterInCells(o, new Set([c.cx + ',' + c.cy])) : (o.mx === c.cx && o.my === c.cy)) { hit = o; break; }
        }
      }
      try { this.audioEvent('impact', { pattern: 'beam' }); } catch (eA) { console.warn('[alien] beam audio', eA); }
      if (!hit) {
        var aimed = tg.aimKey === 'p' ? 'where you stood' : 'where they aimed';
        this.say('🔆 ' + mName + ' fires — the beam scorches a line through ' + aimed + ' and finds no one.');
        return { hit: null, dmg: 0 };
      }
      // Nearly down since it was raised: one who spares them lowers it (minds.js apSpares).
      var spared = this.apSpares ? this.apSpares(fighter, hit) : '';
      if (spared) { this.say(spared); return { hit: null, dmg: 0, spared: hit.key }; }
      var dmg = this.apBeamHit(hit.key === 'p' ? 'player' : hit.key, 0, tg.beamName || 'a beam weapon', { damageType: 'alien_beam', pid: tg.pid, by: fighter.key });
      return { hit: hit.key, dmg: dmg };
    },
  };

  Object.assign(G, methods);

  // A stranger met on a place is named, in accounts and lines, as far as
  // you know them (journeys.js tells 'met' with the standoff's mid).
  var _mdnAp = G.monsterDisplayName;
  if (typeof _mdnAp === 'function') {
    G.monsterDisplayName = function (mid) {
      if (mid === 'stranger') return 'a stranger';
      return _mdnAp.apply(this, arguments);
    };
  }

  // The stranger answers your steps the way a monster does: monsterTurn
  // runs on every microMove, lie-low wait and tick of the world.
  var _monsterTurnAp = G.monsterTurn;
  if (typeof _monsterTurnAp === 'function') {
    G.monsterTurn = function () {
      var r = _monsterTurnAp.apply(this, arguments);
      try { this.strangerTurn(); } catch (e) { console.warn('[stranger] turn', e); }
      return r;
    };
  }

  // ============ WRAPS (chain-safe) ============
  (function attach() {
    // Alien-player encounters: separate from monster combat.
    // After combat ends, check if it was an alien-player fight and record it.
    var _tbEnd = G.tbEnd;
    G.tbEnd = function (result) {
      var alienPid = null, alienKilled = false, alienHow = null, alienLeft = 1;
      var near = [], sawIt = [];
      try {
        if (this.tbfight && this.tbfight.fighters) {
          for (var i = 0; i < this.tbfight.fighters.length; i++) {
            var f = this.tbfight.fighters[i];
            if (f.kind === 'hostile' && f.alienPid) {
              alienPid = f.alienPid;
              // KILLED vs FLED (break-it 2026-10-09): a broke persona that
              // retreats ends the fight 'won' (encounters.js tbEndCheck treats
              // a fled hostile as defeated) — but there is no body to strip.
              // Armor salvage is kill-only.
              if (!f.alive) alienKilled = true;
              alienHow = !f.alive ? 'killed' : f._end ? f._end : f.fled ? (f._wantsRetreat || f._stance === 'retreating' ? 'broke_off' : 'walked') : null;
              alienLeft = f.maxHp ? f.hp / f.maxHp : 1;
              break;
            }
          }
        }
        // Also check the alien encounter state
        if (!alienPid && this.state.alienEncounter && this.state.alienEncounter.pid) {
          alienPid = this.state.alienEncounter.pid;
        }
      } catch (e) {}
      try {
        if (alienPid && this.tbfight && this.tbfight.fighters) {
          var ours = this.tbfight.fighters.filter(function (o) { return o.alive && (o.kind === 'player' || (o.kind === 'villager' && o.villagerId)); });
          sawIt = ours.filter(function (o) { return o.kind === 'villager'; }).map(function (o) { return o.villagerId; });
          near = ours.filter(function (o) { return o._nearMiss; }).map(function (o) { return o.kind === 'player' ? G.villagerId : o.villagerId; });
        }
      } catch (e) { console.warn('[alienPlayers] who nearly fell', e); }
      var r = _tbEnd ? _tbEnd.apply(this, arguments) : undefined;
      try {
        for (var nm = 0; nm < near.length; nm++) this.apNearMiss(near[nm], sawIt);
      } catch (e) { console.warn('[alienPlayers] near miss told', e); }
      try {
        if (alienPid) {
          // A fight that ended quietly is not one you ran from, and one that
          // drove them off is one you won ('calmed' and 'routed' both used to
          // be booed as fleeing).
          var outcome = (result === 'won' || result === 'routed') ? 'won' : result === 'lost' ? 'lost' : result === 'calmed' ? 'parted' : 'fled';
          this.apOnCombatEnd(alienPid, outcome, { killed: alienKilled, how: outcome === 'won' ? alienHow : null, left: alienLeft });
          // Clear the encounter state
          if (this.state.alienEncounter) delete this.state.alienEncounter;
        }
        // GROUP CHAIN (Steve 2026-10-08): when a group encounter's current
        // fight is WON, the next persona steps in — the old fight is over
        // (tbfight.over=true, so startAlienCombat's inCombat guard passes
        // and the new fight replaces the corpse). Fleeing or losing
        // disperses the group: no ambush on a retreat, no fight after death.
        var grp = this.state.alienGroup;
        if (grp && grp.pids && alienPid) {
          delete this.state.alienGroup; // consume first — no re-entry loops
          var gi = grp.pids.indexOf(alienPid);
          var nextPid = gi >= 0 ? grp.pids[gi + 1] : null;
          if (nextPid && outcome === 'won') {
            // HONEST (break-it 2026-10-10 r11): the old code announced "the
            // next one steps out" BEFORE the chained start confirmed — a
            // refused or throwing start left the line hanging over an empty
            // treeline. Announce only on a real chain; the dispersal is
            // named honestly when nobody comes.
            var chained = false;
            try { chained = !!this.apStartEncounter(nextPid); } catch (e2) { chained = false; }
            if (chained) {
              this.say('👥 The next one steps out of the treeline. No rest. No mercy.');
              this.state.alienGroup = { pids: grp.pids, current: gi + 1 };
            } else {
              this.say('👥 The others melt back into the treeline. The moment passes.');
            }
          }
          // else: group done, fled, or lost — the moment passes.
        }
      } catch (e) {}
      return r;
    };

    // Alien taunts: hook into the turn if a hostile alien fighter acts.
    var _tbAfter = G.tbAfterPlayerAction;
    if (_tbAfter) {
      G.tbAfterPlayerAction = function () {
        var r = _tbAfter.apply(this, arguments);
        try {
          if (this.tbfight && this.tbfight.fighters) {
            for (var i = 0; i < this.tbfight.fighters.length; i++) {
              var f = this.tbfight.fighters[i];
              if (f.kind === 'hostile' && f.alienPid && f.alive) {
                var pid = f.alienPid;
                // WEALTH STANCE: check if their tactical situation changed
                // (broke ones start thinking about retreat, rich ones enrage)
                try { this.apApplyWealthStance(pid, f); } catch (e) {}
                // SITUATIONAL CHATTER: winning/losing/banter based on HP
                try {
                  var s = this.state.scholar || {};
                  var pRatio = (s.hp || 100) / (s.maxHp || 100);
                  var fRatio = (f.hp || 1) / (f.maxHp || 1);
                  if (fRatio > 0.7 && pRatio < 0.4) {
                    this.apCombatChatter(pid, 'winning', f, pRatio);
                  } else if (fRatio < 0.4 && pRatio > 0.6) {
                    this.apCombatChatter(pid, 'losing', f, pRatio);
                  } else {
                    // Random banter or legacy taunt
                    if (Math.random() < 0.5) this.apCombatChatter(pid, 'banter', f, pRatio);
                    else this.apPilotTaunt(pid);
                  }
                } catch (e) {}
                break;
              }
            }
          }
        } catch (e) {}
        return r;
      };
    }

    // Daily off-screen tick
    var _endDay = G.endDay;
    G.endDay = function () {
      var r = _endDay ? _endDay.apply(this, arguments) : undefined;
      try { this.apDailyTick(); } catch (e) {}
      return r;
    };

    // Contest interference: alien players rig, save, and sway contests.
    // WIRED (Steve 2026-10-08): contests.js _contestVerdict calls
    // apContestInterference(ac) directly and applies winMod/deathSave.
    // The old self-wrap here is REMOVED — it would double-fire the
    // interference (double messages, double RNG, double limits).

    // STASIS FIELD (break-it 2026-10-08): Rax's tech "prevents fleeing. You
    // leave when Rax says you leave." While a live hostile fields a stasis
    // field, the barrier exit is consumed with a stasis message — no 50%
    // break roll, no travel, the fight continues. Chain-safe: delegates to
    // the original tbBarrierExit otherwise.
    var _tbBarrierExit = G.tbBarrierExit;
    G.tbBarrierExit = function (dx, dy) {
      try {
        var _stasisPid = this.apStasisFieldLive && this.apStasisFieldLive();
        if (_stasisPid) {
          var f = this.tbfight;
          if (f && !f.over && this.tbIsPlayerTurn && this.tbIsPlayerTurn()) {
            // KNOWLEDGE GATE (break-it 2026-10-08): pre-reveal the field's
            // owner is unnamed — saying "Rax" would leak the alien truth
            // through the block message.
            var _known = false, _pn = null;
            try { _known = this.apKnowsAlien(_stasisPid); } catch (e0k) {}
            try { _pn = this.apPersona(_stasisPid); } catch (e0p) {}
            if (_known && _pn) {
              this.say('🛑 The air goes still — ' + _pn.name + '\u2019s stasis field catches the barrier and HOLDS it. You can\'t push through. You leave when ' + _pn.name + ' says you leave.');
            } else {
              this.say('🛑 The air goes still — a stasis field catches the barrier and HOLDS it. Someone out there doesn\'t want you leaving. You can\'t push through.');
            }
            try { this.audioEvent('stasisBlock'); } catch (e0s) {}
            return true; // consumed: no flee, no travel, fight continues
          }
        }
      } catch (e) {}
      return _tbBarrierExit ? _tbBarrierExit.apply(this, arguments) : false;
    };

    // ============ ARMOR TRANSITION WRAPS (Steve 2026-10-07) ============

    // 1. READINESS GATE: don't spawn alien players until the player has
    // at least a slight chance with a party.
    var _apEligible = G.apEncounterEligible;
    G.apEncounterEligible = function () {
      try {
        if (_apEligible && !_apEligible.apply(this, arguments)) return false;
        var check = this.apReadinessCheck ? this.apReadinessCheck() : { ready: true };
        if (!check.ready) return false;
        return true;
      } catch (e) { return false; }
    };

    // 2. BEAM DAMAGE INTERCEPT: alien_beam damage type bypasses normal armor.
    // Only beam-resistant gear (alien armor) reduces it.
    // VETERAN PLATE (break-it 2026-10-08): Sarge's tech "reduces all damage
    // by 2" was pure copy — no reduction existed in the damage path. Applied
    // here, on the target fighter's alien tech (base or upgraded id).
    // DEAD CODE (break-it 2026-10-08): the old "beam final" opts branch below
    // is removed — apBeamHit applies beam damage directly and never re-enters
    // tbDamage, so no caller could ever set that flag.
    var _tbDamage = G.tbDamage;
    G.tbDamage = function (targetKey, dmg, sourceLabel, sourceKey, opts) {
      try {
        if (opts && opts.damageType === 'alien_beam') {
          // Route through the beam resolver (handles resistance + horror beat)
          if (this.apBeamHit) return this.apBeamHit(targetKey, dmg, sourceLabel, opts);
        }
      } catch (e) {}
      try {
        var vf = this.tbFighter ? this.tbFighter(targetKey) : null;
        if (vf && vf.alienPid && vf.alive && !vf.fled) {
          var vtech = vf.alienTech || [];
          for (var vi = 0; vi < vtech.length; vi++) {
            var vid = vtech[vi] && vtech[vi].id;
            if (vid === 'veteran_plate' || vid === 'veteran_plate_plus') {
              if (typeof dmg === 'number' && isFinite(dmg)) dmg = Math.max(1, Math.round(dmg) - 2);
              break;
            }
          }
        }
      } catch (e2) {}
      return _tbDamage ? _tbDamage.call(this, targetKey, dmg, sourceLabel, sourceKey, opts) : undefined;
    };

    // 3. BEAM ATTACKS IN COMBAT (break-it 2026-10-09): the beam roll lives in
    // tbAlienTurn (encounters.js) — it REPLACES the alien's strike, per the
    // design. The old second tbAfterPlayerAction wrap here fired the beam
    // AFTER the alien's normal turn (a free bonus attack, contradicting the
    // "replaces their normal attack" design) — removed, and the cooldown
    // tick moved into apMaybeBeamAttack with the roll.

  })();
})(typeof window !== 'undefined' ? window : global);
