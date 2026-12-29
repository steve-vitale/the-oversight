// @ontology
// system: hierarchy
// description: Inter-village hierarchy. Villages have relationships, rivalries, trade.
// provides:
//   - hierarchyState()
//   - linkWith(vid, other)
//   - knowsVillage(v)
//   - linkStanding(a, b)
//   - breakLink(a, b)
//   - judgeLink(a, b)
//   - proposeLink(a, b)
//   - answerCounter(how)
//   - silenceWaitOut(day) -> silence is an answer, an agent decision of 2026-12-26: the System's favour, a link's demand, defence call, trade call and covenant challenge, and a counter-offer wait fireWaitDays from the evening the player could first have seen them at Haven (heard), then silence is taken as the refusal, at exactly what refusing costs (the answer's own path, its words replaced by one silence line, said only if the player is at Haven); a card from an older save closes quietly
//   - silenceCards() -> [{card, kind, refuse, line}]: the cards that wait for an answer and how silence answers each
//   - proposeCovenant(vid)
//   - proposeTrade(vid)
//   - raidVillage(vid)
//   - answerRaid(how)
//   - covenantCrisis(linkId, why)
//   - answerCovenantCrisis(linkId, how)
//   - answerDefenseCall(linkId, how)
//   - answerTradeCall(linkId, how)
//   - drawLeaguePool(kcal)
//   - leaguePool()
//   - _leaguePoolRate()
//   - refuseTheScale()
//   - answerDemand(a, b)
//   - payTribute(a, b)
//   - callInArrears(linkId)
//   - forgiveArrears(linkId)
//   - tendLink(linkId)
//   - primaryDemand(linkId, why)
//   - proveWorth(linkId, vid, mag)
//   - successionCrisis(linkId)
//   - answerRenegotiation(linkId, how)
//   - _renegotiationTick()
//   - renegotiateLink(linkId)
//   - bidForPrimacy(linkId)
//   - villageLinks(villageId)
//   - representative()
//   - _availableRepresentative()
//   - hierarchyDaily()
//   - linkTick(a, b)
//   - onLeaderDeath(vid)
//   - theirLeaderDied(linkId)
//   - stageFirstAccord(link)
//   - answerAccord(how)
//   - deliverVillageRumors()
//   - kingdomEndingEligible()
//   - scaleRank()
//   - polityOf(villageId)
//   - _havenPolity()
//   - _belongPolity()
//   - _covenantPolity()
//   - _tradePolity()
//   - _peerLinks(kind)
//   - _linkOther(link, id)
//   - foreignPolities()
//   - _foreignPolitySim()
//   - stirRegion(kind, note)
//   - _foreignEyes(contestName, outcome)
//   - _checkNational()
//   - stageNationalBeat(polity)
//   - _courtWaitingVoice()
//   - _charterRoadVoice()
//   - _charterVoiceLine(speaker, peerName, bonds, day, peerId)
//   - _trustRemindWatch()
//   - answerNationalChoice(how)
//   - _repName(rep)
//   - _checkGlobal()
//   - stageGlobalBeat(v)
//   - answerGlobalChoice(how)
//   - polityNews()
//   - worldFeed()
//   - _nudgeOpinion(villageId, delta, why)
// rules:
//   - courtship_moves_opinion: studying a village's codex (+3, once), coming back to their fire a week or more apart (+2 per visit, to 15) and deeds the region hears (+2 per contest win) raise its opinion of Haven; the counter-offer band (35-54, judgeLink base 38) fires when the score lands there — struggling villages score below it, and the decline lines now say the climb aloud (codex +3 / wins +2 / time +1wk) instead of staying silent. "Join them" is not a climb verb: joining is leaving Haven, which ends proposing standing. Old slights fade +1/week (linkTick), so a shut door re-opens. A declined proposal banks courtshipDeclined — climb verbs ('codex'/'broadcast'/'aid'/'gift') land +1 harder for the next 28 days ("they're watching"); the decline names the single most relevant unbanked verb. (code: hierarchy.js)
//   - polity_links_must_be_seasoned: a link counts toward a polity only when the relationship is real — 30+ days old (ONE SEASON: 1 season = 30 days, Steve 2026-10-11) AND trust 40+ (formed at 30; tending required). Conquered links need the season, not the trust. BELONG's gates are unchanged (trust 50, arrears 0, 14 days). Three cold covenant accepts in three days is a pact, not a nation. (code: hierarchy.js)
//   - peer_binding_needs_courtship: covenant/trade proposals require opinion 10+ — knowsVillage alone no longer unlocks polity-level proposals. Below the bar the binding is refused before judgment, honestly, with no -5 (a prerequisite, not an ask). (code: hierarchy.js)
//   - seasons_are_said_aloud: when the third bond/subordinate forms but the polity doesn't qualify on maturity, one honest line says why ("bonds aren't seasons") — said once at formation, never ticked daily. (code: hierarchy.js)
//   - the_gesture_is_not_the_dawn: the first accord gesture stages at link formation, but the Regional Dawn (networkLive) waits until a bond is 21+ days old — three weeks of knowing them. Regional before ~day 25 is impossible. networkLiveDay tracks the Dawn for the rung gate. (code: hierarchy.js)
//   - one_rung_per_season: national cannot stage until Haven has been regional for a full season (networkLiveDay + 30). The ladder is VILLAGE 1–30, REGIONAL 31–60, NATIONAL 61–90, GLOBAL 91+ (Steve 2026-10-11). Deed-backed, not a pure calendar flip. (code: hierarchy.js)
//   - join_surfaces_village_news: joining a village reads up to 3 recent village.news entries (named catch-up deaths/births) at their fire. (code: hierarchy.js)
//   - negotiation_is_played: proposeLink scores the courtship; >=55 accepts, 35-54 counters with the village's own terms (accept/sweeten/walk away — played, never rolled), <35 declines. (code: hierarchy.js)
//   - regional_dawn: Haven's first gesture toward another fire stages a played beat (gift/visit/cold, each with real costs) — and the Regional Dawn itself, the System overlay growing into coordination (networkLive), fires when the bond is 21+ days old (the_gesture_is_not_the_dawn). Played, never a threshold flip. (code: hierarchy.js)
//   - speaker_is_named: theirSpeaker is a named person from the sim's roster; when the sim kills them, theirLeaderDied fires the mirror succession beat. (code: hierarchy.js)
//   - succession_is_with_the_village: a speaker death costs the link a trust haircut (-8, not -15) and opens a 7-day mourning window with no trust gains — it never snaps the link by itself; the new speaker inherits the village's bond. The snap survives only for the neglected: trust under 20 with no upkeep (tribute or trust-granting deeds) for 14+ days. Death + neglect kills; death alone doesn't. (code: hierarchy.js)
//   - succession_polity_persists (SUCCPOLITY=1, sim-succpolity 2026-10-15, experimental env-gated, default OFF — sim-findings #301): onLeaderDeath stamps each shaken link with its pre-death standing (_succDay/_succTrust); for 14 days after, the polity-membership trust bars (belong's >=50, seasoned >=40 on the lead/covenant/trade roads) read the inherited standing, not the funeral hour's shaken trust — the realm's fires judge the new speaker over a proving window (Steve's young-bond ruling: the bearer inherits the obligations). The chaos is untouched: the -8 haircut still lands on link.trust, mourning still gags gains 7d, tribute still renegotiates, the neglect snap still kills. Past the window without re-tending, the realm dissolves aloud as before. (code: hierarchy.js)
//   - trust_gains_are_choked: every trust gain routes through _trustGain (mourning blocks, gains stamp lastKeptDay) — no silent side-channel gains. (code: hierarchy.js)
//   - rumors_are_delivered: queued village rumors are spoken one per day at the day boundary — "heard of them" is reachable. (code: hierarchy.js)
//   - tribute_partials_dont_double_count: weekly tribute payments accumulate (tributePaidKcal); linkTick charges the true shortfall once — paying half is strictly better than paying nothing. (code: hierarchy.js)
//   - debts_survive_the_break: re-linking a broken pair inherits the latest broken link's outstanding arrears — break to wipe the debt is an exploit the engine refuses, and says so. (code: hierarchy.js)
//   - the_table_burns_the_books: bidForPrimacy's flip clears old arrears (the new primary writes the books) and SAYS so — silent forgiveness was an exploit-shaped honesty hole. (code: hierarchy.js)
//   - arrears_can_be_called_in (gap-arrears 2026-11-02): a Haven-primary link's arrears are a callable debt, not a dead ledger. callInArrears stages the call; later weekly ticks take back-payment from the subordinate's own pantry AFTER that week's tribute, week by week, until the ledger is clean. Real food, never minted; it arrives as sent, like the weekly tribute. Full settlement earns trust +3 via _trustGain (the payTribute full-week number); a partial back-payment costs no trust (they tried); an empty pantry costs nothing extra (hunger isn't defiance, and the weekly shortfall already charged). A deposit-gate waived week defers collection, like the tribute itself. (code: hierarchy.js)
//   - arrears_can_be_forgiven (gap-arrears 2026-11-02): forgiveArrears wipes a Haven-primary link's arrears as mercy. The cost is the food forgone, said aloud with the amount; trust +6 via _trustGain (mourning still chokes the gain, never the forgiveness). Forgiveness also clears a staged call-in. Neither verb retunes tribute rates or gates — the BELONG bar (arrears 0) is unchanged; this only supplies a path to reach it. (code: hierarchy.js)
//   - tribute_is_real_food: when our subordinate pays, the kcal arrive as a real spoil-dated pantry item — "the pantry grows" is engine, not copy. (code: hierarchy.js)
//   - their_fields_pay: a subordinate's tribute is debited from THEIR pantry — a starving fire can't pay 4,000 kcal/week from nothing. Shortfalls are said aloud, cost trust, and accrue arrears (sibling of league_pool_is_real_food's thin-air fix). What they send is what arrives, and the arrival line names it. (code: hierarchy.js)
//   - the_moment_survives: a pending accord killed by a broken first link is said aloud and restaged on the next link (accordUnanswered) — the Regional Dawn moment is never lost silently. (code: hierarchy.js)
//   - scale_is_a_ladder: scaleRank() returns village/regional/national/global from the nationalLive/globalLive/networkLive flags — global implies national implies regional, never a skip. Read it defensively; it never throws. (code: hierarchy.js)
//   - national_is_a_polity: a polity is one primary with >=3 active subordinates (four fires is a realm; two is a pact). Haven reaches national SIX ways (docs/SCALE.md, Steve 2026-10-10): LEAD (primary of >=3), BELONG (valued subordinate: trust >=50, arrears 0, link >=14 days to a primary whose realm holds >=4 villages), COVENANT (league of >=4 fires with no primary — mutual defense + shared pool, council votes played), TRADE (trade league of >=4 fires — pooled routes, tariff income, no mutual defense), CONQUEST (a led realm where every subordinate was taken by force — raid-to-subjugate, tribute under duress), or REFUSE (a played, permanent refusal of the scale). All are deed-reactive and take seasons — no calendar path. (code: hierarchy.js)
//   - the_court_is_played: national and global transitions stage played beats with real-cost choices (feast/host/cold; swear/serve/walk; champion/feast/decline; the founding council's pact/pool; the charter's sign/bargain; the iron court's yoke/mercy/release). Walking away from the Binding refuses the scale's shape; the court dies aloud if the realm dissolves mid-beat. Every national beat also offers REFUSE — the scale itself can be refused, permanently and aloud. (code: hierarchy.js)
//   - national_is_a_live_state: national/global are live, not titles — when the realm dissolves (no qualifying polity, no pending beat) nationalLive and globalLive clear, the pending global summons dies, and every loss is said aloud. The oath's trust is proportional to the kcal sealed (like the feast-court and accord gift) — a 0-kcal oath buys token trust, never the full +12. (code: hierarchy.js)
//   - exiled_answerer_kills_the_beat: a staged national/global beat whose answerer is exiled can never be answered (_blockIfNotHaven blocks every council verb from the road — a real sim sat a staged Binding 47 days, spamming the block line daily) — so it dies aloud at the next day boundary, like every other unanswerable beat, never a silent stall. The rung can re-stage once someone can answer it. (code: _checkNational, travel lever r3 2026-10-11)
//   - rep_name_is_honest: beat copy names the representative via _repName — known people read as first names, a stranger descriptor ("A person, maybe 30s, with a limp") is used whole, never its first word ("A walks into the light" read broken). (code: hierarchy.js, travel lever r3 2026-10-11)
//   - peers_have_no_primary: covenant/trade links are peer links (kind, a/b fields) — no primary, no subordinate. Primacy bids, tribute demands, and vassal succession don't apply; crises are covenant-style (concede/hold/release), and any member can trigger one. (code: hierarchy.js)
//   - conquest_is_blood: raidVillage/answerRaid is the force path — casualties via registerDeath, wounds marked, loot as real food, subjugation at trust 15 / opinion -40; a conquered village's tribute is what it can spare past the next few nights' food (raidSources yokeSpare, F1b). Conquered links sabotage when their food is failing and revolt when they hate Haven and outnumber its strength, while trust < 30 (yokeRises, F3; no roll); mercy converts them to courtship links. Distinct from bidForPrimacy's courtship climb. (code: hierarchy.js)
//   - league_pool_is_real_food: covenant pool contributions leave the pantry weekly; draws move real kcal back; shorts are said aloud and cost trust. Trade tariff income arrives as real food; route upkeep is real food out. (code: hierarchy.js)
//   - trade_has_no_swords: trade-league help requests carry no defense obligation — Haven may refuse aloud (small trust cost, the charter said so) or send help as a priced favor. Covenant defense calls are obligations: sending costs a party, refusing costs trust league-wide. (code: hierarchy.js)
//   - knowledge_never_gates_the_scale: raids and all four new national beats are never knowledge-gated — force doesn't ask what you know. Peer proposals (covenant/trade) ARE knowledge-gated since 2026-10-29 (gaps2-knower decided call, Steve may overrule): a polity-level bond must not form with a village never heard of or visited — the audit's seed-99 Stonebridge covenant proved the old split. (code: hierarchy.js)
//   - foreign_fires_climb_too: known villages bind among themselves off-screen — a slow background drift (~12%/wk) PLUS engagement-driven acceleration off stirRegion beats (trade caravans, aid sent, crises answered, contests watched abroad, new courtships); Haven hears through traders — delayed, possibly wrong, never omniscience. (code: hierarchy.js)
//   - region_moves_on_engagement: foreign-realm growth is engagement-driven, not clock-driven — waiting banks nothing; playing advances the arc. Haven-linked villages are NOT excluded from candidacy (the old exclusion punished courting: the more Haven courted, the slower the region climbed). Still earned: momentum is deed-gated, a 4-realm takes weeks of real beats, never a calendar path. (code: hierarchy.js)
//   - grief_coalesces: one funeral doesn't become five — a link already grieving (young-link beat staged, or inside the mourning window) takes no new haircut, beat, or leverage grab from a further death; the first death keeps full force. The neglect snap still runs mid-grief. (code: hierarchy.js)
//   - young_links_get_grace: succession on a link younger than 21 days costs -8 trust (not -15) and never snaps — instead a staged renegotiation beat (link.pendingRenegotiation, answered via answerRenegotiation: gift/visit/wait with real costs, expires aloud in 7 days). Older links still snap when trust craters — deaths hit hard. Grief delays the verdict because they're still deciding what Haven is. (code: hierarchy.js)
//   - succession_grace_for_sub_bar_links (SUCCGRACE=1, sim-succgrace 2026-10-15, experimental env-gated, default OFF — sim-findings #321): the young-link idiom extended to succession day. In successionCrisis, a Haven-primary link below the seasoned bar (trust < 40) at the funeral that would dissolve the realm aloud gets an answerable renegotiation beat instead of the silent verdict (gift/visit/wait, real costs, expires aloud in 7 days). While pending, _linkSeasoned holds the fire's place; the beat's answers land through the mourning choke (the new speaker's played deeds, like the young-link idiom — mourning itself untouched: ordinary gains stay gagged). Answered, the link follows the beat's normal resolution; unanswered, the realm dissolves aloud exactly as today. Chaos untouched: haircut, tribute moves, neglect snap, 14d proving window. (code: hierarchy.js)
//   - funeral_mend (FUNERALMEND, sim-funeral-mend-b 2026-11-14, default ON — '0' restores the old funeral exactly): at the funeral, the village mourns together and the shared rite mends every link the funeral shook — the links successionCrisis returned 'shaken' for, 1,500 kcal of funeral feast per link from the pantry (the tend price), regaining the -8 haircut in full when the pantry pays, proportionally from a thin pantry, nothing when it is empty. The gain routes through _trustGain with the mourning window lifted for the rite itself (the SUCCGRACE-beat pattern); mourning, tribute moves and the neglect snap stand. Voiced: the funeral names the dead, the mended fires, and the feast kcal — a shortfall is said aloud, never mended silently. Links with a staged beat (young-link grace, SUCCGRACE), peer-league links (their crisis beat is their repair), grieving links (no new haircut) and broken links are skipped — a link gets the beat OR the mend, never both. Counters live at state.village.funeralMendStats (funerals / linksMended / kcalSpent), created only in the mend path. (code: hierarchy.js)
//   - the_world_watches: global = national + deed-reactive viewership >= 32 (travel longsim r5 2026-10-12: recalibrated from provisional v1 40 — the 40 bar was set under the old pantry-frozen viewership economy; the earned economy's deed-rich seasons plateau at ~31-38), staged as the played pre-table beat "The Watchers". The table itself is the ending, not this. (code: hierarchy.js)
//   - tribute_arrives_as_sent: a subordinate's tribute grain arrives as sent, on the national stage too; the System adds no quarter on the road (Steve 2026-12-28, C22: "Remove it: tribute arrives as sent."). (code: hierarchy.js)
//   - demand_honor_is_proportional: honoring a tribute demand with a thin pantry grants proportional trust and honest copy, never a free +8 on empty hands; an already-loaned representative extends instead of being clobbered. (code: hierarchy.js)
//   - founding_pour_is_real_food: the Founding Council's pool choice debits Haven's pantry and each fire's own stores at the league's rate — the shared granary is filled, never minted; shortfalls are said aloud and counted. Sibling of their_fields_pay and league_pool_is_real_food's thin-air fixes. (code: hierarchy.js)
//   - concession_halves_their_share: a conceded crisis halves the CONCEDING member's pool share for 4 weeks (per-link, per-member) — never Haven's. The copy and engine agree. (code: hierarchy.js)
//   - counter_terms_are_league_wide: counter-accepted covenant terms (2,500 kcal/week — "every fire pours 2,500") apply to every fire's share — the engine's league rate is the max bond rate, never a hardcoded 2,000. (code: hierarchy.js)
//   - binding_walk_refuses_the_scale: walking from the Binding breaks the link as a clean walk (opinion -10, not the gambit) AND refuses the scale permanently with it (docs/SCALE.md) — a walk that could re-court and hit national next season was a canon violation. (code: hierarchy.js)
//   - grief_beats_feed_the_choke: the young-link renegotiation answers route trust through _trustGain — the mourning choke stays single and every fed gesture stamps lastKeptDay. (code: hierarchy.js)
//   - the_table_is_weekly: renegotiateLink/bidForPrimacy are one hard conversation per week (lastTableWeek) — the climb is paced in weeks, not ground out in an afternoon. (code: hierarchy.js)
//   - diplomacy_is_knowledge_gated: proposeLink/proposeAlliance AND peer proposals (proposeCovenant/proposeTrade) refuse villages the player never heard of or visited (knower-traced knowsVillage, 2026-10-29). (code: hierarchy.js)
//   - court_answers_are_whitelisted: answerNationalChoice accepts only the staged shape's own verbs (lead feast/host/cold, conquest yoke/mercy/release, belong swear/serve/walk, covenant pact/pool/walk, trade sign/bargain/walk, refuse on every beat — docs/SCALE.md). A wrong verb is a voiced refusal/no-op returning 'invalid', never silently reinterpreted as the shape's third answer (the else-fallback trap sim-courtbuttons-a mapped: conquest+feast released the realm). Shape-less legacy beats normalize led->lead / non-led->belong, as the card renders them; unknown shapes take refuse only. (code: hierarchy.js, sim-courtvoice-a 2026-12-05)
//   - waiting_courts_are_voiced: a national court pending 7+ days is named by a living villager every 7 days — court, waiting fires, days waited, priced answers, cost of silence — speaker rotation least-spoken/never-previous, dedicated RNG stream, voice-only, COURTVOICE=0 opts out. Staging day and answered courts stay silent; the village, not a banner, notices the waiting. (code: hierarchy.js, sim-courtvoice-a 2026-12-05)
//   - trust_drift_is_voiced: when a seasoned-age (30+ days) Haven link's trust crosses BELOW the trust-40 bar trending down, the village says the bond is cooling — once per crossing, re-arming only above the bar; no numbers, only what the village can know; conquered links skip it; the policy-side tend-skip is engine-invisible by design. (code: hierarchy.js)
//   - trust_window_voice_is_truthful (TRUSTVOICE default ON, =0 exact old, sim-trustvoice-a 2026-12-05): the third-fire formation line names the binding term from actual link ages/trusts — old trust-short fires are named as old and cold (tending, not waiting), youth is claimed only when no old-cold bond binds, seasoned realms hear the court is a matter of season. The drift watch also covers young links that once rose to the trust-40 bar and cross below it before age 30 (the window-miss pattern), once per crossing, init-silent for links that never rose; formed-at-30 decay stays silent. Voice-only: no bar, price, or mechanics change. (code: hierarchy.js)
//   - old_cold_bonds_are_reminded (TRUSTREMIND=1 opt-in, default OFF after pilot NO-GO, sim-trustremind-a 2026-12-06): a Haven lead/peer link past its season (age 30+) still trust-short (<40) is named aloud at the daily tick at most once per season per link and at most one reminder a day village-wide — tending, not waiting, is the verb; no meter numbers. Young links stay the drift watch's window (no double voice), conquered and mercy-held links skip it, and a same-day drift crossing defers the reminder a season. Voice-only: no bar, price, or mechanics change. (code: hierarchy.js)
//   - charter_road_is_named (CHARTERVOICE default ON, =0 exact old, journey-scale r337 2026-12-06): when Haven is regional+, holds <3 trade bonds, no capstone delivered, and a KNOWN peer village thinks well enough of Haven (opinion 10+, the courtship prerequisite) with no active link, a living in-village speaker names the charter road at the daily tick — peer, bond count of three, three seasoned routes seal a charter, tariff 1,000 kcal/week, no mutual defense in plain words. Throttle 14d/peer + 7d village-wide, hash-picked variants, no RNG, voice-only (throttle marks only). The road was player-button-only and unvoiced: 0 trade links on 16/16 capstone-census seeds. (code: hierarchy.js)
// consumes:
//   - state.otherVillages
/* INTER-VILLAGE HIERARCHY — src/js/hierarchy.js
 *
 * Steve: "Strong enough representatives can link to a haven and join them as
 * one organization, with one being primary to another... you may have to join
 * another kingdom."
 *
 * The link is a FIRST-CLASS RELATIONSHIP OBJECT — trust, terms, history,
 * obligations — not a flag. Villages are nodes; links are directed, weighted
 * edges. The network stage's politics run on this.
 *
 * - LINKING: a village's representative (earned standing, never appointed)
 *   negotiates the link. Trust between villages, tribute terms in food (the
 *   metabolism system makes this REAL), obligations (aid when they call).
 * - THE HIERARCHY IS A RELATIONSHIP: moving trust. The subordinate proves
 *   worth (deeds feed the link); the primary makes demands; the climb toward
 *   equality — or primacy — is playable via bidForPrimacy. The vassal's
 *   gambit (breaking the link) is always an option, with consequences.
 * - JOINING ANOTHER KINGDOM is an earned outcome: kingdomEndingEligible()
 *   exposes the frame for the endings system — the valued subordinate at
 *   the table, there because the primary can't afford to lose them.
 * - DEATHS SHAKE HIERARCHIES: onLeaderDeath (wired into registerDeath,
 *   which the mantle-passing calls) triggers successionCrisis per link —
 *   the primary installs their own, the village renegotiates in the chaos.
 *   But the link is with the VILLAGE, not the person: a speaker death costs
 *   a trust haircut (-8) and a 7-day mourning window, never a snap by
 *   itself — the new speaker inherits the bond. Only neglect plus death
 *   (trust under 20, no upkeep 14+ days) snaps.
 *
 * Self-attaching module. Load after membership.js. Chain-safe wraps.
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var HOME = 'haven';

  var methods = {

    // ---------- STATE ----------

    // ---------- SILENCE IS AN ANSWER (agent decision 2026-12-26) ----------
    // An ask that is free to ignore but costly to refuse is no decision: the
    // best play would be never to answer. These wait the one waiting rule
    // (villageAgency.js fireWaitDays), counted from the evening the player
    // could first have seen them, at Haven (heard): they can only be
    // answered from Haven's evening. Then silence is the refusal: the
    // answer's own path runs, so the cost is exactly what refusing costs,
    // and one silence line replaces refusing's words (said only if the
    // player is at Haven to know it).
    silenceCards() {
      var self = this, out = [];
      var st = this.state;
      var tw = function (n) { try { return self.trustWord ? self.trustWord(n) : String(n); } catch (e) { return String(n); } };
      if (st.pendingSystemFavor) out.push({ card: st.pendingSystemFavor, kind: 'favor', clear: function () { st.pendingSystemFavor = null; },
        refuse: function () { return self.answerSystemFavor('refuse'); },
        line: function (w) { return 'The System waited ' + w + ' for its favor and heard nothing. It takes the silence as a refusal and goes very quiet — the cold kind. Integration slips.'; } });
      var links = [];
      try { links = this.hierarchyState() || []; } catch (e) { console.warn('[hierarchy] silence links', e); }
      links.forEach(function (link) {
        if (link.pendingDemand) out.push({ card: link.pendingDemand, kind: 'demand', clear: function () { link.pendingDemand = null; },
          refuse: function () { return self.answerDemand(link.id, false); },
          line: function (w) { return self._ovName(link.primary) + ' waited ' + w + ' for Haven to answer its call. Silence is a refusal: trust runs ' + tw(link.trust) + '. Refusals are remembered longer than payments.'; } });
        if (link.pendingDefense) out.push({ card: link.pendingDefense, kind: 'defense', clear: function () { link.pendingDefense = null; },
          refuse: function () { return self.answerDefenseCall(link.id, 'refuse'); },
          line: function (w) { return self._ovName(self._linkOther(link, HOME)) + ' waited ' + w + ' for Haven to answer the covenant. Nobody came, and the war-pact counts silence as a refusal. (Trust -10 across the league.)'; } });
        if (link.pendingTradeCall) out.push({ card: link.pendingTradeCall, kind: 'tradecall', clear: function () { link.pendingTradeCall = null; },
          refuse: function () { return self.answerTradeCall(link.id, 'refuse'); },
          line: function (w) { return self._ovName(self._linkOther(link, HOME)) + ' waited ' + w + ' for an answer and takes the silence as a refusal. (Trust -4.)'; } });
        if (link.pendingCovenantCrisis) out.push({ card: link.pendingCovenantCrisis, kind: 'crisis', clear: function () { link.pendingCovenantCrisis = null; },
          // no word is holding the line: nothing conceded, nobody released
          refuse: function () { return self.answerCovenantCrisis(link.id, 'hold'); },
          line: function (w, r) { var onm = self._ovName(self._linkOther(link, HOME)); var kn = link.kind === 'covenant' ? 'covenant' : 'charter'; return onm + ' waited ' + w + ' for Haven\'s word on the ' + kn + '. Silence holds the line' + (r === 'seceded' ? ' — and ' + onm + ' walks.' : '. (Trust -10.)'); } });
      });
      var cc = st.pendingCounter;
      if (cc) out.push({ card: cc, kind: 'counter', clear: function () { if (st.pendingCounter === cc) st.pendingCounter = null; },
        refuse: function () { return self.answerCounter('walk'); },
        line: function (w) { var ov = self._otherVillage(cc.targetId); return 'Nobody went back to ' + ((ov && ov.name) || 'their') + ' table in ' + w + '. Silence walks away: they\'ll remember you came, and what you wouldn\'t pay.'; } });
      return out;
    },
    silenceWaitOut(day) {
      var here = false;
      try { here = !!(this.playerAtHaven && this.playerAtHaven()); } catch (e) { console.warn('[hierarchy] silence presence', e); }
      var cards = this.silenceCards();
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], card = c.card;
        try {
          if (!card.waitsForAnswer) { c.clear(); continue; } // an older save's card: closes quietly
          if (card.heard == null) {
            // the first evening at Haven with it open; never before it opened
            if (here) card.heard = Math.max(card.day != null ? card.day : day - 1, day - 1);
            continue;
          }
          if (!this.fireWaitOver(card.heard, day)) continue;
          var said = [], realSay = this.say, r = null;
          this.say = function (m) { said.push(m); };
          try { r = c.refuse(); } finally { this.say = realSay; }
          c.clear();
          if (here) {
            this.say(c.line(this.fireWaitWords(this.fireWaitDays()), r));
          }
          try { this.tele('silence_answer', { kind: c.kind, here: here }); } catch (e) { console.warn('[hierarchy] silence tele', e); }
        } catch (e) { console.warn('[hierarchy] silence ' + c.kind, e); }
      }
    },

    hierarchyState() {
      var m = null;
      try { m = this.mshipState(); } catch (e) { return []; }
      m.links = m.links || [];
      return m.links;
    },

    _linkNote(link, kind, note) {
      link.history = link.history || [];
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      link.history.push({ day: day, kind: kind, note: note });
      if (link.history.length > 40) link.history.shift();
    },

    // TRUST IN WORDS (Steve: "If you don't know, it doesn't show."): the
    // bond's number stays in the engine; the screen says how it feels.
    trustWord(t) {
      t = +t || 0;
      return t >= 70 ? 'firm' : t >= 50 ? 'steady' : t >= 30 ? 'cooling' : 'fraying';
    },
    trustShiftWords(n) {
      n = +n || 0;
      if (!n) return 'trust holds';
      return n > 0 ? (n >= 8 ? 'trust grows' : 'trust grows a little') : (n <= -8 ? 'trust falls' : 'trust falls a little');
    },

    _trustShiftSay(n) { const w = this.trustShiftWords(n); return w.charAt(0).toUpperCase() + w.slice(1); },

    villageLinks(villageId) {
      var id = villageId || HOME;
      return this.hierarchyState().filter(function (l) {
        if (l.status !== 'active') return false;
        if (l.primary === id || l.subordinate === id) return true;
        // peer links (covenant/trade): no primary — matched on a/b.
        if ((l.kind === 'covenant' || l.kind === 'trade') && (l.a === id || l.b === id)) return true;
        return false;
      });
    },

    linkWith(otherId) {
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) {
        var l = links[i];
        if (l.status !== 'active') continue;
        if ((l.primary === HOME && l.subordinate === otherId) ||
            (l.subordinate === HOME && l.primary === otherId)) return l;
        if ((l.kind === 'covenant' || l.kind === 'trade') &&
            ((l.a === HOME && l.b === otherId) || (l.b === HOME && l.a === otherId))) return l;
      }
      return null;
    },

    // _linkOther: the far end of a link, whatever its kind.
    _linkOther(link, id) {
      id = id || HOME;
      if (link.primary === id) return link.subordinate;
      if (link.subordinate === id) return link.primary;
      if (link.a === id) return link.b;
      if (link.b === id) return link.a;
      return null;
    },

    // _peerLinks: Haven's active peer links of a kind ('covenant'|'trade').
    _peerLinks(kind) {
      var out = [];
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) {
        var l = links[i];
        if (l.status === 'active' && l.kind === kind && (l.a === HOME || l.b === HOME)) out.push(l);
      }
      return out;
    },

    // _linkSeasoned: a link counts toward a polity only when the relationship
    // behind it is real. Season = 30+ days old (ONE SEASON — 1 season =
    // 30 days, Steve 2026-10-11) AND trust 40+ (peer/subordinate links form
    // at 30 — tending required). Conquered links need the season, not the
    // trust: force is force, and the rebellion mechanics handle the rest.
    // "Not fresh conquests." (scale-pacing 2026-10-11, Steve: "National is
    // being hit way too quickly" — three cold covenant accepts in three
    // days was a nation.)
    _linkSeasoned(link, forConquest, forPolity) {
      try {
        if (!link || link.status !== 'active') return false;
        var day = (this.state.scholar || {}).day || 0;
        if ((day - (link.day || 0)) < 30) return false;
        if (forConquest) return true;
        // MERCY-GRACE (journey-scale r7 2026-10-18): the Iron Court's MERCY
        // answer promises the eased links "a season" to earn the trust —
        // the yoke's shadow holds their place in the polity for 30 days.
        // Polity membership only; the trust itself is unchanged, and after
        // the season the LEAD bar (40+) applies honestly — dissolve aloud
        // if unearned. Stamped in answerNationalChoice's mercy branch.
        if (forPolity && link.mercyUntil && day < link.mercyUntil) return true;
        // SUCCGRACE (sim-succgrace 2026-10-15, env-gated, default OFF): a
        // pending succession-grace beat holds the fire's place — the
        // verdict is delayed while the new speaker answers. Polity
        // membership only (forPolity callers); the trust itself is
        // unchanged, and the beat's resolution decides afterward.
        if (forPolity && this._succGraceGate() && link.pendingRenegotiation && link.pendingRenegotiation.succgrace) return true;
        // SUCCPOLITY (sim-succpolity 2026-10-15, env-gated, default OFF):
        // polity-membership bars read the INHERITED standing — see
        // _succTrustOf. Standing's diplomacy count (standing.js) keeps the
        // shaken trust: this grace is polity membership only, not wave math.
        var tr = (forPolity && this._succPolityGate()) ? this._succTrustOf(link) : (link.trust || 0);
        return tr >= 40;
      } catch (e) { return false; }
    },

    // _trustVoiceOn: TRUSTVOICE default ON, =0 exact old voice
    // (sim-trustvoice-a 2026-12-05; PRIZEORDER pattern). Read at call
    // time; browser (no process) = ON.
    _trustVoiceOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.TRUSTVOICE === '0'); }
      catch (e) { return true; }
    },

    // _trustDriftWatch: the trust-erosion warning leg (sim-trustdrift-voice
    // 2026-10-21; backlogs #751, #753). A link's trust can erode for weeks
    // with nothing said, then the realm dissolves at the trust-40 seasoned
    // bar — the player learns the bond died at the funeral. This watches the
    // bar the way a person would: when a seasoned-age (30+ days) link's
    // trust crosses BELOW 40 trending down, someone in the village says the
    // bond is cooling — ONCE per crossing, re-arming only when trust climbs
    // back above the bar. No numbers, no meter-readout: the fiction is only
    // what the village can know — the speaker's manner at the gate
    // ("If you don't know, it doesn't show"). Conquered links skip it (their
    // bar is the season, not the trust); young links can't drift below a bar
    // they never crossed (state initializes silent). Deterministic: no RNG,
    // fixed copy — paired same-seed runs differ only by these lines. Runs
    // inside hierarchyDaily, right before _checkNational, so the warning
    // lands the same day the link un-seasons — ahead of the realm's verdict.
    // TRUSTVOICE (sim-trustvoice-a): young links that once rose to the bar
    // are watched too — crossing below 40 before age 30 is the window-miss
    // pattern (trust decays before the season completes) and was exactly
    // the silence the seasoning census found. Init-silent first observation
    // is preserved, so links formed at trust 30 that only decay never fire.
    // TRUSTVOICE=0 restores the exact old age gate and lines.
    _trustDriftWatch() {
      try {
        var day = (this.state.scholar || {}).day || 0;
        var tvOn = this._trustVoiceOn();
        var links = this.hierarchyState();
        for (var i = 0; i < links.length; i++) {
          var link = links[i];
          if (!link || link.status !== 'active') continue;
          // Haven-party links only: the lead road (primary === HOME) and
          // peer leagues (a/b === HOME). Subordinate-Haven links answer to a
          // different bar (BELONG's trust-50 gate) — different fiction.
          var lead = link.primary === HOME;
          var peer = !lead && (link.a === HOME || link.b === HOME);
          if (!lead && !peer) continue;
          if (link.conquered) continue;
          var young = (day - (link.day || 0)) < 30;
          if (young && !tvOn) continue;
          var above = (link.trust || 0) >= 40;
          if (link._trustDriftAbove === undefined) { link._trustDriftAbove = above; continue; }
          if (link._trustDriftAbove && !above) {
            link._trustDriftAbove = false;
            var onm = this._ovName(this._linkOther(link, HOME));
            if (young && lead) this.say(`⚠️ ${onm}'s fire is drifting from ours before the bond has even seasoned — their speaker doesn't linger at the gate the way they used to. A young bond gone cold now may never season; tend it while there's warmth to save.`);
            else if (young) this.say(`⚠️ The bond with ${onm}'s fire is cooling before it has even seasoned — their manner at the council has gone careful, all courtesy and no warmth. Leagues are kept warm or they go cold young.`);
            else if (lead) this.say(`⚠️ ${onm}'s fire is drifting from ours — their speaker doesn't linger at the gate the way they used to, and nobody over there says why. Bonds don't mend themselves; a tended fire remembers who fed it.`);
            else this.say(`⚠️ The bond with ${onm}'s fire is cooling — their manner at the council has gone careful, all courtesy and no warmth. Leagues are kept warm or they go cold.`);
            this._linkNote(link, 'drift', 'Trust crossed below the seasoned bar; the village noticed the cooling.');
            try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'drift-warn:' + this._linkOther(link, HOME)); } catch (e2) {}
          } else if (!link._trustDriftAbove && above) {
            link._trustDriftAbove = true;
          }
        }
      } catch (e) { try { console.warn('trustDriftWatch: ' + (e && e.message || e)); } catch (e2) {} }
    },

    // _trustRemindOn: TRUSTREMIND=1 opt-in (sim-trustremind-a
    // 2026-12-06). Pilot NO-GO on frozen anti-spam/coverage bars
    // (evidence sim-trustremind-a.md), so default OFF per prereg;
    // unset/=0 is the exact old transcript. Read at call time;
    // browser (no process) = OFF.
    _trustRemindOn() {
      try { return typeof process !== 'undefined' && process.env && process.env.TRUSTREMIND === '1'; }
      catch (e) { return false; }
    },

    // _trustRemindWatch: the periodic trust-shortfall reminder
    // (sim-trustremind-a 2026-12-06, trustvoice residual). A cold
    // bond named once at formation could sit silent 100+ days if
    // it never crossed the trust-40 bar from above — links formed
    // at trust 30 that only decay never trip the drift watch, by
    // design while young. Past the season that silence stops
    // being patience: the bond is old enough to have seasoned and
    // hasn't, and waiting is no longer the verb. This names the
    // fire at the daily tick, at most once per season (30 days)
    // per link and at most one reminder a day village-wide
    // (longest-due first; the rest stay due tomorrow), so it
    // cannot spam. Young links (<30) are the drift watch's
    // window — never double-voiced. Conquered links skip it
    // (their bar is the season, not the trust); mercy-held links
    // skip it (grace holds their place; trust is not the binding
    // term today); subordinate-Haven links answer to BELONG's
    // bar, a different fiction (drift precedent). A same-day
    // drift crossing already voiced the cooling, so the reminder
    // defers a season instead of echoing it. Copy names the fire,
    // carries no meter numbers, and rotates by per-link ordinal
    // (a day-parity pick would repeat verbatim every 30 days).
    // Deterministic: no RNG. Runs inside hierarchyDaily right
    // after _trustDriftWatch, before _checkNational, so the
    // reminder lands ahead of the realm's verdict that day.
    // Default OFF (pilot NO-GO) is the exact old transcript: no line,
    // no stamp, no note, no ledger entry.
    _trustRemindWatch() {
      try {
        if (!this._trustRemindOn()) return;
        var day = (this.state.scholar || {}).day || 0;
        var links = this.hierarchyState();
        var due = [];
        for (var i = 0; i < links.length; i++) {
          var link = links[i];
          if (!link || link.status !== 'active') continue;
          var lead = link.primary === HOME;
          var peer = !lead && (link.a === HOME || link.b === HOME);
          if (!lead && !peer) continue;
          if (link.conquered) continue;
          if ((day - (link.day || 0)) < 30) continue;
          if ((link.trust || 0) >= 40) continue;
          if (link.mercyUntil && day < link.mercyUntil) continue;
          // Same-day drift deferral: the crossing was just voiced.
          var hist = link.history || [];
          var driftToday = false;
          for (var h = hist.length - 1; h >= 0; h--) {
            if (hist[h].day === day && hist[h].kind === 'drift') { driftToday = true; break; }
            if (hist[h].day < day) break;
          }
          if (driftToday) { link._trustRemindDay = day; continue; }
          if (link._trustRemindDay != null && (day - link._trustRemindDay) < 30) continue;
          due.push({ link: link, lead: lead,
            last: (link._trustRemindDay == null ? -Infinity : link._trustRemindDay),
            formed: link.day || 0,
            other: this._linkOther(link, HOME) || '' });
        }
        if (!due.length) return;
        due.sort(function (x, y) {
          if (x.last !== y.last) return x.last - y.last;
          if (x.formed !== y.formed) return x.formed - y.formed;
          return x.other < y.other ? -1 : (x.other > y.other ? 1 : 0);
        });
        var pickDue = due[0];
        var l2 = pickDue.link;
        var onm = this._ovName(pickDue.other);
        var ord = (l2._trustRemindCount || 0) % 2;
        if (pickDue.lead) {
          if (ord) this.say(`⚠️ ${onm}'s bond with Haven is past its season and still cold — age isn't what's missing; it's the trust that's short. A tended fire remembers who fed it; go tend it.`);
          else this.say(`⚠️ ${onm} has bowed past a season and still keeps its distance — the bond is old enough; it's the trust that's short. Tend that fire: grain, a visit, a kept promise. Waiting won't warm it.`);
        } else {
          if (ord) this.say(`⚠️ ${onm} still holds back at council though the bond is past its season — age isn't what's missing; it's the trust that's short. Tend the league while there's warmth to save.`);
          else this.say(`⚠️ The bond with ${onm} is past its season and still careful — the league is old enough; it's the trust that's short. Leagues are kept warm by tending, not by waiting.`);
        }
        l2._trustRemindDay = day;
        l2._trustRemindCount = (l2._trustRemindCount || 0) + 1;
        this._linkNote(l2, 'remind', 'Old bond still trust-short past its season; the village named it aloud.');
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'trust-remind:' + pickDue.other); } catch (e2) {}
      } catch (e) { try { console.warn('trustRemindWatch: ' + (e && e.message || e)); } catch (e2) {} }
    },

    // _succPolityGate: the succession-persistence lever (sim-succpolity,
    // 2026-10-15, sim-findings #301). SUCCPOLITY=1 keeps the polity alive
    // through succession; default OFF = the old funeral-hour collapse.
    _succPolityGate() {
      try { return typeof process !== 'undefined' && process.env && process.env.SUCCPOLITY === '1'; } catch (e) { return false; }
    },

    // _succGraceGate: the succession-day grace lever (sim-succgrace,
    // 2026-10-15, sim-findings #321). SUCCGRACE=1 stages an answerable
    // renegotiation beat for sub-bar Haven-primary links at successions
    // that would dissolve the realm aloud; default OFF = dissolution
    // proceeds exactly as today, byte-identical.
    _succGraceGate() {
      try { return typeof process !== 'undefined' && process.env && process.env.SUCCGRACE === '1'; } catch (e) { return false; }
    },

    // _funeralMendGate: the funeral-mend lever (sim-funeral-mend-b,
    // 2026-11-14). FUNERALMEND=0 restores the old funeral exactly (no
    // mend, no feast, no line, no counter); default ON, including the
    // browser where process is undefined.
    _funeralMendGate() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.FUNERALMEND === '0'); } catch (e) { return true; }
    },

    // _succTrustOf: the trust a polity-membership bar reads. The link is
    // with the VILLAGE, not the person — when the speaker dies, the new
    // speaker inherits the village's standing, and the realm's fires judge
    // the inheritance over a 14-day proving window, not in the funeral
    // hour (Steve's young-bond ruling: the bearer inherits the obligations).
    // After 14 days without re-tending, the shaken trust reads again — the
    // realm can still come apart, aloud. Only active on the SUCCPOLITY gate.
    _succTrustOf(link) {
      try {
        var t0 = (link || {}).trust || 0;
        if (!this._succPolityGate() || !link) return t0;
        var day = (this.state.scholar || {}).day || 0;
        if (link._succDay != null && (day - link._succDay) <= 14 && link._succTrust != null) return link._succTrust;
        return t0;
      } catch (e) { return (link || {}).trust || 0; }
    },

    _otherVillage(id) {
      try {
        return (this.state.otherVillages || []).find(function (x) { return x.id === id; }) || null;
      } catch (e) { return null; }
    },

    // ---------- KNOWER LEDGER (2026-10-29, gaps2-knower) ----------
    // Village knowledge belongs to a KNOWER, never to the world (MAP.md §5,
    // Steve's perception law 2026-10-28: villagers know who's around only
    // through their own senses — no magic roster/list feed). The store
    // mirrors villager map memory (villager-mapmem.js):
    //   state.village.villageLore[knowerId][villageId] =
    //     { how, day, toldBy, secondhand }
    // how: 'visit' (face-to-face at their fire — also the mirror entry a
    //   visited village holds about Haven), 'seen-nearby' (smoke on the
    //   horizon from 2 tiles — you saw them, you did not meet them),
    //   'rumor' (a traveler's word, granted only when DELIVERED/read),
    //   'told' (gossip from a named teller, secondhand), 'link' (a sworn
    //   bond — the whole fire knows its allies). Strength ranks
    //   visit/link (3) > seen-nearby (2) > rumor/told (1): a later visit
    //   upgrades a rumor; a rumor never downgrades a visit. First entry at
    //   a rank wins (the earliest telling is the provenance).
    // Knower ids are villager ids (the player is this.villagerId) plus
    // polity knowers 'village:<id>' — a foreign village's own knowledge
    // of Haven, traced to a meeting, a delivered rumor's returning
    // traveler, or a sworn bond. A polity knower is not a person, but it
    // is a traced event, never a bare flag.
    // PLAYER LEGACY (old saves, debug fixtures): the player gate ALSO
    // counts a visit flag (generated — set only by the player's own
    // approach/joined ticks, so it IS player-traced) and a rumor flag
    // ONLY when a delivered village rumor for that village sits in
    // scholar.rumors (the old "heard" state, reconstructed). A bare
    // rumored flag — a roll queued but never read — opens NOTHING.
    // Non-player knowers are STRICT lore only: no legacy, ever.
    playerKnowerId() {
      try { return this.villagerId || 'player'; } catch (e) { return 'player'; }
    },

    villageLoreOf(knowerId) {
      try {
        var vil = this.state.village || (this.state.village = {});
        var lore = vil.villageLore || (vil.villageLore = {});
        if (!knowerId) knowerId = this.playerKnowerId();
        return lore[knowerId] || (lore[knowerId] = {});
      } catch (e) { return {}; }
    },

    villageLoreEntry(knowerId, villageId) {
      try {
        if (!knowerId || !villageId) return null;
        var m = this.villageLoreOf(knowerId);
        return m[villageId] || null;
      } catch (e) { return null; }
    },

    recordVillageLore(knowerId, villageId, entry) {
      try {
        if (!knowerId || !villageId || !entry || !entry.how) return null;
        var m = this.villageLoreOf(knowerId);
        var old = m[villageId];
        var rank = { visit: 3, link: 3, 'seen-nearby': 2, rumor: 1, told: 1 };
        if (old && (rank[old.how] || 0) >= (rank[entry.how] || 0)) return old;
        var day = 0;
        try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
        var rec = {
          how: entry.how, day: day,
          toldBy: entry.toldBy || null,
          secondhand: !!entry.secondhand,
        };
        m[villageId] = rec;
        return rec;
      } catch (e) { return null; }
    },

    // tellVillageLore(tellerId, listenerId, villageId): gossip spread,
    // modeled on mapmemTell. The listener gains the village secondhand
    // from a NAMED teller — never from the bare flag. Returns the new (or
    // existing) entry, or null when the teller does not know it.
    // wired-exempt: spread primitive for conversation-gossip wiring (next slice); proven directly by test-knower-ledger.js.
    tellVillageLore(tellerId, listenerId, villageId) {
      try {
        if (!tellerId || !listenerId || tellerId === listenerId || !villageId) return null;
        var known = this.knowsVillage({ id: villageId }, tellerId);
        if (!known) return null;
        var old = this.villageLoreEntry(listenerId, villageId);
        if (old) return old;
        return this.recordVillageLore(listenerId, villageId,
          { how: 'told', toldBy: tellerId, secondhand: true });
      } catch (e) { return null; }
    },

    // villageKnowsVillage(villageId, targetId): the polity-knower read —
    // what a foreign village itself knows (about Haven, usually). Strict
    // lore only; a village that never met Haven, never got a traveler's
    // word back, and never swore a bond does not act as if it had.
    villageKnowsVillage(villageId, targetId) {
      try {
        if (!villageId || !targetId) return false;
        if (villageId === targetId) return true;
        return !!this.villageLoreEntry('village:' + villageId, targetId);
      } catch (e) { return false; }
    },

    // knowsVillage: the knowledge gate for diplomacy. Knower-traced
    // (2026-10-29): knowsVillage(v, knowerId) reads that knower's lore.
    // With no knower argument it reads the PLAYER's lore, plus the player
    // legacy above (visit flag, or rumor flag + delivered rumor).
    // Broadcast-deed opinion from afar does NOT count — a name you never
    // heard is not knowledge, and never a button. (Regional audit
    // 2026-10-09: the Haven panel used to list every village on the map,
    // met or not.)
    knowsVillage(v, knowerId) {
      if (!v || v.id === 'haven') return true;
      var k = knowerId || this.playerKnowerId();
      if (this.villageLoreEntry(k, v.id)) return true;
      if (k === this.playerKnowerId()) {
        if (v.generated) return true;
        if (v.rumored) {
          try {
            var rumors = (this.state.scholar || {}).rumors || [];
            for (var i = 0; i < rumors.length; i++) {
              if (rumors[i] && rumors[i].type === 'village' &&
                  rumors[i].villageId === v.id && rumors[i].delivered) return true;
            }
          } catch (e) {}
        }
      }
      return false;
    },

    // ---------- OPINION (the courtship currency) ----------

    // _nudgeOpinion: a village's opinion of Haven moves through lived
    // contact — joining them, honoring their knowledge, deeds on the
    // broadcast (ledger.arenaAct), or breaking faith (decline/breakLink).
    // Clamped ±100. Old slights ALSO fade on their own: +1/week toward 0
    // for unlinked villages (linkTick, journey-scale r2 2026-10-11) — the
    // slow lane; lived contact is the fast lane. Drifter loop 2026-10-08:
    // before this, joining a village,
    // living at their fire, and studying their codex moved opinion by exactly
    // nothing — the only positive source was arena broadcasts, and the
    // proposal was nearly free anyway. The climb didn't exist.
    // THEY'RE WATCHING (scale-pacing 2026-10-11): a declined proposal banks
    // courtshipDeclined — for the next 28 days, climb verbs ('codex',
    // 'broadcast', 'aid', 'gift') land +1 harder. The decline is a
    // beginning, not a shut door.
    _nudgeOpinion(villageId, delta, why) {
      try {
        var ov = this._otherVillage(villageId);
        if (!ov) return 0;
        var day = (this.state.scholar || {}).day || 0;
        var watching = why && delta > 0 &&
          (why === 'codex' || why === 'broadcast' || why === 'aid' || why === 'gift' || why === 'visit') &&
          ov.courtshipDeclined != null && (day - ov.courtshipDeclined) <= 28;
        if (watching) delta += 1;
        ov.opinion = Math.max(-100, Math.min(100, (ov.opinion || 0) + delta));
        // MEMDEPTH (2026-10-13): every opinion wound carries a recallable
        // event. The number moves; the EVENTS are what a villager can name
        // later ("they remember when Haven raided our stores"). Positive
        // moves stay number-only — grievances are the read surface.
        try {
          if (delta < 0 && this.ovEvent && this.ovGrievanceNote) {
            this.ovEvent(villageId, this.ovGrievanceNote(why), why, 'haven');
          }
        } catch (e2) {}
        return ov.opinion;
      } catch (e) { return 0; }
    },

    // ---------- REPRESENTATIVES ----------

    // linkStanding: earned standing, never appointed. Deeds + the village's
    // trust. This is who speaks for the village because they proved it.
    linkStanding(vid) {
      var s = 0;
      try { s += this.agencyScore ? this.agencyScore(vid) : 0; } catch (e) {}
      try { s += ((this.state.village.trust || {})[vid] || 0) / 5; } catch (e) {}
      return Math.round(s);
    },

    representative() {
      var best = null, bestS = -1;
      try {
        var roster = this.state.village.roster || [];
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (!this.isMember(id)) continue;
          var st = this.linkStanding(id);
          if (st > bestS) { bestS = st; best = id; }
        }
      } catch (e) {}
      return best ? { id: best, standing: bestS } : null;
    },

    // _availableRepresentative: the muster half of representative(). The
    // social speaker (above) is who Haven IS — onLeaderDeath, judgeLink and
    // the display beats need them even mid-absence. But LOANS need a body:
    // the best-standing member who can actually walk out. Same availability
    // bar as _musterAway (break-it travel r12): not node-travel away, not
    // on another ledger (loaned/partied/wounded), not traveling with the
    // player, not mid-conversation — and never the player (the player going
    // is a dedicated fiction where designed, e.g. the accord 'visit'; the
    // aid/champion loans have no player-serving branch and used to loan the
    // player's own id, announcing a walk-out that never happened).
    _availableRepresentative() {
      var best = null, bestS = -1;
      try {
        var v = this.state.village || {};
        var roster = v.roster || [];
        var me = this.villagerId;
        var nodeAway = {};
        try { var _va = (v.away || {}); for (var _k in _va) nodeAway[_k] = 1; } catch (e0) {}
        var withYou = {};
        try {
          var _tw = this.travelingWith ? this.travelingWith() : [];
          for (var _ti = 0; _ti < _tw.length; _ti++) withYou[_tw[_ti]] = 1;
        } catch (e1) {}
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (id === me) continue;
          if (!this.isMember(id)) continue;
          try { if (this._isAwayVid(id)) continue; } catch (e2) {}
          if (nodeAway[id]) continue;
          if (withYou[id]) continue;
          try { if (this.isEngaged(id)) continue; } catch (e3) {}
          var st = this.linkStanding(id);
          if (st > bestS) { bestS = st; best = id; }
        }
      } catch (e) {}
      return best ? { id: best, standing: bestS } : null;
    },

    // ---------- LINKING ----------

    // judgeLink: the negotiation, scored. The stronger village has leverage;
    // tribute offered smooths it; alliances and opinion open doors.
    // COURTSHIP IS THE CLIMB (drifter loop 2026-10-08): a cold proposal with
    // no relationship behind it usually draws a COUNTER-OFFER, not a
    // decline — the negotiation is the climb, and opinion has to be EARNED
    // first (join them, learn their codex, deeds on the broadcast). Base
    // 38, not 50: the old base accepted ~80% of cold proposals, skipping
    // the climb entirely.
    judgeLink(targetId, opts) {
      opts = opts || {};
      var score = 38, reasons = [];
      var rep = this.representative();
      var repS = rep ? rep.standing : 0;
      score += Math.min(20, repS / 2);
      if (rep) {
        var rn = 'Someone';
        try { rn = String(this.displayName(rep.id)).split(' ')[0]; } catch (e) {}
        reasons.push(rn + ' speaks for Haven — earned, not appointed.');
      }
      var ov = this._otherVillage(targetId);
      var opinion = ov ? (ov.opinion || 0) : 0;
      score += opinion / 2;
      if (opinion >= 20) reasons.push('They think well of Haven.');
      else if (opinion <= -20) reasons.push('They think poorly of Haven.');
      if (this.isAllied && this.isAllied(HOME, targetId)) { score += 15; reasons.push('Already allies — this is the next step.'); }
      var ourS = 0, theirS = 0;
      try { ourS = this.regionalStanding(); theirS = this.villageStandingOf(targetId); } catch (e) {}
      if (opts.asSubordinate) {
        score += 10;
        reasons.push('Haven offers itself as subordinate — a tributary, not a rival.');
      } else {
        if (ourS > theirS) { score += Math.min(15, (ourS - theirS) / 5); reasons.push('Haven is the stronger — they know it.'); }
        else { score -= 10; reasons.push('Why would they bow to the weaker?'); }
      }
      var trib = opts.tributeKcalPerWeek || 0;
      // GENEROSITY IS EARNED (break-it regional 2026-10-10): the old code
      // handed +8 to any cold offer of 3,000+ — stacked with the +10
      // subordinate bonus, cold proposals accepted ~50% of the time and
      // skipped the counter band (the played negotiation) entirely. A big
      // offer from a stranger is suspicious; from a village that's sat
      // with you (opinion 5+, i.e. courtship started), it's generous.
      if (opts.asSubordinate && trib >= 3000 && opinion >= 5) { score += 8; reasons.push('The tribute offered is generous.'); }
      // opts.noRoll (w10 2026-12-25): the settled judgement without the
      // day's mood, for a villager weighing it aloud. Draws nothing.
      if (!opts.noRoll) score += R() * 20 - 10;
      return { score: Math.round(score), reasons: reasons, rep: rep };
    },

    // _courtshipNextStep: the decline names the single most relevant
    // unbanked climb verb — specific, not a menu. Codex unstudied → the
    // book; otherwise the broadcast and time. (scale-pacing 2026-10-11)
    _courtshipNextStep(ov) {
      try {
        if (ov && !ov._codexOpinionGiven)
          return 'walk to their fire and sit with their book — study their codex (+3 in their eyes, once)';
        return 'win where the region hears it — every victory carries your name (+2 each); give it weeks — old slights fade (+1 a week)';
      } catch (e) { return 'give it time, and come back with deeds instead of words'; }
    },

    // proposeLink: negotiate one organization, primary/subordinate.
    // opts: {asSubordinate: bool, tributeKcalPerWeek}
    // PLAYED, NOT ROLLED (regional audit 2026-10-09): judgeLink scores the
    // courtship, but the middle band is a negotiation, not a coin flip.
    // score >= 55: earned — they accept. 35-54: they COUNTER with their terms
    // (played: accept / sweeten / walk away). Below 35: declined — do the
    // climb first (study their book at their fire, wins the region hears,
    // time). Joining is leaving Haven, not a climb verb — the decline line
    // says so aloud.
    proposeLink(targetId, opts) {
      opts = opts || {};
      var ov = this._otherVillage(targetId);
      if (!ov || !this.knowsVillage(ov)) { this.say('You don\'t know them well enough to propose anything.'); return null; }
      if (this.linkWith(targetId)) { this.say('There is already a link. One organization, one link — tend it.'); return null; }
      if (this.state.pendingCounter) { this.say('There is already an offer on the table — answer it first.'); return 'counter'; }
      // ONE MASTER (tributeWeek.js): Haven does not offer to bow to a second.
      var _m2 = (opts.asSubordinate && this.secondMasterRead) ? this.secondMasterRead(targetId) : null;
      if (_m2) { this.say('Haven already serves ' + _m2.firstName + '. It cannot serve two masters.'); return null; }
      var j = this.judgeLink(targetId, opts);
      var nm = ov.name || 'them';
      var opinion = ov.opinion || 0;
      // THE SHUT DOOR IS SILENCE (journey-scale r2 2026-10-11): they don't
      // answer the knock — and a shut door knocked on doesn't deepen the
      // insult (the old -5 here spiraled villages below -20 forever, with
      // no recovery path). Old slights fade with the weeks (linkTick), so
      // "not forever" is true in the engine now, not just in the line.
      if (opinion <= -20) {
        this.say(`${nm} doesn't answer the knock at all — the door is shut.` + (this.ovOpinionExplain ? this.ovOpinionExplain(targetId) : '') + ` Old slights fade with the weeks, not the days: give it time, and come back with deeds instead of words.`);
        return null;
      }
      if (j.score >= 55) return this._formLink(targetId, opts, j);
      if (j.score >= 35) return this._stageCounter(targetId, opts, j);
      // THE CLIMB IS VISIBLE (journey-scale r2 2026-10-11): the old line
      // said nothing about HOW to be heard. The climb verbs are named with
      // their real numbers (codex +3 once, broadcast wins +2 each, time
      // +1/week), and the cold-ask cost (-5) is said aloud. "Join them" is
      // deliberately NOT here: joinVillageReal is defection — leaving Haven
      // ends your standing to propose at all (break-it regional r4). The
      // line says so, honestly.
      // THE DECLINE IS A BEGINNING (scale-pacing 2026-10-11): the decline
      // banks courtshipDeclined — climb verbs land +1 harder for the next
      // 28 days ("they're watching"). The line names the single most
      // relevant unbanked verb, not the whole menu.
      try { ov.courtshipDeclined = (this.state.scholar || {}).day || 0; } catch (e) {}
      this.say(`${nm} declines. ${j.reasons.join(' ')}` + (this.ovOpinionExplain ? this.ovOpinionExplain(targetId) : '') + ` The door isn't shut — just not today. They're watching now, and the climb lands harder while they watch: ${this._courtshipNextStep(ov)}. Don't join their fire to be heard: that's leaving yours, and only Haven's own can propose. Asking again cold costs you (-5 each time); deeds don't.`);
      try { if (this._nudgeOpinion) this._nudgeOpinion(targetId, -5, 'cold-ask'); else ov.opinion = (ov.opinion || 0) - 5; } catch (e) {}
      return null;
    },

    // _stageCounter: the middle band. They don't say no — they name their
    // price. The negotiation is played: accept their terms, sweeten the offer
    // with real food, or walk away from the table.
    _stageCounter(targetId, opts, j) {
      var ov = this._otherVillage(targetId);
      var nm = (ov && ov.name) || 'them';
      var offered = opts.tributeKcalPerWeek || 4000;
      var c = {
        targetId: targetId, opts: opts,
        asSubordinate: true,
        tributeKcalPerWeek: opts.asSubordinate ? Math.max(offered, 6000) : 5000,
        day: (this.state.scholar || {}).day || 0, waitsForAnswer: true,
      };
      c.terms = opts.asSubordinate
        ? `They'll take Haven — but the tribute is ${c.tributeKcalPerWeek.toLocaleString()} kcal/week, not ${offered.toLocaleString()}. Take it or leave it.`
        : `They won't bow to Haven. But they'll TAKE Haven — ${c.tributeKcalPerWeek.toLocaleString()} kcal/week, them primary. That's the offer.`;
      this.state.pendingCounter = c;
      var m2 = this.secondMasterRead ? this.secondMasterRead(targetId) : null;
      this.say(`⛓️ ${nm} doesn't say no. They say: "${c.terms}" ` + (m2
        ? `Haven already serves ${m2.firstName}: refuse ${nm}, change masters, or send word to ${m2.firstName}.`
        : 'The terms are laid out — accept their terms, sweeten the offer, or walk away.'));
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'counter:' + targetId); } catch (e) {}
      return 'counter';
    },

    // answerCounter: resolve the pending counter-offer. 'accept' forms the
    // link on their terms; 'sweeten' spends real food for a re-judgment at
    // your terms (the gift is kept either way — that's what sweeteners
    // risk); 'walk' leaves the table, and opinion remembers.
    // THE ANSWER SPEAKS (sim-sweetenvoice-a 2026-12-04): every path
    // narrates the answer itself — village, gift, whose terms — before
    // the formation line, which only narrates the link. Accept was
    // silent except formation (and peer formation never states the
    // 2,500 pool / 1,200 tariff being accepted); sweeten-success never
    // confirmed the 1,500 kcal left the pantry. Pantry-short removed
    // the partial food silently while saying the offer stands — the
    // pre-check keeps Haven's food until the full gift can go.
    answerCounter(how) {
      var c = this.state.pendingCounter;
      if (!c) return null;
      var ov = this._otherVillage(c.targetId);
      var nm = (ov && ov.name) || 'them';
      // A SECOND MASTER (tributeWeek.js): while Haven serves one fire, a
      // counter that would take Haven is answered refuse, change masters or
      // send word to the first. Accepting both, or sweetening into a bow,
      // is not offered.
      var m2 = (!c.kind && c.asSubordinate && this.secondMasterRead) ? this.secondMasterRead(c.targetId) : null;
      if (m2) {
        if (how === 'change') { this.state.pendingCounter = null; return this.changeMasters(c.targetId, c.tributeKcalPerWeek); }
        if (how === 'word') {
          if (c.wordSent) { this.say(m2.firstName + ' has already answered.'); return 'counter'; }
          c.wordSent = true;
          var w = this.sendWordToMaster(c.targetId);
          if (w && w.stands) this.state.pendingCounter = null;
          return w;
        }
        if (how === 'accept' || (how === 'sweeten' && (c.opts || {}).asSubordinate)) {
          this.say('Haven already serves ' + m2.firstName + '. It cannot pay both: refuse ' + nm + ', change masters, or send word to ' + m2.firstName + '.');
          return 'counter';
        }
        if (how === 'refuse') how = 'walk';
      }
      if (how === 'accept') {
        this.state.pendingCounter = null;
        if (c.kind === 'covenant' || c.kind === 'trade') {
          this.say(c.kind === 'covenant'
            ? `You take ${nm}'s terms — the covenant stands, and every fire pours 2,500 kcal a week into the shared pool. Their price, paid weekly, in the open.`
            : `You take ${nm}'s terms — the charter stands, tariff 1,200 kcal a week. Their price, paid weekly, in the open.`);
          return this._formPeerLink(c.targetId, {
            kind: c.kind,
            poolKcalPerWeek: c.kind === 'covenant' ? 2500 : undefined,
            tariffRate: c.kind === 'trade' ? 1200 : undefined,
          });
        }
        // Formation states the bow + tribute; the answer line states
        // whose price it is (peer formation states neither pool nor
        // tariff, so peer accept lines above carry their numbers).
        this.say(`You take ${nm}'s terms — no gift, no haggling left. The price they named is the price Haven pays.`);
        return this._formLink(c.targetId, { asSubordinate: c.asSubordinate, tributeKcalPerWeek: c.tributeKcalPerWeek }, null);
      }
      if (how === 'sweeten') {
        var have = ((this.state.village || {}).pantry || []).reduce(function (t, it) {
          return t + (it.kcalEach || 0) * (it.units || 0);
        }, 0);
        if (have < 1500) {
          this.say(`The pantry can't cover the sweetener for ${nm} — only ${Math.round(have).toLocaleString()} kcal to hand, and Haven keeps every kcal of it until the full 1,500 can go. They watch you count. The offer stands; the table waits.`);
          return 'counter';
        }
        this._removePantryKcal(1500);
        var j2 = (c.kind === 'covenant' || c.kind === 'trade') ? this._judgePeer(c.targetId, c.opts) : this.judgeLink(c.targetId, c.opts);
        if (j2.score + 12 >= 45) {
          this.state.pendingCounter = null;
          var yourTerms = c.kind === 'covenant'
            ? ': every fire pours 2,000 kcal a week into the pool, not 2,500'
            : c.kind === 'trade'
              ? ': tariff 1,000 kcal a week, not 1,200'
              : ((c.opts || {}).asSubordinate ? ', Haven subordinate as you offered' : ', Haven primary as you asked');
          this.say(`You send ${nm} 1,500 kcal of Haven's food — no strings, just weight behind your words. The gift talks. ${nm} reconsiders — at YOUR terms${yourTerms}.`);
          if (c.kind === 'covenant' || c.kind === 'trade') return this._formPeerLink(c.targetId, { kind: c.kind });
          return this._formLink(c.targetId, c.opts, j2);
        }
        this._nudgeOpinion(c.targetId, -5, 'counter-refused');
        this.state.pendingCounter = null;
        this.say(`${nm} takes the food — all 1,500 kcal of it — and turns you away anyway. "${j2.reasons.join(' ')}" The gift is gone. That's what sweeteners risk.`);
        return null;
      }
      // walk away
      this.state.pendingCounter = null;
      this._nudgeOpinion(c.targetId, -3, 'sweetener-taken');
      this.say(`You walk away from ${nm}'s table. They'll remember you came — and what you wouldn't pay.`);
      return null;
    },

    // _formLink: the single place links are born. Designates their speaker
    // (a named person from the sim's roster — deaths detonate hierarchies),
    // and stages the REGIONAL DAWN on Haven's first-ever link: the moment the
    // village becomes regional is played, never a threshold flip.
    _formLink(targetId, opts, j) {
      opts = opts || {};
      var ov = this._otherVillage(targetId);
      var nm = (ov && ov.name) || 'them';
      var link = {
        id: 'link_' + Date.now().toString(36) + Math.floor(R() * 999),
        primary: opts.asSubordinate ? targetId : HOME,
        subordinate: opts.asSubordinate ? HOME : targetId,
        trust: 30,
        tributeKcalPerWeek: opts.tributeKcalPerWeek || 4000,
        tributePaidWeek: -1, arrears: 0,
        obligations: ['tribute', 'aid'],
        history: [], status: 'active',
        day: (this.state.scholar || {}).day || 0,
        pendingDemand: null,
        theirSpeaker: null,
      };
      this.hierarchyState().push(link);
      this._designateSpeaker(link);
      // KNOWER LEDGER (2026-10-29): a sworn bond is public knowledge —
      // both fires know each other from the bond itself (a 'link' entry
      // never overwrites a stronger-or-equal 'visit': first-strongest-wins).
      try {
        this.recordVillageLore(this.playerKnowerId(), targetId, { how: 'link' });
        this.recordVillageLore('village:' + targetId, 'haven', { how: 'link' });
      } catch (e) {}
      // LINK DAY (bal-scale 2026-10-10): the System leans in when the village
      // moves — link formation weights the system-quest offer chance.
      try { this.state.lastLinkDay = (this.state.scholar || {}).day || 0; } catch (e) {}
      // DEBTS SURVIVE THE BREAK (break-it regional 2026-10-10, third pass):
      // the old code wiped arrears on re-link — rack up debt, break, re-form,
      // clean slate. The graph remembers: a new link with the same pair
      // inherits the latest broken link's outstanding arrears, and says so
      // aloud. Pair-matched either direction; clean breaks re-link clean.
      try {
        var _priorDebt = 0, _latest = null;
        var _all = this.hierarchyState();
        for (var _bi = 0; _bi < _all.length; _bi++) {
          var _bl = _all[_bi];
          if (_bl === link || _bl.status !== 'broken' || !(_bl.arrears || 0)) continue;
          var _same = (_bl.primary === link.primary && _bl.subordinate === link.subordinate) ||
                      (_bl.primary === link.subordinate && _bl.subordinate === link.primary);
          if (_same && (!_latest || (_bl.day || 0) > (_latest.day || 0))) _latest = _bl;
        }
        if (_latest) _priorDebt = _latest.arrears || 0;
        if (_priorDebt > 0) {
          link.arrears = _priorDebt;
          this.say(`Old debts don't die with the old table — ${nm} remembers the ${_priorDebt.toLocaleString()} kcal owed. It rides with the new link.`);
          this._linkNote(link, 'formed', 'Inherited arrears ' + _priorDebt.toLocaleString() + ' kcal from the broken link.');
        }
      } catch (e) {}
      this._linkNote(link, 'formed',
        opts.asSubordinate ? 'Haven joined ' + nm + ' as subordinate.' : nm + ' joined Haven as subordinate.');
      var rep = (j && j.rep) ? j.rep : null;
      try { if (!rep) rep = this.representative(); } catch (e) {}
      var rn = 'Someone';
      try { rn = this._repName(rep); } catch (e) {}
      this.say(`⛓️ ${rn} brings it home: ${opts.asSubordinate ? 'Haven bows to ' + nm + ' — one organization, them primary.' : nm + ' bows to Haven — one organization, us primary.'} Tribute: ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. The relationship starts at trust 30. Everything from here is earned.`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'linked:' + targetId + ':' + (opts.asSubordinate ? 'sub' : 'prim')); } catch (e) {}
      // accordUnanswered: a first link that broke before its gesture restages
      // the moment on the next link (break-it regional 2026-10-10).
      if (!this.state.networkLive || this.state.accordUnanswered) this.stageFirstAccord(link);
      try { this.stirRegion('court', targetId); } catch (e) {}
      // SEASONS NOT DAYS (scale-pacing 2026-10-11): three subordinates with
      // no season behind them is leverage, not a realm. Said once, at the
      // third — never ticked daily.
      // TRUSTVOICE (sim-trustvoice-a 2026-12-05): the line names the
      // binding term from the actual bonds. The old copy claimed youth
      // even when the binding fires were old and trust-short (seasoning
      // census: age 118/trust 19 heard "these bonds are young") — false
      // comfort that sends the player to wait when tending is the verb.
      // Old-cold fires are named; youth is claimed only when no old-cold
      // bond binds; a seasoned realm hears the court is a matter of
      // season. Deterministic rotation by day, no RNG, no new state.
      // TRUSTVOICE=0 restores the exact old line.
      try {
        if (!opts.asSubordinate && !this.polityOf(HOME) && !link._seasonSaid) {
          var _subs = 0;
          var _ls = this.hierarchyState();
          for (var _si = 0; _si < _ls.length; _si++) {
            if (_ls[_si].status === 'active' && _ls[_si].primary === HOME) _subs++;
          }
          if (_subs >= 3) {
            link._seasonSaid = true;
            if (!this._trustVoiceOn()) {
              this.say(`Three fires bow to Haven. But a realm isn't leverage — it's seasons. These bonds are young; tend them, keep the trust, and the court will come.`);
            } else {
              var _day = (this.state.scholar || {}).day || 0;
              var _oldCold = [], _seasoned = 0;
              for (var _ci = 0; _ci < _ls.length; _ci++) {
                var _cl = _ls[_ci];
                if (_cl.status !== 'active' || _cl.primary !== HOME) continue;
                if (this._linkSeasoned(_cl, !!_cl.conquered, true)) _seasoned++;
                else if (!_cl.conquered && (_day - (_cl.day || 0)) >= 30 && (_cl.trust || 0) < 40) _oldCold.push(_cl);
              }
              var _pre = `Three fires bow to Haven. But a realm isn't leverage — it's seasons.`;
              var _rot = _day % 2;
              if (_seasoned >= 3) {
                this.say(_rot
                  ? `${_pre} Three fires stand seasoned already — these bonds have done their part. The court comes in the realm's own season now.`
                  : `${_pre} The bonds have seasoned; what waits now is the realm's own season, and then the court.`);
              } else if (_oldCold.length >= 2) {
                var _n1 = this._ovName(_oldCold[0].subordinate);
                var _n2 = this._ovName(_oldCold[1].subordinate);
                this.say(_rot
                  ? `${_pre} ${_n1} and ${_n2} have bowed for seasons already and gone cold — it isn't youth holding the court back, it's trust. Tend those fires; waiting won't warm them.`
                  : `${_pre} The newest bond is young, true enough — but ${_n1} and ${_n2} are old bonds gone cold. Young bonds need time; those two need tending, and then the court will come.`);
              } else if (_oldCold.length === 1) {
                var _n = this._ovName(_oldCold[0].subordinate);
                this.say(_rot
                  ? `${_pre} The newest bond is young, true enough — but ${_n}'s fire has bowed for seasons already and gone cold. It isn't youth holding the court back; it's trust. Tend that fire — waiting won't warm it.`
                  : `${_pre} ${_n} has stood with us past a season and still doesn't trust us enough to season. Young bonds need time; that one needs tending. Keep its trust warm and the court will come.`);
              } else {
                this.say(_rot
                  ? `${_pre} These bonds are young yet; tend them, keep the trust warm through their season, and the court will come.`
                  : `${_pre} These bonds are young — a season apiece, trust kept warm, and the court will come.`);
              }
            }
          }
        }
      } catch (e) {}
      return link;
    },

    // ---------- THE REGIONAL DAWN ----------

    // stageFirstAccord: Haven's first gesture toward the other fire — a real
    // gift of food, the representative's three days, or cold ink. They
    // watch what you do first. THE GESTURE IS NOT THE DAWN (scale-pacing
    // 2026-10-11): the gesture stages at formation (first-impression timing
    // is correct), but the Regional Dawn — networkLive, the System's
    // NETWORK announcement — waits until a bond is 21+ days old (three
    // weeks of knowing them). Regional before ~day 25 is impossible; the
    // 1–30 village season is for establishing. See _fireRegionalDawn and
    // _checkRegional.
    stageFirstAccord(link) {
      if (!link) return null;
      if (this.state.networkLive && !this.state.accordUnanswered) return null;
      this.state.accordUnanswered = false;
      var _day0 = (this.state.scholar || {}).day || 0;
      // SWITCHBOARD (parity 2026-10-10): the office arrives with the regional
      // game — stage the appointment beat. The player picks who holds the
      // words (the deliberate choice is who you lose to the relay).
      try {
        if (this.switchboardAvailable && this.switchboardAvailable()) {
          this.state.pendingSwitchboard = { day: _day0 };
          this.say('📡 The relay needs hands. Every message in and out of Haven — runners\' pleas, traders\' word, all of it — should pass through ONE pair of hands. Name who holds the words. (The choice is up top: every candidate costs something different, and the village will react.)');
        }
      } catch (e) {}
      var other = this._linkOther(link, HOME);
      this.state.pendingAccord = { linkId: link.id, day: _day0 };
      var rep = null;
      try { rep = this.representative(); } catch (e) {}
      var rn = 'Someone';
      try { rn = this._repName(rep); } catch (e) {}
      this.say(`The village feels it before they understand it: Haven isn't just Haven anymore. ${rn} speaks at ${this._ovName(other)}'s table now — earned, not appointed. And the other fire is watching what Haven does FIRST.`);
      // The Dawn waits for seasons, not handshakes — _checkRegional fires it
      // when a bond is 21+ days old. If this bond is already old enough
      // (re-link, late first contact), the Dawn lands now.
      if ((_day0 - (link.day || 0)) >= 21) {
        this._fireRegionalDawn(link);
      } else {
        this.state._regionalPending = { linkId: link.id };
        this.say(`Three weeks. That's how long before a handshake is a relationship — the System will say so when it's true. Tend this fire.`);
      }
      try { if (this.journalNote) this.journalNote('village', 'accord', 'First link formed with ' + this._ovName(other) + '. The gesture goes out now; the Dawn waits for seasons.'); } catch (e) {}
      return true;
    },

    // _fireRegionalDawn: THE MOMENT the village becomes regional — played,
    // never a threshold flip. The System overlay visibly grows into
    // coordination (networkLive). Fires once, via stageFirstAccord (old
    // bond) or _checkRegional (the bond came of age).
    _fireRegionalDawn(link) {
      try {
        if (this.state.networkLive) return false;
        this.state.networkLive = true;
        this.state.networkLiveDay = (this.state.scholar || {}).day || 0;
        this.state._regionalPending = null;
        var other = link ? this._linkOther(link, HOME) : null;
        this.say(`◈ SYSTEM: "One fire was a village. Two fires is a NETWORK. Coordination layer: online — tribute, demands, the long climb, all tracked now. Try not to starve twice as fast."`);
        if (other) this.say(`Three weeks of knowing ${this._ovName(other)} — and now it's real. Haven is regional.`);
        // VFX (Steve 2026-10-12): the scale transition must be FELT — a
        // moment, not a threshold. The Dawn lands with light and a pulse.
        try { this.drama('flash', '#4df3ff', 1200); } catch (e) {}
        try { this.drama('integration'); } catch (e) {}
        try { this.audioEvent('waveUnlock'); } catch (e) {}
        // MUSIC (Steve 2026-10-12): scale transitions chime upward.
        try { this.audioEvent('stingScale'); } catch (e) {}
        try { if (this.journalNote) this.journalNote('village', 'accord', 'The Regional Dawn: Haven is regional — the System tracks the network.'); } catch (e) {}
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'regional-dawn'); } catch (e) {}
        return true;
      } catch (e) { return false; }
    },

    // _checkRegional: daily. If the Dawn is pending and any active bond is
    // 21+ days old, the Dawn fires. Called from hierarchyDaily.
    _checkRegional() {
      try {
        if (this.state.networkLive || !this.state._regionalPending) return;
        var day = (this.state.scholar || {}).day || 0;
        var links = this.hierarchyState();
        for (var i = 0; i < links.length; i++) {
          var l = links[i];
          if (l.status === 'active' && (day - (l.day || 0)) >= 21) {
            this._fireRegionalDawn(l);
            return;
          }
        }
      } catch (e) {}
    },

    // answerAccord: Haven's first gesture. Real costs, real consequences —
    // the other village's first impression of the network, priced honestly.
    answerAccord(how) {
      var pa = this.state.pendingAccord;
      if (!pa) return null;
      var link = null;
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) if (links[i].id === pa.linkId) { link = links[i]; break; }
      var other = link ? this._linkOther(link, HOME) : null;
      var onm = other ? this._ovName(other) : 'them';
      if (!link || link.status !== 'active') {
        // THE MOMENT SURVIVES (break-it regional 2026-10-10, third pass):
        // the old code cleared the accord silently when the first link broke
        // before the gesture — the Regional Dawn moment was lost forever and
        // nothing said so. The gesture dies unmade, aloud, and the next link
        // restages it (see accordUnanswered in _formLink/stageFirstAccord).
        this.state.pendingAccord = null;
        this.state.accordUnanswered = true;
        this.say(`The first gesture dies unmade — the link with ${onm} is gone before Haven ever came to their fire. They'll remember the silence longer than any gift. The next fire gets the gesture instead.`);
        return null;
      }
      this.state.pendingAccord = null;
      if (how === 'gift') {
        var paid = this._removePantryKcal(2000);
        var gain = this._trustGain(link, paid >= 2000 ? 10 : Math.max(2, Math.round(10 * paid / 2000)));
        this._nudgeOpinion(other, paid >= 2000 ? 5 : 2, 'gift');
        this._linkNote(link, 'accord', 'First gesture: gift of ' + paid.toLocaleString() + ' kcal.');
        try { this.seedGossip('accord_' + link.id, { generous: 5 }, (this.npcIds ? this.npcIds().slice(0, 4) : [])); } catch (e) {}
        if (paid <= 0) {
          this.say(`🎁 Haven would send a gift — the pantry is bare. An empty-handed promise. They note the empty hands, and the hoping. (Trust +${gain}.)`);
        } else if (paid >= 2000) {
          this.say(`🎁 Haven's first gesture: 2,000 kcal walks to ${onm}'s fire — a gift, no strings. They count it, and they remember who sent it. (Trust +${gain}.)`);
        } else {
          this.say(`🎁 Haven sends ${paid.toLocaleString()} kcal — all it can spare. Not the feast they hoped for, but an honest one. They count it anyway. (Trust +${gain}.)`);
        }
        return true;
      }
      if (how === 'visit') {
        var rep = null;
        try { rep = this._availableRepresentative(); } catch (e) {}
        var rnm = 'Someone';
        try { rnm = this._repName(rep); } catch (e) {}
        if (rep && rep.id !== this.villagerId) {
          var m = this.mshipState();
          var day0 = (this.state.scholar || {}).day || 0;
          if (m.loaned && day0 < (m.loaned.untilDay || 0)) {
            // LOANS DON'T CLOBBER (break-it regional 2026-10-09): the gesture
            // becomes a message instead of erasing an in-flight loan.
            var _vg = this._trustGain(link, 4);
            this._linkNote(link, 'accord', 'First gesture: word sent — the speaker was already abroad.');
            this.say(`🚶 ${rnm} is already abroad at another fire — Haven's first gesture is a runner with word instead of a seat at the table. It lands softer. (Trust +${_vg}.)`);
          } else {
            m.loaned = { vid: rep.id, untilDay: day0 + 3, to: other };
            var _vg2 = this._trustGain(link, 8);
            this._linkNote(link, 'accord', 'First gesture: ' + rnm + ' sits at their fire.');
            this.say(`🚶 ${rnm} walks out to sit at ${onm}'s fire for three days — Haven's face, their time. Still ours; membership needs no presence. (Trust +${_vg2}.)`);
          }
        } else {
          var _vg3 = this._trustGain(link, 8);
          this._linkNote(link, 'accord', 'First gesture: the player sits at their fire.');
          this.say(`🚶 You go yourself — days of your life at a stranger's fire. That's the price of being the face Haven earned. (Trust +${_vg3}.)`);
        }
        return true;
      }
      // cold: send nothing. The ink dries on its own.
      this._nudgeOpinion(other, -3, 'cold-ink');
      this._linkNote(link, 'accord', 'First gesture: nothing. Cold ink.');
      this.say(`Haven sends nothing. The ink dries on its own. ${onm} notes the coldness — first gestures are remembered longest.`);
      return true;
    },

    // ---------- TRIBUTE (food is real) ----------

    // EXACT SPLIT (tendexact-a 2026-11-10, finding #2072): the take pays
    // exactly what was asked — no more, no less. The old whole-unit
    // take (Math.ceil) over-paid on every tend whose sticker did not
    // divide the pantry's piece sizes (measured 1500-1901 for a 1500
    // sticker on band 150201-150208; 99101's 1600 was the mild case),
    // so the fiction ("Haven sends 1,500 kcal") lied about the grain.
    // The split does NOT mint fractional units — the break-it food r3
    // (2026-10-10) doctrine still stands: a 0.6u crumb of 500-kcal
    // food ate at full per-unit value downstream (eatOne grants
    // kcalEach per bite; takeFromPantry's coercion inflated sub-1
    // crumbs back to whole units — measured +50% phantom kcal).
    // Instead the final unit is SPLIT the way depositPantryPieces
    // already splits food on the way in (game.js: "PANTRY
    // GRANULARITY"): the unit leaves the stack and a remainder piece
    // stays behind — a whole unit (units=1) with reduced kcalEach and
    // proportional kg. stacksMatch (food.js) requires kcalEach AND kg
    // to match before stacks merge, so the remainder can never merge
    // into a full stack and launder its value upward, and a bite of
    // it grants exactly its kcalEach. Callers report actuals, as
    // before — now the actuals equal the stickers.
    _removePantryKcal(kcal) {
      var v = this.state.village || {};
      var pantry = v.pantry || [];
      var need = Math.max(0, Math.round(kcal || 0)), removed = 0;
      pantry.sort(function (a, b) { return (a.spoilDay || 99999) - (b.spoilDay || 99999); });
      for (var i = pantry.length - 1; i >= 0 && need > 0; i--) {
        var it = pantry[i];
        var per = it.kcalEach || 0, units = it.units || 0;
        if (per <= 0 || units <= 0) continue;
        // Whole units first: every full unit taken is exact by itself.
        var whole = Math.min(units, Math.floor(need / per));
        if (whole > 0) {
          it.units = units - whole;
          removed += whole * per; need -= whole * per;
          if (it.units <= 0) pantry.splice(i, 1);
          if (need <= 0) break;
          units = it.units;
        }
        // Less than one unit left to take: split one unit — take `need`
        // kcal out of it, leave the rest behind as its own whole piece.
        if (need > 0 && units > 0) {
          var remKcal = per - need;
          var srcKg = Number(it.kg) || 0;
          var piece = Object.assign({}, it, {
            units: 1,
            kcalEach: remKcal,
            kg: Math.max(0.01, srcKg * (remKcal / per)),
          });
          it.units = units - 1;
          if (it.units <= 0) pantry.splice(i, 1);
          pantry.push(piece);
          removed += need; need = 0;
        }
      }
      // The cached total follows the items, as depositPantryPieces keeps it
      // (w12 2026-12-23): a route's upkeep left v.pantryKcal 400 high.
      if (removed > 0 && v.pantry) v.pantryKcal = pantry.reduce(function (t, x) { return t + (x.kcalEach || 0) * (x.units || 1); }, 0);
      return Math.round(removed);
    },

    _week() {
      return Math.floor(((this.state.scholar || {}).day || 0) / 7);
    },

    // payTribute: the subordinate's due. Real food leaves the pantry.
    payTribute(linkId, kcal) {
      var link = null;
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || link.subordinate !== HOME) return null;
      var week = this._week();
      // IDEMPOTENT (break-it regional 2026-10-10): the old code granted +3
      // trust on EVERY call once the week's accumulated total reached the
      // owed amount — pay once in full, then click again with a bare
      // pantry, and farm +3 trust per click for zero food. Tribute is
      // current or it isn't; the bonus fires once, when the week becomes
      // current. The UI hides the button when paid, but the engine holds
      // the line too.
      // ARREARS STAY UNTIL PAID (w8 2026-12-25, the lead): a payment
      // covers the current week first and anything over that goes to the
      // old debt. Paying a week in full used to set arrears to 0, so every
      // earlier shortfall (and the time a master gave) was wiped by the
      // next full week. Forgiving a debt is a choice (forgiveArrears), never
      // a side effect.
      var owed = link.tributeKcalPerWeek;
      var debt = Math.max(0, link.arrears || 0);
      var soFar = (link.tributeWeek === week) ? (link.tributePaidKcal || 0) : 0;
      var weekRoom = (link.tributePaidWeek === week) ? 0 : Math.max(0, owed - soFar);
      // With no amount named a payment is the week's (the old callers); the
      // old debt is paid only by naming more than the week.
      if (weekRoom <= 0 && (debt <= 0 || kcal == null)) {
        this.say('Tribute is already current this week — the pantry keeps its food.');
        return 0;
      }
      var want = Math.min(kcal == null ? weekRoom : Math.max(0, kcal), weekRoom + debt);
      var paid = this._removePantryKcal(want);
      // It reaches the master's own stores (tributeWeek.js tributeToMaster).
      try { if (this.tributeToMaster) this.tributeToMaster(link, paid); } catch (eTM) { console.warn('[tribute] to master', eTM); }
      var toWeek = Math.min(paid, weekRoom), toDebt = Math.max(0, paid - toWeek);
      // PARTIALS DON'T DOUBLE-COUNT (break-it regional 2026-10-09): the
      // week's payments accumulate in tributePaidKcal; linkTick charges the
      // true shortfall ONCE. The old code added (owed - paid) here AND the
      // full owed in linkTick — paying half was worse than paying nothing.
      if (link.tributeWeek !== week) { link.tributeWeek = week; link.tributePaidKcal = 0; }
      link.tributePaidKcal = (link.tributePaidKcal || 0) + toWeek;
      // PAID BY WEEK (w8 2026-12-25): the week's end is settled on the first
      // night of the next week, after that day's payment for the new week
      // has reset tributeWeek/tributePaidKcal and moved tributePaidWeek on.
      // The settle reads what was paid for the week it settles from here.
      link.paidByWeek = link.paidByWeek || {};
      link.paidByWeek[week] = (link.paidByWeek[week] || 0) + toWeek;
      for (var pw in link.paidByWeek) if (+pw < week - 4) delete link.paidByWeek[pw];
      if (toWeek > 0 && link.tributePaidKcal >= owed) {
        link.tributePaidWeek = week;
        this._trustGain(link, 3);
        try { this.stirRegion('trade', 'tribute:' + link.primary); } catch (e) {}
        this._linkNote(link, 'tribute', 'Paid ' + link.tributePaidKcal.toLocaleString() + ' kcal. Current.');
        this.say(`Tribute paid: ${link.tributePaidKcal.toLocaleString()} kcal walks out of the pantry toward ${this._ovName(link.primary)}. The relationship holds.`);
      } else if (toWeek > 0) {
        this._linkNote(link, 'tribute', 'Short: ' + link.tributePaidKcal.toLocaleString() + '/' + owed.toLocaleString() + ' kcal this week. Arrears settle at the week\'s end.');
        this.say(`Tribute short — ${link.tributePaidKcal.toLocaleString()} of ${owed.toLocaleString()} kcal so far this week. They'll count it. Arrears grow teeth.`);
      }
      if (toDebt > 0) {
        link.arrears = Math.max(0, debt - toDebt);
        this._linkNote(link, 'arrears', 'Paid ' + toDebt.toLocaleString() + ' kcal against the old debt. Still owed ' + link.arrears.toLocaleString() + ' kcal.');
        this.say(link.arrears > 0
          ? `${toDebt.toLocaleString()} kcal more goes to ${this._ovName(link.primary)} against the old debt. Haven still owes ${link.arrears.toLocaleString()} kcal.`
          : `${toDebt.toLocaleString()} kcal more goes to ${this._ovName(link.primary)}, and the old debt is paid.`);
      }
      return paid;
    },

    // callInArrears: Haven-as-primary calls a subordinate's old debt due.
    // The verb itself moves no food and no trust — it stages the call
    // (link.arrearsCalled), and the weekly tick collects it: back-payment
    // from the subordinate's own pantry after that week's tribute, week by
    // week, until the ledger is clean (see linkTick's primary branch).
    // Refuses peer links (no primary), subordinate-Haven links (Haven owes
    // THEM — payTribute is that direction's verb), links with no arrears,
    // and a call already out. The call dies with the link if it breaks; a
    // re-formed link inherits the debt but not the call — the new table
    // must call it in fresh. Blocked for exiled / joined-away answerers
    // (see _blockIfNotHaven below), like tendLink.
    callInArrears(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || link.primary !== HOME) {
        this.say('There is no subordinate debt to call in there.');
        return null;
      }
      if (!(link.arrears > 0)) {
        this.say(`${this._ovName(link.subordinate)} owes Haven nothing old — the ledger is already clean.`);
        return 0;
      }
      if (link.arrearsCalled) {
        this.say(`The call is already out — ${this._ovName(link.subordinate)} knows the old debt is due. The wagons take what their fields can spare, week by week.`);
        return 0;
      }
      link.arrearsCalled = true;
      this._linkNote(link, 'arrears', 'Haven called in the old debt: ' + link.arrears.toLocaleString() + ' kcal. Back-payment rides after each week\'s tribute until clean.');
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'arrears-called:' + link.subordinate); } catch (e) {}
      this.say(`📜 Haven calls in the old debt: ${link.arrears.toLocaleString()} kcal owed by ${this._ovName(link.subordinate)}. No new tribute rate, no new gate — just the ledger, settled. Their wagons will carry what their fields can spare after each week's tribute, until the books are clean.`);
      return true;
    },

    // forgiveArrears: Haven-as-primary wipes a subordinate's old debt as
    // mercy. The cost is real and named — the food forgone, said aloud
    // with the amount — and the trust gain (+6) routes through _trustGain,
    // so mourning still chokes the gain while the forgiveness itself
    // stands. Also clears a staged call-in: mercy ends the collection.
    // Same direction guards as callInArrears. Returns the kcal forgiven.
    forgiveArrears(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || link.primary !== HOME) {
        this.say('There is no subordinate debt to forgive there.');
        return null;
      }
      if (!(link.arrears > 0)) {
        this.say(`${this._ovName(link.subordinate)} owes Haven nothing old — there is nothing to forgive.`);
        return 0;
      }
      var owed = link.arrears;
      link.arrears = 0;
      link.arrearsCalled = false;
      var gain = this._trustGain(link, 6);
      this._linkNote(link, 'arrears', 'Haven forgave ' + owed.toLocaleString() + ' kcal of old debt (trust +' + gain + ').');
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'arrears-forgiven:' + link.subordinate); } catch (e) {}
      if (gain > 0) this.say(`🕊️ Haven forgives the old debt: ${owed.toLocaleString()} kcal owed by ${this._ovName(link.subordinate)} is wiped from the ledger. That grain will never arrive — mercy costs what it costs. (Trust +${gain}.)`);
      else this.say(`🕊️ Haven forgives the old debt: ${owed.toLocaleString()} kcal owed by ${this._ovName(link.subordinate)} is wiped from the ledger. That grain will never arrive — mercy costs what it costs. The trust waits: they're still burying their dead, and grief is not bought off.`);
      return owed;
    },

    _ovName(id) {
      if (id === HOME) return 'Haven';
      var ov = this._otherVillage(id);
      return (ov && ov.name) || 'them';
    },

    // tendLink: "send grain" — the tending verb the LEAD road was missing
    // (scale-wall fix 2026-10-12). Canon demands "tending required"
    // (hierarchy.js:69) but no repeatable tending verb existed for
    // primary-Haven links: every _trustGain caller was subordinate-only,
    // peer-only, or one-shot. This is the verb: 1,500 kcal from Haven's
    // pantry → +8 trust via _trustGain (mourning choke + lastKeptDay
    // stamping, mirroring the renegotiation gift's pricing exactly).
    // One tending per week per link (tendedWeek): trust is a relationship,
    // not a meter — you can't buy a season in an afternoon. Refuses during
    // their mourning (grief is not bought off; the grain waits).
    // PEER TENDING (journey-scale r92 2026-11-03): the same verb extends
    // to covenant/trade links (a/b shape, primary null) — the covenant
    // road stalled one tending short of national in r91 with NO player
    // verb at all, while the panel already offered the button and the
    // engine refused it. Same pricing, cadence, choke, and credit; the
    // seasoned bar itself is untouched. BELONG links (Haven subordinate)
    // still refuse: tending your overlord is not this verb.
    tendLink(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      var isPeer = link && (link.kind === 'covenant' || link.kind === 'trade') && link.primary == null && (link.a === HOME || link.b === HOME);
      if (!link || link.status !== 'active' || !(link.primary === HOME || isPeer)) {
        this.say('There is no bond of ours to tend there.');
        return 0;
      }
      var other = (link.primary === HOME) ? link.subordinate : this._linkOther(link, HOME);
      var day = (this.state.scholar || {}).day || 0;
      var week = this._week();
      if (link.tendedWeek === week) {
        this.say('Already tended this week — the grain is still on their tables. Tending is a rhythm, not a purchase.');
        return 0;
      }
      if (link.mourningUntil && day < link.mourningUntil) {
        this.say(`They're burying their speaker — grain can wait a week; grief can't. Tending resumes when the mourning lifts.`);
        return 0;
      }
      var paid = this._removePantryKcal(1500);
      if (!(paid > 0)) {
        this.say(`The pantry is bare — there is no grain to send to ${this._ovName(other)}. They'll hear we came empty-handed, and they'll hear why.`);
        return 0;
      }
      var frac = Math.min(1, paid / 1500);
      var tGain = this._trustGain(link, Math.round(8 * frac));
      link.tendedWeek = week;
      // SUBAID-AID-CREDIT (2026-10-14): the tended grain is real food, not
      // narrative — it arrives in the subordinate's pantry, where their own
      // weekly tick (_linkedVillageWeek) eats it against their need and their
      // own production can then go to tribute. Trust math, the refusal paths
      // (mourning / empty pantry), and the once-per-week dedup are untouched:
      // the credit rides the same guarded block as the trust gain, credited
      // at the ACTUAL paid amount (partial pantries aid partially).
      try {
        var _sov = this._otherVillage(other);
        if (_sov && paid > 0) { _sov.pantryKcal = Math.max(0, (_sov.pantryKcal || 0)) + paid; if (this.fedVillage) this.fedVillage(other, paid); }
      } catch (e) {}
      var onm = this._ovName(other);
      this._linkNote(link, 'tended', 'Haven sent grain (' + paid.toLocaleString() + ' kcal, trust +' + tGain + '); the bond is fed.');
      if (frac >= 1) this.say(`🌾 Haven sends ${paid.toLocaleString()} kcal of grain to ${onm}'s fire — not tribute, the other way around. Someone's grandmother over there will remember who fed her. (${this._trustShiftSay(tGain)}.)`);
      else this.say(`🌾 Haven sends ${paid.toLocaleString()} of 1,500 kcal to ${onm} — all the pantry holds. They count the gap, and they count the trying. (${this._trustShiftSay(tGain)}.)`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'tended:' + other); } catch (e) {}
      return paid;
    },

    // _designateSpeaker: their speaker is a NAMED PERSON from the catch-up
    // sim's roster — not a title. When the sim's hunger takes them, the
    // mirror succession beat (theirLeaderDied) fires for real. Backfills
    // links formed before this existed.
    _designateSpeaker(link) {
      try {
        var other = this._linkOther(link, HOME);
        if (!other || other === HOME) return;
        var ov = this._otherVillage(other);
        var roster = (ov && ov.roster) || [];
        for (var i = 0; i < roster.length; i++) {
          if (roster[i] && roster[i].alive) {
            link.theirSpeaker = { id: roster[i].id, name: roster[i].name };
            return;
          }
        }
      } catch (e) {}
    },

    // linkTick: weekly accounting. Paid → the relationship deepens; unpaid →
    // arrears, and the primary notices. Runs inside membershipDaily.
    linkTick() {
      try {
        var m = this.mshipState();
        var week = this._week();
        if (m.lastLinkWeek === week) return;
        m.lastLinkWeek = week;
        var links = this.hierarchyState();
        for (var i = 0; i < links.length; i++) {
          (function (self, link) {
            try {
              if (link.status !== 'active') return;
              // peer links tick on their own rails (covenant/trade sections).
              if (link.kind === 'covenant') { self.covenantTick(link); return; }
              if (link.kind === 'trade') { self.tradeTick(link); return; }
              if (link.subordinate === HOME) {
                // THE TRUE SHORTFALL, CHARGED ONCE (break-it regional
                // 2026-10-09; boundary fix 2026-10-10): the tick runs at the
                // week's boundary (endDay), AFTER the week's last day — so it
                // settles the week that just ENDED (week-1), crediting the
                // payments tagged with that week. The old code settled the
                // CURRENT week, which only credited payments made on the
                // single boundary day: every other payment — full or
                // partial — was silently voided (food left the pantry AND
                // full arrears were charged), the "partials are better than
                // nothing" rule was false in the engine, and
                // kingdomEndingEligible (arrears===0) was unreachable.
                // Links formed mid-week get grace for the partial week: no
                // full week's tribute for days the link didn't exist.
                var settledWeek = week - 1;
                // What was paid FOR the settled week (paidByWeek, w8
                // 2026-12-25). The old test (tributePaidWeek >= settledWeek)
                // forgave a whole unpaid week whenever the new week was paid
                // on its first day, before this tick: the tick runs on that
                // first night. A save from before the record reads the old
                // fields for that week only.
                var existedAllWeek = (link.day || 0) <= settledWeek * 7;
                var byWeekPaid = link.paidByWeek ? (link.paidByWeek[settledWeek] || 0) : ((link.tributeWeek === settledWeek) ? (link.tributePaidKcal || 0) : 0);
                var settled = byWeekPaid >= link.tributeKcalPerWeek || link.tributePaidWeek === settledWeek;
                var paidK = (!settled && existedAllWeek) ? byWeekPaid : 0;
                var short = (settled || !existedAllWeek) ? 0 : Math.max(0, link.tributeKcalPerWeek - paidK);
                // THE MASTER ANSWERS BY WHO IT IS (tributeWeek.js, w8
                // 2026-12-25): its wagons come and see Haven's shelves; what
                // it takes, waits for or sends back is its leader, its regard
                // for Haven and its own stores. It used to charge a starving
                // Haven as a fed one, say so on a 0.4 roll and call on the
                // obligation on a 0.2 roll.
                if (self.tributeWeekSettle) self.tributeWeekSettle(link, settledWeek, short);
                else if (short > 0) { link.arrears += short; link.trust = Math.max(0, link.trust - 6); }
                else self._trustGain(link, 1);
                // the primary calls when it has a reason (tributeDemandWhy)
                var _why = null;
                try { _why = self.tributeDemandWhy ? self.tributeDemandWhy(link) : null; } catch (eW) { console.warn('[hierarchy] demand why', eW && eW.message); }
                if (_why) self.primaryDemand(link.id, _why);
              } else if (link.primary === HOME) {
                // our subordinate pays us — abstracted, trust-weighted
                // CONQUEST IS BLOOD (2026-10-10): tribute under duress is a
                // countdown, not a settlement. While a conquered link sits
                // under trust 30, the tribute can arrive sabotaged — or the
                // yoke gets thrown off entirely. Mercy (the iron court's
                // answer) clears the conquered flag and ends this.
                // F3 (2026-12-29): the revolt is the village's own grudge and
                // strength against Haven's (raidSources yokeRises), no roll;
                // sabotage is its hunger (yokeSpare, below), no roll.
                if (link.conquered && link.trust < 30) {
                  var _rise = null;
                  try { _rise = self.yokeRises ? self.yokeRises(self._otherVillage(link.subordinate)) : null; } catch (eR) { console.warn('[hierarchy] yoke rises', eR && eR.message); }
                  if (_rise) {
                    self._linkNote(link, 'revolt', 'The yoke is thrown off: ' + _rise.stand + ' of theirs would stand, against Haven\'s ' + _rise.strength + '.');
                    try { if (self._nudgeOpinion) self._nudgeOpinion(link.subordinate, -20, 'revolt'); } catch (e) {}
                    self.say(`🔥 ${self._ovName(link.subordinate)} rises — the yoke is thrown off, loudly, in front of everyone. ${_rise.stand} of theirs would stand against Haven's ${_rise.strength}, and they hate Haven enough to try. Tribute under duress was never tribute. It was a countdown.`);
                    try { if (self.ledgerAdd) self.ledgerAdd('hierarchy', 'revolt:' + link.subordinate); } catch (e) {}
                    self.breakLink(link.id, 'revolt');
                    return;
                  }
                }
                // THEIR FIELDS PAY, WEEKLY (scale-wall fix 2026-10-12): the
                // subordinate lives a light week (production only) inside
                // the weekly tick, so tribute reliability tracks a real
                // economy instead of frozen arbitrary wealth. Same
                // village.day watermark catchUpSim uses — never double-counts.
                try { self._linkedVillageWeek(link.subordinate); } catch (e) {}
                // TRIBUTE, ATTEMPTED EVERY WEEK (scale-wall fix 2026-10-12):
                // the old code ran an arrival lottery (R() < trust/100) — a
                // rich, willing subordinate still "missed" most weeks below
                // trust 80, each miss charging FULL arrears and -4 trust, so
                // expected drift was negative from birth and P(seasoning)
                // was 0. Now the tribute is attempted every week and trust
                // tracks what actually happened: full payment +1
                // (faithfulness deepens the bond), a partial payment -1 with
                // the true shortfall riding as arrears (they tried — the
                // shame is real but small), nothing at all -2 with full
                // arrears, said aloud (their fields are empty, not their
                // hearts). A tended link drifts clearly positive; a
                // struggling one decays slowly and audibly — never in a
                // silent lottery death spiral.
                // THE PANTRY GROWS (break-it regional 2026-10-10, third
                // pass): the old code said "the pantry grows" but added
                // nothing — a copy/engine lie. Tribute is real food (the
                // metabolism system makes it REAL): it arrives as grain,
                // spoil-dated, like any other haul.
                // TRIBUTE ARRIVES AS SENT (Steve 2026-12-28, C22): the
                // System's old x1.25 national routing is gone; what their
                // fields send is what reaches the pantry.
                // THEIR FIELDS PAY (break-it regional 2026-10-10): the old
                // code minted the full tribute from nothing — a starving
                // subordinate paid 4,000+ kcal/week forever while its own
                // pantry never moved. Same class as the covenant pool's
                // thin-air pour (fixed the same day): every fire pours
                // from its own stores. The sub's pantry is debited for
                // the owed amount; what they send arrives (C22), and
                // the arrival line names it. A shortfall is said aloud,
                // costs trust, and accrues arrears — like the pool's
                // short pours.
                try {
                  var _v = self.state.village || {}; _v.pantry = _v.pantry || [];
                  var _day = (self.state.scholar || {}).day || 0;
                  var _want = link.tributeKcalPerWeek;
                  var _sov = self._otherVillage(link.subordinate);
                  // A CONQUERED FIRE GIVES WHAT IT HAS (F1b): the week's tribute
                  // is what it can spare past the next few nights' food; the card's
                  // figure is what it sent (raidSources yokeSpare).
                  var _yoke = null;
                  if (link.conquered && _sov && self.yokeSpare) {
                    try { _yoke = self.yokeSpare(_sov, link.trust < 30, link.yokeLastKcal); } catch (eY) { console.warn('[hierarchy] yoke spare', eY && eY.message); }
                    link.yokeLastKcal = Math.max(0, Math.round(_sov.pantryKcal || 0));
                    if (_yoke) { _want = _yoke.send; link.tributeKcalPerWeek = _yoke.send; }
                  }
                  // DEPOSITGATE (2026-10-22, axis food-economy): the tribute
                  // receipt is an UNCONDITIONAL deposit decision — and the
                  // prodrebound-b2 DIAG showed it never reads the pantry
                  // sensor (15% of marginal-glut kcal). When OUR pantry reads
                  // plentiful (>4 fresh days; hungryStreak>=3 stands it
                  // down), the wagons are waved home: their grain stays in
                  // THEIR stores, the week counts as paid (a waiver is not a
                  // debt — no arrears), trust deepens (+1: they rode in
                  // ready). Behavioral at the decision, never a post-hoc
                  // trim — the food never leaves their pantry, and the
                  // waived contract is said aloud, never silent. No RNG here.
                  var _dgWaive = false;
                  try { _dgWaive = !!(self._depositGateOn && self._depositGateOn() && self.prodThrottleEngaged() && _sov); } catch (eDGW) {}
                  if (_dgWaive) {
                    self._trustGain(link, 1);
                    self._linkNote(link, 'tribute', self._ovName(link.subordinate) + ' rode in ready to pay; waved home — our shelves are full past tomorrow. (Waiver: the week counts paid, no arrears.)');
                    self.say(`🌾 Tribute wagons from ${self._ovName(link.subordinate)} turn at the gate — our shelves are full past tomorrow. "Eat well," we send back. "That IS your tribute this week." (Trust +1.)`);
                    try {
                      var _vv3 = self.state.village || {};
                      var _dg3 = (_vv3._depositGate = _vv3._depositGate || { days: {} });
                      var _d3 = ((self.state.scholar || {}).day || 0);
                      var _rec3 = (_dg3.days[_d3] = _dg3.days[_d3] || { shareEased: 0, returnEased: 0, bigHaulEased: 0, vids: [] });
                      _rec3.tributeWaived = (_rec3.tributeWaived || 0) + _want;
                    } catch (eDG3) {}
                  } else {
                  var _have = Math.max(0, Math.round((_sov && _sov.pantryKcal) || 0));
                  var _give = Math.min(_want, _have);
                  if (_sov) _sov.pantryKcal = _have - _give;
                  var _amt = _give;
                  if (_amt > 0) {
                    // PANTRY GRANULARITY (journey-deepening r19 2026-10-19):
                    // tribute is external food — it arrives in ≤500-kcal
                    // pieces via the default deposit path, never as one
                    // master slab (measured: 3000-4000 kcal single atoms,
                    // which the meal logic then ate whole). Same class as
                    // the 2026-10-16 haul/donation leak closure.
                    try {
                      if (self.tallySource) self.tallySource('tribute', 'yoke', _amt);
                      self.depositPantryPieces(_v, { name: 'Tribute grain from ' + self._ovName(link.subordinate), kcalEach: _amt, units: 1, spoilDay: _day + 21, safe: true, kgPerKcal: self.bulkFoodKgPerKcal() }, 500);
                    } catch (_e2) {
                      // Not lost on the road: what could not be laid in goes
                      // back to their stores (tribute is conserved, w8 2026-12-25).
                      console.warn('[tribute] vassal deposit', _e2);
                      if (_sov) _sov.pantryKcal = (_sov.pantryKcal || 0) + _give;
                      _give = 0; _amt = 0;
                    }
                  }
                  if (_yoke && _yoke.hide > 0) {
                    // Their food failing under the yoke: what they could spare
                    // is "lost on the road". It is their fear of the coming
                    // weeks, not a debt: nothing rides as arrears. Trust -4 is
                    // the old sabotage's (CONQUEST IS BLOOD, 2026-10-10).
                    link.trust = Math.max(0, link.trust - 4);
                    self._linkNote(link, 'sabotage', 'Tribute never came: ' + _yoke.hide.toLocaleString() + ' kcal "lost on the road". Their stores are failing. (trust -4)');
                    // MEMDEPTH (2026-10-13): them→haven direction — a recallable
                    // event of what THEY did to Haven, not just arrears math.
                    try { if (self.ovEvent) self.ovEvent(link.subordinate, 'their tribute arrived light — grain "lost on the road"', 'sabotage', 'theirs'); } catch (e3) { console.warn('[hierarchy] sabotage event', e3 && e3.message); }
                    self.say(`🌾 ${self._ovName(link.subordinate)}'s tribute never comes — ${_yoke.hide.toLocaleString()} kcal "lost on the road." Their stores are failing and they are afraid of the weeks ahead. Nobody believes the road. (Trust -4.)`);
                  } else if (_yoke && _want <= 0) {
                    self._linkNote(link, 'tribute', self._ovName(link.subordinate) + ' had nothing to spare past the next few nights\' food. Nothing owed.');
                    self.say(`🌾 Nothing comes from ${self._ovName(link.subordinate)} this week: they have only the next few nights' food, and they kept it. There is nothing to take that would not starve them.`);
                  } else if (_give >= _want) {
                    self._trustGain(link, 1);
                    self._linkNote(link, 'tribute', self._ovName(link.subordinate) + ' paid. The pantry grows.');
                    var _said = (typeof _amt === 'number' && isFinite(_amt)) ? _amt : _want;
                    if (R() < 0.35) self.say(`🌾 Tribute from ${self._ovName(link.subordinate)} arrives — ${_said.toLocaleString()} kcal of grain into the pantry. Their fields, our fire.`);
                  } else if (_give > 0) {
                    var _short = _want - _give;
                    link.arrears = (link.arrears || 0) + _short;
                    link.trust = Math.max(0, link.trust - 1);
                    self._linkNote(link, 'tribute', self._ovName(link.subordinate) + ' paid thin: ' + _give.toLocaleString() + ' of ' + _want.toLocaleString() + ' kcal. Arrears +' + _short.toLocaleString() + '.');
                    self.say(`🌾 ${self._ovName(link.subordinate)}'s tribute comes up thin — ${_give.toLocaleString()} of ${_want.toLocaleString()} kcal. They sent everything the wagons could carry, and it wasn't enough. The shortfall rides as arrears (+${_short.toLocaleString()} kcal). (Trust -1.)`);
                  } else {
                    link.arrears = (link.arrears || 0) + _want;
                    link.trust = Math.max(0, link.trust - 2);
                    self._linkNote(link, 'tribute', self._ovName(link.subordinate) + ' paid nothing — empty fields. Arrears +' + _want.toLocaleString() + '.');
                    self.say(`🌾 Nothing comes from ${self._ovName(link.subordinate)} this week — their fields are as empty as the wagons look. Hunger isn't defiance, but the ledger doesn't know the difference. (Arrears +${_want.toLocaleString()} kcal, trust -2.)`);
                  }
                  // ARREARS, CALLED IN (gap-arrears 2026-11-02): the week's
                  // tribute is settled above; the OLD debt is settled here,
                  // only while the call is out (link.arrearsCalled, staged
                  // by callInArrears). What their fields can spare AFTER
                  // this week's tribute rides home as back-payment: their
                  // pantry debited, Haven's pantry credited through the
                  // same deposit path as weekly tribute, arriving as sent
                  // (C22), arrears reduced by what they sent. Full
                  // settlement: trust +3 via _trustGain (the payTribute
                  // full-week number; mourning chokes the gain, never the
                  // settlement). Partial: no trust move — they tried.
                  // Empty: no extra penalty — the weekly shortfall above
                  // already charged, and hunger isn't defiance. A waived
                  // week (deposit gate) never reaches this branch: the
                  // wagons were waved home, and the old debt waits.
                  if (link.arrearsCalled && (link.arrears || 0) > 0) {
                    var _ahave = Math.max(0, Math.round((_sov && _sov.pantryKcal) || 0));
                    var _agive = Math.min(link.arrears, _ahave);
                    if (_sov) _sov.pantryKcal = _ahave - _agive;
                    var _aamt = _agive;
                    if (_aamt > 0) {
                      try {
                        if (self.tallySource) self.tallySource('tribute', 'yoke-back-paid', _aamt);
                        self.depositPantryPieces(_v, { name: 'Back-paid tribute from ' + self._ovName(link.subordinate), kcalEach: _aamt, units: 1, spoilDay: _day + 21, safe: true, kgPerKcal: self.bulkFoodKgPerKcal() }, 500);
                      } catch (_e3) {
                        console.warn('[tribute] vassal back-pay deposit', _e3);
                        if (_sov) _sov.pantryKcal = (_sov.pantryKcal || 0) + _agive;
                        _agive = 0;
                      }
                    }
                    if (_agive > 0) {
                      link.arrears -= _agive;
                      if (link.arrears <= 0) {
                        link.arrears = 0;
                        link.arrearsCalled = false;
                        var _again = self._trustGain(link, 3);
                        self._linkNote(link, 'arrears', self._ovName(link.subordinate) + ' back-paid ' + _agive.toLocaleString() + ' kcal. The old debt is settled (trust +' + _again + ').');
                        try { if (self.ledgerAdd) self.ledgerAdd('hierarchy', 'arrears-paid:' + link.subordinate); } catch (e4) {}
                        if (_again > 0) self.say(`📜 ${self._ovName(link.subordinate)}'s wagons carry the last of the old debt — ${_agive.toLocaleString()} kcal of back-paid tribute, and the ledger is clean. Debts end when they're paid. (Trust +${_again}.)`);
                        else self.say(`📜 ${self._ovName(link.subordinate)}'s wagons carry the last of the old debt — ${_agive.toLocaleString()} kcal of back-paid tribute, and the ledger is clean. Debts end when they're paid. The trust waits: they're still burying their dead.`);
                      } else {
                        self._linkNote(link, 'arrears', self._ovName(link.subordinate) + ' back-paid ' + _agive.toLocaleString() + ' kcal. Old debt now ' + link.arrears.toLocaleString() + ' kcal.');
                        try { if (self.ledgerAdd) self.ledgerAdd('hierarchy', 'arrears-paid:' + link.subordinate); } catch (e4) {}
                        self.say(`📜 ${self._ovName(link.subordinate)} sends ${_agive.toLocaleString()} kcal against the old debt — all their fields could spare after this week's tribute. The ledger still holds ${link.arrears.toLocaleString()} kcal. The call stays out; the debt waits, week by week.`);
                      }
                    } else {
                      self._linkNote(link, 'arrears', self._ovName(link.subordinate) + ' could back-pay nothing — empty fields after this week\'s tribute. The old debt waits.');
                      self.say(`📜 The wagons came for ${self._ovName(link.subordinate)}'s old debt and found empty fields — this week's tribute took what there was. The debt waits; hunger isn't defiance.`);
                    }
                  }
                  } // end else (no DEPOSITGATE waiver — the normal receive path)
                } catch (e) {}
              }
              // THEIR SPEAKER LIVES OR DIES IN THE SIM (regional audit
              // 2026-10-09): the catch-up sim kills named people. If the
              // designated speaker is dead, the mirror succession beat fires
              // — this is what theirLeaderDied was built for, and nothing
              // ever called it. Backfills older links, then watches.
              try {
                var _other = link.subordinate === HOME ? link.primary : link.subordinate;
                if (_other && _other !== HOME) {
                  if (!link.theirSpeaker) {
                    self._designateSpeaker(link);
                  } else {
                    var _ov = self._otherVillage(_other);
                    var _ros = (_ov && _ov.roster) || [];
                    var _sp = null;
                    for (var _si = 0; _si < _ros.length; _si++) {
                      if (_ros[_si] && _ros[_si].id === link.theirSpeaker.id) { _sp = _ros[_si]; break; }
                    }
                    if (_sp && !_sp.alive) {
                      link.theirSpeaker = null;
                      self.theirLeaderDied(link.id);
                      if (link.status === 'active') self._designateSpeaker(link);
                    }
                  }
                }
              } catch (_e2) {}
            } catch (e) {}
          })(this, links[i]);
        }
        // OLD SLIGHTS FADE (journey-scale r2 2026-10-11): the shut door used
        // to be permanent — negative opinion never moved except through
        // deeds, so opinion <= -20 closed the table forever and the decline
        // line lied ("isn't shut forever"). Now slights ease +1/week toward
        // 0 for villages Haven has no live link with. The fast lane is still
        // lived contact (join +5, codex +3, deeds); this is the slow lane.
        // A raid's -40 takes a season to thaw; a cold decline's -5 is gone
        // in five weeks. Paced in weeks, never speedrunnable.
        try {
          var _ovs = this.state.otherVillages || [];
          for (var _oi = 0; _oi < _ovs.length; _oi++) {
            var _ov2 = _ovs[_oi];
            if (!_ov2 || _ov2.id === HOME) continue;
            if ((_ov2.opinion || 0) >= 0) continue;
            // 2026-11-18: linked villages thaw too. Every neighbour was
            // linked to Haven, so none ever thawed, and by day 60 they all
            // sat at -50 to -100 and refused every titan call.
            _ov2.opinion = Math.min(0, (_ov2.opinion || 0) + 1);
          }
        } catch (_e3) {}
      } catch (e) {}
    },

    // ---------- DEMANDS & OBLIGATIONS ----------

    // primaryDemand: "send your best when they call." The primary calls.
    primaryDemand(linkId, why) {
      var link = null;
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || link.subordinate !== HOME || link.pendingDemand) return null;
      // The kind is the master's reason (tributeWeek.js tributeDemandWhy);
      // a call without one keeps the old mix.
      var kind = (why === 'tribute' || why === 'aid' || why === 'counsel') ? why : pick(['tribute', 'tribute', 'aid', 'counsel']);
      link.lastDemandWeek = this._week();
      var d = { kind: kind };
      if (kind === 'tribute') {
        d.costKcal = Math.round(link.tributeKcalPerWeek * 0.5);
        d.detail = `An extra ${d.costKcal.toLocaleString()} kcal, now. "The season is hard."`;
      } else if (kind === 'aid') {
        d.detail = `Send your best for three days. "${this._ovName(link.primary)} needs hands it can trust."`;
      } else {
        d.detail = `Counsel. "${this._ovName(link.primary)} wants Haven's read on the season."`;
      }
      d.day = (this.state.scholar || {}).day || 0; d.waitsForAnswer = true;
      link.pendingDemand = d;
      this._linkNote(link, 'demand', 'The primary called: ' + kind + '.');
      this.say(`📯 ${this._ovName(link.primary)} calls on the obligation: ${d.detail} Honor it, or refuse — both are remembered.`);
      return d;
    },

    answerDemand(linkId, accept) {
      var link = null;
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || !link.pendingDemand) return null;
      if (link.status !== 'active') {
        // THE TABLE IS GONE (break-it regional 2026-10-10): a demand
        // outliving its link used to be honor-able — tribute food left the
        // pantry for a broken bond. Dead links hold no obligations.
        link.pendingDemand = null;
        this.say('That bond is broken — there is no one left at the other end of the table. The demand dies with it.');
        return null;
      }
      var d = link.pendingDemand;
      link.pendingDemand = null;
      var tGain = 8;
      if (accept) {
        if (d.kind === 'tribute') {
          // HONOR IS PROPORTIONAL (break-it regional 2026-10-09): the old
          // code granted the full +8 trust even when the pantry was empty
          // and 0 kcal moved — free trust, and "It hurts" said over an
          // empty-handed gesture. Now the trust follows the food.
          var want = d.costKcal || 0;
          var paid = this._removePantryKcal(want);
          try { if (this.tributeToMaster) this.tributeToMaster(link, paid); } catch (eTM) { console.warn('[tribute] call to master', eTM); }
          var frac = want > 0 ? Math.min(1, paid / want) : 1;
          tGain = Math.round(8 * frac);
          if (frac >= 1) {
            this.say(`You send ${paid.toLocaleString()} kcal. It hurts. That's rather the point of tribute.`);
          } else {
            link.arrears = (link.arrears || 0) + Math.round(want - paid);
            this.say(`You send ${paid.toLocaleString()} of ${want.toLocaleString()} kcal — all the pantry holds. They count the gap; the arrears grow teeth.`);
            try { if (this._nudgeOpinion) this._nudgeOpinion(link.primary, -2, 'tribute-short'); } catch (e) {}
          }
        } else if (d.kind === 'aid') {
          // BREAK-IT travel r12: the loan needs a body that can walk out —
          // _availableRepresentative, not the social speaker (who might be
          // foraging, away, or the player — the old code loaned the
          // player's own id and announced a walk-out that never happened).
          var rep = this._availableRepresentative();
          var m = this.mshipState();
          var day0 = (this.state.scholar || {}).day || 0;
          if (rep) {
            if (m.loaned && day0 < (m.loaned.untilDay || 0)) {
              // LOANS DON'T CLOBBER (break-it regional 2026-10-09): the old
              // code overwrote m.loaned silently — a representative already
              // abroad had their record erased. Extend or send word instead.
              var ln = 'Someone';
              try { ln = String(this.displayName(m.loaned.vid)).split(' ')[0]; } catch (e) {}
              if (m.loaned.to === link.primary) {
                m.loaned.untilDay = (m.loaned.untilDay || day0) + 3;
                tGain = 4;
                this.say(`${ln} is already at ${this._ovName(link.primary)}'s fire — you send word they stay on three more days. It counts, barely.`);
              } else {
                tGain = 3;
                this.say(`${ln} is already serving at ${this._ovName(m.loaned.to)}'s fire — you can't send them twice. You send word and promises instead. They note the difference.`);
              }
            } else {
              m.loaned = { vid: rep.id, untilDay: day0 + 3, to: link.primary };
              var rn = 'Someone';
              try { rn = String(this.displayName(rep.id)).split(' ')[0]; } catch (e) {}
              this.say(`${rn} walks out to serve ${this._ovName(link.primary)} for three days. Still ours — membership needs no presence.`);
            }
          } else {
            // nobody to send — honoring anyway used to grant the full +8.
            tGain = 3;
            this.say(`There's no one to send — Haven's bench is empty. You send word and promises instead. They note the difference.`);
          }
        } else {
          this.say('You give them your honest read. Counsel is cheap; honesty isn\'t.');
        }
        tGain = this._trustGain(link, tGain);
        this._linkNote(link, 'demand', 'Honored the call (' + d.kind + ', trust +' + tGain + ').');
        try { this.stirRegion('aid', 'demand:' + link.primary); } catch (e) {}
        this.say(`The obligation is honored. Trust with ${this._ovName(link.primary)} runs ${this.trustWord(link.trust)}.`);
      } else {
        link.trust = Math.max(0, link.trust - 15);
        this._linkNote(link, 'demand', 'REFUSED the call (' + d.kind + ', trust -15).');
        this.say(`You refuse ${this._ovName(link.primary)}. The air changes — trust runs ${this.trustWord(link.trust)}. Refusals are remembered longer than payments.`);
      }
      return true;
    },

    // ---------- PROVING WORTH ----------

    // proveWorth: subordinate deeds feed the link. The climb is the same
    // verbs as the rest of the game: do things, be seen, be valued.
    proveWorth(linkId, vid, mag) {
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) {
        if (links[i].id !== linkId) continue;
        var link = links[i];
        if (link.status !== 'active' || link.subordinate !== HOME) return;
        var gain = this._trustGain(link, Math.min(6, Math.max(1, Math.round((mag || 0) / 3))));
        if ((mag || 0) >= 8) this._linkNote(link, 'worth', 'Proved worth (deed, mag ' + mag + ').');
        return gain;
      }
      return 0;
    },

    // ---------- THE VASSAL'S GAMBIT ----------

    // breakLink: always an option, always with consequences. The graph
    // remembers — broken links stay in history.
    breakLink(linkId, how) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active') return null;
      link.status = 'broken';
      link.pendingDemand = null; // demands die with the link (break-it 2026-10-10)
      link.pendingDefense = null; link.pendingTradeCall = null; link.pendingCovenantCrisis = null;
      link.pendingRenegotiation = null; // the grief-beat dies with the link — breakLink says the break aloud below
      // THE MOMENT SURVIVES (break-it regional 2026-10-10): a pending first
      // accord died WITH the link's object while state.pendingAccord kept
      // pointing at the corpse — and the accord buttons only render for
      // ACTIVE links, so answerAccord's dead-link branch could never fire
      // from the UI. The Regional Dawn moment was lost silently: the exact
      // failure the restage was built to prevent. Break it aloud HERE
      // instead — the gesture dies unmade, said plainly, and the next link
      // restages it via accordUnanswered.
      if (this.state.pendingAccord && this.state.pendingAccord.linkId === link.id) {
        this.state.pendingAccord = null;
        this.state.accordUnanswered = true;
        this._linkNote(link, 'accord', 'The first gesture died unmade with the link.');
        this.say(`The first gesture dies unmade — the link with ${this._ovName(this._linkOther(link, HOME))} is gone before Haven ever came to their fire. They'll remember the silence longer than any gift. The next fire gets the gesture instead.`);
      }
      var other = this._linkOther(link, HOME);
      var weAreSub = link.subordinate === HOME;
      var isPeer = (link.kind === 'covenant' || link.kind === 'trade');
      var ov = this._otherVillage(other);
      // 'walked' (break-it regional r3 2026-10-11): a clean walk from a
      // binding beat — not a betrayal, not a gambit. The relationship's own
      // logic is a soft parting (opinion -10), not the vassal's-gambit
      // -30 and "broke faith" copy. docs/SCALE.md: "No punishment beyond
      // the relationship's own logic."
      var hit = how === 'gambit' ? 30 : (how === 'walked' ? 10 : 15);
      if (isPeer && (how === 'released' || how === 'seceded')) hit = 5; // an honored parting, not a betrayal
      if (ov) ov.opinion = Math.max(-100, Math.min(100, (ov.opinion || 0) - hit));
      this._linkNote(link, 'broken', 'Link broken (' + (how || 'severed') + ').');
      // MEMDEPTH (2026-10-13): the break is a recallable event, not just a
      // number. Direction matters: Haven breaking faith vs them walking out.
      try {
        if (this.ovEvent) {
          var _bwhat, _bdir = 'haven';
          if (isPeer && (how === 'released')) _bwhat = 'Haven let us walk out of the ' + (link.kind === 'covenant' ? 'covenant' : 'trade league') + ' with honor';
          else if (isPeer && (how === 'seceded' || how === 'revolt')) { _bwhat = 'we tore out of the ' + (link.kind === 'covenant' ? 'covenant' : 'trade league'); _bdir = 'theirs'; }
          else if (how === 'gambit') _bwhat = 'Haven broke faith';
          else if (how === 'walked') _bwhat = 'Haven walked from the table cleanly';
          else if (how === 'revolt') { _bwhat = 'we threw off Haven\'s yoke'; _bdir = 'theirs'; }
          else _bwhat = 'Haven severed the link';
          this.ovEvent(other, _bwhat, 'faith-broken', _bdir);
        }
      } catch (e2) {}
      try {
        this.seedGossip('broke_' + link.id, { loyal: -6 }, (this.npcIds ? this.npcIds().slice(0, 4) : []));
      } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'broke:' + other + ':' + (how || '')); } catch (e) {}
      if (isPeer) {
        var kindName = link.kind === 'covenant' ? 'covenant' : 'trade league';
        if (how === 'released') {
          this.say(`🤝 Haven lets ${this._ovName(other)} walk out of the ${kindName} with honor — no chains, no hard words. They'll remember the letting-go longer than the league.`);
        } else if (how === 'seceded' || how === 'revolt') {
          this.say(`⛓️‍💥 ${this._ovName(other)} tears out of the ${kindName} — ${how === 'revolt' ? 'the yoke is thrown off, loudly' : 'the league couldn\'t hold them'}. Word travels: the ${kindName} bleeds.`);
        } else {
          this.say(`The ${kindName} with ${this._ovName(other)} is broken (${how || 'severed'}). What was built over weeks comes apart in a sentence.`);
        }
        return true;
      }
      if (weAreSub && how === 'gambit') {
        this.say(`🗡️ The vassal's gambit: Haven breaks with ${this._ovName(other)}. No more tribute, no more calls — and no more protection. Word will travel: Haven broke faith.${this.ovOpinionExplain ? this.ovOpinionExplain(other) : ''}`);
      } else if (how === 'walked') {
        this.say(`🚶 Haven walks from the table cleanly — no blades, no hard words. The bond ends where it stood, honestly.`);
      } else if (how === 'changed') {
        // changing masters (tributeWeek.js changeMasters) says it itself
      } else {
        this.say(`The link with ${this._ovName(other)} is broken (${how || 'severed'}). What was built over weeks comes apart in a sentence.`);
      }
      return true;
    },

    // ---------- THE CLIMB ----------

    // renegotiateLink: the subordinate's eternal verb — better terms, earned.
    renegotiateLink(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || link.subordinate !== HOME) return null;
      // THE TABLE IS A WEEKLY VERB (break-it regional 2026-10-09): the old
      // code let a player grind renegotiate/bid round after round in one
      // sitting — tribute to the 500 floor in an afternoon, trust bought
      // back with deeds. The climb is paced in weeks, like the tribute.
      var wk = this._week();
      if (link.lastTableWeek === wk) {
        this.say('They\'re still chewing on the last round — the table is a weekly verb. Give it a week.');
        return false;
      }
      link.lastTableWeek = wk;
      var rep = this.representative();
      var score = 50 + (rep ? rep.standing / 2 : 0) + link.trust / 4 + R() * 20 - 10;
      if (score >= 55) {
        link.tributeKcalPerWeek = Math.max(500, Math.round(link.tributeKcalPerWeek * 0.75));
        link.trust = Math.max(0, link.trust - 5);
        this._linkNote(link, 'renegotiated', 'Tribute cut to ' + link.tributeKcalPerWeek.toLocaleString() + ' kcal/week.');
        this.say(`Haven renegotiates: tribute down to ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. They didn't like it. They respected it.`);
        return true;
      }
      link.trust = Math.max(0, link.trust - 5);
      this.say('Haven pushes for better terms. They don\'t budge — and they note the push.');
      return false;
    },

    // bidForPrimacy: the climb made playable. When the subordinate's standing
    // approaches the primary's, the table can turn — if the trust is there.
    bidForPrimacy(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || link.subordinate !== HOME) return null;
      var ourS = 0, theirS = 0;
      try { ourS = this.regionalStanding(); theirS = this.villageStandingOf(link.primary); } catch (e) {}
      if (ourS < theirS * 0.9) {
        this.say(`Not yet. Haven's standing (${ourS}) against theirs (${theirS}) — they'd laugh. Grow first: deeds, tribute paid, trust.`);
        return null;
      }
      // THE TABLE IS A WEEKLY VERB (break-it regional 2026-10-09) — shared
      // with renegotiateLink: one hard conversation per week.
      var bwk = this._week();
      if (link.lastTableWeek === bwk) {
        this.say('They\'re still chewing on the last round — the table is a weekly verb. Give it a week.');
        return null;
      }
      link.lastTableWeek = bwk;
      if (link.trust >= 60) {
        // THE TABLE TURNS
        var old = link.primary;
        var oldArrears = link.arrears || 0;
        link.primary = HOME; link.subordinate = old;
        link.trust = Math.max(0, link.trust - 10);
        // THE BOOKS BURN (break-it regional 2026-10-10, third pass): the flip
        // used to zero old arrears silently — refuse tribute for weeks, then
        // turn the table and the debt vanishes. That's a designed reset
        // (the new primary writes the books), but it has to be SAID: silent
        // forgiveness is an exploit-shaped honesty hole.
        link.arrears = 0; link.tributePaidWeek = -1;
        this._linkNote(link, 'flipped', 'Primacy flipped: Haven is primary.' + (oldArrears > 0 ? ' Old arrears ' + oldArrears.toLocaleString() + ' kcal burned with the old table.' : ''));
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'primacy:' + old); } catch (e) {}
        this.say(`👑 The table turns: ${this._ovName(old)} bows to HAVEN now. Earned — every deed, every tribute, every honored call. Nobody likes it. Everybody respects it.` + (oldArrears > 0 ? ` The old books burn — the ${oldArrears.toLocaleString()} kcal Haven owed dies with the old table. Nobody mentions it. Everybody knows.` : ''));
        return 'flipped';
      }
      // not trusted enough to flip — settle for better terms
      link.tributeKcalPerWeek = Math.max(500, Math.round(link.tributeKcalPerWeek * 0.5));
      link.trust = Math.max(0, link.trust - 10);
      this._linkNote(link, 'renegotiated', 'Bid for primacy settled: tribute halved.');
      this.say(`Haven bids for primacy. They won't flip — not yet, not at this trust — but the tribute halves. The climb continues.`);
      return 'terms';
    },

    // ---------- SUCCESSION ----------

    // _trustGain: the single choke point for trust GAINS. While a link's
    // village grieves (mourningUntil, set by a speaker death), no gains
    // land — grief is not bought off. Every positive gain stamps
    // lastKeptDay: the link is being fed. Returns the gain actually applied
    // (honest copy upstream).
    _trustGain(link, n) {
      try {
        if (!link || !(n > 0)) return 0;
        var day = (this.state.scholar || {}).day || 0;
        if (link.mourningUntil && day < link.mourningUntil) return 0;
        link.lastKeptDay = day;
        link.trust = Math.min(100, link.trust + n);
        return n;
      } catch (e) { return 0; }
    },

    // _linkNeglected: neglect is the snap's other half. A link fed within
    // the last 14 days — tribute current (tributePaidWeek) or any
    // trust-granting deed (lastKeptDay) — is kept, and a kept link survives
    // its speaker's death. A starved one doesn't. Fresh links fall back to
    // formation day: the first two weeks are never neglect.
    _linkNeglected(link) {
      try {
        var day = (this.state.scholar || {}).day || 0;
        var lastKept = (link.lastKeptDay != null) ? link.lastKeptDay : (link.day || 0);
        var tw = link.tributePaidWeek || -1;
        if (tw >= 0) lastKept = Math.max(lastKept, tw * 7);
        return (day - lastKept) >= 14;
      } catch (e) { return false; }
    },

    // _markMourning: a speaker died — the village grieves for 7 days. No
    // trust gains land in that window (see _trustGain). The link itself
    // holds: it is with the village, not the person, and the new speaker
    // inherits it.
    _markMourning(link) {
      try {
        var day = (this.state.scholar || {}).day || 0;
        link.mourningUntil = Math.max(link.mourningUntil || 0, day + 7);
      } catch (e) {}
    },

    // onLeaderDeath: deaths shake hierarchies. Wired into registerDeath
    // (which the mantle-passing calls). The representative or the player —
    // when either falls, every link shakes.
    onLeaderDeath(vid) {
      try {
        if (!vid) return;
        var rep = null;
        try { rep = this.representative(); } catch (e) {}
        if (vid !== this.villagerId && (!rep || vid !== rep.id)) return;
        var links = this.villageLinks(HOME);
        if (!links.length) return;
        var nm = 'them';
        try { nm = String(this.displayName(vid)).split(' ')[0]; } catch (e) {}
        this.say(`🕯️ ${nm} is dead — and the dead hold no treaties. Every link Haven has shakes.`);
        // FUNERALMEND (sim-funeral-mend-b 2026-11-14): the rite mends
        // every link this funeral shook — the ones successionCrisis
        // returned 'shaken' for (haircut landed, no beat staged). Beat
        // links ('grace'), peer-league links (their crisis beat), grieving
        // links (no new haircut) and broken links are not mend candidates.
        var _shaken = [];
        for (var i = 0; i < links.length; i++) {
          try {
            var _dl = links[i];
            // SUCCPOLITY (sim-succpolity 2026-10-15, sim-findings #301):
            // the new speaker inherits the village's standing — stamp what
            // the bond held before the shake so the polity bars can read the
            // inheritance for the proving window. The chaos below still
            // fires in full (haircut, mourning, tribute moves, neglect snap).
            if (this._succPolityGate()) {
              var _sd = (this.state.scholar || {}).day || 0;
              _dl._succDay = _sd; _dl._succTrust = _dl.trust;
            }
            // peer leagues shake covenant-style, not vassal-style
            if (_dl.kind === 'covenant' || _dl.kind === 'trade') this.covenantCrisis(_dl.id, 'leader-death');
            else if (this.successionCrisis(_dl.id) === 'shaken') _shaken.push(_dl);
          } catch (e) {}
        }
        if (_shaken.length && this._funeralMendGate()) {
          try { this._funeralMend(nm, _shaken); } catch (e) {}
        }
      } catch (e) {}
    },

    // _funeralMend: the funeral rite mends every link the funeral shook
    // (sim-funeral-mend-b 2026-11-14). The village mourns together: one
    // feast from the pantry, 1,500 kcal per shaken link (the tend price),
    // buys the -8 haircut back — in full when the pantry pays, in
    // proportion from a thin pantry, not at all when it is empty. The
    // gain routes through _trustGain with the mourning window lifted for
    // the rite itself (the SUCCGRACE-beat pattern: save, clear, gain,
    // restore); mourning, the tribute moves and the neglect snap stand.
    // Voiced: the funeral names the dead, the mended fires and the feast
    // kcal, and a shortfall is said aloud, never mended silently. A link
    // gets the beat OR the mend, never both — beat-pending links are
    // skipped here (their beat is their repair). Counters live at
    // state.village.funeralMendStats, created only on this path.
    // PARTIAL VOICE (journey-crisis r216 2026-11-15): a thin pantry buys
    // back only part of the -8 (600 kcal -> +3), so the public line must
    // not claim the full -8 on a partial mend — it states the true total
    // gain instead. The full claim stays verbatim when every mended link
    // got the whole +8.
    _funeralMend(nm, shaken) {
      var mended = [], shorted = [], spent = 0, gainTotal = 0, gainFull = true;
      for (var i = 0; i < shaken.length; i++) {
        var link = shaken[i];
        if (!link || link.status !== 'active' || link.pendingRenegotiation) continue;
        var paid = this._removePantryKcal(1500);
        if (!(paid > 0)) { shorted.push(link); continue; }
        var gain = Math.round(8 * Math.min(1, paid / 1500));
        var mourn = link.mourningUntil || 0;
        link.mourningUntil = 0;
        var got = this._trustGain(link, gain);
        link.mourningUntil = mourn;
        if (got > 0) {
          mended.push(link);
          spent += paid;
          gainTotal += got;
          if (got < 8) gainFull = false;
          this._linkNote(link, 'funeral-mend', 'Funeral feast fed this fire (' + paid.toLocaleString() + ' kcal, trust +' + got + ') — the -8 bought back with grain.');
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'funeral-mend:' + this._linkOther(link, HOME)); } catch (e) {}
        } else {
          shorted.push(link);
        }
      }
      var self = this;
      var names = function (arr) {
        return arr.map(function (l) { return self._ovName(self._linkOther(l, HOME)); }).join(', ');
      };
      if (mended.length) {
        var v = this.state.village || {};
        var fm = v.funeralMendStats || (v.funeralMendStats = { funerals: 0, linksMended: 0, kcalSpent: 0 });
        fm.funerals += 1; fm.linksMended += mended.length; fm.kcalSpent += spent;
        // r216: the trust claim follows the actual gain — a partial mend
        // never claims the full -8 (see the PARTIAL VOICE note above).
        var claim = gainFull
          ? '(Trust mended — the -8 bought back with grain.)'
          : '(Trust +' + gainTotal + ' — the feast could not buy back the full -8.)';
        if (!shorted.length) {
          this.say(`🕯️ ${nm}'s funeral feast: ${spent.toLocaleString()} kcal from the pantry, and every shaken fire is fed — ${names(mended)}. The village mourns together, and the links hold because the dead are honored, not because the grief was forgotten. ${claim}`);
        } else {
          this.say(`🕯️ ${nm}'s funeral feast: ${spent.toLocaleString()} kcal from the pantry feeds ${names(mended)} — the village mourns together, and those links hold because the dead are honored. ${claim}`);
          this.say(`The pantry could not feed ${names(shorted)}'s fire — no grain to spare for the feast. The mend waits; the grief does not. (Trust stays shaken.)`);
        }
      } else if (shorted.length) {
        this.say(`🕯️ ${nm}'s funeral feast: the pantry holds nothing to feed a shaken fire — ${names(shorted)} go unmended. The village mourns together anyway; the links stay shaken. (Trust -8 stands.)`);
      }
      return { mended: mended.length, shorted: shorted.length, spent: spent };
    },

    // successionCrisis: Haven's speaker is dead — the representative or
    // the player. Every link shakes, but the link is with the VILLAGE, not
    // the person (round-5 winrate 2026-10-10): the new speaker inherits it.
    // The cost is a trust haircut (-8, not -15) plus a 7-day mourning window
    // with no trust gains — and the chaos is still leverage (they install
    // their own, tribute moves). The snap survives only for the neglected:
    // trust under 20 with no upkeep for 14+ days. Death + neglect kills;
    // death alone doesn't.
    // _griefLeverage: the x1.5 grief-leverage grab, capped. Grief is
    // leverage — twice per link. The third grab is refused aloud (the
    // caller voices it): the table has heard the grief card before.
    // Returns true when the grab landed. (gap-closure 2026-10-17: uncapped
    // stacking compounded 5k→35k/week across five primary-speaker deaths
    // in one season — the exponent, not the fiction, was the bug. The
    // GRIEF COALESCES guard covers burst deaths inside the mourning
    // window; this covers the slow burn across a season.)
    _griefLeverage(link) {
      var grabs = link.griefGrabs || 0;
      if (grabs >= 2) return false;
      link.griefGrabs = grabs + 1;
      link.tributeKcalPerWeek = Math.round(link.tributeKcalPerWeek * 1.5);
      return true;
    },
    successionCrisis(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active') return null;
      // successionCrisis: Haven's speaker is dead — the representative or
      // the player. Every link shakes, but the link is with the VILLAGE, not
      // the person (round-5 winrate 2026-10-10): the new speaker inherits it.
      // The cost is a trust haircut (-8, not -15) plus a 7-day mourning window
      // with no trust gains — and the chaos is still leverage (they install
      // their own, tribute moves). The snap survives only for the neglected:
      // trust under 20 with no upkeep for 14+ days. Death + neglect kills;
      // death alone doesn't. Young links (<21d) get a different grief:
      // a staged renegotiation beat instead of the mourning window — the
      // beat's answers grant trust, so mourning would gag them. Fiction:
      // they're still deciding what Haven is; grief delays the verdict.
      var day0 = (this.state.scholar || {}).day || 0;
      var other = link.subordinate === HOME ? link.primary : link.subordinate;
      // GRIEF COALESCES (longsim travel 2026-10-11): one funeral doesn't
      // become five. A link already grieving — a young-link beat already
      // staged, or an older link inside its mourning window — doesn't take
      // another haircut, another beat, or another leverage grab from a new
      // death. The first death keeps its full designed force; the cascade
      // doesn't multiply. (Measured: 5 leader deaths in 3 days cost -40
      // trust per link and compounded tribute x1.5 four times, making the
      // BELONG road's trust>=50 bar unreachable for any player who fights —
      // and the win gate requires fighting.) The neglect snap still runs:
      // death + neglect kills, even mid-grief.
      if (link.pendingRenegotiation || (link.mourningUntil || 0) > day0) {
        if (!link.pendingRenegotiation) this._markMourning(link); // still burying people; beat answers stay ungagged
        this._linkNote(link, 'succession', 'Another death while the link already grieves — the grief is priced in; the new speaker inherits the same table.');
        if (link.trust < 20 && this._linkNeglected(link)) {
          this.say('In the chaos, the neglected link snaps — no tribute, no deeds, no one left who kept it. Nobody meant it. That\'s how these things go.');
          this.breakLink(link.id, 'succession');
          return 'broken';
        }
        return 'grieving';
      }
      if (day0 - (link.day || 0) < 21) {
        link.trust = Math.max(0, link.trust - 8);
        if (!link.pendingRenegotiation) {
          link.pendingRenegotiation = { day: day0, sub: link.subordinate === HOME };
          this._linkNote(link, 'succession', 'Young link: grief delays the verdict — a renegotiation is staged. (trust -8)');
          if (link.subordinate === HOME) {
            this.say(`With Haven grieving, ${this._ovName(other)} installs their own speaker at the table — but the bond is young, and they're still deciding what Haven is. The new speaker wants to talk before the tribute changes. Grief delays the verdict: send grain (1,500 kcal), send a speaker (2 days), or let the silence answer. (Trust -8.)`);
          } else {
            this.say(`${this._ovName(other)} watches to see if Haven holds without its dead. The bond is young — they're still deciding what Haven is, and grief delays the verdict. They'll test the link — count on it, unless Haven answers first: send grain (1,500 kcal), send a speaker (2 days), or let the silence answer. (Trust -8.)`);
          }
        }
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'succession-grace:' + other); } catch (e) {}
        return 'grace';
      }
      link.trust = Math.max(0, link.trust - 8);
      this._markMourning(link);
      if (link.subordinate === HOME) {
        // their leverage grows in our chaos: they install their own
        if (this._griefLeverage(link)) {
          this._linkNote(link, 'succession', 'They installed their own speaker. Tribute up to ' + link.tributeKcalPerWeek.toLocaleString() + '. (trust -8)');
          this.say(`With Haven grieving, ${this._ovName(other)} installs their own speaker at the table. Tribute rises to ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. Grief is leverage, and they know it. The link holds — it was never with one person. (Trust -8.)`);
        } else {
          this._linkNote(link, 'succession', 'They installed their own speaker — but the grief card is spent. Tribute unchanged at ' + link.tributeKcalPerWeek.toLocaleString() + '. (trust -8)');
          this.say(`With Haven grieving again, ${this._ovName(other)} installs their own speaker at the table — and reaches for the grief card once more. The table has heard it before: the grief card is spent. Tribute stays at ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. The link holds — it was never with one person. (Trust -8.)`);
        }
      } else {
        // our subordinate tests whether we hold — they smell the weakness
        // and press the tribute DOWN while the chair is empty. The old -10
        // trust stack is gone with the old -15: one death doesn't wipe
        // weeks anymore; the test is leverage, not a wipe.
        link.tributeKcalPerWeek = Math.max(500, Math.round(link.tributeKcalPerWeek * 0.75));
        this._linkNote(link, 'succession', this._ovName(other) + ' pressed tribute down in Haven\'s chaos. (trust -8)');
        this.say(`${this._ovName(other)} watches to see if Haven holds without its dead — and presses the tribute down to ${link.tributeKcalPerWeek.toLocaleString()} kcal/week while the chair is empty. They'll test the link. Count on it. (Trust -8.)`);
      }
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'succession:' + other); } catch (e) {}
      if (link.trust < 20 && this._linkNeglected(link)) {
        this.say('In the chaos, the neglected link snaps — no tribute, no deeds, no one left who kept it. Nobody meant it. That\'s how these things go.');
        this.breakLink(link.id, 'succession');
        return 'broken';
      }
      // SUCCGRACE (sim-succgrace 2026-10-15, sim-findings #321, env-gated,
      // default OFF): a Haven-primary link below the seasoned bar at the
      // funeral that would dissolve the realm aloud gets an answerable
      // renegotiation beat instead of the silent verdict — the
      // young_links_get_grace idiom extended to succession day. The chaos
      // above is untouched (haircut landed, mourning marked, tribute moved,
      // neglect checked). While the beat is pending the link holds its
      // fire's place in the polity read (_linkSeasoned); answered, the link
      // follows the beat's normal resolution; unanswered, the realm
      // dissolves aloud exactly as today.
      if (this._succGraceGate() && link.status === 'active' && !link.pendingRenegotiation &&
          link.primary === HOME && (day0 - (link.day || 0)) >= 30 &&
          !this._linkSeasoned(link, !!link.conquered, true) &&
          this.state.nationalLive && !this._havenPolity()) {
        link.pendingRenegotiation = { day: day0, sub: false, succgrace: true };
        this._linkNote(link, 'succession', 'Sub-bar link at the funeral — grief delays the verdict: a renegotiation is staged. (trust -8)');
        this.say(`${this._ovName(other)}'s new speaker sends word: the bond is fraying — trust runs ${this.trustWord(link.trust)}, below what the realm stands on. The realm will come apart unless the new bearer answers: send grain (1,500 kcal), send a speaker (2 days), or let the silence answer. Grief delays the verdict — seven days. (Trust -8.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'succession-grace:' + other); } catch (e) {}
        return 'grace';
      }
      return 'shaken';
    },

    // theirLeaderDied: the mirror — called when word comes (gossip, catch-up
    // sim) that the other village's speaker is dead. Chaos is opportunity,
    // but the link is with the VILLAGE (round-5 winrate 2026-10-10): the new
    // speaker inherits it. Cost: a trust haircut (-8, not -15) and 7 days of
    // mourning with no trust gains. It never snaps the link by itself —
    // unless the link was already neglected (trust under 20, no upkeep for
    // 14+ days). Neglect plus death kills; death alone doesn't.
    theirLeaderDied(linkId) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active') return null;
      // peer leagues shake covenant-style
      if (link.kind === 'covenant' || link.kind === 'trade') return this.covenantCrisis(link.id, 'their-speaker-died');
      var _tldDay = (this.state.scholar || {}).day || 0;
      // GRIEF COALESCES (longsim travel 2026-10-11): same as successionCrisis —
      // one funeral doesn't become five. A link already grieving takes no new
      // haircut and no new tribute move from another death; the neglect snap
      // still runs.
      if (link.pendingRenegotiation || (link.mourningUntil || 0) > _tldDay) {
        if (!link.pendingRenegotiation) this._markMourning(link);
        this._linkNote(link, 'succession', 'Word of another death while the link already grieves — the grief is priced in.');
        if (link.trust < 20 && this._linkNeglected(link)) {
          this.say('In the chaos, the neglected link snaps — no tribute, no deeds, no one left who kept it. Nobody meant it. That\'s how these things go.');
          this.breakLink(link.id, 'succession');
          return 'broken';
        }
        return 'grieving';
      }
      link.trust = Math.max(0, link.trust - 8);
      this._markMourning(link);
      var other = link.subordinate === HOME ? link.primary : link.subordinate;
      if (link.subordinate === HOME) {
        link.tributeKcalPerWeek = Math.max(500, Math.round(link.tributeKcalPerWeek * 0.75));
        this._linkNote(link, 'succession', 'Their speaker died; Haven renegotiated in the chaos. The link holds to the village. (trust -8)');
        this.say(`Word comes: ${this._ovName(other)}'s speaker is dead. In the chaos, Haven renegotiates — tribute down to ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. The link holds: it was never with one person. They grieve; the gains wait. (Trust -8.)`);
      } else {
        if (this._griefLeverage(link)) {
          this._linkNote(link, 'succession', 'Haven installed its own speaker at their table. The link holds to the village. (trust -8)');
          this.say(`Their speaker is dead. Haven installs its own at ${this._ovName(other)}'s table — the empire's manners. Tribute rises to ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. They grieve; the link holds. (Trust -8.)`);
        } else {
          this._linkNote(link, 'succession', 'Haven installed its own speaker — but the grief card is spent. Tribute unchanged at ' + link.tributeKcalPerWeek.toLocaleString() + '. (trust -8)');
          this.say(`Their speaker is dead. Haven installs its own at ${this._ovName(other)}'s table — the empire's manners. But the grief card is spent; the table has heard it before. Tribute stays at ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. They grieve; the link holds. (Trust -8.)`);
        }
      }
      if (link.trust < 20 && this._linkNeglected(link)) {
        this.say('In the chaos, the neglected link snaps — no tribute, no deeds, no one left who kept it. Nobody meant it. That\'s how these things go.');
        this.breakLink(link.id, 'succession');
        return 'broken';
      }
      return 'shaken';
    },

    // answerRenegotiation: resolve the young link's staged succession beat.
    // Played, with real costs — the verdict grief delayed:
    //   'gift' — 1,500 kcal from the pantry (proportional if thin, like
    //     demand_honor_is_proportional): grief met with grain. Trust +8
    //     (scaled), and the deferred tribute leverage never lands.
    //   'visit' — Haven's speaker rides out for two days (real absence via
    //     the away-party machinery; word and promises if the bench is
    //     empty). Trust +5; the tribute leverage never lands.
    //   'wait' — let the silence answer: the expiry outcome lands NOW.
    // Unanswered beats expire after 7 days (_renegotiationTick), said aloud.
    answerRenegotiation(linkId, how) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active' || !link.pendingRenegotiation) return null;
      var other = this._linkOther(link, HOME);
      var onm = this._ovName(other);
      var pr = link.pendingRenegotiation;
      link.pendingRenegotiation = null;
      // SUCCGRACE (sim-succgrace 2026-10-15, #321): the staged succession
      // beat's answers are the new speaker's played deeds — like the
      // young-link idiom (which never marks mourning, so its answers
      // land), they are NOT gagged by the funeral's mourning window.
      // mourningUntil is restored untouched after the answer resolves: the
      // village still grieves, ordinary gains stay gagged, the neglect snap
      // still runs. Only the beat's answers land.
      var _sgBeat = !!(pr && pr.succgrace);
      var _sgMourn = _sgBeat ? (link.mourningUntil || 0) : 0;
      if (_sgBeat) link.mourningUntil = 0;
      if (how === 'gift') {
        var paid = this._removePantryKcal(1500);
        var frac = Math.min(1, paid / 1500);
        // ROUTED (break-it regional r3 2026-10-11): the old code wrote
        // link.trust directly, bypassing _trustGain's mourning choke and
        // lastKeptDay stamping. Young links never mourn (the beat replaces
        // mourning), so the numbers are unchanged — but the choke stays
        // single and the link is fed by the gesture.
        var tGain = this._trustGain(link, Math.round(8 * frac));
        // GRIEFGRAIN-AID-CREDIT (2026-10-14): the grief grain is real food,
        // not narrative — it arrives in the subordinate's pantry, where their
        // own weekly tick (_linkedVillageWeek) eats it against their need.
        // Same pattern as SUBAID-AID-CREDIT on tendLink: credited at the
        // ACTUAL paid amount (proportional pantries aid proportionally),
        // trust math and the verb's beats untouched.
        try {
          var _gsov = this._otherVillage(link.subordinate);
          if (_gsov && paid > 0) { _gsov.pantryKcal = Math.max(0, (_gsov.pantryKcal || 0)) + paid; if (this.fedVillage) this.fedVillage(link.subordinate, paid); }
        } catch (e) {}
        this._linkNote(link, 'renegotiation', 'Met grief with grain (' + paid.toLocaleString() + ' kcal, trust +' + tGain + '); the tribute leverage never landed.');
        if (frac >= 1) this.say(`🕊️ Haven sends ${paid.toLocaleString()} kcal to ${onm}'s fire — grief met with grain. The new speaker eats with Haven's people and the tribute stays where it was. (${this._trustShiftSay(tGain)}.)`);
        else this.say(`🕊️ Haven sends ${paid.toLocaleString()} of 1,500 kcal — all the pantry holds. ${onm} counts the gap, but counts the gesture too. (${this._trustShiftSay(tGain)}.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'renegotiated-gift:' + other); } catch (e) {}
        if (_sgBeat) link.mourningUntil = _sgMourn;
        return 'gift';
      }
      if (how === 'visit') {
        var sent = this._musterAway(1, 'parley');
        if (!sent.length) {
          // ROUTED through _trustGain (break-it regional r3 2026-10-11) —
          // the mourning choke stays single and the gesture stamps
          // lastKeptDay like every other fed trust.
          var _vg0 = this._trustGain(link, 2);
          this._linkNote(link, 'renegotiation', 'No speaker to send — word and promises; the tribute leverage never landed.');
          this.say(`There's no one to send — Haven's bench is empty. Word and promises ride out instead. They note the difference, and the trying. (Trust +${_vg0}.)`);
        } else {
          this._sendAwayParty(sent, 2, other, 'parley');
          var _vg4 = this._trustGain(link, 5);
          this._linkNote(link, 'renegotiation', 'Haven\'s speaker rode out for two days (trust +5); the tribute leverage never landed.');
          this.say(`🚶 Haven's speaker rides to ${onm}'s fire for two days — a face for the grief, not a ledger. The tribute stays where it was. (Trust +${_vg4}.)`);
        }
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'renegotiated-visit:' + other); } catch (e) {}
        if (_sgBeat) link.mourningUntil = _sgMourn;
        return 'visit';
      }
      // 'wait' (or anything unrecognized): the silence answers.
      if (_sgBeat) link.mourningUntil = _sgMourn;
      return this._resolveRenegotiation(link, pr, true);
    },

    // _resolveRenegotiation: the verdict lands — the link's grief curdles
    // unanswered. Trust -6; when Haven is the subordinate, the deferred
    // tribute leverage lands too (x1.5 — grief became leverage, said aloud).
    _resolveRenegotiation(link, pr, chosen) {
      var other = this._linkOther(link, HOME);
      var onm = this._ovName(other);
      link.trust = Math.max(0, link.trust - 6);
      var lever = '';
      if (pr && pr.sub) {
        if (this._griefLeverage(link)) {
          lever = ` ${onm} installs their own speaker at the table after all — tribute rises to ${link.tributeKcalPerWeek.toLocaleString()} kcal/week. Grief became leverage, and they knew it would.`;
        } else {
          lever = ` ${onm} installs their own speaker at the table after all — but the grief card is spent; the table has heard it before. Tribute stays at ${link.tributeKcalPerWeek.toLocaleString()} kcal/week.`;
        }
      }
      this._linkNote(link, 'renegotiation', (chosen ? 'Haven let the silence answer' : 'Seven days of silence answered for Haven') + ' (trust -6).' + (pr && pr.sub ? ' Tribute leverage landed: ' + link.tributeKcalPerWeek.toLocaleString() + ' kcal/week.' : ''));
      this.say(`${chosen ? 'Haven lets the silence answer.' : 'Seven days of silence, and the silence answered for Haven.'} ${onm}'s new speaker reads it plainly. (Trust -6.)${lever}`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'renegotiation-lapsed:' + other); } catch (e) {}
      return 'lapsed';
    },

    // _renegotiationTick: daily — unanswered renegotiation beats expire
    // aloud after 7 days. Called from hierarchyDaily.
    _renegotiationTick() {
      try {
        var day = (this.state.scholar || {}).day || 0;
        var links = this.hierarchyState();
        for (var i = 0; i < links.length; i++) {
          var link = links[i];
          if (!link || link.status !== 'active' || !link.pendingRenegotiation) continue;
          if (day - (link.pendingRenegotiation.day || 0) >= 7) {
            var pr = link.pendingRenegotiation;
            link.pendingRenegotiation = null;
            this._resolveRenegotiation(link, pr, false);
          }
        }
      } catch (e) {}
    },

    // kingdomEndingEligible: joining another kingdom is a legitimate ending —
    // the valued subordinate at the table, there because the primary can't
    // afford to lose them. The endings system consumes this frame.
    kingdomEndingEligible() {
      try {
        var day = (this.state.scholar || {}).day || 0;
        var links = this.hierarchyState();
        for (var i = 0; i < links.length; i++) {
          var l = links[i];
          if (l.status !== 'active' || l.subordinate !== HOME) continue;
          if (l.trust >= 70 && (l.arrears || 0) === 0 && (day - (l.day || 0)) >= 21) {
            return { eligible: true, frame: 'the valued subordinate', linkId: l.id, primary: l.primary, trust: l.trust };
          }
        }
      } catch (e) {}
      return { eligible: false };
    },

    // ---------- THE SCALE LADDER ----------

    // scaleRank: the single scale API. Other systems (wave gating, the
    // endgame deed gate) read scale through this — defensively, never by
    // reading flags. The ladder builds: global implies national implies
    // regional. Never throws.
    scaleRank() {
      try {
        if (this.state.globalLive) return 'global';
        if (this.state.nationalLive) return 'national';
        if (this.state.networkLive) return 'regional';
      } catch (e) {}
      return 'village';
    },

    // foreignPolities: polities that don't include Haven — entries
    // {primary, subs[], day}. The region has its own agendas: foreign
    // bindings form off-screen (_foreignPolitySim) and Haven hears about
    // them through traders, never omnisciently.
    foreignPolities() {
      this.state.foreignPolities = this.state.foreignPolities || [];
      return this.state.foreignPolities;
    },

    // polityOf: the polity a village belongs to, or null. A polity is one
    // primary with >=3 active subordinates — four fires under one head is a
    // realm; two is a pact. Haven reaches it two ways (docs/SCALE.md):
    //   LEAD — Haven is primary of >=3 active subordinates (the built realm).
    //   BELONG — Haven is a subordinate in good standing (trust >=50, no
    //     arrears, link >=14 days — the valued-subordinate bar) to a primary
    //     whose realm holds >=4 villages.
    // Both are deed-reactive (links formed, trust earned, tribute paid) and
    // take seasons. Note: the BELONG polity is queried as
    // polityOf(primaryId), not polityOf('haven') — use _havenPolity() for
    // Haven's own polity either way.
    polityOf(villageId) {
      var id = villageId || HOME;
      var links = this.hierarchyState();
      var i, l;
      if (id === HOME) {
        var subs = [], subLinks = [];
        for (i = 0; i < links.length; i++) {
          l = links[i];
          // SEASONED ONLY (scale-pacing 2026-10-11): a subordinate counts
          // toward the realm only when the relationship is real — 28+ days
          // and trust 40+ (conquered: the season, not the trust).
          if (l.status === 'active' && l.primary === HOME && this._linkSeasoned(l, !!l.conquered, true)) { subs.push(l.subordinate); subLinks.push(l); }
        }
        if (subs.length >= 3) {
          // CONQUEST (2026-10-10): a led realm where every subordinate was
          // taken by force stages the Iron Court, not the First Court.
          var byConquest = subLinks.length > 0 && subLinks.every(function (x) { return !!x.conquered; });
          return { primary: HOME, villages: ['haven'].concat(subs), size: subs.length + 1, led: true, shape: byConquest ? 'conquest' : 'lead', byConquest: byConquest };
        }
        return null;
      }
      l = this.linkWith(id);
      if (!l || l.status !== 'active' || l.subordinate !== HOME) return null;
      var day = (this.state.scholar || {}).day || 0;
      // SUCCPOLITY (sim-succpolity 2026-10-15): the BELONG "good standing"
      // bar reads the inherited standing inside the succession grace — the
      // oath is with the village, not the dead speaker.
      var good = this._succTrustOf(l) >= 50 && (l.arrears || 0) === 0 && (day - (l.day || 0)) >= 14;
      if (!good) return null;
      var fp = null;
      var fps = this.foreignPolities();
      for (i = 0; i < fps.length; i++) if (fps[i].primary === id) { fp = fps[i]; break; }
      var size = 2 + (fp ? fp.subs.length : 0); // primary + Haven + their subs
      if (size < 4) return null;
      return { primary: id, villages: [id, 'haven'].concat(fp ? fp.subs : []), size: size, led: false, shape: 'belong' };
    },

    // _havenPolity: Haven's polity on any road — led first, belonging
    // second, then the peer leagues. Priority order is a documented design
    // call (docs/SCALE.md): the head's realm outranks the oath, which
    // outranks the leagues. Walking away from one shape's beat defers only
    // that shape — the next qualifying shape's beat stages instead.
    _havenPolity() {
      var cands = [this.polityOf(HOME), this._belongPolity(), this._covenantPolity(), this._tradePolity()];
      for (var i = 0; i < cands.length; i++) if (cands[i]) return cands[i];
      return null;
    },

    // _belongPolity: the BELONG road, extracted from _havenPolity so
    // _checkNational can stage shapes by priority.
    _belongPolity() {
      var links = this.hierarchyState();
      for (var i = 0; i < links.length; i++) {
        var l = links[i];
        if (l.status === 'active' && l.subordinate === HOME) {
          var bp = this.polityOf(l.primary);
          if (bp) return bp;
        }
      }
      return null;
    },

    // _covenantPolity: the COVENANT road — a league of >=4 fires with no
    // primary. Four fires under no head is a polity; three is a pact.
    // Mutual defense + shared tribute pool; decisions by council vote.
    // SEASONED ONLY (scale-pacing 2026-10-11): each counted link must be
    // 28+ days old with trust 40+ — three cold accepts in three days is a
    // pact, not a nation.
    _covenantPolity() {
      var ls = this._peerLinks('covenant').filter((l) => this._linkSeasoned(l, false, true));
      if (ls.length < 3) return null;
      var vs = ['haven'];
      for (var i = 0; i < ls.length; i++) vs.push(ls[i].a === HOME ? ls[i].b : ls[i].a);
      return { primary: null, villages: vs, size: vs.length, led: false, shape: 'covenant', links: ls };
    },

    // _tradePolity: the TRADE road — a league of >=4 fires bound by the
    // charter. Pooled trade routes, tariff income, no mutual defense.
    // SEASONED ONLY (scale-pacing 2026-10-11): same bar as covenant.
    _tradePolity() {
      var ls = this._peerLinks('trade').filter((l) => this._linkSeasoned(l, false, true));
      if (ls.length < 3) return null;
      var vs = ['haven'];
      for (var i = 0; i < ls.length; i++) vs.push(ls[i].a === HOME ? ls[i].b : ls[i].a);
      return { primary: null, villages: vs, size: vs.length, led: false, shape: 'trade', links: ls };
    },

    // stirRegion: a regional engagement beat the player touched. Trade
    // caravans arriving, tribute walking out, aid sent on a call, a demand
    // honored, a crisis answered, a contest watched abroad, a new courtship
    // binding — each stirs the region's politics. Momentum is spent by
    // _foreignPolitySim: the region moves this week instead of next season.
    // Waiting banks nothing; playing advances the arc. Deed-gated, never a
    // calendar path. Capped — a season of deeds can't buy a year of motion.
    stirRegion(kind, note) {
      try {
        var s = this.state;
        s._regionStir = Math.min(12, (s._regionStir || 0) + 1);
        s._regionStirKinds = s._regionStirKinds || [];
        if (s._regionStirKinds.indexOf(kind) < 0) s._regionStirKinds.push(kind);
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'stir:' + kind + (note ? ':' + note : '')); } catch (e) {}
      } catch (e) {}
    },

    // _foreignEyes: the show is televised, and other fires watch. When a
    // contest resolves with Haven's people in it, the villages that know
    // Haven hear — gossip travels outward too. Memorable outcomes (won,
    // died) nudge their opinion of Haven, the lived-experience channel
    // (courtship_moves_opinion); every resolution stirs the region.
    _foreignEyes(contestName, outcome) {
      try {
        var s = this.state;
        var oV = s.otherVillages || [];
        var heard = 0;
        for (var i = 0; i < oV.length; i++) {
          var v = oV[i];
          if (!v || v.id === 'haven') continue;
          // KNOWER LEDGER (2026-10-29): the hearers are the villages that
          // know HAVEN (their own traced lore), not the villages the
          // player happens to know — the old bare-flag read let a rumor
          // about them count as knowledge by them.
          try { if (!this.villageKnowsVillage(v.id, 'haven')) continue; } catch (e) { continue; }
          heard++;
          if (outcome === 'won') { try { if (this._nudgeOpinion) this._nudgeOpinion(v.id, 2, 'broadcast'); } catch (e2) {} }
          else if (outcome === 'died') { try { if (this._nudgeOpinion) this._nudgeOpinion(v.id, -2, 'contest-death'); } catch (e2) {} }
        }
        if (heard > 0) this.stirRegion('contest', contestName || 'the show');
      } catch (e) {}
    },

    // _foreignPolitySim: weekly, off-screen. The region's politics move on
    // ENGAGEMENT, not the clock (structural-scale 2026-10-10): a slow
    // background drift (~12%/wk — the region climbs without you, canon)
    // plus acceleration off engagement beats the player touches
    // (stirRegion). Waiting banks nothing; playing advances the arc. Pairs
    // form first; once a polity exists, bindings consolidate around the
    // largest. Haven-linked
    // villages are NOT excluded from candidacy — the old "Haven's business
    // is Haven's" exclusion punished courting: the more Haven courted, the
    // slower the region climbed. A fire Haven binds may still bind abroad —
    // hedging is politics, and Haven hears about it late, like everything.
    _foreignPolitySim() {
      try {
        var s = this.state;
        if (!s.networkLive) return;
        var wk = this._week();
        if (s._lastForeignPolityWeek === wk) return;
        s._lastForeignPolityWeek = wk;
        var stir = s._regionStir || 0;
        var oV = s.otherVillages || [];
        var fps = this.foreignPolities();
        var cands = [];
        for (var i = 0; i < oV.length; i++) {
          var v = oV[i];
          if (!v || v.id === 'haven') continue;
          // KNOWER LEDGER (2026-10-29): candidacy reads the village's own
          // traced knowledge of Haven, not the player's flag. The set is
          // the same in practice (visited / rumor-delivered / bonded
          // villages) once the mirror entries exist — only the trace
          // changed, not the pacing.
          if (!this.villageKnowsVillage(v.id, 'haven')) continue;
          // A village in disorder (plundered, feuding) binds to no realm.
          if (this.villageInDisorder && this.villageInDisorder(v.id)) continue;
          var inFp = false;
          for (var j = 0; j < fps.length; j++) {
            if (fps[j].primary === v.id || fps[j].subs.indexOf(v.id) >= 0) { inFp = true; break; }
          }
          if (!inFp) cands.push(v);
        }
        if (cands.length < 2) return;
        // DRIFT (canon: the region climbs without you): ~12%/wk. Drift seeds
        // pacts — a pair forms in ~2 months — but never builds past one.
        // ENGAGEMENT (~3 banked beats move the region this week): each banked
        // beat adds weight; the charge is spent when it fires. Waiting banks
        // nothing; playing advances the arc.
        var drift = R() < 0.12;
        var fired = drift, viaStir = false;
        if (!drift && stir > 0 && R() < Math.min(0.9, stir * 0.3)) {
          fired = true; viaStir = true;
          s._regionStir = Math.max(0, (s._regionStir || 0) - 2);
        }
        if (!fired) return;
        var kinds = s._regionStirKinds || [];
        s._regionStirKinds = [];
        var kindWords = { trade: 'trade', aid: 'answered calls', crisis: 'answered crises', contest: 'the televised games', court: 'new bindings' };
        var stirLead = (viaStir && kinds.length) ? 'Word of Haven\u2019s ' + kinds.map(function (k) { return kindWords[k] || k; }).join(', ') + ' is doing work out there — ' : '';
        // CONSOLIDATION (structural-scale 2026-10-10): the region gathers
        // around its rising power — once a polity exists, bindings join the
        // largest instead of scattering into competing pairs (the old
        // uniform pick scattered pairs until the pool saturated and nothing
        // could ever become a realm). Drift only SEEDS pacts: a drift-fired
        // week never grows past one pair — realmhood (a third fire kneeling)
        // needs engagement. The region watches Haven, and Haven's deeds tip
        // the balance.
        var big = null, maxSubs = -1;
        for (var fi = 0; fi < fps.length; fi++) {
          var fsn = (fps[fi].subs || []).length;
          if (fsn > maxSubs) { maxSubs = fsn; big = fps[fi]; }
        }
        if (big) {
          if (!viaStir) return; // drift rests: pacts seed on their own; realms need a stir
          // grow the largest: pick a binder outside it
          var bigMembers = {};
          bigMembers[big.primary] = 1;
          for (var bi = 0; bi < big.subs.length; bi++) bigMembers[big.subs[bi]] = 1;
          var growers = cands.filter(function (x) { return !bigMembers[x.id]; });
          if (!growers.length) return;
          var g = pick(growers);
          var gnm = this._ovName(g.id);
          big.subs.push(g.id);
          this.say(`🧳 ${stirLead}Word comes late, through traders: ${gnm} has bound itself to ${this._ovName(big.primary)}. The region's map is being redrawn — not by Haven.`);
          try { if (this.journalNote) this.journalNote('village', 'polity', gnm + ' bound itself to ' + this._ovName(big.primary) + '.'); } catch (e) {}
          return;
        }
        // seed a pair — drift or engaged, when no polity exists yet
        var a = pick(cands);
        var anm = this._ovName(a.id);
        var rest = cands.filter(function (x) { return x.id !== a.id; });
        var b = pick(rest);
        if (!b) return;
        fps.push({ primary: a.id, subs: [b.id], day: (s.scholar || {}).day || 0 });
        this.say(`🧳 ${stirLead}Word comes late, through traders: ${anm} and ${this._ovName(b.id)} have bound together — ${anm} primary. Other fires are climbing, too.`);
        try { if (this.journalNote) this.journalNote('village', 'polity', anm + ' and ' + this._ovName(b.id) + ' bound; ' + anm + ' primary.'); } catch (e) {}
      } catch (e) {}
    },

    // _checkNational: stages the national beat when a polity qualifies with
    // Haven in it. Called daily — the beat lands the morning after the deed
    // that earned it, like rumor delivery at the day boundary. Shapes are
    // checked in _havenPolity priority order; walking away from one shape's
    // beat defers only that shape (the next qualifying shape's beat stages
    // instead — walking is how the player picks their road). A refused
    // scale never re-stages: the offer comes once.
    _checkNational() {
      try {
        var p = this._havenPolity();
        // THE BROKEN CROWN (roads.js): national by chaos has no polity; it
        // holds while the region stays broken (chaosRealmHolds).
        if ((this.state.nationalLive || this.state.globalLive) && !this.state.pendingNational && !p && !(this.state.chaosRealm && this.chaosRealmHolds && this.chaosRealmHolds())) {
          // THE REALM CAME APART (break-it regional r4 2026-10-10): national
          // was sticky — burn the realm after the court sat and keep
          // wave-5/scaleRank forever, dodging BELONG-road tribute upkeep. A
          // polity is a live relationship, not a title (docs/SCALE.md: "try
          // not to lose it the way you found it" — loss is possible); when
          // the realm dies the rank dies with it — aloud, like the mid-beat
          // death. Global goes with it: the audience came for a world power,
          // and the ladder never skips (global implies national).
          var hadGlobal = !!this.state.globalLive;
          this.state.nationalLive = false;
          this.state.globalLive = false;
          // raiddensity r16 2026-10-15: the realm died, so does its stamp —
          // a re-formed court stamps fresh at formation.
          try { delete this.state.nationalFirstDay; } catch (e) {}
          if (this.state.pendingGlobal) {
            this.state.pendingGlobal = null;
            this.say('📡 The world feed goes quiet — the summons dies with the realm that earned it. The galaxy watched a fire that is out.');
          }
          // THE MACHINERY DIES WITH THE REALM (break-it regional r4
          // 2026-10-11): poolLive/chartered/warOath are NATIONAL unlocks —
          // the Founding Council's granary, the Charter's tariff routes,
          // the war-pact's calls. The old code cleared the rank but left
          // the flags: a dissolved realm kept pouring 2,000 kcal/week into
          // the pool, kept minting tariff, kept staging defense calls —
          // the league without the polity. The bilateral bonds survive
          // (trust, history); the national machinery doesn't. Pending calls
          // die with it, said aloud. The pool's remaining balance stays
          // drawable — real food, already poured.
          var _peers = this._peerLinks('covenant').concat(this._peerLinks('trade'));
          var _killed = 0;
          for (var _mki = 0; _mki < _peers.length; _mki++) {
            var _pl = _peers[_mki];
            var _had = !!(_pl.poolLive || _pl.chartered || _pl.warOath || _pl.pendingDefense || _pl.pendingTradeCall);
            _pl.poolLive = false; _pl.chartered = false; _pl.warOath = false;
            _pl.pendingDefense = null; _pl.pendingTradeCall = null;
            if (_had) {
              _killed++;
              this._linkNote(_pl, 'dissolve', 'The realm came apart — the league machinery dies; the bond remains.');
            }
          }
          if (_killed) {
            var _poolLeft = 0;
            try { _poolLeft = this.leaguePool(); } catch (e) {}
            this.say(`📜 The realm came apart — and the league's machinery dies with it: no more pool weeks, no more tariff routes, no more calls. The bonds remain, but the charter's ink is dry.${_poolLeft > 0 ? ` What the shared granary still holds (${_poolLeft.toLocaleString()} kcal) stays Haven's to draw — real food, already poured.` : ''}`);
          }
          this.say('◈ The realm came apart — no polity answers to Haven now, and Haven is a free fire again. National' + (hadGlobal ? ' and global' : '') + ' no longer ' + (hadGlobal ? 'describe' : 'describes') + ' this village. The climb starts over.');
          try { if (this.journalNote) this.journalNote('village', 'national', 'The realm came apart — Haven is no longer national.'); } catch (e) {}
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national-lost'); } catch (e) {}
          return;
        }
        // EXILED ANSWERER (travel lever r3 2026-10-11): a staged beat whose
        // answerer is exiled can never be answered — _blockIfNotHaven blocks
        // every council verb from the road, and a real sim sat a staged
        // Binding pending 47 days, spamming the block line daily. A beat that
        // cannot be answered dies aloud, like every other unanswerable beat
        // (dissolved realm, dead link) — never a silent stall. The rung can
        // re-stage once someone can answer it; the staging check below runs
        // daily.
        if (this.state.pendingNational && (this.state.scholar || {}).exiled) {
          var _xp = this.state.pendingNational;
          var _xbn = { chaos: 'The Broken Crown', lead: 'The First Court', conquest: 'The Iron Court', belong: 'The Binding', covenant: 'The Founding Council', trade: 'The Charter' }[_xp.shape] || 'The court';
          var _xverb = { chaos: 'lies in the ashes', lead: 'never sits', conquest: 'never convenes', belong: 'never happens', covenant: 'never sits', trade: 'never seals' }[_xp.shape] || 'never happens';
          this.state.pendingNational = null;
          this.say(`📯 ${_xbn} ${_xverb} — Haven's voice walks the road in exile, and no court waits on an outcast. The offer dies unmade; the climb can begin again.`);
          try { if (this.journalNote) this.journalNote('village', 'national', _xbn + ' died unanswered — the answerer is in exile.'); } catch (e) {}
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national-beat-died:exile'); } catch (e) {}
        }
        if (this.state.pendingGlobal && (this.state.scholar || {}).exiled) {
          this.state.pendingGlobal = null;
          this.say(`📡 The Watchers move on — Haven's voice walks the road in exile, and the planet will not wait on an outcast. The summons dies unanswered.`);
          try { if (this.journalNote) this.journalNote('village', 'global', 'The Watchers died unanswered — the answerer is in exile.'); } catch (e) {}
        }
        if (this.state.nationalLive || this.state.pendingNational) return;
        if (this.state.scaleRefused) return;
        // EXILED ANSWERER (travel lever r3 2026-10-11): no beat stages for
        // an exiled answerer — it would die unanswered at the next boundary
        // (above). The rung waits; the staging check runs daily, so it
        // resumes when someone can answer.
        if ((this.state.scholar || {}).exiled) return;
        var day = (this.state.scholar || {}).day || 0;
        // ONE RUNG PER SEASON (scale-pacing 2026-10-11, Steve: 1 season =
        // 30 days; VILLAGE 1–30, REGIONAL 31–60, NATIONAL 61–90): national
        // cannot stage until Haven has been regional for a full season.
        // The rung gate is deed-backed (the Dawn was earned), not a pure
        // calendar flip — but the ladder is climbed one season at a time.
        var _netDay = this.state.networkLiveDay || 0;
        if (!this.state.networkLive || (day - _netDay) < 30) return;
        var defer = this.state._natDefer || {};
        var cands = [this.polityOf(HOME), this._belongPolity(), this._covenantPolity(), this._tradePolity()];
        for (var i = 0; i < cands.length; i++) {
          var p2 = cands[i];
          if (p2 && !(defer[p2.shape] > day)) { this.stageNationalBeat(p2); return; }
        }
      } catch (e) {}
    },

    // _repName: the representative's name for beat copy. Known people read
    // as first names ("Mara holds the room"); a stranger descriptor ("A
    // person, maybe 30s, with a limp") is used whole — its first word ("A")
    // is not a name, and "A walks into the light" reads broken. (travel
    // lever r3 2026-10-11)
    _repName(rep) {
      try {
        if (!rep) return 'Someone';
        var dn = String(this.displayName(rep.id) || '');
        if (!dn) return 'Someone';
        if (/^a /i.test(dn) || dn.indexOf(',') >= 0) return dn; // stranger descriptor: use whole
        return dn.split(' ')[0];
      } catch (e) { return 'Someone'; }
    },
    // stageNationalBeat: THE MOMENT Haven becomes national — five shapes
    // (docs/SCALE.md). LEAD — "The First Court" (feast/host/cold). CONQUEST —
    // "The Iron Court" (yoke/mercy/release). BELONG — "The Binding"
    // (swear/serve/walk). COVENANT — "The Founding Council" (pact/pool/walk).
    // TRADE — "The Charter" (sign/bargain/walk). Every shape also offers
    // REFUSE — the scale itself, refused permanently and aloud. Never a
    // silent threshold flip.
    stageNationalBeat(polity) {
      if (!polity || this.state.nationalLive || this.state.pendingNational) return null;
      this.state.pendingNational = {
        led: !!polity.led, primary: polity.primary, shape: polity.shape || (polity.led ? 'lead' : 'belong'),
        villages: polity.villages.slice(),
        day: (this.state.scholar || {}).day || 0,
      };
      var pn = this.state.pendingNational;
      var refuseLine = `Or REFUSE the scale itself — stay a free fire at regional, whatever that costs. The System will not offer twice.`;
      if (pn.shape === 'lead') {
        var names = [];
        for (var i = 0; i < pn.villages.length; i++) {
          if (pn.villages[i] !== 'haven') names.push(this._ovName(pn.villages[i]));
        }
        this.say(`◈ SYSTEM: "Four fires. One head. GOVERNANCE LAYER: online — polity tribute routing, the court calendar, famine reserves. You built a realm. Try not to lose it the way you found it."`);
        this.say(`👑 Speakers from ${names.join(', ')} ride in for the first court — and every one of them is measuring you. FEAST them from a shared granary (5,000 kcal, no strings), HOST the court at Haven's fire (your speaker's time), or write the law in COLD ink (they'll pay more and love you less). ${refuseLine}`);
      } else if (pn.shape === 'conquest') {
        var cnames = [];
        for (var ci = 0; ci < pn.villages.length; ci++) {
          if (pn.villages[ci] !== 'haven') cnames.push(this._ovName(pn.villages[ci]));
        }
        this.say(`◈ SYSTEM: "Four fires. One head. Taken, not given. GOVERNANCE LAYER: online — the war-ledger, the garrison calendar, the tribute routes. You built this with blood. The audience is still applauding."`);
        this.say(`⚔️ The speakers of ${cnames.join(', ')} kneel because they lost — not because they chose. This is the Iron Court, and the realm is listening for what kind of conqueror you are. Hold the YOKE (tribute up, fear is mortar), show MERCY (ease the yoke — tribute down to courtship terms, hatred decays), or RELEASE them all and let the realm dissolve. ${refuseLine}`);
      } else if (pn.shape === 'covenant') {
        var lnames = [];
        for (var li = 0; li < pn.villages.length; li++) {
          if (pn.villages[li] !== 'haven') lnames.push(this._ovName(pn.villages[li]));
        }
        var _stageRate = 2000;
        try { _stageRate = this._leaguePoolRate(); } catch (e) {}
        this.say(`◈ SYSTEM: "Four fires. NO head. Interesting. GOVERNANCE LAYER: online — the council calendar, the mutual-defense ledger, the shared granary. A league of equals. The audience has never seen one survive. Prove them wrong."`);
        this.say(`🤝 The founding council: speakers from ${lnames.join(', ')} sit in a circle — no throne, no kneeling. This league needs its first act. Swear the war-PACT (mutual defense — any member's call is answered, or refused aloud), found the shared POOL (${_stageRate.toLocaleString()} kcal a week from every fire into one granary, drawn in famine), or WALK from this table for now. ${refuseLine}`);
      } else if (pn.shape === 'trade') {
        var tnames = [];
        for (var ti = 0; ti < pn.villages.length; ti++) {
          if (pn.villages[ti] !== 'haven') tnames.push(this._ovName(pn.villages[ti]));
        }
        this.say(`◈ SYSTEM: "Four fires. One ledger. GOVERNANCE LAYER: online — the route registry, the tariff tables, the charter. No swords in this polity. The audience finds that either wise or hilarious."`);
        this.say(`📜 The charter of ${tnames.join(', ')} waits for Haven's seal: pooled trade routes, tariff income every week — and no mutual defense, written plainly so nobody can pretend otherwise. SIGN at the table rate, BARGAIN for a better tariff (they'll answer aloud), or WALK from this table for now. ${refuseLine}`);
      } else {
        var nm = this._ovName(pn.primary);
        this.say(`◈ SYSTEM: "You are not the head of this. That is the point. A realm of ${this.pluralize(polity.size, 'fire')} — and ${nm} wants Haven's oath. The audience LOVES a binding."`);
        this.say(`📯 ${nm}'s court summons Haven's speaker. SWEAR the oath of the realm (a gift seals it), SERVE at their court (seven days of your speaker's life), or WALK — break the link and stay a free fire, refusing the scale itself with it (the offer does not return). ${refuseLine}`);
      }
      try { if (this.journalNote) this.journalNote('village', 'national', 'National beat staged: ' + pn.shape + ' (' + pn.villages.length + ' villages).'); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national-beat:' + pn.shape); } catch (e) {}
      return true;
    },

    // _courtWaitingVoice(): COURTVOICE (sim-courtvoice-a, 2026-12-05,
    // blank #4). A staged court spoke 3 lines, then nothing across
    // 50-92 pending days (courtmail/confirm/shape census legs) —
    // speakers waiting a season, village silent. Now a living
    // villager names the waiting at the daily tick: which court, who
    // is waiting, how long, the priced answers in plain words, what
    // silence costs. Cadence: first at 7 days waited (staging day
    // already spoke), then at most every 7 days. Speaker: living
    // non-scholar roster member — the speakers rode in publicly, the
    // village knows (perception-grounded, vetvoice pattern);
    // rotation memory state._courtVoice.speakers {last, counts}
    // least-spoken, never the previous speaker when the pool has
    // anyone else (own store, so vet/defer speakers are untouched).
    // Dedicated mulberry32 stream — never main Math.random, so
    // trajectories are identical voice on or off (paired corpus
    // proves it). Voice-only: no trust/price/gate change. Default
    // ON; COURTVOICE=0 opts out. Returns true when fired; never
    // throws — fiction never breaks the daily tick.
    _courtWaitingVoice() {
      try {
        if (typeof process !== 'undefined' && process.env && process.env.COURTVOICE === '0') return false;
        var st = this.state || {};
        var pn = st.pendingNational;
        if (!pn) return false;
        if ((st.scholar || {}).exiled) return false;
        var shape = pn.shape || (pn.led ? 'lead' : 'belong');
        var court = { lead: 'The First Court', conquest: 'The Iron Court', belong: 'The Binding', covenant: 'The Founding Council', trade: 'The Charter' }[shape];
        if (!court) return false;
        var day = (st.scholar || {}).day || 0;
        var wait = day - (pn.day || 0);
        if (wait < 7) return false;
        st._courtVoice = st._courtVoice || {};
        var last = st._courtVoice.lastDay;
        if (last != null && day - last < 7) return false;
        var me = this.villagerId;
        var ids = [];
        try {
          ids = (((st.village || {}).roster) || []).filter(function (id) {
            if (!id || id === me) return false;
            var p = null;
            try { p = this.getPerson(id); } catch (e) { return false; }
            return !!(p && !p.dead && p.name);
          }.bind(this));
        } catch (e) { ids = []; }
        if (!ids.length) return false;
        var TR = null;
        try { TR = this.mulberry32(this._hashStr('courtvoice|' + day + '|' + shape)); } catch (e) { TR = null; }
        var pick = function (arr) { return TR ? arr[Math.floor(TR() * arr.length)] : arr[0]; };
        var mem = st._courtVoice.speakers = st._courtVoice.speakers || { last: null, counts: {} };
        mem.counts = mem.counts || {};
        var cand = ids.slice();
        if (cand.length >= 2 && mem.last) {
          var f = cand.filter(function (id) { return id !== mem.last; });
          if (f.length) cand = f;
        }
        var min = Infinity;
        for (var ci = 0; ci < cand.length; ci++) min = Math.min(min, mem.counts[cand[ci]] | 0);
        cand = cand.filter(function (id) { return (mem.counts[id] | 0) === min; });
        var speaker = pick(cand);
        mem.last = speaker;
        mem.counts[speaker] = (mem.counts[speaker] | 0) + 1;
        var sname = (typeof this.firstRef === 'function' ? this.firstRef(speaker) : null) || 'Someone';
        var names = [];
        if (shape === 'belong') {
          if (pn.primary) names.push(this._ovName(pn.primary));
        } else {
          for (var vi = 0; vi < (pn.villages || []).length; vi++) {
            if (pn.villages[vi] !== 'haven') names.push(this._ovName(pn.villages[vi]));
          }
        }
        if (!names.length) names.push('the other fires');
        var who = names.join(', ');
        var answers = {
          lead: 'feast them, host them, or write the law cold',
          conquest: 'hold the yoke, show mercy, or let them go',
          belong: 'swear the oath, serve at their court, or walk away for good',
          covenant: 'swear the war-pact, found the shared pool, or walk for now',
          trade: 'sign the charter, bargain for more, or walk for now',
        }[shape];
        var stake = {
          lead: 'Until we answer we\'re a realm on paper, not in fact.',
          conquest: 'Every week under an unanswered yoke teaches them to hate the waiting as much as the taking.',
          belong: 'Their court won\'t hold our place forever.',
          covenant: 'A league that can\'t found itself is just neighbors with good intentions.',
          trade: 'Routes don\'t run on an unsigned charter.',
        }[shape];
        var shapes = [
          court + ' is still waiting — ' + who + ' ' + (names.length > 1 ? 'have' : 'has') + ' been waiting ' + wait + ' days for Haven to ' + answers + '. ' + stake,
          'It\'s been ' + wait + ' days and ' + court + ' is still waiting. ' + who + ' came for an answer — ' + answers + ' — and all they\'ve had from us is silence. ' + stake,
          'Day ' + wait + ' of ' + court + ' still waiting: ' + who + ' need Haven to ' + answers + '. Silence is an answer too, and they\'re hearing it. ' + stake,
        ];
        this.say(sname + ': "' + pick(shapes) + '"');
        st._courtVoice.lastDay = day;
        return true;
      } catch (e) { return false; }
    },


    // _charterVoiceLine: pure line builder (CHARTERVOICE,
    // journey-scale r337). Truthful anchors only: speaker, peer
    // name, current bond count of three, three seasoned routes
    // seal a charter, tariff 1,000 kcal/week, no mutual
    // defense. Every variant carries the "charter road" marker.
    // Hash-picked (peer|day|bonds) — no RNG draws, so voice
    // on/off trajectories are identical but for the line and
    // its throttle marks.
    _charterVoiceLine(speaker, peerName, bonds, day, peerId) {
      var count = ['none', 'one', 'two'][bonds] || String(bonds);
      var variants = [
        speaker + ': "The charter road is sitting there unbuilt. ' + peerName + ' knows our name and thinks well enough of Haven to hear an offer — we hold ' + count + ' of three trade bonds, and three seasoned routes are what seal a charter. Tariff 1,000 kcal a week per route, and the clause in plain ink: no mutual defense. Nobody owes anybody swords; the roads just pay."',
        speaker + ': "We keep saying ' + (this.tableKnown && this.tableKnown() ? 'the table wants a deed' : 'Haven needs a deed') + '. The charter road is a deed: ' + count + ' of three trade bonds held, and ' + peerName + ' is known to us and warm enough to ask. Three routes kept a season and kept warm seal the charter — tariff 1,000 kcal a week, no mutual defense promised to anyone."',
        speaker + ': "' + peerName + ' would hear a trade offer from us — they know Haven and their opinion of us is earned, not cold. That is the charter road: ' + count + ' of three bonds so far, three seasoned routes to seal it, 1,000 kcal a week in tariff, and no mutual defense written into it. Trade, not an alliance. We should ask before someone else does."',
        speaker + ': "Count our roads: ' + count + ' of three trade bonds. The charter road needs three seasoned routes, and ' + peerName + ' is a known fire that thinks well of Haven with no bond between us yet. The terms are honest ones — tariff 1,000 kcal a week, pooled routes, no mutual defense. It is sitting there waiting for someone to propose it."',
        speaker + ': "If we want the charter road, ' + peerName + ' is where it starts — known to us, warm toward Haven, no link yet. We hold ' + count + ' of three trade bonds; three routes seasoned a full season seal the charter. Tariff 1,000 kcal a week comes in, and no mutual defense goes out. That is the whole bargain, said plainly."',
      ];
      var h = 0, key = String(peerId || peerName) + '|' + (day | 0) + '|' + (bonds | 0);
      for (var i = 0; i < key.length; i++) h = ((h * 31) + key.charCodeAt(i)) >>> 0;
      return variants[h % variants.length];
    },

    // _charterRoadVoice(): CHARTERVOICE (journey-scale r337).
    // The charter road was decoration in ordinary play:
    // proposeTrade is a player button, no villager ever named
    // the road, capstone census saw 0 trade links on 16/16
    // seeds. Now a living in-village speaker names it when it
    // is honestly askable: regional+, <3 trade bonds, capstone
    // undelivered, a known peer (player-knower lore) at
    // opinion 10+ with no active link of any kind. Perception-
    // gated: unknown villages are never named. Throttle 14d
    // per peer, 7d village-wide; state marks only, no
    // opinion/trust writes, no RNG. Default ON;
    // CHARTERVOICE=0 exact old. Returns true when fired; never
    // throws — fiction never breaks the daily tick.
    _charterRoadVoice() {
      try {
        if (typeof process !== 'undefined' && process.env && process.env.CHARTERVOICE === '0') return false;
        var st = this.state || {};
        if (this.over || this.won || this.villageLost) return false;
        var scholar = st.scholar || {};
        if (scholar.exiled || scholar.joinedVillage) return false;
        if (st.pendingCounter) return false; // the table is occupied
        var rank = null;
        try { rank = this.scaleRank(); } catch (e) { rank = null; }
        if (rank !== 'regional' && rank !== 'national' && rank !== 'global') return false;
        var bonds = this._peerLinks('trade').length;
        if (bonds >= 3) return false;
        var delivered = null;
        try { delivered = this.ladderCapstoneDelivered ? this.ladderCapstoneDelivered() : null; } catch (e) {}
        if (delivered) return false;
        var day = scholar.day || 0;
        var mem = st._charterVoice = st._charterVoice || { lastDay: null, peers: {}, count: 0 };
        mem.peers = mem.peers || {};
        if (mem.lastDay != null && day - mem.lastDay < 7) return false;
        var ovs = st.otherVillages || [];
        var best = null;
        for (var i = 0; i < ovs.length; i++) {
          var ov = ovs[i];
          if (!ov || ov.id === 'haven') continue;
          if ((ov.opinion || 0) < 10) continue;
          if (!this.knowsVillage(ov, this.playerKnowerId())) continue;
          if (this.linkWith(ov.id)) continue;
          var lastPeer = mem.peers[ov.id];
          if (lastPeer != null && day - lastPeer < 14) continue;
          if (!best || (ov.opinion || 0) > (best.opinion || 0) ||
              ((ov.opinion || 0) === (best.opinion || 0) && ov.id < best.id)) best = ov;
        }
        if (!best) return false;
        var rep = null;
        try { rep = this._availableRepresentative(); } catch (e) {}
        if (!rep) { try { rep = this.representative(); } catch (e) {} }
        if (!rep || rep.id === this.villagerId) return false;
        var person = null;
        try { person = this.getPerson(rep.id); } catch (e) {}
        if (!person || person.dead) return false;
        var speaker = this._repName(rep);
        if (!speaker || speaker === 'Someone') return false;
        this.say(this._charterVoiceLine(speaker, best.name || this._ovName(best.id), bonds, day, best.id));
        mem.lastDay = day;
        mem.peers[best.id] = day;
        mem.count = (mem.count || 0) + 1;
        return true;
      } catch (e) { return false; }
    },

    // answerNationalChoice: the court's answer. Every option has a real
    // cost — food, time, or love. 'walk' (belong case) refuses the scale:
    // the realm continues without Haven and national stays unachieved.
    answerNationalChoice(how) {
      var pn = this.state.pendingNational;
      if (!pn) return null;
      // THE BROKEN CROWN (roads.js): the chaos road's national beat.
      if (pn.shape === 'chaos' && this.answerChaosCrown) return this.answerChaosCrown(how);
      // VERB WHITELIST (sim-courtvoice-a, 2026-12-05, blank #5): the
      // branches below else-fallback (lead else=cold, conquest
      // else=release, belong else=serve, covenant else=pool, trade
      // else=bargain), so a wrong verb used to be silently
      // reinterpreted as the shape's third answer — conquest+feast
      // released the realm (sim-courtbuttons-a defect map). Only the
      // staged shape's own verbs (docs/SCALE.md) plus refuse reach
      // the branches; anything else is a voiced refusal/no-op.
      // Shape-less legacy beats normalize as the card renders them
      // (led->lead, non-led->belong); unknown shapes take refuse
      // only. Valid verbs fall through byte-identically.
      if (!pn.shape) pn.shape = pn.led ? 'lead' : 'belong';
      var _validVerbs = {
        lead: ['feast', 'host', 'cold', 'refuse'],
        conquest: ['yoke', 'mercy', 'release', 'refuse'],
        belong: ['swear', 'serve', 'walk', 'refuse'],
        covenant: ['pact', 'pool', 'walk', 'refuse'],
        trade: ['sign', 'bargain', 'walk', 'refuse'],
      }[pn.shape] || ['refuse'];
      if (_validVerbs.indexOf(how) < 0) {
        var _court = { lead: 'The First Court', conquest: 'The Iron Court', belong: 'The Binding', covenant: 'The Founding Council', trade: 'The Charter' }[pn.shape] || 'This court';
        var _plain = {
          lead: 'feast, host, write it cold, or refuse the scale',
          conquest: 'hold the yoke, show mercy, release them, or refuse the scale',
          belong: 'swear, serve, walk away, or refuse the scale',
          covenant: 'swear the pact, found the pool, walk for now, or refuse the scale',
          trade: 'sign, bargain, walk for now, or refuse the scale',
        }[pn.shape] || 'refuse the scale, and nothing else — this summons does not parse';
        this.say('📯 That isn\'t an answer ' + _court + ' takes. Haven can ' + _plain + ' — nothing has been decided, and nobody has been answered by accident.');
        return 'invalid';
      }
      var links = this.hierarchyState();
      var day = (this.state.scholar || {}).day || 0;
      var rep = null, rnm = 'Someone';
      // BREAK-IT travel r12: the host/serve branches below are 7-day loans —
      // they need an available body, not just the social speaker.
      try { rep = this._availableRepresentative(); } catch (e) {}
      try { rnm = this._repName(rep); } catch (e) {}

      // REFUSE THE SCALE (2026-10-10): every national beat offers 'refuse' —
      // the scale itself, refused permanently and aloud. See refuseTheScale.
      if (how === 'refuse') return this.refuseTheScale();
      // WALK from a league table defers that shape's offer (the next
      // qualifying shape's beat stages instead — walking picks the road).
      if (how === 'walk' && (pn.shape === 'covenant' || pn.shape === 'trade')) {
        this.state.pendingNational = null;
        var defer = this.state._natDefer = this.state._natDefer || {};
        defer[pn.shape] = day + 14;
        this.say(`🚶 Haven walks from the ${pn.shape === 'covenant' ? 'council' : 'charter'} table — for now. The league stands as bilateral bonds; the polity can wait two weeks. Other roads stay open.`);
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national-deferred:' + pn.shape); } catch (e) {}
        return 'deferred';
      }
      if (pn.shape === 'lead') {
        // Haven is the head. The realm must still hold >=3 subordinates —
        // if it dissolved before the court sat, the beat dies aloud.
        var subs = [];
        for (var i = 0; i < links.length; i++) {
          var l = links[i];
          if (l.status === 'active' && l.primary === HOME) subs.push(l);
        }
        if (subs.length < 3) {
          this.state.pendingNational = null;
          this.say('The court never sits — the realm came apart before the speakers arrived. Three fires make a polity; fewer make gossip.');
          return null;
        }
        this.state.pendingNational = null;
        var onames = [];
        for (var oi = 0; oi < pn.villages.length; oi++) {
          if (pn.villages[oi] !== 'haven') onames.push(this._ovName(pn.villages[oi]));
        }
        var si;
        if (how === 'feast') {
          // HONOR IS PROPORTIONAL: trust follows the food, never free.
          var paid = this._removePantryKcal(5000);
          var gain = paid >= 5000 ? 10 : Math.max(2, Math.round(10 * paid / 5000));
          var _gr1 = 0;
          for (si = 0; si < subs.length; si++) {
            if (this._trustGain(subs[si], gain) < gain) _gr1++;
            this._nudgeOpinion(subs[si].subordinate, paid >= 5000 ? 5 : 2);
            this._linkNote(subs[si], 'court', 'First court: shared granary feast (' + paid.toLocaleString() + ' kcal).');
          }
          var _gt1 = _gr1 ? ` — ${_gr1} grieving fire(s); theirs waits` : '';
          if (paid >= 5000) {
            this.say(`🍲 The shared granary opens: 5,000 kcal for every fire of the realm, no strings. ${onames.join(', ')} count it — and remember who fed them first. (Trust +${gain} with each${_gt1}.)`);
          } else {
            this.say(`🍲 Haven opens the granary — ${paid.toLocaleString()} kcal, all it holds. An honest feast, not a grand one. They count it anyway. (Trust +${gain} with each${_gt1}.)`);
          }
        } else if (how === 'host') {
          var m = this.mshipState();
          if (rep && rep.id !== this.villagerId && !(m.loaned && day < (m.loaned.untilDay || 0))) {
            m.loaned = { vid: rep.id, untilDay: day + 7, to: 'the first court' };
            var _gr2 = 0;
            for (si = 0; si < subs.length; si++) {
              if (this._trustGain(subs[si], 6) < 6) _gr2++;
              this._linkNote(subs[si], 'court', 'First court hosted at Haven\'s fire.');
            }
            var _gt2 = _gr2 ? ` — ${_gr2} grieving fire(s); theirs waits` : '';
            this.say(`🏕️ The court sits at Haven's fire for seven days — ${rnm} holds the room, hears every grievance, pours every cup. Still ours; membership needs no presence. (Trust +6 with each${_gt2}.)`);
          } else {
            var _gr3 = 0;
            for (si = 0; si < subs.length; si++) {
              if (this._trustGain(subs[si], 3) < 3) _gr3++;
              this._linkNote(subs[si], 'court', 'First court: word sent — no speaker to host it.');
            }
            var _gt3 = _gr3 ? ` — ${_gr3} grieving fire(s); theirs waits` : '';
            this.say(`There is no speaker to hold the room — the court gets word and promises instead. It lands softer. (Trust +3 with each${_gt3}.)`);
          }
        } else {
          // cold: the iron price — tribute standardized up, trust down.
          for (si = 0; si < subs.length; si++) {
            subs[si].tributeKcalPerWeek = Math.round(subs[si].tributeKcalPerWeek * 1.1);
            subs[si].trust = Math.max(0, subs[si].trust - 12);
            this._nudgeOpinion(subs[si].subordinate, -5, 'yoke-tightened');
            this._linkNote(subs[si], 'court', 'First court: the law in cold ink. Tribute up 10%.');
          }
          this.say(`⚖️ Haven writes the law in cold ink: tribute up 10%, terms standard, no favorites. ${onames.join(', ')} bow — and do not love you for it. The realm holds. Fear is a kind of mortar. (Trust -12 with each.)`);
        }
      } else if (pn.shape === 'conquest') {
        // The Iron Court. The war-realm must still hold >=3 conquered
        // subordinates — if it dissolved before the court sat, the beat
        // dies aloud.
        var csubs = [];
        for (var cqi = 0; cqi < links.length; cqi++) {
          var cql = links[cqi];
          if (cql.status === 'active' && cql.primary === HOME && cql.conquered) csubs.push(cql);
        }
        if (csubs.length < 3) {
          this.state.pendingNational = null;
          this.say('The Iron Court never sits — the war-realm came apart before the conquerors arrived. Broken yokes make gossip, not polities.');
          return null;
        }
        this.state.pendingNational = null;
        var csubNames = [];
        for (var cni = 0; cni < pn.villages.length; cni++) {
          if (pn.villages[cni] !== 'haven') csubNames.push(this._ovName(pn.villages[cni]));
        }
        var csi;
        if (how === 'yoke') {
          for (csi = 0; csi < csubs.length; csi++) {
            csubs[csi].tributeKcalPerWeek = Math.round(csubs[csi].tributeKcalPerWeek * 1.1);
            csubs[csi].trust = Math.max(0, csubs[csi].trust - 12);
            this._nudgeOpinion(csubs[csi].subordinate, -10, 'yoke-tightened');
            this._linkNote(csubs[csi], 'iron-court', 'The yoke holds: tribute up 10%.');
          }
          this.say(`⚔️ The Iron Court's answer: the YOKE. Tribute up 10%, terms standard, garrisons doubled. ${csubNames.join(', ')} kneel lower — and hate you cleaner. The realm holds. Fear is a kind of mortar. (Trust -12 with each.)`);
        } else if (how === 'mercy') {
          var _gr4 = 0;
          for (csi = 0; csi < csubs.length; csi++) {
            csubs[csi].conquered = false;
            csubs[csi].tributeKcalPerWeek = 4000;
            // MERCY-GRACE (journey-scale r7 2026-10-18): the beat promises
            // the eased links "a season" to earn the trust — the yoke's
            // shadow holds their place in the polity for 30 days while the
            // player tends them. _linkSeasoned waives the trust component
            // for polity membership until mercyUntil; after the season the
            // LEAD bar (trust 40+) applies honestly — dissolve aloud if
            // unearned. Without this the realm dissolved the next morning:
            // +8 on strike-trust 15 / terms-trust 25 lands 23/33, short of
            // 40, and the kind answer was a trap.
            csubs[csi].mercyUntil = day + 30;
            if (this._trustGain(csubs[csi], 8) < 8) _gr4++;
            this._nudgeOpinion(csubs[csi].subordinate, 10);
            this._linkNote(csubs[csi], 'iron-court', 'Mercy: the yoke eased — courtship terms now.');
          }
          var _gt4 = _gr4 ? ` — ${_gr4} grieving fire(s); theirs waits` : '';
          this.say(`🕊️ The Iron Court's answer: MERCY. The yoke comes off — tribute back to courtship terms, 4,000 kcal a week, and the hatred starts to decay. ${csubNames.join(', ')} don't trust it yet. They might, in a season — the realm holds them one season on the yoke's shadow. Earn their trust to 40 by then, or it comes apart. (Trust +8 with each${_gt4}.)`);
        } else {
          // release: the realm dissolves, loudly
          for (csi = 0; csi < csubs.length; csi++) {
            this.breakLink(csubs[csi].id, 'released');
          }
          this.say(`🕊️ Haven opens the cages. ${csubNames.join(', ')} walk out free — the war-realm dissolves before it ever sat as a court. They'll remember the yoke. They'll remember the release longer.`);
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'iron-court-released'); } catch (e) {}
          return 'released';
        }
      } else if (pn.shape === 'belong') {
        // Haven belongs. The court wants the oath.
        var link = this.linkWith(pn.primary);
        if (!link || link.status !== 'active' || link.subordinate !== HOME) {
          this.state.pendingNational = null;
          this.say('The Binding never happens — the link came apart before the oath was sworn. The court moves on without Haven.');
          return null;
        }
        var onm = this._ovName(pn.primary);
        if (how === 'walk') {
          // WALK refuses the scale WITH it (docs/SCALE.md, canon): break the
          // link, stay a free fire — and the scale is refused permanently
          // with it (national stays unachieved; the offer does not return).
          // The old code broke the link as a 'gambit' (-30 opinion, "broke
          // faith" copy) and never refused the scale — a clean walk could
          // re-court and hit national again next season, and the beat's own
          // copy ("The door is not shut forever") lied about the permanence.
          this.breakLink(link.id, 'walked');
          this.say(`🚶 Haven walks away from ${onm}'s table — a free fire, whatever that costs. The realm continues without you.`);
          this.refuseTheScale(); // pendingNational still staged: the refusal records the 'belong' shape
          return 'walked';
        }
        this.state.pendingNational = null;
        if (how === 'swear') {
          var oath = this._removePantryKcal(3000);
          // HONOR IS PROPORTIONAL (break-it regional r4 2026-10-10): a 0-kcal
          // oath on an empty pantry used to buy the full +12 trust — free
          // honor. The feast-court path and the accord gift already scale;
          // the oath does too. The copy always says the true amount.
          var ogain = this._trustGain(link, oath >= 3000 ? 12 : Math.max(2, Math.round(12 * oath / 3000)));
          this._nudgeOpinion(pn.primary, oath >= 3000 ? 5 : 2);
          this._linkNote(link, 'binding', 'Swore the oath of the realm (' + oath.toLocaleString() + ' kcal gift).');
          this.say(`🤝 ${rnm} kneels at ${onm}'s court and swears the oath — sealed with ${oath.toLocaleString()} kcal of Haven's harvest. The realm has its fires now, and one of them is yours. (Trust +${ogain}.)`);
        } else {
          var mm = this.mshipState();
          if (rep && rep.id !== this.villagerId && !(mm.loaned && day < (mm.loaned.untilDay || 0))) {
            mm.loaned = { vid: rep.id, untilDay: day + 7, to: pn.primary };
            var _sv = this._trustGain(link, 8);
            this._linkNote(link, 'binding', rnm + ' serves seven days at their court.');
            this.say(`🚶 ${rnm} rides to ${onm}'s court for seven days — Haven's face, their time. Still ours; membership needs no presence. (Trust +${_sv}.)`);
          } else {
            var _wd = this._trustGain(link, 4);
            this._linkNote(link, 'binding', 'No speaker to send — word and promises.');
            this.say(`There is no speaker to send — the court gets word and promises instead. It lands softer. (Trust +${_wd}.)`);
          }
        }
      } else if (pn.shape === 'covenant') {
        // The Founding Council. The league must still hold >=3 covenant
        // bonds — if it dissolved before the council sat, the beat dies
        // aloud.
        var covLinks = this._peerLinks('covenant');
        if (covLinks.length < 3) {
          this.state.pendingNational = null;
          this.say('The founding council never sits — the league came apart before the speakers arrived. Three bonds make a league; fewer make gossip.');
          return null;
        }
        this.state.pendingNational = null;
        var vnames = [];
        for (var vni = 0; vni < covLinks.length; vni++) {
          vnames.push(this._ovName(covLinks[vni].a === HOME ? covLinks[vni].b : covLinks[vni].a));
        }
        var vsi;
        // The league carries both pillars after the founding; the choice is
        // which act founds it — the war-pact (trust) or the shared granary
        // (an opening pour into the pool, said aloud).
        for (vsi = 0; vsi < covLinks.length; vsi++) {
          covLinks[vsi].warOath = true;
          covLinks[vsi].poolLive = true;
        }
        if (how === 'pact') {
          var _gr5 = 0;
          for (vsi = 0; vsi < covLinks.length; vsi++) {
            if (this._trustGain(covLinks[vsi], 8) < 8) _gr5++;
            this._linkNote(covLinks[vsi], 'council', 'The war-pact sworn: mutual defense.');
          }
          var _gt5 = _gr5 ? ` — ${_gr5} grieving fire(s); theirs waits` : '';
          var _pactRate = this._leaguePoolRate();
          this.say(`🤝 The war-pact is sworn — no throne, no kneeling, just hands on the table. When any member's treeline burns, the league answers: Haven sends hands (two villagers, three days) or refuses aloud and the whole league hears it. ${vnames.join(', ')} — equals, now, in war as in council. The shared granary opens beside it: ${_pactRate.toLocaleString()} kcal a week from every fire. (Trust +8 each${_gt5}.)`);
        } else {
          // THE FOUNDING POUR IS REAL FOOD (break-it regional r3 2026-10-11):
          // the old code minted 2,000 kcal per fire from thin air — the copy
          // said "each pour 2,000 kcal into one pool" while nobody's pantry
          // moved, and the player could draw real famine food from a granary
          // that was never filled. Same bug class as the thin-air tribute
          // (their_fields_pay) and the thin-air covenant pours: every fire
          // pours from its own stores, at the league's rate (2,500 on
          // counter terms); shortfalls are said aloud and counted, never
          // silently minted.
          var _frate = this._leaguePoolRate();
          var _havenPoured = this._removePantryKcal(_frate);
          var _theirsPoured = 0;
          var _gr6 = 0;
          for (vsi = 0; vsi < covLinks.length; vsi++) {
            if (this._trustGain(covLinks[vsi], 6) < 6) _gr6++;
            var _fother = covLinks[vsi].a === HOME ? covLinks[vsi].b : covLinks[vsi].a;
            var _fov = _fother ? this._otherVillage(_fother) : null;
            var _fgive = 0;
            if (_fov) {
              _fgive = Math.min(_frate, Math.max(0, Math.round(_fov.pantryKcal || 0)));
              _fov.pantryKcal = Math.max(0, (_fov.pantryKcal || 0) - _fgive);
            }
            _theirsPoured += _fgive;
            this._linkNote(covLinks[vsi], 'council', 'The shared pool founded (' + this._ovName(_fother) + ' poured ' + _fgive.toLocaleString() + ' of ' + _frate.toLocaleString() + ' kcal).');
            if (_fgive < _frate) {
              covLinks[vsi].trust = Math.max(0, (covLinks[vsi].trust || 0) - 2);
              this._linkNote(covLinks[vsi], 'council', this._ovName(_fother) + ' poured short at the founding (' + _fgive.toLocaleString() + ' of ' + _frate.toLocaleString() + ' kcal) — the council counts it.');
            }
          }
          var opened = _havenPoured + _theirsPoured;
          this.state.leaguePoolKcal = (this.state.leaguePoolKcal || 0) + opened;
          var _gt6 = _gr6 ? ` — ${_gr6} grieving fire(s); theirs waits` : '';
          var _hshort = _havenPoured < _frate ? ` Haven's own founding pour came up short — ${_havenPoured.toLocaleString()} of ${_frate.toLocaleString()} kcal, all the pantry held. The council counts it.` : '';
          var _tshort = _theirsPoured < _frate * covLinks.length ? ` Some fires poured short — the council's book shows every grain, and every gap.` : '';
          // FOUNDING-POUR HONESTY (journey scale r12 2026-10-19): the old
          // lead clause said "each pour X kcal" even when a shortfall fired
          // — the copy contradicted the shortfall line in the same beat.
          // State the rate asked and the true total when someone came up short.
          var _pourLead = (_hshort || _tshort)
            ? `${vnames.join(', ')} were called to pour ${_frate.toLocaleString()} kcal each — ${opened.toLocaleString()} kcal came in, under no one's roof and everyone's.`
            : `${vnames.join(', ')} each pour ${_frate.toLocaleString()} kcal into one pool — ${opened.toLocaleString()} kcal under no one's roof and everyone's.`;
          this.say(`🌾 The shared granary is founded: ${_pourLead}${_hshort}${_tshort} Draw on it in famine; every draw is written in the council's book. The war-pact is sworn beside it: any member's call gets answered, or refused aloud. (Trust +6 each${_gt6}.)`);
        }
      } else if (pn.shape === 'trade') {
        // The Charter. The league must still hold >=3 trade bonds.
        var trLinks = this._peerLinks('trade');
        if (trLinks.length < 3) {
          this.state.pendingNational = null;
          this.say('The charter is never sealed — the league came apart before the ink dried. Three routes make a charter; fewer make gossip.');
          return null;
        }
        this.state.pendingNational = null;
        var tnames2 = [];
        for (var tni = 0; tni < trLinks.length; tni++) {
          tnames2.push(this._ovName(trLinks[tni].a === HOME ? trLinks[tni].b : trLinks[tni].a));
        }
        var tsi;
        if (how === 'sign') {
          var _gr7 = 0;
          for (tsi = 0; tsi < trLinks.length; tsi++) {
            trLinks[tsi].chartered = true;
            trLinks[tsi].tariffRate = 1000;
            if (this._trustGain(trLinks[tsi], 6) < 6) _gr7++;
            this._linkNote(trLinks[tsi], 'charter', 'Sealed at the table rate (1,000 kcal/week).');
          }
          var _gt7 = _gr7 ? ` — ${_gr7} grieving fire(s); theirs waits` : '';
          this.say(`📜 Haven seals the charter at the table rate: pooled routes, 1,000 kcal a week in tariff per route, 400 out in upkeep. And the clause everyone reads twice: no mutual defense — when a member calls for help, Haven may refuse aloud, and the charter says that's allowed. (Trust +6 each${_gt7}.)`);
        } else {
          // bargain: demand 1,500 — each member answers aloud, by opinion.
          // Played, not rolled: the courtship you did (or didn't) is the
          // negotiation.
          var held = 0;
          for (tsi = 0; tsi < trLinks.length; tsi++) {
            var tl = trLinks[tsi];
            tl.chartered = true;
            var tother = tl.a === HOME ? tl.b : tl.a;
            var top = 0;
            try { var _tov = this._otherVillage(tother); top = (_tov && _tov.opinion) || 0; } catch (e) {}
            if (top >= 10) {
              tl.tariffRate = 1500; tl.trust = Math.max(0, tl.trust - 5); held++;
              this._linkNote(tl, 'charter', 'Bargained up: 1,500 kcal/week tariff.');
            } else {
              tl.tariffRate = 1000; tl.trust = Math.max(0, tl.trust - 3);
              this._linkNote(tl, 'charter', 'Bargain refused aloud: table rate stands.');
            }
          }
          if (held === trLinks.length) {
            this.say(`📜 Haven bargains hard — and ${tnames2.join(', ')} all swallow the 1,500 kcal tariff. They didn't like it. The routes are richer for it. (Trust -5 each.)`);
          } else if (held === 0) {
            this.say(`📜 Haven pushes for 1,500 — and every fire at the table says no, aloud. The charter seals at the table rate anyway; they heard you push. (Trust -3 each.)`);
          } else {
            this.say(`📜 A split table: ${held} of ${this.pluralize(trLinks.length, 'fire')} accept the 1,500 kcal tariff, the rest hold at 1,000 — said aloud, no hard feelings beyond the honest kind.`);
          }
        }
      } else {
        // unknown shape — defensive: never set nationalLive on a beat we
        // don't understand.
        this.state.pendingNational = null;
        this.say('The court scatters — something about the summons didn\'t parse, and the System hates a malformed ceremony more than a refusal. The offer dies unmade.');
        return null;
      }
      // THE COURT SAT (or the oath was sworn): Haven is national.
      this.state.nationalLive = true;
      this.state.nationalDay = day;
      // raiddensity r16 2026-10-15: stamp the day the court sat so the Haven
      // raid cooldown only ever covers young nationals (day - first < 60).
      // Hooks the existing formation point — never a new detector.
      // SHIPPED (build-smallfixes 2026-11-05): the stamp is unconditional
      // now that the env gate is gone.
      try { this.state.nationalFirstDay = day; } catch (e) {}
      // journey-scale-r2 2026-10-14: remember HOW it happened for the
      // villager echo (scaleDiscovery._sdNationalBeatEcho) — non-behavioral.
      if (pn && pn.shape) this.state.nationalShape = pn.shape;
      this.state.nationalPrimary = (pn && pn.primary) || null;
      // VFX (Steve 2026-10-12): national must land like a coronation, not a
      // ledger entry — the hero card, the flash, the fanfare almost-right.
      try { this.drama('hero', 'NATIONAL', pn.led ? 'The realm bows to Haven. The first court sat.' : 'The oath was sworn. Haven kneels — and rises national.'); } catch (e) {}
      try { this.drama('flash', '#ffd54a', 1200); } catch (e) {}
      try { this.audioEvent('trialFanfare'); } catch (e) {}
      // MUSIC (Steve 2026-10-12): scale transitions chime upward.
      try { this.audioEvent('stingScale'); } catch (e) {}
      try { if (this.journalNote) this.journalNote('village', 'national', 'Haven is national — ' + (pn.led ? 'the realm bows to Haven.' : 'Haven swore to ' + this._ovName(pn.primary) + '.')); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national-live'); } catch (e) {}
      try { if (this.recordMoment) this.recordMoment('Haven became national — ' + (pn.led ? 'the first court sat.' : 'the oath was sworn.')); } catch (e) {}
      return true;
    },

    // _checkGlobal: the pre-table beat. The ladder is a ladder — global only
    // ---------- GLOBAL ----------
    // _checkGlobal: runs at the day boundary after national. Deed-reactive:
    // viewership climbs on recordMoment (big plays), show stunts, ledger
    // showmanship — seasons of being watched, never a calendar flip.
    // THRESHOLD 32 (travel longsim r5 2026-10-12: recalibrated from the
    // provisional v1 40 — the 40 bar was set under the OLD pantry-frozen
    // viewership economy, where it was nearly free by day 2-7; the
    // 2026-10-11 earned-economy fix (arc*5 + showmanship + codex, deed
    // spikes) never recalibrated it. Measured on 12 fed 200d seeds: a full
    // deed-rich season (national, 8 contests, waves 11/6/4, 3 crises,
    // 79 days) plateaus viewership at ~31-38, so 40 was unreachable and the
    // Watchers never staged. 32 = the season bar: roughly a season+ of
    // being worth watching, per docs/SCALE.md.)
    _checkGlobal() {
      try {
        if (this.state.globalLive || this.state.pendingGlobal || !this.state.nationalLive) return;
        // EXILED ANSWERER (travel lever r3 2026-10-11): no beat stages for
        // an exiled answerer — it would die unanswered at the next boundary.
        if ((this.state.scholar || {}).exiled) return;
        // ONE RUNG PER SEASON (Steve 2026-10-11: "NATIONAL 61-90, GLOBAL
        // 91+"): the world feed waits a season after the realm, as national
        // waits a season after regional. Was unenforced here.
        var _gday = (this.state.scholar || {}).day || 0;
        if (this.state.nationalFirstDay != null && (_gday - this.state.nationalFirstDay) < 30) return;
        var v = (typeof this.havenViewership === 'function') ? this.havenViewership() : 0;
        if (v >= 32) this.stageGlobalBeat(v);
      } catch (e) {}
    },

    // stageGlobalBeat: THE MOMENT Haven becomes global — "The Watchers".
    // The audience has picked its favorite fire. This is NOT the table (the
    // ending); it is the summons to be SEEN. Played: send your champion to
    // the broadcast, feast the cameras, or decline on camera — and the
    // galaxy watches you say no.
    stageGlobalBeat(v) {
      if (this.state.globalLive || this.state.pendingGlobal) return null;
      this.state.pendingGlobal = { viewership: Math.round(v || 0), day: (this.state.scholar || {}).day || 0 };
      this.say(`◈ SYSTEM: "${Math.round(v)}. You see the number. THE WORLD IS WATCHING. Broadcast tier: planetary — the audience has picked its favorite fire and it is YOURS. ${this.tableKnown && this.tableKnown() ? 'This is not the table. The table comes later. ' : ''}Tonight, the galaxy wants a show."`);
      this.say(`📡 The feed floods in — fan art, messages in languages nobody speaks, a countdown that isn't yours. The audience demands Haven for the world feed: SEND your speaker into the light, FEAST the cameras with a grand showing, or DECLINE and let the galaxy watch you say no.`);
      try { if (this.journalNote) this.journalNote('village', 'global', 'The Watchers: the world feed wants Haven.'); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'global-beat'); } catch (e) {}
      return true;
    },

    // answerGlobalChoice: the galaxy gets its answer. Every option lands
    // Haven at global — the scale is the world's attention, not compliance.
    // Declining costs viewership and is remembered.
    answerGlobalChoice(how) {
      var pg = this.state.pendingGlobal;
      if (!pg) return null;
      this.state.pendingGlobal = null;
      var day = (this.state.scholar || {}).day || 0;
      var rep = null, rnm = 'Someone';
      // BREAK-IT travel r12: the champion is a 7-day loan — needs an
      // available body, not just the social speaker.
      try { rep = this._availableRepresentative(); } catch (e) {}
      try { rnm = this._repName(rep); } catch (e) {}
      if (how === 'champion') {
        var m = this.mshipState();
        if (rep && rep.id !== this.villagerId && !(m.loaned && day < (m.loaned.untilDay || 0))) {
          m.loaned = { vid: rep.id, untilDay: day + 7, to: 'the world feed' };
          this.say(`📡 ${rnm} walks into the light for seven days — Haven's face on every screen in the sky. The galaxy gets its champion. The village gets the quiet.`);
        } else {
          this.say('There is no speaker to send — the cameras find you anyway. The galaxy gets what the galaxy wants.');
        }
        try { if (this.recordMoment) this.recordMoment('Haven sent its champion to the world feed.'); } catch (e) {}
      } else if (how === 'feast') {
        var paid = this._removePantryKcal(5000);
        this.say(`📡 Haven feasts for the cameras — ${paid.toLocaleString()} kcal of theater, every fire of the realm at the table. The chat eats it up. Somewhere, ${this.tableKnown && this.tableKnown() ? 'the table makes a note' : 'someone makes a note'}.`);
        try { if (this.recordMoment) this.recordMoment('Haven feasted the world feed.'); } catch (e) {}
      } else {
        var vv = this.state.village || {};
        var cur = vv.viewership;
        if (cur == null && typeof this.havenViewership === 'function') cur = this.havenViewership();
        vv.viewership = Math.max(0, (cur || 0) - 10);
        this.say('📡 Haven declines the world feed. The countdown runs without you. The galaxy watches you say no — and remembers. (Viewership -10.)');
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'global-declined'); } catch (e) {}
      }
      this.state.globalLive = true;
      this.state.globalDay = day;
      this.say(this.tableKnown && this.tableKnown() ? `◈ SYSTEM: "Species agency: unlocked. You are not at the table yet. But the table has your name now."` : `◈ SYSTEM: "Species agency: unlocked. Somebody out there has your name now."`);
      try { if (this.journalNote) this.journalNote('village', 'global', 'Haven is global — the world is watching.' + (this.tableKnown && this.tableKnown() ? ' The table comes later.' : '')); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'global-live'); } catch (e) {}
      return true;
    },

    // ---------- SCALE UNLOCKS ----------

    // polityNews: NATIONAL unlock. Traders carry word between the polity's
    // fires — delayed, possibly wrong, never omniscience. Weekly, one item.
    polityNews() {
      try {
        if (!this.state.nationalLive) return;
        var wk = this._week();
        if (this.state._lastPolityNewsWeek === wk) return;
        this.state._lastPolityNewsWeek = wk;
        var p = this._havenPolity();
        if (!p) return;
        for (var i = 0; i < p.villages.length; i++) {
          var id = p.villages[i];
          if (id === 'haven') continue;
          if (R() > 0.6) continue;
          var ov = this._otherVillage(id);
          var news = (ov && ov.news) || [];
          var item = news.length ? news[Math.floor(R() * news.length)] : null;
          var line = item || ('traders say ' + this._ovName(id) + ' had ' + pick(['a good harvest', 'a hard winter', 'a wedding', 'a feud over grain', 'a new speaker', 'a monster at the treeline']) + ' — or so the traders say');
          this.say(`🧳 Word from ${this._ovName(id)}: ${line}`);
          try { if (this.journalNote) this.journalNote('village', 'polity-news', 'Word from ' + this._ovName(id) + ': ' + line); } catch (e) {}
          return;
        }
      } catch (e) {}
    },

    // worldFeed: GLOBAL unlock. The galaxy's cameras see everything and the
    // chat talks — weekly word from the whole known region.
    worldFeed() {
      try {
        if (!this.state.globalLive) return;
        var wk = this._week();
        if (this.state._lastWorldFeedWeek === wk) return;
        this.state._lastWorldFeedWeek = wk;
        var oV = this.state.otherVillages || [];
        var known = [];
        // KNOWER LEDGER (2026-10-29): the feed is the PLAYER's view, so
        // the knower is explicitly the player — the bare-flag read is gone,
        // the audience is unchanged (visited / delivered-rumor villages).
        for (var i = 0; i < oV.length; i++) {
          if (oV[i] && oV[i].id !== 'haven' && this.knowsVillage(oV[i], this.playerKnowerId())) known.push(oV[i]);
        }
        if (!known.length) return;
        var v = pick(known);
        var news = v.news || [];
        var item = news.length ? news[Math.floor(R() * news.length)] : null;
        var line = item || pick(['a harvest festival', 'a monster sighting', 'a new speaker rising', 'a feud settled', 'a wedding', 'a strange light in the sky']);
        this.say(`📡 The world feed: ${v.name || this._ovName(v.id)} — ${line}. The chat has opinions.`);
        try { if (this.journalNote) this.journalNote('village', 'world-feed', 'World feed: ' + (v.name || v.id) + ' — ' + line); } catch (e) {}
      } catch (e) {}
    },

    // ---------- PEER POLITIES: COVENANT & TRADE ----------

    // _judgePeer: the courtship for equals. No primary, no tribute upward —
    // the score is about respect and appetite for the table. Base 38 like
    // judgeLink; equals-at-the-table is its own +10. NEVER knowledge-gated
    // (knowledge_never_gates_the_scale): force and trade don't ask what
    // you know.
    _judgePeer(targetId, opts) {
      opts = opts || {};
      var score = 38, reasons = [];
      var rep = this.representative();
      var repS = rep ? rep.standing : 0;
      score += Math.min(20, repS / 2);
      if (rep) {
        var rn = 'Someone';
        try { rn = String(this.displayName(rep.id)).split(' ')[0]; } catch (e) {}
        reasons.push(rn + ' speaks for Haven — earned, not appointed.');
      }
      var ov = this._otherVillage(targetId);
      var opinion = ov ? (ov.opinion || 0) : 0;
      score += opinion / 2;
      if (opinion >= 20) reasons.push('They think well of Haven.');
      else if (opinion <= -20) reasons.push('They think poorly of Haven.');
      if (this.isAllied && this.isAllied(HOME, targetId)) { score += 15; reasons.push('Already allies — this is the next step.'); }
      score += 10;
      reasons.push('No one kneels at this table — that is the offer.');
      score += R() * 20 - 10;
      return { score: Math.round(score), reasons: reasons, rep: rep };
    },

    // _proposePeer: shared courtship for covenant ('covenant') and trade
    // ('trade'). Same played bands as proposeLink (>=55 accept, 35-54
    // counter, <35 decline) — the negotiation is the climb.
    _proposePeer(targetId, kind) {
      var ov = this._otherVillage(targetId);
      if (!ov || targetId === HOME) { this.say('No one to bind.'); return null; }
      // KNOWER LEDGER (2026-10-29, decided call — Steve may overrule):
      // peer proposals are knowledge-gated like proposeLink. The old split
      // let opinion alone form a covenant with a village never heard of
      // (audit seed 99: Stonebridge). Knowledge first, then courtship.
      if (!this.knowsVillage(ov, this.playerKnowerId())) { this.say('You don\'t know them well enough to propose anything.'); return null; }
      if (this.linkWith(targetId)) { this.say('There is already a link. One organization, one link — tend it.'); return null; }
      if (this.state.pendingCounter) { this.say('There is already an offer on the table — answer it first.'); return 'counter'; }
      var opinion0 = ov.opinion || 0;
      var kindName0 = kind === 'covenant' ? 'covenant' : 'charter';
      // PEER BINDING NEEDS COURTSHIP (scale-pacing 2026-10-11): opinion
      // alone used to unlock polity-level proposals — three cold accepts in
      // three days was a nation. A league is a relationship: they need to
      // know Haven's name (opinion 10+) before the binding is even proposed.
      // This is a prerequisite, not an ask — no proposal, no -5. And since
      // 2026-10-29 the knowledge gate above applies first: opinion about
      // a village never heard of buys nothing.
      if (opinion0 < 10) {
        this.say(`${ov.name || 'They'} barely know Haven's name — and a ${kindName0} is a relationship, not a handshake. Sit with them first: walk to their fire and study their codex, win where the region hears it, give it weeks. Come back when they know what Haven is.`);
        return null;
      }
      var j = this._judgePeer(targetId, { kind: kind });
      var nm = ov.name || 'them';
      var opinion = ov.opinion || 0;
      var kindName = kind === 'covenant' ? 'covenant' : 'charter';
      // THE SHUT DOOR IS SILENCE (journey-scale r2 2026-10-11): see
      // proposeLink — a shut door knocked on is silence, not a fresh
      // insult, and old slights fade with the weeks (linkTick).
      if (opinion <= -20) {
        this.say(`${nm} doesn't answer the knock at all — the ${kindName} is off the table.` + (this.ovOpinionExplain ? this.ovOpinionExplain(targetId) : '') + ` Old slights fade with the weeks, not the days: give it time, and come back with deeds instead of words.`);
        return null;
      }
      if (j.score >= 55) return this._formPeerLink(targetId, { kind: kind });
      if (j.score >= 35) return this._stagePeerCounter(targetId, { kind: kind }, j);
      // THE CLIMB IS VISIBLE (journey-scale r2 2026-10-11): see proposeLink —
      // the decline names the climb verbs with their real numbers. "Join
      // them" is not among them: joining is leaving Haven (see proposeLink).
      // THE DECLINE IS A BEGINNING (scale-pacing 2026-10-11): banks
      // courtshipDeclined — climb verbs land +1 harder for 28 days.
      try { ov.courtshipDeclined = (this.state.scholar || {}).day || 0; } catch (e) {}
      this.say(`${nm} declines the ${kindName}. ${j.reasons.join(' ')} The door isn't shut — just not today. They're watching now, and the climb lands harder while they watch: ${this._courtshipNextStep(ov)}. Don't join their fire to be heard: that's leaving yours, and only Haven's own can propose. Asking again cold costs you (-5 each time); deeds don't.`);
      try { this._nudgeOpinion(targetId, -5, 'cold-ask'); } catch (e) {}
      return null;
    },

    // proposeCovenant: a league of equals — mutual defense + shared pool,
    // council votes, no primary.
    proposeCovenant(targetId) { return this._proposePeer(targetId, 'covenant'); },

    // proposeTrade: the charter — pooled routes, tariff income, no mutual
    // defense (written plainly).
    proposeTrade(targetId) { return this._proposePeer(targetId, 'trade'); },

    // _stagePeerCounter: the middle band for peer proposals — they name
    // their price (a richer pool share / a higher tariff), played.
    _stagePeerCounter(targetId, opts, j) {
      var ov = this._otherVillage(targetId);
      var nm = (ov && ov.name) || 'them';
      var c = {
        targetId: targetId, opts: opts, kind: opts.kind,
        day: (this.state.scholar || {}).day || 0, waitsForAnswer: true,
      };
      c.terms = opts.kind === 'covenant'
        ? `They'll swear the covenant — but every fire pours 2,500 kcal a week into the shared pool, not 2,000. Take it or leave it.`
        : `They'll sign the charter — but the tariff is 1,200 kcal a week, not 1,000. Take it or leave it.`;
      this.state.pendingCounter = c;
      this.say(`⛓️ ${nm} doesn't say no. They say: "${c.terms}" The terms are laid out — accept their terms, sweeten the offer, or walk away.`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'peer-counter:' + targetId + ':' + opts.kind); } catch (e) {}
      return 'counter';
    },

    // _formPeerLink: the single place peer links are born. kind 'covenant'
    // (mutual defense + shared pool) or 'trade' (routes + tariff, no
    // defense). No primary/subordinate — peers_have_no_primary.
    _formPeerLink(targetId, opts) {
      opts = opts || {};
      var kind = opts.kind || 'covenant';
      var ov = this._otherVillage(targetId);
      var nm = (ov && ov.name) || 'them';
      var link = {
        id: 'link_' + Date.now().toString(36) + Math.floor(R() * 999),
        kind: kind, a: HOME, b: targetId,
        primary: null, subordinate: null,
        trust: 30,
        history: [], status: 'active',
        day: (this.state.scholar || {}).day || 0,
        theirSpeaker: null,
      };
      if (kind === 'covenant') {
        link.poolKcalPerWeek = opts.poolKcalPerWeek || 2000;
        link.obligations = ['mutual-defense', 'pool'];
      } else {
        link.tariffRate = opts.tariffRate || 1000;
        link.obligations = ['routes'];
      }
      this.hierarchyState().push(link);
      this._designateSpeaker(link);
      // A trade charter sworn at their fire (applicantDeed).
      if (kind === 'trade') { try { if (this.applicantDeed) this.applicantDeed(targetId, 'trade'); } catch (eD) { console.warn('[hierarchy] trade deed', eD && eD.message); } }
      // KNOWER LEDGER (2026-10-29): a sworn bond is public knowledge —
      // both fires know each other from the bond itself (see _formLink).
      try {
        this.recordVillageLore(this.playerKnowerId(), targetId, { how: 'link' });
        this.recordVillageLore('village:' + targetId, 'haven', { how: 'link' });
      } catch (e) {}
      // LINK DAY (bal-scale 2026-10-10): peer links count as the village
      // moving too — the System's offer cadence weights on it.
      try { this.state.lastLinkDay = (this.state.scholar || {}).day || 0; } catch (e) {}
      this._linkNote(link, 'formed', kind === 'covenant' ? 'Covenant sworn with ' + nm + ' — equals.' : 'Charter signed with ' + nm + '.');
      var rep = null, rn = 'Someone';
      try { rep = this.representative(); } catch (e) {}
      try { rn = this._repName(rep); } catch (e) {}
      if (kind === 'covenant') {
        this.say(`🤝 ${rn} brings it home: a COVENANT with ${nm} — no primary, no kneeling. Mutual defense and a shared pool, decided by council vote. Equals. The relationship starts at trust 30.`);
      } else {
        this.say(`📜 ${rn} brings it home: a CHARTER with ${nm} — pooled trade routes, tariff income, and the clause in plain ink: no mutual defense. The relationship starts at trust 30.`);
      }
      // BROKEN TABLES ARE REMEMBERED (journey-scale 2026-10-12): the
      // primary/subordinate path remembers broken links ("debts survive the
      // break"), but peer links formed with amnesia — a covenant walked back
      // into a village 26 days after its subordinate link snapped, and nobody
      // said a word about the break. The villagers lived through it; the new
      // link says so aloud. No balance change — trust still starts at 30.
      try {
        var _now2 = (this.state.scholar || {}).day || 0;
        var _latest2 = null, _latestBreakDay2 = 0;
        var _all2 = this.hierarchyState();
        for (var _bi2 = 0; _bi2 < _all2.length; _bi2++) {
          var _bl2 = _all2[_bi2];
          if (_bl2 === link || _bl2.status !== 'broken') continue;
          var _q1 = _bl2.primary || _bl2.a, _q2 = _bl2.subordinate || _bl2.b;
          var _samePair2 = (_q1 === HOME && _q2 === targetId) || (_q2 === HOME && _q1 === targetId);
          if (!_samePair2) continue;
          var _bd2 = 0;
          try {
            var _hist2 = _bl2.history || [];
            for (var _hi2 = _hist2.length - 1; _hi2 >= 0; _hi2--) {
              if (_hist2[_hi2] && _hist2[_hi2].kind === 'broken') { _bd2 = _hist2[_hi2].day || 0; break; }
            }
          } catch (e) {}
          if (!_latest2 || _bd2 >= _latestBreakDay2) { _latest2 = _bl2; _latestBreakDay2 = _bd2; }
        }
        if (_latest2) {
          var _ago2 = _now2 - _latestBreakDay2;
          var _agoTxt2 = _ago2 <= 0 ? 'not long ago' : (_ago2 === 1 ? 'a day ago' : _ago2 + ' days ago');
          this.say(`Nobody says the last table was nothing. It broke ${_agoTxt2} — ${rn} walks back in anyway. That's the thing about fires: they can be relit.`);
          this._linkNote(link, 'formed', 'Rekindled ' + _agoTxt2 + ' after the last table with ' + nm + ' broke.');
        }
      } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'peer:' + kind + ':' + targetId); } catch (e) {}
      if (!this.state.networkLive || this.state.accordUnanswered) this.stageFirstAccord(link);
      try { this.stirRegion('court', kind + ':' + targetId); } catch (e) {}
      // SEASONS NOT DAYS (scale-pacing 2026-10-11): three bonds with no
      // season behind them is a pact, not a nation. Said once, at the
      // third bond — never ticked daily.
      try {
        var _nl = this._peerLinks(kind);
        var _pq = kind === 'covenant' ? this._covenantPolity() : this._tradePolity();
        if (_nl.length >= 3 && !_pq && !link._seasonSaid) {
          link._seasonSaid = true;
          this.say(`Three bonds. But bonds aren't seasons — ${kind === 'covenant' ? 'a league' : 'a charter'} is a relationship, and relationships take seasons. Tend these fires — keep the trust, keep the weeks — and the ${kind === 'covenant' ? 'council' : 'charter'} will come.`);
        }
      } catch (e) {}
      return link;
    },

    // _leaguePoolRate: the league pours at one rate — the highest terms any
    // covenant bond carries. Counter-accepted terms (2,500) say "every fire
    // pours 2,500", league-wide, so the engine pours every fire at the
    // league's rate, not just the counter link.
    _leaguePoolRate() {
      try {
        var covs = this._peerLinks('covenant');
        var rate = 2000;
        for (var i = 0; i < covs.length; i++) {
          var r = (covs[i] && covs[i].poolKcalPerWeek) || 2000;
          if (r > rate) rate = r;
        }
        return rate;
      } catch (e) { return 2000; }
    },

    // covenantTick: the league's weekly accounting. Haven's pool share
    // leaves the pantry as REAL food (league_pool_is_real_food); the other
    // fires' shares arrive abstractly, said aloud when they land. Defense
    // calls are reactive — a member's treeline burns, or it doesn't.
    covenantTick(link) {
      try {
        var day = (this.state.scholar || {}).day || 0;
        var onm = this._ovName(this._linkOther(link, HOME));
        // LEAGUE-WIDE WEEKLY POUR (break-it regional r3 2026-10-11): the pool
        // is one granary under no one's roof — every fire pours once a week,
        // including fires that joined the league after the founding (they
        // pour through the pour below even before their own link's first
        // tick). The old guard keyed on the TICKING link's poolLive, so a
        // post-founding link ticking first skipped the whole league's pour
        // that week — order-dependent free rides.
        var covs0 = this._peerLinks('covenant');
        var anyPoolLive = false;
        for (var pli = 0; pli < covs0.length; pli++) if (covs0[pli].poolLive) { anyPoolLive = true; break; }
        if (anyPoolLive && this.state._leaguePoolWeek !== this._week()) {
          this.state._leaguePoolWeek = this._week();
          var leagueRate = this._leaguePoolRate();
          var havenShare = leagueRate;
          var paid = this._removePantryKcal(havenShare);
          // DRIFTER BREAK-IT 2026-10-10: their 2,000 kcal/week per fire used
          // to appear from thin air — "real food in and out" held only for
          // Haven's share. Every fire pours from its own stores now; a fire
          // that can't cover its share pours what it has, and the league
          // notices the shortfall (trust -2 on that link, said aloud in the
          // council's book).
          // BREAK-IT regional r3 2026-10-11: three lies closed here —
          // (1) the concede copy says "X's pool share halves for four
          // weeks", but the engine halved HAVEN's share (concessionUntil sat
          // on the ticking link and halved havenShare) and never touched the
          // member's. The concession is per-member: their share halves.
          // (2) counter-accepted terms (2,500 — "every fire pours 2,500")
          // poured 2,000 in the engine: the member loop hardcoded 2000 and
          // Haven's share used only the first-ticked link's rate.
          var theirs = 0;
          var covs = this._peerLinks('covenant');
          for (var pi = 0; pi < covs.length; pi++) {
            var pOther = this._linkOther(covs[pi], HOME);
            var pOv = pOther ? this._otherVillage(pOther) : null;
            var pShare = (covs[pi].concessionUntil || 0) > day ? Math.round(leagueRate / 2) : leagueRate;
            var pGive = 0;
            if (pOv) {
              pGive = Math.min(pShare, Math.max(0, Math.round(pOv.pantryKcal || 0)));
              pOv.pantryKcal = Math.max(0, (pOv.pantryKcal || 0) - pGive);
            }
            theirs += pGive;
            if (pGive < pShare) {
              covs[pi].trust = Math.max(0, (covs[pi].trust || 0) - 2);
              this._linkNote(covs[pi], 'pool', (pOv ? (pOv.name || 'They') : 'They') + ' poured short this week (' + pGive.toLocaleString() + ' of ' + pShare.toLocaleString() + ' kcal) — the council counts it.');
            }
          }
          this.state.leaguePoolKcal = (this.state.leaguePoolKcal || 0) + paid + theirs;
          this._linkNote(link, 'pool', 'Pool week: Haven poured ' + paid.toLocaleString() + ' kcal; the league poured ' + theirs.toLocaleString() + '.');
          if (paid < havenShare) {
            var ls = this._peerLinks('covenant');
            // journey-scale r36: book the move per link — the say line is
            // heard in the moment, but the −4 never landed in any link's
            // book. Note only; the numbers are unchanged.
            for (var i = 0; i < ls.length; i++) { ls[i].trust = Math.max(0, ls[i].trust - 4); this._linkNote(ls[i], 'pool', 'Haven\'s share of the league pool came up short (' + paid.toLocaleString() + ' of ' + havenShare.toLocaleString() + ' kcal) — trust −4 across the league.'); }
            this.say(`🌾 Haven's share of the league pool comes up short — ${paid.toLocaleString()} of ${havenShare.toLocaleString()} kcal. The council counts it. (Trust -4 across the league.)`);
          } else if (R() < 0.4) {
            this.say(`🌾 The league pool grows: ${(paid + theirs).toLocaleString()} kcal this week — Haven's share and the other fires'. The granary under no one's roof fills.`);
          }
          try { if (this.journalNote) this.journalNote('village', 'pool', 'League pool week: +' + (paid + theirs).toLocaleString() + ' kcal.'); } catch (e) {}
        } else if (!anyPoolLive) {
          this._trustGain(link, 1);
        }
        if (link.warOath && !link.pendingDefense && R() < 0.15) {
          link.pendingDefense = { day: day, waitsForAnswer: true };
          this._linkNote(link, 'call', onm + ' calls the covenant: their treeline is hot.');
          this.say(`🔥 ${onm}'s treeline is burning — they call the covenant. The war-pact is not a suggestion: send two villagers for three days, or refuse aloud and let the whole league hear it.`);
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'defense-call:' + this._linkOther(link, HOME)); } catch (e) {}
        }
        // a strained member challenges the league — any member can trigger
        if (!link.pendingCovenantCrisis && !link.pendingDefense && link.trust < 40 && R() < 0.10) {
          this.covenantCrisis(link.id, 'strain');
        }
      } catch (e) {}
    },

    // tradeTick: the charter's weekly accounting. Tariff income arrives as
    // real food; route upkeep leaves as real food. Help requests arrive
    // separately — and may be refused aloud (trade_has_no_swords).
    tradeTick(link) {
      try {
        var day = (this.state.scholar || {}).day || 0;
        var other = this._linkOther(link, HOME);
        var onm = this._ovName(other);
        if (!link.chartered) { this._trustGain(link, 1); return; }
        var rate = link.tariffRate || 1000;
        // HAGGLE (god-path 2026-10-14, dealer): routes pay the haggler more.
        try { rate = Math.round(this.modTarget('trade.tariff_mult', rate, {})); } catch (eH) { console.warn('[godpath] tariff', eH); }
        var v = this.state.village || {}; v.pantry = v.pantry || [];
        // IN PIECES (agent/w10-granary-pieces 2026-12-23): the same 500-kcal
        // pieces tribute grain lands in (depositPantryPieces), so a tariff is
        // food for several mouths, not one indivisible slab one villager eats.
        this.depositPantryPieces(v, { name: 'Route tariff — ' + onm, kcalEach: rate, units: 1, spoilDay: day + 21, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500);
        var upkeep = this._removePantryKcal(400);
        this._trustGain(link, 1);
        this._linkNote(link, 'tariff', 'Tariff +' + rate.toLocaleString() + ' kcal; upkeep -' + upkeep.toLocaleString() + ' kcal.');
        try { this.stirRegion('trade', onm + ' route'); } catch (e) {}
        if (R() < 0.3) this.say(`📜 The ${onm} route pays: ${rate.toLocaleString()} kcal of tariff into the pantry, ${upkeep.toLocaleString()} out in upkeep. The charter earns its ink.`);
        if (!link.pendingTradeCall && R() < 0.12) {
          link.pendingTradeCall = { day: day, waitsForAnswer: true };
          this._linkNote(link, 'call', onm + ' asks for help — hands, not tariff.');
          this.say(`📯 ${onm} asks Haven for help — hands, not tariff. The charter has no swords: Haven may refuse aloud (the charter allows it), or send help as a priced favor.`);
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'trade-call:' + other); } catch (e) {}
        }
      } catch (e) {}
    },

    // leaguePool: read the shared granary. Draws move real food.
    leaguePool() {
      return Math.max(0, Math.round(this.state.leaguePoolKcal || 0));
    },

    // drawLeaguePool: famine relief — real kcal from the pool to the
    // pantry, written in the council's book. Empty pool says so aloud.
    drawLeaguePool(kcal) {
      var pool = this.leaguePool();
      if (pool <= 0) {
        this.say(`The league granary is empty — nothing to draw. The council's book shows every pour and every draw; this week it shows nothing.`);
        return 0;
      }
      var take = Math.min(pool, Math.max(0, Math.round(kcal || 0)));
      if (take <= 0) return 0;
      this.state.leaguePoolKcal = pool - take;
      var day = (this.state.scholar || {}).day || 0;
      var v = this.state.village || {}; v.pantry = v.pantry || [];
      // IN PIECES (agent/w10-granary-pieces 2026-12-23): famine relief lands
      // in 500-kcal pieces like tribute grain; as one slab the first villager
      // ate the whole draw and the rest went hungry on a "fed" day.
      this.depositPantryPieces(v, { name: 'League granary draw', kcalEach: take, units: 1, spoilDay: day + 14, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500);
      this.say(`🌾 Haven draws ${take.toLocaleString()} kcal from the league granary — real food, written in the council's book. ${this.leaguePool().toLocaleString()} kcal remain under no one's roof.`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'pool-draw:' + take); } catch (e) {}
      return take;
    },

    // _musterAway: pick n roster members (never the player) for league
    // service. Returns the ids; empty when the bench is empty.
    _musterAway(n, what) {
      var out = [];
      try {
        var roster = this.state.village.roster || [];
        var me = this.villagerId;
        // BREAK-IT travel r12: availability is wider than the away ledger.
        // A villager out on node-travel business (v.away — foraging etc.)
        // is not on the bench; neither is someone traveling with the
        // player (party/followers are glued to you — placePartyAtPlayer
        // teleports them to your node, startCombat drafts them into your
        // fights), nor someone mid-conversation with you. Drafting them
        // double-booked one villager in two places (a parley speaker sent
        // out foraging the same part) or desynced the party (a companion
        // "away" yet fighting beside you). The bench-is-empty fallback
        // already exists at every call site — use it honestly.
        var nodeAway = {};
        try {
          var _va = (this.state.village.away || {});
          for (var _k in _va) nodeAway[_k] = 1;
        } catch (e0) {}
        var withYou = {};
        try {
          var _tw = this.travelingWith ? this.travelingWith() : [];
          for (var _ti = 0; _ti < _tw.length; _ti++) withYou[_tw[_ti]] = 1;
        } catch (e1) {}
        for (var i = 0; i < roster.length && out.length < n; i++) {
          var id = roster[i];
          if (id === me) continue;
          if (!this.isMember(id)) continue;
          // DRIFTER BREAK-IT 2026-10-10: the away muster used to re-draft
          // villagers already out (raid party, defense call, wounded) —
          // the same two people could be "sent" to three fires at once.
          try { if (this._isAwayVid(id)) continue; } catch (e2) {}
          if (nodeAway[id]) continue; // out on node-travel business
          if (withYou[id]) continue; // traveling with you — not the bench
          try { if (this.isEngaged(id)) continue; } catch (e3) {} // talking to you
          out.push(id);
        }
      } catch (e) {}
      return out;
    },

    // _sendAwayParty: the multi-person version of the representative loan.
    // vids walk out for `days` days — real absence: awayMembers() shows them,
    // _musterAway won't re-draft them, and awayPartiesReturnTick says the
    // return aloud. kind: 'raid' | 'defense' | 'trade'. `to` is a VILLAGE ID
    // (the return tick resolves it via _ovName — passing a display name
    // renders "at them"). opts.repayKcal is delivered to the pantry on
    // return (the trade favor's "repaid after"), debited from the payer's
    // own stores.
    _sendAwayParty(vids, days, to, kind, opts) {
      var m = null;
      try { m = this.mshipState(); } catch (e) { return; }
      if (!m) return;
      var day = (this.state.scholar || {}).day || 0;
      m.awayParties = m.awayParties || [];
      m.awayParties.push({
        vids: (vids || []).slice(),
        untilDay: day + (days || 3),
        to: to, kind: kind || 'service',
        repayKcal: (opts && opts.repayKcal) || 0,
      });
    },

    // _isAwayVid: is this roster member currently out (loaned, partied, or
    // recovering from raid wounds)? Informational reads only.
    _isAwayVid(vid) {
      try {
        var m = this.mshipState ? this.mshipState() : null;
        if (!m) return false;
        var day = (this.state.scholar || {}).day || 0;
        if (m.loaned && day < (m.loaned.untilDay || 0) && m.loaned.vid === vid) return true;
        var ps = m.awayParties || [];
        for (var i = 0; i < ps.length; i++) {
          if (day < (ps[i].untilDay || 0) && (ps[i].vids || []).indexOf(vid) >= 0) return true;
        }
        var w = m.woundedUntil || {};
        if ((w[vid] || 0) > day) return true;
      } catch (e) {}
      return false;
    },

    // answerDefenseCall: a covenant defense call, answered. 'send' costs a
    // party (two villagers, three days — real absence); 'refuse' is said
    // aloud and costs trust league-wide (trade_has_no_swords does NOT
    // apply here — the war-pact is an obligation).
    answerDefenseCall(linkId, how) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || !link.pendingDefense) return null;
      if (link.status !== 'active' || link.kind !== 'covenant') { link.pendingDefense = null; return null; }
      var other = this._linkOther(link, HOME);
      var onm = this._ovName(other);
      var day = (this.state.scholar || {}).day || 0;
      link.pendingDefense = null;
      if (how === 'send') {
        var sent = this._musterAway(2, 'defense');
        if (!sent.length) {
          link.trust = Math.max(0, link.trust - 4);
          this.say(`There's no one to send — Haven's bench is empty. The covenant notices the empty bench. (Trust -4.)`);
          return 'empty';
        }
        this._sendAwayParty(sent, 3, other, 'defense');
        try { if (this.applicantDeed) this.applicantDeed(other, 'defended'); } catch (eD) { console.warn('[hierarchy] defense deed', eD && eD.message); }
        var _df = this._trustGain(link, 8);
        this._linkNote(link, 'defense', 'Answered the call: ' + sent.length + ' villagers, 3 days.');
        try { this.stirRegion('aid', 'defense:' + other); } catch (e) {}
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'defense-sent:' + other); } catch (e) {}
        this.say(`🛡️ Haven answers: ${this.pluralize(sent.length, 'villager')}${sent.length === 1 ? ' walks' : ' walk'} out to ${onm}'s treeline for three days. The war-pact holds because it's held. (Trust +${_df}.)`);
        return 'sent';
      }
      var ls = this._peerLinks('covenant');
      for (var i2 = 0; i2 < ls.length; i2++) {
        ls[i2].trust = Math.max(0, ls[i2].trust - 10);
        if (ls[i2] !== link) this._linkNote(ls[i2], 'defense', 'League defense refused — the war-pact remembers. (trust -10)');
      }
      this._linkNote(link, 'defense', 'REFUSED the call — aloud. (trust -10)');
      try { this.seedGossip('defense_refused_' + link.id, { loyal: -6 }, (this.npcIds ? this.npcIds().slice(0, 4) : [])); } catch (e) {}
      this.say(`🔥 Haven refuses ${onm}'s call — aloud, in council, no excuses dressed up. The war-pact remembers refusals longer than battles. (Trust -10 across the league.)`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'defense-refused:' + other); } catch (e) {}
      return 'refused';
    },

    // answerTradeCall: a trade-league help request. The charter has no
    // swords — 'refuse' is allowed and said aloud (small trust cost);
    // 'send' is a priced favor (1,500 kcal repaid after — real food).
    answerTradeCall(linkId, how) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || !link.pendingTradeCall) return null;
      if (link.status !== 'active' || link.kind !== 'trade') { link.pendingTradeCall = null; return null; }
      var other = this._linkOther(link, HOME);
      var onm = this._ovName(other);
      var day = (this.state.scholar || {}).day || 0;
      link.pendingTradeCall = null;
      if (how === 'send') {
        var sent = this._musterAway(2, 'favor');
        if (!sent.length) {
          link.trust = Math.max(0, link.trust - 2);
          this.say(`There's no one to send — Haven's bench is empty. They note the difference between a refusal and an empty bench. (Trust -2.)`);
          return 'empty';
        }
        // DRIFTER BREAK-IT 2026-10-10: state.tradeAway was write-only ("villagers
        // walk out for three days" never happened), and the 1,500 kcal favor
        // landed in the pantry INSTANTLY while the copy promised "repaid
        // after". The party walks out for real now; the repayment arrives
        // with them, on return, via the away-parties return tick.
        this._sendAwayParty(sent, 3, other, 'trade', { repayKcal: 1500 });
        try { if (this.applicantDeed) this.applicantDeed(other, 'helped'); } catch (eD) { console.warn('[hierarchy] favor deed', eD && eD.message); }
        var _fv = this._trustGain(link, 6);
        try { this.stirRegion('aid', 'favor:' + other); } catch (e) {}
        this._linkNote(link, 'favor', 'Sent help as a priced favor (+1,500 kcal repaid).');
        this.say(`🤝 Haven sends ${this.pluralize(sent.length, 'villager')} to ${onm} — not an obligation, a favor, priced: 1,500 kcal repaid after. The charter has no swords, but Haven has hands. (Trust +${_fv}.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'favor-sent:' + other); } catch (e) {}
        return 'sent';
      }
      link.trust = Math.max(0, link.trust - 4);
      this._linkNote(link, 'favor', 'Refused aloud — the charter allows it. (trust -4)');
      this.say(`📜 Haven refuses ${onm} — aloud, and the charter backs it: no mutual defense, written plainly. They knew the terms when they signed. (Trust -4.)`);
      return 'refused';
    },

    // covenantCrisis: any member can trigger a succession-style crisis —
    // their speaker died, Haven's did, or the strain got loud. Played:
    // CONCEDE (better terms, the league holds), HOLD (the line — they may
    // walk), or RELEASE (let them walk with honor).
    covenantCrisis(linkId, why) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || link.status !== 'active') return null;
      if (link.kind !== 'covenant' && link.kind !== 'trade') return this.successionCrisis(linkId);
      if (link.pendingCovenantCrisis) return 'pending';
      link.pendingCovenantCrisis = { why: why || 'strain', day: (this.state.scholar || {}).day || 0, waitsForAnswer: true };
      var other = this._linkOther(link, HOME);
      var onm = this._ovName(other);
      var kindName = link.kind === 'covenant' ? 'covenant' : 'charter';
      link.trust = Math.max(0, link.trust - 10);
      this._linkNote(link, 'crisis', 'Crisis: ' + (why || 'strain') + ' (trust -10).');
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'covenant-crisis:' + other); } catch (e) {}
      if (why === 'their-speaker-died') {
        this.say(`🕯️ ${onm}'s speaker is dead — and the ${kindName} shakes. Their council wants new terms, or out. CONCEDE (better terms, the league holds), HOLD the line (they may walk), or RELEASE them with honor. (Trust -10.)`);
      } else if (why === 'leader-death') {
        this.say(`🕯️ Haven grieves — and ${onm} tests the ${kindName} in the chaos. Their speaker wants new terms, or out. CONCEDE, HOLD, or RELEASE. (Trust -10.)`);
      } else {
        this.say(`⚡ ${onm} challenges the ${kindName} — the strain got loud. Their speaker names their price, or the door. CONCEDE (better terms), HOLD the line, or RELEASE them with honor. (Trust -10.)`);
      }
      return 'crisis';
    },

    // answerCovenantCrisis: resolve the league crisis. Every option is
    // priced: concede buys the league, hold risks it, release honors the
    // leaving.
    answerCovenantCrisis(linkId, how) {
      var links = this.hierarchyState();
      var link = null;
      for (var i = 0; i < links.length; i++) if (links[i].id === linkId) { link = links[i]; break; }
      if (!link || !link.pendingCovenantCrisis) return null;
      if (link.status !== 'active') { link.pendingCovenantCrisis = null; return null; }
      var other = this._linkOther(link, HOME);
      var onm = this._ovName(other);
      var day = (this.state.scholar || {}).day || 0;
      var kindName = link.kind === 'covenant' ? 'covenant' : 'charter';
      link.pendingCovenantCrisis = null;
      if (how === 'concede') {
        if (link.kind === 'covenant') {
          link.concessionUntil = day + 28;
          this.say(`🤝 Haven concedes: ${onm}'s pool share halves for four weeks. The ${kindName} holds — bought, honestly, and everyone knows the price.`);
        } else {
          link.tariffRate = Math.max(500, Math.round((link.tariffRate || 1000) * 0.75));
          this.say(`🤝 Haven concedes: the ${onm} route tariff drops to ${link.tariffRate.toLocaleString()} kcal a week. The ${kindName} holds — bought, honestly.`);
        }
        // FIX (structural landing 2026-10-10): _cgw was undefined here — the
        // concede path crashed with ReferenceError. Conceding buys the
        // league; +8 matches the oath/visit-level gains elsewhere.
        var _cg = this._trustGain(link, 8);
        this._linkNote(link, 'crisis', 'Conceded better terms; the league holds (trust +' + _cg + ').');
        this.say(`(Trust +${_cg}.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'crisis-conceded:' + other); } catch (e) {}
        try { this.stirRegion('crisis', 'conceded:' + other); } catch (e) {}
        return 'conceded';
      }
      if (how === 'hold') {
        link.trust = Math.max(0, link.trust - 10);
        this._linkNote(link, 'crisis', 'Held the line.');
        if (link.trust < 20) {
          this.say(`Haven holds the line — and ${onm} walks. The ${kindName} couldn't hold them.`);
          try { this.stirRegion('crisis', 'seceded:' + other); } catch (e) {}
          this.breakLink(link.id, 'seceded');
          return 'seceded';
        }
        this.say(`Haven holds the line. ${onm}'s speaker sits back down — slowly. The ${kindName} holds its breath, and holds. (Trust -10.)`);
        try { this.stirRegion('crisis', 'held:' + other); } catch (e) {}
        return 'held';
      }
      this._linkNote(link, 'crisis', 'Released with honor.');
      this.say(`🤝 Haven opens the door: ${onm} walks out of the ${kindName} with honor — no chains, no hard words. A league that can't be left isn't a league.`);
      try { this.stirRegion('crisis', 'released:' + other); } catch (e) {}
      this.breakLink(link.id, 'released');
      return 'released';
    },

    // ---------- CONQUEST ----------

    // raidVillage: the conquest road's first step — muster a war party.
    // Played: STRIKE (blood and fire), offer TERMS (yield or bleed), or
    // WITHDRAW. Distinct from bidForPrimacy's courtship: force, not
    // climbing. Never knowledge-gated.
    raidVillage(vid) {
      var ov = this._otherVillage(vid);
      if (!ov || vid === HOME) { this.say('No one to raid.'); return null; }
      if (this.linkWith(vid)) { this.say('Already bound — you don\'t raid your own table.'); return null; }
      if (this.state.pendingRaid) { this.say('A war party is already mustered — answer it first.'); return null; }
      var fighters = this._musterAway(4, 'raid');
      if (fighters.length < 2) {
        this.say('Not enough fighters to raid — Haven needs at least two besides you. The war party never musters.');
        return null;
      }
      var nm = ov.name || 'them';
      this.state.pendingRaid = { target: vid, fighters: fighters, day: (this.state.scholar || {}).day || 0 };
      this.say(`⚔️ The war party musters against ${nm}: ${this.pluralize(fighters.length, 'fighter')}, three days gone, blood on the ${(this.tableKnown && this.tableKnown()) ? 'table' : 'line'}. STRIKE and take them by force — the dead don't negotiate. Offer TERMS — yield or bleed. Or WITHDRAW the party before it marches.`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'raid-mustered:' + vid); } catch (e) {}
      return true;
    },

    // answerRaid: resolve the muster. 'strike' pays blood for a subjugated
    // village (trust 15, opinion -40, tribute what they can spare, F1b);
    // 'terms' lets the strong yield without blood; 'withdraw' costs face.
    answerRaid(how) {
      var pr = this.state.pendingRaid;
      if (!pr) return null;
      var ov = this._otherVillage(pr.target);
      var nm = (ov && ov.name) || 'them';
      var day = (this.state.scholar || {}).day || 0;
      if (how === 'withdraw') {
        this.state.pendingRaid = null;
        try { this._nudgeOpinion(pr.target, -10, 'raid-withdrawn'); } catch (e) {}
        this.say(`The war party stands down. ${nm} heard it muster — they'll remember the almost. (Opinion -10.)`);
        return 'withdrawn';
      }
      if (how === 'terms') {
        var ourS = 0, theirS = 0;
        try { ourS = this.regionalStanding(); theirS = this.villageStandingOf(pr.target); } catch (e) {}
        if (ourS >= theirS * 1.2 && ourS > 0) {
          this.state.pendingRaid = null;
          var ylink = this._formLink(pr.target, { asSubordinate: false, tributeKcalPerWeek: 5000 }, null);
          ylink.conquered = true; ylink.trust = 25;
          // What they can spare (F1b), not a flat 5,000: the card shows it.
          var ysp = null;
          try { ysp = this.yokeSpare ? this.yokeSpare(ov, true) : null; } catch (e) { console.warn('[hierarchy] yield spare', e && e.message); }
          ylink.tributeKcalPerWeek = ysp ? ysp.send : 0;
          try { this._nudgeOpinion(pr.target, -25, 'yield-terms'); } catch (e) {}
          this._linkNote(ylink, 'conquered', 'Yielded to the war party without blood. Tribute under duress: what they can spare past the next few nights\' food.');
          this.say(`⚔️ ${nm} looks at the war party on their horizon — and chooses the tribute over the pyre. No blood today, and nobody of theirs lost. (Trust 25, opinion -25; tribute: what they can spare past the next few nights' food, ${ylink.tributeKcalPerWeek.toLocaleString()} kcal this week.)`);
          try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'yielded:' + pr.target); } catch (e) {}
          return ylink;
        }
        this.say(`${nm} refuses the terms — laughs at them, even. The table is still set: STRIKE, or WITHDRAW.`);
        return 'refused';
      }
      // PLUNDER (Steve 2026-11-19, the chaos road): strike and leave.
      if (how === 'plunder' && this.roadsPlunder) return this.roadsPlunder(pr);
      // strike: blood and fire
      this.state.pendingRaid = null;
      // DRIFTER BREAK-IT 2026-10-10: state.raidParty was write-only — "raiders
      // gone three days" was copy the engine never ran, and state.raidWounds
      // the same ("wounded for a week" never kept anyone home). Both now ride
      // the away-party mechanism: real absence, announced returns.
      this._sendAwayParty(pr.fighters, 3, pr.target, 'raid');
      // A REAL FIGHT (F1, Steve 2026-12-29: "Rivals need to play the game
      // like any other village."): the village's bold, leader and champion
      // fight Haven's war party blow by blow (raidSources.js strikeMeet). The
      // blows are in village.health and mend as any wound does; who died, died
      // in it. If they outlast Haven's line, nothing is taken.
      var meet = { dead: [], wounded: [], fled: [], theirFallen: [], loot: 0, failed: false };
      try { if (this.strikeMeet) meet = this.strikeMeet(pr.fighters, ov) || meet; } catch (e) { console.warn('[hierarchy] strike meet', e && e.message); }
      var dead = meet.dead, wounded = meet.wounded;
      var theirDead = 0;
      for (var fi = 0; ov && fi < meet.theirFallen.length && (ov.population | 0) > 0; fi++) {
        ov.population = (ov.population | 0) - 1;
        try { if (this._migFace) this._migFace(ov, null, meet.theirFallen[fi].id); } catch (e) { console.warn('[hierarchy] strike fallen', e && e.message); }
        theirDead++;
      }
      // (The fight's own hurtVillager recorded each death; the wounded mend.)
      try { var rov = (this.state.otherVillages || []).find(function (o) { return o && o.id === pr.target; }); if (rov) rov.raidedDay = day; } catch (e) { console.warn('[hierarchy] raided mark', e && e.message); }
      var wnames = [];
      for (var wni = 0; wni < wounded.length; wni++) {
        try { wnames.push(String(this.displayName(wounded[wni])).split(' ')[0]); } catch (e) { console.warn('[hierarchy] wounded name', e && e.message); }
      }
      var hurtLine = (dead.length ? dead.length + ' dead' : 'no dead') + (wounded.length ? ', ' + wnames.join(', ') + ' hurt' : ', none hurt') + ((meet.fled || []).length ? ', ' + meet.fled.length + ' fell back' : '') + (theirDead ? '; ' + theirDead + ' of theirs fell' : '');
      if (meet.failed) {
        // They held: no yoke, no spoils, no captives. The hate is real.
        try { this._nudgeOpinion(pr.target, -25, 'raid'); } catch (e) { console.warn('[hierarchy] repulsed opinion', e && e.message); }
        this.say(`⚔️ ${nm} holds. Their people outlast Haven's line and Haven's fighters fall back with nothing. The cost, said plainly: ${hurtLine}.`);
        try { if (this.journalNote) this.journalNote('village', 'raid', 'Struck at ' + nm + ' and was driven off: ' + hurtLine + '.'); } catch (e) { console.warn('[hierarchy] repulsed journal', e && e.message); }
        try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'strike-repulsed:' + pr.target); } catch (e) { console.warn('[hierarchy] repulsed ledger', e && e.message); }
        return 'repulsed';
      }
      var slink = this._formLink(pr.target, { asSubordinate: false, tributeKcalPerWeek: 7000 }, null);
      slink.conquered = true; slink.trust = 15;
      try { this._nudgeOpinion(pr.target, -40, 'raid'); } catch (e) {}
      try { if (this.applicantDeed) this.applicantDeed(pr.target, 'raid'); } catch (e) { console.warn('[hierarchy] raid deed', e && e.message); }
      this._linkNote(slink, 'conquered', 'Taken by force. Tribute under duress: what they can spare past the next few nights\' food.');
      // TAKEN BY FORCE (Steve 2026-11-17: moving is "not necessarily
      // cooperative"): the strike carries some of their people home.
      try { if (this.takeCaptives) this.takeCaptives(pr.target); } catch (e) { console.warn('[hierarchy] strike captives', e && e.message); }
      var loot = Math.max(0, meet.loot | 0);
      if (ov && loot > 0) ov.pantryKcal = Math.max(0, (ov.pantryKcal || 0) - loot);
      try {
        var v = this.state.village || {}; v.pantry = v.pantry || [];
        if (loot > 0 && this.tallySource) this.tallySource('tribute', 'raid-spoils', loot);
        if (loot > 0) this.depositPantryPieces(v, { name: 'Raid spoils — ' + nm, kcalEach: loot, units: 1, spoilDay: day + 14, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500); // in pieces, as tribute grain
      } catch (e) { console.warn('[hierarchy] strike spoils', e && e.message); }
      // What they can spare once the spoils are gone (F1b), not a flat 7,000.
      var ssp = null;
      try { ssp = this.yokeSpare ? this.yokeSpare(ov, true) : null; } catch (e) { console.warn('[hierarchy] strike spare', e && e.message); }
      slink.tributeKcalPerWeek = ssp ? ssp.send : 0;
      this.say(`⚔️ ${nm} burns, and then it kneels. The cost, said plainly: ${hurtLine}. Spoils: ${loot > 0 ? loot.toLocaleString() + ' kcal' : 'nothing in their stores worth carrying'}. The yoke: what they can spare past the next few nights' food (${slink.tributeKcalPerWeek.toLocaleString()} kcal now), trust 15, hatred at -40. This is what conquest costs. Everybody saw.`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'conquered:' + pr.target); } catch (e) {}
      try { if (this.recordMoment) this.recordMoment('Haven took ' + nm + ' by force.'); } catch (e) {}
      return slink;
    },

    // ---------- REFUSE THE SCALE ----------

    // refuseTheScale: the sixth road — a played, permanent refusal of the
    // national scale. Real benefits (every kcal stays in Haven's pantry:
    // no oath, no court, no tithe, no pool shares) and real costs (no
    // league to call when the late waves come,
    // the table stays distant — coalition-or-death stays honest). The
    // offer never returns: _checkNational skips a refused scale.
    refuseTheScale() {
      var pn = this.state.pendingNational;
      this.state.pendingNational = null;
      var day = (this.state.scholar || {}).day || 0;
      this.state.scaleRefused = true;
      this.state.scaleRefusedDay = day;
      this.state.scaleRefusedShape = pn ? pn.shape : 'offered';
      this.say(`◈ SYSTEM: "Noted. The offer is withdrawn — permanently. No court. No oath. No tithe. The audience is... divided. Half of them just subscribed."`);
      this.say(`🚶 Haven refuses the scale. Every kcal stays in Haven's pantry — no one's court, no one's oath, no pool shares, no tariffs. The price, said plainly: no league to call when the late waves come, and the table stays distant. Coalition or death — Haven walks it alone.`);
      try { if (this.journalNote) this.journalNote('village', 'national', 'Haven REFUSED the national scale — permanently. A free fire, whatever it costs.'); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'scale-refused'); } catch (e) {}
      try { if (this.recordMoment) this.recordMoment('Haven refused the national scale.'); } catch (e) {}
      return 'refused';
    },

    // ---------- DAILY ----------

    // deliverVillageRumors: the traveler's word, actually delivered. The
    // rumor queue (scholar.rumors, type 'village') was write-only —
    // maybeVillageRumor queued "a village to the north called X" and nobody
    // ever spoke it, so "heard of them" could never become true. One per
    // day, at the day boundary, with a journal line.
    // KNOWER LEDGER (2026-10-29): delivery IS the grant. Reading the rumor
    // here — and only here — writes the player's lore entry (how 'rumor',
    // toldBy 'traveler-anonymous': the teller is anonymous by construction,
    // so this entry never counts as an introduction for courtship credit)
    // and the mirror entry: the traveler passed through Haven, so their
    // village gains Haven lore on the return leg. The roll in
    // maybeVillageRumor grants nothing.
    deliverVillageRumors() {
      try {
        var s = this.state.scholar || {};
        var rumors = s.rumors || [];
        for (var i = 0; i < rumors.length; i++) {
          var r = rumors[i];
          if (r && r.type === 'village' && !r.delivered) {
            r.delivered = true;
            this.say(`🧳 ${r.text} The region is bigger than your fire.`);
            try { if (this.journalNote) this.journalNote('village', 'rumor', r.text); } catch (e) {}
            try {
              if (r.villageId) {
                this.recordVillageLore(this.playerKnowerId(), r.villageId,
                  { how: 'rumor', toldBy: 'traveler-anonymous', secondhand: true });
                this.recordVillageLore('village:' + r.villageId, 'haven',
                  { how: 'rumor', toldBy: 'traveler-anonymous', secondhand: true });
                var ov = this._otherVillage ? this._otherVillage(r.villageId) : null;
                if (ov) ov.rumorDay = (this.state.scholar || {}).day || 0;
              }
            } catch (e) {}
            return true;
          }
        }
      } catch (e) {}
      return false;
    },

    // _answermailDriveDaily: THE GAME ANSWERING ITS OWN MAIL (arm
    // sim-answermail-drive-a, run fleshout-20261110T1215Z). ADDITIVE-ONLY,
    // DEFAULT-OFF engine hook: fires ONLY when ANSWERMAIL_DRIVE=1 in the
    // node environment (typeof process guard — in the browser `process`
    // is undefined, so shipped play never runs this; the player still
    // answers the mail herself). The village leader/leadcourt answers
    // pending accords and tend offers on the village's behalf: the
    // answerer is _availableRepresentative() — a living villager who can
    // actually walk out, never the player. If no villager can carry the
    // answer, nothing is answered that day and the day counts as blocked
    // (leaders can die; a dead bench means unanswered mail — measured,
    // not assumed away). Same four verbs, same pantry gates as the
    // answermail-a policy (accord gift, weekly tend on LEAD links with
    // pantry > 20,000, renegotiation gift, demand honor) — different
    // actor (the engine's daily tick), different gate (a living
    // answerer), different timing (the next daily tick after staging).
    // Stats live on state.answermailDrive, created only when the flag is
    // on. No win price, deed gate, readiness bar, or seasoning rule
    // moves here; no existing verb is changed — the hook only calls
    // them. Never proposes a link, never answers counters or
    // national/global beats.
    _answermailDriveDaily() {
      var on = false;
      try { on = (typeof process !== 'undefined' && process.env && process.env.ANSWERMAIL_DRIVE === '1'); } catch (e) { on = false; }
      if (!on) return;
      var st = this.state || {};
      var day = ((st.scholar || {}).day || 0);
      var ds = st.answermailDrive;
      if (!ds) {
        ds = st.answermailDrive = {
          accordAnswers: 0, tends: 0, tendsBlockedPantry: 0,
          renegotiationAnswers: 0, demandAnswers: 0, demandKinds: {},
          blockedDays: { noAnswerer: 0 }, answerers: {}, answererNames: {},
          errors: 0, firstAnswerDay: {},
        };
      }
      var rep = null;
      try { rep = (typeof this._availableRepresentative === 'function') ? this._availableRepresentative() : null; } catch (e) { ds.errors += 1; }
      if (!rep || !rep.id) { ds.blockedDays.noAnswerer += 1; return; }
      var answerer = rep.id;
      var aname = answerer;
      try { aname = String(this.displayName ? this.displayName(answerer) : answerer).split(' ')[0]; } catch (e) { aname = answerer; }
      function note(linkId) {
        try {
          ds.answerers[answerer] = (ds.answerers[answerer] || 0) + 1;
          ds.answererNames[answerer] = aname;
          if (linkId && ds.firstAnswerDay[linkId] == null) ds.firstAnswerDay[linkId] = day;
        } catch (e) {}
      }
      // 1. The first gesture — only when its link is still alive; a dead
      // link's accord clears itself in the link-break path, never here.
      try {
        var pa = st.pendingAccord;
        if (pa && typeof this.answerAccord === 'function') {
          var plink = null;
          try {
            var _ls = (typeof this.hierarchyState === 'function') ? (this.hierarchyState() || []) : [];
            for (var _pi = 0; _pi < _ls.length; _pi++) if (_ls[_pi].id === pa.linkId) { plink = _ls[_pi]; break; }
          } catch (e) { plink = null; }
          if (plink && plink.status === 'active') {
            this.answerAccord('gift');
            ds.accordAnswers += 1;
            note(pa.linkId || null);
          }
        }
      } catch (e) { ds.errors += 1; }
      // 2-4. Per-link beats: tend, renegotiation, demand.
      var links = [];
      try { links = (typeof this.hierarchyState === 'function') ? (this.hierarchyState() || []) : []; } catch (e) { ds.errors += 1; }
      var week = 0;
      try { week = (typeof this._week === 'function') ? this._week() : 0; } catch (e) {}
      var pantry = 0;
      try { pantry = ((st.village || {}).pantry || []).reduce(function (t, i) { return t + (i.kcalEach || 0) * (i.units || 1); }, 0); } catch (e) {}
      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        if (!link || link.status !== 'active') continue;
        // 2. Tend our subordinates weekly, when the pantry can carry it.
        if (link.primary === 'haven' && typeof this.tendLink === 'function') {
          if (link.tendedWeek !== week) {
            if (pantry > 20000) {
              var paid = 0;
              try { paid = this.tendLink(link.id) || 0; } catch (e) { ds.errors += 1; }
              if (paid > 0) { ds.tends += 1; note(link.id); }
            } else { ds.tendsBlockedPantry += 1; }
          }
        }
        // 3. Answer a staged renegotiation beat with grain, never silence.
        if (link.pendingRenegotiation && typeof this.answerRenegotiation === 'function') {
          try { this.answerRenegotiation(link.id, 'gift'); } catch (e) { ds.errors += 1; }
          ds.renegotiationAnswers += 1;
          note(link.id);
        }
        // 4. Honor a pending demand.
        if (link.pendingDemand && typeof this.answerDemand === 'function') {
          var kind = (link.pendingDemand && link.pendingDemand.kind) || '?';
          try { this.answerDemand(link.id, true); } catch (e) { ds.errors += 1; }
          ds.demandAnswers += 1;
          ds.demandKinds[kind] = (ds.demandKinds[kind] || 0) + 1;
          note(link.id);
        }
      }
    },

    hierarchyDaily() {
      try { this._answermailDriveDaily(); } catch (e) {}
      try { this.linkTick(); } catch (e) {}
      try { this._foreignPolitySim(); } catch (e) {}
      try { this._renegotiationTick(); } catch (e) {}
      try { this._checkRegional(); } catch (e) {}
      try { if (this.roadsDaily) this.roadsDaily(); } catch (e) { console.warn('[hierarchy] roads', e && e.message); }
      try { this._trustDriftWatch(); } catch (e) {}
      // TRUSTREMIND (sim-trustremind-a): old trust-short bonds are
      // named once a season — after the drift watch so a same-day
      // crossing defers it, before _checkNational so it lands
      // ahead of the realm's verdict.
      try { this._trustRemindWatch(); } catch (e) {}
      try { this._checkNational(); } catch (e) {}
      // COURTVOICE (sim-courtvoice-a): a court pending 7+ days gets
      // a villager voice weekly — after _checkNational so an
      // exile-killed or freshly staged court never voices.
      try { this._courtWaitingVoice(); } catch (e) {}
      // CHARTERVOICE (journey-scale r337): name the charter
      // road when a known warm peer makes it askable.
      try { this._charterRoadVoice(); } catch (e) {}
      try { this._checkGlobal(); } catch (e) {}
      try { this.deliverVillageRumors(); } catch (e) {}
      try { this.polityNews(); } catch (e) {}
      try { this.worldFeed(); } catch (e) {}
    },
  };

  for (var k in methods) G[k] = methods[k];

  // ---------- WRAPS ----------

  // recordDeed: subordinate deeds feed the link. Members are the edges —
  // their fame is the village's leverage. (Guarded: ledger-owned.)
  var _recordDeed = G.recordDeed;
  if (_recordDeed) {
    G.recordDeed = function (vid, type, text, magnitude) {
      var r = _recordDeed.apply(this, arguments);
      try {
        if (this.isMember && this.isMember(vid)) {
          var links = this.villageLinks ? this.villageLinks('haven') : [];
          for (var i = 0; i < links.length; i++) {
            if (links[i].subordinate === 'haven') this.proveWorth(links[i].id, vid, magnitude);
            // peer leagues hear of deeds too — a league respects strength
            else if ((links[i].kind === 'covenant' || links[i].kind === 'trade') &&
                     (links[i].a === 'haven' || links[i].b === 'haven')) {
              var g = Math.min(4, Math.max(1, Math.round((magnitude || 0) / 4)));
              this._trustGain(links[i], g);
            }
          }
        }
      } catch (e) {}
      return r;
    };
  }

  // registerDeath: THE hook (the mantle-passing calls it). Leader deaths
  // detonate hierarchies.
  var _registerDeath = G.registerDeath;
  if (_registerDeath) {
    G.registerDeath = function (opts) {
      var r = _registerDeath.apply(this, arguments);
      try { if (this.onLeaderDeath) this.onLeaderDeath(opts && opts.villagerId); } catch (e) {}
      return r;
    };
  }

  // COURTSHIP (drifter loop 2026-10-08; retargeted regional audit 2026-10-09):
  // joining a village and honoring their knowledge moves their opinion of
  // Haven — once per village, no farming. Joining also surfaces their
  // catch-up history: the sim records named deaths and births in
  // village.news, but nothing ever READ it to the player. Around their fire,
  // they tell you what the years did.
  // RETARGET (2026-10-09): the old wrap sat on G.joinVillage (game.js),
  // which has NO callers — the real join path is joinVillageReal
  // (betrayal.js, via petition). The courtship never fired. Now it does.
  var _joinVillageRealH = G.joinVillageReal;
  if (_joinVillageRealH) {
    G.joinVillageReal = function (villageId) {
      var r = _joinVillageRealH.apply(this, arguments);
      try {
        var ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; });
        if (ov && !ov._joinOpinionGiven) {
          ov._joinOpinionGiven = true;
          if (this._nudgeOpinion) this._nudgeOpinion(villageId, 5);
          var news = (ov.news || []).slice(-3);
          if (news.length) {
            this.say(`Around their fire, you hear what the years did:\n${news.join('\n')}`);
          }
        }
      } catch (e) {}
      return r;
    };
  }

  // studyVillageCodex: honoring their book moves opinion, once per village.
  var _studyVillageCodexH = G.studyVillageCodex;
  if (_studyVillageCodexH) {
    G.studyVillageCodex = function (villageId) {
      var _arrivedDay = (this.state.scholar || {}).day || 0; // studying passes time
      var r = _studyVillageCodexH.apply(this, arguments);
      try {
        // success = a study summary ("You study..." or "...holds nothing you
        // don't already know."); failures return the "No codex here." /
        // "You need to be at the village to study" lines.
        var ok = (typeof r === 'string') && r.indexOf('No codex here.') !== 0 &&
                 r.indexOf('You need to be at the village') !== 0;
        var ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; });
        if (ok && ov && !ov._codexOpinionGiven) {
          ov._codexOpinionGiven = true;
          ov._fireVisitDay = _arrivedDay;
          if (this._nudgeOpinion) this._nudgeOpinion(villageId, 3, 'codex');
          this.say(`Word gets around ${ov.name || 'the village'}: you sat with their book and treated it like it mattered. They noticed.`);
        } else if (ok && ov && !(this.linkWith && this.linkWith(villageId))) {
          // SITTING AT THEIR FIRE (2026-11-16): the decline line promises
          // "walk to their fire ... give it weeks", but every positive source
          // but broadcast wins was once per village (codex +3, join +5), so
          // a village never heard to win could not reach the charter's 10.
          // Coming back to their fire, a week or more apart, warms them +2,
          // up to 15: earned in weeks of walking, never farmed in a day.
          var _d = _arrivedDay;
          if ((ov.opinion || 0) < 15 && (ov._fireVisitDay == null || _d - ov._fireVisitDay >= 7)) {
            ov._fireVisitDay = _d;
            if (this._nudgeOpinion) this._nudgeOpinion(villageId, 2, 'visit');
            this.say(`${ov.name || 'The village'} knows your face now. You came back to their fire, and that counts for something.`);
          }
        }
      } catch (e) {}
      return r;
    };
  }

  // OPINIONWARM (sim-opinionwarm-b 2026-12-18, opt-in
  // OPINIONWARM=1, off = exact identity): sitting at a known,
  // unlinked fire and sharing food there move that village's
  // OPINION of Haven, not just trust. sim-courtwarm-b proved
  // the old stack (study +3 once) cannot warm a chosen third
  // fire to the opinion>=10 charter bar before lead
  // absorption (~d12-13). Talk +2, share +3, per-day cap
  // +5/village, diminishing once this verb has given >=8 to
  // a village (halved, min +1), lifetime cap +12/village.
  // Face-to-face only (the wrapped verbs already gate
  // dist<=1), known + unlinked only, scholar of Haven only.
  // Voiced with the number — no silent actions, and only
  // what the scholar witnessed at that fire.
  // Prereg: evidence/2026-12-18/sim-opinionwarm-b-prereg.md.
  function _opinionWarmOn() {
    try {
      return typeof process !== 'undefined' && process.env &&
        process.env.OPINIONWARM === '1';
    } catch (e) { return false; }
  }
  // Eligibility is read BEFORE the wrapped verb runs: sitting
  // at a fire teaches you its name, so a post-talk knowledge
  // check would pass for a village nobody had heard of.
  function _opinionWarmEligible(G, villageId) {
    try {
      if (!_opinionWarmOn()) return null;
      var ov = (G.state.otherVillages || []).find(function (x) {
        return x.id === villageId; });
      if (!ov) return null;
      var s = G.state.scholar || {};
      if (s.exiled || s.joinedVillage) return null;
      if (G.knowsVillage && !G.knowsVillage(ov, G.playerKnowerId())) return null;
      if (G.linkWith && G.linkWith(villageId)) return null;
      return ov;
    } catch (e) { return null; }
  }
  function _opinionWarmGain(G, villageId, base, how) {
    try {
      var ov = (G.state.otherVillages || []).find(function (x) {
        return x.id === villageId; });
      if (!ov) return 0;
      var s = G.state.scholar || {};
      var day = s.day || 0;
      var total = ov._opinionWarmTotal || 0;
      if (ov._opinionWarmDay !== day) {
        ov._opinionWarmDay = day; ov._opinionWarmToday = 0;
      }
      var gain = base;
      if (total >= 8) gain = Math.max(1, Math.floor(base / 2));
      gain = Math.min(gain, 12 - total, 5 - (ov._opinionWarmToday || 0));
      if (gain <= 0) {
        G.say('You are a familiar face at ' + (ov.name || 'the village') +
          ' now — familiarity has done what it can. Their regard for Haven ' +
          'will move on deeds from here, not visits.');
        return 0;
      }
      ov._opinionWarmTotal = total + gain;
      ov._opinionWarmToday = (ov._opinionWarmToday || 0) + gain;
      if (G._nudgeOpinion) G._nudgeOpinion(villageId, gain, how);
      else ov.opinion = Math.max(-100, Math.min(100, (ov.opinion || 0) + gain));
      // Voice varies with how the regard was earned and how
      // far this verb has already carried it (sim-opinion-
      // rejudge-b: one verbatim template read as a stamp,
      // "by name now" already on the first +2). Each line
      // claims only what the scholar witnessed at that fire.
      var _owLine;
      if (how === 'share') {
        _owLine = total < 2
          ? 'food shared at their fire is remembered by name.'
          : total < 6
            ? 'they pass your food around the fire and name Haven as they share it.'
            : 'your food at their fire is taken the way kin take it — without ceremony.';
      } else {
        _owLine = total < 2
          ? 'they make room for you at the fire and ask how Haven is faring.'
          : total < 6
            ? 'they ask after your people by name now.'
            : 'they speak of Haven as a neighbor they would stand beside.';
      }
      G.say((ov.name || 'The village') + '\'s regard for Haven warms — ' +
        _owLine +
        ' (Opinion +' + gain + ', now ' + (ov.opinion || 0) + '.)');
      return gain;
    } catch (e) { return 0; }
  }
  var _villageTalkH = G.villageTalk;
  if (_villageTalkH) {
    G.villageTalk = function (villageId) {
      var eligible = _opinionWarmEligible(this, villageId);
      var r = _villageTalkH.apply(this, arguments);
      if (r && eligible) _opinionWarmGain(this, villageId, 2, 'talk');
      return r;
    };
  }
  var _villageShareFoodH = G.villageShareFood;
  if (_villageShareFoodH) {
    G.villageShareFood = function (villageId) {
      var eligible = _opinionWarmEligible(this, villageId);
      var r = _villageShareFoodH.apply(this, arguments);
      if (r && eligible) _opinionWarmGain(this, villageId, 3, 'share');
      return r;
    };
  }

  // hierarchyDaily rides membershipDaily.
  var _membershipDaily = G.membershipDaily;
  G.membershipDaily = function () {
    try { if (this.hierarchyDaily) this.hierarchyDaily(); } catch (e) {}
    return _membershipDaily ? _membershipDaily.call(this) : undefined;
  };

  // DRIFTER BREAK-IT 2026-10-10: the national-ladder verbs are Haven-council
  // verbs — mustering Haven's fighters, pledging its food, answering its
  // calls. The exiled have no standing to call them (same class as
  // membership.js's pantry wraps); a scholar eating at another fire can't
  // pledge Haven's table either. The UI hides these buttons for non-members,
  // and the engine holds the line too (a hostile drifter calling
  // Game.raidVillage straight from exile gets refused, not a free war
  // party). NOTE: these wraps live here, not in membership.js — that file
  // loads BEFORE hierarchy.js, so G.proposeCovenant et al don't exist yet
  // when its wraps run (the guard silently no-ops). Same-object wraps must
  // run after the methods they wrap.
  // BREAK-IT regional r4 2026-10-11: the list was missing half the council
  // verbs — an exiled scholar could proposeLink (pledging Haven's tribute),
  // answerCounter/sweeten (1,500 kcal of Haven's food), answerNationalChoice
  // (feast 5,000 / oath 3,000), answerGlobalChoice (feast 5,000),
  // bidForPrimacy, renegotiateLink, and refuseTheScale (permanent griefing)
  // straight from the road. The UI gates all of these on canPledge; the
  // engine does now too.
  function _blockIfNotHaven(G, fnName) {
    var _fn = G[fnName];
    if (!_fn) return;
    G[fnName] = function () {
      var s = this.state.scholar || {};
      if (s.exiled) { this.say('Haven\'s council doesn\'t take orders from the road. Exile means exile.'); return null; }
      if (s.joinedVillage) { this.say('You eat at another fire now — Haven\'s table isn\'t yours to pledge.'); return null; }
      return _fn.apply(this, arguments);
    };
  }
  _blockIfNotHaven(G, 'proposeLink');
  _blockIfNotHaven(G, 'answerCounter');
  _blockIfNotHaven(G, 'proposeCovenant');
  _blockIfNotHaven(G, 'proposeTrade');
  _blockIfNotHaven(G, 'raidVillage');
  _blockIfNotHaven(G, 'answerRaid');
  _blockIfNotHaven(G, 'answerDefenseCall');
  _blockIfNotHaven(G, 'answerTradeCall');
  _blockIfNotHaven(G, 'answerCovenantCrisis');
  _blockIfNotHaven(G, 'answerRenegotiation');
  _blockIfNotHaven(G, 'bidForPrimacy');
  _blockIfNotHaven(G, 'renegotiateLink');
  _blockIfNotHaven(G, 'answerNationalChoice');
  _blockIfNotHaven(G, 'answerGlobalChoice');
  _blockIfNotHaven(G, 'refuseTheScale');
  _blockIfNotHaven(G, 'drawLeaguePool');
  _blockIfNotHaven(G, 'tendLink');
  // ARREARS VERBS (gap-arrears 2026-11-02): calling in or forgiving
  // Haven's debt from the road would pledge Haven's ledger from exile —
  // same class as tendLink above.
  _blockIfNotHaven(G, 'callInArrears');
  _blockIfNotHaven(G, 'forgiveArrears');

})();
