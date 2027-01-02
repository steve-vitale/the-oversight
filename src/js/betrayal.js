// @ontology
// system: betrayal
// description: Betrayal, accusation, trial & exile. Micro-quests disguise later betrayals; aftermath is the game.
// provides:
//   - betrayalState()
//   - adoptJoinedVillage(opts) -> village|null (opts.carry: Haven's living people come too, the fold-in of 2026-11-18; loss model 2026-11-15: a voted-in foreign village becomes state.village, the new story; the old village is archived with a closing record)
//   - carryPersonKnowledge(old, v, id) -> count of stores carried (a carried person keeps tracks, skills, abilities, plants and walked ground)
//   - farRecordKnows(key, lived) -> number (what a home villager knows after lived days: migration.json adoptKnow.byDay, interpolated, held at the last point)
//   - adoptedKnowFarRecord(ov, people) -> {lived, experts, task, plants, field[], practice[], places[]}|null (an adopted neighbour's people know what a home villager knows after the days their far record lived: field XP, focus practice, plants, turf)
//   - phoenixVillagerTrigger (delegates to game.js): removeVillager('killed') on a villager holding phoenix_clause fires the link instead of the death (bypasses: _phoenixResolving, dyingLinks) (Steve 2026-10-09)
//   - noteDeparture(vid, how, opts) (from removeVillager) / departureText(d) / departuresTake(day, surface, only) -> [line]: who left or died and why, as Haven knows it, said once at night or first light (blind study 1, B3)
//   - departuresHeardHome() -> [line]: coming home, who left Haven while the bearer was out and how, said once (blind study 2027-01-02); bearerOnHavenTile() -> bool: on Haven's own tile, where the hall's news is heard
//   - mootSit(c, ticks) -> whoever is home when a moot is called stays for it, whoever gets home before the count sits down too; the time passes once
//   - mootHolds(vid) -> bool: home while a moot sits, so not at work
//   - mootHome(id) -> bool: alive and at Haven, on their feet or not
//   - mootRoom(c) -> {present, playerVoter}: who votes at this moot
//   - mootQuorum(c) -> {living, here, accusedOut, present, need, quorum}: the one count: who is there, which accused are not but count, and whether it binds
//   - mootForecast(c) -> mootQuorum's count if you called it now
//   - mootDue() -> [{id, at}]: still out, and told someone here they would be back today, and when
//   - mootRollCall(c) -> what the count says: who was there, who came in while it sat, and, too few to bind, who was missing
//   - mootCallNote(caseId, forced) -> the line under the choice to call it: how many are here now, how many said they would be back today and when, which accused are out and would be judged without being there, how many it takes to bind, what it costs
//   - caseMatter(c) -> what a case is about, with who it was done to as the one it was done to
//   - mootPresent(c, id) -> bool: counted at this moot (at the fire when it was counted)
//   - mootUnheard(c) -> [id]: the accused who are not at Haven as the verdict falls
//   - mootGone(c) -> [id]: the accused who have left Haven for good; the moot says so, and its ending fits
//   - weregildPaid(c, payers) -> {paid, left, by, payers} / weregildFrom(id, want) -> kcal / weregildPaidUp(price) / weregildSaid(price) -> line: the price of staying, out of the payers' own food (a villager's store, your pack), once a case; what nobody has falls short and is said
//   - caseWordTick() / caseStands(c, vid) -> bool / caseHolds(vid) -> bool / caseWentOut(c, vid) -> bool: a villager named in a case hears it from someone at Haven, then chooses to be there for it or to carry on
//   - caseUntold(c) -> [id] / caseHeard(c) -> bool: the villagers named in a case that nobody has told yet; no moot sits on it until somebody has
//   - casePlayerHears(c) / mootWithoutYou(c, caller) / mootQuiet(which, what) / caseGate() -> bool / caseHome() / playerJudged(e): you, named in a case: told by somebody at Haven, tried without you if you knew and are out, and told how it went as you come home, or at the gate
//   - mootWordWait(c, vid, what) / mootWordTick() / mootGate(vid) -> bool: what was decided about someone while they were out waits for them: told by the person at Haven they are closest to, or, sent away, found at the gate
//   - grievanceBetween(a, b)
//   - motiveBetween(a, b, skip) -> {score, reasons}; skip leaves one kind of grievance out
//   - plotStandDown(p, how) / plotCooled(p) / plotNewCause(a, b, sd) / plotMotiveNow(p) / quarrelCount(a, b): when a plot is let go, and what it takes to start again (one rule for you and for villagers)
//   - plotConscience(p) / plotTell(p) / plotWhy(p) / plotToldOn(p) / plotHeard(vid, treq) / plotWord() -> {vid, name, text}|null: the weakest of them tells, what it costs them, and the case you can bring
//   - bearerBeloved() -> the village stands with you, so nobody plots
//   - inviteSignSeen(vid, lead) -> puts that sign in the talk after the asking
//   - inviteSign(vid) -> one plain thing an observant person sees with an invitation, or ''
//   - recordGrievance(g)
//   - inviteHistory()
//   - pendingInvite()
//   - acceptInvite(id)
//   - declineInvite(id)
//   - resolveInvite(id)
//   - inviteReward(id)
//   - npcInviteTick()
//   - npcInviteDecision(invitee, inviter, {kind, roll}) -> {chance, accept, reasons}
//   - judgedRecord() -> {acts: {plotId: {caseId, verdict, day, charge}}, accused: {vid: [{caseId, act, charge, target, verdict, day}]}}: every case the moot judged (Lead 2026-12-18, the moot remembers)
//   - recordJudged(c, verdict) -> written once per case, from the acquittal and resolveCase
//   - priorJudged(accused, target, charge) -> earlier judged cases against them over violence (or the same charge) to the same person
//   - lureTemper(vid) -> 'hot'|'steady'|'careful'; lureRefused(p) -> true when the plotters stood down: a refused lure costs a day of nerve (LURE_NERVE by temperament), deepens a hot leader's grudge, makes the target wary of the inviter; at no nerve they stand down (state stoodDown) and re-arm against that person only on a stronger motive (Lead 2026-12-18)
//   - conflictSimmer() -> n: a quarrel's tension builds from the pair (both at home, their tempers, Haven's hunger), no roll (2026-12-18)
//   - strangerTheft(vis, wakers) -> {seenBy, took}: a stranger at the stores in the night; the first one awake sees, else they take what one person can carry
//   - dayOneNudge()
//   - whoTag(vid)
//   - killingKnown() -> bool: the village knows of a killing of yours (seen; unseen ones move nobody)
//   - isPlayer(vid)
//   - pairAffinity(a, b)
//   - bondKey(a, b), bondGet(a, b), bondAdd(a, b, dv, reason)
//   - strangerFrom() -> {type, ov, face}|null (who visits Haven next and why: a real person of a village that knows Haven, for its most pressing reason; else a road person)
//   - visitorWares(vis)
//   - traderPay(kcal)
//   - visitorBuyWare(visId, idx)
//   - traderSell(visId, packIdx)
//   - traderSellStock(vis)
//   - traderAppraise(vis, it) -> { verdict, pricePerUnit, line }
//   - traderKnowsItem(vis, it)
//   - traderItemKey(it)
//   - seedTraderKnowledge() -> { staples, specialties }
//   - tradeSpirit(person) -> 0-2 (entrepreneurial spirit: trading is a verb)
//   - scamminess(person) -> 0-3
//   - tradeSavvy() / theirReadOfYou(person)
//   - maybeScamWare(person, ware)
//   - recordScam(whoName, whoId, kind, wareName)
//   - scamDaily()
//   - playerPackKcal() / playerPackSpend(kcal)
//   - confrontScammer(vis, s) / resolveConfront(vis, s, how)
//   - recordMarketExchange(who, receipt, delivered) -> first paid personal food-to-goods outcome after actual settlement
//   - hawkerOffer(vid) / hawkerBuy(vid)
//   - goodsTradePrice(basePrice, seller?) -> current buyer quote, shared by cart/resident display and settlement; cached base price stays unchanged
//   - creditGoodsTrade(who, consideration) -> real paid exchange social practice, same saved daily cap for buyer/seller; settles before time advances
//   - visitorHtml()
//   - visitorDaily()
// rules:
//   - betrayal_requires_motive: true (code: betrayal.js)
//   - bonds_form_in_run: true (code: betrayal.js — bondAdd; meals/visits/feasts build, grievances decay, +6/pair/day cap, no bonds with the dead/gone)
//   - trial_room_from_causes: the room is raw (a hard lean to guilty, TRIAL_RAW_SWING) only within TRIAL_RAW_DAYS of a killing or an exile; each voter's lean is temperament, a capped grudge against the accused and an empty belly on a food charge; the count draws no random number (code: trialRoomRaw, trialVoterLean, tallyVotes; dice census 2026-12-18)
//   - switchboard_talker_cost: appointing the village's best talker to the relay weakens moots — trial swing -8 while they hold the office (code: betrayal.js — tallyVotes, switchboardTalkerCost)
//   - switchboard_resentment: timed mood modifiers (village.moodMods) model appointment resentment — e.g. honoring the weakest forager (code: betrayal.js — villageMood)
//   - switchboard_holder_absent: the relay holder runs the relay, not the moot — excluded from moot voters (code: betrayal.js — tallyVotes)
//   - visitors_belong_somewhere: an invited visitor stays only by leaving another village (takeMigrant), which resents it. No thin-village visitor floor (Steve 2026-11-17). (code: betrayal.js visitorInteract invite)
//   - (ambush_causes) an ambush between residents resolves from their bodies and gear over up to three rounds (the attackers strike first; the faster target breaks away; the leader breaks off at 25 taken; death only when health runs out); in your own ambush you get away when you saw it coming or stalled twice, a swipe catches you unless you are faster than all of them, too many hands or bad wounds knock you out, the one who trusts you most wavers, and a plot comes apart after three talks unless a hard leader has others to perform for; no coin (dice census 2026-12-17) (code: npcAmbushResolve, simNpcAmbush, ambushExchange)
// consumes:
//   - village.trust
//   - village.bonds
//   - village.betrayal
//   - village.visitors
//   - village.justice.crimes
// ============ BETRAYAL, ACCUSATION, TRIAL & EXILE ============
// Steve's design: micro-quests disguise later betrayals; the aftermath is the
// real game. SYMMETRY RULE: this is NOT player-centric. Any villager can be
// lured, accused, tried, exiled. The player is one node in the graph — target,
// witness, juror, accuser, briber, bribed, or someone who hears it days later.
//
// Sections:
//  1. pair relationships (affinity/grievance between ANY two villagers)
//  2. micro-quest invites (the trust pattern betrayals weaponize)
//  3. plot arming (any target)
//  4. ambush: player-involved (interactive) + NPC-NPC (sim)
//  5. accusation cases + evidence + interrogation + turning the weakest
//  6. trial: RNG, mood, factions, bribery (any accused)
//  7. exile: any villager; player exile = a phase (petition/found/drift)
//  8. strangers: earned visitors (the world opening up)
//  9. world-gen: guaranteed reachable village
//  10. THE PLAYER STANDS ACCUSED: crimes → accusation → defense → trial
//      (same machinery, other side: speak, alibi, press accuser, bribe,
//      expose, demand moot, flee) → acquittal / weregild / exile / cold war
//
// Self-attaching module: Object.assign(Game, methods) + wraps endDay,
// convoChoices, convoTurn, villageAction, genVillages. Load after food.js.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  // THE ROOM AT A TRIAL (dice census, 2026-12-18; was a 10% wild-day coin, a
  // +-12 or +-70 room swing and +-15 per voter). TRIAL_RAW_DAYS: a killing
  // or an exile this many days back leaves the room raw; TRIAL_RAW_SWING:
  // how hard a raw room leans toward guilty. Set by the lab on non-goal
  // seeds (evidence/2026-12-18/trial-cues-lures).
  // THEY KNEW, AND WENT OUT (w16 2026-12-26): what that costs with one voter who
  // has no tie to them and an even temper. Sized on seeds that are not goal
  // seeds (evidence/2026-12-26/w16-told).
  const WENT_OUT_WEIGHT = 12;
  const CASE_WONT_WAIT = "If you're out when it's called, they'll sit without you.";
  // How each temper meets a charge: below nothing, they would sooner not be there.
  const CASE_NERVE = { bold: 12, earnest: 12, steady: 10, stoic: 10, intense: 8, prickly: 5, warm: 5, gentle: 0, dry: 0, sardonic: 0, mischievous: -8, restless: -10, fidgety: -10, cautious: -10, anxious: -15, withdrawn: -15 };
  const MOOT_TICKS = 48, MOOT_FORCED_TICKS = 24; // what a moot takes, called or forced on your own case
  const TRIAL_RAW_DAYS = 2, TRIAL_RAW_SWING = 35;
  // THE MOOT REMEMBERS (Lead 2026-12-18): MOOT_PATTERN is how far each
  // earlier judged case against the same accused, over violence to the same
  // person, moves the room toward guilty when a new act comes to the fire
  // (a prior conviction already moves it 15, initBelief). Agent decision,
  // checked on a paired panel (evidence/2026-12-18/moot-memory-lures).
  const MOOT_PATTERN = 12;
  // A REFUSED LURE MOVES THE PLOTTERS (Lead 2026-12-18): each day the target
  // will not come out, the plot's nerve falls by one; the hot-headed hold
  // longest and their grudge deepens (LURE_GRUDGE), the careful lose nerve
  // first; the target, pressed again, trusts the inviter less (LURE_WARY).
  // When nerve is gone the plotters stand down, and they move against that
  // person again only on a stronger motive than the one that failed. Steady
  // nerve 5 keeps the old five days of asking; the hot hold 7, the careful 3.
  const LURE_NERVE = { hot: 7, steady: 5, careful: 3 }, LURE_GRUDGE = 4, LURE_WARY = 4;
  const R = Math.random;
  const pick = (arr) => arr[Math.floor(R() * arr.length)];

  const methods = {

    // ---------- 1. STATE ----------
    betrayalState() {
      const v = this.state.village;
      v.betrayal = v.betrayal || { invites: {}, plots: [], cases: [], seq: 0, strangers: [] };
      return v.betrayal;
    },
    npcIds() {
      // NPCIDS DEAD FILTER (sim-npcdeadfilter-a, 2026-11-02): succession
      // (ledger.js playerDeath) trusts this list alone — candidates =
      // npcIds(), sorted by trust, candidates[0] becomes bearer — so a
      // dead id on the roster must never be returned here, whatever
      // path put it there (the genApplicant/arrivalTick entry gates
      // from sim-deadid-a close the re-application path, not every
      // path). Dead = deadMarked's triple-source mark (villagers
      // record, background_survivors record, vpOf/rosterChars);
      // deadMarked lives in membership.js, so fall back to the same
      // triple check inline if it is unavailable. On a clean roster
      // this is a no-op: same ids, same order, no RNG consumed.
      const self = this;
      return (this.state.village.roster || []).filter(function (id) {
        if (id === self.villagerId) return false;
        try {
          if (typeof self.deadMarked === 'function') return !self.deadMarked(id);
        } catch (e) {}
        try {
          const vrec = (self.data.villagers || []).find(function (r) { return r.id === id; });
          if (vrec && vrec.dead) return false;
          const brec = (self.data.background_survivors || []).find(function (r) { return r.id === id; });
          if (brec && brec.dead) return false;
          const vp = self.vpOf ? self.vpOf(id) : null;
          if (vp && vp.dead) return false;
        } catch (e) {}
        return true;
      });
    },

    // ---------- 2. PAIR RELATIONSHIPS (any two villagers) ----------
    // affinity: -50..+50. groups = friends, conflicts = tension.
    pairAffinity(a, b) {
      if (a === b) return 50;
      let s = 0;
      for (const gr of (this.state.village.groups || [])) {
        // a circle drawn at the start is strangers who sat together, not
        // friends (C18, everyone starts new: game.js newGame)
        if (!gr.start && gr.members.includes(a) && gr.members.includes(b)) s += 25;
      }
      for (const c of (this.state.village.conflicts || [])) {
        if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) s -= (c.tension || 10);
      }
      // BONDS (pacing build 2026-10-10): relationships formed DURING the run.
      const bnd = this.bondGet ? this.bondGet(a, b) : null;
      if (bnd) s += Math.max(-30, Math.min(30, (bnd.v || 0) / 2)) + ((bnd.depth || 0) * 2);
      return clamp(s, -60, 60);
    },
    // ---------- 2b. BONDS: the village befriends itself ----------
    // The audit found the social graph frozen at gen time — trust-of-player
    // was the only persistent relationship number, villagers never became
    // friends mid-run. v.bonds["a|b"] = {v, depth, day, dayGain}: v is the
    // living warmth (-100..100), depth is sediment (-3..3) so sustained
    // warmth leaves a permanent point and long relationships survive a quiet
    // fortnight. pairAffinity reads them above.
    bondKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; },
    bondGet(a, b) {
      const v = this.state.village || {};
      v.bonds = v.bonds || {};
      return v.bonds[this.bondKey(a, b)] || null;
    },
    bondAdd(a, b, dv, reason) {
      // no self-bonds; no bonds with the dead or the gone (break-it: the
      // first grave must not leave phantom friendships behind).
      if (!a || !b || a === b) return false;
      try {
        const roster = (this.state.village || {}).roster || [];
        if (roster.indexOf(a) === -1 || roster.indexOf(b) === -1) return false;
      } catch (e) { return false; }
      const v = this.state.village;
      v.bonds = v.bonds || {};
      const k = this.bondKey(a, b);
      const day = (this.state.scholar || {}).day || 1;
      const bnd = v.bonds[k] || { v: 0, depth: 0, day: 0, dayGain: 0 };
      // no same-day inflation: at most +6 per pair per day.
      let add = dv;
      if (dv > 0) {
        if (bnd.day !== day) { bnd.day = day; bnd.dayGain = 0; }
        const room = Math.max(0, 6 - (bnd.dayGain || 0));
        add = Math.min(dv, room);
        bnd.dayGain = (bnd.dayGain || 0) + add;
      }
      const before = bnd.v || 0;
      bnd.v = Math.max(-100, Math.min(100, before + add));
      // DRIFT SEDIMENT: crossing a 25-multiple banks a permanent point of
      // depth, up or down. Depth -3..+3.
      const crossed = (th) => (before < th && bnd.v >= th) || (before > th && bnd.v <= th);
      if (crossed(25) || crossed(50) || crossed(75)) bnd.depth = Math.min(3, (bnd.depth || 0) + 1);
      if (crossed(-25) || crossed(-50) || crossed(-75)) bnd.depth = Math.max(-3, (bnd.depth || 0) - 1);
      v.bonds[k] = bnd;
      return true;
    },
    // grievance: 0..100. Why A might want B hurt. Symmetric-capable.
    // skip: a kind of grievance to leave out (a plotter's own refused lures
    // deepen the grudge, but are no new cause to try again).
    grievanceBetween(a, b, skip) {
      let g = 0;
      const v = this.state.village;
      // recorded grievances
      for (const gr of ((v.betrayal || {}).grievances || [])) {
        if (gr.by === a && gr.against === b && !(skip && gr.kind === skip)) g += gr.severity || 15;
      }
      // conflicts with tension (resolved ones contribute nothing — tension is
      // zeroed on resolve, and a dead-party conflict must not feed grievances)
      for (const c of (v.conflicts || [])) {
        if (c.resolved) continue;
        if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) g += (c.tension || 0) * 0.8;
      }
      // player-specific: crimes
      if (a === this.villagerId || b === this.villagerId) {
        const perp = a === this.villagerId ? a : b;
        const vict = a === this.villagerId ? b : a;
        try {
          for (const cr of (this.justiceState().crimes || [])) {
            if (cr.victim === vict) g += cr.type === 'murder' ? 50 : cr.type === 'attack' ? 30 : 12;
          }
        } catch (e) {}
        void perp;
      }
      return clamp(g, 0, 100);
    },
    recordGrievance(by, against, kind, severity) {
      const bs = this.betrayalState();
      bs.grievances = bs.grievances || [];
      bs.grievances.push({ by, against, kind, severity: severity || 15, day: this.state.scholar.day });
      // CRUELTY DECAYS (pacing build 2026-10-10): a recorded grievance eats
      // the bond between the two — warmth built over weeks can crack.
      try { if (this.bondAdd) this.bondAdd(by, against, -Math.min(12, (severity || 15) / 2), 'grievance'); } catch (e) {}
      try { if (this.livedGrievance) this.livedGrievance(by, against, kind); } catch (e) { console.warn('[betrayal] lived', e); }
    },
    // motive for A to move against B: grievance + ambition + fear + envy
    motiveBetween(a, b, skip) {
      let score = this.grievanceBetween(a, b, skip) * 0.8;
      const reasons = [];
      if (this.grievanceBetween(a, b, skip) >= 20) reasons.push('grievance');
      try {
        const vp = this.vpOf(a) || {};
        const goal = vp.goal || this.npcGoal(a);
        if (goal === 'lead') { score += 25; reasons.push('ambition'); }
        else if (goal === 'prove') { score += 12; reasons.push('prove'); }
      } catch (e) {}
      // fear: B is dangerous (player with murders, or B hurt A before)
      try {
        if (b === this.villagerId) {
          if (this.killingKnown()) { score += 12; reasons.push('fear'); }
        }
      } catch (e) {}
      return { score: clamp(score, 0, 100), reasons };
    },
    // Whether the village knows of a killing of yours. Seen, it is everyone's by
    // nightfall (villageEvent 'murder'); unseen, it stays on the books for the
    // detective path and nobody can act on it (the rule justiceHeat keeps). A
    // neighbour gone missing is not a killing anyone can name.
    killingKnown() { return this.knownCrimes().some(c => c.type === 'murder'); },
    // What anybody but you can hold against you. Every judgment reads this one.
    knownCrimes() { return (this.justiceState().crimes || []).filter(c => c.witnessed !== false); },
    isPlayer(id) { return id === this.villagerId; },
    disp(id) { return this.isPlayer(id) ? 'you' : this.displayName(id); },
    // whoTag: distinguishing token for dialogue. Names once known/post-System;
    // pre-System, an age/gender/role descriptor ("the woman in her 30s, the nurse")
    // so multi-actor dialogue never collapses to "A says dusk. But A said full dark."
    // The player has to track WHO said WHAT — that's the gameplay.
    whoTag(vid) {
      if (!vid) return 'someone';
      if (this.isPlayer(vid)) return 'you';
      try {
        if (this.state.systemArrived || this.nameKnown(vid)) return this.npcName(vid);
      } catch (e) {}
      try {
        const v = (this.data.villagers || []).find(x => x.id === vid)
          /* unified: hydrated seeds are in villagers */ || {};
        let pro = v.pro;
        if (!pro) pro = ['she', 'he', 'they'][this._hashStr(String(vid)) % 3];
        const who = pro === 'she' ? 'woman' : pro === 'he' ? 'man' : 'person';
        const age = v.age || 30;
        const band = age < 25 ? '20s' : age < 35 ? '30s' : age < 45 ? '40s' : age < 55 ? '50s' : '60s';
        const poss = pro === 'she' ? 'her' : pro === 'he' ? 'his' : 'their';
        let role = '';
        try {
          // LIAR'S MASK (Steve 2026-10-05): an unconfessed occupation lie means
          // the village — and the narrator — knows them by their CLAIM, not the
          // truth. whoTag used to leak the TRUE occupation into every dialogue
          // tag, collapsing each liar's mystery at a glance. After confession /
          // exposure the tag flips to the truth: a discovery beat, not a leak.
          // (The confessed truth lands in the journal via truth.js, so the
          // gate below picks it up — the test simulates it with journalLearn.)
          const lies = (this.vpOf(vid) || {}).lies; // read-only: never generate lies from a descriptor
          const liveLie = lies && lies.occupation && !lies.occupation.confessed && lies.occupation.told;
          if (liveLie) {
            role = ', the ' + String(lies.occupation.told).toLowerCase().replace(/\s*\(.*?\)/g, '').trim();
          } else {
            // OCCUPATION IS EARNED KNOWLEDGE (Steve's law: if you don't know,
            // it doesn't show — kgate audit F5, 2026-10-06). A truthful
            // villager's occupation shows only once the player has heard it:
            // the journal's People Codex chapter is the ladder. Pre-knowledge
            // the tag is just the age/gender descriptor — naming "the
            // mortician" before the player has spoken to them collapses the
            // mystery. The journal value is what was HEARD (truth for
            // truthful NPCs, confessed truth after exposure).
            let heard = null;
            try {
              const jp = this.journalPerson ? this.journalPerson(vid) : null;
              heard = jp && jp.occupation && jp.occupation.value;
            } catch (e2) {}
            if (heard) role = ', the ' + String(heard).toLowerCase().replace(/\s*\(.*?\)/g, '').trim();
          }
        } catch (e) {}
        // UNIQUE-PERSON LAW (Steve 2026-10-06): two villagers can share pro +
        // age band, so whoTag would print "the person in their 30s" for two
        // different suspects and the player can't tell them apart. Mirror
        // game.js's personDescriptor collision handling: append a stable,
        // purely-observable trait (no knowledge leak — hair, build, marks).
        let traitBit = '';
        try {
          if (this.descriptorCollides && this.descriptorCollides(vid) &&
              typeof this.personVisibleTrait === 'function') {
            const trait = this.personVisibleTrait(vid);
            if (trait) traitBit = ', ' + trait;
          }
        } catch (e2) {}
        return 'the ' + who + ' in ' + poss + ' ' + band + traitBit + role;
      } catch (e) { return 'someone'; }
    },

    // ---------- 3. MICRO-QUEST INVITES ----------
    // The trust pattern. ~60% smallness / ~30% reward / ~10% wild danger.
    inviteHistory(vid) {
      const bs = this.betrayalState();
      bs.invites[vid] = bs.invites[vid] || { count: 0, accepted: 0, outcomes: [], pending: null };
      return bs.invites[vid];
    },
    INVITE_DEFS() {
      return [
        { id: 'look', label: '"Walk with me? I want another pair of eyes on something."', spot: 'the tree line' },
        { id: 'carry', label: '"Help me haul something back? Too much for one."', spot: 'the cache spot' },
        { id: 'air', label: '"Come get air with me. I need to think out loud."', spot: 'the ridge' },
        { id: 'show', label: '"Come see what I found. You won\'t believe it."', spot: 'the hollow' },
        { id: 'traps', label: '"Walk my trap line with me? Extra hands, extra eyes."', spot: 'the trap line' },
      ];
    },
    // inviteDefFor(vid, hist): the walk they think of, from who they are
    // (no draw): a trapper's line, a feeder's haul, air for the weary or
    // grieving, a find for the curious and restless, else another pair of
    // eyes. The same walk is not asked twice running: then the next one.
    inviteDefFor(vid, hist) {
      const defs = this.INVITE_DEFS();
      let want = 'look';
      try {
        const goal = (this.npcGoal && this.npcGoal(vid)) || null;
        const mood = (this.npcMood && this.npcMood(vid)) || 'steady';
        const temp = (this.npcTemper && this.npcTemper(vid)) || 'steady';
        const snare = this.villagerKnowsSnare ? this.villagerKnowsSnare(vid) : false;
        if (snare) want = 'traps';
        else if (goal === 'feed') want = 'carry';
        else if (mood === 'weary' || mood === 'grieving' || mood === 'scared') want = 'air';
        else if (temp === 'restless' || temp === 'curious' || temp === 'bold') want = 'show';
      } catch (e) { console.warn('[betrayal] invite def', e); }
      let i = Math.max(0, defs.findIndex(d => d.id === want));
      if (hist && hist.lastDef === defs[i].id) i = (i + 1 + (hist.count || 0)) % defs.length;
      if (hist) hist.lastDef = defs[i].id;
      return defs[i].id;
    },
    // BOND-AWARE INVITE LABEL (journey-social r23 2026-10-18): a rival

    // doesn't invite you warmly. Resolves the label actually spoken for a
    // pending invite — the warm INVITE_DEFS label normally, the
    // businesslike characterGen.convo.inviteCold[defId] line when the
    // inviter's bond with the player is hostile (depth <= -1 or v <= -25,
    // the same rival definition the r22 bond surface uses). Rivals still
    // invite (need is need — and a hostile lure is the betrayal design's
    // sharpest tool); the label just stops pretending at friendship.
    // Used by BOTH the spoken beat (conversation.js startConvo) and the
    // betrayal:accept menu below — the INVITATION HONESTY invariant
    // (journey landing r7): the menu quotes the label verbatim, so the two
    // can never disagree. Plot lures travel this branch too,
    // indistinguishable by design. Feeling-level only; no fabricated
    // events (the bond record stores no event history).
    inviteLabelFor(vid, inv) {
      const defs = (this.INVITE_DEFS && this.INVITE_DEFS()) || [];
      const idef = (inv && defs.find(d => d.id === inv.defId)) || null;
      let label = (idef && idef.label) || null;
      try {
        const bnd = (typeof this.bondGet === 'function') ? this.bondGet(this.villagerId, vid) : null;
        const bd = (bnd && bnd.depth) || 0, bv = (bnd && bnd.v) || 0;
        if (bd <= -1 || bv <= -25) {
          const cg = (this.data && this.data.characterGen && this.data.characterGen.convo) || {};
          const cold = (cg.inviteCold || {})[(inv && inv.defId) || ''];
          if (cold) label = cold;
        }
      } catch (e) {}
      return label;
    },
    // ---------- 2c. THE INVITATION DECISION (tackle-invite 2026-10-27) ----------
    // Steve ruled 2026-10-27: invitations should sometimes be taken —
    // villagers decide like real people, by character, not never/not
    // always and not on a flat roll. One shared decision for every
    // channel where a VILLAGER is the invitee (the player's own
    // accept/decline of an NPC invitation is the player's choice and is
    // never automated here).
    //
    // npcInviteDecision(invitee, inviter, {kind, roll}) -> {chance,
    // accept, roll, veto, inputs, reasons}. kind 'party' = the player
    // invites a villager to the party (conversation invite_party /
    // dlg:invite); kind 'lure' = a villager invites another villager
    // out on a walk (betrayal plots, npcPlotTick); kind 'bond' = a
    // villager proposes a bond to another villager (bond-initiation
    // 2026-11-05, Steve 2026-11-04: villagers initiate bonds). Inputs, all read
    // from the live record:
    //   - temperament (npcTemper), goal (npcGoal), mood (npcMood)
    //   - trust: party = the villager's trust in the player; lure = the
    //     pair relationship (pairAffinity, which already folds the bond
    //     in — the bond is never counted twice)
    //   - relationship: party = the bond built during the run (bondGet);
    //     lure = pairAffinity (see above)
    //   - stakes: party = how big the party already is and how afraid
    //     the villager is; lure = how afraid they are of walking out
    // Chance is clamped to 5-95: no character band is always or never.
    // The roll reads Math.random AT CALL TIME (not the module-captured
    // R), so tests can pin it exactly; in play it is the same random
    // source. opts.roll overrides it for tests. A sick lure/bond target
    // never walks out / never promises (chance 0, veto 'sick') — the same body veto the
    // player's accepted invitations already have (acceptInvite's sick
    // outcome), and the same sick gate npcInviteTick already applies
    // to new invite ideas. Party invites do not veto on sickness:
    // joining a party is not a lone walk, so sickness only lowers the
    // chance. Backstabbers are NOT routed here for party invites —
    // their always-yes is a designed plot trap (party.js), a plot role,
    // not a character band.
    npcInviteDecision(invitee, inviter, opts) {
      opts = opts || {};
      const kind = opts.kind || 'party';
      const v = this.state.village || {};
      const reasons = [];
      let temp = 'steady', goal = null, mood = 'steady', fear = 0;
      try { temp = (this.npcTemper && this.npcTemper(invitee)) || 'steady'; } catch (e) {}
      try { goal = (this.npcGoal && this.npcGoal(invitee)) || null; } catch (e) {}
      try { mood = (this.npcMood && this.npcMood(invitee)) || 'steady'; } catch (e) {}
      try { fear = ((this.npcNeeds && this.npcNeeds(invitee)) || {}).fear || 0; } catch (e) {}
      // Body veto (lure/bond only): a feverish villager stays by the fire.
      // A bond is a promise for the days ahead — not made from a sickbed.
      if (kind === 'lure' || kind === 'bond') {
        try {
          if ((v.sick || {})[invitee]) {
            return { chance: 0, accept: false, roll: null, veto: 'sick',
              inputs: { temp, goal, mood, fear }, reasons: ['sick — stays by the fire'] };
          }
        } catch (e) {}
      }
      let chance;
      const inputs = { temp, goal, mood, fear };
      if (kind === 'lure' || kind === 'bond') {
        // Old behaviour was a flat 45% spring; 45 stays the centre, and
        // character now moves it. Relationship here is the pair, not
        // the player's trust in anyone.
        chance = 45;
        let affinity = 0;
        try { affinity = (this.pairAffinity && this.pairAffinity(inviter, invitee)) || 0; } catch (e) {}
        inputs.affinity = affinity;
        const affAdj = Math.round(affinity * 0.25);
        if (affAdj !== 0) { chance += affAdj; reasons.push('relationship with inviter (' + (affAdj > 0 ? '+' : '') + affAdj + ')'); }
        // BOND ONLY: a villager aching for company leans yes. pairAffinity
        // already folds the bond in — the bond is never counted twice.
        if (kind === 'bond') {
          let social = 0;
          try { social = ((this.npcNeeds && this.npcNeeds(invitee)) || {}).social || 0; } catch (e) {}
          inputs.social = social;
          if (social > 65) { chance += 10; reasons.push('lonely for company (+10)'); }
        }
      } else {
        const trust = ((v.trust || {})[invitee]) || 10;
        inputs.trust = trust;
        chance = 35 + trust * 0.4;
        reasons.push('trust ' + trust);
        // Relationship: the bond built during the run (rival definition
        // shared with inviteLabelFor: depth <= -1 or value <= -25).
        let bond = null;
        try { bond = (this.bondGet && this.bondGet(inviter, invitee)) || null; } catch (e) {}
        inputs.bond = bond ? { v: bond.v, depth: bond.depth } : null;
        if (bond) {
          if ((bond.depth || 0) >= 1 || (bond.v || 0) >= 25) { chance += 10; reasons.push('a real bond (+10)'); }
          else if ((bond.depth || 0) <= -1 || (bond.v || 0) <= -25) { chance -= 20; reasons.push('a hostile bond (-20)'); }
        }
        // Stakes: safety in numbers, and sickness drags (not a veto).
        let partySize = 0;
        try { partySize = (this.partyMembers && this.partyMembers().length) || 0; } catch (e) {}
        inputs.partySize = partySize;
        if (partySize >= 3) { chance += 5; reasons.push('a big party is safer (+5)'); }
        try { if ((v.sick || {})[invitee]) { chance -= 20; reasons.push('sick (-20)'); } } catch (e) {}
      }
      // Temperament (shared): the outgoing go, the guarded stay home.
      if (temp === 'bold' || temp === 'warm') { chance += 15; reasons.push(temp + ' temperament (+15)'); }
      else if (temp === 'prickly' || temp === 'withdrawn') { chance -= 20; reasons.push(temp + ' temperament (-20)'); }
      else if (temp === 'cautious') { chance -= 10; reasons.push('cautious temperament (-10)'); }
      else if (temp === 'restless') { chance += 10; reasons.push('restless temperament (+10)'); }
      // Goal (a short walk asks less than joining a party, so lure
      // swings are smaller; a bond proposal asks less than a party
      // too — it is a promise between two people, not a march).
      if (kind === 'lure' || kind === 'bond') {
        if (goal === 'alone') { chance -= 25; reasons.push('wants to be alone (-25)'); }
        else if (goal === 'belong' || goal === 'protect' || goal === 'feed') { chance += 10; reasons.push(goal + ' goal (+10)'); }
        else if (goal === 'escape') { chance -= 10; reasons.push('wants out (-10)'); }
        else if (goal === 'lead') { chance += 10; reasons.push('wants to lead (+10)'); }
        if (kind === 'bond') {
          if (goal === 'remember' || goal === 'family' || goal === 'joy') { chance += 10; reasons.push(goal + ' goal (+10)'); }
        }
      } else {
        if (goal === 'alone') { chance -= 40; reasons.push('wants to be alone (-40)'); }
        else if (goal === 'belong' || goal === 'protect' || goal === 'feed') { chance += 15; reasons.push(goal + ' goal (+15)'); }
        else if (goal === 'escape') { chance -= 15; reasons.push('wants out (-15)'); }
      }
      // Mood (shared): fear is the stakes that live in the body.
      if (mood === 'scared' || mood === 'grieving') { chance -= 10; reasons.push(mood + ' mood (-10)'); }
      else if (mood === 'cheerful') { chance += 10; reasons.push('cheerful mood (+10)'); }
      else if (mood === 'lonely') { chance += 10; reasons.push('lonely mood (+10)'); }
      else if (mood === 'weary') { chance -= 10; reasons.push('weary mood (-10)'); }
      if ((kind === 'lure' || kind === 'bond') && fear > 70) { chance -= 15; reasons.push('afraid to walk out (-15)'); }
      else if (kind === 'party' && fear > 70) { chance -= 10; reasons.push('afraid (-10)'); }
      chance = Math.max(5, Math.min(95, chance));
      // No roll (Steve 2026-12-17: "ver few things in this should be 'dice3
      // driven"): they say yes when their reasons today come to more yes than
      // no (chance at least 50). The same person answers differently as
      // their trust, bonds, mood, fear and needs move, so invitations are
      // still sometimes taken (Steve 2026-10-27), by character. opts.roll is
      // a test seam only: no game caller passes one.
      const roll = (typeof opts.roll === 'number') ? opts.roll : null;
      return { chance, accept: roll != null ? roll * 100 < chance : chance >= 50, roll, veto: null, inputs, reasons };
    },

    // daily: 0-2 NPCs get an invite idea (more once the village trusts you).
    // INVITE FLOW: once average trust passes ~15, people think of you when
    // they head out. Early game is quieter — but the betrayal design needs
    // 3-4 honest invites banked before the turn means anything, so the flow
    // opens up fast once you're even slightly known.
    npcInviteTick() {
      const bs = this.betrayalState();
      const roster = this.npcIds();
      if (!roster.length) return;
      const trusts = roster.map(id => ((this.state.village.trust || {})[id]) || 10);
      const avgTrust = trusts.reduce((a, b) => a + b, 0) / trusts.length;
      const warm = avgTrust >= 15;
      // NO DICE (Steve 2026-12-22 / 2026-12-17): the old draw was 0-2 ideas
      // a day (1.85 on average once warm, 0.73 before) at a random person,
      // and a coin for one who barely knows you. Now each person's own
      // tally fills by their share of that average, slower if they barely
      // know you (the old gate's odds); an idea comes when it reaches one
      // (tallyCause). Same long-run flow, from who they are.
      const per = (warm ? 1.85 : 0.73) / roster.length;
      for (const vid of roster) {
        const hist = this.inviteHistory(vid);

        if (hist.pending) continue;
        // SICK (journey-crisis r46 2026-10-24): the feverish stay home (r42
        // gates) — a sick villager resting by the fire doesn't get the itch
        // to walk the trap line. No new invite ideas while sick.
        try { if ((this.state.village.sick || {})[vid]) continue; } catch (e) {}
        // OWED WALK (journey-scale r249 2026-11-21): a walk the fever vetoed
        // after the player said yes comes back first once the villager is
        // well — the SAME walk, not a fresh random one. The debt outranks
        // the trust roll: the player already said yes to this one.
        if (hist.owedWalk) {
          const owed = hist.owedWalk;
          hist.owedWalk = null;
          hist.pending = { defId: owed.defId, day: this.state.scholar.day };
          continue;
        }
        // they barely know you: the thought comes slower (gate relaxes once warm)
        const t = ((this.state.village.trust || {})[vid]) || 10;
        const add = per * (t < 12 ? (warm ? 0.7 : 0.3) : 1);
        if (!this.tallyCause('invite', vid, add)) continue;
        hist.pending = { defId: this.inviteDefFor(vid, hist), day: this.state.scholar.day };
      }

      // stale pendings expire
      for (const vid of Object.keys(bs.invites)) {
        const h = bs.invites[vid];
        // a plot's invitation stands as long as the plot does
        if (h.pending && !h.pending.plotId && this.state.scholar.day - h.pending.day > 2) h.pending = null;
      }
    },
    // DAY-1 NUDGE: on the first day, someone comes to YOU. "Can we talk?"
    // Teaches the conversation verb and hands the new player their first
    // thread — the design always meant NPCs to initiate, but it could take
    // days to fire on its own. Fires once, at the first endDay.
    dayOneNudge() {
      const v = this.state.village;
      if (this.state.scholar.day !== 1 || v.day1NudgeDone) return;
      v.day1NudgeDone = true;
      const roster = this.npcIds().filter(id => {
        const t = (this.npcTemper && this.npcTemper(id)) || '';
        return t !== 'withdrawn' && t !== 'prickly' && t !== 'restless';
      });
      if (!roster.length) return;
      const rid = roster[Math.floor(Math.random() * roster.length)];
      const d = this.displayName(rid);
      // TALK-REQUEST LINES are templates, not baked text: names are earned
      // socially, so the requester may still be a descriptor ("A person,
      // maybe 60s") when the nudge fires and "Daljit" by the time the player
      // answers it. The __NAME__ placeholder renders at DELIVERY time.
      v.talkRequests = v.talkRequests || {};
      v.talkRequests[rid] = { line: `"Hey." __NAME__ settles near you, not too close. "Day one. Everyone's pretending they're fine. ...Can we talk? Just talk — like people used to."`, day: 1 };
      try { this.say(`"Hey." ${d} settles near you, not too close. "Day one. Everyone's pretending they're fine. ...Can we talk? Just talk — like people used to."` + ` (Talk to ${d}.)`); } catch (e) {}
    },
    pendingInvite(vid) {
      const h = (this.betrayalState().invites || {})[vid];
      return h && h.pending ? h.pending : null;
    },
    acceptInvite(vid) {
      const hist = this.inviteHistory(vid);
      const inv = hist.pending;
      if (!inv) return null;
      hist.pending = null;
      hist.count++; hist.accepted++;
      // is this the betrayal? an armed plot whose inviter is vid (or whose turn it is)
      const bs = this.betrayalState();
      const plot = bs.plots.find(p => p.active && !p.sprung && p.inviter === vid && p.target === this.villagerId);
      if (plot) return this.springAmbush(plot);
      // SICK (journey-crisis r46 2026-10-24): a pending invite issued before
      // the fever hit still resolves — but the walk doesn't happen. The
      // inviter's body vetoes the plan, honestly, at accept time (the r42
      // gates covered expedition departure and guard duty, not this path —
      // transcript-verified: a feverish villager walked the trap line).
      // Plot ambushes above are unaffected (a lure is a lure, fever or not).
      try {
        if ((this.state.village.sick || {})[vid]) {
          const first = (typeof this.whoTag === 'function') ? this.whoTag(vid) : 'They';
          // OWED WALK (journey-scale r249 2026-11-21): a yes the fever vetoes
          // must not evaporate — the walk is owed, not cancelled. Record it
          // on the invite history (the r107 `pocketed` pattern: the record
          // outlives the sitting) so the next invite tick re-offers the SAME
          // walk once the villager is well, and say so out loud: the
          // withdrawal names the reschedule.
          hist.owedWalk = { defId: inv.defId, day: this.state.scholar.day };
          if (this.inviteNonverbal(vid)) {
            return { outcome: 'sick', line: `${first} starts to stand, then sinks back down, palm pressed to their own forehead. A head-shake, then a gesture at tomorrow's sun \u2014 the walk is owed, not cancelled.` };
          }
          return { outcome: 'sick', line: `"All right \u2014" ${first} starts to stand, then sinks back down. "Maybe not today. The fire's got me. Tomorrow, when it lets me go \u2014 same walk?"` };
        }
      } catch (e) {}
      return this.resolveInvite(vid, inv.defId);
    },
    declineInvite(vid) {
      const hist = this.inviteHistory(vid);
      const pid = hist.pending && hist.pending.plotId;
      const lured = pid && (this.betrayalState().plots || []).find(p => p.id === pid && p.active);
      if (lured) lured.declined = true;
      hist.pending = null;
      hist.count++;
      // BREAK-IT (social r10 2026-10-10): (t[vid] || 10) resurrected a real-0
      // trust to 9 — declining their invitation PAID a hater. Penalties land
      // whole and 0 stays 0 (bumpTrust; same class as the leadership fixes).
      this.bumpTrust(vid, -1, 'declined their invitation');
      const line = this.declineLine(vid);
      // POCKETED THING (journey-deepening r107 2026-11-06): the canonical
      // decline line pockets "a small thing" and D-THING (r95) is that it
      // is never mentioned again. Record it on the invite history so a
      // later sitting can name it (convo-wants.js `pocketed` want, r104
      // repay pattern: the record outlives the 7-day seed). Only the
      // pocketed line records — the alternates pocket nothing. The ledger
      // fallback to pool[0] still speaks the line, so it still records.
      try {
        if (line === '"Another time, then." A small thing, pocketed.') {
          hist.pocketed = { day: this.state.scholar.day, mentioned: false };
        }
      } catch (e) {}
      return line;
    },
    // declineLine: DECLINE-LINE HONESTY (journey landing r5 2026-10-12). The
    // run ledger blocks the verbatim decline line when another villager's
    // decline was recently ledgered (defect-7 backstop) — and the generic dry
    // fallback ("...Sorry, lost my train of thought.") is a non-sequitur
    // after a direct "Not this time." (observed seed 222 day 11: David, after
    // James's day-9 decline). Cycle decline-ACKNOWLEDGING alternates instead:
    // the canonical line when fresh, the first un-ledgered alternate when it
    // isn't. Same no-verbatim-parroting guarantee, kept in the fiction of
    // being declined.
    // NV INVITE OUTCOMES (journey-scale r317): the invite outcome pools
    // below never asked whether the sitting is nonverbal \u2014 Farid
    // (106524, no shared words) closed an nv:accept with fluent quoted
    // English, Vasyl (106527) likewise. Same rewards/trust; NV sittings
    // get gesture narration, verbal sittings unchanged.
    inviteNonverbal(vid) {
      try {
        const c = (typeof this.convoGet === 'function') ? this.convoGet(vid) : null;
        return !!(c && c.active && (c.wasNonverbal || c.thread === 'nonverbal'));
      } catch (e) { return false; }
    },
    declineLine(vid) {
      if (this.inviteNonverbal(vid)) {
        const first = (typeof this.whoTag === 'function') ? this.whoTag(vid) : 'They';
        return `${first} reads the head-shake, nods once \u2014 no hard feelings in it \u2014 and turns back to their work.`;
      }
      const pool = [
        '"Another time, then." A small thing, pocketed.',
        '"Right — another time."',
        '"Fair enough. Rain check."',
        '"Suit yourself."',
      ];
      try {
        const rl = (typeof this.convoRunLedger === 'function') ? this.convoRunLedger() : [];
        const key = (s) => {
          const ch = (typeof this.convoSplitBeats === 'function') ? this.convoSplitBeats(s) : [s];
          return String((ch && ch[0]) || s).trim();
        };
        for (const l of pool) { if (rl.indexOf(key(l)) === -1) return l; }
      } catch (e) {}
      return pool[0];
    },
    resolveInvite(vid, defId) {
      const def = this.INVITE_DEFS().find(d => d.id === defId) || this.INVITE_DEFS()[0];
      const hist = this.inviteHistory(vid);
      const name = this.displayName(vid);
      const first = this.whoTag(vid);
      const t = this.state.village.trust || {};
      const roll = R();
      let outcome, line;
      // SHARED-TIME TRUST (break-it social r5 2026-10-09): the old code wrote
      // flat +3/+4/+5 with no progressive scaling and no 40 words-cap — same
      // bug class as comfort/tellSide (break-it social r2). Walking together
      // is shared time, not a deed: through the resolver like every other
      // word. (NPC-paced, not player-farmable, but the math should be one math.)
      const inviteTrust = (amt, nm) => {
        if (typeof this.resolveConsequence === 'function') {
          this.resolveConsequence(vid, { trust: amt, temper: 'kind', name: nm });
        } else {
          t[vid] = Math.min(100, (t[vid] || 10) + this.trustGainProgressive(vid, amt));
        }
      };
      if (roll < 0.60) {
        // characterful smallness
        outcome = 'small';
        inviteTrust(3, 'invite:small');
        // NO-VERBATIM-PARROT (journey-social r206 2026-11-14): the
        // 'small' pool is picked by raw RNG, and the accept outcome
        // rides the diegeticAct exemption through sayLine — so taking
        // the invite twice in one sitting can serve the identical
        // scene line twice (transcript-caught on the r206 panel:
        // Saud, seed 44504, "Saud shows you where they go to think"
        // twice in one sitting; reproduced on seed 8 pre-fix). Skip
        // lines already spoken in THIS sitting (the per-sitting
        // ledger sayLine maintains); fall back to the first pool
        // line when all three were said. Reward/wild lines are
        // untouched — their lines carry granted rewards / trauma,
        // not pure flavor.
        const smallPool = this.inviteNonverbal(vid) ? [
          `You walk to ${def.spot} with ${first}. Nothing much there \u2014 but the silence is companionable, and you learn the shape of them a little better.`,
          `It's quiet at ${def.spot}. ${first} doesn't gesture much. Sometimes that's the whole point.`,
          `${first} shows you where they go to think, then presses a finger to their lips. Everyone needs one place.`,
        ] : [
          `You walk to ${def.spot} with ${first}. Nothing much there — but they talk the whole way, and you learn the shape of them a little better.`,
          `It's quiet at ${def.spot}. ${first} doesn't say much. Sometimes that's the whole point.`,
          `${first} shows you where they go to think. "Don't tell the others. Everyone needs one place."`,
        ];
        let smallLine = null;
        try {
          const c = (typeof this.convoGet === 'function') ? this.convoGet(vid) : null;
          const said = (c && c.saidLinesConvo) || [];
          const key = (s) => {
            const ch = (typeof this.convoSplitBeats === 'function') ? this.convoSplitBeats(s) : [s];
            return String((ch && ch[0]) || s).trim();
          };
          const fresh = smallPool.filter(l => said.indexOf(key(l)) === -1);
          smallLine = fresh.length ? pick(fresh) : smallPool[0];
        } catch (e) { smallLine = null; }
        line = smallLine || pick(smallPool);
      } else if (roll < 0.90) {
        // real reward
        outcome = 'reward';
        inviteTrust(5, 'invite:reward');
        const rw = this.inviteReward(vid);
        line = rw.line;
      } else {
        // wild danger — teaches caution about the WILD
        outcome = 'wild';
        inviteTrust(4, 'invite:wild');
        line = pick(this.inviteNonverbal(vid) ? [
          `Halfway to ${def.spot}, ${first} freezes. Fresh tracks \u2014 big. A flat palm: stop. A thumb over the shoulder: back, now, quietly. You do. The wild, reminding you.`,
          `At ${def.spot} the ground is torn up. Something was here, recently, and it wasn't careful. ${first}'s hand finds your sleeve. You leave together, faster than you came.`,
        ] : [
          `Halfway to ${def.spot}, ${first} freezes. Fresh tracks — big. "We go back now. Quietly." You do. The wild, reminding you.`,
          `At ${def.spot} the ground is torn up. Something was here, recently, and it wasn't careful. ${first}'s hand finds your sleeve. You leave together, faster than you came.`,
        ]);
        try { this.addTrauma(3); } catch (e) {}
      }
      hist.outcomes.push({ defId, outcome, day: this.state.scholar.day });
      try { this.tickAction(24); } catch (e) {}
      this.say(line);
      return { outcome, line };
    },
    inviteReward(vid) {
      const name = this.displayName(vid);
      const first = this.whoTag(vid);
      // YOU-AGREEMENT (journey crisis r10 2026-10-15): whoTag returns 'you'
      // when the PLAYER is the inviter (the player walks an NPC out and
      // shares their own secret) — "you digs" is wrong. The beat is the
      // inviter's own secret either way: their "I", their hands. Branch all
      // four kinds so the verbs (and the gift direction) agree with the tag.
      const you = first === 'you';
      const kind = pick(['cache', 'bundle', 'knowledge', 'item']);
      if (kind === 'cache') {
        const kcal = 800 + Math.floor(R() * 1200);
        // PHANTOM FIX (break-it 2026-10-08): this used to bump v.pantryKcal
        // directly — a phantom number wiped by villageEats' end-of-day sync,
        // so the promised cache evaporated. Real food arrives as a real item.
        try { this.stockPantry(kcal, 'Buried cache'); } catch (e) {}
        const digVerb = you ? 'dig' : 'digs';
        if (!you && this.inviteNonverbal(vid)) return { kind, line: `${first} kneels at a spot only they know and ${digVerb} up a wrapped bundle \u2014 food, still good, buried long before. A shrug: no point keeping it secret now. (+${kcal} kcal to the pantry.)` };
        return { kind, line: `"I buried this before the Scattering. Seemed stupid to keep it secret." ${first} ${digVerb} up a wrapped bundle — food, still good. (+${kcal} kcal to the pantry.)` };
      }
      if (kind === 'bundle') {
        try {
          const st = this.stashState ? this.stashState() : null;
          if (st) { st.materials = st.materials || {}; st.materials.wood = (st.materials.wood || 0) + 4; st.materials.fiber = (st.materials.fiber || 0) + 4; }
        } catch (e) {}
        const haveVerb = you ? 'have' : 'has';
        if (!you && this.inviteNonverbal(vid)) return { kind, line: `${first} ${haveVerb} been stockpiling where nobody looks. They split the pile with the edge of a hand \u2014 half for the village, and a nod at your arms: you've got the hands for it. (+4 wood, +4 fiber to the village stash.)` };
        return { kind, line: `${first} ${haveVerb} been stockpiling where nobody looks. "Take half. You've got the hands for it." (+4 wood, +4 fiber to the village stash.)` };
      }
      if (kind === 'knowledge') {
        if (you) return { kind, line: `On the way, you stop and actually teach them something — how you read a slope for water, how your grandmother did it. (Knowledge, freely given. The Codex notes it.)` };
        return { kind, line: `On the way, ${first} stops and actually teaches you something — how they read a slope for water, how their grandmother did it. (Knowledge, freely given. The Codex notes it.)` };
      }
      if (you) return { kind, line: `"Here. I made an extra." You press something into their hand — a decent tool, oiled and kept. (Useful. Keep it.)` };
      if (this.inviteNonverbal(vid)) return { kind, line: `${first} presses something into your hand \u2014 a decent tool, oiled and kept, an extra they made. A small bow of the head: it's yours. (Useful. Keep it.)` };
      return { kind, line: `"Here. I made an extra." ${first} presses something into your hand — a decent tool, oiled and kept. (Useful. Keep it.)` };
    },


  // ---------- 4. PLOT ARMING (any target) ----------
  considerBetrayalPlot() {
    const bs = this.betrayalState();
    if (bs.plots.some(p => p.active && !p.resolved)) return;
    const day = this.state.scholar.day;
    if (day < 6) return;
    const roster = this.npcIds();
    if (roster.length < 4) return;
    // pick ringleader + target: strongest motive pair (BEFORE the beloved
    // gate, so the gate can discriminate by target — see below).
    // MOTIVE THRESHOLD, SPLIT (social r41 2026-10-22): 45 was set for
    // player-targeted drama (an ambush against the protagonist should feel
    // earned). Villager-vs-villager scheming is the village's background
    // life — it can be pettier. NPC-targeted plots arm at motive >= 35, so a
    // hot feud (tension 55+ -> grievance 44+ -> motive 35+) or an ambitious
    // NPC with a real grievance can move. Brooding (below), the 2-accomplice
    // requirement, 4-day expiry and the target's own choice to go still throttle it.
    let best = null;
    const candidates = [...roster, this.villagerId];
    for (const a of roster) {
      for (const b of candidates) {
        if (a === b) continue;
        const m = this.motiveBetween(a, b, 'lure_refused');
        // KILL XP (Steve 2026-12-18): the harvest pulls the ringleader, by
        // who they are and what the village would do (tracks.js harvestPull).
        // Only the one who strikes takes it, so it moves the ringleader alone.
        const h = this.harvestPull ? this.harvestPull(a, b) : null;
        m.own = m.score; // what is between the two of them, before the harvest
        if (h && h.score > 0) { m.score = Math.min(100, m.score + h.score); m.reasons = m.reasons.concat(h.reasons); }
        // STOOD DOWN: after a plot against this person lost its nerve, only
        // a stronger motive than the one that failed moves them again, and
        // it has to be stronger between the two of them: a harvest that grows
        // a little every week is not a reason to start again (seed 84206,
        // one person six times in a month on one old vote).
        const sd = (bs.stoodDown || {})[a + '>' + b];
        if (sd && (m.score <= sd.score || (sd.own != null && m.own <= sd.own) || !this.plotNewCause(a, b, sd))) continue;
        const threshold = this.isPlayer(b) ? 45 : 35;
        if (m.score >= threshold && (!best || m.score > best.m.score)) best = { a, b, m };
      }
    }
    if (!best) return;
    // BELOVED GATE, SPLIT (social r41 2026-10-22; Steve 2026-10-19 ruling on
    // the r27 moot question): the gate protects a beloved PLAYER from being
    // plotted against — "beloved village: basically never" for
    // player-targeted plots. But villagers scheming against EACH OTHER is the
    // village's own life, not a referendum on the player; letting the gate
    // block NPC-targeted plots meant a law-abiding player never saw a moot
    // (the r27 design gap — 0 plots armed in 560 village-days of warm play).
    // NPC-targeted plots skip the beloved gate.
    try {
      if (this.isPlayer(best.b)) {
        // Beloved and calm: they do not plot against you (no 10% leak).
        if (this.bearerBeloved()) return;
      }
    } catch (e) { console.warn('[betrayal] beloved gate', e); }
    // BROODING (dice census #8, 2026-12-17; was a 40% coin a day): a
    // grievance has to sit before it becomes a plan. The ringleader arms it
    // once the same motive against the same target has held for as many
    // days as their temperament needs: the hot-headed (bold, intense,
    // prickly) the first day, the careful (cautious, anxious, warm, gentle,
    // withdrawn) on the third, everyone else on the second. The old coin's
    // mean wait was 2.5 days.
    {
      const key = best.a + '>' + best.b;
      const br = bs.brooding;
      if (!br || br.key !== key || br.last < day - 1) bs.brooding = { key, since: day, last: day };
      else br.last = day;
      const t = this.npcTemper ? this.npcTemper(best.a) : 'steady';
      const need = (t === 'bold' || t === 'intense' || t === 'prickly') ? 1
        : (t === 'cautious' || t === 'anxious' || t === 'warm' || t === 'gentle' || t === 'withdrawn') ? 3 : 2;
      if (day - bs.brooding.since + 1 < need) return;
    }
    const acc = this.recruitAccomplices(best.a, best.b);
    if (acc.length < 2) return;
    bs.brooding = null; // the grievance became a plan; the next one broods afresh
    this.armPlot(best.a, acc, best.b, best.m);
  },
  // Once a plot has come to nothing, the careful, and anyone who had no
  // quarrel to begin with, wait until something has happened between them.
  // Their own failed tries are not that.
  plotNewCause(a, b, sd) {
    if (!sd.noQuarrel && this.lureTemper(a) !== 'careful') return true;
    return this.quarrelCount(a, b) > (sd.quarrels || 0);
  },
  quarrelCount(a, b) {
    return (this.betrayalState().grievances || []).filter(g => g.by === a && g.against === b && g.kind !== 'lure_refused').length;
  },
  // The motive as it stands today, harvest and all.
  plotMotiveNow(p) {
    const m = this.motiveBetween(p.leader, p.target, 'lure_refused');
    const h = this.harvestPull ? this.harvestPull(p.leader, p.target) : null;
    return { score: Math.min(100, m.score + ((h && h.score > 0) ? h.score : 0)), own: m.score, reasons: m.reasons };
  },
  // They let it go, for whatever reason, and it is remembered: the same two
  // are not back at it on the motive that has just failed. how: 'nerve' |
  // 'cooled' | 'told' | 'failed'.
  plotStandDown(p, how) {
    const bs = this.betrayalState();
    p.active = false; p.resolved = true;
    if (how !== 'failed') { p.expired = true; p.dissolved = how; }
    try {
      const h = this.inviteHistory(p.inviter);
      if (h && h.pending && h.pending.plotId === p.id) h.pending = null;
    } catch (e) { console.warn('[plot] invite pending', e); }
    const rq = (this.state.village || {}).talkRequests || {};
    if (how !== 'told' && rq[p.weakest] && rq[p.weakest].plotTold === p.id) delete rq[p.weakest];
    let score = p.motiveScore || 0, own = p.motiveOwn || 0, reasons = p.motive || [];
    try { const now = this.plotMotiveNow(p); score = Math.max(score, now.score); own = Math.max(own, now.own); reasons = now.reasons; } catch (e) { console.warn('[plot] stand-down motive', e); }
    (bs.stoodDown = bs.stoodDown || {})[p.leader + '>' + p.target] = { day: (this.state.scholar || {}).day || 0, score, own, refusals: p.refusals || 0, how, noQuarrel: !reasons.includes('grievance'), quarrels: this.quarrelCount(p.leader, p.target) };
  },
  // Has the reason gone? The quarrel mended, the harvest not worth it, or the
  // whole village now stands with the bearer.
  plotCooled(p) {
    if (this.plotMotiveNow(p).score < (this.isPlayer(p.target) ? 45 : 35)) return true;
    return this.isPlayer(p.target) && this.bearerBeloved();
  },
  bearerBeloved() {
    const roster = this.npcIds();
    if (!roster.length) return false;
    const avg = roster.reduce((s, id) => s + (((this.state.village.trust || {})[id]) || 10), 0) / roster.length;
    return avg > 55 && this.justiceHeat() < 20;
  },
  // The weakest of them will not go through with it: they are fond of the one
  // it is meant for, or they never had much against them and it sits badly.
  // It takes them a day or two to say so.
  plotConscience(p) {
    const w = p.weakest;
    if (!w || p.told || w === p.leader || !this.npcIds().includes(w)) return false;
    if (((this.state.scholar || {}).day || 0) - (p.day || 0) < 2) return false;
    if (this.isPlayer(p.target) && this.npcEnglishLevel && this.npcEnglishLevel(w) < 1) return false;
    const fond = this.isPlayer(p.target) ? ((((this.state.village.trust || {})[w]) || 10) >= 50) : this.pairAffinity(w, p.target) >= 25;
    if (fond) return true;
    const own = this.motiveBetween(w, p.target, 'lure_refused').score;
    return own < 20 && (this.lureTemper(w) === 'careful' || (this.getDoubts(w, true) || []).length > 0);
  },
  // Telling: another villager is warned there and then and stays home. You
  // have to hear it from them: they want a word (talk request).
  plotTell(p) {
    p.told = true;
    if (!this.isPlayer(p.target)) {
      try { this.recordGrievance(p.target, p.leader, 'plotted_against', 20); } catch (e) { console.warn('[plot] told', e); }
      this.plotToldOn(p);
      this.plotStandDown(p, 'told');
      return;
    }
    const leader = this.whoTag(p.leader), out = p.inviter === p.weakest ? 'I was the one meant to walk you out there.' : `Don't go walking with ${this.whoTag(p.inviter)}, not now.`;
    const v = this.state.village; v.talkRequests = v.talkRequests || {};
    v.talkRequests[p.weakest] = { line: `"Not so loud." __NAME__ waits until nobody is near. "${this.capFirst(leader)} means to hurt you, and I said I'd help. ${this.plotWhy(p)} ${out} I can't do it."`, day: this.state.scholar.day, plotTold: p.id };
  },
  // Why, as the one who tells it heard it said: the leader's own strongest
  // cause, and whether you ever wronged them. A killing nobody saw is not
  // theirs to throw at you.
  plotWhy(p) {
    const m = p.motive || [], has = (k) => m.includes(k);
    if (has('grievance')) return "It's the bad blood between you. It never healed.";
    const why = has('ambition') ? 'They want the running of this place, and you stand in the way.'
      : has('fear') && this.killingKnown() ? "They're afraid of what you've done to others."
      : has('prove') ? 'They want to be seen to do something big.' : '';
    const pay = has('harvest') ? `${why ? 'And the' : 'The'} System pays for a death, and yours would pay well.` : '';
    return [why, pay].filter(Boolean).join(' ') || "They wouldn't say why.";
  },
  // It costs them their place with the others.
  plotToldOn(p) {
    for (const vid of [p.leader, ...(p.accomplices || [])]) {
      if (!vid || vid === p.weakest) continue;
      try { this.recordGrievance(vid, p.weakest, 'told_on_us', 20); } catch (e) { console.warn('[plot] told on', e); }
    }
  },
  // You heard them out: it is over, and you can put it to the fire.
  plotHeard(vid, treq) {
    const p = (this.betrayalState().plots || []).find(x => x.id === (treq || {}).plotTold);
    if (!p || p.sprung || p.resolved) return null;
    this.plotStandDown(p, 'told');
    this.plotToldOn(p);
    const c = this.openCase(p, 'plot');
    c.informer = vid;
    this.moveBelief(c, -25, `${this.disp(vid)} was one of them, and says so`);
    return c;
  },
  // Who wants a word with you about it, for the evening's list of people.
  plotWord() {
    const rq = (this.state.village || {}).talkRequests || {};
    for (const vid of Object.keys(rq)) if (rq[vid] && rq[vid].plotTold && !rq[vid].delivered && this.npcIds().includes(vid)) return { vid, name: this.displayName(vid), text: 'A word with you, when nobody is near.' };
    return null;
  },
  // What goes with an invitation, for someone who notices people. Plain sight,
  // and no verdict: an honest walk to a trap line has them loaded down too.
  inviteSign(vid) {
    const inv = this.pendingInvite(vid);
    if (!inv || inv.signed) return '';
    const p = inv.plotId && (this.betrayalState().plots || []).find(x => x.id === inv.plotId);
    const see = this.socialPerception(), who = this.capFirst(this.whoTag(vid));
    const load = inv.defId === 'traps' || inv.defId === 'carry' || !!p;
    let sign = '';
    if (p && see >= 65) sign = 'Someone went out that way earlier, and not alone.';
    else if (load && see >= 35) sign = `${who} is carrying more than usual.`;
    if (sign) inv.signed = true;
    return sign;
  },
  // Put it in the talk, right after they ask.
  inviteSignSeen(vid, lead) {
    const sign = this.inviteSign(vid);
    if (!sign) return '';
    try { this.convoGet(vid).transcript.push({ who: 'narr', text: sign }); } catch (e) { console.warn('[plot] sign', e); }
    return (lead || '') + sign;
  },
  recruitAccomplices(leader, target) {
    const v = this.state.village;
    const roster = this.npcIds().filter(id => id !== leader && id !== target);
    const mates = new Set();
    for (const gr of (v.groups || [])) if (gr.members.includes(leader)) gr.members.forEach(m => mates.add(m));
    const scored = [];
    for (const vid of roster) {
      const m = this.motiveBetween(vid, target);
      let s = m.score * 0.5 + (mates.has(vid) ? 30 : 10);
      const t = ((v.trust || {})[vid]) || 10;
      s += (30 - t) * 0.4; // the disaffected are recruitable
      if (s > 18) scored.push({ vid, s });
    }
    scored.sort((a, b) => b.s - a.s);
    return scored.slice(0, 2).map(x => x.vid);
  },
  armPlot(leader, accomplices, target, motive) {
    const bs = this.betrayalState();
    const id = 'plot_' + (++bs.seq);
    const plot = {
      id, leader, accomplices, target,
      motive: motive.reasons, motiveScore: motive.score, motiveOwn: motive.own,
      day: this.state.scholar.day, active: true, sprung: false, resolved: false,
      inviter: null, weakest: null, tells: [],
    };
    // the weakest: most likely to flip
    let bw = -1;
    for (const vid of accomplices) {
      let s = 0;
      try {
        const vp = this.vpOf(vid) || {};
        const temp = (vp.personality && vp.personality.temperament) || 'steady';
        s += temp === 'warm' ? 30 : temp === 'cautious' ? 20 : 10;
        s -= ((vp.personality && vp.personality.dark) || 0) * 12;
        s += (this.getDoubts(vid, true) || []).length * 6;
      } catch (e) {}
      if (s > bw) { bw = s; plot.weakest = vid; }
    }
    // the inviter: whoever the target trusts most (the cruelest cut)
    const cands = [leader, ...accomplices];
    let bi = null, bt = -1;
    for (const vid of cands) {
      const t = vid === target ? 0 : this.pairAffinity(vid, target) + (this.isPlayer(target) ? (((this.state.village.trust || {})[vid]) || 10) : 20);
      if (t > bt) { bt = t; bi = vid; }
    }
    plot.inviter = bi || leader;
    bs.plots.push(plot);
    // the invite goes out through the normal invite channel — indistinguishable
    // SICK (journey-crisis r46 2026-10-24): plot lures are EXEMPT from the
    // sick-invite gates by design — an armed scheme doesn't pause for fever,
    // and the cruelest cut (most-trusted inviter) is load-bearing betrayal
    // design; the fever is the perfect cover. The accept-time sick guard in
    // acceptInvite preserves ambushes ("a lure is a lure"). The walk is a
    // short lure-walk in the ambush fiction, not an expedition departure.
    const hist = this.inviteHistory(plot.inviter);
    // The lure asks the walk this person would ask (inviteDefFor): still indistinguishable.
    hist.pending = { defId: this.inviteDefFor(plot.inviter, hist), day: this.state.scholar.day, plotId: plot.id };

    plot.tells = this.ambushTells(plot);
    return plot;
  },
  socialPerception() {
    let p = 20;
    try { if (this.hasAbility('social_read')) p += 30; } catch (e) {}
    try { if (this.hasAbility('observer')) p += 15; } catch (e) {}
    return p;
  },
  // tells: gated by perception. The observant earn the warning.
  ambushTells(plot) {
    const p = this.isPlayer(plot.target) ? this.socialPerception() : 30;
    const inviter = this.whoTag(plot.inviter);
    const T = [
      { min: 20, text: `They named the spot — not "a walk," somewhere specific. ${inviter} chose it.` },
      { min: 35, text: `${inviter} is carrying more than usual. You notice the weight of it.` },
      { min: 50, text: `Too eager. Asked twice. People with nothing planned don't ask twice.` },
      { min: 65, text: `Someone's already out there. You saw a figure heading that way earlier — and it wasn't alone.` },
      // POOL EXPANSION (Steve 2026-10-06): high-perception readers earn
      // sharper warnings — the observant don't just sense danger, they
      // start naming it.
      { min: 72, text: `${inviter} keeps glancing at the others — little check-ins, like making sure everyone's still in.` },
      { min: 80, text: `The walk is wrong. Too quiet, too direct. Nobody wanders like this on purpose unless the purpose is already decided.` },
      { min: 88, text: `${inviter} didn't eat at the fire tonight. People don't skip food before a friendly walk.` },
      // KNOWLEDGE GATING: this never names the accomplice — whoTag is
      // name-gated and would read as a broken possessive ("the person in
      // their 30s's name"). At perception 95 you read the ROOM, not the roster.
      { min: 95, text: `Someone's name came up at the fire earlier — ${inviter} went quiet, and so did everyone else. You didn't think anything of it then. You do now.` },
    ];
    return T.filter(t => p >= t.min).map(t => t.text);
  },

  // ---------- 5. THE AMBUSH ----------
  // Player target: interactive beat via conversation. NPC target: sim.
  springAmbush(plot) {
    plot.sprung = true;
    plot.active = false;
    if (!this.isPlayer(plot.target)) return this.simNpcAmbush(plot);
    const leader = this.whoTag(plot.leader);
    const Cap = (s) => this.capFirst(s);
    // the inviter walked out WITH you — they're already beside you. The
    // flank is everyone else closing in. (Listing the inviter again made
    // one person read as two — a coherence break the player could feel.)
    const others = (plot.accomplices || []).filter(a => a !== plot.inviter).map(a => this.displayName(a));
    let beat2;
    if (others.length >= 2) beat2 = `${others[0]} and ${others[1]} are suddenly on your other sides — not wandering. Placed.`;
    else if (others.length === 1) beat2 = `${others[0]} is suddenly on your other side — not wandering. Placed.`;
    else if (plot.inviter === plot.leader) beat2 = `nobody else in sight. Just ${leader} — close now, too close. Not wandering. Placed.`;
    else beat2 = `${this.displayName(plot.inviter)} was walking beside you a moment ago. Now they're behind you. Too close.`;
    const tells = plot.tells;
    this.say(`You walk out with ${this.displayName(plot.inviter)}. ${tells.length >= 3 ? 'Every warning bell you own is ringing.' : tells.length ? 'Something feels off, but you go anyway.' : 'Just a walk. Just people.'}`);
    this.say(`Halfway there, the shape of it changes. ${Cap(leader)} stops walking. ${beat2}`);
    // OPENER POOL (Steve 2026-10-06, pool expansion 4->9): the leader's
    // opener is generated from WHO they are to you — a trusted friend's
    // betrayal reads different from a stranger's, and temperament shapes
    // the delivery. Bold leaders hold your eyes; the rest can't. The
    // close-friend lines only land when trust was actually earned — that's
    // the wound.
    const ltemp = String((this.npcTemper && this.npcTemper(plot.leader)) || 'steady').toLowerCase();
    const ltrust = ((this.state.village || {}).trust || {})[plot.leader];
    const lclose = (ltrust || 0) >= 40;
    const lhard = (ltemp === 'bold' || ltemp === 'intense');
    const openers = [
      'You\'ve had this coming.',
      'Don\'t make this worse than it is.',
      'We\'re not monsters. We just need you gone.',
      'Nothing personal. That\'s the worst part, isn\'t it?',
      lclose ? 'I keep trying to find a version of this where it isn\'t me. I can\'t.' : null,
      lclose ? 'You were supposed to be one of the good ones. That\'s what makes this — ugh. That\'s what makes it.' : null,
      lhard ? 'You knew this was coming. Everyone did. Don\'t insult us by pretending.' : null,
      (ltemp === 'cautious' || ltemp === 'withdrawn') ? 'Please. Please don\'t — just listen. It\'s not what it looks like, except it is.' : null,
      'The village can\'t carry you anymore. Somebody had to say it.',
    ].filter(Boolean);
    const eyeLine = lhard
      ? `${leader} meets your eyes — steady, which is somehow worse. Their hands are shaking anyway.`
      : `${leader} won't quite meet your eyes. Their hands are shaking.`;
    this.say(`"${pick(openers)}" ${eyeLine}`);
    plot.round = 0; plot.talksLeft = 3;
    plot.aware = plot.tells.length >= 2;
    // open the ambush conversation: RUN / TALK / FIGHT each exchange
    try {
      const c = this.convoGet(plot.leader);
      c.thread = 'ambush'; c.ambushPlot = plot.id; c.depth = 0;
      c.transcript = c.transcript || [];
    } catch (e) {}
    plot.state = 'confront';
    return { ambush: true, plot };
  },
  // one exchange of the ambush. choice: 'run' | 'talk' | 'fight'
  ambushExchange(plot, choice) {
    const s = this.state.scholar;
    plot.round = (plot.round || 0) + 1;
    const acc = plot.accomplices.map(a => this.displayName(a));
    if (choice === 'run') {
      // TUNING: aware (noticed the tells) ~always escapes; oblivious ~sometimes.
      let p = 0.35 + (plot.aware ? 0.55 : 0);
      // talk-stalling earlier bought distance
      p += (plot.stalled || 0) * 0.08;
      p = clamp(p, 0.05, 0.97);
      // NO COIN (Steve 2026-12-17: "ver few things in this should be 'dice3
      // driven"): you get away when you saw it coming, or you have talked
      // yourself enough distance (p past even: aware, or two stalls). A
      // swipe catches you on the way out unless you are faster than every
      // one of them (playerSpeed against villagerSpeed).
      const _att = [plot.leader].concat((plot.accomplices || []).filter(a => a && a !== plot.leader));
      let _faster = true;
      try { const ps = this.playerSpeed ? this.playerSpeed() : 3; _faster = _att.every(a => ps > (this.villagerSpeed ? (this.villagerSpeed(a) || 3) : 3)); } catch (e) { console.warn('[ambush] speed', e); }
      if (p >= 0.5) {
        const nicked = !_faster;
        if (nicked) {
          const hpBefore = s.health == null ? 100 : s.health;
          this.addHealth(-(3 + Math.floor(R() * 5)), { rng: R, scene: 'ambush', minHealth: 1 });
          const d = Math.max(0, hpBefore - s.health);
          plot.woundsTaken = (plot.woundsTaken || 0) + d;
          this.say(d > 0 ? `You run. Something catches your shoulder on the way out — ${d} of hurt, and proof. Then trees, and breath, and gone.` : 'You run. A desperate swipe passes through empty air. Then trees, and breath, and gone.');
        } else {
          this.say(`You run. They're shaking too hard to aim, too slow to chase. The village hears you coming a long way off.`);
        }
        try { this.addTrauma(12); } catch (e) {}
        return this.ambushAftermath(plot, 'escaped');
      }
      // caught: shaky attack (one of them freezes: the one who already
      // doubts this, if any did)
      if ((plot.accomplices || []).length && (plot.stalled || 0) > 0) {
        const others = (plot.accomplices || []).length;
        this.say(`You bolt — and one of them just... freezes. Hands up, shaking. They can't do it.${others ? ' The others can.' : ' But the leader can.'}`);
      }
      const hpBefore = s.health == null ? 100 : s.health;
      this.addHealth(-(2 + Math.floor(R() * 5)), { rng: R, scene: 'ambush', minHealth: 1 });
      const d = Math.max(0, hpBefore - s.health);
      plot.woundsTaken = (plot.woundsTaken || 0) + d;
      try { this.addTrauma(6); } catch (e) {}
      this.say(d > 0 ? `They catch your arm, wild and clumsy. It hurts (${d}) — desperate, not skilled. You're still on your feet.` : 'They reach for your arm and grasp empty air. You are still on your feet.');
      // a failed run ends badly when they are too many for you, or you are
      // already badly hurt: overwhelmed, not killed
      if (_att.length >= 3 || (s.health == null ? 100 : s.health) <= 30) {
        this.say(`Too many hands. Something hits the side of your head and the world tilts sideways.`);
        return this.ambushAftermath(plot, 'knocked_out');
      }
      if (plot.round >= 3) {
        this.say(`They're falling back, breathing hard. This isn't working for them either. You get your distance and keep it.`);
        return this.ambushAftermath(plot, 'escaped');
      }
      return { continue: true, line: `"Don't—" Someone's crying now. This is falling apart for them too.` };
    }
    if (choice === 'talk') {
      if ((plot.talksLeft || 0) <= 0) {
        // the UI hides TALK once talks run out (convoChoices gate), but a
        // raw call must not spin forever: the beat is over, the confrontation
        // moves on. (Steve 2026-10-06: ambush talk-loop stuck state)
        this.say(`"No more talking." The moment's gone — and they know it.`);
        return { continue: false, line: `No more talking. The moment's gone.` };
      }
      plot.talksLeft--;
      plot.stalled = (plot.stalled || 0) + 1;
      // the waver: an accomplice with cold feet — or the leader, if they came alone
      // The one who trusts you most is the one who wavers.
      const _tr = ((this.state.village || {}).trust) || {};
      const waver = (plot.accomplices || []).length
        ? plot.accomplices.slice().sort((a, b) => (_tr[b] || 0) - (_tr[a] || 0))[0]
        : plot.leader;
      const wtag = this.whoTag(waver);
      const Wtag = this.capFirst(wtag);
      // when the leader came alone, the waver IS the leader — "the leader
      // snaps: shut it" would be self-directed nonsense. The crack reads
      // differently when there's nobody else to perform for.
      const alone = waver === plot.leader;
      // ESCALATION (Steve 2026-10-05): each talk is different. The plan frays.
      const n = plot.stalled;
      if (n === 1) {
        this.say(`You talk — hands visible, voice level. ${Wtag} looks away. Looks at the ground. The plan is leaking.`);
      } else if (n === 2) {
        this.say(alone
          ? `You keep talking. ${Wtag} is crying now, quietly. "I didn't — we weren't going to —" They catch themselves, hard. "Shut it," they hiss — at you, at themselves, at the whole idea. But the crack is there.`
          : `You keep talking. ${Wtag} is crying now, quietly. "I didn't — we weren't going to —" The leader snaps: "Shut it." But the crack is there.`);
      } else {
        this.say(alone
          ? `You talk through the shaking. ${Wtag} has stopped pretending. "I'm sorry," they whisper — and it lands wrong, because there's nobody else here to be sorry to but you. The whole thing is coming apart.`
          : `You talk through the shaking. ${Wtag} has stopped pretending. "I'm sorry," they whisper. Not to you — to the leader. The whole thing is coming apart.`);
      }
      try { this.addDoubt(waver, 'observation', `${wtag} wavered when you talked instead of running. They don't want this.`, [], { eventBacked: true }); } catch (e) {}
      // TALK-DOWN (Steve 2026-10-06): three rounds of talk fray the plan to
      // the breaking point — the fiction already promises "the whole thing
      // is coming apart," so the mechanics have to let it actually come
      // apart. Talk becomes a real path: likely, not certain. On failure they
      // snap back and the confrontation continues (run/fight only).
      if (n >= 3) {
        // It comes apart unless the leader is hard (bold or intense) and
        // has others to perform for: who they are, not a draw.
        const _lt = String((this.npcTemper && this.npcTemper(plot.leader)) || 'steady').toLowerCase();
        const _hard = (_lt === 'bold' || _lt === 'intense');
        if (alone || !_hard) {
          const leaderTag = this.whoTag(plot.leader);
          this.say(alone
            ? `${Wtag} puts their hands down. "I can't—" A breath. "I can't do this." They back off a step, then another. The walk home is going to be the longest of their life.`
            : `${Wtag} drops their hands. "Stop. Just — stop." ${this.capFirst(leaderTag)} stares at them like a stranger. The others look at the ground. Nobody moves to stop you leaving.`);
          return this.ambushAftermath(plot, 'talked_down');
        }
        this.say(`${this.capFirst(this.whoTag(plot.leader))} shakes their head hard, like clearing water from their ears. "No. We're doing this." The crack is still there — but they've decided to walk past it.`);
      }
      return { continue: true, line: `A long second. Nobody moves. You've bought a little distance — use it.` };
    }
    // fight
    const accs = plot.accomplices || [];
    // You go for the one who spoke: the leader.
    const target = plot.leader;
    const dmg = 8 + Math.floor(R() * 10);
    plot.dealt = plot.dealt || {};
    plot.dealt[target] = (plot.dealt[target] || 0) + dmg;
    this.say(`You hit ${this.whoTag(target)} — hard, no form, all survival. (${dmg})`);
    try { this.addTrauma(8); } catch (e) {}
    if ((plot.dealt[target] || 0) >= 25) {
      // first blood breaks them: attackers left standing = everyone minus the one who went down
      const stillUp = accs.length;
      const breakLine = stillUp <= 0 ? `That's all of them. Nobody's getting up to argue.`
        : stillUp === 1 ? `And the last one standing just... stops. This was supposed to be easy. It isn't. They back off, hands up.`
        : `And the other ${stillUp === 2 ? 'two' : stillUp} just... stop. This was supposed to be easy. It isn't. They back off, hands up.`;
      this.say(`${this.capFirst(this.whoTag(target))} goes down — not dead, done. ${breakLine}`);
      plot.foughtOff = true;
      // corpse only if you finished someone — you didn't; they're down
      return this.ambushAftermath(plot, 'fought_off');
    }
    // they flail back
    const hpBefore = s.health == null ? 100 : s.health;
    this.addHealth(-(2 + Math.floor(R() * 4)), { rng: R, scene: 'ambush', minHealth: 1 });
    const d = Math.max(0, hpBefore - s.health);
    plot.woundsTaken = (plot.woundsTaken || 0) + d;
    this.say(`Wild swings back at you (${d}). They're terrible at this. That's the only reason you're still standing.`);
    if (plot.round >= 3) return this.ambushAftermath(plot, 'escaped');
    // a continuing fight needs a spoken beat — without one the thread renders "undefined"
    return {
      continue: true,
      line: pick([
        `"Stay— stay back!" Someone's voice cracks on it. Nobody's steady here.`,
        `Breathing hard all around. ${this.capFirst(this.whoTag(plot.leader))}'s hands won't stop shaking — but they haven't backed off either.`,
        `"We can still—" ${this.whoTag(target)} doesn't finish. Nobody finishes anything right now.`,
      ]),
    };
  },
  // An ambush between residents, from who they are: up to three rounds.
  // Round one is theirs (an ambush lands first). Each round every attacker
  // strikes for the middle of the field formula (6 + their weapon bonus,
  // less the target's armor, at least 1) and the target strikes the leader
  // the same way. The target breaks away at the end of a round if they are
  // faster than every attacker (villagerSpeed: age, wounds, temperament);
  // the attackers break off once the leader has taken 25 (the player
  // path's first-blood rule) or after three rounds. The target dies only
  // if their health runs out. Outcome: killed; hurt (took 10 or more);
  // escaped. No draw.
  npcAmbushResolve(plot) {
    const S = globalThis.Scattering || {};
    const items = (this.data && this.data.items) || [];
    const person = (id) => ((this.data.villagers || []).find(x => x.id === id) || (this.data.background_survivors || []).find(x => x.id === id) || (this.getPerson ? this.getPerson(id) : null) || {});
    const wbOf = (id) => {
      try { const p = person(id); if (S.equipment && S.equipment.weaponBonusOf) return Math.round(((S.equipment.weaponBonusOf(p, items, 'melee') || 0) + (S.equipment.weaponBonusOf(p, items, 'ranged') || 0)) / 2); } catch (e) { console.warn('[ambush] weapon', e); }
      return 0;
    };
    const armorOf = (id) => {
      try { const p = person(id); if (S.equipment && S.equipment.armorOf) return Number(S.equipment.armorOf(p, items)) || 0; } catch (e) { console.warn('[ambush] armor', e); }
      return 0;
    };
    const speedOf = (id) => { try { return this.villagerSpeed ? (this.villagerSpeed(id) || 3) : 3; } catch (e) { console.warn('[ambush] speed', e); return 3; } };
    const hpOf = (id) => { const h = ((this.state.village || {}).health || {})[id]; return h === undefined ? 100 : Number(h) || 0; };
    const attackers = [plot.leader].concat((plot.accomplices || []).filter(a => a && a !== plot.leader));
    const tArmor = armorOf(plot.target), tSpeed = speedOf(plot.target);
    const per = attackers.reduce((t, a) => t + Math.max(1, 6 + wbOf(a) - tArmor), 0);
    const back = Math.max(1, 6 + wbOf(plot.target) - armorOf(plot.leader));
    const faster = attackers.every(a => tSpeed > speedOf(a));
    let hp = hpOf(plot.target), taken = 0, dealt = 0, rounds = 0, why = 'three rounds';
    for (rounds = 1; rounds <= 3; rounds++) {
      hp -= per; taken += per;
      if (hp <= 0) return { outcome: 'killed', rounds, taken, dealt, attackers: attackers.length, why: 'their health ran out' };
      dealt += back;
      if (dealt >= 25) { why = 'the leader broke off'; break; }
      if (faster) { why = 'faster than all of them'; break; }
    }
    return { outcome: taken >= 10 ? 'hurt' : 'escaped', rounds: Math.min(rounds, 3), taken, dealt, attackers: attackers.length, why };
  },
  // NPC-NPC ambush: resolved in the sim. The player hears about it later.
  // WHO THEY ARE, NOT ONE ROLL (Steve 2026-12-17: "ver few things in this
  // should be 'dice3 driven"): the target against the ones who came for
  // them, from their own bodies and gear (npcAmbushResolve). It used to be
  // escaped 55 / hurt 25 / killed 20 on one draw, whoever they were.
  simNpcAmbush(plot) {
    const res = this.npcAmbushResolve(plot);
    // A REFUSAL OF DEATH IS ASKED FIRST (2026-12-24): they get up after the
    // leader's people have gone. Said to no one here: Haven has not heard yet.
    if (res.outcome === 'killed' && this.standsAgain(plot.target, { was: ((this.state.village || {}).health || {})[plot.target], cause: 'ambush', blow: true, log: [] })) {
      res.outcome = 'hurt'; res.why = 'left for dead';
    }
    const outcome = res.outcome;
    let line;
    plot.resolution = res;
    plot.sprung = true; plot.active = false; plot.resolved = true; // sim-resolved: the plot is over
    if (outcome === 'killed') {
      // corpse hook (corpses.js) — feature-checked. registerDeath also
      // fires the village grief event, so the death gets talked about.
      try {
        if (this.registerDeath) this.registerDeath({
          kind: 'person', villagerId: plot.target,
          name: this.displayName(plot.target),
          cause: 'ambush', killerId: plot.leader,
          // KILL XP: the ones who saw the killing are the ones who were there
          // (the price in tracks.js harvestKill); witnesses below are the
          // corpse's news path, as before.
          seenBy: (plot.accomplices || []).filter(id => id && id !== plot.target && id !== plot.leader),
          // SELFWIT (journey-succession r258): witnesses() excludes only
          // the bearer — the victim, standing next to the scholar, lands
          // in their own witness list. The combat path excludes the victim
          // via fightWitnesses(excludeVid); the ambush path must do the
          // same, or the dead witness their own death.
          witnesses: this.witnesses ? (this.witnesses(6) || []).filter(id => id !== plot.target) : [],
        });
      } catch (e) {}
      // FALLEN RECORD (journey-social r125): registerDeath makes the
      // corpse + grief + case, but village.fallen is pushed by each death
      // path separately — and this path never pushed it, so ambush-murder
      // victims vanished from the village's own death record while every
      // other death (monster, wild, sickness, wounds, combat, contest)
      // is recorded there. Push here; simNpcAmbush is the only caller
      // of removeVillager('ambushed'), so this cannot double-count.
      try {
        const v = this.state.village; v.fallen = v.fallen || [];
        v.fallen.push({ villagerId: plot.target, day: this.state.scholar.day,
          cause: 'ambush', name: this.fallenName ? this.fallenName(plot.target) : this.displayName(plot.target) });
      } catch (e) {}
      this.removeVillager(plot.target, 'ambushed');
      try { this.recordTrauma('killed'); } catch (e) {}
    }
    if (outcome === 'hurt') {
      try { this.recordGrievance(plot.target, plot.leader, 'ambushed', 60); } catch (e) {}
    }
    // They tried, and that person is still here: it counts as a failed try.
    if (outcome !== 'killed') this.plotStandDown(plot, 'failed');
    // seed the aftermath as a case the player can discover
    const c = this.openCase(plot, outcome === 'killed' ? 'murder' : 'ambush');
    // (cover story is seeded inside openCase — first-mover advantage)
    // the target (if alive) may tell theirs
    if (outcome !== 'killed' && R() < 0.6) this.seedTargetStory(c);
    // the player hears about it 1-2 days later via gossip
    c.playerHeardDay = this.state.scholar.day + 1 + Math.floor(R() * 2);
    this.say(`Days later, you'll hear what happened out past the ridge. For now: nothing. The village keeps its face still.`);
    return { ambush: true, sim: true, outcome, caseId: c.id };
  },
  // DEPARTURES (blind study 1, B3: "12 to 11, nobody said"). Every removal
  // passes here, so Haven's count never drops without a name and a reason
  // on the night (or first light) after. Said as Haven would know it: an
  // ambush victim "did not come back" (the murder is a case the player
  // hears of later), a leaver "left for another village", never where the
  // engine sent them.
  noteDeparture(vid, how, opts) {
    const v = this.state.village;
    if (!v || !vid) return null;
    let name = 'Someone';
    try { name = String(this.displayName ? this.displayName(vid) : vid); } catch (e) { console.warn('[departures] name', e); }
    const dc = this._deathCause && this._deathCause.vid === vid ? this._deathCause : null;
    this._deathCause = null;
    // The bearer's own death is said by the play loop's "who fell" card
    // (playloop.js fallenCard), never again under "Gone from Haven".
    const bearer = vid === this.villagerId;
    const rec = { vid, name, how: how || 'left', day: (this.state.scholar || {}).day || 0, cause: dc ? dc.cause : null, dest: !!(opts && opts.dest), told: bearer ? 'fallen' : null };
    if (bearer) rec.bearer = true;
    // Whether the bearer was at Haven when they went (blind study 2027-01-02):
    // a going the bearer was not there for is told when they come home
    // (departuresHeardHome); one they were there for was seen.
    if (!bearer && !this.bearerOnHavenTile()) rec.away = true;
    v.departed = (v.departed || []).concat([rec]).slice(-40);
    return rec;
  },
  departureText(d) {
    const CAUSE = { combat: 'died in a fight', monster: 'was killed by a beast', hunting: 'died out hunting', thirst: 'died of thirst', starvation: 'died of hunger', sickness: 'died of sickness', contest: 'died in a contest', raid: 'died in a raid', expedition: 'died out on an expedition', injuries: 'died of wounds', 'a stranger': 'was killed by a stranger' };
    const n = d.name;
    switch (d.how) {
      case 'killed': return `${n} ${CAUSE[d.cause] || 'died'}.`;
      case 'ambushed': return `${n} went out and did not come back.`;
      case 'exiled': return `${n} was sent away from Haven.`;
      case 'fled': return `${n} ran from Haven${d.dest ? ' to another village' : ''}.`;
      case 'splinter': return `${n} left with the ones who split away.`;
      case 'driven': return `${n} was driven out of Haven.`;
      case 'taken': return `${n} was taken in by another village.`;
      case 'scattered': return `${n} left Haven for the wild, alone.`;
      case 'relay': return `${n} went on the long road as the relay.`;
      // No spoilers (Steve 2026-10-14, STEVE-ANSWERS.md): before the Table
      // is announced it does not exist for the player, so it is not named.
      case 'tribute': { let pg = null; try { pg = this.progState ? this.progState() : null; } catch (e) { console.warn('[departures] progState', e); }
        return pg && pg.tableAnnounced ? `${n} was given to the Table.` : `${n} left Haven, paid away as tribute.`; }
      default: return `${n} left Haven${d.dest ? ' for another village' : ''}.`;
    }
  },
  // The removals not yet said on a screen, up to day: their lines, oldest
  // first; taken once (surface 'night' or 'dawn').
  departuresTake(day, surface, only) {
    const v = this.state.village || {};
    const d = day == null ? ((this.state.scholar || {}).day || 0) : day;
    // Several who went the same way are one line: the names Haven knows,
    // then a count of the rest ("Mei, Raj and 7 others left Haven for the
    // wild, alone."), never a list of strangers by description.
    const groups = [], byKey = {};
    for (const r of (v.departed || [])) {
      if (r.told || r.day > d) continue;
      if (only && !only(r)) continue;
      // DEATH NEWS (w9 2026-12-25): a death the bearer does not know of is not said yet.
      if (this.bearerKnowsDeath && !this.bearerKnowsDeath(r.vid) && (r.how === 'killed' || r.how === 'ambushed')) continue;
      r.told = surface || 'night';
      // Grouped only when the printed line is the same but for the name.
      const key = this.departureText(Object.assign({}, r, { name: '\u0000' }));
      if (!byKey[key]) { byKey[key] = { r, names: [] }; groups.push(byKey[key]); }
      byKey[key].names.push(String(r.name || 'Someone'));
    }
    return groups.map(gr => {
      if (gr.names.length === 1) return this.departureText(Object.assign({}, gr.r, { name: gr.names[0] }));
      const known = gr.names.filter(n => !/^(A|An|The|Someone)\b/.test(n));
      const shown = known.slice(0, 2), rest = gr.names.length - shown.length;
      const who = !shown.length ? `${gr.names.length} people`
        : rest === 0 ? shown.join(' and ')
        : shown.join(', ') + ` and ${rest === 1 && known.length > 2 ? known[2] : rest + (rest === 1 ? ' other' : ' others')}`;
      const one = this.departureText(Object.assign({}, gr.r, { name: who }));
      return who + one.slice(who.length).replace(/^ was /, ' were ');
    });
  },
  // THE COUNT NEVER DROPS WITHOUT A WORD (blind study 2027-01-02: six
  // players saw Haven go 12 to 11 or 10 on stepping into the hall, and
  // nothing said who). The tile day never showed the play loop's night
  // word (departuresTake). Coming home, Haven tells the bearer who went
  // while they were out and how, as Haven knows it (departureText: a
  // leaver "left Haven for the wild, alone", never where the engine sent
  // them). Deaths keep their own word (corpses.js death news). Says it and
  // returns the lines; once each.
  // bearerOnHavenTile(): the bearer on Haven's own tile (in the hall or on
  // its grounds). Stricter than playerAtHaven, which counts a step off as
  // within earshot: from the next tile the hall's news is not heard (p22
  // was on the marsh one tile off when the count dropped).
  bearerOnHavenTile() {
    const v = this.state.village || {};
    if (!this.map) return true;
    return this.map.px === (v.px ?? 4) && this.map.py === (v.py ?? 4);
  },
  departuresHeardHome() {
    if (this.over) return [];
    const s = this.state.scholar || {};
    if (s.exiled || s.joinedVillage) return [];
    const heard = [];
    const lines = this.departuresTake(null, 'home', r => { const ok = r.away && !r.bearer && r.how !== 'killed' && r.how !== 'ambushed'; if (ok) heard.push(r); return ok; });
    for (const r of heard) { try { if (this.journalNote) this.journalNote('village', 'left', this.departureText(r) + ' (heard on coming home)'); } catch (e) { console.warn('[departures] journal', e); } }
    if (lines.length) {
      const text = 'While you were out: ' + lines.join(' ');
      this.say(text);
      s.goneHeard = { day: s.day || 0, t: s.dayTicks || 0, text };
    }
    return lines;
  },
  removeVillager(vid, how, opts) {
    // PHOENIX (Steve 2026-10-09): a villager holding the clause doesn't die
    // quietly -- the link fires instead of the death. Bypasses: ash-deaths
    // and broken links set _phoenixResolving; dyingLinks marks a death
    // already held by a link (don't re-trigger).
    try {
      if (how === 'killed' && !this._phoenixResolving &&
          !(this.state.village.dyingLinks || {})[vid] &&
          this.npcHasAbility && this.npcHasAbility(vid, 'phoenix_clause')) {
        if (this.phoenixVillagerTrigger(vid)) return;
      }
    } catch (e) {}
    const v = this.state.village;
    // The probes' join log (membership.js joinLogNote): when one who joined leaves, and how. Observation only.
    try { for (const e of (this.state.joinLog || [])) if (e && e.rosterId === vid && e.leftDay == null) { e.leftDay = (this.state.scholar || {}).day || 0; e.leftHow = how || null; } } catch (e) { console.warn('[removeVillager] join log', e && e.message); }
    try { if (this.noteDeparture) this.noteDeparture(vid, how, opts); } catch (e) { console.warn('[departures] note', e); }
    // MENTORSHIP (Steve 2026-10-09): they were learning at your side, and they
    // died on your watch. That's a real social consequence — the village
    // trusted you with them.
    try {
      const wasMentored = v.mentored && v.mentored[vid];
      let inParty = false;
      try { inParty = this.partyMembers ? this.partyMembers().includes(vid) : false; } catch (e) {}
      if (wasMentored && inParty && (how === 'killed' || how === 'ambushed')) {
        const nm = this.displayName ? this.displayName(vid) : vid;
        for (const rid of (v.roster || [])) {
          if (rid === vid) continue;
          v.trust = v.trust || {};
          v.trust[rid] = Math.max(0, ((v.trust[rid] == null) ? 15 : v.trust[rid]) - 8);
        }
        this.say(`${nm} was under your wing — learning, getting sharper — and now they're gone. The village doesn't say it, but you feel the trust go. (Village trust -8.)`);
        try { if (this.recordTrauma) this.recordTrauma('mentee-death'); } catch (e) {}
        try { if (this.journalNote) this.journalNote('village', 'grief', nm + ' died while mentored in your party.'); } catch (e) {}
      }
      if (v.mentored) delete v.mentored[vid];
    } catch (e) {}
    // CRISIS (Steve 2026-10-09): the schism — the village cast one out.
    // This is the one removal choke point, so moot exiles and the freeloader
    // vote-out both land here. Genuine expulsions only: 'killed'/'fled' pass by.
    if (how === 'exiled') {
      try {
        const nm = (() => { try { return this.displayName(vid); } catch (e) { return 'Someone'; } })();
        if (this.fireCrisis) this.fireCrisis('schism', { name: nm });
      } catch (e) {}
    }
    v.roster = (v.roster || []).filter(id => id !== vid);
    // KEPT FOOD (foodStore.js ownStoreOnLeave, 2026-12-16): the dead leave
    // their own store to Haven; anyone who walks away takes theirs.
    try { if (this.ownStoreOnLeave) this.ownStoreOnLeave(vid, how); } catch (eOS) { console.warn('[foodStore] store on leave', eOS); }
    for (const gr of (v.groups || [])) gr.members = (gr.members || []).filter(m => m !== vid);
    v.exiles = v.exiles || [];
    // NO DOUBLE EXILE (break-it social r9 2026-10-09): an accused exiled via a
    // non-moot path then sentenced 'exile' at the moot used to land in
    // v.exiles twice — two walkings-out for one leaving.
    if (how !== 'killed' && !(v.exiles.some(e => e && e.vid === vid))) v.exiles.push({ vid, day: this.state.scholar.day, how: how || 'left' });
    // PHANTOM WITNESS (break-it social r9 2026-10-09): exiled/fled removals
    // kept grid + node positions — the gone counted as witnesses() and
    // combatWitnessReact spoke lines for them ("Mei watches, jaw tight" from
    // someone three nodes away). The 'killed' path already cleared positions;
    // every removal does now.
    try { if (v.positions) delete v.positions[vid]; } catch (e) {}
    try { if (v.nodePos) delete v.nodePos[vid]; } catch (e) {}
    // STALE-SICK (sim-sickstale-b 2026-10-30, findings #1542): the sick
    // record dies with the roster membership — otherwise the next
    // villageSicknessTick deals a damage row to a corpse's health entry
    // (or a departed villager's) before its own cleanup deletes it.
    // Same hygiene family as positions/mentored above. Placed after the
    // phoenix early-return above: a phoenix-saved villager never left,
    // so they keep their record. Exiled/fled leavers lose theirs too:
    // the tick deletes a leaver's record within a day anyway, and no
    // return path reuses the id (membership blocks exiles; arrivals
    // mint new ids), so nothing living depends on it.
    try { if (v.sick) delete v.sick[vid]; } catch (e) {}
    // LEADERSHIP HYGIENE (break-it social r10 2026-10-10): a removed
    // contender's heat, challenge, and alliances die with them. The old code
    // left v.challenge pointing at a ghost — agencyLeadershipTick
    // early-returns while any challenge is set (no new challenges until the
    // ghost's challenge aged out ~8 parts), yield/standGround spoke lines to
    // someone who'd walked out, and askSupport could rally support against
    // stale heat for an exiled contender.
    try {
      if (v.heat) delete v.heat[vid];
      if (v.challenge && v.challenge.cid === vid) v.challenge = null;
      if (v.allies) for (const aid of Object.keys(v.allies)) {
        if (aid === vid || v.allies[aid] === vid) delete v.allies[aid];
      }
    } catch (e) {}
    // DOUBT CLOSURE (detective 2026-10-09e): open doubts about the removed
    // die with them — resolved as UNANSWERED, never silently dropped or
    // left open with no resolution path. Truth module owns the closer;
    // removeVillager is the one removal choke point.
    try { if (this.closeDoubtsForGone) this.closeDoubtsForGone(vid, how); } catch (e) {}
    // GHOST-TRIAL CLOSURE (break-it social r11 2026-10-10): an open or
    // dormant case naming the removed as ACCUSED dies with them — the moot
    // doesn't try the dead. The old code let an accused killed mid-case be
    // convened, voted on, and sentenced (exile, for a corpse). Death only
    // ('killed'/'ambushed'): an EXILED accused is still tried in absentia
    // (r9 design — the fire can condemn someone who's gone). Cases where
    // the removed was the TARGET or the accuser stand — the crime happened;
    // the village can still name it. Same class as doubt closure above.
    try {
      const bs = this.betrayalState ? this.betrayalState() : null;
      const dead = how === 'killed' || how === 'ambushed';
      if (dead) {
        // (journey-succession 2026-10-11): one voice for the dead — close
        // every open case first, then say the line ONCE. The old code said
        // it per case, and a bearer accused twice read the same sentence
        // twice in a row.
        const closed = [];
        for (const c of ((bs && bs.cases) || [])) {
          if ((c.status === 'open' || c.status === 'dormant' || c.status === 'advisory') && (c.accused || []).includes(vid)) {
            c.status = 'resolved'; c.resolution = 'accused_died';
            closed.push(c);
          }
        }
        if (closed.length) {
          const nm = (() => { try { return this.displayName(vid); } catch (e) { return 'They'; } })();
          const caseWord = closed.length > 1 ? 'The cases die' : 'The case dies';
          this.say(`${nm} is gone — the moot doesn't try the dead. ${caseWord} with the accused; the fire remembers the rest.`);
          for (const c of closed) {
            try { this.journalNote && this.journalNote('village', 'trial', `Case against ${nm} closed: the accused is dead.`); } catch (e) {}
          }
        }
      }
    } catch (e) {}
    // GHOST-QUEST CLOSURE (break-it social r9 2026-10-09): a quest anchored to
    // a removed giver completed posthumously — the dead "took" the dandelions
    // and the pantry got paid. The debt dies with the leaving: lapse it aloud.
    try {
      const s = this.state.scholar || {};
      const q = s.activeQuest;
      if (q && q.giver && q.giver === vid) {
        s.activeQuest = null;
        const nm = (() => { try { return this.displayName(vid); } catch (e) { return 'They'; } })();
        this.say(`${nm} is gone${how === 'killed' ? ' — dead' : ''}. The errand dies with them; nobody's waiting on those dandelions now.`);
      }
    } catch (e) {}
    // PROMISE RELEASE (break-it social r9 2026-10-09): a promise to the
    // removed is neither kept nor broken — it's released. Otherwise
    // checkPromises would rot it at 7 days (-15 trust on a ghost) or "keep"
    // it across the fire ("catches your eye" from a corpse).
    try {
      const pr = (this.state.village || {}).promises || {};
      if (pr[vid] && !pr[vid].kept) {
        pr[vid].kept = 'released';
        // r328 (journey-social-life): the favor closes with the promise.
        // Leaving it 'promised' made a zombie obligation — seed 45885,
        // Thabo ambushed with a promised forage_help, the outing seek
        // attempted the dead partner 46 dawns. Mantle handoff already
        // reverts its favors (ledger.js); removal moots (the creditor
        // is gone, nobody can re-ask).
        try {
          const fav = ((this.state.village || {}).favorLedger || {})[vid];
          if (fav && fav.id === pr[vid].favorId && fav.state === 'promised') fav.state = 'moot';
        } catch (e2) {}
        const nm = (() => { try { return this.displayName(vid); } catch (e) { return 'They'; } })();
        this.say(`The promise you made ${nm} isn't broken — it's just unkeepable now. You carry that differently.`);
      }
    } catch (e) {}
    // DEAD IS DEAD (2026-10-08): 'killed' removals must mark the villager
    // record — vpOf(vid).dead is read by game code (party skips, System
    // fragments, record filters) and must not lie about a corpse.
    // WEIRDNESS HUNT (2026-10-10): 'ambushed' is also a death
    // (simNpcAmbush registers the death, then removes) — the old
    // killed-only check left ambush victims reading as alive.
    if (how === 'killed' || how === 'ambushed') {
      try {
        const rec = (this.data.villagers || []).find(x => x.id === vid)
          || (this.data.background_survivors || []).find(x => x.id === vid);
        if (rec) rec.dead = true;
      } catch (e) {}
      // DEATH CLEANUP (sim-deathcleanup-b, 2026-11-17): the plan dies
      // with the villager — delete their entry and strike them from
      // every living holder's party. Placed here, after the phoenix
      // early-return above: a held (phoenix) death keeps its plan.
      // winPlanOnVillagerDeath is total by construction; the typeof
      // guard covers saves loaded before it existed.
      if (typeof this.winPlanOnVillagerDeath === 'function') this.winPlanOnVillagerDeath(vid);
    } else {
      // NON-DEATH REMOVAL CLEANUP (sim-nondeathplan-b, 2026-11-17):
      // a villager who leaves alive — fled, splinter, exiled,
      // tribute, relay — is gone the same as a dead one for plan
      // purposes: their plan dies with their leaving, and they leave
      // every living holder's party. Same non-creating read as the
      // death method: never ignites the plan system in a sleeping
      // village. winPlanOnVillagerLeave is total by construction;
      // the typeof guard covers saves loaded before it existed.
      if (typeof this.winPlanOnVillagerLeave === 'function') this.winPlanOnVillagerLeave(vid);
    }
  },

  // ---------- 6. AFTERMATH ----------
  ambushAftermath(plot, outcome) {
    // the plot is OVER: mark it resolved and clear the confrontation state.
    // (Leaving resolved=false / state='confront' was stale state after a
    // transition — any future "open plots" query would misfire on it.)
    plot.outcome = outcome; plot.resolved = true; plot.state = 'aftermath';
    this.plotStandDown(plot, 'failed');
    const s = this.state.scholar;
    // end any ambush conversation
    try {
      const c = this.convoGet(plot.leader);
      if (c.thread === 'ambush') { c.thread = null; c.ambushPlot = null; }
    } catch (e) {}
    if (outcome === 'knocked_out') {
      // they take some of your things and leave you
      this.say(`Darkness, then dirt. You wake up lighter — pack rifled — and hurting. But alive. They couldn't finish it.`);
      const hpBefore = s.health == null ? 100 : s.health;
      this.addHealth(-10, { rng: R, scene: 'ambush', minHealth: 1 });
      const damage = Math.max(0, hpBefore - s.health);
      plot.woundsTaken = (plot.woundsTaken || 0) + damage;
      try { this.addTrauma(18); } catch (e) {}
    }
    if (outcome === 'talked_down') {
      // nobody bled — but the village still hears about the plot, and the
      // talk-down itself is evidence: they backed off when confronted.
      this.say(`You walk back to Haven with all of them, at a distance, in silence. Alive — and nobody's hands are clean, least of all theirs.`);
      try { this.addTrauma(6); } catch (e) {}
    }
    // MEM-WIRE (blitz-deadchecks 2026-10-13): a villager ambushing the
    // scholar is the game's real betrayal and the real "picking fights."
    // behaviorCheck reads both — 'betrayed' against a claimed
    // belong/heal goal, 'fight' against a claimed survive goal.
    // Outcome-independent: they lured you out regardless of how it ended.
    try {
      this.remember(plot.leader, 'betrayed', 'ambushed you on the trail');
      this.remember(plot.leader, 'fight', 'came at you with steel drawn');
    } catch (e2) {}
    const c = this.openCase(plot, 'ambush');
    if (outcome === 'talked_down') {
      c.talkedDown = true;
      try {
        this.notePlayerEvidence && this.notePlayerEvidence(c, 'Talked them down at the site — they backed off when confronted.');
        this.moveBelief(c, -6, 'the target talked them down, unharmed');
      } catch (e) {}
    }
    // THEIR story gets out first — first-mover advantage (seeded in openCase)
    // witnesses: who saw you leave together
    try {
      const wit = this.witnesses(6) || [];
      plot.witnesses = wit.filter(id => id !== plot.leader && !plot.accomplices.includes(id)).slice(0, 3);
    } catch (e) { plot.witnesses = []; }
    this.say(`Back at Haven, the story is already moving without you. ${(() => {
      const n = [plot.leader, ...((plot.accomplices || []).filter(Boolean))].filter(Boolean).length;
      return n <= 1 ? 'One voice' : n === 2 ? 'Two voices' : n === 3 ? 'Three voices' : `${n} voices`;
    })()}, one story, rehearsed on the walk back.`);
    // CLOSING LINE (Steve 2026-10-08): the aftermath branch in convoTurn
    // renders res.line as narration. Each outcome gets its own closing beat —
    // the old single fallback ("You get out. Breathing hard, alive.") was an
    // escape line that also landed on talk-downs, knockouts, and fights won.
    const closingLine = {
      escaped: `You get out. Breathing hard, alive.`,
      talked_down: `You talked them down. Now you have to live next to them.`,
      fought_off: `Down, not dead. And the whole village is about to hear about it.`,
      knocked_out: `Lighter, hurting, alive. And owed an answer.`,
    }[outcome] || `You get out. Breathing hard, alive.`;
    return { aftermath: true, caseId: c.id, outcome, line: closingLine };
  },
  // judgedRecord(): every case the moot has judged, by act and by accused.
  judgedRecord() {
    const bs = this.betrayalState();
    const j = bs.judged || (bs.judged = { acts: {}, accused: {} });
    j.acts = j.acts || {}; j.accused = j.accused || {};
    return j;
  },
  // recordJudged(c, verdict): written once per case at its verdict.
  recordJudged(c, verdict) {
    try {
      if (!c || c.judgedAs) return;
      c.judgedAs = verdict;
      const j = this.judgedRecord();
      const day = (this.state.scholar || {}).day || 0;
      if (c.plotId) j.acts[c.plotId] = { caseId: c.id, verdict, day, charge: c.charge };
      for (const a of (c.accused || [])) {
        (j.accused[a] = j.accused[a] || []).push({ caseId: c.id, act: c.plotId || null, charge: c.charge, target: c.target, verdict, day });
      }
    } catch (e) { console.warn('[moot] judged record', e); }
  },
  // priorJudged(accused, target, charge): earlier judged cases against this
  // person over violence (or the same charge) to the same target.
  priorJudged(accused, target, charge) {
    const cls = (ch) => (ch === 'murder' || ch === 'assault' || ch === 'ambush' || ch === 'cannibalism') ? 'violence' : ch;
    try {
      const list = ((this.betrayalState().judged || {}).accused || {})[accused] || [];
      return list.filter(r => r.target === target && cls(r.charge) === cls(charge)).length;
    } catch (e) { console.warn('[moot] prior judged', e); return 0; }
  },
  openCase(plot, charge) {
    const bs = this.betrayalState();
    // ONE ACT, ONE JUDGMENT: an act the moot already judged does not come
    // back to the fire unless someone brings new evidence (plot.newEvidence).
    try {
      const done = plot && plot.id && ((bs.judged || {}).acts || {})[plot.id];
      if (done && !plot.newEvidence) {
        const prev = (bs.cases || []).find(x => x.id === done.caseId);
        if (prev) return prev;
      }
    } catch (e) { console.warn('[moot] act guard', e); }
    const id = 'case_' + (++bs.seq);
    // Only talked of, not done: the one who told you is not in the dock.
    const planned = charge === 'plot';
    const accused = [plot.leader, ...plot.accomplices].filter(a => !(planned && a === plot.weakest));
    const c = {
      id, plotId: plot.id, charge, day: this.state.scholar.day,
      accused, target: plot.target, weakest: planned ? null : plot.weakest,
      belief: {}, evidence: [], bribes: [], exposedBribes: [],
      inconsistencies: [], status: 'open', flipped: null,
      playerRole: this.isPlayer(plot.target) ? 'target' : (this.isPlayer(accused[0]) || accused.some(a => this.isPlayer(a)) ? 'accused' : 'bystander'),
    };
    // did the player witness it?
    try {
      if ((plot.witnesses || []).includes(this.villagerId)) c.playerRole = 'witness';
    } catch (e) {}
    bs.cases.push(c);
    this.initBelief(c);
    // the accused's cover story + plantable inconsistencies are part of the
    // case itself — every case opens with them, no matter which path opened
    // it (natural aftermath, accusation, or debug scenario). Without this,
    // pressing accomplices and site examination have nothing to find.
    try { this.seedCoverStory(c, false); } catch (e) {}
    return c;
  },
  getCase(id) { return (this.betrayalState().cases || []).find(c => c.id === id); },
  // belief: -100 (believes the accused's enemies / the target) .. +100 (believes the accused)
  initBelief(c) {
    const v = this.state.village;
    const plot = (this.betrayalState().plots || []).find(p => p.id === c.plotId) || {};
    // PRIOR CONVICTIONS (crisis leg r29): the dock's worst record sets the
    // tone — a weregilded plotter accused again doesn't get the clean -20
    // start. Same countPriorConvictions as the player lane.
    let worstRecord = 0;
    try {
      for (const a of (c.accused || [])) {
        if (this.isPlayer(a)) continue;
        const n = this.countPriorConvictions ? this.countPriorConvictions(a, c.charge) : 0;
        if (n > worstRecord) worstRecord = n;
      }
    } catch (e) { console.warn('[justice] prior convictions', e); }
    // THE MOOT REMEMBERS: each earlier judged case against one of the
    // accused over violence to this same person is a pattern the room knows.
    let pattern = 0;
    try { for (const a of (c.accused || [])) pattern = Math.max(pattern, this.priorJudged(a, c.target, c.charge)); } catch (e) { console.warn('[moot] pattern', e); }
    if (pattern > 0) c.evidence.push({ day: this.state.scholar.day, text: 'before the fire over ' + this.disp(c.target) + ' ' + pattern + ' time' + (pattern > 1 ? 's' : '') + ' already', delta: -MOOT_PATTERN * pattern });
    for (const vid of this.npcIds()) {
      if (c.accused.includes(vid)) { c.belief[vid] = 90; continue; }
      let b = 25; // first-mover: their story landed first
      const t = ((v.trust || {})[vid]) || 10;
      // relationship-weighted credibility
      if (this.isPlayer(c.target)) b -= (t - 25) * 0.8;
      else b -= (this.pairAffinity(vid, c.target) * 0.8);
      for (const a of c.accused) b += this.pairAffinity(vid, a) * 0.5;
      b -= worstRecord * 15; // convicted and still doing it
      b -= pattern * MOOT_PATTERN; // before the fire for this person already
      c.belief[vid] = clamp(Math.round(b), -100, 100);
    }
  },
  avgBelief(c) {
    const vals = this.npcIds().filter(id => !c.accused.includes(id)).map(id => c.belief[id] || 0);
    if (!vals.length) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  },
  moveBelief(c, delta, why) {
    for (const vid of this.npcIds()) {
      if (c.accused.includes(vid)) continue;
      c.belief[vid] = clamp((c.belief[vid] || 0) + delta, -100, 100);
    }
    if (why) c.evidence.push({ day: this.state.scholar.day, text: why, delta });
  },
  // cover stories the accused tell
  seedCoverStory(c, simHeard) {
    // idempotent: the case seeds its cover once (see openCase). Re-seeding
    // would clobber found inconsistencies mid-investigation.
    if (c.coverSeeded) return;
    c.coverSeeded = true;
    const plot = (this.betrayalState().plots || []).find(p => p.id === c.plotId) || {};
    const tname = this.disp(c.target);
    if (c.charge === 'plot') {
      // nothing happened out there, so there is no ground to read
      c.coverStory = 'It was talk. People say things at a fire.';
      c.inconsistencies = [];
      return;
    }
    const stories = [
      { text: `${tname} came at us out there. We defended ourselves.`, dims: { trustworthy: -10, brave: 4 } },
      { text: `It was already happening when we got there — something in the trees. We ran.`, dims: { trustworthy: -6 } },
      { text: `${tname} went strange. Talking wild. We tried to calm them down.`, dims: { trustworthy: -12, honest: -4 } },
    ];
    const st = pick(stories);
    c.coverStory = st.text;
    // plant the inconsistencies the detective work will find. Attribute them
    // to REAL people: plots with fewer than 2 accomplices used to plant
    // claims[undefined] (accomplices[1] on a 2-person plot), leaving an
    // inconsistency no pressing could ever catch. A solo plotter contradicts
    // their OWN first telling — selfContra.
    const accs = [plot.leader, ...((plot.accomplices || []).filter(Boolean))].filter(Boolean);
    const a1 = accs[1] || accs[0], a2 = accs[2] || accs[1] || accs[0];
    const mkInc = (field, first, second, alt) => alt === accs[0]
      ? { field, claims: { [accs[0]]: first }, altClaim: second, selfContra: true, found: false }
      : { field, claims: { [accs[0]]: first, [alt]: second }, found: false };
    c.inconsistencies = [
      mkInc('time', 'dusk', 'full dark', a1),
      mkInc('place', 'the creek', 'near the ridge', a2),
    ];
    try {
      // BREAK-IT (social r7 2026-10-09): the cover story is third-party WORDS
      // about the target — rep only, never trust (r6 canon). The old
      // seed-time applyRep drifted the target's trust -3..-8 from a story the
      // plotters told. The who-dim marks the NPC subject so propagation
      // routes to their record (r6 KILL-2 pattern); when the TARGET is the
      // player the dims already route to listeners' view of the player, so
      // no who-dim is needed — only the trust silence.
      const targetIsPlayer = this.isPlayer(c.target);
      const targetId = targetIsPlayer ? this.villagerId : c.target;
      const dims = targetIsPlayer ? Object.assign({}, st.dims) : Object.assign({ who: targetId }, st.dims);
      this.seedGossip('ambush_cover_' + c.id, dims, [plot.leader, ...plot.accomplices], true);
      // their version names the target as the problem
      this.applyRep(targetId, st.dims, 0.8, true);
    } catch (e) {}
  },
  seedTargetStory(c) {
    // the target's version, when they get to tell it
    // BREAK-IT (social r7 2026-10-09): trust-silent (noTrust). The old seed
    // had no who-dim and no noTrust, so the target telling their side raised
    // every listener's TRUST of the player (+3/hop) — the r6 KILL-1
    // positive-words trust farm class. The who-dim marks an NPC subject (r6
    // KILL-2 pattern); when the target is the player the dims already route
    // to listeners' view of the player, so only the trust silence is added.
    try {
      const targetIsPlayer = this.isPlayer(c.target);
      const targetId = targetIsPlayer ? this.villagerId : c.target;
      const dims = targetIsPlayer
        ? { trustworthy: 6, honest: 6 }
        : { who: targetId, trustworthy: 6, honest: 6 };
      this.seedGossip('ambush_target_' + c.id, dims, [targetId], true);
    } catch (e) {}
    this.moveBelief(c, -8, 'the target told their version');
  },

  // ----- player tools -----
  // (a) evidence: show your wounds
  showWounds(caseId) {
    const c = this.getCase(caseId); if (!c) return null;
    const plot = (this.betrayalState().plots || []).find(p => p.id === c.plotId) || {};
    const w = plot.woundsTaken || 0;
    if (!this.isPlayer(c.target) || w <= 0) { this.say(`You have no wounds to show. That weakens everything.`); return null; }
    this.say(`You show them. The bruises, the cuts. "Does this look like I started it?" Silence does the rest.`);
    this.moveBelief(c, -15, 'showed wounds');
    try { this.addDoubt(plot.leader, 'observation', `Their story doesn't explain your wounds.`, [], { caseId: c.id }); } catch (e) {}
    return true;
  },
  // (b) evidence: revisit the site
  examineAmbushSite(caseId) {
    const c = this.getCase(caseId); if (!c || c.siteExamined) return null;
    c.siteExamined = true;
    try { this.tickAction(32); } catch (e) {}
    const plot = (this.betrayalState().plots || []).find(p => p.id === c.plotId) || {};
    const dropper = pick(plot.accomplices || []);
    // count the feet honestly — plots run 1 to 3 attackers, never "three" by law
    const nfeet = [plot.leader, ...((plot.accomplices || []).filter(Boolean))].filter(Boolean).length;
    const feet = nfeet <= 1 ? 'One set of feet' : nfeet === 2 ? 'Two sets of feet' : nfeet === 3 ? 'Three sets of feet' : `${nfeet} sets of feet`;
    this.say(`The ground out there is churned. ${feet} circling one. And something dropped in the scuffle — ${dropper ? this.whoTag(dropper) + '\'s, by the look of it.' : 'a strip of cloth.'} The earth keeps better records than people.`);
    this.moveBelief(c, -10, `site evidence: ${nfeet} on one, dropped belongings`);
    return true;
  },
  // (c) witnesses: name who saw you leave together
  nameWitnesses(caseId) {
    const c = this.getCase(caseId); if (!c || c.witnessesNamed) return null;
    const plot = (this.betrayalState().plots || []).find(p => p.id === c.plotId) || {};
    c.witnessesNamed = true;
    const wits = plot.witnesses || [];
    // role-aware: "you" only when YOU were the target who walked out
    const you = this.isPlayer(c.target);
    const tname = you ? 'you' : this.disp(c.target);
    if (!wits.length) {
      // WITNESS-LINE RETURN (journey-crisis r262, blemish 1): the caller
      // (betrayalTurn 'witnesses') speaks this line into the conversation
      // transcript — returning null left it speaking the fixed label
      // 'Names, named.' while the honest answer lived only in sayLines.
      const l = `No one saw ${tname} leave. Just trees.`;
      this.say(l); return l;
    }
    // count the walk honestly — the party was the plotters plus the target
    const nwalk = (c.accused || []).length + 1;
    const all = nwalk <= 2 ? 'both of you' : nwalk === 3 ? 'all three of you' : nwalk === 4 ? 'all four of you' : `all ${nwalk} of you`;
    const walked = you ? `saw you walk out together — ${all}, friendly as anything`
      : `saw ${tname} walk out with them — friendly as anything`;
    const wline = `${this.capFirst(wits.map(w => this.whoTag(w)).join(', '))} ${walked}. That much, at least, nobody can rehearse away.`;
    this.say(wline);
    this.moveBelief(c, -8 * Math.min(2, wits.length), 'witnesses saw them leave together');
    return wline;
  },
  // (d) interrogate separately: catch the planted inconsistencies
  pressAccomplice(caseId, vid) {
    const c = this.getCase(caseId); if (!c) return null;
    if (!c.accused.includes(vid)) { this.say(`They weren't there.`); return null; }
    const inc = (c.inconsistencies || []).find(i => !i.found && i.claims[vid]);
    if (!inc) {
      // EXHAUSTED PRESS (Steve 2026-10-06): rotate the fallback — never the
      // same line twice in a row. The story holding is still information.
      // PRESSED DRY (journey-succession r9 2026-10-12): the press choice
      // used to stay offered forever past this point, cycling into
      // sayLine's repeat-filter deflections ("...Sorry, lost my train of
      // thought.") — a dead choice, a filler loop, transcript-verified.
      // Two dry presses of the designed "story holds" content, then
      // silence here; betrayalTurn lands the terminal line and
      // betrayalChoices stops offering the press.
      c.pressDry = c.pressDry || {};
      c.pressDry[vid] = (c.pressDry[vid] || 0) + 1;
      if (c.pressDry[vid] >= 2) return 'dry';
      this.say(this.convoPickCycle(vid, 'pressheld', [
        'Their story holds — this time. The rehearsed parts are smooth.',
        'You walk it back again, slower. Nothing shifts. That, too, is an answer.',
        'They tell it the same way twice. Either it\'s true, or it\'s been rehearsed a lot.',
        'No crack this time. You watch their hands instead of their words. Steady.',
        'You press; they don\'t bend. It tells you something anyway.',
      ]));
      return null;
    }
    inc.found = true;
    // a fresh crack re-arms the press — the dry count was about the old
    // story, not this one (journey-succession r9 2026-10-12)
    try { if (c.pressDry) delete c.pressDry[vid]; } catch (e) {}
    const other = c.accused.find(a => a !== vid && inc.claims[a]);
    let line;
    if (inc.selfContra) {
      line = `"Walk me through it again. Slowly." ${this.whoTag(vid)} says ${inc.claims[vid]}. But the first telling was ${inc.altClaim}. Same mouth, different story. Somebody's lying.`;
    } else {
      line = `"Walk me through it again. Slowly." ${this.whoTag(vid)} says ${inc.claims[vid]}. But ${other ? this.whoTag(other) + ' said ' + inc.claims[other] + '.' : 'that\'s not what the ground says.'} Somebody's lying.`;
    }
    this.say(line);
    try {
      this.addDoubt(vid, 'contradiction', inc.selfContra
        ? `${this.displayName(vid)} contradicted their own first telling about the ${inc.field} (${inc.claims[vid]} vs ${inc.altClaim}).`
        : `${this.displayName(vid)} said ${inc.claims[vid]} about the ${inc.field}; the others said otherwise.`,
        [], { caseId: c.id });
    } catch (e) {}
    this.moveBelief(c, -12, `caught inconsistency (${inc.field})`);
    return true;
  },
  // (e) TURN THE WEAKEST — prisoner's dilemma
  approachWeakest(caseId, offerLeniency) {
    const c = this.getCase(caseId); if (!c || c.flipped) return null;
    const w = c.weakest;
    if (!w) return null;
    const name = this.whoTag(w);
    let chance = 0.25;
    try { chance += (this.getDoubts(w, true) || []).length * 0.2; } catch (e) {}
    const t = ((this.state.village.trust || {})[w]) || 10;
    chance += (t - 20) * 0.008;
    if (offerLeniency) chance += 0.2;
    this.say(`Alone with ${name}. "Whoever talks first gets leniency. That's the offer. It expires when I walk away."`);
    if (R() < chance) {
      c.flipped = w;
      this.say(`${this.capFirst(name)} breaks. All of it — whose idea, what they planned, what they told the village after. The rehearsed story comes apart like wet paper.`);
      try { this.addDoubt(c.accused.find(a => a !== w) || w, 'contradiction', `${name} confessed and named the others.`, [], { caseId: c.id }); } catch (e) {}
      this.moveBelief(c, -45, 'the weakest talked');
      return true;
    }
    this.say(`${this.capFirst(name)} stares at the ground. "I can't." Maybe later. Maybe never. The offer stands — for now.`);
    return false;
  },
  // (f) say nothing
  letItLie(caseId) {
    const c = this.getCase(caseId); if (!c) return null;
    c.status = 'dormant';
    this.say(`You say nothing. Watch your back instead. The village will remember that you didn't fight it — and so will they.`);
    // cold war: trust bleeds, re-arm more likely
    const t = this.state.village.trust || {};
    for (const a of c.accused) t[a] = Math.max(0, ((t[a]) || 10) - 15);
    const bs = this.betrayalState();
    bs.coldWar = (bs.coldWar || 0) + 1;
    return true;
  },

  // ---------- 7. THE TRIAL ----------
  // NOT deterministic. Attendance varies, mood shifts, factions pull, noise happens.
  // Justice can be bought — by anyone — and bribery can detonate.
  callMoot(caseId, byId) {
    const c = this.getCase(caseId); if (!c) return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    // IDEMPOTENT (break-it social r11 2026-10-10): the moot is already in
    // session (trial tallied, possibly awaiting the player's vote) — don't
    // re-convene it. playerCaseTick fired this every day for an open case
    // whose vote was pending, re-announcing the moot, burning tickAction(48)
    // per day, and re-randomizing the trial under the player's feet.
    if (c.trial) return null;
    if (c.status === 'dormant') c.status = 'open'; // called for, it is before the fire again
    if (!this.caseHeard(c)) return null; // nobody is tried who hasn't heard it: not them, and not you
    const caller = byId || this.villagerId;
    c.mootCaller = caller;
    if (this.isPlayer(caller)) {
      // PLAYER-CONVENED (Steve 2026-10-08): the moot is yours — tallyVotes
      // must always include your vote (see tallyVotes).
      c.playerConvened = true;
    }
    // post-System: the moot is BROADCAST. Countdown energy, the galaxy watching.
    // GRAMMAR (journey-social 2026-10-12 r8): whoTag returns 'you' for the
    // player — "YOU stands accused" was wrong. The broadcast gets the right
    // verb for the second person.
    // MOOT-NAMING (journey-social r32 2026-10-20): the trial judges ALL the
    // accused (sentenceCase/resolveCase apply to every accused), so the
    // broadcast names all of them. Before this, only accused[0] aired — the
    // r30 case_11 class (Miguel, Aroha, Ursula accused; only "MIGUEL stands
    // accused" broadcast) left accomplices judged unnamed.
    if (this.state.systemArrived) {
      const tags = (c.accused || []).map(a => { try { return this.whoTag(a); } catch (e) { return 'someone'; } });
      const named = tags.map((t, i) => this.isPlayer(c.accused[i]) ? 'YOU' : String(t).toUpperCase());
      let standsLine;
      if (named.length > 1) {
        standsLine = `${named.slice(0, -1).join(', ')} AND ${named[named.length - 1]} stand accused`;
      } else if (this.isPlayer(c.accused[0])) {
        standsLine = 'YOU stand accused';
      } else {
        standsLine = `${named[0]} stands accused`;
      }
      this.sysSay(`🔴 LIVE! THE MOOT! The fire's built HIGH and the whole GALAXY is watching!`);
      this.sysSay(`TONIGHT: ${standsLine} — ${this.chargeLine(c.charge).toUpperCase()}! The gamblers are FRENZIED! Place your bets, place your bets!`);
    }
    if (this.isPlayer(caller)) {
      // HONESTY (break-it social 2026-10-08): the engine seats ~88% of
      // voters (tallyVotes) — the old line promised "everyone comes".
      this.say(`You call a moot. The fire gets built up. Word travels fast — almost everyone at home comes, even the ones who'd rather not.`);
    } else {
      const n = (() => { try { return this.whoTag(caller); } catch (e) { return 'Someone'; } })();
      this.say(`${this.capFirst(n)} calls the moot. The fire gets built up — word travels fast, and almost everyone at home comes.`);
    }
    // DRAMA (Steve 2026-10-07, C1): the moot is a spectacle — fire pulse + banner
    try {
      const callerName = this.isPlayer(caller) ? 'You' : (() => { try { return this.whoTag(caller); } catch (e) { return 'Someone'; } })();
      this.drama('social', { type: 'moot', caller: callerName });
    } catch (e) {}
    this.mootSit(c, MOOT_TICKS);
    return this.conductTrial(c);
  },
  // mootSit(c, ticks): the people come to the fire, and the time the moot
  // takes passes once (w16 2026-12-24, the lead's call). Whoever is home when
  // it is called stays for it: nobody hears the call, sets off for work and is
  // missing from the count. Whoever gets home before the count sits down too.
  // They give up that work: held, they neither leave, do their chores nor work
  // an ask (mootHolds, read by game.js isEngaged and resolveAssignments).
  // Whoever is not there when it is counted is not counted.
  mootSit(c, ticks) {
    const here = () => ((this.state.village || {}).roster || []).filter(id => !this.isPlayer(id) && this.mootAttends(id));
    const called = here();
    this._mootSitting = { day: this.state.scholar.day };
    try { this.tickAction(ticks); }
    catch (e) { console.warn('[moot] sitting', e); }
    finally { this._mootSitting = null; }
    c.mootHere = here();
    c.wentOut = this.mootWentOut(c);
    c.mootLate = c.mootHere.filter(id => !called.includes(id));
  },
  // mootWentOut(c): whether they had been told is said at the fire, by whoever
  // told them. Nobody there to say it, and it weighs nothing.
  mootWentOut(c) { return (c.accused || []).filter(id => this.caseWentOut(c, id) && c.mootHere.includes(c.told[id].by)); },
  // mootWithoutYou(c, caller): you were told, and you are out as it is called.
  // Haven tries you as it tries anyone who is out. Nothing of it reaches you
  // there, and none of your day goes into it. How it went waits (mootWordWait).
  mootWithoutYou(c, caller) {
    c.mootAbsent = true; c.mootCaller = caller; c.mootLate = [];
    c.mootHere = ((this.state.village || {}).roster || []).filter(id => !this.isPlayer(id) && this.mootAttends(id));
    c.wentOut = this.mootWentOut(c);
    return this.mootQuiet(['say', 'sysSay', 'drama', 'audioEvent', 'journalNote'], () => this.conductTrial(c));
  },
  // mootQuiet(which, what): it happens, and none of `which` is said or shown.
  mootQuiet(which, what) {
    const kept = {};
    for (const k of which) { kept[k] = this[k]; this[k] = () => {}; }
    try { return what(); }
    finally { Object.assign(this, kept); }
  },
  // mootHolds(vid): home while a moot sits (until the day turns). Whoever is
  // too hurt to sit at it (mootAttends) does not set off for work either.
  mootHolds(vid) {
    const m = this._mootSitting;
    return !!m && m.day === this.state.scholar.day && !this.isPlayer(vid) && this.mootHome(vid);
  },
  // mootPresent(c, id): counted at this moot: at the fire when it was counted.
  // A trial nobody was called to is counted on who is home now.
  mootPresent(c, id) {
    return c && c.mootHere ? c.mootHere.includes(id) : this.mootAttends(id);
  },
  // TOLD (w16 2026-12-26, the lead's design). A villager named in an open case
  // knows it once somebody at Haven says it to them: at the fire, or as they
  // come home. Of those there, the one they are closest to does. Off Haven
  // nobody can. You know they were told if you were there, or when it is said
  // at the moot; never otherwise.
  caseWordTick() {
    const v = this.state.village || {}, roster = v.roster || [];
    for (const c of ((v.betrayal || {}).cases || [])) {
      if (c.status !== 'open' || c.trial) continue;
      for (const vid of (c.accused || [])) {
        if (this.isPlayer(vid)) { this.casePlayerHears(c); continue; }
        if ((c.told || {})[vid] || !roster.includes(vid) || !this.mootHome(vid)) continue;
        const here = roster.filter(id => !this.isPlayer(id) && !c.accused.includes(id) && this.mootAttends(id));
        if (!here.length) continue;
        const by = here.reduce((a, b) => (this.pairAffinity(b, vid) > this.pairAffinity(a, vid) ? b : a)), seen = this.mootAttends(this.villagerId);
        (c.told = c.told || {})[vid] = { at: this.caseClock(), by, seen, stays: this.caseStands(c, vid) };
        if (seen) this.say(`${this.capFirst(this.disp(by))} takes ${this.disp(vid)} aside. They hear that ${this.caseMatter(c)} is going to the fire, and that they're named.`);
        try { if (this.tele) this.tele('case_told', { vid, by, caseId: c.id, stays: c.told[vid].stays }); } catch (e) { console.warn('[moot] told tele', e); }
      }
    }
  },
  // casePlayerHears(c): you hear it the way a villager does. Out when somebody
  // stood up and named you, you know nothing of it until you are home and one
  // of those there, the one you are closest to, says so.
  casePlayerHears(c) {
    const me = this.villagerId, roster = (this.state.village || {}).roster || [];
    if ((c.told || {})[me] || c.knownToPlayer !== false || !this.mootAttends(me)) return;
    const here = roster.filter(id => !this.isPlayer(id) && !c.accused.includes(id) && this.mootAttends(id));
    if (!here.length) return;
    const by = here.reduce((a, b) => (this.pairAffinity(b, me) > this.pairAffinity(a, me) ? b : a)), left = (c.mootIn || 2) - (this.state.scholar.day - c.day);
    const when = left > 0 ? `The moot is in ${this.pluralize(left, 'day')}.` : 'The moot could be called any night now.';
    c.knownToPlayer = true;
    (c.told = c.told || {})[me] = { at: this.caseClock(), by, seen: true };
    const mine = by === c.accuser;
    this.say(`${this.capFirst(this.disp(by))} comes to meet you. "${mine ? 'I stood up' : `${this.capFirst(this.disp(c.accuser))} stood up`} at the fire while you were out, and it was you ${mine ? 'I' : 'they'} named. ${this.chargeLine(c.charge)}." ${when} ${CASE_WONT_WAIT}`);
    this.casePlayerFile(c, `Told you stand accused of ${c.charge} by ${this.displayName(c.accuser)}. ${when}`);
  },
  casePlayerFile(c, note) {
    if (this.state.systemArrived) this.state.scholar.caseDossierOffer = c.id;
    try { if (this.journalNote) this.journalNote('village', 'trial', note); } catch (e) { console.warn('[moot] accused note', e); }
  },
  // caseUntold(c): named, one of Haven, and nobody has told them. The moot
  // waits for that, as it waits for you: they can't choose to be there for
  // something they never heard of. Told, and out all the same, they are tried
  // without being there.
  caseUntold(c) {
    const roster = (this.state.village || {}).roster || [];
    return ((c && c.accused) || []).filter(id => !this.isPlayer(id) && roster.includes(id) && !(c.told || {})[id]);
  },
  // caseHeard(c): everyone named in it has been told. Whoever is home and
  // hasn't been is told now, by somebody who is there.
  caseHeard(c) {
    if (this.caseUntold(c).length) this.caseWordTick();
    return !this.caseUntold(c).length;
  },
  caseClock() { return this.state.scholar.day * 4 + (this.dayPart || 0); },
  // caseStands(c, vid): told, will they be there for it? Who they are decides,
  // from what they know: their nerve, what they did, how they get on with
  // everyone at Haven, and who would stand by them. Not what anybody believes
  // of the case, which they can't know. No roll. Nothing shows which it was:
  // someone who did nothing can stay away too.
  caseStands(c, vid) {
    const others = ((this.state.village || {}).roster || []).filter(id => id !== vid && !this.isPlayer(id) && !c.accused.includes(id));
    const ties = others.map(id => this.pairAffinity(id, vid)), room = ties.length ? ties.reduce((a, b) => a + b, 0) / ties.length : 0;
    const plot = (this.betrayalState().plots || []).find(p => p.id === c.plotId), did = !!plot && [plot.leader, ...(plot.accomplices || [])].includes(vid);
    const lean = (CASE_NERVE[this.npcTemper ? this.npcTemper(vid) : ''] || 0) + clamp(room, -20, 20) + 5 * Math.min(3, ties.filter(t => t >= 25).length) - (did ? 15 : 0);
    return lean >= 0;
  },
  // caseHolds(vid): they were told and mean to be there, so they take no trip
  // of their own until it is heard. Two days past when it should have been
  // called they stop waiting and go back to work.
  caseHolds(vid) {
    const day = this.state.scholar.day;
    return (((this.state.village || {}).betrayal || {}).cases || []).some(c => c.status === 'open' && !c.trial && ((c.told || {})[vid] || {}).stays && day - (c.day || 0) < (c.mootIn || 3) + 2);
  },
  // caseWentOut(c, vid): they knew, they chose not to wait for it, and they are
  // out on a trip of their own that began after they heard. Sent out, fetching
  // water or after medicine is not that; nor is somebody who gave up waiting.
  caseWentOut(c, vid) {
    const told = (c.told || {})[vid], away = ((this.state.village || {}).away || {})[vid];
    if (this.isPlayer(vid)) return !!(told && c.mootAbsent);
    if (!told || told.stays || !away || away.asked || ['water', 'medsupply'].includes(away.purpose)) return false;
    return (away.sinceDay || 0) * 4 + (away.sincePart || 0) >= told.at;
  },
  // wentOutLean(c, voter): what it is worth to this voter, through their own
  // temper and what they are to that person. A friend makes nothing of it.
  wentOutLean(c, voter) {
    const t = this.npcTemper ? this.npcTemper(voter) : null, hard = ['prickly', 'intense', 'bold', 'sardonic'].includes(t) ? 1.5 : ['warm', 'gentle', 'earnest'].includes(t) ? 0.5 : 1;
    return -Math.max(0, ...(c.wentOut || []).map(a => WENT_OUT_WEIGHT * hard * clamp(1 - this.pairAffinity(voter, a) / 25, 0, 1.5)));
  },
  // JUDGED WHILE AWAY (w16 2026-12-25). Whoever is out when the verdict falls
  // does not know it. What was decided waits for them: nothing it does to them
  // or makes them feel happens before they hear. Sent away, they find their
  // things at the gate as they come home, and never come in. Otherwise the
  // person at Haven they are closest to tells them, and only then do they
  // hold it against whoever called it without them. Dead or gone for good
  // before that, they never hear. No rolls.
  mootUnheard(c) {
    const roster = (this.state.village || {}).roster || [];
    return ((c && c.accused) || []).filter(id => this.isPlayer(id) ? c.mootAbsent : roster.includes(id) && !this.mootHome(id));
  },
  // mootGone(c) -> [id]: the accused (never you) who have left Haven for good
  // before the moot sits: off the roster and not dead (a death closes the
  // case). Steve's pick in the question UI, 2026-12-28, of the lead's option
  // that such a moot can still be held, honestly: it says they are gone, and
  // its ending fits that. Nobody is there to hear, pay, sit in a feud or walk.
  mootGone(c) {
    const roster = (this.state.village || {}).roster || [];
    return ((c && c.accused) || []).filter(id => !this.isPlayer(id) && !roster.includes(id));
  },
  mootWordWait(c, vid, what) {
    const bs = this.betrayalState(), l = bs.unheard = bs.unheard || [];
    let e = l.find(x => x.vid === vid && x.caseId === c.id);
    if (!e) l.push(e = { vid, caseId: c.id });
    return Object.assign(e, { day: this.state.scholar.day, caller: c.mootCaller || null, sat: !!(c.mootHere && c.mootHere.includes(vid)) }, what);
  },
  mootGate(vid) {
    const v = this.state.village || {}, l = (v.betrayal || {}).unheard || [];
    if (!(v.roster || []).includes(vid) || !l.some(e => e.vid === vid && e.path === 'exile')) return false;
    v.betrayal.unheard = l.filter(e => e.vid !== vid);
    const seen = this.mootAttends(this.villagerId), n = this.capFirst(this.disp(vid));
    if (seen) {
      this.say(`${n} comes home and stops at the gate. What's theirs is there, tied in a bundle. They look at it, and at the fires. Then they pick it up and walk back the way they came.`);
      try { this.drama('social', { type: 'exile', name: this.displayName(vid) }); } catch (e) { console.warn('[moot] exile drama', e); }
    }
    if (v.away) delete v.away[vid]; // what they were carrying goes with them
    this.removeVillager(vid, 'exiled');
    this.recordTrauma('exile');
    return true;
  },
  mootWordTick() {
    const v = this.state.village || {};
    for (const e of (((v.betrayal || {}).unheard) || []).slice()) {
      const l = v.betrayal.unheard, drop = () => { v.betrayal.unheard = v.betrayal.unheard.filter(x => x !== e); };
      if (!l.includes(e)) continue;
      if (this.isPlayer(e.vid)) { if (this.mootAttends(e.vid)) this.playerJudged(e); continue; }
      if (!(v.roster || []).includes(e.vid)) { drop(); continue; }
      if (!this.mootHome(e.vid)) continue;
      if (e.path === 'exile') { this.mootGate(e.vid); continue; }
      // someone has to be there to say it
      const near = v.roster.filter(id => !this.isPlayer(id) && id !== e.vid && this.mootAttends(id) && !l.some(x => x.vid === id));
      if (!near.length) continue;
      const teller = near.reduce((a, b) => (this.pairAffinity(b, e.vid) > this.pairAffinity(a, e.vid) ? b : a));
      drop(); this.mootTold(e, teller);
    }
  },
  // caseGate(): sent away while you were out, you are stopped as you come home.
  caseGate() {
    const e = (((this.state.village || {}).betrayal || {}).unheard || []).find(x => this.isPlayer(x.vid));
    return !!e && e.path === 'exile' && this.playerJudged(e) === 'gate';
  },
  // caseHome(): home and let in, you hear how it went, or that you're named.
  // Said last, after the welcome, so it is what the screen shows.
  caseHome() {
    const b = (this.state.village || {}).betrayal || {}, e = (b.unheard || []).find(x => this.isPlayer(x.vid));
    if (e) this.playerJudged(e);
    for (const c of (b.cases || [])) if (c.status === 'open' && !c.trial && c.accused.includes(this.villagerId)) this.casePlayerHears(c);
  },
  // playerJudged(e): what the moot decided without you reaches you, and lands.
  // Sent away, whoever is at the gate says it. Otherwise it is the one at
  // Haven you are closest to.
  playerJudged(e) {
    const v = this.state.village, me = this.villagerId, c = this.getCase(e.caseId), drop = () => { v.betrayal.unheard = v.betrayal.unheard.filter(x => x !== e); };
    if (this.state.scholar.exiled || !c) { drop(); return null; }
    const here = (v.roster || []).filter(id => !this.isPlayer(id) && this.mootAttends(id));
    if (!here.length) return null;
    drop();
    const t = c.trial, count = t ? ` ${t.finalGuilty} for guilty, ${t.total - t.finalGuilty} against.` : '';
    const knew = (c.wentOut || []).includes(me) ? ' They were told you knew, and that you went out anyway.' : '';
    // What is said at the fire over a verdict was said without you.
    const quiet = what => this.mootQuiet(['say', 'sysSay'], what);
    if (e.path === 'exile') {
      quiet(() => this.exilePlayer('moot'));
      this.say(`Somebody is standing at the gate, and they don't move aside. The moot sat without you.${count}${knew} You don't come back in. You have what you carry. Be off Haven's ground by dawn, or they'll come.`);
    } else {
      const teller = here.reduce((a, b) => (this.pairAffinity(b, me) > this.pairAffinity(a, me) ? b : a));
      const price = e.path === 'weregild' ? this.weregildPaid(c, [me]) : null; // you pay when you hear, out of your pack
      const said = { weregild: this.weregildPaidUp(price) || 'It went guilty, and there is a price. You pay it in the open, where everyone can see.', acquitted: 'It went not guilty.', advisory: 'There were too few to settle anything. It will come up again.' }[e.path] || 'It went guilty, and then nobody could agree what to do about it.';
      this.say(`${this.capFirst(this.disp(teller))} finds you and tells you. The moot sat without you.${count} ${said}${price ? this.weregildSaid(price) : ''}${knew}`);
    }
    if (e.path !== 'advisory') quiet(() => this.syncJusticeAfterMoot(e.path));
    return e.path === 'exile' ? 'gate' : 'told';
  },
  // mootTold(e, teller): they hear it, and it lands.
  mootTold(e, teller) {
    const v = this.state.village, t = v.trust = v.trust || {}, me = this.villagerId, vid = e.vid, c = this.getCase(e.caseId);
    const lose = { weregild: 20, cold_war: 25 }[e.path];
    if (lose) t[vid] = Math.max(0, (t[vid] || 10) - lose);
    const price = e.path === 'weregild' && c ? this.weregildPaid(c, [vid]) : null;
    if (e.vote === 'guilty') this.recordGrievance(vid, me, 'voted_guilty', 22);
    else if (e.vote === 'acquit') { this.bumpTrust(vid, 6); this.remember(vid, 'moot_vote', 'you voted to acquit them at the moot'); }
    const blames = !e.sat && !((c && c.wentOut) || []).includes(vid) && e.caller && e.caller !== vid && (this.isPlayer(e.caller) || v.roster.includes(e.caller));
    if (blames) this.recordGrievance(vid, e.caller, 'judged_unheard', ['acquitted', 'advisory'].includes(e.path) ? 8 : 14);
    if (!this.mootAttends(me)) return;
    const said = { weregild: this.weregildPaidUp(price) || 'It went guilty, and there is a price. They pay it in the open, where everyone can see.', acquitted: 'It went not guilty.', advisory: 'There were too few to settle anything.', spared: 'It went guilty, but they talked first, and they can stay.' }[e.path] || 'It went guilty, and then nobody could agree what to do about it.';
    let line = `${this.capFirst(this.disp(teller))} finds ${this.disp(vid)} and tells them. ${e.sat ? 'The count came after they left.' : 'The moot sat without them.'} ${said}`;
    if (price) line += this.weregildSaid(price);
    if (e.vote) line += ` They hear how you voted, too.`;
    if (blames) line += this.isPlayer(e.caller) ? ` They look across at you. You're the one who called it without them.` : ` Then they ask who couldn't wait for them, and it's ${this.disp(e.caller)}.`;
    this.say(line);
  },
  // weregildPaid(c, payers) -> {paid, left, by}: the price of staying, one for
  // the case, out of what the payers really have (the lead 2026-12-27): a
  // villager's own store at Haven, your pack. The real food moves, with its age
  // and its kind; nothing is made. Between several, an even share each, then
  // whoever has more covers the rest. What nobody has falls short, and is said.
  // Someone who hears of it later pays what is still missing. (weregildDone: an
  // older save's case, already paid.)
  weregildPaid(c, payers) {
    const g = c.weregild = c.weregild || { owed: 3000, paid: c.weregildDone ? 3000 : 0 }, ids = (payers || []).slice(), by = {};
    const left = () => Math.max(0, g.owed - g.paid);
    const pay = (id, want) => { const k = want > 0 ? this.weregildFrom(id, want) : 0; g.paid += k; by[id] = (by[id] || 0) + k; };
    ids.forEach((id, i) => pay(id, Math.ceil(left() / (ids.length - i))));
    for (const id of ids) pay(id, left());
    const v = this.state.village;
    v.pantryKcal = (v.pantry || []).reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 0), 0);
    const paid = ids.reduce((n, id) => n + by[id], 0);
    // amends are what was paid, as with restitution (justice.js)
    if (ids.some(id => this.isPlayer(id))) { const j = this.justiceState(); j.amendsCredit = (j.amendsCredit || 0) + Math.min(30, Math.round(paid / 100)); }
    return { paid, left: left(), by, payers: ids };
  },
  // weregildFrom(id, want) -> kcal: whole pieces, the soonest to turn first.
  weregildFrom(id, want) {
    if (!this.isPlayer(id)) return this.pantryTakeIn(this.ownStoreTake(id, want));
    const s = this.state.scholar, v = this.state.village; let got = 0;
    const food = (s.inventory || []).filter(i => i.kcalEach > 0 && i.units > 0 && !i.bonded && !i.bookId && i.edible !== false && !this.isSpoiled(i));
    for (const it of food.sort((x, y) => (x.spoilDay == null ? Infinity : x.spoilDay) - (y.spoilDay == null ? Infinity : y.spoilDay) || 0)) {
      if (got >= want) break;
      const n = Math.min(it.units, Math.ceil((want - got) / it.kcalEach));
      it.units -= n; got += n * it.kcalEach;
      this.depositPantryPieces(v, { ...it, units: n }, 500);
    }
    s.inventory = (s.inventory || []).filter(i => !food.includes(i) || i.units > 0);
    return got;
  },
  // weregildPaidUp(price): the others named had paid it all before this one heard.
  weregildPaidUp(price) { return price && !price.paid && !(price.left > 0) ? 'It went guilty, and there was a price. It has been paid already.' : ''; },
  // weregildSaid(price): what was seen of it, when it was not all there.
  weregildSaid(price) {
    if (!(price.left > 0) || !price.payers.length) return '';
    const one = price.payers.length === 1, you = one && this.isPlayer(price.payers[0]);
    if (!price.paid) return you ? ' You have no food on you to give. The price is said again, and nobody sets anything down.' : ' They have no food put by to give. The price is said again, and nobody sets anything down.';
    return you ? ' You turn out the food in your pack. It falls short of the price, and everyone can see it does.' : ` They bring out ${one ? 'what they had put by' : 'what they have between them'}. It falls short of the price, and everyone can see it does.`;
  },
  // bribe a voter. Expensive, secret, detonable.
  // bribe price: temperament sets the tag. Extracted so the choice gating
  // (can they be bought at all) and the affordability check use the same number.
  caseBribePrice(cs, voterId) {
    let vp = null;
    try { vp = this.vpOf(voterId) || {}; } catch (e) {}
    const temp = (vp.personality && vp.personality.temperament) || 'steady';
    return temp === 'warm' ? 1500 : temp === 'dark' ? 400 : 800;
  },
  // who can even be bought? warm/dark/steady/bold/restless/intense/dry have a
  // price. The rest (cautious, gentle, withdrawn, prickly) don't take bribes —
  // unless they already distrust the accuser's side. No 'principled'
  // temperament exists in the generator, so this is the principled stand-in.
  caseBribable(cs, voterId) {
    let vp = null;
    try { vp = this.vpOf(voterId) || {}; } catch (e) {}
    const temp = (vp.personality && vp.personality.temperament) || 'steady';
    if (['warm', 'steady', 'bold', 'restless', 'intense', 'dry', 'dark'].includes(temp)) return true;
    const side = (cs && cs.accuser) || (cs && cs.accused && cs.accused[0]);
    try { return !!side && this.pairAffinity(voterId, side) <= 0; } catch (e) { return false; }
  },
  // can the PLAYER afford the bribe? pack food + pantry stockpile.
  canAffordBribe(cs, voterId) {
    const price = this.caseBribePrice(cs, voterId);
    let pack = 0;
    try { pack = this.playerPackKcal() || 0; } catch (e) {}
    // PANTRY IS REAL (break-it 2026-10-08): the pantryKcal scalar is a phantom
    // (pantryKcalLive recomputes from pantry items) — read the live total.
    let pantry = 0;
    try { pantry = (typeof this.pantryKcalLive === 'function') ? (this.pantryKcalLive(this.state.village) || 0) : 0; } catch (e) {}
    if (!pantry) pantry = (this.state.village && this.state.village.pantryKcal) || 0; // compat fallback
    // EXILE (break-it social r11 2026-10-10): pantry funds are the village's
    // hands, not yours — havenStoresAccess() is 'none' while exiled. An
    // exile can't buy votes with the fire's own food (sibling sweep of the
    // exile pantry-drain class).
    try { if (this.havenStoresAccess && this.havenStoresAccess() === 'none') pantry = 0; } catch (e) {}
    return pack + pantry >= price;
  },
  // pay for a player's bribe: carried food first, then the pantry stockpile.
  // Returns the ACTUAL kcal that left the player's stores — whole-unit pack
  // spends can overshoot the price, and the fiction must name what moved
  // (BREAK-IT social 2026-10-08: the label said 800 while a chunky pack
  // unit silently spent 1000).
  payBribe(cs, voterId, price) {
    let spentPack = 0, spentPantry = 0;
    try {
      const p = Math.max(0, price || 0);
      let pack = this.playerPackKcal() || 0;
      const fromPack = Math.min(pack, p);
      if (fromPack > 0) spentPack = this.playerPackSpend(fromPack);
      const rest = p - spentPack; // actuals, not intentions — whole-unit spends can overshoot
      if (rest > 0) {
        // PANTRY IS REAL (break-it 2026-10-08): the old code decremented the
        // phantom pantryKcal scalar — pantryKcalLive recomputes from items, so
        // pantry-funded bribes were FREE (food never left). Remove real items
        // instead, and record the taking: communal food spent on a secret bribe
        // feeds the same takes/gives bookkeeping as a pantry withdrawal —
        // theft allowed, socially punished.
        let removed = 0;
        // PANTRY GATE (break-it social r11 2026-10-10): see canAffordBribe —
        // the exiled can't reach the hall's stores even for a bribe.
        const pantryOpen = (() => { try { return !(this.havenStoresAccess && this.havenStoresAccess() === 'none'); } catch (e) { return true; } })();
        if (pantryOpen && typeof this._removePantryKcal === 'function') removed = this._removePantryKcal(rest) || 0;
        else if (pantryOpen) {
          this.state.village.pantryKcal = Math.max(0, (this.state.village.pantryKcal || 0) - rest);
          removed = rest;
        }
        spentPantry = removed;
        if (removed > 0) {
          // payBribe is the player's bribe path — the taking is theirs.
          const v = this.state.village || {};
          v.takes = v.takes || {};
          v.takes[this.villagerId] = (v.takes[this.villagerId] || 0) + removed;
        }
      }
    } catch (e) {}
    return Math.round(spentPack + spentPantry);
  },
  bribeVoter(caseId, voterId, byId, amount) {
    const c = this.getCase(caseId); if (!c) return null;
    if (c.accused.includes(voterId)) return null;
    // IDEMPOTENT (break-it 2026-10-08): one bribe per briber per voter. The UI
    // never re-offers a bought voter, but the engine must not stack dead
    // entries (or charge twice) on a repeat call — e.g. a double-tap.
    if ((c.bribes || []).some(b => b.voter === voterId && b.by === byId)) {
      if (this.isPlayer(byId)) this.say(`${this.whoTag(voterId)} is already bought. Paying twice doesn't buy them twice.`);
      return null;
    }
    const price = this.caseBribePrice(c, voterId);
    if ((amount || 0) < price) { this.say(`That's not enough to buy ${this.whoTag(voterId)}. Insulting, actually.`); return null; }
    c.bribes.push({ voter: voterId, by: byId, amount, day: this.state.scholar.day, trace: true });
    // the trace: sudden friendliness, a gift noticed
    if (R() < 0.5) {
      try { this.addDoubt(voterId, 'observation', `${this.whoTag(voterId)} has been suddenly warm toward ${this.whoTag(byId)} — and there's a new something in their pack.`, [], { eventBacked: true }); } catch (e) {}
    }
    if (this.isPlayer(byId)) this.say(`Done. Expensive, quiet. Secrets like this have a half-life.`);
    return true;
  },
  // bribeDigMissLine: the dig came up empty — but the line must not.
  // (journey-social 2026-10-12 r7): this was one template — "Nothing you
  // can prove — yet. Dig again; the trail is still warm." — repeated
  // verbatim 6-8× in a row, the exact filler-loop shape Steve called out.
  // Then a per-case 4-line rotation — but r42/r43's L2' standing check showed
  // digs run 6+ deep in one conversation, and the 4-line pool wrapped
  // mid-convo (verbatim repeats after a full cycle). Now: an 8-line pool
  // with NO wrap — past the pool the narrator is honest that the trail is
  // cold instead of cycling (a dead end should say so, not loop).
  bribeDigMissLine(c) {
    const pool = [
      'You follow the food, the gifts, the sudden friendliness. Nothing you can prove — yet. Dig again; the trail is still warm.',
      'You watch who eats with whom, who laughs a little too loud at whose jokes. Nothing solid. Keep looking.',
      'You turn the gift-giving over, the favors, the timing. Innocent from every angle. It isn\'t — but you can\'t prove that yet.',
      'Another pass over the same ground. Somebody\'s being careful. Careful people leave cleaner trails — and cleaner trails are still trails.',
      'You ask around the edges — who was carrying what, who stopped meeting whose eyes. Everyone suddenly has somewhere to be.',
      'The ledger in your head doesn\'t balance: the favors went out, but nobody\'s living richer. Either nobody was bought — or the price was paid somewhere you can\'t see.',
      'You watch the fire-circle that night. Laughter a beat too quick, a look that cuts away. Something\'s there. It isn\'t proof.',
      'You retrace the whole day the deal would have been struck. Every story checks out. Either they\'re innocent, or they rehearsed.',
    ];
    const cold = 'You\'ve been over this ground twice now. Nothing you can prove — the trail is going cold. Digging further just burns daylight.';
    try {
      const n = (c.digMisses || 0);
      c.digMisses = n + 1;
      // no wrap: past the pool the narrator admits the dead end instead of
      // parroting (the honest dead-end beats a filler loop).
      // R85: stash the spoken line + cold flag on the case — the convo
      // handler reuses the spoken line instead of calling here a second
      // time (which advanced the pool twice per pick), and spends the
      // choice out once cold (see the `investigate` act).
      const line = n >= pool.length ? cold : pool[n];
      c.lastDigMissLine = line;
      c.digCold = n >= pool.length;
      return line;
    } catch (e) { return pool[0]; }
  },
  investigateBribery(caseId, opts) {
    const c = this.getCase(caseId); if (!c) return null;
    const found = [];
    for (const b of (c.bribes || [])) {
      if (c.exposedBribes.includes(b.voter)) continue;
      // bribes that left traces (sudden friendliness, new goods) are findable;
      // clean ones mostly aren't — follow the food, it usually works
      const p = b.trace === false ? 0.35 : 0.8;
      if (R() < p) found.push(b);
    }
    // R85: the convo handler speaks the miss as the beat (finish line), so
    // a quiet miss avoids saying the same line twice (narration + beat).
    // The dossier path passes no opts and keeps the narration.
    if (!found.length) { const line = this.bribeDigMissLine(c); if (!(opts && opts.quiet)) this.say(line); return []; }
    for (const b of found) {
      this.say(`There it is: ${this.whoTag(b.by)} bought ${this.whoTag(b.voter)}. Follow the food — it always works.`);
    }
    return found;
  },
  exposeBribery(caseId, voterId) {
    const c = this.getCase(caseId); if (!c) return null;
    const b = (c.bribes || []).find(x => x.voter === voterId && !c.exposedBribes.includes(voterId));
    if (!b) return null;
    c.exposedBribes.push(voterId);
    // the swing: the village hates being bought
    this.say(`At the moot, you lay it out: who paid whom, what changed hands. The fire goes very quiet. Nobody likes being bought — least of all the ones who weren't.`);
    // DRAMA (Steve 2026-10-07, C1): the lie breaks — spotlight narrows, ⚡ crackle
    try {
      const liarName = (() => { try { return this.displayName(b.by); } catch (e) { return 'The briber'; } })();
      this.drama('social', { type: 'liar', name: liarName });
    } catch (e) {}
    // SELF-EXPOSURE BACKFIRES (break-it 2026-10-08): exposing your OWN bribe
    // used to swing belief +25 toward your side — a double-dip on top of the
    // bought vote itself. Confessing you bought a vote turns the fire on YOU.
    // BREAK-IT (social 2026-10-08): the old code swung -30 (toward guilty)
    // whenever the briber was the player — including a player VICTIM, where
    // -30 pushed the case toward conviction and REWARDED the confession (the
    // double-dip, still alive). Direction is by SIDE: accused-side bribery
    // exposed -> the fire turns on the accused (-30, toward guilty);
    // victim-side bribery exposed -> the case is tainted (+25, toward
    // acquit). The trust detonation below still lands on the briber.
    const selfExposed = !!(this.isPlayer && this.isPlayer(b.by));
    this.moveBelief(c, c.accused.includes(b.by) ? -30 : 25,
      selfExposed ? 'exposed their own bribery' : 'bribery exposed');
    this.notePlayerEvidence(c, `Exposed: ${this.displayName(b.by)} bought ${this.displayName(b.voter)} (${b.amount} kcal).`);
    // detonates on the briber too
    const t = this.state.village.trust || {};
    t[b.by] = Math.max(0, ((t[b.by]) || 10) - 25);
    return true;
  },
  villageMood() {
    // recent deaths, crimes, hunger → punitive; feasts, births → lenient
    let m = 0;
    try {
      m += this.knownCrimes().filter(cr => this.state.scholar.day - cr.day < 3).length * 8;
      const v = this.state.village;
      if ((v.pantryKcal || 0) < 5000) m += 10;
      // SWITCHBOARD COST (comms 2026-10-10): timed mood modifiers — e.g. the
      // resentment of honoring the weakest forager with the relay.
      const day = this.state.scholar.day || 0;
      for (const mm of (v.moodMods || [])) {
        if ((mm.untilDay || 0) >= day) m += mm.amt;
      }
    } catch (e) {}
    return clamp(m, -20, 30);
  },
  // Trial vote tally, extracted so the wild-day draw can be forced for
  // counterfactual measurement (sim) and testing. rng defaults to Math.random.
  // POLARITY: belief is negative = guilty (evidence moves it down), so a
  // voter convicts when their final score s < 0.
  // MOOT QUORUM (blitz-succession 2026-10-13 — Steve's exact spec): a binding
  // moot requires a quorum of MORE THAN HALF of living villagers present.
  // Below quorum the moot may still meet and talk, but it cannot render
  // binding verdicts (exile/conviction) — any verdict is advisory only,
  // clearly marked as such in the fiction. "Present" = the NPCs at the fire
  // voting, plus the accused (they stand trial, there or not) and the player when they're
  // there (voting, or standing accused themselves). Exiles aren't at the fire.
  // THE ONE COUNT (w16 2026-12-25, the lead's call): the choice to call a moot,
  // the count at the fire and whether it binds all read this. here: who is
  // really there. accusedOut: accused who are not; they are judged all the same
  // and count towards the half. present: both. need: what it takes to bind.
  mootQuorum(c) {
    const v = this.state.village, roster = v.roster || [];
    const living = roster.length;
    const t = c.trial || {};
    const accused = (c.accused || []).filter(id => !this.isPlayer(id) && roster.includes(id));
    const accusedOut = accused.filter(id => !this.mootPresent(c, id));
    let playerPresent = 0;
    try {
      if (!this.state.scholar.exiled) {
        playerPresent = (t.playerVoter || (c.accused || []).includes(this.villagerId)) ? 1 : 0;
      }
    } catch (e) { playerPresent = 0; }
    const meOut = playerPresent && this.mootUnheard(c).includes(this.villagerId) ? 1 : 0; // tried without you: counted, not there
    const here = (t.present || []).length + accused.length - accusedOut.length + playerPresent - meOut;
    const present = here + accusedOut.length + meOut;
    return { living, present, quorum: living > 0 && present > living / 2, here, accusedOut, need: Math.floor(living / 2) + 1 };
  },
  // mootAttends(id): is this person at the fire for the moot? Home and on
  // their feet. For the player: inside Haven or standing on its tile.
  mootAttends(id) {
    try {
      const v = this.state.village || {};
      if (this.isPlayer(id)) {
        const s = this.state.scholar || {};
        if (s.insideHaven) return true;
        const t = this.playerTile ? this.playerTile() : null;
        return !!(t && (t.type === 'haven' || t.isHaven));
      }
      const hp = (v.health && v.health[id] !== undefined) ? v.health[id] : 100;
      return hp >= 25 && this.mootHome(id);
    } catch (e) { console.warn('[moot] attends', e); return false; }
  },
  // mootHome(id): one of Haven's people, alive and at Haven, on their feet or not.
  mootHome(id) {
    const v = this.state.village || {};
    if (v.away && v.away[id]) return false;
    const p = this.getPerson ? this.getPerson(id) : null;
    if (p && p.dead) return false;
    const nd = this.npcNode ? this.npcNode(id) : null;
    return !(nd && !(nd.nx === (v.px ?? 4) && nd.ny === (v.py ?? 4)));
  },
  // mootRoom(c) -> {present, playerVoter}: who votes at this moot. tallyVotes
  // counts these people and mootForecast reads them out before the call.
  mootRoom(c) {
    let voters = this.npcIds().filter(id => !c.accused.includes(id));
    // SWITCHBOARD COST (comms 2026-10-10): the relay holder runs the relay,
    // not the moot — they're not at the fire to vote.
    try {
      const _sw = this.switchboard && this.switchboard();
      if (_sw && _sw.holderId) voters = voters.filter(id => id !== _sw.holderId);
    } catch (e) {}
    // WHO IS AT THE FIRE (dice census #8, 2026-12-17; was an 88% coin per
    // voter, and it decided trials through the quorum): a voter comes when
    // they are home (not away on a trip, at Haven's node) and on their feet
    // (health 25+) when it is counted. mootAttends says which; mootSit keeps
    // whoever was home at the call.
    const present = voters.filter(id => this.mootPresent(c, id));
    // the player's role: always at the moot unless they're the one accused.
    // PLAYER-CONVENED moots (Steve 2026-10-08): you called it, you're there —
    // the vote is unconditional. Otherwise attendance is 90%.
    // EXILE (break-it social r9 2026-10-09): the exiled aren't at the fire.
    const playerVoter = !this.state.scholar.exiled && !c.accused.includes(this.villagerId) && (c.playerConvened ? true : this.mootAttends(this.villagerId));
    return { present, playerVoter };
  },
  // mootForecast(c) -> mootQuorum's count: what this moot would
  // have if you called it now, through the same mootRoom and mootQuorum.
  mootForecast(c) {
    const f = Object.assign({}, c, { playerConvened: true, mootHere: null });
    f.trial = this.mootRoom(f);
    return this.mootQuorum(f);
  },
  // mootDue() -> [{id, at}]: who is still out and told someone here that they
  // would be back today, and when (tripSaid, villager-objectives.js). What they
  // said, not where they are or how the trip goes: whoever set off with nobody
  // to hear it, never said when, or is late already is not due.
  mootDue() {
    const v = this.state.village || {}, day = this.state.scholar.day, now = day * 4 + this.dayPart;
    return (v.roster || []).map(id => ({ id, at: ((v.away || {})[id] || {}).saidBack })).filter(x => x.at >= now && Math.floor(x.at / 4) === day);
  },
  // mootCallNote(caseId, forced) -> what the choice to call it says under itself:
  // how many are here now, how many said they would be back today and when, how
  // many it takes to bind anyone, and what it costs. An accused who is out is
  // named: calling now or waiting for them is the decision. Too few to bind,
  // the case is not dead: mootAdvisoryTick opens it again three days on. What Haven knows, never a promise
  // (the lead, 2026-12-24). From off Haven's ground you can't see who is home,
  // and it says so.
  mootCallNote(caseId, forced) {
    const c = this.getCase(caseId);
    if (!c || c.trial) return '';
    const cost = ` The moot takes ${this.timeWords(forced ? MOOT_FORCED_TICKS : MOOT_TICKS)}, and whoever sits gives up that work.`;
    if (!this.mootAttends(this.villagerId)) return "You can't tell from here who is home to hear it." + cost;
    const q = this.mootForecast(c), at = {};
    const due_ = this.mootDue();
    for (const d of due_) if (!q.accusedOut.includes(d.id)) at[d.at] = (at[d.at] || 0) + 1;
    // each accused who is not there, by the name you have for them, and when they said they'd be back
    const out = q.accusedOut.map(id => { const d = due_.find(x => x.id === id); return `${this.capFirst(this.disp(id))} is ${this.mootHome(id) ? 'too hurt to come' : 'out'}${d ? ', due back ' + this.tripBackWord(d.at) : ''}.${this.mootHome(id) ? '' : ((c.told || {})[id] || {}).seen ? ' They know about this.' : " You haven't seen anyone tell them."}`; });
    const num = n => ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || String(n);
    const due = Object.keys(at).sort((a, b) => a - b).map((k, i) => (i ? num(at[k]) : `${this.capFirst(num(at[k]))} more ${at[k] === 1 ? 'is' : 'are'} due back`) + ' ' + this.tripBackWord(+k));
    const unsure = q.accusedOut.some(id => !this.mootHome(id) && !((c.told || {})[id] || {}).seen);
    const gone = this.mootGone(c).map(id => `${this.capFirst(this.disp(id))} has left Haven for good: the fire can still try them, but they won't hear it and aren't counted.`);
    return (gone.length ? gone.join(' ') + ' ' : '') + `${q.here} of ${q.living} are here now, you included.` + (due.length ? ` ${due.join(', ')}.` : '')
      + (out.length ? ` ${out.join(' ')} ${unsure ? "Until somebody has, the moot waits. If they know," : 'Call it now and'} they're judged without being there. They still count, which makes ${q.present}.` : '')
      + ` It takes ${q.need} to bind anyone.` + (q.quorum ? '' : ' With fewer it settles nothing, and comes up again in a few days.') + cost;
  },
  // mootRollCall(c) -> what the count says: who was at the fire, who came in
  // while it sat, and, when it is too few to bind anyone, who was missing and
  // what kept them. Those whose names you know are named, the rest are a
  // number. '' when you are not there to see it.
  mootRollCall(c) {
    const v = this.state.village || {}, me = this.villagerId, t = c.trial || {}, q = this.mootQuorum(c), hurt = id => ((v.health || {})[id] ?? 100) < 25;
    if (this.state.scholar.exiled || !(t.playerVoter || (c.accused || []).includes(me))) return '';
    const names = (ids, lead) => {
      const a = [...(lead || []), ...ids.filter(id => this.state.systemArrived || this.nameKnown(id)).map(id => this.disp(id))], n = ids.length + (lead || []).length - a.length;
      if (n) a.push(a.length ? (n === 1 ? 'one other' : n + ' others') : n === 1 ? 'someone whose name you don\'t know' : n + ' whose names you don\'t know');
      return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
    };
    const here = (v.roster || []).filter(id => id !== me && ((t.present || []).includes(id) || ((c.accused || []).includes(id) && this.mootPresent(c, id))));
    const late = here.filter(id => (c.mootLate || []).includes(id));
    let line = `At the fire: ${names(here, ['you'])}.`;
    if (late.length) line += ` ${this.capFirst(names(late))} came in while it sat.`;
    for (const id of q.accusedOut) line += ` ${this.capFirst(this.disp(id))} is ${hurt(id) && !(v.away || {})[id] ? 'too hurt to come' : 'out'}: judged without being there, and still counted.${(c.wentOut || []).includes(id) ? ` ${this.capFirst(this.disp(c.told[id].by))} says they told them. They knew, and went out anyway.` : ''}`;
    if (q.quorum) return line;
    const gone = (v.roster || []).filter(id => id !== me && !here.includes(id) && !q.accusedOut.includes(id));
    const kept = [[gone.filter(id => this.mootPresent(c, id)), 'on the relay'], [gone.filter(id => !this.mootPresent(c, id) && hurt(id) && !(v.away || {})[id]), 'too hurt to sit'], [gone.filter(id => !this.mootPresent(c, id) && (!hurt(id) || (v.away || {})[id])), 'out']];
    const missing = kept.filter(k => k[0].length).map(k => names(k[0]) + ', ' + k[1]);
    return missing.length ? line + ` Missing: ${missing.join('; ')}.` : line;
  },
  // caseMatter(c) -> what the case is about, naming who it was done to as
  // the one it was done to ("the theft from Ellis", never "the theft of
  // Ellis"). A name can be a description, so no possessives; with nobody named
  // that end is left off.
  caseMatter(c) {
    const who = c.target ? this.disp(c.target) : '';
    const [what, link] = {
      theft: ['the theft', ' from '], intimidation: ['the threats', ' made to '], assault: ['the assault', ' on '],
      ambush: ['the ambush', ' on '], murder: ['the murder', ' of '], cannibalism: ['the eating', ' of '], plot: ['what they planned', ' for '],
    }[c.charge || 'theft'] || ['the harm done', ' to '];
    return who ? what + link + who : c.charge === 'cannibalism' ? 'the eating of one of us' : what;
  },
  tallyVotes(c, wildDay, rng) {
    const R = rng || Math.random;
    const v = this.state.village;
    const accused = c.accused[0]; // the ringleader stands trial (accomplices judged with them)
    const { present, playerVoter } = this.mootRoom(c);
    const mood = this.villageMood();
    // THE ROOM (no coin): a raw room (trialRoomRaw: a killing or an exile
    // is fresh) leans hard toward guilty; otherwise the room is the
    // village's mood. rng is kept for old callers and unused.
    const trialSwing = (wildDay ? -TRIAL_RAW_SWING : 0) + mood * 0.5;
    // SWITCHBOARD COST (comms 2026-10-10): appointing the village's best
    // talker to the relay costs the moots their voice — the swing loses 8.
    let _swingAdj = 0;
    try { if (this.switchboardTalkerCost && this.switchboardTalkerCost()) _swingAdj = -8; } catch (e) {}
    const _trialSwing = trialSwing + _swingAdj;
    let guilty = 0, votes = [];
    for (const vid of present) {
      if (vid === this.villagerId) continue; // player votes via choice below
      // belief is capped in its pull: evidence matters enormously, but the
      // room has its own weather. Nobody is un-convictable; nobody is safe.
      let s = clamp(c.belief[vid] || 0, -40, 40);
      s += _trialSwing;
      s += this.pairAffinity(vid, accused) * 0.4; // likes them → acquit
      // faction pull
      for (const gr of (v.groups || [])) {
        if (gr.members.includes(vid) && gr.members.some(m => c.accused.includes(m))) s += 12;
      }
      s += this.trialVoterLean(vid, c);
      s += this.wentOutLean(c, vid);
      // bribery
      const br = (c.bribes || []).find(b => b.voter === vid && !c.exposedBribes.includes(vid));
      if (br) {
        const wantsGuilty = !c.accused.includes(br.by);
        s += wantsGuilty ? -40 : 40;
      }
      const v_ = s < 0 ? 'guilty' : 'acquit';
      if (v_ === 'guilty') guilty++;
      votes.push({ vid, vote: v_, score: Math.round(s) });
    }
    return { present, votes, guilty, playerVoter, wildDay };
  },
  // ---------- trial weather ----------
  // Village trauma log: deaths and exiles put the village on edge for days.
  recordTrauma(kind) {
    const bs = this.betrayalState();
    bs.trauma = bs.trauma || [];
    bs.trauma.push({ day: this.state.scholar.day, kind });
    if (bs.trauma.length > 20) bs.trauma = bs.trauma.slice(-20);
  },
  recentTrauma(days) {
    const bs = this.betrayalState();
    const day = this.state.scholar.day;
    return (bs.trauma || []).some(t => day - t.day <= (days || 5));
  },
  // trialRoomRaw(): the room is wrong today because something happened: a
  // killing or an exile within TRIAL_RAW_DAYS (the trauma log). It was a
  // 10% coin (wildDayRate, tuned by scripts/sim-trial-frequency.js), and
  // trauma clustering was once rejected because "recently traumatized"
  // over five days hit ~27% of trials in violent games; the window here is
  // two days and only a death or an exile counts (lab rate in the evidence).
  trialRoomRaw() {
    try {
      const day = this.state.scholar.day || 0;
      return (this.betrayalState().trauma || []).some(t => (t.kind === 'killed' || t.kind === 'exile') && day - t.day <= TRIAL_RAW_DAYS);
    } catch (e) { console.warn('[moot] raw room', e); return false; }
  },
  // trialVoterLean(vid, c): how this voter leans, from who they are, not a
  // roll: temperament (the hard-edged convict sooner, the kind acquit
  // sooner), what they hold against the accused (grievanceBetween), and an
  // empty belly when the charge is about food. Negative = toward guilty.
  trialVoterLean(vid, c) {
    const t = this.npcTemper ? this.npcTemper(vid) : null;
    let l = (t === 'prickly' || t === 'intense' || t === 'bold' || t === 'sardonic') ? -6 : (t === 'warm' || t === 'gentle' || t === 'earnest') ? 6 : 0;
    try { for (const a of (c.accused || [])) l -= Math.min(15, (this.grievanceBetween ? this.grievanceBetween(vid, a) : 0) / 3); } catch (e) { console.warn('[moot] voter grievance', e); }
    const n = (this.npcNeeds && this.npcNeeds(vid)) || {};
    if ((n.hunger || 0) > 70 && /theft|hoard|food|steal/.test(String(c.charge || ''))) l -= 5;
    return l;
  },
  conductTrial(c) {
    // THE ROOM: most days it is calm and evidence rules; the day after a
    // killing or an exile it is raw, and a weak case can convict.
    const wildDay = this.trialRoomRaw();
    const t = this.tallyVotes(c, wildDay);
    c.trial = { present: t.present, votes: t.votes, guilty: t.guilty, day: this.state.scholar.day, playerVoter: t.playerVoter, wildDay: t.wildDay };
    // MOOT QUORUM (Steve's spec): below quorum the moot talks but can't bind.
    {
      const q = this.mootQuorum(c);
      if (!q.quorum) {
        this.say(`Half the village is out — hunting, walking, gone. ${q.here} of ${q.living} here. Those at the fire can talk, but they can't bind anyone tonight: whatever the fire says is advisory only — no exile, no conviction, until the village is here.`);
      }
    }
    { const roll = this.mootRollCall(c); if (roll) this.say(roll); }
    for (const id of this.mootGone(c)) this.say(`${this.capFirst(this.disp(id))} is gone from Haven. The moot sits over an empty place at the fire.`);
    if (t.wildDay) {
      // narrate the weather honestly: the room is off today because of
      // fresh blood (trialRoomRaw), and the line says which.
      let why = '';
      try {
        const tr = (this.betrayalState().trauma || []).slice(-1)[0];
        if (tr && this.state.scholar.day - tr.day <= 5) {
          why = tr.kind === 'killed' ? ' — still raw after the killing' : ' — still raw after the exile';
        }
      } catch (e) {}
      this.say(`The room is wrong today${why}. Edgy, listening for the wrong things. Evidence feels thin in here.`);
    }
    const need = Math.floor(t.present.length / 2) + 1;
    // player votes if present and not accused (the player is always at their own moot)
    if (t.playerVoter) {
      this.say(`The moot turns to you. Your vote matters here — and everyone will remember it.`);
      c.trial.awaitingPlayerVote = true;
      return { trial: true, awaitingPlayerVote: true, caseId: c.id, guiltySoFar: t.guilty, need };
    }
    return this.finishTrial(c, 0);
  },
  castPlayerVote(caseId, guiltyVote) {
    const c = this.getCase(caseId); if (!c || !c.trial || !c.trial.awaitingPlayerVote) return null;
    c.trial.awaitingPlayerVote = false;
    // EXILE (break-it social r9 2026-10-09): an exiled player isn't at the
    // fire. The moot doesn't wait — the count is taken without them, said aloud.
    if (this.state.scholar.exiled) {
      this.say(`The moot doesn't wait for the exiled. The count is taken without you.`);
      return this.finishTrial(c, 0);
    }
    return this.finishTrial(c, guiltyVote ? 1 : 0);
  },
  // FRIENDSHIP VOICE (journey-social r42 2026-10-22): name the friendship the
  // vote math already used. tallyVotes weighs pairAffinity(voter, accused)
  // ×0.4, but NPC trials never said so — only the player's own trial gets
  // vouch lines (defendAlibi). When the accused's staunchest friend voted to
  // acquit, the room sees who stands by whom. Pure voicing: the votes are
  // already cast; this names the loudest friendship in the count. Idempotent
  // per case (c.friendVoiced).
  mootFriendVoice(c) {
    try {
      if (!c || c.friendVoiced) return false;
      const accused = (c.accused || [])[0];
      if (!accused || this.isPlayer(accused)) return false;
      const votes = (c.trial && c.trial.votes) || [];
      let best = null, bestAff = -Infinity;
      for (const v of votes) {
        if (!v || v.vote !== 'acquit' || !v.vid) continue;
        let a = -Infinity;
        try { a = this.pairAffinity(v.vid, accused); } catch (e) {}
        if (a > bestAff) { bestAff = a; best = v.vid; }
      }
      c.friendVoiced = true;
      if (!best || !(bestAff >= 20)) return false;
      const fn = this.whoTag(best), an = this.whoTag(accused);
      // FRIEND-VOICE VARIANTS (journey-social r44 2026-10-23): r43 found the
      // identical line echoing across repeat trials (Raul for Eamon, 2 days
      // apart). Two variants with world-level alternation — consecutive
      // firings never echo. Both keep the ceremony tagline; it is a
      // deliberate refrain (like the verdict beat), not an echo. The counter
      // advances only on actual voicing and lives in saved world state.
      const vb = (this.state.village.betrayal = this.state.village.betrayal || {});
      const vi = (vb.friendVoiceCount || 0);
      const variants = [
        `${this.capFirst(fn)} doesn't look away from ${an}. "I know this one. Whatever happened — hear them out." A couple of heads turn. It matters who your friends are.`,
        `${this.capFirst(fn)} steps forward, jaw set. "You've heard the charge. Now hear this — I know ${an}, and I stand by them." The room goes still. It matters who your friends are.`,
      ];
      vb.friendVoiceCount = vi + 1;
      this.say(variants[vi % variants.length]);
      return true;
    } catch (e) { return false; }
  },
  finishTrial(c, playerGuiltyVotes) {
    const guilty = (c.trial.guilty || 0) + (playerGuiltyVotes || 0);
    const total = c.trial.present.length + (c.trial.playerVoter ? 1 : 0);
    const need = Math.floor(total / 2) + 1;
    const convicted = guilty >= need;
    c.trial.convicted = convicted;
    c.trial.total = total;
    c.trial.finalGuilty = guilty;
    // the verdict, with ceremony — the room, the faces, the pause.
    // Post-System the ceremony is broadcast: the LIVE tag.
    if (this.state.systemArrived) this.sysSay(`🔴 LIVE — THE VERDICT IS IN! The galaxy holds its breath!`);
    const counter = (() => {
      try {
        const pool = (c.trial.present || []).filter(id => !c.accused.includes(id) && id !== this.villagerId);
        const id = pool[0] || c.accuser || this.npcIds()[0];
        return this.whoTag(id);
      } catch (e) { return 'Someone'; }
    })();
    this.say(`The fire is built high. Nobody speaks while the count is taken — you can hear the wind past the edge of the light.`);
    this.say(`${this.capFirst(counter)} counts on their fingers, twice, like they don't trust the first number. Then, to the fire: "${guilty} for guilty. ${total - guilty} against."`);
    // FRIENDSHIP VOICE (journey-social r42 2026-10-22): the vote math already
    // weighs pairAffinity (tallyVotes ×0.4), but NPC trials never said so —
    // only the player's own trial gets vouch lines (defendAlibi). When the
    // accused's staunchest friend voted to acquit, the room sees it.
    try { this.mootFriendVoice(c); } catch (e) {}
    // DRAMA (Steve 2026-10-07, C1): the vote tally has visual weight
    try { this.drama('social', { type: 'vote', guilty, total }); } catch (e) {}
    if (convicted) {
      this.say(`A pause long enough to live in. Someone's breath catches. Then: "Guilty." Nobody looks at anybody.`);
    } else {
      this.say(`A long exhale moves around the fire like weather. "Not guilty — this time."`);
    }
    // AUDIO (Steve 2026-10-06): the moot has decided — one heavy strike.
    try { this.audioEvent('justiceVerdict'); } catch (e) {}
    // THE ROOM REMEMBERS (Steve 2026-10-05): the ceremony promises "everyone
    // will remember it" — so the player's vote lands socially, not just in
    // the count. The accused remember who voted against them; the victim's
    // side remembers who stood with them. Voting has a price either way.
    try {
      if (c.trial.playerVoter && playerGuiltyVotes !== undefined) {
        const votedGuilty = playerGuiltyVotes > 0;
        const me = this.villagerId;
        const unheard = this.mootUnheard(c), gone = this.mootGone(c), others = (c.accused || []).some(id => !unheard.includes(id) && !gone.includes(id));
        for (const aid of (c.accused || [])) {
          if (this.isPlayer(aid) || gone.includes(aid)) continue;
          if (unheard.includes(aid)) { this.mootWordWait(c, aid, { vote: votedGuilty ? 'guilty' : 'acquit' }); continue; }
          if (votedGuilty) this.recordGrievance(aid, me, 'voted_guilty', 22);
          else { this.bumpTrust(aid, 6); this.remember(aid, 'moot_vote', 'you voted to acquit them at the moot'); }
        }
        // ambush cases name no accuser — the victim (target) brought the case
        const accuser = c.accuser;
        const vSide = (accuser && !c.accused.includes(accuser)) ? accuser : c.target;
        if (vSide && !this.isPlayer(vSide) && !c.accused.includes(vSide)) {
          if (votedGuilty) { this.bumpTrust(vSide, 6); this.remember(vSide, 'moot_vote', 'you voted guilty at the moot'); }
          else this.recordGrievance(vSide, me, 'voted_acquit', 16);
        }
        const later = [...unheard.map(id => this.capFirst(this.disp(id)) + ' will hear of it when they get home.'), ...gone.map(id => this.capFirst(this.disp(id)) + " is gone, and won't hear it.")].join(' ');
        if (!others) this.say(`Your "${votedGuilty ? 'guilty' : 'not guilty'}" lands in the count, out loud, in front of everyone who is here. ${later}`);
        else this.say(votedGuilty
          ? `Your "guilty" lands in the count, out loud, in front of everyone. The accused hear exactly who said it.`
          : `Your "not guilty" lands in the count, out loud. Across the fire, a jaw tightens. The accused breathe — and they'll remember who stood up.`);
      }
    } catch (e) {}
    // MOOT QUORUM (blitz-succession 2026-10-13 — Steve's exact spec): below
    // quorum NO binding verdict fires — exile/conviction need more than half
    // the living village present. The moot still met and talked; its sense
    // is advisory only, marked clearly in the fiction. The charge is NOT
    // resolved — a later quorate moot can still bind it (no double jeopardy:
    // nothing was decided). The formal demand clears so the ladder can
    // re-demand when the village is actually here.
    //
    // ADVISORY->BINDING UPGRADE PATH (sim-quorum 2026-10-13): for the later
    // moot to actually happen, the case must be re-chargeable AND
    // re-convenable. So the advisory verdict:
    // (1) releases the charged crimes (caseId cleared) — nothing was
    //     decided, so the no-double-jeopardy half-heat discount does NOT
    //     apply and the ladder's charge filters see them again;
    // (2) drops the trial tally — the re-convened moot re-draws attendance;
    // (3) stamps advisoryDay — mootAdvisoryTick re-opens the case a few days
    //     later, when the missing are (maybe) back at the fire.
    const q = this.mootQuorum(c);
    if (!q.quorum) {
      c.status = 'advisory';
      c.resolution = convicted ? 'advisory_guilty' : 'advisory_acquit';
      c.advisoryDay = this.state.scholar.day;
      c.trial = null;
      for (const id of this.mootUnheard(c)) this.mootWordWait(c, id, { path: 'advisory' });
      try {
        const j = this.justiceState();
        for (const cr of (j.crimes || [])) if (cr.caseId === c.id) cr.caseId = null;
      } catch (e) {}
      if (convicted) {
        this.say(`The count says guilty — ${guilty} for, ${total - guilty} against — but only ${q.here} of ${q.living} are here. The moot can't bind what it can't hold: this is the fire's ADVISORY sense, not a verdict. No exile. No sentence. The charge stands open until a quorate moot sits.`);
      } else {
        this.say(`The count falls short — ${guilty} for, ${total - guilty} against — but only ${q.here} of ${q.living} are here, so this isn't a clearing either. The moot's ADVISORY sense: not proven tonight. The charge stands open.`);
      }
      this.say(`"Again," someone says, feeding the fire. "The whole village this time — no more half-fires."`);
      try { this.justiceState().mootDemanded = false; } catch (e) {}
      return { advisory: true, convicted, caseId: c.id, present: q.present, living: q.living };
    }
    if (convicted) return this.sentenceCase(c);
    // acquitted: festering or vindication
    c.status = 'acquitted'; c.resolution = 'acquitted';
    this.recordJudged(c, 'acquitted');
    for (const id of this.mootUnheard(c)) this.mootWordWait(c, id, { path: 'acquitted' });
    // unified pipeline: the formal track is done — re-sync the justice ladder
    try { if (c.accused.includes(this.villagerId) && !this.mootUnheard(c).includes(this.villagerId) && typeof this.syncJusticeAfterMoot === 'function') this.syncJusticeAfterMoot('acquitted'); } catch (e) {}
    if (c.accused.includes(this.villagerId)) {
      this.say(`Not guilty. The count falls short — you breathe. But an accusation leaves a mark no verdict washes off. Some faces at the fire say they'll remember anyway.`);
      const t = this.state.village.trust || {};
      t[this.villagerId] = Math.max(0, ((t[this.villagerId]) || 10) - 8);
      return { acquitted: true, caseId: c.id };
    }
    if (this.isPlayer(c.target) && c.accused.some(a => !this.isPlayer(a))) {
      this.say(`They walk. The story stands — theirs. You'll be watching your back for a long while.`);
    }
    return { acquitted: true, caseId: c.id };
  },
  sentenceCase(c) {
    // the village chooses the sentence: the CHARGE sets the baseline, the
    // belief decides the close calls. A murder conviction norms to exile —
    // exile is a real risk — while theft needs the village baying for blood.
    // (Natural play almost never pushes avgBelief below -40, which is why the
    // old belief-only ladder exiled nobody.)
    const avg = this.avgBelief(c);
    const charge = c.charge || 'theft';
    const sev = { cannibalism: 5, murder: 4, ambush: 3, assault: 3, theft: 2, intimidation: 1 }[charge] || 1;
    // the flipped weakest bought leniency with testimony — the village honors
    // the deal, and the accomplices face the heavy sentence
    if (c.flipped) return this.resolveCase(c.id, 'exile');
    // NOBODY TO SENTENCE: every accused has already left for good. They can't
    // pay, stay, or split a fire, so the verdict says they don't come back in.
    if ((c.accused || []).length && this.mootGone(c).length === c.accused.length) {
      const g = this.mootGone(c).map(id => this.capFirst(this.disp(id)));
      this.say(`The oldest among them stands and speaks to the empty place. "${g.join(' and ')} ${g.length === 1 ? 'has' : 'have'} already gone. If they come back, they don't come in."`);
      return this.resolveCase(c.id, 'exile');
    }
    const exileAt = sev >= 4 ? -5 : sev === 3 ? -25 : -40;
    const weregildAt = -10;
    // the one the sentence is spoken to: the first accused still on Haven's roster (mootGone)
    const lead0 = (c.accused || []).find(id => !this.mootGone(c).includes(id)) || c.accused[0];
    const cname = (() => { try { return this.whoTag(lead0); } catch (e) { return 'the accused'; } })();
    // whoTag gives 'you' for the player — fine mid-sentence, but these lines
    // START the sentence, so capitalize (was: "you pays. And stays").
    const cnameCap = cname ? cname.charAt(0).toUpperCase() + cname.slice(1) : cname;
    // said to their face, or, when they are out, to the rest
    const goSay = why => `The oldest among them stands. The fire seems to lean in. "${why}${this.mootUnheard(c).includes(lead0) ? `Put what's theirs at the gate. ${cnameCap} doesn't come back in.` : `${cnameCap} — take what you can carry and go.`}"`;
    // CANNIBALISM NORM (crisis leg r24 2026-10-18): canon (docs/CORRUPTION.md)
    // — "Healthy village → exile. Discovered cannibalism fast-tracks the
    // moot; the charge outranks murder." A cannibalism conviction where the
    // norm is exile doesn't get bought down to weregild on a friendly belief
    // ledger — it was never a weregild crime. Starving villages ("horror
    // without exile") and corrupted ones keep the ladder below.
    // (Placed after cnameCap: the block reads it — a TDZ forward reference
    // here would be swallowed by the try/catch and silently fall through.)
    if (charge === 'cannibalism') {
      let norm = 'exile';
      try { norm = this.cannibalNorm ? this.cannibalNorm() : 'exile'; } catch (e) { norm = 'exile'; }
      if (norm === 'exile') {
        this.say(goSay('For eating one of us, there is one sentence. '));
        return this.resolveCase(c.id, 'exile');
      }
    }
    if (avg < exileAt) {
      this.say(goSay(''));
      return this.resolveCase(c.id, 'exile');
    }
    // a murder conviction always costs at least weregild — the village can't
    // shrug at a killing, even a shaky one
    if (avg < weregildAt || sev >= 4) {
      const payVerb = this.isPlayer(lead0) ? 'pay' : 'pays';
      const stayVerb = this.isPlayer(lead0) ? 'stay' : 'stays';
      this.say(`The sentence is spoken low, like something heavy set down. "${cnameCap} ${payVerb}. And ${stayVerb} — this time."`);
      return this.resolveCase(c.id, 'weregild');
    }
    // weak conviction → schism or cold war
    return this.resolveCase(c.id, R() < 0.5 ? 'schism' : 'cold_war');
  },

  // ---------- 8. RESOLUTIONS (the spectrum) ----------
  resolveCase(caseId, path) {
    const c = this.getCase(caseId); if (!c) return null;
    // no double jeopardy: a resolved case stays resolved
    if (c.status === 'resolved') return { resolved: true, path: c.resolution, caseId: c.id, already: true };
    const v = this.state.village;
    c.status = 'resolved'; c.resolution = path;
    this.recordJudged(c, path);
    // whoever is out hears it when they get home (mootWordTick), not now
    const unheard = this.mootUnheard(c);
    for (const id of unheard) this.mootWordWait(c, id, { path: path === 'exile' && id === c.flipped ? 'spared' : path });
    const gone = this.mootGone(c);
    const hear = c.accused.filter(a => !unheard.includes(a) && !gone.includes(a));
    const names = hear.map(a => this.whoTag(a)).join(', ');
    const namesCap = names ? names.charAt(0).toUpperCase() + names.slice(1) : names; // sentence-start, not "you pays"
    if (path === 'exile') {
      // the flipped weakest gets leniency
      const exiled = c.flipped ? c.accused.filter(a => a !== c.flipped) : c.accused;
      for (const vid of exiled) {
        if (this.isPlayer(vid)) { if (!unheard.includes(vid)) this.exilePlayer('moot'); continue; }
        // ALREADY GONE (journey-social r15 2026-10-15): an accused exiled
        // (or killed/fled) by an earlier verdict can't be exiled again —
        // sentencing the gone narrated "Deirdre is exiled" twice for one
        // leaving (transcript-verified: case_2 day 11 + case_4 day 12, seed
        // 1201 competent). The verdict still stands; there is just nobody
        // left to walk out.
        if (!(this.state.village.roster || []).includes(vid)) continue;
        if (unheard.includes(vid)) {
          this.say(`${this.capFirst(this.disp(vid))} isn't here to be told. Somebody ties up what's theirs and sets it down at the gate.`);
          continue;
        }
        this.say(`${this.displayName(vid)} is exiled. "Take what you can carry and go." The village watches them walk until the trees close.`);
      // DRAMA (Steve 2026-10-07, C1): exile is the darkest social moment
      try { this.drama('social', { type: 'exile', name: this.displayName(vid) }); } catch (e) {}
        this.removeVillager(vid, 'exiled');
        try { this.recordTrauma('exile'); } catch (e) {}
        try { if (this.createCorpse) { /* not dead — no corpse */ } } catch (e) {}
      }
      if (c.flipped && !this.isPlayer(c.flipped)) {
        // GHOST LENIENCY (journey-social r15 2026-10-15): the flipper may
        // have been exiled by an earlier verdict — no leniency line for
        // someone who isn't there (transcript-verified: "Karimi talked
        // first... leniency" for Karimi, exiled the day before).
        if ((this.state.village.roster || []).includes(c.flipped)) {
          this.say(`${this.capFirst(this.whoTag(c.flipped))} talked first. The village remembers that too — leniency, and a long probation.`);
        }
      }
    } else if (path === 'weregild') {
      // verb agreement: "you" takes "pay", a single third person takes "pays"
      const wergildVerb = (hear.length === 1 && this.isPlayer(hear[0])) || hear.length > 1 ? 'pay' : 'pays';
      for (const id of unheard) this.say(`${this.capFirst(this.disp(id))} isn't here to be told. It waits for them.`);
      for (const id of gone) this.say(`${this.capFirst(this.disp(id))} is gone: there is nobody to pay it.`);
      if (hear.length) this.say(`Food, work, public apology — ${namesCap} ${wergildVerb} it in the open, where everyone can see. The price of staying.`);
      try {
        // ONE SENTENCE, ONE PRICE, out of the payers' own food (weregildPaid).
        // Until 2026-12-27 a villager's 3000 kcal came from nobody's stores,
        // and yours was 3000 in the pantry for whatever your belly held.
        // ABSENTIA (break-it social r6 2026-10-09): the village can't collect
        // from an exile who isn't there.
        const payers = hear.filter(a => !(this.isPlayer(a) && this.state.scholar.exiled));
        if (payers.length) {
          const said = this.weregildSaid(this.weregildPaid(c, payers)).trim();
          if (said) this.say(said);
        }
        const t = v.trust || {};
        for (const a of hear) t[a] = Math.max(0, ((t[a]) || 10) - 20);
      } catch (e) { console.warn('[moot] weregild', e); }
    } else if (path === 'schism') {
      this.say(`No agreement. The village splits — not in houses, in fires. Two circles now, and the space between them.`);
      try {
        v.groups = v.groups || [];
        const a = c.accused.filter(id => !this.isPlayer(id) && !gone.includes(id));
        const b = this.npcIds().filter(id => !c.accused.includes(id)).slice(0, 4);
        // SCHISM RE-TRIGGER (break-it social r11 2026-10-10): a second
        // schism used to push a second 'feud_a'/'feud_b' — duplicate ids,
        // and the group ripple (resolveConsequence) then hit shared members
        // twice (40% x2). Feuds merge; members dedupe.
        const mergeFeud = (gid, members) => {
          if (!members.length) return;
          let g = v.groups.find(x => x && x.id === gid);
          if (!g) { g = { id: gid, kind: 'feud', members: [] }; v.groups.push(g); }
          for (const m of members) if (!g.members.includes(m)) g.members.push(m);
        };
        mergeFeud('feud_a', a);
        mergeFeud('feud_b', b);
        if (c.accused.includes(this.villagerId)) {
          const t = v.trust || {};
          t[this.villagerId] = Math.max(0, ((t[this.villagerId]) || 10) - 15);
        }
      } catch (e) {}
    } else if (path === 'player_exile') {
      this.exilePlayer('moot');
    } else { // cold_war
      this.say(`Nothing is decided. Everyone knows; no one acts. The cold war begins — polite, and poisonous.`);
      const t = v.trust || {};
      for (const a of hear) t[a] = Math.max(0, ((t[a]) || 10) - 25);
      const bs = this.betrayalState();
      bs.coldWar = (bs.coldWar || 0) + 2;
    }
    // unified pipeline: the formal track is done — re-sync the justice ladder
    try { if (c.accused.includes(this.villagerId) && !this.mootUnheard(c).includes(this.villagerId) && typeof this.syncJusticeAfterMoot === 'function') this.syncJusticeAfterMoot(path); } catch (e) {}
    return { resolved: true, path, caseId: c.id };
  },

  // ---------- 9. EXILE IS A PHASE ----------
  exilePlayer(how) {
    const s = this.state.scholar;
    // THEY'LL COME, WHICHEVER WAY YOU WERE SENT (2026-12-26): the uprising waits
    // for stage 3 (justice.js), which only the moot and the flight from it set.
    // Freeloading and the phoenix fires gave the same warning and nobody came.
    try { const j = this.justiceState(); j.exiled = true; j.exileDay = s.day; if (!(j.stage >= 3)) j.stage = 3; } catch (e) { console.warn('[betrayal] exile stage', e); }
    // CRISIS (Steve 2026-10-09): the schism — the moot cast YOU out.
    try { if ((how === 'moot' || how === 'freeload') && this.fireCrisis) this.fireCrisis('schism', { name: 'You' }); } catch (e) { console.warn('[betrayal] fireCrisis', e); }
    this.say(`Exiled. You leave with what you carry — nothing more. Behind you, Haven keeps its fire. Ahead: the world, which just got much bigger.`);
    // DEFIED-EXILE GRACE (journey-social 2026-10-11): the deadline is spoken
    // aloud — defiance has to be a choice, not a surprise. justiceTick gives
    // until dawn: still on Haven's ground after the sentence day = uprising.
    this.say(`Be off Haven\u2019s ground by dawn. Still here when the sun\u2019s up, and they won\u2019t ask twice \u2014 they\u2019ll come.`);
    // AUDIO (Steve 2026-10-06): footsteps receding, the village hum thinning.
    try { this.audioEvent('exileWalk'); } catch (e) {}
    try { this.journalNote && this.journalNote('village', 'exile', 'Exiled (' + how + '). Walking.'); } catch (e) {}
    // the old village continues; gossip carries your name
    try { this.seedGossip('exile_' + s.day, { trustworthy: -15 }, this.npcIds().slice(0, 4)); } catch (e) {}
    s.exiled = true;
    s.exileHow = how || null; // which road out (moot, fled, phoenix): the run's own receipt
    s.exileStartDay = s.day;
    s.exileReturnCount = 0; // EXILE REFRAIN (crisis leg r28): fresh exile, fresh refrain count // the solo clock starts now — founding takes 7+ days alone
    s.founding = null; // any previous founding project is gone with the old life
    // GHOST-QUEST CLOSURE (break-it social r9 2026-10-09): exile is a hard
    // reset — the giver is at the old fire, you're walking. An errand for
    // someone who just cast you out doesn't survive the road. Quests with no
    // giver (System tasks) cross with you.
    try {
      const q = s.activeQuest;
      if (q && q.giver) {
        s.activeQuest = null;
        this.say(`Whatever ${q.giverName || 'they'} asked of you stays at the old fire. You're done running errands for people who walked you out.`);
      }
    } catch (e) {}
    // EXILE ENDS THE JOIN (drifter break-it r4 2026-10-08): exilePlayer used
    // to leave a live join in place — the exiled bearer kept another fire's
    // seat (phantom mouth in every simVillageDay), kept their probation, and
    // a later foundHaven() forked a "hard reset" new haven whose founder was
    // still joined elsewhere, so the estranged meal gate refused them their
    // own pantry. Exile, like death (ledger.js r3), lapses the join: seat
    // released, join state cleared. What crosses the road with you: yourself,
    // your Codex, your pack. Nothing else.
    try {
      const jvId = s.joinedVillage;
      if (jvId) {
        const jv = (this.state.otherVillages || []).find(x => x.id === jvId);
        if (jv) jv.population = Math.max(0, (jv.population || 1) - 1);
        s.joinedVillage = null;
      }
      s.probation = null;
    } catch (e) {}
    // TENT ROOMS (break-it camps r11 2026-10-10): exile walks you out of the
    // village — and out of the tent. The old code left s.insideTent (and any
    // pending tent breach) set: the engine kept believing you were inside a
    // tent standing back at the old fire, so shelteredFromSky(), the tent
    // room screen, and the tent's interior fire all worked from tiles away —
    // remote cooking, storm shelter with no canvas, "Rain hammers the canvas"
    // while walking open ground. Same class as the death path (ledger.js
    // camps-3). The pitched tent itself STAYS — walk back and reclaim it.
    try {
      if (s.insideTent) {
        s.insideTent = null; s.tentSmoke = 0;
        this.say('You crawl out of the tent — canvas, poles, your fire pan. It stays pitched behind you; maybe you\'ll walk back for it. The road takes everything else.');
      }
      this.pendingEncounter = false; this.pendingMonsterId = null; this.pendingInTent = false;
      // RAID-PROVENANCE (sim-raidname-fix-b): exile ends the
      // pending — its shadow dies with it, never stale-matches
      // a later same-species fight.
      this.raidPendingMonsterId = null;
    } catch (e) {}
    // EXILE LEAVES THE HALL (break-it social r11 2026-10-10): exilePlayer
    // never cleared s.insideHaven — an exiled player kept 'inside' pantry
    // access to the hall they'd been walked out of ("The pantry is in the
    // hall. Your hands are not" — but their hands were). The walk-out is
    // physical too.
    try { if (s.insideHaven) s.insideHaven = null; } catch (e) {}
    try { this.recordTrauma('exile'); } catch (e) {}
    return true;
  },
  // villageRoom: beds and bowls are finite. A village has room or it doesn't —
  // no forcing your way in. Capacity is set at generation; lazily repaired
  // for older saves.
  villageRoom(ov) {
    if (!ov) return 0;
    if (ov.capacity == null) ov.capacity = (ov.population || 8) + 1 + (R() < 0.5 ? 1 : 0);
    return Math.max(0, ov.capacity - (ov.population || 0));
  },
  // petition a nearby village: they judge you. They've heard things.
  // opts: { giftKcal } — food offered from your pack. Gifts and skills
  // genuinely move the needle; exile alone no longer auto-dooms you.
  petitionVillage(villageId, opts) {
    opts = opts || {};
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    // DRIFTER BREAK-IT 2026-10-10: petitioning the village you already belong
    // to used to run the full judgment (and spend your gift) before
    // joinVillageReal re-added a phantom seat. Refuse early, honestly.
    if ((this.state.scholar || {}).joinedVillage === villageId) {
      this.say(`You're already one of ${ov.name}'s. No need to petition your own fire.`);
      return true;
    }
    // FACE TO FACE (break-it travel 2026-10-09): "Approach & petition" means
    // approach. The card used to offer petition to exiles from across the
    // map — a tap on a seen-but-distant tile joined a village you'd never
    // walked to (no travel, no danger, and the probation clock only ticks at
    // their fire, so you'd be "in" while standing miles away). Every other
    // village action already gates on proximity (villageTalk, villageShareFood
    // at dist<=1; studyVillageCodex at dist<=2) — petition was the outlier.
    const pdist = Math.abs((ov.x || 0) - ((this.map && this.map.px) || 0)) +
                  Math.abs((ov.y || 0) - ((this.map && this.map.py) || 0));
    if (pdist > 1) {
      this.say(`You're not at ${ov.name} yet — walk to their fire first. Petition happens face to face.`);
      return false;
    }
    // CAPACITY FIRST: a full village can't take you, no matter the plea.
    // It's not judgment. It's arithmetic.
    if (this.villageRoom(ov) <= 0) {
      this.say(`${ov.name} listens — then shakes their heads. "We'd take you. There's just no room. Every bed's full, every bowl spoken for." It's not unkind. It's full.`);
      return false;
    }
    // catch-up: they've lived
    try { this.catchUpSim(ov); } catch (e) {}
    let judgment = 50;
    const s = this.state.scholar;
    if (s.exiled) {
      const crimes = this.knownCrimes();
      if (crimes.some(c => c.type === 'murder')) judgment -= 35;
      else if (crimes.some(c => c.type === 'attack')) judgment -= 20;
      else judgment -= 12; // exiled is exiled — they've heard
    }
    // gossip precedes you: your home village's stories travel.
    // your OWN exile notice is already priced in the crime penalty above —
    // counting it again was double jeopardy (and made petition impossible).
    try {
      const bad = ((this.state.village.gossip || []).filter(g =>
        g.dims && (g.dims.trustworthy || 0) < -5 &&
        String(g.action || '').indexOf('exile_') !== 0)).length;
      judgment -= Math.min(16, bad * 4);
    } catch (e) {}
    // THE VILLAGE'S NAME TRAVELS (membership.js memberReputationAbroad —
    // break-it regional 2026-10-09): a Haven member in good standing is
    // vouched for by the name; the severed carry the cut with them.
    try { if (this.memberReputationAbroad) judgment += this.memberReputationAbroad(this.villagerId); } catch (e) {}
    // GIFTS: food offered from your pack speaks louder than words.
    // You can only give what you carry.
    let giftGiven = 0;
    try {
      const have = this.playerPackKcal();
      const offered = Math.max(0, Math.round(opts.giftKcal || 0));
      // real food only, whole-unit spends: the gift is what actually left the pack
      giftGiven = offered > 0 && have > 0 ? this.playerPackSpend(Math.min(offered, have)) : 0;
      if (giftGiven > 0) {
        if (giftGiven >= 1500) judgment += 12;
        else if (giftGiven >= 700) judgment += 8;
        else judgment += 4;
      }
    } catch (e) {}
    // SKILLS: reading the room helps you plead your case.
    try {
      const readLvl = ((this.state.codex.skills || {}).read_people || {}).level || 0;
      judgment += Math.min(9, readLvl * 3);
    } catch (e) {}
    judgment += R() * 20 - 10; // noise: they're people, not calculators
    if (judgment >= 45) {
      const giftNote = giftGiven > 0 ? ` The food you laid down didn't hurt.` : '';
      this.say(`${ov.name} listens. Argues. Votes. "You can stay. Probation. Fourteen days to prove you're not what they said." It's more than you had yesterday.${giftNote}`);
      try { this.joinVillageReal(villageId); } catch (e) { s.joinedVillage = villageId; }
      try { this.rejoinMembership && this.rejoinMembership(); } catch (e) {}
      return true;
    }
    // The gift is spent either way — that keeps the judgment roll honest (a
    // gift you get back on rejection would be a free re-roll). But a village
    // that takes your food owes you the honesty of saying so: 700 kcal must
    // never vanish into the void silently.
    const giftNote = giftGiven > 0
      ? ` They take your food — all ${giftGiven} kcal of it — and turn you away anyway.`
      : '';
    this.say(`${ov.name} turns you away. "We've heard about Haven." The door — there is no door, it's a clearing, but it closes anyway.${giftNote}`);
    return false;
  },
  // joinVillageReal: you enter THEIR social web fresh. The old village is
  // archived (hard reset — no continued residence with your exilers). Here
  // you start wary and low: trust 5, half shares, 14 days of probation served
  // at their fire. Earn it or you're back on the road.
  joinVillageReal(villageId) {
    const s = this.state.scholar;
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    // DRIFTER BREAK-IT 2026-10-10: rejoining the village you're ALREADY joined
    // to re-ran the whole join: population +1 (a phantom seat feeding a
    // phantom mouth in every simVillageDay), trust reset to 5, and a fresh
    // 14-day probation — a voted-in full member who re-petitioned lost their
    // standing and the village gained a ghost. Join is idempotent now.
    if (s.joinedVillage === villageId) {
      this.say(`You're already one of ${ov.name}'s — no new probation, no new vote. ${(this.tableKnown && this.tableKnown()) ? "The seat's yours." : 'You belong there already.'}`);
      return true;
    }
    // DRIFTER BREAK-IT r3 2026-10-08: switching villages released nothing —
    // the abandoned village kept the player's seat and fed a phantom mouth
    // in every simVillageDay forever. Give the seat back first.
    const prevId = s.joinedVillage;
    if (prevId && prevId !== villageId) {
      const prev = (this.state.otherVillages || []).find(x => x.id === prevId);
      if (prev) prev.population = Math.max(0, (prev.population || 1) - 1);
    }
    const old = this.state.village || {};
    this.state.pastVillages = this.state.pastVillages || [];
    if (!this.state.pastVillages.includes(old)) this.state.pastVillages.push(old);
    this.state.oldVillage = this.state.oldVillage || old.name;
    ov.population = (ov.population || 0) + 1;
    ov.trust = 5; // wary — you're the exile they took a chance on
    s.joinedVillage = villageId;
    s.exiled = false;
    s.drifting = false;
    s.founding = null;
    s.probation = { villageId, daysLeft: 14 };
    try { this.justiceState().exiled = false; } catch (e) {}
    try { this.journalNote && this.journalNote('village', 'join', 'Joined ' + ov.name + ' on probation — 14 days at their fire to prove it.'); } catch (e) {}
    try { this.audioEvent && this.audioEvent('joinVillage'); } catch (e) {}
    this.say(`Fourteen days. You eat half shares, you work full days, and at the end they vote again. You're not one of them — not yet. You're the chance they took. Don't waste it.`);
    return true;
  },
  // adoptJoinedVillage: THE JOINED VILLAGE BECOMES THE STORY (Steve
  // 2026-11-15: "You can join a new village as a player and then that
  // village is the new story."). Runs once the bearer is voted in (no
  // probation left). The foreign village stops being a far record and
  // becomes state.village: its people become real villagers (heirs, if
  // the bearer dies), its stores become the pantry, its fire the home
  // tile. The office goes with the bearer (Codex, arc, ladder, Table
  // standing, abilities, pack). The old village is closed out honestly:
  // archived into pastVillages with a closing record, its tile retagged so
  // it never reads as this bearer's fire (same rule as _forkNewHaven). The
  // severing stays on the old village's own record: they still remember.
  // Returns the new village object, or null when there is nothing to adopt.
  adoptJoinedVillage(opts) {
    opts = opts || {};
    const s = this.state.scholar || {};
    const jvId = s.joinedVillage;
    if (!jvId || s.probation) return null;
    const ov = (this.state.otherVillages || []).find(x => x && x.id === jvId);
    if (!ov) return null;
    const pid = this.villagerId;
    const day = s.day || 0;
    const old = this.state.village || {};
    // 1. close out the old village: archived, its own story now
    this.state.pastVillages = this.state.pastVillages || [];
    if (!this.state.pastVillages.includes(old)) this.state.pastVillages.push(old);
    this.state.oldVillage = this.state.oldVillage || old.name;
    try { old.closedOut = { day, how: 'bearer-joined-elsewhere', to: ov.name || null, bearer: pid }; } catch (e) { console.warn('[betrayal] closedOut', e); }
    const playerChar = ((old.rosterChars || {})[pid]) || ((this.data.villagers || []).find(x => x && x.id === pid)) || null;
    // 2. their people become persons (the far record held only name/age)
    try { if (!Array.isArray(ov.roster) && typeof this.genVillageRoster === 'function') this.genVillageRoster(ov); } catch (e) { console.warn('[adopt] roster', e); }
    const adults = (ov.roster || []).filter(p => p && p.alive !== false && (p.age || 18) >= 18);
    const seats = Math.max(0, Math.min(adults.length, Math.max(1, (ov.population || 1) - 1), 11));
    const used = this._usedNames || new Set();
    const people = [];
    for (let i = 0; i < seats; i++) {
      let person = null;
      try { person = (typeof this.genCharacter === 'function') ? this.genCharacter({ usedNames: used }) : null; } catch (e) { console.warn('[adopt] person', e); }
      if (!person) continue;
      person.id = 'gen_adopt_' + ov.id + '_' + i;
      if (adults[i] && adults[i].age) person.age = adults[i].age;
      person.homeVillage = ov.name || null;
      people.push(person);
    }
    const trust0 = Math.max(10, Math.min(60, Math.round(ov.trust || 15)));
    const kcal = Math.max(0, Math.round(ov.pantryKcal || 0));
    const v = {
      name: ov.name || 'the village', day: ov.day || 1, season: old.season || 'spring',
      px: ov.x, py: ov.y,
      // their stores, as stores: what the far record called pantryKcal
      pantry: kcal >= 400 ? [{ name: 'Stored food', kcalEach: 400, units: Math.floor(kcal / 400), spoilDay: day + 90, safe: true, kg: 0.4, unit: 'measure' }] : [],
      pantryKcal: 0,
      water: { clean: 6, dirty: 0 }, waterL: 6, morale: 'steady', favor: 0, fallen: [],
      roster: [pid].concat(people.map(p => p.id)),
      villagers: [pid].concat(people.map(p => p.id)),
      rosterChars: {},
      trust: { [pid]: trust0 },
      buildingType: 'haven', spawnBuilding: `${ov.name || 'the village'}'s longhouse`,
      needs: {}, memory: {}, requests: {}, assignments: {}, sharedKnowledge: {},
      grief: 0, cheer: 0, conflicts: [], groups: [], gossip: [], truthClaims: [],
      taught: {}, familiar: {}, taughtByPlayer: {}, met: {},
      positions: {}, nodePos: {}, away: {},
      adoptedFrom: { id: ov.id, day, oldVillage: old.name || null },
    };
    if (playerChar) v.rosterChars[pid] = playerChar;
    this.data.villagers = this.data.villagers || [];
    for (const p of people) {
      v.rosterChars[p.id] = p;
      v.trust[p.id] = trust0;
      if (!this.data.villagers.some(x => x && x.id === p.id)) this.data.villagers.push(p);
    }
    try { v.familiar[pid] = ((old.familiar || {})[pid] || []).slice(); } catch (e) { v.familiar[pid] = []; }
    // THE FOLD-IN (Steve 2026-11-18: a village about to collapse "might
    // combine with yours or vice versa"): with opts.carry, every living Haven
    // villager comes along, with their trust and health.
    const carried = [];
    if (opts.carry) {
      for (const id of (old.roster || [])) {
        if (!id || id === pid || v.roster.indexOf(id) >= 0) continue;
        let dead = false;
        try { dead = this.deadMarked ? !!this.deadMarked(id) : false; } catch (e) { console.warn('[adopt] carry dead', e); }
        if (dead) continue;
        let rc = (old.rosterChars || {})[id] || null;
        try { if (!rc && this.vpOf) rc = this.vpOf(id); } catch (e) { console.warn('[adopt] carry person', e); }
        v.roster.push(id); v.villagers.push(id);
        if (rc) v.rosterChars[id] = rc;
        v.trust[id] = ((old.trust || {})[id] != null) ? old.trust[id] : 20;
        if (old.health && old.health[id] != null) { v.health = v.health || {}; v.health[id] = old.health[id]; }
        this.carryPersonKnowledge(old, v, id);
        carried.push(id);
      }
      if (old.trust && old.trust[pid] != null) v.trust[pid] = Math.max(v.trust[pid], old.trust[pid]);
      v.foldedFrom = { village: old.name || null, people: carried.length, day };
    }
    // 3. the map: their fire is home; the old fire is not this bearer's
    try {
      const t = this.tileAt ? this.tileAt(ov.x, ov.y) : null;
      if (t) { t.type = 'haven'; t.isHaven = true; }
    } catch (e) { console.warn('[adopt] tile', e); }
    try {
      const ot = this.tileAt ? this.tileAt(old.px, old.py) : null;
      if (ot && (old.px !== ov.x || old.py !== ov.y)) { ot.type = 'oldhaven'; ot.isHaven = false; ot.pastVillage = old.name; }
    } catch (e) { console.warn('[adopt] old tile', e); }
    this.state.otherVillages = (this.state.otherVillages || []).filter(x => x !== ov);
    this.state.village = v;
    try { this.genGroups(); } catch (e) { console.warn('[adopt] groups', e); }
    // their people know what their far record says they lived
    try { this.adoptedKnowFarRecord(ov, people); } catch (e) { console.warn('[adopt] far record', e); }
    // 4. the bearer: a member here, the exile and the join both over
    s.joinedVillage = null; s.probation = null;
    s.exiled = false; s.drifting = false; s.founding = null; s.codexCut = false;
    s.insideHaven = null;
    try { this.justiceState().exiled = false; } catch (e) { console.warn('[betrayal] justiceState', e); }
    try { this.state.pendingRaid = null; } catch (e) { console.warn('[betrayal] pendingRaid', e); }
    s.adoptions = s.adoptions || [];
    s.adoptions.push({ from: old.name || null, to: v.name, day, people: people.length, carried: carried.length });
    try { this.journalNote && this.journalNote('village', 'adopted', `${v.name} is home now. ${old.name || 'The old village'} goes on without me.`); } catch (e) { console.warn('[betrayal] journalNote', e); }
    if (opts.carry) this.say(`🔥 ${old.name || 'Haven'} folds into ${v.name}. ${carried.length ? carried.length + ' of yours walk in beside you' : 'You walk in alone'}, and ${people.length} of theirs make room. One fire now, and it is yours to keep alive.`);
    else this.say(`🔥 ${v.name} is home now: their fire, their arguments, their dead to bury. ${people.length} people who voted you in, and they are yours to keep alive.`);
    this.say(`${old.name || 'The old village'} is behind you. Its story goes on without you, and you are not in it anymore. If you fall now, ${v.name} chooses who picks up the Codex.`);
    try { this.recordMoment(`${this.displayName ? this.displayName(pid) : 'The bearer'} made ${v.name} home.`); } catch (e) { console.warn('[betrayal] recordMoment', e); }
    try { if (typeof this.metaUnlock === 'function') this.metaUnlock('mx-adopted'); } catch (e) { console.warn('[betrayal] metaUnlock', e); }
    return v;
  },
  // carryPersonKnowledge(old, v, id): A PERSON WALKS IN WITH WHAT THEY KNOW.
  // The fold-in (and a scattered party's adoption) carried Haven's people
  // with their trust and health only; their tracks, skills, abilities,
  // plants and the ground they had walked live on the village record, so
  // they arrived as blank as strangers (found 2026-12-16 while seeding the
  // far record's people). Who someone is goes with them: every per-person
  // store of what they know and can do. Day stamps and where they stood
  // inside the old house stay behind.
  carryPersonKnowledge(old, v, id) {
    if (!old || !v || !id) return 0;
    const copyOf = (x) => { try { return (x && typeof x === 'object') ? JSON.parse(JSON.stringify(x)) : x; } catch (e) { console.warn('[adopt] carry copy', e); return x; } };
    const keeps = ['npcXp', 'npcSkills', 'npcSkillsSeeded', 'npcAbilities', 'npcGifts', 'npcBurn', 'npcGodhood', 'npcGodpath', 'npcKnow',
      'npcKnacks', 'npcKnackSlotted', 'npcSynergies', 'npcSynergyDays', 'npcBuild', 'npcSecondWind',
      'familiar', 'taught', 'taughtByPlayer', 'plantKnowledge', 'mapmem'];
    let n = 0;
    for (const k of keeps) {
      const src = old[k];
      if (!src || typeof src !== 'object' || Array.isArray(src) || src[id] == null) continue;
      v[k] = v[k] || {};
      v[k][id] = copyOf(src[id]); // the archived village keeps its own record
      n++;
    }
    if (old.npcXp && old.npcXp[id] && old.trackScale != null && v.trackScale == null) v.trackScale = old.trackScale;
    // the ground they walked (villager-brain place memory, where they are from)
    const ob = old.vbrain || null;
    if (ob && ((ob.places && ob.places[id]) || (ob.origin && ob.origin[id]))) {
      v.vbrain = v.vbrain || {};
      for (const k of ['places', 'origin', 'home']) {
        if (ob[k] && ob[k][id] != null) { v.vbrain[k] = v.vbrain[k] || {}; v.vbrain[k][id] = copyOf(ob[k][id]); n++; }
      }
    }
    return n;
  },
  // farRecordKnows(key, lived): what a home villager knows after `lived`
  // days (migration.json adoptKnow.byDay[key]: field, expertField,
  // practice, expertPractice, places), the measured points joined by
  // straight lines and held at the last (never past what was measured).
  // The far record's people are read through it: adoptedKnowFarRecord, and
  // the scatter's "a skill they lack" (their best hands' level at the land).
  farRecordKnows(key, lived) {
    const B = ((((this.data || {}).migration || {}).adoptKnow) || {}).byDay || {};
    const days = Array.isArray(B.days) ? B.days : [];
    const ys = B[key];
    const d = Math.max(0, Number(lived) || 0);
    if (!Array.isArray(ys) || !days.length || ys.length !== days.length) return 0;
    if (d <= days[0]) return ys[0];
    for (let i = 1; i < days.length; i++) {
      if (d <= days[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (d - days[i - 1]) / Math.max(1, days[i] - days[i - 1]);
    }
    return ys[ys.length - 1];
  },
  // adoptedKnowFarRecord(ov, people): THE FAR RECORD'S PEOPLE KNOW THEIR
  // LAND (coordinator 2026-12-16, through people: "Give an adopted
  // neighbour's people the field tracks and place knowledge their far
  // record implies"). A neighbour lived every day of its far record
  // (catchUpSim / simVillageDay): it foraged the ground around its fire,
  // worked its focus, and learned the plants of its profile. When it becomes
  // the story, its people are persons for the first time; without this they
  // knew nothing they had lived. Each adopted person comes to what a home
  // villager knows after as many days (migration.json adoptKnow.byDay,
  // measured on the home village; its experts, the first profile.experts
  // seats, to what the two most practised home villagers know):
  //   - field-track XP, through the one track engine, so skills and sheets
  //     come as for anyone (never less than they already have);
  //   - practice in the village's focus duty (a fisher village fished);
  //   - the plants of their profile and codex, as knowledge they brought;
  //   - that many tiles of their turf (the ground simVillageDay forages),
  //     nearest the fire first, as walked ground with today's yield
  //     (villager-brain vbrainKnowTurf).
  // Returns a summary for tests and sims.
  adoptedKnowFarRecord(ov, people) {
    const v = this.state.village;
    if (!v || !ov || !Array.isArray(people) || !people.length) return null;
    const C = ((this.data || {}).migration || {}).adoptKnow || {};
    const at = (key, d) => this.farRecordKnows(key, d);
    const prof = ov.knowledgeProfile || {};
    // Their day counts the days they have lived (every village lives each
    // night, P1 2026-12-29; the old catch-up lived today early, hence the -1).
    const lived = Math.max(0, Math.round(ov.day || 0));
    const experts = Math.min(people.length, Math.max(0, (prof.experts || []).length));
    const task = ((C.focusTask || {})[prof.focus || 'forager']) || null;
    const plants = [];
    for (const pid of Object.keys(prof.plants || {}).concat(Object.keys(((ov.codex || {}).plants) || {}))) {
      if (plants.indexOf(pid) < 0) plants.push(pid);
    }
    const ring = Math.max(0, C.turfRing | 0);
    const placeN = Math.round(at('places', lived));
    const out = { lived, experts, task, plants: plants.length, field: [], practice: [], places: [] };
    v.familiar = v.familiar || {};
    people.forEach((p, i) => {
      if (!p || !p.id) return;
      const expert = i < experts;
      const want = Math.round(at(expert ? 'expertField' : 'field', lived));
      const have = this.npcXp ? (this.npcXp(p.id).field || 0) : 0;
      if (want > have && this.gainTrackXP) this.gainTrackXP(p.id, 'field', want - have, 'far-record');
      out.field.push(Math.max(want, have));
      const reps = task ? Math.round(at(expert ? 'expertPractice' : 'practice', lived)) : 0;
      if (reps > 0) { p.practice = p.practice || {}; p.practice[task] = Math.max(p.practice[task] || 0, reps); }
      out.practice.push(reps);
      const fam = v.familiar[p.id] = v.familiar[p.id] || [];
      for (const pid of plants) if (fam.indexOf(pid) < 0) fam.push(pid);
      const n = (ring && placeN > 0 && this.vbrainKnowTurf) ? this.vbrainKnowTurf(p.id, ov.x, ov.y, ring, placeN) : 0;
      out.places.push(n);
    });
    v.adoptedFrom = Object.assign(v.adoptedFrom || {}, { knew: { lived, plants: plants.length, task, places: placeN } });
    return out;
  },
  // probationTick: served at their fire — away days don't count. At day zero
  // they vote: trust 15+ and you're in; below it, you're back on the road and
  // the exile phase resumes (the road, not the sentence).
  probationTick() {
    const s = this.state.scholar;
    const p = s.probation;
    // OLD SAVES (loss model 2026-11-15): a voted-in join saved before
    // adoption existed still points at the old village. It becomes the
    // story at the next dawn.
    if (!p) { if (s.joinedVillage) { try { this.adoptJoinedVillage(); } catch (e) { console.warn('[adopt] dawn', e); } } return; }
    const ov = (this.state.otherVillages || []).find(x => x.id === p.villageId);
    if (!ov) {
      // BREAK-IT (social 2026-10-08): the village record can vanish
      // mid-probation (scattered, destroyed). The old code cleared the
      // probation but left exiled=false with a stale joinedVillage — the
      // player was NOWHERE: drift() said "you have a home", petition
      // couldn't find it, no village card, no way forward. The road takes
      // you back: exile state restored so drift/petition/founding are all
      // reachable again.
      s.probation = null;
      s.joinedVillage = null;
      s.exiled = true;
      s.drifting = true;
      s.exileStartDay = s.day;
      s.exileReturnCount = 0; // EXILE REFRAIN (crisis leg r28): fresh exile, fresh refrain count
      try { this.journalNote && this.journalNote('village', 'lost', 'The village that took you in is gone — scattered or destroyed. Back on the road.'); } catch (e) {}
      this.say(`The fires went out. Whether they scattered or something worse found them, there's no one left to vote you in — just cold ground where a village was. The road takes you back. Petition somewhere else, or build your own fire.`);
      return;
    }
    const d = this.map ? (Math.abs((ov.x || 0) - this.map.px) + Math.abs((ov.y || 0) - this.map.py)) : 99;
    if (d > 1) return; // not at their fire — the clock waits
    p.daysLeft -= 1;
    if (p.daysLeft === 4) this.say(`Four days of probation left at ${ov.name}. They're watching — kindly, but watching. Work. Share. Be useful.`);
    if (p.daysLeft > 0) return;
    s.probation = null;
    if ((ov.trust || 0) >= 15) {
      try { this.journalNote && this.journalNote('village', 'member', 'Voted in at ' + ov.name + ' — full shares, full voice.'); } catch (e) {}
      this.say(`${ov.name} votes again. This time it's not close. "You're one of us now." Full shares. Full voice. The exile is a story you tell, not a name you wear.`);
      // THE NEW STORY (Steve 2026-11-15): "You can join a new village as a
      // player and then that village is the new story."
      try { this.adoptJoinedVillage(); } catch (e) { console.warn('[adopt] vote', e); }
    } else {
      ov.population = Math.max(0, (ov.population || 1) - 1);
      s.joinedVillage = null;
      s.exiled = true;
      s.drifting = true;
      s.exileStartDay = s.day;
      s.exileReturnCount = 0; // EXILE REFRAIN (crisis leg r28): fresh exile, fresh refrain count
      try { this.journalNote && this.journalNote('village', 'rejected', 'Turned away from ' + ov.name + ' after probation — back on the road.'); } catch (e) {}
      this.say(`${ov.name} votes. "We tried." They don't meet your eyes when they say it. Your bed goes to someone else's cousin. The road takes you back — petition somewhere else, or build your own fire.`);
    }
  },
  // drift: solo, between villages. The wild provides, or it doesn't.
  // A state, not a place — petition or founding ends it.
  drift() {
    const s = this.state.scholar;
    if (!s.exiled) { this.say('You have a home. Drifting is for the cast-out.'); return null; }
    if (s.drifting) return true;
    s.drifting = true;
    s.driftStartDay = s.day;
    this.say(`You drift. No fire but yours, no roof but weather, no eyes but the sky's. The wild doesn't judge — it just charges.`);
    return true;
  },
  // driftTick: one roll per day while drifting. Minimal, honest: food found
  // or not, weather kind or not, the occasional stranger on the same road.
  // Drifting too long wears on you — it's a road, not a home.
  driftTick() {
    const s = this.state.scholar;
    if (!s.drifting || !s.exiled) return;
    const r = R();
    if (r < 0.22) {
      const gain = 400 + Math.round(R() * 600);
      // BANK CAP (break-it food r3 2026-10-08): kcalCap() is the one number.
      const room=Math.max(0,(this.kcalCap ? this.kcalCap() : 3000)-(s.kcal || 0));
      s.kcal = this.bellyAfter((s.kcal || 0) + gain);
      // Mixed roots, grubs and game are an actual meal with no plant-only origin.
      this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:gain,nourishment:Math.min(gain,room)}],'drifting');
      this.say(`Drifting: a lucky stretch — roots, grubs, a bird too slow. +${gain} kcal. The wild provides, today.`);
    } else if (r < 0.38) {
      const loss = 200 + Math.round(R() * 300);
      s.kcal = Math.max(0, (s.kcal || 0) - loss);
      s.energy = Math.max(0, (s.energy || 0) - 10);
      this.say(`Drifting: cold rain, no shelter, nothing found. −${loss} kcal. The wild charges, today.`);
    } else if (r < 0.48) {
      s.energy = Math.min(100, (s.energy || 0) + 15);
      this.say(`Drifting: a dry overhang, a real night's sleep under it. You wake up almost human.`);
    } else if (r < 0.56) {
      // the road has other walkers
      this.say(`Drifting: another walker on the same road — wary, like you. You share a fire, no names. It helps more than you'd admit.`);
      try { this.recordTrauma && this.recordTrauma('drift_kindness'); } catch (e) {}
      s.driftMet = (s.driftMet || 0) + 1;
    } else if (r < 0.64) {
      // smoke on the horizon — the road has neighbors. Discovery for exiles
      // sizing up where to petition.
      try {
        const px = this.map?.px ?? 3, py = this.map?.py ?? 3;
        let best = null, bd = 99;
        for (const v of (this.state.otherVillages || [])) {
          const d = Math.abs((v.x || 0) - px) + Math.abs((v.y || 0) - py);
          if (d < bd) { bd = d; best = v; }
        }
        if (best && bd > 1) {
          const dx = (best.x || 0) - px, dy = (best.y || 0) - py;
          const dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north');
          best.hinted = true;
          this.say(`Drifting: smoke on the horizon, ${dir} — a thin column, cooking fires. Someone lives that way. Walk ${dir} and see who has room.`);
        } else if (best) {
          this.say(`Drifting: you're close enough to smell ${best.name}'s cooking fires. Walk in or walk on.`);
        }
      } catch (e) {}
    }
    // loneliness accrues: drift is a road, not a home
    s.driftDays = (s.driftDays || 0) + 1;
    if (s.driftDays === 7) this.say(`A week of drifting. You're starting to talk to yourself. Petition somewhere, or build a fire of your own.`);
    if (s.driftDays > 0 && s.driftDays % 10 === 0) {
      try { this.recordTrauma('drift_lonely'); } catch (e) {}
      this.say(`${this.pluralize(s.driftDays, 'day')} drifting. The quiet is getting loud.`);
    }
  },
  // villageCard: the 🏘️ tile UI reads this. Pure data — the UI renders buttons.
  villageCard(villageId) {
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    // FOG (break-it travel 2026-10-09): the card names the village, its size,
    // and its focus — that's earned knowledge. The map tap handler used to
    // call this for any generated village on the tapped tile, so tapping
    // fogged tiles leaked undiscovered villages by name. renderMap already
    // gates the 🏘️ icon on seenTiles; the card holds the same line.
    // HIVE SIGHT (break-it travel 2026-10-10): hive_mind's earned alien sense
    // passes this gate — the ability's whole promise is "(map reveals)". The
    // card's actions still gate themselves on face-to-face proximity below.
    try {
      const seenHow = (typeof this.mapSeen === 'function') ? this.mapSeen(ov.x, ov.y) : null;
      const hive = (typeof this.hiveSight === 'function') ? this.hiveSight() : false;
      if (!seenHow && !hive) return null;
    } catch (e) { return null; }
    const s = this.state.scholar;
    // proximity, computed once: every action on this card is face to face.
    const vpdx = Math.abs((ov.x || 0) - ((this.map && this.map.px) || 0));
    const vpdy = Math.abs((ov.y || 0) - ((this.map && this.map.py) || 0));
    const atFire = (vpdx + vpdy) <= 1;
    const prof = ov.knowledgeProfile || {};
    const focusWord = { fisher: 'fishing folk', forager: 'foragers', farmer: 'farmers', scavenger: 'scavengers' }[prof.focus] || 'survivors';
    // trust is legible: you can see where you stand with them.
    const trustWord = !ov.trust ? '' :
      ov.trust >= 60 ? ' · they trust you deeply' :
      ov.trust >= 30 ? ' · they trust you' :
      ov.trust >= 10 ? ' · they know your face' : ' · wary of you';
    // room is legible to an exile sizing up their options
    let roomWord = '';
    if (s.exiled) {
      const room = this.villageRoom(ov);
      roomWord = room > 0 ? ` · room for ${room}` : ' · no room';
    }
    const card = {
      name: ov.name,
      sub: `${ov.population || '?'} people · ${this.pluralize(ov.day || 0, 'day')} in · ${focusWord}${trustWord}${roomWord}`,
      actions: [],
    };
    if (s.exiled) {
      // "Approach & petition" is honest only at their fire — petitionVillage
      // refuses from afar, so the button must not promise it from afar.
      if (atFire) {
        let pack = 0;
        try { pack = this.playerPackKcal(); } catch (e) {}
        card.actions.push({ id: 'petition', label: '🙏 Approach & petition', hint: `They've heard the gossip. (You carry ~${pack} kcal of food — offering some helps.)`, giftKcal: 0 });
        if (pack >= 700) card.actions.push({ id: 'petition', label: '🙏 Petition + offer food (700 kcal)', hint: 'A real offering. Costs you.', giftKcal: 700 });
        if (pack >= 1500) card.actions.push({ id: 'petition', label: '🙏 Petition + offer a feast (1500 kcal)', hint: 'More than a day\'s food. Hard to refuse.', giftKcal: 1500 });
      } else {
        card.hint = 'Walk to the edge of the map to travel there — petition happens face to face.';
      }
    } else {
      // DRIFTER: you're a traveler, not an exile. If you're AT their fire,
      // you can sit and talk. From across the map, all you get is the smoke.
      if (atFire) {
        const talkHint = (ov.trust || 0) >= 10
          ? 'Trade news and plant knowledge. Takes time — stories aren\'t fast.'
          : 'Trade news. They\'ll share real knowledge once they know your face — come back.';
        card.actions.push({ id: 'talk', label: '💬 Sit & talk (a while)', hint: talkHint });
        // STUDY THEIR CODEX (break-it knowledge 2026-10-08): studyVillageCodex
        // was engine-only — no UI ever called it, so systemIntegrationLevel
        // could never grow past 0 while the HUD promised "study 1 more
        // village codex". Same face-to-face gate as talk, same trust bar as
        // real teaching (10+): strangers get stories, not the book.
        if ((ov.trust || 0) >= 10) {
          card.actions.push({ id: 'study', label: '📚 Study their codex', hint: 'Link their knowledge to yours — plants, techniques, recipes, animal lore. Takes a while. They notice the respect.' });
        }
        // DRIFTER GENEROSITY (Steve 2026-10-05): the smoke line promises "food
        // would talk here" — now it can. A traveler at their fire can open
        // their pack. Costs you real food; trust remembers. Named costs, no
        // silent drain. Gifts come from what you carry (the pack), same pool
        // as the petition offering.
        let pack = 0;
        try { pack = this.playerPackKcal(); } catch (e) {}
        if (pack >= 700) card.actions.push({ id: 'sharefood', label: '🍲 Share a day\'s food (700 kcal)', hint: 'Feed their fire from your pack. They\'ll remember — especially if the pot is empty.', giftKcal: 700 });
        if (pack >= 1500) card.actions.push({ id: 'sharefood', label: '🍲🍲 Lay down a feast (1500 kcal)', hint: 'More than a day\'s food from your pack. A gift nobody shrugs at.', giftKcal: 1500 });
        // ALLIANCE (regional audit 2026-10-09): an allied village's fire is
        // open to our people — recognizedAbroad, played as a guest's meal.
        // (formAlliance/recognizedAbroad were engine-only with no callers.)
        if (this.recognizedAbroad && this.recognizedAbroad(this.villagerId, ov)) {
          card.actions.push({ id: 'guestmeal', label: '🍲 Ask for a guest meal (allied)', hint: 'Their fire is open to our people. One guest meal per village per day — guests, not locusts.' });
        }
        // THE COMMONS (depletion 2026-10-10): shared ground, shared problem.
        // The speaker will talk turf — trade, a split, or teeth. No region
        // screen: one conversation, face to face, real consequences.
        const cm = ov.commons;
        if (cm && !cm.deal && (cm.strainUs >= 3 || cm.strainThem >= 3)) {
          card.actions.push({ id: 'territory', label: '🌾 Talk about the shared ground', hint: 'Their foragers and yours are stripping the same turf. The speaker will want words — a split, food, or a warning.' });
        }
        if (ov.commonsTalkOpen) {
          card.actions.push({ id: 'deal_split', label: 'Propose a split of the ground', hint: 'We take our side, you take yours. Needs their trust (20+).' });
          card.actions.push({ id: 'deal_tribute', label: 'Offer food for them to back off (2000 kcal)', hint: 'Real food from your pantry, today. They halve their take.' });
          card.actions.push({ id: 'deal_threaten', label: 'Warn them off the ground', hint: 'Teeth. Trust will bleed, and they may answer in kind.' });
          card.actions.push({ id: 'deal_leave', label: 'Leave it alone', hint: 'Say nothing. Silence is an answer too.' });
        }
      } else {
        card.hint = 'Walk to the edge of the map to travel there.';
      }
    }
    return card;
  },
  villageCardAction(villageId, actionId, opts) {
    if (actionId === 'petition') return this.petitionVillage(villageId, opts);
    if (actionId === 'talk') return this.villageTalk(villageId);
    if (actionId === 'territory') return this.villageTerritory(villageId);
    if (actionId === 'deal_split') return this.villageDeal(villageId, 'split');
    if (actionId === 'deal_tribute') return this.villageDeal(villageId, 'tribute');
    if (actionId === 'deal_threaten') return this.villageDeal(villageId, 'threaten');
    if (actionId === 'deal_leave') return this.villageDeal(villageId, 'leave');
    if (actionId === 'study') return this.studyVillageCodex(villageId);
    if (actionId === 'sharefood') return this.villageShareFood(villageId, opts);
    if (actionId === 'guestmeal') return this.guestMeal(villageId);
    return null;
  },
  // villageTerritory: the commons, face to face. Their speaker names the
  // strain — whose hands, which ground — and waits. The deal menu opens on
  // the card (commonsTalkOpen): split, tribute, teeth, or silence. Every
  // option has a real consequence; leaving is one too.
  villageTerritory(villageId) {
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    const s = this.state.scholar;
    const dist = Math.abs((ov.x || 0) - ((this.map && this.map.px) || 0)) +
                 Math.abs((ov.y || 0) - ((this.map && this.map.py) || 0));
    if (dist > 1) { this.say(`You're not at ${ov.name}. Walk there first — this talk happens face to face.`); return null; }
    try { this.catchUpSim(ov); } catch (e) {}
    const cm = ov.commons || { strainUs: 0, strainThem: 0, tension: 0 };
    const dir = this.directionTo(4, 4, ov.x, ov.y);
    const prof = ov.knowledgeProfile || {};
    const speakerWord = { fisher: 'a fisher with net-scarred hands', forager: 'a forager with bark under her nails', farmer: 'a farmer', scavenger: 'a scavenger' }[prof.focus] || 'their speaker';
    let pitch;
    if (cm.strainUs >= cm.strainThem) {
      pitch = `You sit with ${ov.name}'s speaker — ${speakerWord} — and lay it out: the ${dir} ground. Their foragers are on turf your crews work, and the ground is thinning under both of you. They don't deny it. "Our people eat too," they say. "So. What do we do — split it, buy us off, or threaten us?" The fire is very quiet.`;
    } else {
      pitch = `You sit with ${ov.name}'s speaker — ${speakerWord}. Before you can open your mouth: "Your foragers. Our side of the ${dir} ground. Stripped." They let that sit. "We haven't answered it yet. We're answering it now — with you. Split it, feed us, or threaten us. Choose."`;
    }
    this.say(pitch);
    ov.commonsTalkOpen = true;
    return true;
  },
  // villageDeal: the commons resolved (or not). Split needs trust 20+;
  // tribute costs 2000 real kcal from your pantry; threatening costs trust
  // and raises tension; leaving costs a little tension — silence is an
  // answer too. Deals change the SIM (see depleteRandomTile / simVillageDay),
  // not just the mood.
  villageDeal(villageId, which) {
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    ov.commons = ov.commons || { strainUs: 0, strainThem: 0, tension: 0, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 };
    const cm = ov.commons;
    ov.commonsTalkOpen = false;
    const trust = ov.trust || 0;
    if (which === 'split') {
      if (trust >= 20) {
        cm.deal = 'split';
        cm.tension = Math.max(0, cm.tension - 30);
        ov.trust = Math.min(100, trust + 5);
        this.say(`The speaker nods slowly. "North is yours, south is ours — three tiles of breathing room, both sides. Our foragers will keep off your turf, and yours keep off ours." Hands are shaken. The commons gets a fence made of words. (Trust +5. Their crews avoid your turf now — and yours avoid theirs.)`);
        try { this.seedGossip('deal', { village: ov.id, kind: 'split' }, []); } catch (e) {}
      } else {
        cm.tension = Math.min(100, cm.tension + 10);
        ov.trust = Math.max(0, trust - 3);
        this.say(`The speaker laughs — not kindly. "Split the ground with strangers? Come back when we've eaten at the same fire a while." (${this.trustGapWords ? this.trustGapWords(trust, 20, 'to share the ground', 'ov') : ''} Tension +10.)`);
      }
    } else if (which === 'tribute') {
      const v = this.state.village;
      const have = this.pantryKcalLive ? this.pantryKcalLive(v) : 0;
      if (have < 2000) {
        this.say(`You open the pantry books and close them again — not 2000 kcal to spare. The speaker sees it. "Come back with food, then." (No deal. The offer stands as long as the strain does.)`);
        ov.commonsTalkOpen = true; // the menu stays — the offer is still on the table
        return true;
      }
      try { this.pantryDraw(v, 2000, {}); } catch (e) {}
      cm.deal = 'tribute';
      cm.depleteMult = 0.5;
      cm.tension = Math.max(0, cm.tension - 25);
      ov.trust = Math.min(100, trust + 8);
      this.say(`Two thousand kcal changes hands — real food, today. The speaker counts it twice, then nods. "Our foragers will work lighter on the shared ground. Half hands, half take." (Trust +8. Their turf pressure halves.)`);
      try { this.seedGossip('deal', { village: ov.id, kind: 'tribute' }, []); } catch (e) {}
    } else if (which === 'threaten') {
      cm.tension = Math.min(100, cm.tension + 25);
      ov.trust = Math.max(0, trust - 15);
      this.say(`You lay it out flat: the ground is yours, and their foragers walk it at their own risk. The speaker's face closes like a door. "Noted," they say. Nothing else. On the walk home you hear their watch being doubled. (Trust -15. Tension +25. If this festers, it won't be words next.)`);
      try { this.seedGossip('threat', { village: ov.id }, []); } catch (e) {}
    } else {
      cm.tension = Math.min(100, cm.tension + 5);
      this.say(`You say nothing about the ground. The speaker watches you decide not to decide, and nods once. Silence is an answer too — and they've heard it. (Tension +5.)`);
    }
    return true;
  },
  // villageTalk: sit with another village. Trade news, trade plant knowledge.
  // The drifter's verb: you walked all that way — come home knowing something.
  // Knowledge ENTERS the system here: they show you a plant you didn't know
  // (L1, attributed), you show them one of yours (their codex grows too —
  // the world learns, not just you). Once per village per day; costs a while
  // (64 ticks, named). Talk happens face to face — no menu magic from afar.
  // TRUST: strangers get stories, not secrets. First sit is sizing-up
  // (trust 0 → news only); once they know your face (10+) they teach.
  // Deep/uncommon lore needs real trust (30+); mastery-level sharing (60+).
  // Generosity is remembered: showing them something new warms them faster.
  villageTalk(villageId, opts) {
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    const s = this.state.scholar;
    const dist = Math.abs((ov.x || 0) - ((this.map && this.map.px) || 0)) +
                 Math.abs((ov.y || 0) - ((this.map && this.map.py) || 0));
    // Face to face is also one of theirs met walking their line (fieldStores.js
    // metOnLine, C7 world lane 2026-12-28), checked again here, never taken on trust.
    const met = (opts && opts.met && this.metOnLine) ? this.metOnLine(ov) : null;
    const at = met ? `You stop with ${met.name} of ${ov.name} on their snare line.` : `You sit with ${ov.name}.`;
    if (dist > 1 && !met) { this.say(`You're not at ${ov.name}. Walk there first — talk happens face to face.`); return null; }
    // they've lived since you last looked
    try { this.catchUpSim(ov); } catch (e) {}
    if (ov.lastTalkDay === s.day) {
      this.say(`You've talked ${ov.name}'s ear off for today. Come back tomorrow — stories need time to travel.`);
      return null;
    }
    ov.lastTalkDay = s.day;
    ov.trust = ov.trust || 0;
    const trustIn = ov.trust;
    // outsider status bites: on probation you're the new mouth, and they
    // let you feel it — politely.
    if (s.probation && s.probation.villageId === villageId) {
      this.say(`You're still the new mouth at ${ov.name} — ${this.pluralize(Math.max(0, s.probation.daysLeft), 'day')} of probation left. They're polite. Politeness is a wall with a door in it; you're looking for the door.`);
    }
    const prof = ov.knowledgeProfile || {};
    const theirCodex = (ov.codex && ov.codex.plants) || {};
    const mine = (this.state.codex.plants = this.state.codex.plants || {});
    const focusWord = { fisher: 'an old fisher', forager: 'a forager with bark under her nails', farmer: 'a farmer', scavenger: 'a scavenger' }[prof.focus] || 'someone';
    const isCommon = (pid) => {
      const p = (this.data.plants || []).find(x => x.id === pid);
      return !p || (p.rarity || 'common') === 'common';
    };
    // THEY TEACH YOU: something they know that you don't — once they know your face.
    if (trustIn >= 10) {
      // trust gates BREADTH: below 30 they share common lore only; 30+ opens
      // the uncommon; 60+ and their deep experts will walk you through mastery.
      let newToMe = Object.keys(theirCodex).filter(pid => !mine[pid]);
      if (trustIn < 30) newToMe = newToMe.filter(isCommon);
      if (newToMe.length) {
        const pid = newToMe[Math.floor(Math.random() * newToMe.length)];
        const p = (this.data.plants || []).find(x => x.id === pid);
        const theirLvl = (theirCodex[pid] && theirCodex[pid].level) || 1;
        const lvl = (trustIn >= 60 && theirLvl >= 3) ? 3 : Math.min(2, theirLvl);
        mine[pid] = { level: lvl, identifiedDay: s.day, harvests: 0, tastings: 0, learnedFrom: ov.name,
          // a good teacher accelerates: shared knowledge gives a head start, not mastery.
          // The deeper levels still need your own hands (tastings, harvests).
          // (break-it knowledge 2026-10-10 r2: the old copy promised a
          // nonexistent XP discount on the next level — there is no plant-XP
          // mechanic at all; sharedHeadStart is a write-only flag nothing
          // reads. Copy now matches the engine.)
          sharedHeadStart: true };
        const pname = p ? p.name : pid;
        this.say(`${at} ${focusWord.charAt(0).toUpperCase() + focusWord.slice(1)} shows you ${pname} — where it grows, what it looks like, the part that won't kill you. (${pname}, learned from ${ov.name}.)`);
      } else {
        // nothing new: deepen something shared, or just trade news
        const shared = Object.keys(theirCodex).filter(pid => mine[pid] && (theirCodex[pid].level || 0) > (mine[pid].level || 0));
        if (shared.length && Math.random() < 0.6) {
          try { this.combineKnowledge(shared[Math.floor(Math.random() * shared.length)]); } catch (e) {}
        } else {
          this.say(`No new plants today — just news. ${ov.name} has its own troubles: who's sick, who's feuding, what the sky did last week. You trade stories. The world feels smaller, in a good way.`);
          try { this.seedGossip('visit_' + ov.id + '_' + s.day, { trustworthy: 2 }, (this.npcIds ? this.npcIds() : []).slice(0, 3)); } catch (e) {}
        }
      }
    } else {
      // first sit: stories, not secrets. They're sizing you up.
      // Each camp in its own words, by what it is and how it is doing (campVoices.js).
      this.say(met ? `${at} ${met.name} is polite and in a hurry: news, who's sick, what the sky did, but nothing about where the good patches are. Let them learn your face.` : this.campFirstSit ? this.campFirstSit(ov) : `You sit with ${ov.name}. Wary eyes, polite nods. They'll trade news — who's sick, who's feuding, what the sky did last week — but nobody's showing a stranger where the good patches are. Come back. Let them learn your face.`);
      try { this.seedGossip('visit_' + ov.id + '_' + s.day, { trustworthy: 2 }, (this.npcIds ? this.npcIds() : []).slice(0, 3)); } catch (e) {}
    }
    // Somebody boasts of a chair (tableTalk.js), once a run.
    try { const boast = this.tableTalkBoast ? this.tableTalkBoast(ov) : ''; if (boast) this.say(boast); } catch (e) { console.warn('[table-talk] boast', e); }
    // YOU TEACH THEM: the exchange goes both ways — and generosity is remembered.
    const newToThem = Object.keys(mine).filter(pid => !theirCodex[pid]);
    if (newToThem.length) {
      const pid = newToThem[Math.floor(Math.random() * newToThem.length)];
      const p = (this.data.plants || []).find(x => x.id === pid);
      ov.codex = ov.codex || { plants: {} };
      ov.codex.plants[pid] = { level: 1, identifiedDay: s.day };
      if (prof.plants) prof.plants[pid] = { level: 1, learnedDay: s.day };
      // WRONG-KNOWLEDGE HONESTY (break-it knowledge 2026-10-08): you show
      // them the name YOU believe — the true name you never learned doesn't
      // come out of your mouth here either (same class as the conversation
      // teach handler).
      const myKnown = (mine[pid] || {}).wrongAs || ((p && p.name) || pid);
      this.say(`In return you show them ${myKnown}. Someone sketches it in the dirt, memorizing. ${ov.name} knows a little more because you came.`);
      ov.trust = Math.min(100, ov.trust + 4);
    }
    // showing up, sitting down, staying a while: that's how faces get known.
    ov.trust = Math.min(100, ov.trust + (trustIn === 0 ? 8 : 4));
    // talk takes a while: stories aren't fast. (Named cost, no silent drain.)
    this.tickAction(64);
    return true;
  },
  // villageShareFood: open your pack at their fire. (Steve 2026-10-05, drifter
  // loop.) The smoke-on-the-horizon line says "food would talk here" — this
  // is the mechanic behind the promise. A traveler, not an exile, gives food
  // from what they carry (the pack — same pool as the petition offering).
  // Real cost, real memory: pantry gains the food, trust gains a named bump,
  // and the home village hears about it through gossip (generosity is judged
  // by personality there, like everything else). A gift to an empty pot hits
  // harder. Repeat gifts the same day are still welcome but buy less trust.
  // Named cost (32 ticks — a shared meal takes a while), never silent.
  villageShareFood(villageId, opts) {
    opts = opts || {};
    const ov = (this.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov) return null;
    const s = this.state.scholar;
    if (s.exiled) { this.say('Petition them instead — a gift from an exile reads as a bribe, and they know it.'); return null; }
    const dist = Math.abs((ov.x || 0) - ((this.map && this.map.px) || 0)) +
                 Math.abs((ov.y || 0) - ((this.map && this.map.py) || 0));
    const met = (opts.met && this.metOnLine) ? this.metOnLine(ov) : null; // one of theirs on their line (villageTalk)
    if (dist > 1 && !met) { this.say(`You're not at ${ov.name}. Walk there first — a gift travels in your hands, not your thoughts.`); return null; }
    // they've lived since you last looked
    try { this.catchUpSim(ov); } catch (e) {}
    let pack = 0;
    try { pack = this.playerPackKcal(); } catch (e) {}
    const wanted = Math.max(0, Math.round(opts.giftKcal || 0));
    if (Math.min(wanted, pack) < 700) {
      this.say(`You don't carry enough to make a gift of it — ${Math.round(pack)} kcal of finished food in your pack, and 700 is the smallest gift that feeds a fire. (Eat up, pack more, come back.)`);
      return null;
    }
    // real food leaves the real pack; the gift is what actually moved
    let gift = 0;
    try { gift = this.playerPackSpend(Math.min(wanted, pack)); } catch (e) {}
    if (gift < 700) { this.say(`You don't carry enough to make a gift of it — the pack wouldn't divide. (Eat up, pack more, come back.)`); return null; }
    const wasLean = (ov.pantryKcal || 0) <= 0;
    ov.pantryKcal = (ov.pantryKcal || 0) + gift;
    try { if (this.fedVillage) this.fedVillage(ov.id, gift); } catch (e) { console.warn('[ledger] fed', e); }
    // trust: a 700 gift is a day of your food (+10); a 1500 feast is a statement
    // (+18). An empty pot doubles the memory (+4). Same-day repeats are
    // welcomed, not worshipped.
    const firstToday = ov.lastGiftDay !== s.day;
    let gain = (gift >= 1500 ? 18 : 10) + (wasLean ? 4 : 0);
    if (!firstToday) gain = Math.min(gain, 6);
    ov.trust = Math.min(100, (ov.trust || 0) + gain);
    ov.lastGiftDay = s.day;
    const feast = gift >= 1500;
    const leanLine = wasLean
      ? ` Their pot was empty — you could see it in how fast the bowls came out. Nobody forgets who fed them when the fire was cold.`
      : ` Their pantry breathes a little easier.`;
    if (met) this.say(`You hand ${met.name} ${gift} kcal of food to carry back to ${ov.name}'s fire.${wasLean ? ` Their pot is empty, ${met.name} says, and says it twice.` : ` ${met.name} will not forget whose food it was.`}`);
    else this.say(`You open your pack and lay out ${gift} kcal of food${feast ? ' — a feast, spread on their ground cloth, more than a day\'s eating' : ', a day\'s food, no ceremony'}. ${ov.name} takes it the way hungry people take everything: fast, and then embarrassed about the fast.${leanLine} (${ov.name} trust +${gain}.)`);
    // home hears. Generosity travels too — and gets judged by personality.
    try { this.seedGossip('gift_' + ov.id + '_' + s.day, { trustworthy: 3 }, (this.npcIds ? this.npcIds() : []).slice(0, 3)); } catch (e) {}
    // a shared meal takes a while: named cost, no silent drain.
    try { this.tickAction(32); } catch (e) {}
    return true;
  },
  // playerPackKcal / playerPackSpend: the PLAYER's real food economy.
  // DRIFTER LOOP 2026-10-07: the exile/drifter/gift/cache/bribe economy used
  // to read packKcal(this.villagerId) — the NPC abstract-pack number (800-1300
  // kcal re-rolled daily), NOT the player's real inventory. Gifts and caches
  // ran on phantom food: a full real pack read as "empty", and havens got
  // founded on ghost food while the real pack never shrank. These read and
  // spend the real inventory (finished food only, like the homecoming haul).
  // Spends are whole-unit, like the rest of the codebase; returns ACTUAL kcal
  // removed, and callers say the actual — the fiction names what moved.
  playerPackKcal() {
    const inv = (this.state.scholar && this.state.scholar.inventory) || [];
    let t = 0;
    for (const i of inv) {
      if (!i || (i.kcalEach || 0) <= 0 || (i.units || 0) <= 0) continue;
      if (i.bonded) continue; // relics aren't food
      try { if (this.isFinishedFood && !this.isFinishedFood(i)) continue; } catch (e) {}
      t += (i.kcalEach || 0) * (i.units || 0);
    }
    return Math.round(t);
  },
  playerPackSpend(kcal) {
    const s = this.state.scholar;
    const inv = s.inventory || [];
    let need = Math.max(0, Math.round(kcal || 0)), got = 0;
    for (let idx = inv.length - 1; idx >= 0 && need > 0; idx--) {
      const i = inv[idx];
      if (!i || (i.kcalEach || 0) <= 0 || (i.units || 0) <= 0 || i.bonded) continue;
      let skip = false;
      try { if (this.isFinishedFood && !this.isFinishedFood(i)) skip = true; } catch (e) {}
      if (skip) continue;
      const take = Math.min(i.units, Math.ceil(need / i.kcalEach));
      i.units -= take;
      got += take * i.kcalEach;
      need -= take * i.kcalEach;
      if (i.units <= 0) inv.splice(idx, 1);
    }
    return Math.round(got);
  },
  // exileSelfActions: the camp/self UI reads this while exiled. Pure data.
  // Founding a haven is a PROJECT, not a button (Steve 2026-10-06): survive
  // solo 7+ days, claim a site, raise at least a hut, cache 10000 kcal.
  // Solo founding takes ~2 weeks of real work. Petitioning a village with
  // room (at their 🏘️ tile) is the likelier road.
  foundingReqs() {
    return {
      minSoloDays: 7, shelterTier: 2, stockpileKcal: 10000,
      timberPerTier: [0, 8, 16, 24], // wood cost to reach each shelter tier
      cachePerAction: 3000,
    };
  },
  foundingState() {
    const s = this.state.scholar;
    if (!s.founding) s.founding = { siteClaimed: false, shelterTier: 0, stockpileKcal: 0 };
    return s.founding;
  },
  foundingMissing() {
    const s = this.state.scholar, f = this.foundingState(), RQ = this.foundingReqs();
    const missing = [];
    const soloDays = (s.day || 0) - (s.exileStartDay != null ? s.exileStartDay : (s.day || 0));
    if (soloDays < RQ.minSoloDays) missing.push(`${RQ.minSoloDays - soloDays} more day(s) surviving solo`);
    if (!f.siteClaimed) missing.push('a claimed campsite');
    if (f.shelterTier < RQ.shelterTier) missing.push(`a hut or better (shelter tier ${f.shelterTier}/${RQ.shelterTier})`);
    if (Math.round(f.stockpileKcal) < RQ.stockpileKcal) missing.push(`cached food (${Math.round(f.stockpileKcal)}/${RQ.stockpileKcal} kcal)`);
    // THE CAIRN IS A PLACE (drifter break-it 2026-10-10): _forkNewHaven used
    // to snap the player to the claimed site from anywhere on the map — claim
    // at one corner, walk to the other, found: a free cross-map teleport that
    // skipped the walk, the monsters, and the time. Founding happens where
    // you stand: walk back to your cairn first.
    if (f.siteClaimed && f.claimX != null && f.claimY != null && this.map) {
      const d = Math.abs((this.map.px || 0) - f.claimX) + Math.abs((this.map.py || 0) - f.claimY);
      if (d > 1) missing.push(`walk back to your cairn (${d} tiles away — founding happens where you stand)`);
    }
    return missing;
  },
  exileSelfActions() {
    const s = this.state.scholar;
    if (!s.exiled) return [];
    const f = this.foundingState(), RQ = this.foundingReqs();
    const tierNames = ['open ground', 'lean-to', 'hut', 'cabin'];
    const acts = [];
    if (!f.siteClaimed) {
      acts.push({ id: 'claimsite', label: '📍 Claim a campsite', hint: 'Walk the ground, mark it, make it yours. First step of a haven — costs a while.' });
    } else {
      if (f.shelterTier < 3) {
        const cost = RQ.timberPerTier[f.shelterTier + 1];
        let wood = 0;
        try { wood = this.woodCount(); } catch (e) {}
        acts.push({
          id: 'buildshelter', label: `🪓 Raise a ${tierNames[f.shelterTier + 1]} (tier ${f.shelterTier}→${f.shelterTier + 1})`,
          hint: `Needs ${cost} wood — you carry ${wood}. Hard labor, half a day.`,
          disabled: wood < cost,
        });
      }
      acts.push({ id: 'gathertimber', label: '🪵 Fell & haul timber', hint: 'A day-part of hard labor for the haven. +6–9 wood. Costs 400 kcal.' });
      acts.push({ id: 'cachefood', label: `📦 Cache food (${Math.round(f.stockpileKcal)}/${RQ.stockpileKcal} kcal)`, hint: `Move up to ${RQ.cachePerAction} kcal from your pack into the haven cache. A haven starts on a full belly.` });
    }
    const missing = this.foundingMissing();
    acts.push({
      id: 'foundhaven', label: '🏕️ Found your haven',
      // HONESTY (break-it social r6 2026-10-09): Steve's hard-reset law — the
      // old hint "Day one." never said what day one MEANS. A new fire, new
      // faces, relationships reset; only self, pack, and Codex cross over.
      hint: missing.length ? 'Not yet — need: ' + missing.join('; ') + '.' : 'Day one — a new fire, new faces. What you carried is what you have: yourself, your pack, and everything you learned.',
      disabled: missing.length > 0,
    });
    if (!s.drifting) acts.push({ id: 'drift', label: '🚶 Drift', hint: "Solo. Petition a village at their 🏘️ tile, or build your own fire." });
    else acts.push({ id: 'drift', label: '🚶 Drifting…', hint: `Day ${(s.driftDays || 0) + 1} on the road. Petition at a 🏘️ tile or found your haven to stop.`, disabled: true });
    return acts;
  },
  exileSelfDo(actionId) {
    if (actionId === 'claimsite') return this.claimSite();
    if (actionId === 'gathertimber') return this.gatherTimber();
    if (actionId === 'buildshelter') return this.buildFoundShelter();
    if (actionId === 'cachefood') return this.cacheFood();
    if (actionId === 'foundhaven') { const r = this.foundHaven(); try { this.state.scholar.drifting = false; } catch (e) {} return r; }
    if (actionId === 'drift') return this.drift();
    return null;
  },
  claimSite() {
    const s = this.state.scholar;
    if (!s.exiled) return null;
    const f = this.foundingState();
    if (f.siteClaimed) return null;
    // INHABITED GROUND (drifter break-it 2026-10-10): another village's tile
    // is their home, not empty wilderness — claiming it let the fork plant a
    // 'haven' tile on top of their record (two villages, one tile; the map
    // tap showed their card while returnToVillage PINed your fire). A haven
    // starts on empty ground, not on top of the neighbors.
    try {
      const px = this.map ? this.map.px : null, py = this.map ? this.map.py : null;
      if ((this.state.otherVillages || []).some(v => v.x === px && v.y === py)) {
        this.say(`People already live here — smoke, voices, somebody else's fire. A haven starts on empty ground, not on top of your neighbors. Walk on and claim somewhere wild.`);
        return null;
      }
    } catch (e) {}
    f.siteClaimed = true;
    // the claim is a PLACE, not a flag — the haven rises here, not wherever
    // you happen to be standing when you found (drifter loop 2026-10-07:
    // the say line already claims "the spot you claimed weeks ago").
    try { f.claimX = this.map.px; f.claimY = this.map.py; } catch (e) {}
    try { this.tickAction(32); } catch (e) {}
    try { this.audioEvent && this.audioEvent('claimSite'); } catch (e) {}
    this.say(`You walk the ground until it feels right — water near, wood near, wind wrong. You mark it with a cairn and a cut branch. This is yours now. Nothing here but a claim and a plan. The work starts tomorrow.`);
    return true;
  },
  gatherTimber() {
    const s = this.state.scholar;
    if (!s.exiled) return null;
    const f = this.foundingState();
    if (!f.siteClaimed) { this.say('Claim a campsite first — timber with nowhere to go is just firewood.'); return null; }
    const gain = 6 + Math.floor(R() * 4);
    try { this.addWood(gain); } catch (e) {}
    s.kcal = Math.max(0, (s.kcal || 0) - 400);
    try { this.tickAction(48); } catch (e) {}
    try { this.audioEvent && this.audioEvent('chopWood'); } catch (e) {}
    this.say(`You fell, limb, and haul. Green wood is heavy and honest work. +${gain} wood for the haven. (−400 kcal, half a day.)`);
    return true;
  },
  buildFoundShelter() {
    const s = this.state.scholar;
    if (!s.exiled) return null;
    const f = this.foundingState(), RQ = this.foundingReqs();
    if (!f.siteClaimed || f.shelterTier >= 3) return null;
    const tierNames = ['open ground', 'lean-to', 'hut', 'cabin'];
    const cost = RQ.timberPerTier[f.shelterTier + 1];
    let wood = 0;
    try { wood = this.woodCount(); } catch (e) {}
    if (wood < cost) { this.say(`Not enough timber — a ${tierNames[f.shelterTier + 1]} needs ${cost} wood, you carry ${wood}. Fell more first.`); return null; }
    try { this.spendWood(cost); } catch (e) {}
    s.kcal = Math.max(0, (s.kcal || 0) - 300);
    f.shelterTier += 1;
    try { this.tickAction(48); } catch (e) {}
    try { this.audioEvent && this.audioEvent('buildShelter'); } catch (e) {}
    const enough = f.shelterTier >= RQ.shelterTier ? ' Good enough to found on.' : '';
    this.say(`You raise the ${tierNames[f.shelterTier]} — ridgepole, walls, a roof that mostly keeps the rain out. Shelter tier ${f.shelterTier}/3.${enough} (−${cost} wood, −300 kcal, half a day.)`);
    return true;
  },
  cacheFood() {
    const s = this.state.scholar;
    if (!s.exiled) return null;
    const f = this.foundingState(), RQ = this.foundingReqs();
    if (!f.siteClaimed) { this.say('Claim a campsite first — a cache needs a home.'); return null; }
    let pack = 0;
    try { pack = this.playerPackKcal(); } catch (e) {}
    const want = Math.min(RQ.cachePerAction, Math.round(pack));
    if (want <= 0) { this.say(`Your pack is empty. The cache waits. Forage, hunt, pack food — then come back.`); return null; }
    // real food into the real cache: the haven starts on YOUR foraging, not a phantom
    let moved = 0;
    try { moved = this.playerPackSpend(want); } catch (e) {}
    if (moved <= 0) { this.say(`Your pack is empty. The cache waits. Forage, hunt, pack food — then come back.`); return null; }
    f.stockpileKcal += moved;
    try { this.tickAction(16); } catch (e) {}
    this.say(`You bury and hang ${moved} kcal where animals won't find it — or not easily. The haven cache holds ${Math.round(f.stockpileKcal)} / ${RQ.stockpileKcal} kcal.`);
    // NO SILENT STARVATION (drifter loop 2026-10-07): caching your last
    // calorie is allowed — it's your call — but the game says so out loud.
    let left = 0;
    try { left = this.playerPackKcal(); } catch (e) {}
    if (left < 700) this.say(`Your pack is light now — ${Math.round(left)} kcal of finished food left. The cache doesn't feed you tonight; keep enough to eat.`);
    return true;
  },
  // found your own haven: the fork, gated behind the founding project.
  // Steve (2026-10-06): a new haven CAN be founded, but not easily — the
  // exile must struggle (solo days, claimed site, hut+, full cache) or,
  // more likely, join an existing village with room.
  foundHaven() {
    const s = this.state.scholar;
    if (!s.exiled) { this.say(`You already have a haven.`); return null; }
    const missing = this.foundingMissing();
    if (missing.length) {
      this.say(`Not yet. A haven needs: ${missing.join('; ')}. The wild doesn't grade on effort — it grades on results.`);
      return null;
    }
    return this._forkNewHaven();
  },
  // _forkNewHaven: the actual village fork, unchanged mechanics.
  // EXILE HARD RESET (Steve 2026-10-06): founding a new haven after exile is a
  // REAL village fork. The old village object is archived into pastVillages
  // (it continues without you — in fiction and in data). The new haven is a
  // fresh village object: new name, new faces to come, fresh trust, fresh
  // pantry, fresh gossip. What crosses the fire with you: yourself, your
  // Codex, your pack. Nothing else. ("Hard reset. Day one, again — kept.")
  _forkNewHaven() {
    const s = this.state.scholar;
    const pid = this.villagerId;
    const f0 = s.founding || {};
    // 1. archive the old village — it continues without you (guard: join-then-
    // found arcs must not archive the same object twice)
    const old = this.state.village || {};
    this.state.pastVillages = this.state.pastVillages || [];
    if (!this.state.pastVillages.includes(old)) this.state.pastVillages.push(old);
    this.state.oldVillage = this.state.oldVillage || old.name;
    // 2. the founder crosses over: your character record moves to the new haven
    const playerChar = ((old.rosterChars || {})[pid]) || null;
    // 3. fresh village object — same shape the game expects, founder-only contents
    const havenNames = ['Emberhold', 'Cinderfall', 'Ashgrove', 'Thornrest', 'Firstfire', 'Dawnrest', 'Emberwake'];
    const usedNames = new Set((this.state.pastVillages || []).map(x => x && x.name).filter(Boolean));
    const namePool = havenNames.filter(n => !usedNames.has(n));
    const pool = namePool.length ? namePool : havenNames;
    const name = pool[Math.floor(R() * pool.length)];
    // the haven rises on the CLAIMED site (see claimSite) — you walk back to
    // your cairn to found, not wherever you wandered. (drifter loop 2026-10-07:
    // founding used to plant the haven at your current feet, and never marked
    // the tile — so pantryInReach() never fired at home and the map never
    // showed the new haven. The founder couldn't eat from their own pantry.)
    const px = (f0.claimX != null) ? f0.claimX : ((this.map && this.map.px != null) ? this.map.px : (old.px != null ? old.px : 3));
    const py = (f0.claimY != null) ? f0.claimY : ((this.map && this.map.py != null) ? this.map.py : (old.py != null ? old.py : 3));
    try { if (this.map) { this.map.px = px; this.map.py = py; } } catch (e) {}
    try {
      const t = this.tileAt(px, py);
      if (t) { t.type = 'haven'; t.isHaven = true; t.stock = 0; }
    } catch (e) {}
    // the old site is not your haven anymore. It stays a lived-in village —
    // the archived village continues there — but it must never read as YOUR
    // fire: travelTo PINs map coords on any 'haven' tile via returnToVillage,
    // which used to snap the founder across the map when they walked back
    // onto the abandoned site (free teleport). Retag it; the estranged
    // return beat (returnToOldVillage) fires there instead of the PIN.
    try {
      const ot = this.tileAt(old.px, old.py);
      if (ot && (old.px !== px || old.py !== py)) {
        ot.type = 'oldhaven'; ot.isHaven = false; ot.pastVillage = old.name;
      }
    } catch (e) {}
    // HONEST CLOCKS (break-it food r4): the founder's cache was spoilDay 9999
    // — immortal food in a fresh pantry. Long, not forever: dried meat ~a
    // month (PRESERVATION.md), dry beans ~a year.
    const fd0 = (s.day || 1);
    const v = {
      name, day: 1, season: old.season || 'spring',
      px, py,
      // founder's cache: a few days for one person, cached along the road out.
      // not a village stockpile — the scarcity starts now.
      pantry: [
        { name: 'Dried meat', kcalEach: 400, units: 6, spoilDay: fd0 + 30, safe: true, kg: 0.3, unit: 'strip' },
        { name: 'Trail mix', kcalEach: 400, units: 4, spoilDay: fd0 + 60, safe: true, kg: 0.3, unit: 'bag' },
        { name: 'Dried beans', rawKcal: 150, cookedKcal: 300, kcalEach: 150, units: 20, spoilDay: fd0 + 365, safe: false, kg: 0.5, needsCooking: true, unit: 'scoop' },
      ],
      pantryKcal: 0, // (kept for compat, computed from pantry)
      water: { clean: 6, dirty: 0 },
      waterL: 6, morale: 'steady', favor: 0, fallen: [],
      // roster: just you. New faces arrive via the strangers system — earned, not given.
      roster: [pid],
      villagers: [pid],
      rosterChars: {},
      trust: { [pid]: 15 },
      // the shelter you raised is what you move into — not a generic camp
      buildingType: (f0.shelterTier || 0) >= 3 ? 'cabin' : 'hut',
      spawnBuilding: (f0.shelterTier || 0) >= 3 ? 'your cabin' : 'your hut',
      // every social surface starts clean
      needs: {}, memory: {}, requests: {},
      assignments: {}, sharedKnowledge: {},
      grief: 0, cheer: 0,
      conflicts: [], groups: [],
      gossip: [], truthClaims: [],
      taught: {}, familiar: {}, taughtByPlayer: {},
      met: {},
      positions: {}, nodePos: {}, away: {},
      // lazily-initialized systems (betrayal, justice, mship) start fresh
      // automatically on the new object via their || guards.
    };
    if (playerChar) v.rosterChars[pid] = playerChar;
    // the founder teaches what they knew from their old life — like newGame
    try {
      const tags = (playerChar && playerChar.originTags) || [];
      const tier = (this.familiarityTier ? this.familiarityTier(tags, null, playerChar && playerChar.homeRegion) : 'stranger');
      const tierPlants = (this.familiarityTierDef ? this.familiarityTierDef(tier).plants : ({ local: 3, visitor: 2, stranger: 1 })[tier]) || 1;
      const tl = (tags || []).map(t => String(t).toLowerCase());
      const local = [], other = [];
      for (const p of (this.data.plants || [])) {
        const pr = (p.regions || []).map(x => String(x).toLowerCase());
        (pr.some(r => tl.includes(r)) ? local : other).push(p.id);
      }
      for (let i = local.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[local[i], local[j]] = [local[j], local[i]]; }
      for (let i = other.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[other[i], other[j]] = [other[j], other[i]]; }
      v.familiar[pid] = [...local, ...other].slice(0, tierPlants);
    } catch (e) { v.familiar[pid] = []; }
    this.state.village = v;
    // social groups regenerate honestly on the new roster (solo → none)
    try { this.genGroups(); } catch (e) {}
    // 4. the exile ends; the scholar, codex, and pack cross over untouched.
    // the founding project is spent — it became the haven.
    s.exiled = false;
    s.drifting = false;
    s.founding = null;
    try { this.justiceState().exiled = false; } catch (e) {}
    s.foundedHaven = true;
    s.foundedDay = s.day;
    try { this.journalNote && this.journalNote('village', 'haven', 'Founded ' + name + ' — hard reset. ' + (old.name || 'Haven') + ' continues without you.'); } catch (e) {}
    try { this.audioEvent && this.audioEvent('foundHaven'); } catch (e) {}
    const fDone = f0.shelterTier || 0;
    const shelterWord = fDone >= 3 ? 'the cabin you raised beam by beam' : 'the hut you raised with your own hands';
    this.say(`You pick the spot you claimed weeks ago. The cache is full, ${shelterWord} stands against the wind. ${name} — day one, again, but this time you know what a day costs. Behind you, ${(old.name || 'Haven')} keeps its fire without you. Ahead: new faces, new names. What you carried is what you have: yourself, your pack, and everything you learned.`);
    return true;
  },

  // ---------- 10. STRANGERS (earned, not timed) ----------
  villageNotability() {
    let n = 0;
    const v = this.state.village, s = this.state.scholar;
    if (s.day >= 7) n += 30; // survived the first week
    if ((v.pantryKcal || 0) > 15000) n += 25; // food to trade
    if (this.state.systemArrived) n += 25; // the show is being watched
    n += ((v.betrayal || {}).strangersHeard || 0) * 5; // word spreads
    return n;
  },
  considerStrangers() {
    const v = this.state.village;
    if (this.state.scholar.exiled) return; // no visitors for the exiled
    if ((v.visitors || []).length) return; // one at a time
    const n = this.villageNotability();
    // PEOPLE ARE FINITE (Steve 2026-11-17): the thin-village floor
    // (2026-10-13) fed the auto-recruit and is gone. Only a heard-of Haven
    // draws visitors.
    if (n < 40) return;
    // WORD TRAVELS, THEN PEOPLE COME (no roll; Steve 2026-12-17: "ver few
    // things in this should be 'dice3 driven"; coordinator: "Arrivals come
    // from real people with real reasons"). How much Haven is talked about
    // (sp, from its notability) builds a stock of word on the roads; when it
    // reaches a whole visit, someone comes: a real person of a village that
    // knows Haven, for the most pressing reason they have (strangerFrom).
    const sp = Math.max(0, (n - 35) / 100);
    v.strangerWord = (v.strangerWord || 0) + sp;
    if (v.strangerWord < 1) return;
    v.strangerWord -= 1;
    const from = this.strangerFrom();
    if (!from) return;
    const type = from.type;
    const face = from.face;
    // VISITOR NAMES (Steve 2026-10-06): the old shared pool could name a
    // trader "a frightened family" — a family operating a trade cart breaks
    // the fiction. Names follow the type now.
    const NAMES = {
      trader: ['a weathered trader', 'a sharp-eyed peddler', 'a cart-driver with flour on their sleeves'],
      scout: ['a lean scout'],
      curious: ['a curious wanderer'],
      fleeing: ['a frightened family'],
    };
    const SC = ((((this.data || {}).migration) || {}).strangers) || {};
    const ov = from.ov;
    const desc = (NAMES[type] || NAMES.curious)[face ? (Math.abs(String(face.id || face.name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % (NAMES[type] || NAMES.curious).length) : 0];
    const visitor = {
      id: 'vis_' + Date.now().toString(36), type,
      name: face ? face.name : desc,
      desc,
      day: this.state.scholar.day,
      leavesDay: this.state.scholar.day + 1, // traders don't wait forever (see visitorDaily)
    };
    if (ov && face) {
      visitor.fromVillage = ov.id; visitor.fromVillageName = ov.name || null; visitor.faceId = face.id;
      visitor.age = face.age; visitor.temperament = face.temperament || null; visitor.keepName = true;
      ov.lastVisitDay = this.state.scholar.day;
      face.visitedHaven = this.state.scholar.day;
    } else visitor.road = true;
    // WHO THEY ARE, NOT A ROLL (Steve 2026-12-17). ENTREPRENEURIAL SPIRIT
    // (Steve 2026-10-06): trading is a VERB, not a role: a trader has it,
    // and so has anyone of a dealing temperament. Shady: a sharp temperament,
    // or a village that thinks ill of Haven. Desperate: their village is in
    // famine or under desperateDays of food a head. HOSTILE WANDERER (Steve
    // 2026-10-13: rare dangerous visitors): a hard temperament from a village
    // that hates Haven, or a scout from a village already coming for it.
    const temper = (face && face.temperament) || null;
    const has = (list) => !!temper && (list || []).indexOf(temper) >= 0;
    const op = ov ? (ov.opinion || 0) : 0;
    const theirDays = ov ? Math.max(0, ov.pantryKcal || 0) / (Math.max(1, ov.population | 0) * 2000) : 9;
    let stage = 0;
    try { stage = ov && this.raidState ? ((this.raidState().villages[ov.id] || {}).stage | 0) : 0; } catch (e) { console.warn('[strangers] stage', e && e.message); }
    visitor.entrepreneurial = type === 'trader' || has(SC.entrepreneurial);
    visitor.desperate = !!ov && (!!ov.famine || theirDays < (SC.desperateDays || 0));
    visitor.hostile = (has(SC.hostileTempers) && op <= (SC.hostileOpinion != null ? SC.hostileOpinion : -999)) || (type === 'scout' && stage >= 2);
    visitor.shady = visitor.hostile || has(SC.shady) || (!!ov && op <= (SC.shadyOpinion != null ? SC.shadyOpinion : -999));
    // RETURNING SCAMMER (Steve 2026-10-06): an unresolved discovered scam
    // brings the same face back down the road once scamReturnDays have passed
    // since (they think it has blown over), the next time someone comes to
    // deal; and then there's a reckoning.
    const ledger = (this.state.village || {}).scamLedger || [];
    const open = ledger.filter(s => s.discovered && !s.resolved && this.state.scholar.day - (s.day || 0) >= (SC.scamReturnDays || 0));
    if (open.length && visitor.entrepreneurial) {
      const s = open[0];
      visitor.name = s.whoName; visitor.returningScammer = true; visitor.scamRef = s.id;
      visitor.shady = true;
      delete visitor.faceId; delete visitor.keepName;
    }
    // TRADE KNOWLEDGE (Steve 2026-10-06): anyone with the spirit appraises —
    // knowledge-gated like anyone's brain. (De-roled: not a trader class.)
    if (visitor.entrepreneurial) {
      const tk = this.seedTraderKnowledge() || {};
      visitor.traderKnows = tk.staples || [];
      visitor.traderSpecialties = tk.specialties || [];
    }
    v.visitors = v.visitors || [];
    v.visitors.push(visitor);
    const lines = {
      trader: `Riders on the ridge — no, a cart. A TRADER. Word travels: Haven has food, and where there's food there's trade.`,
      scout: `A stranger at the tree line, watching. Not hiding, exactly. Measuring. They'll be gone by dusk — but they'll remember what they saw.`,
      curious: `Someone walks in like they belong here, grinning. "Heard about this place three valleys over. Had to see it." The System's show has an audience, and audiences talk.`,
      fleeing: `They come fast and scared — a family, or what's left of one. "Please. We heard you take people in." Behind them, something worse than weather.`,
    };
    this.say(lines[type] + (visitor.fromVillageName && !visitor.returningScammer ? ` (${visitor.name}, of ${visitor.fromVillageName}.)` : ''));
    try { this.journalNote && this.journalNote('village', 'stranger', visitor.name + ' arrived (' + type + (visitor.fromVillageName ? ', from ' + visitor.fromVillageName : '') + ').'); } catch (e) { console.warn('[betrayal] journalNote', e); }
    return visitor;
  },
  // strangerFrom(): who comes to Haven next, and why (no roll). Every
  // village that knows Haven has its most pressing reason: fleeing (its own
  // famine or crisis), scout (it is building toward a raid on Haven: its
  // first warning or later, raidSources), trader (Haven's stores are over
  // strangers.traderPantry and the one coming is of a dealing temperament),
  // or curious (it has heard; anyone else). The village whose people came
  // longest ago (or never) sends next, for its own reason; among equals, the
  // most pressing reason; a village whose people came within villageRestDays
  // sends nobody yet. (Ranking every village by the most pressing reason
  // first let one hungry village send nearly every visitor: 34 of 37 a run
  // fleeing on 610001-610005, w8 2026-12-17; and any village with one dealer
  // sent only traders.) For a pressing errand, the grown person whose
  // temperament fits it best (strangers.tempers) who has not come before;
  // otherwise the one who has not come yet, as who they are. Never its
  // leader. With no village that knows
  // Haven, a road person comes while the road has people
  // (migration.json roads). Returns {type, ov, face} or null.
  strangerFrom() {
    const SC = ((((this.data || {}).migration) || {}).strangers) || {};
    const TEMP = SC.tempers || {};
    const day = (this.state.scholar || {}).day || 0;
    let haven = 0;
    try { haven = this.pantryKcalLive ? this.pantryKcalLive(this.state.village) : ((this.state.village || {}).pantryKcal || 0); } catch (e) { console.warn('[strangers] pantry', e && e.message); }
    const RANK = { fleeing: 4, scout: 3, trader: 2, curious: 1 };
    let best = null;
    for (const ov of (this.state.otherVillages || [])) {
      if (!ov || ov.extinct || (ov.population | 0) <= 0 || !Array.isArray(ov.roster)) continue;
      // One errand from a fire at a time: its people came within
      // strangers.villageRestDays, it sends nobody else yet.
      if (ov.lastVisitDay != null && day - ov.lastVisitDay < (SC.villageRestDays || 0)) continue;
      let knows = false;
      try { knows = !!(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, 'haven')); } catch (e) { console.warn('[strangers] knows', e && e.message); }
      if (!knows) continue;
      let leader = null;
      try { const fc = this.ensureFaces ? this.ensureFaces(ov) : null; leader = fc && fc.leader ? String(fc.leader.name).split(' ')[0] : null; } catch (e) { console.warn('[strangers] faces', e && e.message); }
      const adults = ov.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18 && String(p.name || '').split(' ')[0] !== leader);
      if (!adults.length) continue;
      let stage = 0;
      try { stage = this.raidState ? ((this.raidState().villages[ov.id] || {}).stage | 0) : 0; } catch (e) { console.warn('[strangers] stage', e && e.message); }
      // What presses on the whole village (fleeing, scouting) picks its
      // errand and the person who fits it. With nothing pressing, the next
      // of its people to come is the one who has not come yet (or came
      // longest ago), and they come as who they are: a dealing temperament
      // to trade while Haven has stores worth it, anyone else curious.
      let type = null, face = null;
      if (ov.famine || ov.crisis) type = 'fleeing';
      else if (stage >= 1) type = 'scout';
      if (type) {
        const fit = TEMP[type] || [];
        const score = p => (fit.indexOf(p.temperament) >= 0 ? 2 * (fit.length - fit.indexOf(p.temperament)) : 0) - (p.visitedHaven != null ? 100 : 0);
        face = adults.slice().sort((a, b) => score(b) - score(a))[0];
      } else {
        const came = p => (p.visitedHaven != null ? p.visitedHaven : -1);
        face = adults.slice().sort((a, b) => came(a) - came(b))[0];
        type = haven >= (SC.traderPantry || 0) && (SC.entrepreneurial || []).indexOf(face.temperament) >= 0 ? 'trader' : 'curious';
      }
      const last = ov.lastVisitDay != null ? ov.lastVisitDay : -1;
      if (!best || last < best.last || (last === best.last && RANK[type] > RANK[best.type])) best = { type, ov, face, last };
    }
    if (best) return { type: best.type, ov: best.ov, face: best.face };
    let road = 0;
    try { road = this._roads ? (this._roads().nomads | 0) : 0; } catch (e) { console.warn('[strangers] road', e && e.message); }
    if (road <= 0) return null;
    return { type: haven >= (SC.traderPantry || 0) ? 'trader' : 'curious', ov: null, face: null };
  },
  // interact with the visitor: welcome / trade / turn away / invite to stay
  visitorInteract(visitorId, how) {
    const v = this.state.village;
    const vis = (v.visitors || []).find(x => x.id === visitorId);
    if (!vis) return null;
    const bs = this.betrayalState();
    if (how === 'welcome') {
      this.say(`You welcome ${vis.name}. Food shared, stories traded. Word of Haven travels a little further.`);
      bs.strangersHeard = (bs.strangersHeard || 0) + 1;
      // SHARED FOOD IS REAL (break-it 2026-10-08): the old code decremented the
      // phantom pantryKcal scalar — wiped by pantryKcalLive's sync, so the
      // welcome feast was free. Real food leaves as real items.
      try {
        if (typeof this._removePantryKcal === 'function') this._removePantryKcal(500);
        else v.pantryKcal = Math.max(0, (v.pantryKcal || 0) - 500);
      } catch (e) {}
    } else if (how === 'trade' && this.tradeSpirit(vis) > 0) {
      // THE TRADER'S CART (Steve 2026-10-06): the old beat said "You trade"
      // but no goods moved. Now the cart opens for real — wares below.
      vis.trading = true; vis.selling = false;
      this.visitorWares(vis);
      // RECKONING (Steve 2026-10-06): that face. The one that scammed you.
      // They're back — and they know you know.
      if (vis.returningScammer && vis.scamRef) {
        const s = ((this.state.village || {}).scamLedger || []).find(x => x.id === vis.scamRef);
        if (s && !s.resolved) return this.confrontScammer(vis, s);
      }
      const who = vis.name || 'The hawker';
      this.say(`${who} swings the cart's side panel down. Goods laid out neat on a blanket. "Finished food only — I can't sell a raw turkey at the next village. The good stuff goes first to whoever's hungry for it."`);
      return true;
    } else if (how === 'sell' && this.tradeSpirit(vis) > 0) {
      // SELL TO TRADER (Steve 2026-10-06): he appraises YOUR goods, and his
      // appraisal is knowledge-gated like anyone's brain. You see why the
      // price is what it is.
      vis.selling = true; vis.trading = false;
      this.say(`"Show me what you've got." ${vis.name} folds their arms and waits.`);
      return true;
    } else if (how === 'shelve' && this.tradeSpirit(vis) > 0) {
      vis.trading = false; vis.selling = false;
      this.say(`You step back from the cart. ${vis.name} waits — the road can wait a little.`);
      return true;
    } else if (how === 'done' && this.tradeSpirit(vis) > 0) {
      this.say(`${vis.name || 'The hawker'} folds the blanket back over the cart. "Pleasure doing almost-business. I'll be gone by morning — the road doesn't wait."`);
      v.visitors = (v.visitors || []).filter(x => x.id !== visitorId);
      return true;
    } else if ((how === 'confront' || how === 'letslide') && vis.pendingConfront) {
      const s = ((this.state.village || {}).scamLedger || []).find(x => x.id === vis.pendingConfront);
      if (!s) { vis.pendingConfront = null; return true; }
      return this.resolveConfront(vis, s, how);
    } else if (how === 'invite' && (vis.type === 'fleeing' || vis.type === 'curious')) {
      // PEOPLE ARE FINITE (Steve 2026-11-17): a visitor belongs to another
      // village. Staying means leaving it, whether it likes it or not.
      const roadTypes = ((((this.data || {}).migration || {}).roads || {}).visitorTypes) || [];
      const road = vis.road === true || (!vis.fromVillage && roadTypes.indexOf(vis.type) >= 0);
      const mig = this.takeMigrant ? this.takeMigrant(vis.fromVillage || null, vis.name, { road, faceId: vis.faceId || null }) : { ok: false };
      if (!mig.ok) {
        this.say(`${this.capFirst(vis.name)} shakes their head. "There's no one left where I came from to leave. I'm only passing through."`);
        v.visitors = (v.visitors || []).filter(x => x.id !== visitorId);
        return true;
      }
      if (!mig.road) vis.fromVillage = mig.id;
      this.say(`${this.capFirst(vis.name)} ${vis.type === 'fleeing' ? 'cries — relief, mostly' : 'grins wide'}. ${mig.road ? 'The road is done with them.' : 'They leave ' + mig.name + ' for good.'} Haven grows by one.`);
      // they join the roster as a background survivor
      const nid = 'visjoin_' + vis.day;
      v.roster = v.roster || []; v.roster.push(nid);
      const t = v.trust || {}; t[nid] = 20;
      // RECRUIT-GHOST FIX (journey deepening r11 2026-10-13): a bare roster
      // id is an un-talkable ghost. The visitor had a name and a past —
      // keep them as a person.
      try { if (this.ensureRosterPerson) this.ensureRosterPerson(nid, vis); } catch (e2) {}
      if (this.bringTheirThings) this.bringTheirThings(nid, mig.face);
      if (this.recordLifeseedEvent) this.recordLifeseedEvent(nid, 'welcomed');
    } else if (how === 'away') {
      this.say(`You turn them away. The road takes them. Word travels about that, too.`);
      bs.strangersHeard = (bs.strangersHeard || 0) + 1;
    }
    v.visitors = (v.visitors || []).filter(x => x.id !== visitorId);
    return true;
  },

  // tradeSpirit(person): entrepreneurial spirit, 0-2. Trading is a VERB —
  // anyone with the spirit hawks goods. Villagers: flag or occupation trace
  // (shopkeep blood); visitors: rolled at spawn. (Steve 2026-10-06: de-role
  // the trader — people, not classes.)
  tradeSpirit(person) {
    if (!person) return 0;
    if (person.entrepreneurial) return 2;
    try {
      const vp = (this.data.villagers || []).find(x => x.id === (person.id || person))
        /* unified: hydrated seeds are in villagers */ || {};
      if (vp.entrepreneurial) return 2;
      const occ = String(vp.formerOccupation || '').toLowerCase();
      if (['merchant', 'shopkeep', 'sales', 'peddler', 'trader', 'hawker'].some(w => occ.includes(w))) return 2;
      if (vp._tradeSpiritRolled == null) {
        const temp = (vp.personality || {}).temperament;
        vp._tradeSpiritRolled = (temp === 'bold' && R() < 0.3) ? 1 : 0;
      }
      return vp._tradeSpiritRolled;
    } catch (e) {}
    return 0;
  },
  // seedTraderKnowledge(): what a road trader plausibly knows. Staples are
  // common road foods; specialties are 3 things he "knows a buyer for" —
  // the potential-recognition beat (Steve 2026-10-06).
  seedTraderKnowledge() {
    const staples = ['dandelion', 'dried beans', 'canned beans', 'hardtack', 'trail mix'];
    const specialties = [];
    try {
      const foods = (this.data.items || []).filter(i => i.class === 'food' && i.id);
      const pool = foods.slice();
      for (let n = 0; n < 3 && pool.length; n++) {
        const f = pool.splice(Math.floor(R() * pool.length), 1)[0];
        if (f && !staples.includes(f.id)) specialties.push(f.id);
      }
      const plants = (this.data.plants || []).filter(p => p.id);
      const ppool = plants.slice();
      for (let n = 0; n < 2 && ppool.length; n++) {
        const p = ppool.splice(Math.floor(R() * ppool.length), 1)[0];
        if (p && !staples.includes(p.id) && !specialties.includes(p.id)) staples.push(p.id);
      }
    } catch (e) {}
    return { staples, specialties };
  },
  // traderItemKey: identity for knowledge checks. plantId/itemId when the
  // item carries one, else the plain name.
  traderItemKey(it) {
    if (!it) return '';
    return it.plantId || it.itemId || String(it.name || '').toLowerCase().trim();
  },
  // traderKnowsItem: the trader's brain, knowledge-gated like anyone's.
  // Common knowledge: all meat (everyone on the road knows meat rots) and
  // all preserved trade goods. The rest is what this trader has actually seen.
  traderKnowsItem(vis, it) {
    if (!it) return false;
    if (it.foodKind === 'meat') return true;
    if (/smoked|dried|salted|pickled|cured/i.test(String(it.prep || it.name || ''))) return true;
    const key = this.traderItemKey(it);
    // specialties count as known — if he knows a buyer, he knows the item.
    return (vis.traderKnows || []).includes(key) || (vis.traderSpecialties || []).includes(key);
  },
  // traderAppraise(vis, it): knowledge-gated appraisal. Returns
  // { verdict, pricePerUnit, line } — the player always sees WHY the price
  // is what it is. Verdicts: refuse | decline | cautious | discount |
  // fair | prime | potential. (Steve 2026-10-06: "if you don't know, it
  // doesn't show" applies to the trader's brain too.)
  traderAppraise(vis, it) {
    const day = (this.state.scholar || {}).day || 0;
    const name = it.name || 'it';
    const base = Math.max(0, Math.round(it.kcalEach || 0));
    // BONUS-AWARE (break-it food 2026-10-09): one spoil boundary everywhere.
    // The raw check called bonus-alive food rotten — the trader refused goods
    // your own pack calls edible. He smells the same food you stored right.
    const spoiled = this.isSpoiled ? this.isSpoiled(it) : (it.spoilDay != null && it.spoilDay <= day);
    const key = this.traderItemKey(it);
    // Obviously spoiled meat: refused outright. He smells it — common knowledge.
    if (it.foodKind === 'meat' && spoiled) {
      return { verdict: 'refuse', pricePerUnit: 0,
        line: `He sniffs the ${name} and recoils. "That's turned, friend. I won't touch rotten meat — and neither should you."` };
    }
    if (!this.traderKnowsItem(vis, it)) {
      // Ignorance is honest: a cautious flat offer for plausible food,
      // otherwise a clean decline. He never confidently prices the unknown.
      if (it.edible !== false && (it.foodKind || (it.kcalEach || 0) > 0)) {
        const p = Math.max(5, Math.round(base * 0.4));
        return { verdict: 'cautious', pricePerUnit: p,
          line: `He turns the ${name} over, frowning. "Don't know this one. I'll give you ${p} a piece — my risk, my price."` };
      }
      return { verdict: 'decline', pricePerUnit: 0,
        line: `He shakes his head at the ${name}. "Never seen it. Don't know it, don't buy it."` };
    }
    if (spoiled) {
      const p = Math.max(5, Math.round(base * 0.5));
      return { verdict: 'discount', pricePerUnit: p,
        line: `He sniffs the ${name}, shakes his head. "That's turned. Half price — ${p} a piece, take it or leave it."` };
    }
    // Potential: he knows a buyer for this. The fun part — a knowledgeable
    // trader spotting value you missed.
    if ((vis.traderSpecialties || []).includes(key)) {
      const p = Math.round(base * 1.5);
      return { verdict: 'potential', pricePerUnit: p,
        line: `His eyebrows go up at the ${name}. "Oh — I know a woman two valleys over who pays double for these. ${p} a piece. Don't tell her I said that."` };
    }
    if (/smoked|dried|salted|pickled|cured/i.test(String(it.prep || ''))) {
      const p = Math.round(base * 1.25);
      return { verdict: 'prime', pricePerUnit: p,
        line: `He nods approvingly at the ${name}. "Proper trail food, this. ${p} a piece."` };
    }
    const honest = { verdict: 'fair', pricePerUnit: base,
      line: `"${this.capFirst(name)} — ${base} a piece. Fair's fair."` };
    // UNDER-APPRAISAL SCAM (Steve 2026-10-06): the mirror con. A dishonest
    // buyer claims your fresh goods are "turning" to discount them. You know
    // your own goods — sharp eyes spot the lie at the counter.
    try {
      const sc = this.scamminess(vis);
      if (sc > 0 && !spoiled && base > 0 && this.theirReadOfYou(vis) < 2 && R() < 0.15 + 0.15 * sc) {
        const p = Math.max(5, Math.round(base * 0.55));
        const entry = this.recordScam(vis.name || 'the buyer', vis.id || null, 'underappraise', name);
        const playerKnows = this.plantKnown && it.plantId && this.plantKnown(it.plantId);
        const ap = { verdict: 'discount', pricePerUnit: p,
          line: `He sniffs the ${name}, pulls a face. "Hmm. Turning, I'd say — see the edges? ${p} a piece, and I'm being generous."`,
          scam: { kind: 'underappraise', truePrice: base, ledgerId: entry.id } };
        if (playerKnows) {
          ap.scam.discovered = true; entry.discovered = true;
          ap.line += ` (You know this ${name} — you picked it, you prepped it. It is NOT turning.)`;
        }
        return ap;
      }
    } catch (e) {}
    return honest;
  },
  // ---------- SCAMS (Steve 2026-10-06) ----------
  // Scamming is NOT a trader-class behavior. Anyone can run one — driven by
  // dishonesty, desperation, and their read of YOUR ignorance. The trader is
  // just whoever happens to be hawking right now. (People, not classes.)
  //
  // scamminess(person): 0-3. Malicious dark tell = a dishonest streak.
  // Desperation is situational: hungry village, or a road-desperate visitor.
  scamminess(person) {
    let s = 0;
    try {
      const pid = person && (person.id || person);
      const vp = (this.data.villagers || []).find(x => x.id === pid)
        /* unified: hydrated seeds are in villagers */ || null;
      if (vp && vp.personality && vp.personality.dark && vp.personality.dark.kind === 'malicious') s += 2;
      if (person && person.shady) s += 2;
      if (person && person.desperate) s += 1;
      const v = this.state.village || {};
      if ((v.hungryDays || 0) > 0 && vp) s += 1; // hungry people do hungry things
    } catch (e) {}
    return Math.min(3, s);
  },
  // tradeSavvy(): how sharp the PLAYER is about trade. Scammers read this.
  tradeSavvy() {
    const s = this.state.scholar || {};
    const codexBreadth = Object.keys(this.state.codex.plants || {}).length;
    return (s.tradesDone || 0) + (s.scamsCalledOut || 0) * 2 + Math.min(4, Math.floor(codexBreadth / 4));
  },
  // theirReadOfYou(person): 0 green, 1 ordinary, 2 sharp. They can misread.
  theirReadOfYou(person) {
    const savvy = this.tradeSavvy();
    let read = savvy >= 8 ? 2 : savvy >= 3 ? 1 : 0;
    if (R() < 0.25) read = Math.max(0, Math.min(2, read + (R() < 0.5 ? -1 : 1))); // misread
    return read;
  },
  // maybeScamWare(person, ware): roll once per ware at generation. Marks
  // ware.scam = { kind, ...truth } and adjusts the LIE the player sees.
  // Kinds: overprice (inflated price), spoiled_as_fresh (hidden early spoil),
  // tier_lie (advertised tier above real tier, alien loot only).
  maybeScamWare(person, ware) {
    if (!ware || ware.sold) return ware;
    const sc = this.scamminess(person);
    if (sc <= 0) return ware;
    const read = this.theirReadOfYou(person);
    let chance = 0.12 + 0.18 * sc + (read === 0 ? 0.25 : read === 1 ? 0.1 : -0.12);
    chance = Math.max(0, Math.min(0.65, chance));
    if (R() > chance) return ware;
    const kinds = ['overprice'];
    if (ware.kind === 'alien') kinds.push('tier_lie');
    // spoiled_as_fresh needs something that CAN spoil — food-ish wares only
    if (ware.kind !== 'alien') kinds.push('spoiled_as_fresh');
    const kind = kinds[Math.floor(R() * kinds.length)];
    ware.scam = { kind, by: person.name || 'the hawker', byId: person.id || null, day: (this.state.scholar || {}).day || 0 };
    if (kind === 'overprice') {
      ware.scam.truePrice = ware.price;
      ware.price = Math.round(ware.price * (1.6 + R() * 0.6));
    } else if (kind === 'spoiled_as_fresh') {
      // presented fresh; actually turns in 1-2 days
      ware.scam.trueSpoilIn = 1 + Math.floor(R() * 2);
      ware.blurb += ` "Fresh as morning, I swear it."`;
    } else if (kind === 'tier_lie') {
      const def = (this.data.items || []).find(i => i.id === ware.itemId) || {};
      const realTier = def.tier || 1;
      ware.scam.advertisedTier = Math.min(4, realTier + 1 + Math.floor(R() * 2));
      ware.scam.trueTier = realTier;
      ware.name = (ware.name || 'curio') + ` (tier ${ware.scam.advertisedTier})`;
      ware.blurb = `"Tier ${ware.scam.advertisedTier}, straight off the sky. Feel the weight of it."`;
    }
    return ware;
  },
  // recordScam: the ledger. Discovered scams can be confronted when the face
  // comes back down the road.
  recordScam(whoName, whoId, kind, wareName) {
    const v = this.state.village || {};
    v.scamLedger = v.scamLedger || [];
    const entry = { id: 'scam_' + Date.now().toString(36) + '_' + Math.floor(R() * 1e9).toString(36), whoName, whoId,
      kind, wareName, day: (this.state.scholar || {}).day || 0, discovered: false, resolved: false }; // ID UNIQUENESS (break-it persistence 2026-10-10 r9): Date.now()+R()*99 collided when two scammed wares were bought in the same millisecond (1/99 per pair) — ledger lookups by id then hit the wrong entry. Same shape as fight ids: timestamp + wide random.
    v.scamLedger.push(entry);
    return entry;
  },
  // scamDaily: delayed discovery — a knowledgeable villager remarks on what
  // you bought. Runs from betrayalDaily.
  scamDaily() {
    try {
      const v = this.state.village || {};
      const ledger = v.scamLedger || [];
      const pending = ledger.filter(s => !s.discovered && !s.resolved);
      if (!pending.length) return;
      // a sharp-eyed villager (trade spirit or deep codex) might notice
      const roster = v.roster || [];
      const sharp = roster.find(rid => this.tradeSpirit(rid) >= 1);
      if (!sharp || R() > 0.35) return;
      const s = pending[Math.floor(R() * pending.length)];
      s.discovered = true;
      const remark = {
        overprice: `"You paid ${s.paid || 'that much'} for ${s.wareName}? ${s.whoName} saw you coming, friend."`,
        spoiled_as_fresh: `"That ${s.wareName} from ${s.whoName} — smelled off to me when you brought it in. Check it before you trust it."`,
        tier_lie: `"${s.whoName} called that a tier ${s.advertisedTier}? I've seen tier ${s.advertisedTier}. That wasn't it."`,
      }[s.kind] || `"Keep an eye on ${s.whoName}. Something about that deal stank."`;
      this.say(`${this.displayName(sharp)} sidles up. ${remark} (You can confront them next time that face shows up.)`);
      try { this.journalNote && this.journalNote('village', 'stranger', `Scammed by ${s.whoName} (${s.kind} on ${s.wareName}) — ${sharp} noticed.`); } catch (e) {}
    } catch (e) {}
  },
  // confrontScammer(vis, s): the reckoning. You were scammed, you found out,
  // and that face came back. Nerve + witnesses decide: bluster, discount,
  // or gone by morning. Theft by other means gets the social punishment.
  confrontScammer(vis, s) {
    vis.pendingConfront = s.id;
    const kindLine = { overprice: 'overcharged you', spoiled_as_fresh: 'sold you rotten rations as fresh',
      tier_lie: 'sold you a painted tier', underappraise: 'robbed you blind on the appraisal' }[s.kind] || 'cheated you';
    this.say(`That face. ${vis.name} — the one who ${kindLine} last time they came through. They see the recognition hit. Their smile doesn't quite make it. "...Back again. The road's a circle."`);
    return true;
  },
  // resolveConfront(vis, s, how): 'confront' or 'letslide'.
  resolveConfront(vis, s, how) {
    const v = this.state.village || {};
    vis.pendingConfront = null;
    if (how === 'letslide') {
      s.resolved = true; s.letSlide = true;
      try { this.state.scholar.letSlide = (this.state.scholar.letSlide || 0) + 1; } catch (e) {}
      this.say(`You let it go. ${vis.name}'s smile comes back, a little too fast. They'll remember you as an easy mark.`);
      return true;
    }
    // CONFRONT. Nerve: the desperate fold, the shady bluster, the rest pay.
    const witnesses = (v.roster || []).length;
    const nerve = vis.desperate ? 'fold' : (vis.shady ? 'bluster' : 'pay');
    s.resolved = true;
    try { this.state.scholar.scamsCalledOut = (this.state.scholar.scamsCalledOut || 0) + 1; } catch (e) {}
    try { this.journalNote && this.journalNote('village', 'stranger', `Confronted ${vis.name} over the ${s.kind} scam. They ${nerve === 'bluster' ? 'blustered' : nerve === 'fold' ? 'folded and ran' : 'paid up'}.`); } catch (e) {}
    if (nerve === 'bluster') {
      vis.leavesDay = (this.state.scholar || {}).day || 0; // gone by morning
      this.say(`"Me? Cheat YOU?" ${vis.name} goes loud — the bluster of the caught. Nobody's buying it${witnesses >= 3 ? ', and the whole village is watching' : ''}. They pack the cart an hour later. Word will travel ahead of them now.`);
    } else if (nerve === 'fold') {
      vis.leavesDay = (this.state.scholar || {}).day || 0;
      this.say(`${vis.name} goes pale. No bluster in them — just fear. "Look, times are hard —" They don't finish. The cart is gone before dark.${witnesses >= 3 ? ' Everyone saw.' : ''}`);
    } else {
      vis.confrontDiscount = 0.7;
      this.say(`${vis.name} holds up both hands. "Alright. Alright." Shame looks strange on them. "Thirty percent off — everything — and we forget the whole thing. Deal?" (Their prices are cut until they leave.)`);
    }
    if (witnesses >= 3) {
      try { this.betrayalState().strangersHeard = (this.betrayalState().strangersHeard || 0) + 1; } catch (e) {}
      this.say(`Word travels. The next hawker down the road will have heard about this.`);
    }
    return true;
  },
  // hawkerOffer(vid): an entrepreneurial VILLAGER hawks. Anyone with the
  // spirit can sell — the village has its own merchants. One ware, offered
  // in conversation; scams ride the same rails as visitor wares.
  hawkerOffer(vid) {
    const v = this.state.village || {};
    v.hawkerStock = v.hawkerStock || {};
    let ware = v.hawkerStock[vid];
    if (!ware || ware.sold) {
      // build one ware: a tool they "found", or trail food they made
      const day = (this.state.scholar || {}).day || 0;
      if (R() < 0.5) {
        try {
          const carried = new Set((this.state.scholar.inventory || []).map(i => i.itemId || i.id));
          const tools = (this.data.items || []).filter(i => i.class === 'tool' && !carried.has(i.id));
          const def = (tools.length ? tools[Math.floor(R() * tools.length)] : {}) || {};
          if (def.id) ware = { kind: 'tool', itemId: def.id, name: def.name || def.id, sold: false,
            price: 400 + Math.floor(R() * 5) * 100, kg: def.kg || 0.5, blurb: `"Found it. Fixed it. Yours if the price is right."` };
        } catch (e) {}
      }
      if (!ware) {
        ware = { kind: 'food', itemId: 'hawker_food', name: 'Smoked strips', sold: false,
          price: 300 + Math.floor(R() * 3) * 100, units: 2, kcalEach: 300, spoilDay: day + 5, kg: 0.6,
          blurb: `"Smoked them myself. Good for the road."` };
      }
      const person = { id: vid, name: this.displayName(vid), shady: this.scamminess(vid) >= 2, desperate: (v.hungryDays || 0) > 0 };
      try { this.maybeScamWare(person, ware); } catch (e) {}
      v.hawkerStock[vid] = ware;
    }
    return ware;
  },
  // A personal accomplishment follows actual payment and delivered nonfood goods.
  recordMarketExchange(who, receipt, delivered) {
    const s = this.state.scholar, v = this.state.village;
    const vid = who === 'player' ? this.villagerId : who, person = vid && this.vpOf(vid);
    if (this.over || !person || person.id !== vid || person.dead ||
        (vid === this.villagerId ? s.health <= 0 : !(v.roster || []).includes(vid) || (v.health || {})[vid] <= 0)) return false;
    if (!receipt || !['cart', 'resident', 'river'].includes(receipt.route) ||
        !['buyer', 'seller'].includes(receipt.role) || !receipt.partner || receipt.partner === vid ||
        !Number.isFinite(receipt.price) || receipt.price <= 0 ||
        !['packKcal', 'tabKcal', 'pantryKcal'].every(k => Number.isFinite(receipt[k]) && receipt[k] >= 0) ||
        receipt.packKcal + receipt.tabKcal + receipt.pantryKcal <= 0 ||
        !delivered || !(s.inventory || []).includes(delivered) || !(delivered.units > 0) || delivered.kcalEach > 0) return false;
    const known = receipt.route === 'river'
      ? ['river:knife', 'river:salt', 'river:rope'].includes(receipt.item)
      : delivered.itemId === receipt.item && (this.data.items || []).some(i => i.id === receipt.item && !(i.kcalEach > 0));
    if (!known) return false;
    if (receipt.route === 'cart') {
      const trader = (v.visitors || []).find(x => x.id === receipt.partner);
      if (!trader || trader.dead) return false;
    }
    if (receipt.route === 'resident') {
      const other = this.vpOf(receipt.partner);
      if (!other || other.id !== receipt.partner || other.dead || !(v.roster || []).includes(other.id) ||
          (other.id === this.villagerId ? s.health <= 0 : (v.health || {})[other.id] <= 0)) return false;
    }
    const books = v.godpathDeeds || (v.godpathDeeds = {}), book = books[vid] || (books[vid] = {});
    if (book.market_exchange) return false;
    book.market_exchange = { day: s.day || 0, route: receipt.route, role: receipt.role,
      partner: receipt.partner, item: receipt.item, price: receipt.price,
      packKcal: receipt.packKcal, tabKcal: receipt.tabKcal, pantryKcal: receipt.pantryKcal };
    const last = (this.state.telemetry || []).at(-1), t = Number.isFinite(last?.t) ? last.t : 0;
    try { this.tele('godpath_deed', { t, who: vid, event: 'market_exchange', day: s.day || 0,
      route: receipt.route, role: receipt.role, item: receipt.item }); }
    catch (e) { console.warn('[godpath] goods exchange', e); }
    return true;
  },

  // Quotes and settlement use the current buyer's power, never the seller's.
  goodsTradePrice(basePrice, seller) {
    if (!Number.isFinite(basePrice) || basePrice <= 0) return basePrice;
    let price = this.modTarget ? this.modTarget('trade.price_mult', basePrice, {}) : basePrice;
    if (seller && seller.confrontDiscount && seller.confrontDiscount < 1) price *= seller.confrontDiscount;
    return Math.max(1, Math.round(price));
  },
  // Only completed paid exchanges call this; quotes, refusals and gifts cannot
  // train a person. Settle before time can change the day or bearer identity.
  creditGoodsTrade(who, consideration) {
    if (!Number.isFinite(consideration) || consideration <= 0 || !this.creditDeed || this.over) return 0;
    const vid = who === 'player' ? this.villagerId : who, v = this.state.village;
    const person = vid && this.vpOf ? this.vpOf(vid) : null;
    const me = vid === this.villagerId;
    if (!person || person.id !== vid || person.dead || person.alive === false || (!me && !(v.roster || []).includes(vid))) return 0;
    if ((me ? this.state.scholar.health : (v.health || {})[vid] ?? 100) <= 0) return 0;
    return this.creditDeed(me ? 'player' : vid, 'trade');
  },
  // hawkerBuy(vid): buy the villager's offered ware. Same payment rails.
  hawkerBuy(vid) {
    const buyerId = this.villagerId;
    const v = this.state.village || {};
    const seller = vid && this.vpOf(vid);
    if (vid === buyerId || !seller || seller.id !== vid || seller.dead || seller.alive === false ||
        !(v.roster || []).includes(vid) || (v.health || {})[vid] <= 0) return null;
    const ware = (v.hawkerStock || {})[vid];
    if (!ware || ware.sold) return null;
    const person = { id: vid, name: this.displayName(vid) };
    // seed their appraisal brain if needed (for future sell-side)
    // (villagers appraise via traderAppraise with traderKnows seeded lazily)
    const price = this.goodsTradePrice(ware.price);
    const pay = this.traderPay(price);
    if (!pay.ok) {
      this.say(`${this.displayName(vid)} shakes their head. "${price} kcal of finished food — and you're about ${pay.short} short. Come back with a full pack."`);
      return null;
    }
    ware.sold = true;
    const savvy = this.tradeSavvy();
    if (ware.scam && !ware.scam.discovered) {
      if (ware.scam.kind === 'overprice' && savvy >= 3) {
        ware.scam.discovered = true;
        this.say(`(You've bought enough to know: ${this.goodsTradePrice(ware.scam.truePrice)} is honest for this. They're asking ${price}.)`);
      }
      const entry = this.recordScam(this.displayName(vid), vid, ware.scam.kind, ware.name);
      entry.paid = price; entry.discovered = !!ware.scam.discovered;
      ware.scam.ledgerId = entry.id;
    }
    try { this.state.scholar.tradesDone = (this.state.scholar.tradesDone || 0) + 1; } catch (e) {}
    let marketItem = null;
    if (ware.kind === 'food') {
      const day = (this.state.scholar || {}).day || 0;
      const entry = { itemId: ware.itemId, name: ware.name, units: ware.units || 1, kcalEach: ware.kcalEach || 300,
        spoilDay: ware.spoilDay != null ? ware.spoilDay : day + 5, unit: 'ration',
        kg: ware.kg != null ? ware.kg / (ware.units || 1) : 0.4 };
      if (ware.scam && ware.scam.kind === 'spoiled_as_fresh') {
        entry.spoilDay = day + ware.scam.trueSpoilIn;
        entry.scamSpoiled = true; entry.scamLedgerId = ware.scam.ledgerId;
      }
      (this.state.scholar.inventory = this.state.scholar.inventory || []).push(entry);
    } else {
      const def = (this.data.items || []).find(i => i.id === ware.itemId) || {};
      marketItem = { itemId: ware.itemId, name: ware.name, units: 1, kcalEach: 0, kg: ware.kg != null ? ware.kg : (def.kg || 0.8) };
      (this.state.scholar.inventory = this.state.scholar.inventory || []).push(marketItem);
    }
    if (marketItem) {
      const paid = { route: 'resident', item: ware.itemId, price, packKcal: pay.paid, tabKcal: 0, pantryKcal: 0 };
      this.recordMarketExchange(buyerId, { ...paid, role: 'buyer', partner: vid }, marketItem);
      this.recordMarketExchange(vid, { ...paid, role: 'seller', partner: buyerId }, marketItem);
    }
    const took = pay.taken.map(t => `${t.units}× ${t.name}`).join(', ');
    this.say(`Done — the ${ware.name} is yours for ${took}. ${this.displayName(vid)} pockets the food with a merchant's neat hands.`);
    // SOCIAL: a villager who scams YOU faces the village, not the road.
    // Discovery lands via scamDaily remarks; trust does the punishing.
    try { this.observe('trade', { noTrust: true }); } catch (e) {}
    this.creditGoodsTrade(buyerId, price);
    this.creditGoodsTrade(vid, price);
    return true;
  },
  // traderSellStock(vis): pack food stacks with appraisals, for the sell view.
  traderSellStock(vis) {    const inv = this.state.scholar.inventory || [];
    return inv.map((it, idx) => ({ idx, it, ap: this.traderAppraise(vis, it) }))
      .filter(e => (e.it.kcalEach || 0) > 0 && (e.it.units || 0) > 0);
  },
  // traderSell(visId, packIdx): sell the whole stack. The price lands on the
  // trader's tab as credit toward his wares.
  traderSell(visId, packIdx) {
    const sellerId = this.villagerId;
    const v = this.state.village;
    const vis = (v.visitors || []).find(x => x.id === visId);
    if (!vis || vis.dead || vis.alive === false || this.tradeSpirit(vis) <= 0) return null;
    const inv = this.state.scholar.inventory || [];
    const it = inv[packIdx];
    if (!it || (it.units || 0) <= 0) return null;
    const ap = this.traderAppraise(vis, it);
    if (ap.verdict === 'refuse' || ap.verdict === 'decline') {
      this.say(ap.line);
      return null;
    }
    const units = it.units, total = ap.pricePerUnit * units;
    vis.credit = (vis.credit || 0) + total;
    const name = it.name || 'it';
    inv.splice(packIdx, 1);
    this.state.scholar.tradesDone = (this.state.scholar.tradesDone || 0) + 1;
    this.say(`${ap.line} Done — ${units}× ${name} for ${total} kcal on your tab.`);
    try { this.observe('trade', { noTrust: true }); } catch (e) {}
    this.creditGoodsTrade(sellerId, total);
    return true;
  },
  // ---------- 8b. THE TRADER'S CART (Steve 2026-10-06) ----------
  // The trader buys FINISHED food from your pack (perishable-first: they eat
  // on the road; rot becomes their problem, not yours) and sells three wares.
  // Preserved food (smoked/dried/salted) counts 1.5x toward the price — trail
  // food is trail food. This is the miser's honest outlet: perishables that
  // would rot in the pantry become alien goods, tools, and news.
  visitorWares(vis) {
    if (vis.wares && vis.wares.length) return vis.wares;
    const wares = [];
    // Repeat business opens a better supply route, paid in real finished
    // food. No monster-kill gate and no apex stock on an ordinary cart.
    try {
      const cfg = (this.data.rewardEconomy || {}).trade || {};
      const trades = this.state.scholar.tradesDone || 0;
      const bars = cfg.tradesForTier || [0, 3, 8];
      const tier = trades >= bars[2] ? 3 : trades >= bars[1] ? 2 : 1;
      const alienId = this.rollAlienLoot({ loot: { chance: 1, tier, rewardSource: 'trade' }, wave: 1 });
      const def = (this.data.items || []).find(i => i.id === alienId) || {};
      if (alienId) wares.push({
        kind: 'alien', itemId: alienId, name: def.name || alienId, sold: false,
        price: (cfg.pricePerTier || 1200) * tier + Math.floor(R() * 9) * 100, kg: def.kg || 0.3,
        blurb: `"Came down in a care package. No idea what it does. That's the fun part."`,
      });
    } catch (e) {}
    // 2. a good tool: fell-tier if the cart has one (a miser without an axe
    //    feels this in their bones), else whatever sharp thing is handy.
    //    Never a duplicate of what's already in your pack.
    try {
      const carried = new Set((this.state.scholar.inventory || []).map(i => i.itemId || i.id));
      const tools = (this.data.items || []).filter(i => i.class === 'tool' && !carried.has(i.id));
      // functional tools first (a duffel bag is class 'tool' but nobody's
      // buying a duffel bag as "good steel"); fell-tier before the rest.
      const functional = tools.filter(i => i.tool && typeof i.tool === 'object');
      const fell = functional.filter(i => i.tool.woodcut === 'fell');
      const def = pick(fell.length ? fell : (functional.length ? functional : tools)) || {};
      if (def.id) wares.push({
        kind: 'tool', itemId: def.id, name: def.name || def.id, sold: false,
        price: 500 + Math.floor(R() * 6) * 100, kg: def.kg || 0.5,
        blurb: def.tool && def.tool.woodcut === 'fell'
          ? `"Fells trees. You know what that means out here."`
          : `"Good steel. Somebody's grandfather kept this sharp."`,
      });
    } catch (e) {}
    // 3. news: names of real other villages + a road tip for the journal.
    //    Word of Haven travels — and word travels back.
    wares.push({
      kind: 'news', name: 'Road news', sold: false, price: 300,
      blurb: `"Two villages you've never heard named, and which road feeds you between them."`,
    });
    // 4. trail rations, sometimes: a hawker eats too. Real food, real spoil.
    //    (This is what spoiled_as_fresh scams ride on.)
    if (R() < 0.5) {
      const day = (this.state.scholar || {}).day || 0;
      wares.push({
        kind: 'food', itemId: 'trail_rations', name: 'Trail rations', sold: false,
        price: 400 + Math.floor(R() * 4) * 100, units: 3,
        kcalEach: 350, spoilDay: day + 4, kg: 1.2,
        blurb: `"Smoked, salted, honest. Four days easy, probably more."`,
      });
    }
    vis.wares = wares;
    // SCAMS (Steve 2026-10-06): anyone with the spirit might run one — keyed
    // off THEIR dishonesty and THEIR read of you, not a role flag.
    try {
      for (const w of wares) this.maybeScamWare(vis, w);
    } catch (e) {}
    return wares;
  },
  // traderPay(kcal): spend finished food from the pack until the price is met.
  // Most-perishable first. Two-pass so a failed payment leaves the pack
  // untouched.
  traderPay(kcal) {
    const inv = this.state.scholar.inventory || [];
    const scored = [];
    inv.forEach((it, idx) => {
      if (!this.isFinishedFood || !this.isFinishedFood(it)) return;
      if ((it.units || 0) <= 0 || (it.kcalEach || 0) <= 0) return;
      const preserved = /smoked|dried|salted|pickled|cured/i.test(String(it.prep || it.name || ''));
      scored.push({ idx, it, preserved, rate: preserved ? 1.5 : 1 });
    });
    scored.sort((a, b) => (a.it.spoilDay ?? 99999) - (b.it.spoilDay ?? 99999));
    let need = kcal;
    const plan = [];
    for (const e of scored) {
      if (need <= 0) break;
      const kcalEach = (e.it.kcalEach || 0) * e.rate;
      const take = Math.min(e.it.units || 0, Math.ceil(need / kcalEach));
      if (take <= 0) continue;
      plan.push({ idx: e.idx, take, name: e.it.name, preserved: e.preserved, kcal: Math.round(take * (e.it.kcalEach || 0)) });
      need -= take * kcalEach;
    }
    if (need > 0) return { ok: false, short: Math.ceil(need) };
    const taken = [];
    for (const p of plan) {
      inv[p.idx].units -= p.take;
      taken.push({ name: p.name, units: p.take, preserved: p.preserved, kcal: p.kcal });
    }
    this.state.scholar.inventory = inv.filter(i => (i.units || 0) > 0 || !(i.kcalEach > 0));
    return { ok: true, taken, paid: taken.reduce((t, x) => t + x.kcal, 0) };
  },
  visitorBuyWare(visId, idx) {
    const buyerId = this.villagerId;
    const v = this.state.village;
    const vis = (v.visitors || []).find(x => x.id === visId);
    if (!vis || vis.dead || vis.alive === false || this.tradeSpirit(vis) <= 0) return null;
    const w = (this.visitorWares(vis) || [])[idx];
    if (!w) return null;
    if (w.sold) { this.say('Already sold. The blanket has a bare patch where it sat.'); return null; }
    // TAB FIRST (Steve 2026-10-06): credit from selling to the trader spends
    // before the pack does. If the pack can't cover the remainder, the tab
    // spend is rolled back — no partial purchases.
    // CONFRONTATION DISCOUNT: shamed hawkers cut prices until they leave.
    const quotedPrice = this.goodsTradePrice(w.price, vis);
    let price = quotedPrice;
    const tabUsed = Math.min(vis.credit || 0, price);
    vis.credit = (vis.credit || 0) - tabUsed;
    price -= tabUsed;
    let pay = { ok: true, taken: [], paid: 0 };
    if (price > 0) pay = this.traderPay(price);
    if (!pay.ok) {
      vis.credit = (vis.credit || 0) + tabUsed; // roll back
      this.say(`${vis.name} shakes their head. "${quotedPrice} kcal of finished food for the ${w.name} — and you're about ${pay.short} short${tabUsed ? ` even after your ${tabUsed} tab` : ''}. The smoked stuff counts extra, if you've got any."`);
      return null;
    }
    w.sold = true;
    const took = pay.taken.map(t => `${t.units}× ${t.name}${t.preserved ? ' (preserved)' : ''}`).join(', ');
    const tabNote = tabUsed ? ` ${tabUsed} off your tab${took ? ',' : ''}` : '';
    // SCAM DISCOVERY, at the counter (Steve 2026-10-06): a sharp eye spots
    // the lie before money changes hands. Knowledge is the counterplay.
    const savvy = this.tradeSavvy();
    if (w.scam && !w.scam.discovered) {
      if (w.scam.kind === 'overprice' && savvy >= 3) {
        w.scam.discovered = true;
        this.say(`(You've bought enough on the road to know: ${this.goodsTradePrice(w.scam.truePrice, vis)} is the honest price for this. They're asking ${quotedPrice}.)`);
      } else if (w.scam.kind === 'tier_lie' && savvy >= 5) {
        w.scam.discovered = true;
        this.say(`(The "tier ${w.scam.advertisedTier}" sigil looks painted on. Your gut says tier ${w.scam.trueTier}, tops.)`);
      }
      // ledger it either way — a sharp villager may notice later
      const entry = this.recordScam(vis.name, vis.id, w.scam.kind, w.name);
      entry.paid = quotedPrice; entry.advertisedTier = w.scam.advertisedTier;
      entry.discovered = !!w.scam.discovered;
      w.scam.ledgerId = entry.id;
    }
    try { this.state.scholar.tradesDone = (this.state.scholar.tradesDone || 0) + 1; } catch (e) {}
    let marketItem = null;
    if (w.kind === 'alien') {
      const granted = this.alienLootGrant(w.itemId);
      marketItem = granted && granted.entry;
      // tier lie rides on the granted item — revealed at first use
      if (w.scam && w.scam.kind === 'tier_lie' && granted && granted.entry) {
        granted.entry.scamTierLie = true;
        granted.entry.advertisedTier = w.scam.advertisedTier;
        granted.entry.scamLedgerId = w.scam.ledgerId;
      }
      this.say(`Done. The ${w.name} is yours —${tabNote}${took ? ' ' + took : ''} for it. ${vis.name} watches you turn it over. "No idea what it does. You'll figure it out — everybody does, eventually." (Try using it.)`);
    } else if (w.kind === 'food') {
      const day = (this.state.scholar || {}).day || 0;
      const entry = { itemId: w.itemId || 'trail_rations', name: w.name, units: w.units || 1,
        kcalEach: w.kcalEach || 300, spoilDay: w.spoilDay != null ? w.spoilDay : day + 4,
        unit: 'ration', kg: 0.4 };
      // spoiled_as_fresh: sold as fresh, actually turns almost immediately.
      // The early rot IS the discovery — undeniable, dated, damning.
      if (w.scam && w.scam.kind === 'spoiled_as_fresh') {
        entry.spoilDay = day + w.scam.trueSpoilIn;
        entry.scamSpoiled = true; entry.scamLedgerId = w.scam.ledgerId;
      }
      (this.state.scholar.inventory = this.state.scholar.inventory || []).push(entry);
      this.say(`Done. The ${w.name} ${w.units > 1 ? `(${w.units} rations)` : ''} ${w.units > 1 ? 'are' : 'is'} yours —${tabNote}${took ? ' ' + took : ''} for ${w.units > 1 ? 'them' : 'it'}. "Eat well on the road."`);
    } else if (w.kind === 'tool') {
      const def = (this.data.items || []).find(i => i.id === w.itemId) || {};
      marketItem = { itemId: w.itemId, name: w.name, units: 1, kcalEach: 0, kg: def.kg || 0.8 };
      (this.state.scholar.inventory = this.state.scholar.inventory || []).push(marketItem);
      this.say(`Done. The ${w.name} is yours —${tabNote}${took ? ' ' + took : ''} for it. Good steel has a way of paying for itself.`);
    } else {
      // news: real village names from the world, a road tip, word spreads
      const bs = this.betrayalState();
      const named = (this.state.otherVillages || []).filter(x => x && x.name).slice(0, 2).map(x => x.name);
      bs.strangersHeard = (bs.strangersHeard || 0) + 2;
      try { this.journalNote && this.journalNote('village', 'stranger', `Road news from the trader: ${named.length ? named.join(', ') : 'two villages down the river'} — and which road feeds you between them.`); } catch (e) {}
      this.say(named.length
        ? `${vis.name} sketches a map in the dirt: "${named.join(' — ')}. Three days if the road's kind. There's orchards gone wild halfway; eat your fill, nobody's claimed them." Word of Haven travels a little further, too.`
        : `${vis.name} sketches a map in the dirt: "Two villages down the river — you'll smell their smoke before you see them. There's orchards gone wild halfway; eat your fill, nobody's claimed them." Word of Haven travels a little further, too.`);
    }
    if (marketItem) this.recordMarketExchange(buyerId, { route: 'cart', role: 'buyer',
      partner: vis.id, item: w.itemId, price: quotedPrice, packKcal: pay.paid, tabKcal: tabUsed, pantryKcal: 0 }, marketItem);
    this.creditGoodsTrade(buyerId, quotedPrice);
    try { this.observe('trade', { noTrust: true }); } catch (e) {}
    try { this.tickAction(8); } catch (e) {}
    return true;
  },
  // visitorHtml: the Haven panel block. Traders get the cart UI; other
  // visitor types get the honest options they always should have had.
  visitorHtml() {
    const vs = this.state.village.visitors || [];
    if (!vs.length) return '';
    const d = this.state.scholar.day;
    return vs.map(vis => {
      const leaving = vis.leavesDay != null && vis.leavesDay <= d ? ' — leaving tonight' : '';
      let acts = '';
      if (this.tradeSpirit(vis) > 0) {
        if (vis.pendingConfront) {
          acts = `<button class="btn sm" data-visitor-act="${vis.id}" data-how="confront">"You scammed me."</button> <button class="btn sm ghost" data-visitor-act="${vis.id}" data-how="letslide">(let it slide)</button>`;
        } else if (vis.trading) {
          acts = `<button class="btn sm ghost" data-visitor-act="${vis.id}" data-how="shelve">Step back</button>`;
        } else if (vis.selling) {
          acts = `<button class="btn sm ghost" data-visitor-act="${vis.id}" data-how="shelve">Done selling</button>`;
        } else {
          acts = `<button class="btn sm" data-visitor-act="${vis.id}" data-how="trade">🛒 Buy</button> <button class="btn sm" data-visitor-act="${vis.id}" data-how="sell">💰 Sell</button>`;
        }
        acts += ` <button class="btn sm ghost" data-visitor-act="${vis.id}" data-how="welcome">Welcome</button> <button class="btn sm ghost" data-visitor-act="${vis.id}" data-how="away">Turn away</button>`;
      } else {
        acts = `<button class="btn sm" data-visitor-act="${vis.id}" data-how="welcome">Welcome</button>`;
        if (vis.type === 'fleeing' || vis.type === 'curious') acts += ` <button class="btn sm" data-visitor-act="${vis.id}" data-how="invite">Invite to stay</button>`;
        acts += ` <button class="btn sm ghost" data-visitor-act="${vis.id}" data-how="away">Turn away</button>`;
      }
      let cart = '';
      if (this.tradeSpirit(vis) > 0 && vis.trading) {
        cart = `<br>🛒 <b>The cart is open.</b> Finished food only — the perishable stuff goes first, preserved counts extra.${(vis.credit || 0) > 0 ? ` Your tab: <b>${vis.credit} kcal</b>.` : ''}<br>` +
          this.visitorWares(vis).map((w, i) => {
            let spr = '';
            try { const f = window.Scattering && window.Scattering.itemSpriteHtml; if (f && w.itemId) spr = f({ id: w.itemId }); } catch (e) {}
            return `<span class="small">· ${spr}<b>${w.name}</b> — ${this.goodsTradePrice(w.price, vis)} kcal${w.kg ? ` · ${w.kg} kg` : ''}${w.sold ? ' <i>(sold)</i>' : ` <button class="btn ghost sm" data-ware-buy="${vis.id}:${i}">Buy</button>`}<br><span style="opacity:.8">${w.blurb}</span></span>`;
          }).join('<br>');
      }
      if (this.tradeSpirit(vis) > 0 && vis.selling) {
        // SELL VIEW (Steve 2026-10-06): every stack appraised in the open,
        // with the trader's reasoning. His brain is knowledge-gated too.
        const stock = this.traderSellStock(vis);
        const rows = stock.length ? stock.map(e => {
          const sellable = e.ap.pricePerUnit > 0;
          let spr = '';
          try { const f = window.Scattering && window.Scattering.itemSpriteHtml; if (f) spr = f(e.it); } catch (e2) {}
          return `<span class="small">· ${spr}<b>${e.it.name}</b> ×${e.it.units} (${(((e.it.kg || 0.1)) * e.it.units).toFixed(1)} kg) — ${sellable ? `<b>${e.ap.pricePerUnit} kcal</b> each` : '<i>no sale</i>'}${sellable ? ` <button class="btn ghost sm" data-ware-sell="${vis.id}:${e.idx}">Sell</button>` : ''}<br><span style="opacity:.8">${e.ap.line}</span></span>`;
        }).join('<br>') : '<span class="small">Nothing in your pack worth selling.</span>';
        cart = `<br>💰 <b>Selling.</b> He appraises everything in the open. Your tab: <b>${vis.credit || 0} kcal</b>.<br>` + rows;
      }
      return `<p class="small" style="margin-top:8px"><b>🧳 Visitor:</b> ${this.capFirst(vis.name)} (${vis.type})${leaving}${cart}<br>${acts}</p>`;
    }).join('');
  },
  // visitorDaily: traders don't wait forever. Unvisited by the next day, they
  // move on — which also frees the stranger slot (before this, one ignored
  // visitor blocked every future stranger, silently, forever).
  visitorDaily() {
    const v = this.state.village, d = this.state.scholar.day;
    const vs = v.visitors || [];
    for (const x of vs) if (x.leavesDay == null) x.leavesDay = (x.day || d) + 1;
    const leaving = vs.filter(x => (x.leavesDay ?? 999999) <= d && !x.trading);
    if (!leaving.length) return;
    for (const x of leaving) this.say(`${this.capFirst(x.name)} waits a while, then moves on down the road. Word travels about that, too.`);
    v.visitors = vs.filter(x => !leaving.includes(x));
  },

  // ---------- 11. DAILY + WORLDGEN ----------
  // HOSTILE VISITOR (Steve 2026-10-13): rare dangerous wanderers.
  // Most visitors are just people. Hostile ones (strangerFrom: a hard
  // temperament from a village that hates Haven, or a raid's scout) may
  // steal, threaten, or (very rarely) attack. No roll (Steve 2026-12-17):
  // they act only when Haven is thin at home (strangers.guardAt able people
  // or fewer, and no double watch); otherwise they lurk and leave. What they
  // do is who they are: the desperate steal, a reckless temper
  // (strangers.attackTempers) attacks, the rest threaten. They pick the
  // weakest person at home; it is seen when two or more stand at home.
  // strangerTheft(vis, wakers): a stranger at the stores in the night. The
  // first one awake (wakers, nightWakers order) sees, and nothing is taken;
  // with nobody awake they take what one person can carry (migration.json
  // scatter.carryKcal), never more than the stores hold. Returns
  // { seenBy: {id, why} | null, took }.
  strangerTheft(vis, wakers) {
    if (wakers && wakers.length) return { seenBy: wakers[0], took: 0 };
    var carry = 8000;
    try { var c = ((((this.data || {}).migration) || {}).scatter || {}).carryKcal; if (typeof c === 'number' && c >= 0) carry = c; } catch (e) { console.warn('[strangers] carry', e && e.message); }
    var took = 0;
    try { took = this._removePantryKcal ? (this._removePantryKcal(carry) || 0) : 0; } catch (e) { console.warn('[strangers] take', e && e.message); }
    if (vis) vis.stole = took;
    return { seenBy: null, took: took };
  },
  hostileVisitorTick() {
    if (this.over || this.tbfight) return;
    try {
      var v = this.state.village || {};
      var visitors = v.visitors || [];
      var day = (this.state.scholar || {}).day || 1;

      var SC = ((((this.data || {}).migration) || {}).strangers) || {};
      var seen = this.havenAsSeen ? this.havenAsSeen() : { able: 0 };
      var watched = (v.raidWatchUntil || 0) >= day;
      var self = this;
      var home = (v.roster || []).filter(function (id) {
        if (id === self.villagerId || (v.away || {})[id]) return false;
        return !(self.vpOf(id) || {}).dead;
      });
      var weakest = home.slice().sort(function (a, b) {
        var ha = (v.health || {})[a], hb = (v.health || {})[b];
        ha = ha == null ? 100 : ha; hb = hb == null ? 100 : hb;
        if (ha !== hb) return ha - hb;
        return ((v.trust || {})[a] || 0) - ((v.trust || {})[b] || 0);
      })[0] || null;
      for (var i = 0; i < visitors.length; i++) {
        var vis = visitors[i];
        if (!vis.hostile || vis._hostileActed) continue;

        // Once per visit, and only when Haven is thin at home and unwatched
        // (most hostile visitors just lurk menacingly and leave).
        if (watched || (seen.able | 0) > (SC.guardAt | 0)) continue;
        vis._hostileActed = true;

        var vname = vis.name || 'the stranger';
        var act = vis.desperate ? 'steal' : ((SC.attackTempers || []).indexOf(vis.temperament) >= 0 && weakest ? 'attack' : 'threaten');
        var witnessed = (seen.able | 0) >= 2;

        if (act === 'steal') {
          // Steal: WHO IS AWAKE, NOT A ROLL (Steve 2026-12-17: "ver few
          // things in this should be 'dice3 driven"; the lead from canon:
          // "anyone actually awake near the stores at night sees"). Someone
          // up in the night (nightWakers: the watch, whoever tends the fire,
          // the sick and their carer, the light sleepers) catches them at
          // the stores and they run with nothing. Nobody awake, they take
          // what one person can carry (the scattering's carryKcal) and the
          // morning finds it gone.
          var wakers = [];
          try { wakers = this.nightWakers ? (this.nightWakers(null) || []) : []; } catch (e) { console.warn('[strangers] wakers', e && e.message); }
          var res = this.strangerTheft(vis, wakers);
          vis.leavesDay = day;
          if (res.seenBy) {
            var wn = 'someone';
            try { wn = this.displayName ? String(this.displayName(res.seenBy.id)) : wn; } catch (e) { console.warn('[strangers] waker name', e && e.message); }
            this.say('🌙 ' + this.capFirst(vname) + ' was at the stores in the night, and ' + wn + ' (' + (res.seenBy.why === 'watch' ? 'on watch' : res.seenBy.why === 'fire' ? 'tending the fire' : res.seenBy.why === 'light' ? 'awake again' : 'up with the sick') + ') saw. They ran with nothing.');
          } else {
            this.say('🌙 Nobody was awake. In the morning ' + vname + ' is gone, and so is ' + res.took.toLocaleString() + ' kcal from the stores.');
          }
          try {
            if (this.recordCrime) this.recordCrime('theft', { villain: vis.id, witnessed: !!res.seenBy, by: res.seenBy ? res.seenBy.id : null });
          } catch (e) { console.warn('[strangers] crime', e && e.message); }
        } else if (act === 'threaten') {
          // Threaten: intimidate the weakest at home
          if (weakest) {
            var victim = weakest;
            var tname = this.displayName ? this.displayName(victim) : 'a villager';
            this.say('👁️ ' + this.capFirst(vname) + ' cornered ' + tname + '. "Nice village. Be a shame if something happened to it."');
            try {
              if (this.recordCrime) this.recordCrime('threat', { villain: vis.id, victim: victim, witnessed: witnessed });
            } catch (e2) {}
          }
        } else {
          // Attack: VERY RARE (a reckless hostile, Haven thin at home)
          if (weakest) {
            var target = weakest;
            var tgtName = this.displayName ? this.displayName(target) : 'a villager';
            this.say('🔪 ' + this.capFirst(vname) + ' attacked ' + tgtName + ' without warning!');
            try {
              if (this.recordCrime) this.recordCrime('assault', { villain: vis.id, victim: target, witnessed: true });
            } catch (e3) {}
            // The village drives them off (or they flee after the attack)
            this.say('The village drives ' + vname + ' off at spearpoint. They won\'t be back.');
            vis.leavesDay = day; // Leave immediately
          }
        }
      }
    } catch (e) {}
  },

  // NPC-targeted plots spring on their own (the luring happens off-screen),
  // and stale armed plots expire so the single-plot slot never squats forever.
  npcPlotTick() {
    const bs = this.betrayalState();
    const day = this.state.scholar.day;
    for (const p of (bs.plots || [])) {
      if (!p.active || p.sprung || p.resolved) continue;
      // the one they meant to lure, or the one leading it, is gone: it ends
      if ((this.isMember && ((!this.isPlayer(p.target) && !this.isMember(p.target)) || !this.isMember(p.leader)))) {
        try { const hg = this.inviteHistory(p.inviter); if (hg.pending && hg.pending.plotId === p.id) hg.pending = null; } catch (e) { console.warn('[plot] gone', e); }
        p.active = false; p.resolved = true; p.expired = true; p.dissolved = 'gone';
        continue;
      }
      if (this.plotCooled(p)) { this.plotStandDown(p, 'cooled'); continue; }
      if (this.plotConscience(p)) { this.plotTell(p); if (p.resolved) continue; }
      if (this.isPlayer(p.target)) {
        // You answer for yourself (acceptInvite springs it). Every day you
        // stay home is a refused lure like anyone's. While they still have
        // the nerve the invitation stands, and is made again if you said no.
        if (day <= (p.day || 0)) continue;
        let down = false;
        try { down = this.lureRefused(p); } catch (e) { console.warn('[plot] lure refused', e); }
        p.declined = false;
        const h = this.inviteHistory(p.inviter);
        if (!down && !h.pending) h.pending = { defId: this.inviteDefFor(p.inviter, h), day, plotId: p.id };
        continue;
      }
      // TACKLE-INVITE (2026-10-27): the target DECIDES, by character —
      // temperament, relationship with the inviter, goal, mood, fear —
      // not a flat 0.45 roll. A sick target stays home (veto inside
      // npcInviteDecision). Fallback keeps the old roll only if the
      // decision itself throws (a harness without the character reads).
      let take = false;
      try {
        const d = this.npcInviteDecision(p.target, p.inviter, { kind: 'lure' });
        take = !!(d && d.accept);
      } catch (e) { take = R() < 0.45; }
      if (take) { this.springAmbush(p); continue; }
      try { this.lureRefused(p); } catch (e) { console.warn('[plot] lure refused', e); }
    }
  },
  // lureTemper(vid): how a plotter carries a refusal.
  lureTemper(vid) {
    const t = this.npcTemper ? this.npcTemper(vid) : 'steady';
    return (t === 'bold' || t === 'intense' || t === 'prickly') ? 'hot'
      : (t === 'cautious' || t === 'anxious' || t === 'warm' || t === 'gentle' || t === 'withdrawn') ? 'careful' : 'steady';
  },
  // lureRefused(p): the target would not come out today. By cause, no roll.
  lureRefused(p) {
    const kind = this.lureTemper(p.leader);
    if (p.nerve == null) p.nerve = LURE_NERVE[kind] || LURE_NERVE.steady;
    p.refusals = (p.refusals || 0) + 1;
    p.nerve -= 1;
    // the hot-headed take it personally: the grudge deepens (yours only when
    // you said no to their face)
    const you = this.isPlayer(p.target);
    if (kind === 'hot' && (!you || p.declined)) { try { this.recordGrievance(p.leader, p.target, 'lure_refused', LURE_GRUDGE); } catch (e) { console.warn('[plot] grudge', e); } }
    // pressed again, the target trusts the one asking less
    if (!you && p.inviter && p.inviter !== p.target && this.bondAdd) { try { this.bondAdd(p.target, p.inviter, -LURE_WARY, 'kept asking me out'); } catch (e) { console.warn('[plot] wary', e); } }
    if (p.nerve > 0) return false;
    // nerve gone: they stand down, and the motive that failed is remembered
    this.plotStandDown(p, 'nerve');
    return true;
  },
  betrayalDaily() {
    try { this.considerBetrayalPlot(); } catch (e) {}
    try { this.npcPlotTick(); } catch (e) {}
    try { this.npcInviteTick(); } catch (e) {}
    try { if (this.npcBondTick) this.npcBondTick(); } catch (e) {} // BOND-INITIATION (2026-11-05): villagers initiate bonds — daily bond-proposal staging
    try { if (this.npcPairBondTick) this.npcPairBondTick(); } catch (e) {} // BOND-INITIATION (2026-11-05 tuning 2): villagers ask EACH OTHER — daily NPC->NPC pair proposals
    try { if (this.npcLinkRaiseTick) this.npcLinkRaiseTick(); } catch (e) {} // BOND-INITIATION (2026-11-05): villagers raise village links to the bearer
    try { this.dayOneNudge(); } catch (e) {}
    try { this.considerStrangers(); } catch (e) {}
    try { this.scamDaily(); } catch (e) {} // delayed scam discovery: sharp villagers remark
    try { this.visitorDaily(); } catch (e) {} // stale visitors move on; frees the stranger slot
    try { this.hostileVisitorTick(); } catch (e) {} // hostile wanderers may act
    // simmer: conflicts gain a little tension. (Grievances do not fade; this
    // comment used to say they did. Open question, docs/OPEN-QUESTIONS.md.)
    try { this.conflictSimmer(); } catch (e) { console.warn('[betrayal] simmer', e && e.message); }
  },
  // conflictSimmer: FROM THE TWO OF THEM, NOT A ROLL (Steve 2026-12-17: "ver
  // few things in this should be 'dice3 driven"). Two people at odds rub
  // each other raw when both are at home: each such day the pair's simmer
  // grows by SIMMER_PUSH times how quick to anger they are (their
  // temperaments, SIMMER_HEAT; 1 for anyone else), half again when Haven
  // is going hungry. Each whole point of simmer is +2 tension (as the old
  // 10% a day gave: 0.2 a day for an ordinary pair, both home). Apart, or
  // one of them dead, nothing builds.
  conflictSimmer() {
    const v = this.state.village || {};
    const SIMMER_PUSH = 0.1;
    const SIMMER_HEAT = { prickly: 1.5, intense: 1.5, hotheaded: 1.5, reckless: 1.3, restless: 1.2, bold: 1.1, steady: 0.8, cautious: 0.8, withdrawn: 0.7, warm: 0.6, gentle: 0.5 };
    const home = (id) => !!id && (v.roster || []).indexOf(id) >= 0 && !(v.away && v.away[id]) && !((this.vpOf && this.vpOf(id)) || {}).dead;
    const heat = (id) => { const t = this.npcTemper ? this.npcTemper(id) : null; return SIMMER_HEAT[t] != null ? SIMMER_HEAT[t] : 1; };
    const hungry = (v.hungryDays | 0) > 0 ? 1.5 : 1;
    let n = 0;
    for (const c of (v.conflicts || [])) {
      if (!c || c.resolved || !home(c.a) || !home(c.b)) continue;
      c.simmer = (c.simmer || 0) + SIMMER_PUSH * ((heat(c.a) + heat(c.b)) / 2) * hungry;
      while (c.simmer >= 1) { c.simmer -= 1; c.tension = Math.min(100, (c.tension || 10) + 2); n++; }
    }
    return n;
  },
  // guarantee a reachable village: wrap genVillages
  ensureReachableVillage() {
    const ovs = this.state.otherVillages || [];
    const near = ovs.some(v => Math.abs(v.x - 3) + Math.abs(v.y - 3) <= 5);
    if (near || !ovs.length) return;
    // pull the closest one into reach
    let best = ovs[0], bd = 99;
    for (const v of ovs) { const d = Math.abs(v.x - 3) + Math.abs(v.y - 3); if (d < bd) { bd = d; best = v; } }
    best.x = 3 + (R() < 0.5 ? -1 : 1) * (3 + Math.floor(R() * 2));
    best.y = 3 + (R() < 0.5 ? -1 : 1) * (3 + Math.floor(R() * 2));
    best.x = clamp(best.x, 0, 6); best.y = clamp(best.y, 0, 6);
  },

  // ---------- 12. INTEGRATION WRAPS ----------
  // CASE FRAMING (journey-landing r64 2026-10-28): the unintroduced case
  // menu (r63 carried blank, 677 d10 + 680 d11). A conversation menu
  // offered case actions (site / witnesses / investigate / moot / letlie /
  // expose) with no spoken line introducing the case — worst at the
  // opening, where the menu led with "Call a moot — put the ambush of
  // Valeria to the village" while talking TO Valeria, on generic beats
  // alone. Same defect class as the invitation-blind-accept fixed by the
  // SPOKEN LURE (landing r7/r8): a menu must not ask the player to act on
  // something nobody has said (CONVERSATIONS.md: replies belong to the
  // spoken exchange). When the OFFERED menu first contains a case action
  // for a case in a sitting, speak a framing line naming the charge +
  // target first. Per-case flag, reset per sitting in startConvo, so a
  // second case's first appearance gets its own framing and a new sitting
  // re-frames. Hooked on the offered menu (convoMenuPage's output), not
  // on menu construction: the outermost wrap re-runs convoMenuPage's
  // question-ownership filter, which drops case actions from question /
  // trade / hawk / want-stage menus — framing at construction time would
  // speak about a case whose actions never appear (speak-without-menu,
  // the mirror defect). Never in nonverbal or ambush-thread
  // conversations; the framing beat is load-bearing for menu honesty
  // (same exemption class as the invite beat) so the no-repeat ledgers
  // cannot dry-line it away. Presentation only: no case mechanics, no
  // gating, no option-set change.
  betrayalCaseFrame(vid, offered) {
    let c = null;
    try { c = this.convoGet(vid); } catch (e) { return; }
    if (!c || !c.active) return;
    if (c.thread === 'ambush' || c.thread === 'nonverbal') return;
    const list = offered || [];
    let cases = null;
    try { cases = (this.betrayalState().cases || []); } catch (e) { return; }
    c.caseFramed = c.caseFramed || {};
    for (const ch of list) {
      if (!ch || typeof ch.id !== 'string') continue;
      const m = /^betrayal:(site|witnesses|investigate|moot|letlie|expose):(.+)$/.exec(ch.id);
      if (!m) continue;
      const caseId = m[2];
      if (c.caseFramed[caseId]) continue;
      const cs = cases.find(x => x && x.id === caseId);
      if (!cs) continue;
      c.caseFramed[caseId] = true;
      if (cs.informer === vid) continue; // they told you of it themselves
      const charge = cs.charge || 'theft';
      let line;
      if (vid === cs.target) {
        line = `"Nobody's settled the ${charge} against me yet."`;
      } else {
        line = charge === 'plot' ? '"What they had planned for you. Nobody\'s settled that."' : `"There's still the matter of ${this.caseMatter(cs)}. Nobody's settled it."`;
      }
      try { this.sayLine(vid, line, { diegeticAct: true }); }
      catch (e) { console.warn('[betrayal] case framing sayLine', e); }
    }
  },
  betrayalChoices(vid) {
    const out = [];
    let c = null;
    try { c = this.convoGet(vid); } catch (e) { return out; }
    // AMBUSH THREAD: only RUN / TALK / FIGHT
    if (c.thread === 'ambush') {
      const plot = (this.betrayalState().plots || []).find(p => p.id === c.ambushPlot);
      out.push({ id: 'betrayal:run', label: '🏃 RUN — this is the move' });
      if (plot && (plot.talksLeft || 0) > 0) out.push({ id: 'betrayal:talk', label: '🗣️ TALK — stall them, buy distance' });
      out.push({ id: 'betrayal:fight', label: '🥊 FIGHT — desperate, all-in' });
      return out;
    }
    // pending invite
    const inv = this.pendingInvite(vid);
    if (inv) {
      // BOND-AWARE (journey-social r23): the menu quotes the SPOKEN label
      // verbatim (INVITATION HONESTY, journey landing r7) — resolve it
      // through inviteLabelFor so a rival's menu matches their cold beat.
      const spoken = (typeof this.inviteLabelFor === 'function') ? this.inviteLabelFor(vid, inv) : null;
      const def = (this.INVITE_DEFS() || []).find(d => d.id === inv.defId);
      const quoted = spoken || (def ? def.label : null);
      out.push({ id: 'betrayal:accept', label: '"All right. Let\'s go."' });
      out.push({ id: 'betrayal:decline', label: '"Not this time."' });
    }
    // NO-SHARED-WORDS GATE (journey-social r78): case interrogation is
    // verbal work — press, site, witnesses, investigate, moot, letlie,
    // expose, bribe, votes. In a nonverbal conversation with no
    // interpreter present, the game itself states the barrier as total
    // (nvOpen) and the case-framing line already skips nonverbal threads,
    // yet this menu offered the full verbal case menu in English (r77
    // Xavier transcript: German-only speaker pressed and investigated in
    // English). Ambush survival and invitation picks above are untouched;
    // with an interpreter (nv:translate) the gate opens. A direct
    // betrayalTurn with an unoffered case id is out of scope here — no
    // menu ever offers it, per the conversation contract.
    if (c.thread === 'nonverbal' && !c.interpreter) return out;
    const cases = (this.betrayalState().cases || []).filter(x =>
      (x.status === 'open' || x.status === 'dormant') && (x.knownToPlayer || (x.playerRole !== 'bystander' && x.knownToPlayer !== false)));
    for (const cs of cases) {
      const tag = cs.id + ':';
      // PRESS AFTER FLIP (journey-crisis r339 2026-12-11, seed 14642 d9):
      // the weakest took leniency and talked — pressing them again served
      // "their story holds" about a confession already given. Leniency and
      // interrogation are exclusive stances toward the same person; once
      // flipped, the press leaves their menu (the other accused keep it,
      // and a refused approach leaves flipped null, so pressure after
      // refused leniency stays legal).
      if (cs.accused.includes(vid) && cs.status === 'open' && cs.flipped !== vid) {
        // PRESSED DRY (journey-succession r9 2026-10-12): a press with no
        // unfound inconsistencies stops being offered after two honest dry
        // presses — no infinite dead choice, no filler loop. Fresh
        // inconsistencies re-arm it.
        const dryCount = ((cs.pressDry || {})[vid]) || 0;
        const hasUnfound = (cs.inconsistencies || []).some(i => !i.found && i.claims && i.claims[vid]);
        if (hasUnfound || dryCount < 2) {
          // PRESS DISAMBIGUATION (journey establishment r5 2026-10-15): the same
          // villager can be accused in two open cases at once — two identical
          // "(press X)" options the player cannot tell apart (transcript-
          // caught: Anh d25 s124, Klymentiy d31 s124). Name the charge so
          // each option reads as its own case. The charge is public: the
          // case is only listed when known to the player (filter above).
          out.push({ id: 'betrayal:press:' + tag + vid, label: `"Walk me through that night again. Slowly." (press ${this.whoTag(vid)} — the ${cs.charge || 'theft'} case)` });
        }
      }
      if (cs.weakest === vid && !cs.flipped && cs.status === 'open') {
        out.push({ id: 'betrayal:approach:' + cs.id, label: `"Talk first. Leniency. The offer expires when I walk away."` });
      }
    }
    // case-level actions (offered once per known case)
    for (const cs of cases) {
      if (cs.status !== 'open' && cs.status !== 'dormant') continue;
      if (cs.status === 'open' && this.isPlayer(cs.target) && cs.charge !== 'plot') {
        out.push({ id: 'betrayal:wounds:' + cs.id, label: '"Look at me. Does this look like I started it?" (show your wounds)' });
      }
      if (cs.status === 'open' && !cs.siteExamined && cs.playerRole !== 'accused' && cs.charge !== 'plot') {
        out.push({ id: 'betrayal:site:' + cs.id, label: 'Go back to the site. Look at the ground.' });
      }
      if (cs.status === 'open' && !cs.witnessesNamed && cs.playerRole !== 'accused' && cs.charge !== 'plot') {
        // role-aware: "us" only when you were there; the juror asks about them
        const sawUs = this.isPlayer(cs.target);
        out.push({ id: 'betrayal:witnesses:' + cs.id, label: sawUs ? '"Who saw us leave?" (name the witnesses)' : '"Who saw them leave?" (name the witnesses)' });
      }
      // THE PLAYER'S DEFENSE — when you stand accused. You don't litigate
      // with random villagers; the strategy lives in the case file (⚖️).
      // Per-person you get only what THIS person can actually do for you:
      // ask what they've heard (once), your side (if it matters), press the
      // accuser (only them, once known). demand_moot / flee / speak / alibi
      // are NOT things you say to a specific person — they live in the dossier.
      if (cs.playerRole === 'accused' && (cs.status === 'open' || cs.status === 'dormant') && !cs.trial) {
        if (!(cs.askedHeard || {})[vid] && vid !== cs.accuser) {
          out.push({ id: 'betrayal:askheard:' + cs.id, label: `👂 "What have you heard about the case against me?" (ask ${this.whoTag(vid)})` });
        }
        const theirTrust = ((this.state.village.trust || {})[vid]) || 10;
        if (!(cs.toldSide || {})[vid] && (this.caseInvolved(cs, vid) || theirTrust >= 30)) {
          out.push({ id: 'betrayal:tellside:' + cs.id, label: '"Let me tell you what actually happened." (your side)' });
        }
        if (vid === cs.accuser && (cs.knownAccusers || []).includes(vid) && !cs.pressedAccuser) {
          out.push({ id: 'betrayal:pressaccuser:' + cs.id, label: `🎯 Press ${this.whoTag(cs.accuser)} — find the crack in their story` });
        }
      }
      if (cs.status === 'open' && !(cs.foundBribes || []).length && cs.playerRole !== 'accused') {
        out.push({ id: 'betrayal:investigate:' + cs.id, label: 'Follow the food. Who bought whom? (investigate bribery)' });
      }
      if (cs.status === 'open' && (cs.foundBribes || []).some(b => !cs.exposedBribes.includes(b.voter))) {
        out.push({ id: 'betrayal:expose:' + cs.id, label: '🔥 Expose the bribery. At the moot. Publicly.' });
      }
      if (cs.status === 'open' || cs.status === 'dormant') {
        // the accused player doesn't "call a moot" on themselves — they demand it
        // MOOT-RECALL (journey-social r110 2026-11-02): a trial in session
        // hides the choice on ANY status. The old guard only hid open +
        // awaitingPlayerVote, so a case parked dormant by letItLie kept its
        // trial and kept offering a moot that callMoot (idempotent on
        // c.trial) could never re-convene — re-picks spoke "The moot is
        // called" verbatim while the engine no-opped (r110v1 s31103 d13-15).
        if (!cs.trial && cs.playerRole !== 'accused') {
          out.push({ id: 'betrayal:moot:' + cs.id, label: `Call a moot over ${this.caseMatter(cs)}` });
        }
      }
      // LETLIE vs PENDING VOTE (journey-crisis r355 2026-12-12): while a
      // trial vote pends, the vote IS the pending decision — offering
      // letlie let one sitting park the case dormant and then vote guilty
      // with no consequence between (r348 confirm2 14722 d10, S2). Suppress
      // letlie until the vote resolves; it returns on the next sitting.
      if (cs.status === 'open' && !cs.flipped && cs.playerRole !== 'accused' &&
          !(cs.trial && cs.trial.awaitingPlayerVote)) {
        out.push({ id: 'betrayal:letlie:' + cs.id, label: 'Say nothing. Watch your back. (the game remembers)' });
      }
      // bribe offer from a case party to the player
      if (cs.playerBribeOffer && cs.playerBribeOffer.by === vid) {
        out.push({ id: 'betrayal:hearoffer:' + cs.id, label: `"What do you want?" (they seem... eager)` });
      }
      // player bribes a voter (open case or mid-trial, not while their own vote pends).
      // GATED: only case-involved people (committed voters, witnesses, the
      // accuser's circle — never random villagers), only bribable temperaments,
      // only when the player can afford the price. Most people, most of the
      // time: no offer.
      if ((cs.status === 'open' || cs.status === 'dormant') && !cs.accused.includes(vid) && vid !== this.villagerId &&
          (!cs.trial || cs.trial.awaitingPlayerVote === false) && !(cs.bribes || []).some(b => b.by === this.villagerId && b.voter === vid) &&
          this.caseInvolved(cs, vid) && this.caseBribable(cs, vid) && this.canAffordBribe(cs, vid)) {
        const price = this.caseBribePrice(cs, vid);
        out.push({ id: 'betrayal:bribe:' + cs.id + ':' + vid, label: `Make ${this.whoTag(vid)} an offer (${price} kcal of food). Expensive. Secret. (bribe)` });
      }
      // player's trial vote
      if (cs.trial && cs.trial.awaitingPlayerVote) {
        out.push({ id: 'betrayal:vote_guilty:' + cs.id, label: '⚖️ VOTE: GUILTY' });
        out.push({ id: 'betrayal:vote_acquit:' + cs.id, label: '⚖️ VOTE: NOT GUILTY' });
        break;
      }
    }
    // SPENT (journey-crisis r85 2026-10-31): the per-sitting ledger that
    // buildMenu honors never applied to betrayal extras — the wrap prepends
    // them unfiltered, so convoSpendChoice was a no-op for betrayal: ids
    // (transcript-caught: the cold investigate line re-offered verbatim).
    // Filter here so spent betrayal verbs leave the menu for the sitting,
    // like every other spent choice. No handler spends a betrayal: id today
    // except the cold-investigate spend below, so this is behavior-neutral
    // for all existing flows.
    try {
      const spent = (c && c.spent) || {};
      if (Object.keys(spent).length) {
        // in-place: `out` is const, a reassignment would throw (and the
        // catch would swallow it, leaving the choice offered).
        for (let i = out.length - 1; i >= 0; i--) {
          if (out[i] && out[i].id && spent[out[i].id]) out.splice(i, 1);
        }
      }
    } catch (e) {}
    return out;
  },
  betrayalTurn(vid, choiceId) {
    const c = this.convoGet(vid);
    const parts = choiceId.split(':');
    const act = parts[1];
    let line = null, youSaid = null;
    const finish = (l, you, narr, sopts) => {
      line = l; youSaid = you || null;
      try {
        if (you) c.transcript.push({ who: 'you', text: you });
        if (narr) {
          // AFTERMATH NARRATION (Steve 2026-10-08): the escape beat is not the
          // leader speaking — they tried to kill you; they don't narrate your
          // escape. Narration goes through this.say with a 'narr' transcript
          // tag instead of sayLine on the ambusher.
          c.transcript.push({ who: 'narr', text: line });
          while (c.transcript.length > 200) c.transcript.shift();
          this.say(line);
        } else {
          // SINGLE EMISSION (journey-social 2026-10-11): sayLine is the one
          // transcript writer — the old direct push PLUS sayLine printed
          // every betrayal beat twice. The fallback keeps a no-repeat-blocked
          // beat from going silent.
          // DIEGETIC ACTS (journey-social r25 2026-10-18): every betrayal-menu
          // outcome is a speech act, not flavor — the outcome label narrates
          // what just happened ('Said. Now it's theirs to carry.', 'The moot
          // is called.'). The fixed labels fire once per case, so the run
          // ledger false-positived them as parroting whenever two cases
          // resolved inside the 48-entry window (transcript-caught in every
          // pilot: tellside/askheard/bribe dry streaks). Game logic already
          // guards true repeats (tellSide's toldSide, etc.). Same exemption
          // the r24 inviteBeat gave the accept outcome.
          line = this.sayLine(vid, line, Object.assign({ fallback: () => this.convoSelfRepeatLine(vid), diegeticAct: true, aside: act !== 'askheard' }, sopts)) || line;
        }
        c.exchanges = (c.exchanges || 0) + 1;
      } catch (e) {}
      // SHARED WIND-DOWN ENFORCEMENT (journey-social r18 2026-10-16): the
      // energy budget binds every verb, not just the base tail — the dry
      // streak can spend the budget on a betrayal beat, and without this
      // the winddown never queues (transcript-caught: 14-deep deflection
      // streaks on repeated betrayal: choices). Follows the dlg: pattern.
      try {
        if (typeof this.convoMaybeWinddown === 'function') {
          const wd = this.convoMaybeWinddown(vid);
          if (wd) return wd;
        }
      } catch (e) {}
      return { line, choices: this.convoChoices(vid), ended: false, transcript: (c.transcript || []).slice() };
    };
    if (act === 'run' || act === 'talk' || act === 'fight') {
      const plot = (this.betrayalState().plots || []).find(p => p.id === c.ambushPlot);
      if (!plot) return finish(`It's over. Somehow.`, '...');
      const res = this.ambushExchange(plot, act);
      if (res && (res.aftermath || plot.outcome)) {
        try {
          c.thread = null; c.ambushPlot = null;
        } catch (e) {}
        return finish(res.line || `You get out. Breathing hard, alive.`, act === 'run' ? '(run)' : act === 'talk' ? '(talk)' : '(fight)', true);
      }
      return finish(res.line || `The moment stretches.`, act === 'run' ? '(run)' : act === 'talk' ? '(talk)' : '(fight)');
    }
    if (act === 'accept') {
      const r = this.acceptInvite(vid);
      // DIEGETIC ACT (journey-social r24 2026-10-18): the accept outcome is
      // the invitation's resolution — the walk happened. It rides the same
      // no-block exemption as the spoken invite beat (INVITATION HONESTY,
      // journey landing r7): a run-ledger-blocked outcome used to fall back
      // to "...Sorry, lost my train of thought." right after "Sure." (the
      // r23 dry-line wart, reproduced in the r24 pilot).
      return finish((r && r.line) || 'You go.', '"Sure."', null, { diegeticAct: true });
    }
    if (act === 'decline') { const l = this.declineInvite(vid); return finish(l, '"Not this time."'); }
    if (act === 'press') {
      // PRESS AFTER FLIP backstop (r339): menu hides it; a stale pick must
      // not claim the confessed story holds.
      const pcs = this.getCase(parts[2]);
      if (pcs && pcs.flipped && pcs.flipped === parts[3]) {
        return finish('They already talked — leniency bought the whole story. Pressing them now would only teach the village the offer was a lie.', '"Slowly."');
      }
      const pres = this.pressAccomplice(parts[2], parts[3]);
      // PRESSED DRY (journey-succession r9 2026-10-12): the terminal press.
      // pressAccomplice already stayed silent on 'dry' — one clean line
      // here, then the choice goes away (see betrayalChoices).
      if (pres === 'dry') {
        return finish('You\'ve walked them through it every way you know how. Their story holds — either it\'s true, or it\'s been rehearsed a lot. There\'s nothing more to press here.', '"Slowly."');
      }
      const broke = !!pres;
      // OUTCOME-AWARE (Steve 2026-10-06): the box must not claim a crack when
      // the story held. Rotate the held box line like the narration.
      // CRACK REPEAT (journey-social r27 2026-10-19): the broke line was a
      // fixed string, so pressing two different cracks served it verbatim
      // twice in a row (transcript-verified s2002 d53 Isabella — two real
      // breaks, one parroted telling). Cycle the telling.
      return finish(
        broke ? this.convoPickCycle(vid, 'presscrack', [
                'Done — their story has a crack in it now.',
                'Another crack. The telling doesn\'t hold together anymore.',
                'There — the story splits again. You mark the spot.',
              ])
              : this.convoPickCycle(vid, 'pressheldbox', [
                  'Nothing new — their story holds. For now.',
                  'Their story holds. You file that away.',
                  'Same story, second telling. No crack — yet.',
                ]),
        '"Slowly."');
    }
    if (act === 'approach') {
      const ok = this.approachWeakest(parts[2], true);
      return finish(ok ? 'They talked. Everything changes now.' : 'Not yet. The offer stands.', '"Talk first. Leniency."');
    }
    if (act === 'wounds') {
      // WOUND HONESTY (journey-social r16 2026-10-15): showWounds narrates
      // "You have no wounds to show" when there are none — but the old code
      // then spoke "The wounds speak for themselves." in dialogue ANYWAY,
      // a lie the player hears in the conversation UI (the honest narration
      // may not be visible there). No wounds -> the NPC hears the claim
      // land flat, honestly.
      // WOUND REPEAT (journey-social r27 2026-10-19): the shown line was a
      // fixed string, so repeat picks served it verbatim x3 back-to-back
      // (transcript-verified s2002 d53 Isabella). Cycle variants — the
      // outcome is real every time, but the telling never parrots.
      const shown = this.showWounds(parts[2]);
      return shown
        ? finish(this.convoPickCycle(vid, 'woundsshow', [
            'The wounds speak for themselves.',
            'The wounds, again. They haven\'t changed their story.',
            'Same wounds. The fire sees them too — they say enough.',
          ]), '"Look at me."')
        : finish('"Nothing to show. Just my word."', '"Look at me."');
    }
    if (act === 'site') { this.examineAmbushSite(parts[2]); return finish('The ground remembers.', '(examine the site)'); }
    if (act === 'witnesses') {
      // WITNESS-LINE RETURN (journey-crisis r262, blemish 1): speak the
      // line nameWitnesses actually said — "No one saw Sanne leave. Just
      // trees." — instead of the fixed label 'Names, named.', which
      // claimed names were named when the game said no one saw. The
      // fallback stays for the already-named repeat (menu hides the
      // choice once witnessesNamed, so it should not fire).
      const wl = this.nameWitnesses(parts[2]);
      return finish(typeof wl === 'string' ? wl : 'Names, named.', '"Who saw us leave?"');
    }
    if (act === 'expose') {
      const cs = this.getCase(parts[2]);
      const b = (cs.foundBribes || []).find(x => !cs.exposedBribes.includes(x.voter));
      if (b) this.exposeBribery(parts[2], b.voter);
      return finish('Said. At the moot. Let the fire decide what it means.', '(expose the bribery)');
    }
    if (act === 'moot') {
      // MOOT-RECALL (journey-social r110): callMoot no-ops when a trial is
      // already in session — never claim a fresh moot on a no-op. The menu
      // hides the choice while cs.trial exists; this line is the backstop
      // for any other path that reaches the handler with a live trial.
      const cs = this.getCase(parts[2]);
      // said to their face, they have heard it, from you
      if (this.caseUntold(cs).includes(vid)) (cs.told = cs.told || {})[vid] = { at: this.caseClock(), by: this.villagerId, seen: true, stays: this.caseStands(cs, vid) };
      const called = this.callMoot(parts[2]), unheard = called ? [] : this.caseUntold(cs);
      if (unheard.length) return finish(this.mootAttends(this.villagerId)
        ? `"${unheard.map(id => this.capFirst(this.disp(id))).join(' and ')} ${unheard.length > 1 ? "haven't" : "hasn't"} been told. Nobody's going to sit on someone who doesn't know they're named."`
        : `"We don't even know they've heard. Let's get home first."`, '"We settle this. Tonight."');
      if (!called) return finish('The moot is already called. The fire is built — the village is still deciding.', '"We settle this. Tonight."');
      return finish('The moot is called. The fire gets built up.', '"We settle this. Tonight."');
    }
    if (act === 'askheard') {
      const r = this.askAboutCase(parts[2], vid);
      return finish((r && r.line) || 'Nothing new.', '"What have you heard?"');
    }
    if (act === 'tellside') {
      const saidIt = this.tellSide(parts[2], vid);
      return finish(saidIt ? 'Said. Now it\'s theirs to carry.' : 'Already said.', '"Let me tell you what happened."');
    }
    if (act === 'pressaccuser') { this.defendPressAccuser(parts[2]); return finish('Your question hangs in the air. Let the pause do the work.', '"Walk me through YOUR story."'); }
    if (act === 'investigate') {
      // R85 (journey-crisis r85, transcript seed 9503 d9/d10): the old code
      // called investigateBribery (speaks a miss line, pool advance #1)
      // and then bribeDigMissLine AGAIN for the beat (advance #2) — beats
      // showed pool[1], pool[3], pool[5], pool[7], cold, cold... and the
      // cold line re-offered verbatim. One pick = one advance: reuse the
      // spoken line, and once cold, spend the choice for this sitting
      // (recap / favor-requirements discipline — it re-arms next sitting,
      // so a later dig can still find a bribe).
      const f = this.investigateBribery(parts[2], { quiet: true }) || [];
      const cs2 = this.getCase(parts[2]);
      if (cs2) {
        cs2.foundBribes = cs2.foundBribes || [];
        for (const b of f) if (!cs2.foundBribes.some(y => y.voter === b.voter)) cs2.foundBribes.push(b);
      }
      if (!f.length && cs2 && cs2.digCold) { try { this.convoSpendChoice(vid, 'betrayal:investigate:' + parts[2]); } catch (e) {} }
      return finish(f.length ? 'Found something. Follow it to the moot.' : (cs2 && cs2.lastDigMissLine ? cs2.lastDigMissLine : this.bribeDigMissLine(cs2)), '(follow the food)');
    }
    if (act === 'letlie') { this.letItLie(parts[2]); return finish('You say nothing. The silence sits at the fire with everyone else.', '(say nothing)'); }
    if (act === 'vote_guilty') { this.castPlayerVote(parts[2], true); return finish('Counted.', 'GUILTY.'); }
    if (act === 'vote_acquit') { this.castPlayerVote(parts[2], false); return finish('Counted.', 'NOT GUILTY.'); }
    if (act === 'bribe') {
      const cs = this.getCase(parts[2]);
      const price = cs ? this.caseBribePrice(cs, parts[3]) : 1600;
      const ok = this.bribeVoter(parts[2], parts[3], this.villagerId, price);
      let spent = 0;
      if (ok) spent = this.payBribe(cs, parts[3], price);
      // HONESTY (break-it social 2026-10-08): whole-unit pack spends can
      // overshoot the labeled price — the fiction names what actually moved.
      const doneLine = !ok ? 'It didn\'t take.'
        : spent > price ? `Done. Quiet. Expensive — ${spent} kcal changed hands; the pack wouldn't divide.`
        : 'Done. Quiet. Expensive.';
      return finish(doneLine, '(make an offer)');
    }
    if (act === 'hearoffer') {
      const cs = this.getCase(parts[2]);
      const offer = cs && cs.playerBribeOffer;
      if (!offer) return finish('They look away. "Never mind."', '"What do you want?"');
      return finish(`"${offer.amount} in food and goods — if the vote goes our way. Nobody has to know."`, '"I\'m listening."');
    }
    if (act === 'takebribe') {
      const cs = this.getCase(parts[2]);
      const offer = cs && cs.playerBribeOffer;
      if (offer) {
        cs.bribes.push({ voter: this.villagerId, by: offer.by, amount: offer.amount, day: this.state.scholar.day, trace: true });
        cs.playerBribeOffer = null;
        cs.playerBribed = true;
        return finish('Done. Your vote is bought. Secrets like this have a half-life.', '"Deal."');
      }
      return finish('Too late. The moment passed.', '...');
    }
    if (act === 'refusebribe') {
      const cs = this.getCase(parts[2]);
      if (cs) { cs.playerBribeOffer = null; try { this.addDoubt(parts[3] || vid, 'observation', 'Tried to buy a vote. That tells you everything.', [], { eventBacked: true }); } catch (e) {} }
      return finish('"No." The word lands like a door closing.', '"No."');
    }
    return null;
  },
  // NPCs bribe NPC voters too (the world corrupts without you).
  // Against an accused PLAYER, the accuser's side buys votes during the
  // defense window — the player can find and expose it.
  simBriberyTick() {
    for (const cs of (this.betrayalState().cases || [])) {
      if (cs.playerRole === 'accused' && (cs.status === 'open' || cs.status === 'dormant') && !cs.trial) {
        if (R() < 0.3) {
          const voters = this.npcIds().filter(id => !(cs.bribes || []).some(b => b.voter === id));
          const v = pick(voters);
          if (v) cs.bribes.push({ voter: v, by: cs.accuser, amount: 800, day: this.state.scholar.day, trace: R() < 0.5 });
        }
        continue;
      }
      if (cs.status !== 'open' || !cs.trial) continue;
      if (R() < 0.35) {
        const side = pick([cs.accused[0], 'target']);
        const voters = this.npcIds().filter(id => !cs.accused.includes(id) && !(cs.bribes || []).some(b => b.voter === id));
        const v = pick(voters);
        let by = side === 'target' ? cs.target : side;
        // BREAK-IT (social 2026-10-08): the sim used to attribute the bribe
        // to the PLAYER (by = villagerId) whenever the player's side was
        // picked — a phantom bribe the player never paid for and never
        // chose, which investigate/expose then punished them for. Nobody
        // buys votes in your name without your say. An NPC who likes you
        // may act for you; otherwise the moment passes.
        if (v && this.isPlayer(by)) {
          const allies = this.npcIds().filter(id => !cs.accused.includes(id) && id !== v &&
            (() => { try { return this.pairAffinity(id, this.villagerId) > 0; } catch (e) { return false; } })());
          by = allies.length ? allies[Math.floor(R() * allies.length)] : null;
        }
        if (v && by) {
          cs.bribes.push({ voter: v, by, amount: 800, day: this.state.scholar.day, trace: R() < 0.5 });
        }
      }
      // a side may try to buy the PLAYER's vote
      if (cs.trial.awaitingPlayerVote && !cs.playerBribeOffer && !cs.playerBribed && R() < 0.3) {
        const by = pick([cs.accused[0], this.isPlayer(cs.target) ? cs.accused[0] : cs.target]);
        if (!this.isPlayer(by)) {
          cs.playerBribeOffer = { by, amount: 600 + Math.floor(R() * 1200) };
          try { this.journalNote && this.journalNote('village', 'trial', this.whoTag(by) + ' wants a word about your vote.'); } catch (e) {}
        }
      }
    }
  },
  // NPC-NPC cases surface to the player via gossip, days later
  caseDiscoveryTick() {
    const day = this.state.scholar.day;
    for (const cs of (this.betrayalState().cases || [])) {
      if (cs.knownToPlayer || cs.playerRole !== 'bystander') continue;
      if (cs.playerHeardDay && day >= cs.playerHeardDay) {
        cs.knownToPlayer = true;
        cs.playerRole = 'juror';
        this.say(`Word reaches you, days late: ${this.whoTag(cs.accused[0])} stands accused over what happened to ${this.disp(cs.target)}. There's going to be a moot. People are choosing sides.`);
        try { this.journalNote && this.journalNote('village', 'trial', 'Heard about the case against ' + this.displayName(cs.accused[0]) + '.'); } catch (e) {}
      }
    }
  },
  // ---------- 13. THE PLAYER STANDS ACCUSED ----------
  // Symmetric jeopardy (Steve: "obviously a player should have to face the
  // judge. Exile is a real risk."). Player crimes (theft, intimidation,
  // assault, murder — the justice records) become prosecutable cases. NPCs
  // with motive — victims, the righteous, your enemies — formally accuse you.
  // The trial runs the SAME machinery from the other side: attendance RNG,
  // wild days, bribery both directions, relationship-weighted belief.
  // The accusation must be EARNED: heat/evidence/witness thresholds. And
  // false accusations are possible — your enemies can weaponize the moot,
  // and you can expose that.
  strongestMotiveVsPlayer() {
    let best = null;
    for (const vid of this.npcIds()) {
      const m = this.motiveBetween(vid, this.villagerId);
      if (!best || m.score > best.score) best = { id: vid, score: m.score, reasons: m.reasons };
    }
    return best;
  },
  // The village's trust in the player: the roster average of each villager's
  // trust slot (v.trust[vid] = that villager's trust in you), the same source
  // justiceHeat reads. The old read was v.trust[playerId] — a slot seeded at
  // 15 that ordinary play never moves, so earned trust never reached the moot.
  trustInPlayer() {
    const v = this.state.village;
    const roster = (v.roster || []).filter(id => id !== this.villagerId);
    if (!roster.length) return 10;
    return roster.reduce((s, id) => s + this.jurorTrust(id), 0) / roster.length;
  },
  // One villager's trust in the player (default 10, as justiceHeat).
  jurorTrust(vid) {
    const t = (this.state.village.trust || {})[vid];
    return t == null ? 10 : t;
  },
  chargeLine(charge) {
    return {
      theft: 'Theft — taking what wasn\'t theirs',
      intimidation: 'Threats — putting fear in people on purpose',
      assault: 'Raising hands against one of us',
      murder: 'Murder. There — said plain',
      cannibalism: 'Cannibalism. Eating one of us',
      plot: 'Planning harm to one of us',
    }[charge] || 'Crimes against the village';
  },
  // Unified pipeline: is the formal track currently holding the player?
  // justice.js freezes its ladder while this is true — one track, no parallel.
  playerCaseOpen() {
    let bs = null;
    try { bs = this.betrayalState(); } catch (e) { return false; }
    if ((bs.unheard || []).some(e => this.isPlayer(e.vid))) return true; // judged, and not told yet
    // MOOT QUORUM (sim-quorum 2026-10-13): an advisory moot decided nothing —
    // the charge stands open, so the formal track still holds the ladder
    // until a quorate moot binds it.
    return (bs.cases || []).some(c => (c.status === 'open' || c.status === 'dormant' || c.status === 'advisory') && c.accused.includes(this.villagerId));
  },
  // The justice ladder demanded a moot (refused confrontation, or heat past
  // bearing). Deterministic — no RNG gate: the formal track is the ONLY formal
  // track, and the village already decided. Uses the strongest uncharged crime;
  // the confronter accuses if they're still around.
  forcePlayerAccusation() {
    const bs = this.betrayalState();
    const existing = (bs.cases || []).find(c =>
      // MOOT QUORUM (sim-quorum 2026-10-13): an advisory moot decided nothing —
      // its charge stands open. Don't open a SECOND case on the same crimes
      // while the advisory one waits for its re-convened moot.
      (c.status === 'open' || c.status === 'dormant' || c.status === 'advisory') && c.accused.includes(this.villagerId));
    if (existing) return existing;
    let crimes = [];
    try { crimes = (this.justiceState().crimes || []).filter(c => !c.caseId); } catch (e) {}
    if (!crimes.length) {
      // nothing left unjudged to charge: the formal track is spent. No second
      // moot over judged crimes — but no amnesia either; the cold stays.
      this.say('There\'s nothing left unjudged to charge. No second moot — but the fire stays cold a long while.');
      const j = this.justiceState();
      j.mootDemanded = false; j.confrontRefused = false; j.stage = 1;
      return null;
    }
    const rank = { cannibalism: 5, murder: 4, attack: 3, theft: 2, intimidation: 1 };
    // the formal track charges what it can prove: unwitnessed crimes stay
    // unsolved (detective path), they are not moot ammunition.
    const provable = crimes.filter(c => rank[c.type] && c.witnessed !== false);
    if (!provable.length) {
      // nothing the village can prove: the formal track is spent. No fishing
      // expedition — but no amnesia either; the cold stays.
      this.say('There\'s nothing they can prove. No moot — but the fire stays cold a long while.');
      const j = this.justiceState();
      j.mootDemanded = false; j.confrontRefused = false; j.stage = 1;
      return null;
    }
    const serious = provable.sort((a, b) => (rank[b.type] || 0) - (rank[a.type] || 0))[0];
    let j = {};
    try { j = this.justiceState(); } catch (e) {}
    const accuser = (j.confrontedBy && this.npcIds().includes(j.confrontedBy))
      ? j.confrontedBy
      : (serious && serious.victim && this.npcIds().includes(serious.victim))
        ? serious.victim
        : (this.strongestMotiveVsPlayer() || {}).id;
    if (!accuser) return null;
    const charge = serious
      ? ({ theft: 'theft', intimidation: 'intimidation', attack: 'assault', murder: 'murder', cannibalism: 'cannibalism' }[serious.type])
      : 'theft';
    return this.openPlayerCase(accuser, charge, serious ? [serious] : [], false);
  },
  // daily: does someone accuse the player?
  considerPlayerAccusation() {
    const s = this.state.scholar;
    if (!s || s.exiled) return;
    if ((this.betrayalState().unheard || []).some(e => this.isPlayer(e.vid))) return; // judged, and not told yet
    // backstop: the justice ladder demanded a moot — the formal track is not optional
    try { if (this.justiceState().mootDemanded) return this.forcePlayerAccusation(); } catch (e) {}
    // LADDER PRECEDENCE (Steve 2026-10-06): the justice ladder owns the
    // player's arc — cold shoulder, then confrontation, THEN the moot.
    // While heat sits in the confrontation zone (50+) and the ladder hasn't
    // gone formal, the village confronts instead of convening: the intimate
    // "blocks your path" beat gets its chance before the fire-trial machinery.
    // The ladder hands the case over itself (mootDemanded) on refusal,
    // silence-timeout, or heat that keeps climbing.
    try {
      const j = this.justiceState();
      if (j && !j.mootDemanded && j.stage <= 2 && this.justiceHeat() >= 50) return;
    } catch (e) {}
    const bs = this.betrayalState();
    if ((bs.cases || []).some(c => (c.status === 'open' || c.status === 'dormant' || c.status === 'advisory') && c.accused.includes(this.villagerId))) return;
    // Only what somebody saw: this used to charge a killing nobody had.
    const crimes = this.knownCrimes().filter(c => !c.caseId);
    const heat = (() => { try { return this.justiceHeat(); } catch (e) { return 0; } })();
    const rank = { cannibalism: 5, murder: 4, attack: 3, theft: 2, intimidation: 1 };
    const serious = crimes.filter(c => rank[c.type]).sort((a, b) => (rank[b.type] || 0) - (rank[a.type] || 0))[0];
    let accuser = null, charge = null, used = [], fabricated = false;
    if (serious) {
      const t = rank[serious.type];
      const victim = serious.victim;
      const victimAlive = victim && this.npcIds().includes(victim);
      let wit = 0;
      try { wit = (this.witnesses(6) || []).length; } catch (e) {}
      // the threshold: moots aren't convened over nothing
      const sameVictim = crimes.filter(c => c.type === serious.type && c.victim === victim).length;
      const prosecutable = t >= 3
        ? (wit > 0 || victimAlive || heat >= 40)
        : (serious.caught || heat >= 45 || sameVictim >= 2);
      if (prosecutable && R() < 0.5) {
        const m = this.strongestMotiveVsPlayer();
        accuser = victimAlive ? victim : (m && m.id);
        charge = { theft: 'theft', intimidation: 'intimidation', attack: 'assault', murder: 'murder' }[serious.type];
        used = [serious];
      }
    }
    if (!accuser) {
      // false accusation: an enemy weaponizes the moot (only when there's
      // no real ammunition — enemies prefer real crimes)
      const m = this.strongestMotiveVsPlayer();
      if (m && m.score >= 60 && this.trustInPlayer() < 25 && R() < 0.25) {
        accuser = m.id; fabricated = true;
        charge = pick(['theft', 'assault']);
      }
    }
    if (!accuser) return;
    this.openPlayerCase(accuser, charge, used, fabricated);
  },
  openPlayerCase(accuser, charge, crimes, fabricated) {
    const bs = this.betrayalState();
    const id = 'case_' + (++bs.seq);
    const victim = (crimes && crimes[0] && crimes[0].victim) || null;
    const c = {
      id, plotId: null, charge, day: this.state.scholar.day,
      accused: [this.villagerId], target: victim, accuser,
      belief: {}, evidence: [], bribes: [], exposedBribes: [], foundBribes: [],
      inconsistencies: [], status: 'open', flipped: null,
      playerRole: 'accused', knownToPlayer: this.mootAttends(this.villagerId),
      fabricated: !!fabricated, crimeKeys: (crimes || []).map(x => x.key),
      mootIn: 2 + Math.floor(R() * 2),
      defenseSpeeches: 0, alibiDone: false, pressedAccuser: false,
      // what the player KNOWS (moot redesign): the accusation is public, so
      // the accuser is known from the start; evidence starts with their story.
      knownAccusers: [accuser], playerEvidence: [], askedHeard: {},
      playerKnownWitnesses: [], toldSide: {},
      witnessIds: [],
    };
    try { c.witnessIds = (this.witnesses && this.witnesses(6)) || []; } catch (e) {}
    for (const cr of (crimes || [])) cr.caseId = id;
    bs.cases.push(c);
    this.initPlayerCaseBelief(c);
    this.seedAccuserStory(c);
    c.playerEvidence.push({ day: c.day, text: c.accuserStory || 'The accusation, stated in public.' });
    if (!c.knownToPlayer) return c; // out: you hear it when somebody tells you (casePlayerHears)
    c.told = { [this.villagerId]: { at: this.caseClock(), by: accuser, seen: true } };
    const aname = this.whoTag(accuser);
    const Aname = this.capFirst(aname);
    const cline = this.chargeLine(charge);
    // ACCUSATION VARIANTS (crisis leg r29 2026-10-19): the single template
    // repeated verbatim across back-to-back moots (seed 42: Dina, Xavier,
    // Hassan, Ingrid — identical "stands up at the fire, pointing" four
    // times). Same shape every time: accuser acts, charge said plain, the
    // fire reacts, moot timing, "Use them."
    const accOpen = pick([
      `${Aname} stands up at the fire, pointing. "This one. ${cline} — and we all know it."`,
      `${Aname} is on their feet before the talk dies down. "${cline}. In front of everyone."`,
      `It's ${Aname} who says it first. "${cline} — don't look away, any of you."`,
    ]);
    if (this.state.systemArrived) {
      // post-System: the accusation is CONTENT. sysSay + a case-file sheet offer.
      this.sysSay(`🔴 LIVE BREAKING NEWS! A MOOT has been CALLED! ${aname.toUpperCase()} points at YOU — ${cline.toUpperCase()}! The gamblers are SCRAMBLING! Your CASE FILE is ready — check it before the fire decides your fate!`);
      this.say(`${accOpen} Heads turn. ${this.pluralize(c.mootIn, 'day')} until the moot. Use them. ${CASE_WONT_WAIT}`);
    } else {
      // pre-System: diegetic. Tightened say + journal note; the case file
      // waits in the self bar (⚖️ Case file).
      this.say(`${accOpen} Heads turn. There's going to be a moot — ${this.pluralize(c.mootIn, 'day')}. Use them. ${CASE_WONT_WAIT}`);
    }
    this.casePlayerFile(c, `Accused of ${charge} by ${this.displayName(accuser)}. Moot in ${this.pluralize(c.mootIn, 'day')}.`);
    return c;
  },
  // belief polarity: negative = guilty (of the accused), positive = acquit.
  // The accuser's story landed first — the village starts suspicious.
  initPlayerCaseBelief(c) {
    // PRIOR WARNINGS WEIGH THE CASE (mem-wire 2026-10-13; Steve: "warned and
    // still doing it" vs "never warned"): the village remembers who it called
    // out. A theft case against someone already warned for theft hits harder;
    // a theft case against someone never warned is harder to hold — the fire
    // knows the difference. Knowledge-gated: confronted_theft memories are
    // public (the confrontation does observe('hoard')), so the moot may cite
    // what the whole fire heard.
    let warnedTheft = false;
    try {
      const mem = (this.state.village || {}).memory || {};
      outer: for (const ms of Object.values(mem)) {
        for (const m of (ms || [])) {
          if (m && m.t === 'confronted_theft') { warnedTheft = true; break outer; }
        }
      }
    } catch (e) {}
    // PRIOR CONVICTIONS (crisis leg r29): "convicted and still doing it" —
    // computed once per case via countPriorConvictions below.
    const priorGuilt = this.countPriorConvictions ? this.countPriorConvictions(this.villagerId, c.charge) : 0;
    for (const vid of this.npcIds()) {
      let b = -20;
      b += (this.jurorTrust(vid) - 25) * 0.8;            // they trust you → doubt it
      b -= this.pairAffinity(vid, c.accuser) * 0.5;      // they like the accuser → believe it
      b += this.pairAffinity(vid, this.villagerId) * 0.4; // personal bond with you
      if (c.charge === 'theft') b += warnedTheft ? -15 : 12;
      b -= priorGuilt * 15;                              // convicted and still doing it
      c.belief[vid] = clamp(Math.round(b), -100, 100);
    }
  },
  // PRIOR CONVICTIONS WEIGH THE CASE (crisis leg r29 2026-10-19): the moot
  // remembers its own verdicts. A weregilded killer accused of murder again
  // doesn't start at the same skepticism as the never-convicted — seed 42's
  // six-time murderer skated five trials because every case opened at the
  // same -20 base. Sibling of the theft-warning wire above (mem-wire
  // 2026-10-13; Steve: "warned and still doing it" vs "never warned").
  // Counts RESOLVED weregild convictions only: acquittals don't count (the
  // fire didn't hold it), schism/cold_war aren't convictions, and exile ends
  // the arc so it can't repeat. Same charge, or same violence class
  // (murder/assault/ambush/cannibalism) — the village remembers you were
  // violent. A weregilded thief accused of murder starts at the same base:
  // different crime, different ledger.
  countPriorConvictions(accusedId, charge) {
    const cls = (ch) => (ch === 'murder' || ch === 'assault' || ch === 'ambush' || ch === 'cannibalism')
      ? 'violence' : 'other';
    const want = cls(charge);
    let n = 0;
    try {
      const cases = ((this.betrayalState && this.betrayalState()) || {}).cases || [];
      for (const pc of cases) {
        if (!pc || pc.status !== 'resolved' || pc.resolution !== 'weregild') continue;
        if (!((pc.accused || []).includes(accusedId))) continue;
        if (pc.charge === charge || (want === 'violence' && cls(pc.charge) === 'violence')) n++;
      }
    } catch (e) { console.warn('[justice] conviction ledger', e); }
    return n;
  },
  seedAccuserStory(c) {
    const aname = this.whoTag(c.accuser);
    const vname = (c.target && !this.isPlayer(c.target)) ? this.whoTag(c.target) : 'the village';
    const lines = {
      theft: `stole from ${vname} — took what wasn't theirs`,
      intimidation: `threatened ${vname} — put fear in them, deliberately`,
      assault: `attacked ${vname} — blood was drawn`,
      murder: `killed ${vname}. There it is. Said out loud.`,
      // GRAVEST CHARGE GETS ITS OWN LINE (crisis leg r24 2026-10-18): the old
      // map had no cannibalism entry, so the accuser's story for eating one
      // of us fell back to "wronged the village."
      cannibalism: vname === 'the village'
        ? `ate one of us. There it is. Said out loud.`
        : `ate ${vname} — one of us, eaten. There it is. Said out loud.`,
    };
    c.accuserStory = `${aname} says you ${lines[c.charge] || 'wronged the village'}.`;
    try {
      // BREAK-IT (social r7 2026-10-09): an accusation is WORDS — rep only,
      // never trust (r6 canon). The old seed drifted every listener's trust
      // -4/hop as it spread, and the seed-time applyRep wrote the immediate
      // rep hit to the player's DEAD self-record (r4: repOf(player) is never
      // read) while drifting the trustInPlayer aggregate -5. The author's
      // intent was an immediate public rep hit — now it lands where intended:
      // every villager's live view of the player, trust-silent. The gossip
      // still travels from the accuser, rep-only.
      this.seedGossip('accuse_' + c.id, { trustworthy: -12, honest: -4 }, [c.accuser], true);
      const roster = (this.state.village.roster || []).filter(id => id !== this.villagerId);
      for (const rid of roster) this.applyRep(rid, { trustworthy: -10 }, 0.8, true);
    } catch (e) {}
    if (c.fabricated) {
      // the lie has seams — planted inconsistencies the player can find
      c.inconsistencies = [
        { field: 'time', claims: { [c.accuser]: 'dusk', witness: 'full dark' }, found: false },
        { field: 'place', claims: { [c.accuser]: 'the creek', witness: 'near the ridge' }, found: false },
      ];
    } else {
      c.inconsistencies = [];
    }
  },
  // ----- player defense tools -----
  // evidence the PLAYER knows: separate from the village belief ledger.
  // The dossier shows only this — never the unknown.
  notePlayerEvidence(c, text) {
    if (!c || !text) return;
    c.playerEvidence = c.playerEvidence || [];
    c.playerEvidence.push({ day: this.state.scholar.day, text });
  },
  // (a) speak in your defense: social stats + relationships matter
  defendSpeak(caseId) {
    const c = this.getCase(caseId); if (!c || c.playerRole !== 'accused') return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    c.defenseSpeeches = (c.defenseSpeeches || 0) + 1;
    const dim = 1 / c.defenseSpeeches; // diminishing returns
    let sp = 10;
    try { if (this.hasAbility('social_read')) sp += 6; } catch (e) {}
    const delta = Math.max(2, Math.round((sp + this.trustInPlayer() * 0.3) * dim));
    // the room's reaction rotates — never the same beat twice in a row.
    // The "nod" tails only fire when the defense is actually landing.
    c.speakTails = c.speakTails || { nod: 0, flat: 0 };
    const bucket = delta > 8 ? 'nod' : 'flat';
    const tails = bucket === 'nod'
      ? ['Some heads nod before they catch themselves.',
         'A murmur moves around the fire — not agreement, but listening.',
         'Someone in the back says "huh" under their breath. It carries.']
      : ['The fire listens. Whether it believes is another matter.',
         'A few faces soften. A few harden.',
         'Nobody interrupts. In this village, that counts as respect.',
         'Your voice holds. That surprises you more than anyone.'];
    const tail = tails[c.speakTails[bucket]++ % tails.length];
    this.say(`You stand and speak. No performance — the truth as you lived it, and the names of people who know you. ${tail}`);
    this.moveBelief(c, delta, 'the accused spoke in their defense');
    this.notePlayerEvidence(c, 'You spoke in your defense at the fire.');
    try { this.tickAction(24); } catch (e) {}
    return true;
  },
  // (b) alibi / character witnesses: who will vouch for you?
  defendAlibi(caseId) {
    const c = this.getCase(caseId); if (!c || c.alibiDone || c.playerRole !== 'accused') return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    c.alibiDone = true;
    const t = this.state.village.trust || {};
    const friends = this.npcIds().filter(id => (t[id] || 0) >= 25).slice(0, 2);
    if (!friends.length) {
      this.say(`You look around the fire for someone to vouch for you. Nobody meets your eyes. That silence is its own testimony.`);
      this.moveBelief(c, -4, 'no one would vouch');
      return false;
    }
    const names = friends.map(f => this.whoTag(f)).join(' and ');
    this.say(`${this.capFirst(names)} ${friends.length > 1 ? 'stand' : 'stands'} with you. "I know this one. Whatever happened, hear them out." It matters who your friends are.`);
    this.moveBelief(c, 8 + friends.length * 5, 'character witnesses vouched');
    this.notePlayerEvidence(c, `${friends.map(f => this.displayName(f)).join(' and ')} vouched for you.`);
    try { this.tickAction(24); } catch (e) {}
    return true;
  },
  // (c) turn it around: press the accuser. Lies have seams; truth doesn't.
  defendPressAccuser(caseId) {
    const c = this.getCase(caseId); if (!c || c.pressedAccuser || c.playerRole !== 'accused') return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    c.pressedAccuser = true;
    const aname = this.whoTag(c.accuser);
    if (c.fabricated) {
      const inc = (c.inconsistencies || []).find(i => !i.found);
      if (inc) {
        inc.found = true;
        c.accuserExposed = true;
        const said = inc.field === 'time' ? 'dusk' : 'the creek';
        const seen = inc.field === 'time' ? 'full dark' : 'near the ridge';
        this.say(`You press ${aname} — not angry, precise. "You said ${said}. But it was ${seen} — people saw." The pause before the answer is the answer.`);
        try { this.addDoubt(c.accuser, 'contradiction', `${aname}'s accusation doesn't match what others saw.`, [], { caseId: c.id }); } catch (e) {}
        this.moveBelief(c, 20, 'accuser caught in a lie');
        this.notePlayerEvidence(c, `Caught ${this.displayName(c.accuser)} in a lie about the ${inc.field}.`);
        const t = this.state.village.trust || {};
        t[c.accuser] = Math.max(0, ((t[c.accuser]) || 10) - 20);
        return true;
      }
    }
    this.say(`You press ${aname}. Their story holds — every detail, steady as stone. You look desperate for having tried.`);
    this.moveBelief(c, -5, 'pressing a truthful accuser backfired');
    return false;
  },
  // (d) demand the moot early: bold, dangerous
  demandMoot(caseId) {
    const c = this.getCase(caseId); if (!c || c.playerRole !== 'accused') return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    // same class as the callMoot re-convene guard (social r11): a trial
    // already in session must not be re-run (the dossier gates this, the
    // engine must not stack a second trial underneath).
    if (c.trial) return null;
    this.say(`You stand before they finish gathering voices. "No more whispering. We settle this NOW — all of it, in the open." Bold. Dangerous. The fire gets built up.`);
    this.mootSit(c, MOOT_FORCED_TICKS);
    return this.conductTrial(c);
  },
  // (e) flee before the verdict: exile by flight
  fleeBeforeVerdict(caseId) {
    const c = this.getCase(caseId); if (!c || c.playerRole !== 'accused') return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    c.status = 'resolved'; c.resolution = 'fled';
    this.say(`You don't wait for the count. Pack, dark, tree line — gone before the fire is even built. They'll call it guilt. Let them. You're alive, and the world is big.`);
    try { this.seedGossip('fled_' + c.id, { trustworthy: -20 }, this.npcIds().slice(0, 3)); } catch (e) {}
    this.exilePlayer('fled');
    // unified pipeline: the formal track is done — re-sync the justice ladder
    try { if (typeof this.syncJusticeAfterMoot === 'function') this.syncJusticeAfterMoot('fled'); } catch (e) {}
    return true;
  },
  // ---------- 13b. MOOT REDESIGN: gating, investigation, dossier ----------
  // Steve: defense options must be gated by person, situation, knowledge.
  // You don't litigate with random villagers — strategy lives in the case
  // file. Per-person you get only what this person can actually do for you.
  caseWitnesses(cs) {
    const out = [];
    try {
      const plot = (this.betrayalState().plots || []).find(p => p.id === cs.plotId);
      if (plot && plot.witnesses) out.push(...plot.witnesses);
    } catch (e) {}
    if (cs.witnessIds) out.push(...cs.witnessIds);
    return [...new Set(out)];
  },
  // is this person case-involved? A voter with committed views, a witness,
  // or in the accuser's circle. Random villagers (Nadia) are not.
  caseInvolved(cs, vid) {
    if (!vid || this.isPlayer(vid)) return false;
    const side = (cs && cs.accuser) || (cs && cs.accused && cs.accused[0]);
    if (side && vid === side) return true;
    if (this.caseWitnesses(cs).includes(vid)) return true;
    try { if (side && this.pairAffinity(vid, side) >= 20) return true; } catch (e) {}
    // the accuser's circle: shares a group (friends, kin, crew) with a side
    try {
      const v = this.state.village;
      for (const gr of (v.groups || [])) {
        const m = gr.members || [];
        if (m.includes(vid) && m.includes(side)) return true;
      }
    } catch (e) {}
    const b = (cs.belief || {})[vid] || 0;
    if (Math.abs(b) >= 40) return true; // a committed voter
    return false;
  },
  // the player's open/dormant accused case (drives the ⚖️ Case file button)
  playerAccusedCase() {
    return (this.betrayalState().cases || []).find(c =>
      c.playerRole === 'accused' && c.knownToPlayer !== false && (c.status === 'open' || c.status === 'dormant'));
  },
  // ----- (3) INVESTIGATION: ask what they've heard (once per person per case)
  // Reveals ONE thing the person would actually know, records it on the case,
  // and silently unlocks the matching targeted option. Never enumerates the
  // unknown: options appear when knowledge justifies them, silently.
  askAboutCase(caseId, vid) {
    const c = this.getCase(caseId); if (!c) return null;
    c.askedHeard = c.askedHeard || {};
    if (c.askedHeard[vid]) return null;
    c.askedHeard[vid] = true;
    const name = this.whoTag(vid);
    const reveal = (text, kind) => {
      this.say(text);
      return { line: text, reveal: kind };
    };
    // 1. the accuser's name — if it's somehow hidden from the player
    if (c.accuser && !(c.knownAccusers || []).includes(c.accuser) && this.caseInvolved(c, vid)) {
      c.knownAccusers = [...(c.knownAccusers || []), c.accuser];
      this.notePlayerEvidence(c, `The accuser is ${this.displayName(c.accuser)} — named by ${this.displayName(vid)}.`);
      return reveal(`${name} lowers their voice. "It was ${this.whoTag(c.accuser)} who stood up. Everyone saw — you'd have heard it yourself if you'd been listening."`, 'accuser');
    }
    // 2. a witness name
    const newWits = this.caseWitnesses(c).filter(w => !(c.playerKnownWitnesses || []).includes(w));
    if (newWits.length && (this.caseInvolved(c, vid) || R() < 0.4)) {
      const w = pick(newWits);
      c.playerKnownWitnesses = [...(c.playerKnownWitnesses || []), w];
      this.notePlayerEvidence(c, `${this.displayName(w)} may have seen something (per ${this.displayName(vid)}).`);
      return reveal(`${name} glances around. "${this.whoTag(w)} was close enough to see. Whether they'll SAY so at the fire is another matter."`, 'witness');
    }
    // 3. a rumor of bribery — only if votes are actually being bought
    if (!c.briberyRumored && (c.bribes || []).length && (this.caseInvolved(c, vid) || R() < 0.35)) {
      c.briberyRumored = true;
      this.notePlayerEvidence(c, `Rumor: votes are being bought before the moot (heard from ${this.displayName(vid)}).`);
      return reveal(`${name} won't quite look at you. "Food's been moving. Quietly. Somebody's buying goodwill before the moot." They don't name names — but now you know to follow the food.`, 'bribery');
    }
    // 4. an inconsistency hint — if the story has seams someone might have felt
    const unfound = (c.inconsistencies || []).filter(i => !i.found);
    if (!c.contradictionHinted && unfound.length && (this.caseInvolved(c, vid) || R() < 0.3)) {
      c.contradictionHinted = true;
      const inc = unfound[0];
      this.notePlayerEvidence(c, `A seam in the story — the ${inc.field} didn't sit right (${this.displayName(vid)}).`);
      return reveal(`${name} frowns. "Something about the ${inc.field} didn't sit right. Press ${this.whoTag(c.accuser)} on it — and watch their face."`, 'contradiction');
    }
    // 5. nothing useful — never a dead end the UI could enumerate.
    // A DEEP pool with per-case rotation: the case shuffles the shrugs once
    // and hands each asker the next one, so six gossip-mongers never parrot
    // the same line at you. Random-per-villager would still collide (birthday
    // problem); rotation can't. Cycles only after all 8 are used.
    const nothingPool = [
      `${name} shrugs. "I hear the fire crackle and people talking. That's all I know, and I know it well."`,
      `"Honestly?" ${name} says. "I try not to listen. Safer that way."`,
      `${name} shakes their head. "Nobody tells me anything. Maybe ask someone closer to it."`,
      `${name} spreads their hands. "Ask me about the ridge path, ask me about fishing the creek. The moot? I keep my head down."`,
      `"I wasn't at that fire," ${name} says. "Whatever was said got said without me in it."`,
      `${name} looks at the ground. "People remember wrong on purpose sometimes. I try to remember nothing at all."`,
      `"Moot talk," ${name} says — and the way they say it closes the subject like a door.`,
      `${name} laughs, short. "You want the truth? I was asleep. Best alibi I own."`,
    ];
    if (!c.nothingOrder) {
      c.nothingOrder = nothingPool.map((_, i) => i);
      for (let i = c.nothingOrder.length - 1; i > 0; i--) {
        const j = Math.floor(R() * (i + 1));
        [c.nothingOrder[i], c.nothingOrder[j]] = [c.nothingOrder[j], c.nothingOrder[i]];
      }
    }
    c.nothingIdx = c.nothingIdx || 0;
    return reveal(nothingPool[c.nothingOrder[c.nothingIdx++ % nothingPool.length]], null);
  },
  // ----- tell them your side: per-person, only when it matters -----
  tellSide(caseId, vid) {
    const c = this.getCase(caseId); if (!c || c.playerRole !== 'accused') return null;
    if (c.status !== 'open' && c.status !== 'dormant') return null;
    c.toldSide = c.toldSide || {};
    if (c.toldSide[vid]) {
      this.say(`You've already told ${this.whoTag(vid)} your side. Repeating it would sound like panic.`);
      return null;
    }
    c.toldSide[vid] = true;
    // BREAK-IT (social r2 2026-10-08): telling your side is words ("no
    // performance, just the sequence") — the old direct +6 bypassed the 40
    // talk cap and progressive scaling entirely (measured 38->44). Through
    // the resolver like every other word; the belief shift stays direct.
    if (typeof this.resolveConsequence === 'function') {
      this.resolveConsequence(vid, { trust: 6, temper: 'honest-hard', name: 'tellSide' });
    } else {
      const t = this.state.village.trust || {};
      t[vid] = Math.min(100, ((t[vid]) || 10) + 6);
    }
    c.belief[vid] = clamp(((c.belief[vid]) || 0) + 10, -100, 100);
    this.say(`You tell ${this.whoTag(vid)} what actually happened — no performance, just the sequence. They listen. Whether it lands is in the pause after.`);
    this.notePlayerEvidence(c, `Told ${this.displayName(vid)} your side.`);
    return true;
  },
  // ----- (2) THE CASE DOSSIER -----
  // What the player is defending against. Post-System it's a System overlay
  // sheet in the unhinged alien voice — the aliens LOVE trials (there's a
  // spin-off literally called "The Moot"). Pre-System it's diegetic: plain
  // journal styling, same content, no alien voice.
  caseDossierHtml(cs) {
    const c = typeof cs === 'string' ? this.getCase(cs) : cs;
    if (!c) return '<p>No case file.</p>';
    const post = !!this.state.systemArrived;
    const day = this.state.scholar.day;
    const esc2 = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const rows = [];
    // the CHARGE
    rows.push(`<div style="margin-bottom:10px"><div style="opacity:.8;font-size:12px">CHARGE</div><b>${esc2(this.chargeLine(c.charge))}</b></div>`);
    // the accuser(s) the player KNOWS about — never the unknown
    const accs = (c.knownAccusers || []).filter(Boolean);
    rows.push(`<div style="margin-bottom:10px"><div style="opacity:.8;font-size:12px">ACCUSER${accs.length > 1 ? 'S' : ''}</div>${accs.length ? accs.map(a => esc2(this.whoTag(a))).join(', ') : '—'}</div>`);
    // the EVIDENCE the player knows
    const ev = c.playerEvidence || [];
    rows.push(`<div style="margin-bottom:10px"><div style="opacity:.8;font-size:12px">WHAT YOU KNOW</div>${ev.length ? '<ul style="margin:4px 0;padding-left:18px">' + ev.map(e => `<li>${esc2(e.text)}</li>`).join('') + '</ul>' : '—'}</div>`);
    // inconsistencies FOUND (never unfound ones)
    const foundInc = (c.inconsistencies || []).filter(i => i.found);
    if (foundInc.length) {
      rows.push(`<div style="margin-bottom:10px"><div style="opacity:.8;font-size:12px">CRACKS IN THEIR STORY</div><ul style="margin:4px 0;padding-left:18px">${foundInc.map(i => `<li>${esc2(this.inconsistencyLine(c, i))}</li>`).join('')}</ul></div>`);
    }
    // bribery: exposed, and suspected-but-unproven
    const exposed = c.exposedBribes || [];
    const suspected = (c.foundBribes || []).filter(b => !exposed.includes(b.voter));
    if (exposed.length || suspected.length || c.briberyRumored) {
      let bhtml = '';
      for (const v of exposed) {
        const b = (c.bribes || []).find(x => x.voter === v);
        bhtml += `<li>Exposed: ${esc2(this.whoTag(b ? b.by : '?'))} bought ${esc2(this.whoTag(v))}.</li>`;
      }
      for (const b of suspected) bhtml += `<li>Suspected: food moving toward ${esc2(this.whoTag(b.voter))} — unproven.</li>`;
      if (c.briberyRumored && !exposed.length && !suspected.length) bhtml += '<li>Rumor: votes are being bought. Follow the food.</li>';
      rows.push(`<div style="margin-bottom:10px"><div style="opacity:.8;font-size:12px">BRIBERY</div><ul style="margin:4px 0;padding-left:18px">${bhtml}</ul></div>`);
    }
    // moot standing
    let standing;
    if (c.trial) standing = 'The moot is IN SESSION. The count decides now.';
    else {
      const left = Math.max(0, (c.mootIn || 2) - (day - (c.day || day)));
      standing = left > 0 ? `${left} day${left === 1 ? '' : 's'} until the moot is called. Use them.` : 'The moot could be called at any moment.';
      standing += ' ' + CASE_WONT_WAIT;
    }
    rows.push(`<div style="margin-bottom:4px"><div style="opacity:.8;font-size:12px">MOOT</div>${esc2(standing)}</div>`);
    const head = post
      ? `<p>📺 <i>"TONIGHT'S EPISODE: YOUR TRIAL! The galaxy is TUNED IN! The gamblers have odds and the odds are DELICIOUS! Know your case, little contestant — the fire does NOT do encores!"</i></p>`
      : '';
    return head + rows.join('');
  },
  inconsistencyLine(c, inc) {
    const claims = Object.entries(inc.claims || {}).map(([k, v]) => `${this.whoTag(k)} said "${v}"`).join('; ');
    const selfBit = inc.selfContra ? ` — but the first telling was "${inc.altClaim}"` : '';
    return `The ${inc.field}: ${claims}${selfBit}. Somebody's lying.`;
  },
  // the dossier's strategic actions: speak, witnesses, press, investigate,
  // expose, force the moot, flee. Each appears only while it's still live.
  caseDossierActions(cs) {
    const c = typeof cs === 'string' ? this.getCase(cs) : cs;
    const acts = [];
    if (!c || c.playerRole !== 'accused') return acts;
    if (c.status !== 'open' && c.status !== 'dormant') return acts;
    if (c.trial) return acts; // in session — no more moves
    acts.push({ id: 'speak', label: '🗣️ Speak in your defense', hint: 'Address the village. Diminishing returns.' });
    if (!c.alibiDone) acts.push({ id: 'alibi', label: '🤝 Call character witnesses', hint: 'Who will vouch for you?' });
    if (!c.pressedAccuser && (c.knownAccusers || []).includes(c.accuser)) {
      acts.push({
        id: 'pressaccuser',
        label: c.contradictionHinted ? '🎯 Press the accuser about the contradiction' : '🎯 Press the accuser',
        hint: 'Find the crack in their story.',
      });
    }
    if (c.briberyRumored || (c.foundBribes || []).length) {
      acts.push({ id: 'investigate', label: '🍖 Follow the food (investigate bribery)', hint: 'Who bought whom?' });
    }
    const unexposed = (c.foundBribes || []).find(b => !(c.exposedBribes || []).includes(b.voter));
    if (unexposed) acts.push({ id: 'expose', label: '🔥 Expose the bribery', hint: 'At the moot. Publicly.' });
    acts.push({ id: 'demandmoot', label: '⚖️ Force the moot NOW', hint: 'Bold. Dangerous. Tonight. ' + this.mootCallNote(c.id, true) });
    acts.push({ id: 'flee', label: '🏃 Flee (exile by flight)', hint: "Don't wait for the count." });
    return acts;
  },
  // dossier action dispatcher (wired by the app sheet buttons)
  caseDossierDo(caseId, actionId) {
    const c = this.getCase(caseId); if (!c) return null;
    if (actionId === 'speak') return this.defendSpeak(caseId);
    if (actionId === 'alibi') return this.defendAlibi(caseId);
    if (actionId === 'pressaccuser') return this.defendPressAccuser(caseId);
    if (actionId === 'investigate') {
      const f = this.investigateBribery(caseId) || [];
      c.foundBribes = c.foundBribes || [];
      for (const b of f) if (!c.foundBribes.some(y => y.voter === b.voter)) c.foundBribes.push(b);
      return f;
    }
    if (actionId === 'expose') {
      const b = (c.foundBribes || []).find(x => !(c.exposedBribes || []).includes(x.voter));
      if (b) return this.exposeBribery(caseId, b.voter);
      return null;
    }
    if (actionId === 'demandmoot') return this.demandMoot(caseId);
    if (actionId === 'flee') return this.fleeBeforeVerdict(caseId);
    return null;
  },
  // MOOT QUORUM UPGRADE PATH (sim-quorum 2026-10-13): an advisory moot left
  // the charge standing open — nothing was decided, so the village tries
  // again. A few days after the half-fire, the case re-opens and the normal
  // convening ticks (playerCaseTick / npcMootTick) call a fresh moot through
  // the same conductTrial machinery, with attendance re-drawn. If the accused
  // are gone (dead, exiled, fled) there's nobody left to try and the case
  // goes quiet.
  mootAdvisoryTick() {
    const bs = this.betrayalState();
    const day = this.state.scholar.day;
    let npcs = [];
    try { npcs = this.npcIds() || []; } catch (e) {}
    for (const c of (bs.cases || [])) {
      if (c.status !== 'advisory') continue;
      if (day - (c.advisoryDay || 0) < 3) continue;
      const acc = c.accused || [];
      const accusedHere = acc.some(a => this.isPlayer(a)
        ? !this.state.scholar.exiled
        : npcs.includes(a));
      if (!acc.length || !accusedHere) { c.status = 'dormant'; continue; }
      c.status = 'open';
      c.trial = null;
      // "the accused" not whoTag(acc[0]): whoTag gives 'you' for the player
      // ("You answers" is ungrammatical) — the role noun reads right for all.
      c.mootAbsent = false;
      if (this.mootAttends(this.villagerId)) this.say(`Word goes around the fires: the moot sits again tonight, and this time the village is HERE. The accused answers — properly, in front of everyone.`);
    }
  },
  // MOOT-GATE (sim-mootgate-a 2026-11-06): the trial moot is a
  // full-village ceremony and the scholar's vote is cast only in
  // conversation at the fire (convoChoices) — calling it while the
  // scholar is miles away summons a vote they cannot cast, and the
  // 2-day backstop then resolves the trial without them
  // (sim-mootsummon-a: 1/22 stranded sleep windows, 52/56 moots
  // resolved via the backstop). The LIVE broadcast, the call line,
  // the summons, and awaitingPlayerVote all wait together until
  // the scholar is back at Haven; the case stays open and the tick
  // tries again tomorrow. The 2-day backstop is untouched: it
  // covers silence AFTER the summons, which can then only happen
  // at the fire, where silence is a choice.
  // EXILE EXCEPTION: an exiled scholar has no vote to protect
  // (tallyVotes already names playerVoter=false when exiled, and
  // "The moot doesn't wait for the exiled" says so aloud) — and an
  // exiled scholar may never return, so gating on position alone
  // would stall the case forever. The gate holds only a scholar
  // who could still vote. Fail-open on a missing reader: if the
  // position question cannot be asked, convene as before.
  mootConveneHeld() {
    let atHaven = true, exiled = false;
    try { atHaven = this.scholarAtHaven(); } catch (e) {}
    try { exiled = !!(this.state && this.state.scholar && this.state.scholar.exiled); } catch (e) {}
    return !atHaven && !exiled;
  },
  // NPC-MOOT TICK (journey-social 2026-10-12 r7): cases where an NPC stands
  // accused (an ambush plot sprung on a villager) had NO natural path to a
  // moot. The village gossiped forever, and caseDiscoveryTick promised
  // "There's going to be a moot" that nothing ever convened. Villagers are
  // full agents ("they are all other players too", Steve): the victim — or
  // their closest, if the victim is dead — gathers voices for a few days and
  // then calls the moot through the same conductTrial machinery as every
  // other trial. The player is a juror: present, voting, remembered.
  // Player-accused and player-targeted cases are NOT touched here — the
  // justice ladder and the victim's own beats own those.
  npcMootTick() {
    const bs = this.betrayalState();
    const day = this.state.scholar.day;
    let npcs = [];
    try { npcs = this.npcIds() || []; } catch (e) {}
    for (const c of (bs.cases || [])) {
      if (c.status !== 'open') continue;
      if (c.trial) continue; // already in session — player-convened or earlier tick
      const acc = c.accused || [];
      if (!acc.length || acc.some(a => this.isPlayer(a))) continue;
      if (this.isPlayer(c.target)) continue;
      if (!acc.some(a => npcs.includes(a))) continue; // nobody left to try
      // the caller: the victim if alive, else the living villager closest
      // to the victim. Nobody close left -> no moot; the detective path stays.
      let caller = (c.target && npcs.includes(c.target)) ? c.target : null;
      if (!caller) {
        let best = null, bestAff = -Infinity;
        for (const vid of npcs) {
          if (acc.includes(vid)) continue;
          let aff = -Infinity;
          try { aff = this.pairAffinity(vid, c.target); } catch (e) {}
          if (aff > bestAff) { bestAff = aff; best = vid; }
        }
        caller = best;
      }
      if (!caller) continue;
      // one extra day over the player-accused convention (mootIn || 2): the
      // "people are choosing sides" phase, and the player's investigation window
      if (day - (c.day || 0) < (c.mootIn || 3)) continue;
      // MOOT-GATE (sim-mootgate-a): hold the convening until the
      // scholar is at Haven — before any announcement is said, so
      // a held case burns no "first time" convening line and no
      // trial RNG while it waits.
      if (this.mootConveneHeld()) continue;
      if (!this.caseHeard(c)) continue; // they don't know yet: it waits until they do
      const cname = (() => { try { return this.whoTag(caller); } catch (e) { return 'Someone'; } })();
      const aname = (() => { try { return this.whoTag(acc[0]); } catch (e) { return 'the accused'; } })();
      // REPEAT-AWARE CONVENING (social r41b 2026-10-22): the same crew
      // standing accused against the same target three moots in a row read
      // as one copy-pasted announcement (transcript-verified: "Roman has
      // been talking at the fires..." verbatim x3 in 5 days, seed 3701).
      // Count convenings per accused-set + target and escalate the line so
      // a feud's return to the fire reads as a feud, not a re-run.
      const mcc = bs.mootConveneCounts = bs.mootConveneCounts || {};
      const mcKey = [...acc].sort().join('+') + '>' + (c.target || '?');
      const mcN = (mcc[mcKey] || 0) + 1;
      mcc[mcKey] = mcN;
      const capC = this.capFirst(cname), capA = this.capFirst(aname);
      const tgtD = this.disp(c.target);
      if (mcN === 1) {
        this.say(`${capC} has been talking at the fires. Enough voices — tonight they call a moot. ${capA} answers for what happened to ${tgtD}.`);
      } else if (mcN === 2) {
        this.say(`${capC} is back at the fires, and the village doesn't need convincing this time. ${capA} answers for what happened to ${tgtD} — again.`);
      } else {
        const ord = mcN === 3 ? 'third' : mcN === 4 ? 'fourth' : mcN + 'th';
        this.say(`${capA} doesn't wait to be called this time. The fire gets built, they step into the circle — the ${ord} time answering for what happened to ${tgtD}.`);
      }
      this.callMoot(c.id, caller);
    }
  },
  // the accuser's clock: they call the moot when they've gathered voices
  playerCaseTick() {
    const bs = this.betrayalState();
    const day = this.state.scholar.day;
    for (const c of (bs.cases || [])) {
      if (c.playerRole !== 'accused' || c.status !== 'open') continue;
      // BREAK-IT (social r11 2026-10-10): once the trial is in session (vote
      // pending), the daily clock must not re-convene the moot — callMoot is
      // idempotent now, and this guard keeps the intent explicit.
      if (c.trial) continue;
      if (day - c.day >= (c.mootIn || 2)) {
        // MOOT-GATE (sim-mootgate-a): the scholar stands accused
        // here, and the trial still waits for them to be at Haven
        // before it is called. The charge stands; the moot waits.
        // Told, and out all the same, they are tried without being there
        // (w16 2026-12-26). Not told, it waits until they have been.
        const out = this.mootConveneHeld();
        if (out && !(c.told || {})[this.villagerId]) continue;
        // EXILED/DEAD ACCUSER (journey-social r15 2026-10-15): the accuser
        // can be gone by moot day (exiled or dead between the charge and
        // the fire) — convening the moot in their name then reads as the
        // village taking orders from someone who isn't there
        // (transcript-verified: "Deirdre calls the moot" hours after
        // Deirdre was exiled). The charge stands, but a LIVING villager
        // calls it — the victim if living, else the living villager
        // closest to the victim (same rule as npcMootTick) — and the
        // announcement names the handoff honestly.
        const npcs = this.npcIds() || [];
        let caller = c.accuser;
        const callerGone = !npcs.includes(caller);
        if (callerGone) {
          caller = (c.target && npcs.includes(c.target)) ? c.target : null;
          if (!caller) {
            let best = null, bestAff = -Infinity;
            for (const vid of npcs) {
              if ((c.accused || []).includes(vid)) continue;
              let aff = -Infinity;
              try { aff = this.pairAffinity(vid, c.target); } catch (e) {}
              if (aff > bestAff) { bestAff = aff; best = vid; }
            }
            caller = best;
          }
        }
        if (!caller) continue; // nobody left to call it — the case waits
        if (out) { this.mootWithoutYou(c, caller); continue; }
        const aname = this.whoTag(caller);
        if (callerGone) {
          const goneName = this.whoTag(c.accuser);
          this.say(`${this.capFirst(goneName)} is gone, but the charge stands. ${this.capFirst(aname)} has gathered enough voices. This is it — tonight, at the fire.`);
        } else {
          this.say(`${this.capFirst(aname)} has gathered enough voices. This is it — tonight, at the fire.`);
        }
        this.callMoot(c.id, caller);
      }
    }
    try { this.considerPlayerAccusation(); } catch (e) {}
  },
  // TRIAL VOTE BACKSTOP (break-it social r11 2026-10-10): the player's trial
  // vote is cast through conversation choices — if the player never talks to
  // anyone (away, exiled, or just ignoring the fire), the case sat at
  // awaitingPlayerVote FOREVER: the verdict never landed and the justice
  // ladder stayed frozen behind playerCaseOpen. Two days of silence and the
  // village takes the count without them — same honesty as the exiled-vote
  // line, same 2-day convention as the confrontation silence-timeout. The
  // player can still cast the vote any time before this fires.
  trialVoteTick() {
    const day = this.state.scholar.day;
    for (const c of (this.betrayalState().cases || [])) {
      if ((c.status !== 'open' && c.status !== 'dormant') || !c.trial || !c.trial.awaitingPlayerVote) continue;
      if (day - (c.trial.day || day) < 2) continue;
      c.trial.awaitingPlayerVote = false;
      c.trial.playerVoter = false; // no vote was cast: leave the denominator too, and skip the "your vote lands" copy in finishTrial
      this.say(`The moot doesn't wait forever. Two days of silence from the fire's edge — the count is taken without you.`);
      this.finishTrial(c, 0);
    }
  },
  betrayalDailyFull() {
    this.betrayalDaily();
    try { this.simBriberyTick(); } catch (e) {}
    try { this.caseDiscoveryTick(); } catch (e) {}
    try { this.mootAdvisoryTick(); } catch (e) {}
    try { this.playerCaseTick(); } catch (e) {}
    try { this.npcMootTick(); } catch (e) {}
    try { this.trialVoteTick(); } catch (e) {}
    try { this.driftTick(); } catch (e) {}
    try { this.probationTick(); } catch (e) {}
  },
};

  Object.assign(Game, methods);

// ============ WRAPS (chain-safe: capture the current fn) ============
(function attach() {
  const _returnToVillage = Game.returnToVillage;
  Game.returnToVillage = function () {
    try { if (!this.over && this.caseGate()) return undefined; } catch (e) { console.warn('[moot] gate', e); }
    const r = _returnToVillage.apply(this, arguments);
    try { if (!this.over) this.caseHome(); } catch (e) { console.warn('[moot] home', e); }
    return r;
  };
  const _convoChoices = Game.convoChoices;
  Game.convoChoices = function (vid) {
    const base = _convoChoices ? _convoChoices.call(this, vid) : [];
    try {
      const extra = this.betrayalChoices(vid);
      if (extra && extra.length) return [...extra, ...base];
    } catch (e) { console.warn('[betrayal] convoChoices extra', e); }
    return base;
  };
  // CASE FRAMING (journey-landing r64): frame at the OFFERED menu — the
  // output of convoMenuPage is what the player actually sees, after the
  // outermost wrap's question-ownership filter. See betrayalCaseFrame.
  const _convoMenuPage = Game.convoMenuPage;
  Game.convoMenuPage = function (vid, choices) {
    const out = _convoMenuPage ? _convoMenuPage.call(this, vid, choices) : choices;
    try { this.betrayalCaseFrame(vid, out); } catch (e) { console.warn('[betrayal] case framing', e); }
    return out;
  };
  const _convoTurn = Game.convoTurn;
  Game.convoTurn = function (vid, choiceId) {
    try {
      if (typeof choiceId === 'string' && (choiceId.indexOf('betrayal:') === 0 ||
          (this.convoGet(vid).thread === 'ambush' && ['betrayal:run','betrayal:talk','betrayal:fight'].includes(choiceId)))) {
        // SUBSTANCE (socialite r8 2026-10-09): this early return never
        // reaches convo-dialogue.js's choke-point wrapper. A betrayal
        // confrontation is substantive engagement — mark it here.
        try { this.convoMarkSubstantive(vid, choiceId); } catch (e) {}
        // UNSPOOKEN BEATS (socialite 2026-10-10): this early return also
        // skips the base turn handler's held-beat filter — run the shared
        // choke point or queued beats never die here either.
        try { if (typeof this.convoDropUnspoken === 'function') this.convoDropUnspoken(vid, choiceId); } catch (e) {}
        return this.betrayalTurn(vid, choiceId);
      }
    } catch (e) {}
    return _convoTurn.call(this, vid, choiceId);
  };
  const _villageAction = Game.villageAction;
  Game.villageAction = function (kind) {
    if (kind === 'moot') {
      const cases = (this.betrayalState().cases || []).filter(c => c.status === 'open' || c.status === 'dormant');
      if (!cases.length) return 'No open cases. The village is, for now, at peace with itself.';
      return cases.map(c => `${this.displayName(c.accused[0])} — accused over ${this.disp(c.target)} (${c.charge}). Talk to people, gather evidence, then call the moot from conversation.`).join('\n');
    }
    return _villageAction.call(this, kind);
  };
  const _endDay = Game.endDay;
  Game.endDay = function () {
    try { this.betrayalDailyFull(); } catch (e) {}
    return _endDay.call(this);
  };
  const _genVillages = Game.genVillages;
  if (_genVillages) {
    Game.genVillages = function () {
      const r = _genVillages.call(this);
      try { this.ensureReachableVillage(); } catch (e) {}
      // capacity: beds and bowls are finite. Most villages have room for
      // one more mouth; some for two; none are infinite.
      try {
        for (const v of (this.state.otherVillages || [])) {
          if (v.capacity == null) v.capacity = (v.population || 8) + 1 + (Math.random() < 0.5 ? 1 : 0);
        }
      } catch (e) {}
      return r;
    };
  }
  // commonsTick wrap (C7, world lane 2026-12-28): what the commons says
  // overnight (another haven's crews on Haven's ground, their runner, their
  // torches) is how Haven learns a neighbour works the same places. The
  // classic log kept every word; the play loop shows a line said off-screen
  // only when it matters (systemFeed.js missWeight), and these words scored
  // nothing. Each line commonsTick says is flagged on its log entry, never by
  // its words, so it is offered at night or first light.
  const _commonsTick = Game.commonsTick;
  if (_commonsTick) Game.commonsTick = function () {
    const self = this, args = arguments;
    return this.mustShowSaid ? this.mustShowSaid('the shared ground', () => _commonsTick.apply(self, args)) : _commonsTick.apply(this, arguments);
  };
  // villageMeal wrap: outsiders eat last. On probation — or with trust below
  // 15 at a joined village — you get half shares at their fire. (The home
  // village's trust-scaled shares live in the base implementation.)
  const _villageMeal = Game.villageMeal;
  Game.villageMeal = function () {
    try {
      const s = (this.state && this.state.scholar) || {};
      const jvId = s.joinedVillage;
      if (jvId) {
        const ov = (this.state.otherVillages || []).find(x => x.id === jvId);
        const atJv = ov && this.map &&
          (Math.abs((ov.x || 0) - this.map.px) + Math.abs((ov.y || 0) - this.map.py) <= 1);
        const onProb = !!(s.probation && s.probation.villageId === jvId);
        if (ov && atJv && (onProb || (ov.trust || 0) < 15)) {
          // HONEST DRAW (was the CAPDRAW2 arm, loop B 2026-10-15,
          // sim-findings #313/#315; default since w13 2026-12-24): cap the
          // half-share at what the body can bank; the rest stays in their
          // pantry. Before, the body banked the cap but the beat claimed the
          // whole meal.
          const _cap = this.kcalCap ? this.kcalCap() : 3000;
          const meal0 = Math.min(1000, Math.round(ov.pantryKcal || 0));
          const meal = Math.min(meal0, Math.max(0, _cap - (s.kcal || 0)));
          ov.pantryKcal = Math.max(0, (ov.pantryKcal || 0) - meal);
          // BANK CAP (break-it food r3 2026-10-08): kcalCap() is the one number.
          const nourishment=Math.max(0,Math.min(meal,_cap-(s.kcal || 0)));
          s.kcal = this.bellyAfter((s.kcal || 0) + meal);
          this.queueHarvestMeal(this.captureIntakeEater(this.villagerId),{taken:meal,
            items:[{item:{},units:1,effectiveKcal:meal}]},'guest-pantry',nourishment);
          this.say(`Village meal at ${ov.name}: +${meal} kcal. ` +
            (onProb ? `Probation portions — half shares until they vote you in (${this.pluralize(Math.max(0, s.probation.daysLeft), 'day')} left).`
                    : `New mouths eat last — earn their trust for full shares. (${this.trustGapWords ? this.trustGapWords(ov.trust || 0, 15, 'for full shares', 'ov') : ''})`));
          return;
        }
      }
    } catch (e) {}
    return _villageMeal ? _villageMeal.call(this) : null;
  };
})();
})();
