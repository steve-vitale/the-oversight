// @ontology
// system: table
// description: The galactic table — integrated endgame. Prices the run (never gates on godhood), offers the eight earned paths (feared, indispensable, beloved, witness, defiant, assimilated, relay, storm: the chaos road's door, 2026-11-19), each a played failable challenge with light/dark branches earned from real behavior. Failure resolves the story (lesser frames, tribute, people) — never deletes the run. Grounding (humanity) is the two-way cost of integration. NPC ascension + facilitation credited honestly.
// provides:
//   - tableSeat()
//   - lesserWaveGaps(detail) -> {early, late}: whether the lesser seat's wave bars still stand short; a kind of a later wave faced beyond its own bar stands in for a missing wave-1, wave-2 or wave-3 kind (tableSeat, tableMissingBars, tableTalk and progression read it)
//   - lesserShort(detail) -> the lesser seat's terms still short, by name ([] when met); tableSeat decides the lesser seat by it (win-plan.js w5seekWants reads it)
//   - tableSeatLine(seat, words): the sitting's audit; words=true says it with no counts (the Table screen)
//   - tableShortWords()
//   - tableOpenWords()
//   - tableReadWords()
//   - tableStandingWords()
//   - tableNearWords()
//   - tablePantryWords()
//   - tableLevelWord()
//   - tableMetersWords()
//   - tableWithdrawLine()
//   - tableMissingBars()
//   - tableHoldingLine()
//   - tableReturnLine()
//   - fullSeatShortfall()
//   - tableEarnedPaths()
//   - tableBranch(pathId)
//   - tableRegisterPath(def)
//   - tableScene()
//   - tableAnnounce(), tablePreview(), tableTakeSeat() — the seat is taken from Haven; relative until then (Steve 2026-10-14)
//   - tableSeatRead() -> {hold, growing, line}: the seat row's words on whether the best door would carry today and whether waiting still adds to it (no number, no term named)
//   - tableReadTick() -> daily: the best door's price and the day it last rose (pg.tableReadMark)
//   - tableSeatBest() -> the best earned door's reach today (tableDoorReach), kept for the day
//   - tableDoorReach(pathId) -> {have, bar, carries, margin}: the door's best walk if the seat were taken now, by the sitting's own beats, effects and bar, on a copy
//   - tableSeatTaker()
//   - tableSeatTakerOptions()
//   - tableChooseSeatTaker(id)
//   - tableOfferSeatTaker()
//   - tableActive()
//   - tableKnown()
//   - tableEntryBlock()
//   - chooseTableOption(id)
//   - tableStartPath(pathId)
//   - tableCapVoiceBeat(seat) — villager names the capstone deed in hand / payable shortfall during the lesser-offer floor-wait (CAPVOICE default ON, =0 exact old, sim-capvoice-a)
//   - tableDoorVoiceLine(pathId) — sitter temperament/reason spoken at the door (DOORVOICE default ON, =0 exact old, sim-doorvoice-a)
//   - tableDoorReactLine(pathId) — one present villager reacts to the door walked (DOORREACT default ON, =0 exact old, sim-doorreact-a)
//   - tableDoorBeatLine(pathId, beat, beatsTotal) — sitter speaks in temperament at each beat of the door walked (DOORBEAT default ON, =0 exact old, sim-doorbeat-a)
//   - tableDoorFinalLine(surface, pathId, beat, beatsTotal, choiceId) — sitter answers opening/choice/finale templates in temperament (DOORFINAL default ON, =0 exact old, sim-doorfinal-a)
//   - tableChoose(choiceId)
//   - tableFail(reason)
//   - tableWalkEnded(outcome) -> logs the walk's end once per sitting: {who, road, path, outcome, day, seat, branch} into state.tableWalks; called from tableSettle (won / downgraded / rockbottom) and ledger.js playerDeath (died) (Lead 2026-12-18, the goal dark-side-tempts)
//   - tableWalkLog() -> [{road, path, outcome, who, day, seat, branch}] every walk to the Table that ended (the bearer or the seat taker who sat for them). Side-effect free
//   - tableDowngradePick(pathId)
//   - tableResolveFinal(choiceId)
//   - tablePrompt(html, options, frame)
//   - grounding(who), groundingTier(who), groundingMult(who) (person-owned humanity; current bearer or canonical villager)
//   - addGrounding(n, why, who, opts)
//   - groundingReactionBeats(oldTier, newTier, who)
//   - sysBond()
//   - sysBondWord() -> what the System is toward you, by name (static, curious, listening, comprehending, champion, kin)
//   - addSysBond(n, why)
//   - villagerAscensionScore(vid)
//   - tableFacilitate(kind, vid)
//   - tableTheme()
//   - tableEpilogue(frame, branch, choiceId)
//   - tableLiveWrap(text)
//   - tableHostsLines(pathId, branch) / tableResolveHosts(def, branch) — THE HOSTS, the key's ending (pg.networkFallen adds it to every path's finals)
//   - tableBeatChoices(beat, T) -> a beat's own choices plus the build-aware option on the beat that plays the build
//   - tableEndingLines(fid, outcome) -> the path's final plus one build coda (or a bespoke path entry) for the locked key
//   - tablePathName(id) -> the path's display name (the {path} token in endings)
//   - tableRunFacts(pathId) -> the run facts the Table reads (standing, seat, bearers, people, veterans, keepsake, monsters, ladder, bond, promises, exposures, shared, defiance)
//   - tablePrice(pathId) -> {open, terms, line}: what this run opens the door at (data: table-beats.json price)
//   - tableBar(T) -> {main, bar, have} the bar the chosen door closes on, or null (a smaller door, or a walk saved before 2026-11-14)
//   - tableDoorReads(pathId, moral) / tableDoorLine(pathId) / tableStakesLine(T) -> the door's run-reading options and the text the door list and beats print
//   - tableClose() -> the bar check before the finals; tableSettle(T, rockBottom) -> ends the run as won / downgraded / rockbottom
//   - lateWarNote(who, deed, wave, extra) / lateWarAnswer(how, wave, extra) -> record a wave-4/5 deed or a threat answered without loss (called from shelter.js, comms.js, heldPlaces.js and the battle-rescue hook)
//   - tableLateWarVeterans() -> {ids, by}; tableLateWarAnswered() -> {n, kills, deeds, by}; tableLateWarDeedLine() -> the Table line naming who did which deed
// rules:
//   - lesser_standin: Steve 2026-11-16 (STEVE-ANSWERS.md), "Early sitting should probably be harder." The lesser seat's wave-4 and wave-5 bars (2, 1) never ease. The first three waves' bars (4, 4 and 3) may be met by later kinds: each kind of wave 3 or higher faced beyond its own bar stands in for one missing kind of an earlier wave, never the other way, never for the late war. Wave 3 joined waves 1 and 2 by Steve's pick in the question UI, 2026-12-28 (STEVE-ANSWERS, the wave-3 bar; option wording the lead's): wave 3 thins out of the wild once waves 4 and 5 are the spawn, as waves 1 and 2 do (code: lesserWaveGaps)
//   - late_war_deeds_count: veterans and lateKills read deeds, not only kills (Steve 2026-12-19, "Yes, deeds count"); weights in table-beats.json price.lateWar (code: tableLateWarVeterans, tableLateWarAnswered)
//   - priced_never_gated: the price only moves a door's opening meter; no run fact refuses a door (code: tablePrice)
//   - losable: the chosen door fails if its main meter is under the bar at the close (code: tableClose)
//   - lost_door_is_not_a_win: a run that lost a door at this sitting ends over, with its resolution kept, and won false (code: tableSettle)
// consumes:
//   - state.scholar, state.village, progState(), state.lateWar, state.waveKillLog, livingVeteranIds()
//   - ledger(), deedGateReady(), deedState(), scaleRank(), integrationStage(), havenViewership()
//   - say, sysSay, recordMoment, recordLegend, wipe, save
//   - metaNoteTable(), metaNoteTableChoice() (called directly — metaProgression's wraps bound at ITS load time to ledger.js's versions, so the wraps don't see these overrides)
//   - switchboard() (comms.js) for the light/dark axis
// Self-attaching module: Object.assign(Game, methods). Load AFTER comms.js
// (needs switchboard) and AFTER ledger.js (overrides tableScene /
// chooseTableOption via later assignment — dynamic dispatch picks these up).
// Path content lives in table-<path>.js, registered via tableRegisterPath.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const R = Math.random;

  // Path registry — filled by table-<path>.js modules.
  const PATHS = {};
  function pathDef(id) { return PATHS[id] || null; }
  const methods = {
    // tableRegisterPath: path content modules call this at load.
    tableRegisterPath(def) {
      if (!def || !def.id) return;
      PATHS[def.id] = def;
    },
    // tablePathName: a path's display name ('the Beloved'); the {path}
    // token in the ending codas (endingKey.js).
    tablePathName(id) {
      const d = pathDef(id);
      return (d && d.name) || null;
    },

    // ============ THE SEAT: full / lesser / none ============
    // Steve 2026-10-11: the table PRICES the run, never gates on godhood.
    // deedGateReady() is the FULL seat's deed half (all wave bars 5/5/4/3/2,
    // 3 contests, 3 crises, stage>=2, food-thesis deed, national/global
    // scale per the Steve 2026-10-27 ruling — the lesser seat still needs
    // regional+, so the full seat is no longer easier on scale than the
    // lesser one).
    // LADDER (2026-11-08, leg 2, brief §b.4): the feast stops being the
    // key. The lesser seat gains ladder PEAK stage >= Village (12 counted
    // points); the full seat gains ladder PEAK stage >= National (40) AND
    // a delivered capstone deed. PEAK, not live, stage (prereg decision):
    // the seat is priced on what the village DID — a delivered capstone is
    // irreversible, and the standing offer does not withdraw (Steve
    // 2026-11-06) — so later deaths cannot un-price a seat the climb
    // earned. The ladder bar still shows the LIVE stage; the detail
    // carries both, so the voicing can name a dip honestly.
    // The LESSER seat is the reachable bar for competent non-god play — priced
    // honestly, fewer paths open, weaker terms. Below it the table does
    // not come (ledger.js's withdrawal beat handles that case).
    // _ladderSeatRead: the ladder + capstone half of the seat, read once
    // (guarded — a missing ladder module reads as no standing, never as
    // a seat). Returns { live, peak, counted, line, capstone }.
    _ladderSeatRead() {
      const out = { live: 0, peak: 0, counted: 0, line: '', capstone: null };
      try {
        if (typeof this.villageLadder === 'function') {
          const L = this.villageLadder() || {};
          out.live = (L.stage | 0) || 0;
          out.peak = (L.peakStage | 0) || 0;
          out.counted = (L.counted | 0) || 0;
        } else {
          if (typeof this.ladderStage === 'function') out.live = (this.ladderStage() | 0) || 0;
          if (typeof this.ladderPeakStage === 'function') out.peak = (this.ladderPeakStage() | 0) || 0;
        }
      } catch (e) {}
      try { if (typeof this.ladderLine === 'function') out.line = String(this.ladderLine() || ''); } catch (e) {}
      try { if (typeof this.ladderCapstoneDelivered === 'function') out.capstone = this.ladderCapstoneDelivered() || null; } catch (e) {}
      return out;
    },
    // lesserWaveGaps: the lesser seat's wave bars (4/4/3/2/1 kinds faced).
    // late: a wave-4 or -5 bar short (these never ease). early: the
    // wave-1, wave-2 and wave-3 kinds missing outnumber the kinds of wave 3
    // or higher faced beyond their own bars (a wave-3 kind can stand in for
    // waves 1 and 2 only; it is never short and spare at once).
    lesserWaveGaps(d) {
      const w = k => (d && d['w' + k]) | 0;
      const late = w(4) < 2 || w(5) < 1;
      const spare = Math.max(0, w(3) - 3) + Math.max(0, w(4) - 2) + Math.max(0, w(5) - 1);
      const lack = Math.max(0, 4 - w(1)) + Math.max(0, 4 - w(2)) + Math.max(0, 3 - w(3));
      return { early: lack > spare, late, lack, spare };
    },
    // lesserShort(detail) -> the lesser seat's terms that still stand short,
    // by name ('waves-early', 'w4', 'w5', 'contests', 'crises',
    // 'scale', 'stage', 'food', 'ladder'); [] when the lesser seat is met.
    // tableSeat decides the lesser seat by it, so the two never disagree; a
    // villager who knows the ledger reads it to see when the one thing
    // missing is a Producer faced (win-plan.js w5seekWants).
    lesserShort(d) {
      const out = [];
      const gaps = this.lesserWaveGaps(d || {});
      if (gaps.early) out.push('waves-early');
      const w = k => (d && d['w' + k]) | 0;
      if (w(4) < 2) out.push('w4');
      if (w(5) < 1) out.push('w5');
      if (!(((d && d.contestsN) | 0) >= 3)) out.push('contests');
      if (!(((d && d.crisesN) | 0) >= 2)) out.push('crises');
      const rank = d && d.rank;
      if (!(rank === 'regional' || rank === 'national' || rank === 'global')) out.push('scale');
      if (!(((d && d.stage) | 0) >= 2)) out.push('stage');
      if (!(d && d.foodDeeds)) out.push('food');
      if (!(((d && d.ladderPeakStage) | 0) >= 1)) out.push('ladder');
      return out;
    },
    tableSeat() {
      try {
        const full = (typeof this.deedGateReady === 'function') ? this.deedGateReady() : { ok: false };
        const lad = this._ladderSeatRead();
        const ladderDetail = { ladderStage: lad.live, ladderPeakStage: lad.peak, ladderCounted: lad.counted, ladderLine: lad.line, ladderCapstone: lad.capstone };
        if (full && full.ok && lad.peak >= 3 && lad.capstone) return { seat: 'full', detail: Object.assign({}, full, ladderDetail) };
        const d = (typeof this.deedState === 'function') ? this.deedState() : {};
        const faced = (d && d.wavesFaced) || {};
        let w1 = 0, w2 = 0, w3 = 0, w4 = 0, w5 = 0;
        for (const mid of Object.keys(faced)) {
          const w = faced[mid] | 0;
          if (w === 1) w1++; else if (w === 2) w2++; else if (w === 3) w3++;
          else if (w === 4) w4++; else if (w === 5) w5++;
        }
        const contestsN = (d && d.contestsSurvived) | 0;
        const pg = this.progState();
        const crisesN = Object.keys((pg && pg.crises) || {}).length;
        let rank = 'village';
        try { rank = (typeof this.scaleRank === 'function') ? this.scaleRank() : 'village'; } catch (e) {}
        let stage = 0;
        try { stage = (typeof this.integrationStage === 'function') ? this.integrationStage() : 0; } catch (e) {}
        // LADDER leg 2: foodDeeds is sentimentTaught alone (progression.js).
        const foodDeeds = !!(pg && pg.sentimentTaught);
        // EARLY SITTING HARDER (Steve 2026-11-16: "Early sitting should probably
        // be harder"; law: "You shouldn't be able to beat the game without going
        // through a majority of game content"): the lesser seat now also asks
        // for the late war (2 kinds of wave 4 and 1 of wave 5 faced) and three
        // contests survived. Was waves 1-3 and two contests: earned near day 41.
        // FIRST WAVES BY LATER KINDS (w10 2026-12-26, the lead's): the old
        // waves stay in the wild at a few percent of what spawns, so a run
        // that has faced more of the later war than its bars ask could sit
        // short of one wave-2 kind for 80 days. Later kinds beyond their own
        // bars stand in for missing first ones; the late bars never ease
        // (Steve 2026-11-16: "Early sitting should probably be harder").
        // Wave 3 is a first wave too (Steve's pick in the question UI,
        // 2026-12-28; seed 27105 sat 2 of 3 wave-3 kinds from day 106 with
        // every other bar met and 8 later kinds spare): lesserWaveGaps.
        const detail = Object.assign({ w1, w2, w3, w4, w5, contestsN, crisesN, rank, stage, foodDeeds }, ladderDetail);
        const lesser = this.lesserShort(detail).length === 0;
        if (lesser) return { seat: 'lesser', detail };
        return { seat: 'none', detail };
      } catch (e) { return { seat: 'none', detail: {} }; }
    },

    // ladderDeliverCapstone(kind): the capstone DELIVERY surgery (leg 2,
    // brief §b.9). Completing any one capstone records it on
    // progState().ladderCapstone (like pg.tableDone records the seat) so
    // it cannot be undone, and pays the price:
    //   military_tribute — 2 living wave-4 veterans (never the scholar)
    //     leave Haven in the table's service, via the one removal choke
    //     point removeVillager(vid, 'tribute').
    //   trade_charter — no price to pay: the sealed charter IS the deed;
    //     the delivery records which chartered trade link it is.
    //   feast_embassy — no price to pay: the bundle is already done.
    // A readiness read (ladderCapstoneReady) that says ready is re-checked
    // here at delivery time; a delivery that cannot pay refuses honestly
    // and records nothing. READINESS/DELIVERY SPLIT (sim-scholarcount-a,
    // Steve RULED 2026-11-10): readiness counts the scholar toward the
    // veteran BAR, delivery still pays 2 NON-scholar veterans — the
    // scholar, the player character, cannot leave Haven in the table's
    // service. So a scholar-veteran + 1 villager reads ready but refuses
    // here with 'veterans-short' (voiced in app.js). The bar measures
    // the village's strength; the payment measures who can leave. The
    // readiness return carries `payable` so the distinction is
    // observable. What the scholar pays, if anything, when the pair is
    // scholar+1 is a steve-call open item (sim-findings.md) — this arm
    // does not invent a scholar payment. Returns { ok, kind, reason?, ... }.
    // The delivery also OPENS the mercy window: tableActive() holds from
    // delivery (see the sanctity clause there), so no raid or roaming
    // monster can kill villagers between the delivery and the seat.
    // _capstoneSeatLine(): the delivery announcement's seat clause
    // (sim-seatvoice-a, 2026-11-28). "The seat is open" is only true
    // when the deed gate (deedGateReady() — the full seat's deed half:
    // waves, contests, crises, stage, food deed, national scale) is
    // actually met at delivery time; on the leg-2 band both deliveries
    // fired with the gate still closed on scale, and the old
    // unconditional line lied. Otherwise the line says what is true:
    // this deed is done, and the seat still waits on the deeds.
    // VOICING ONLY — no gate, price, or behavior changes; the Table
    // is never gated on godhood. Fail-closed: an unreadable gate reads
    // as closed, never as open.
    _capstoneSeatLine() {
      try {
        const g = (typeof this.deedGateReady === 'function') ? this.deedGateReady() : null;
        // Before the Table is set it does not exist for the player (tableKnown).
        if (!this.tableKnown()) return 'The deed is done.';
        if (g && g.ok) return 'The seat is open.';
      } catch (e) {}
      return 'The deed is done — the seat still waits on the deeds.';
    },
    // _capstoneMercyLine(): the mercy-window line, shared by all three
    // delivery branches (sim-seatvoice-a, 2026-11-28). The old line
    // promised "Nothing out there can take this from you" while raids
    // kept taking food after delivery (15 post-delivery raid lines on
    // leg-2 seed 113302, all "Nobody's dead"). The mercy window holds
    // lives, not food (tableActive() suspends killing pressure from
    // delivery to the seat; the pantry is still raided). The kept half
    // ("the world holds its breath") stays; the promise now names
    // exactly what is safe. VOICING ONLY.
    _capstoneMercyLine() {
      if (!this.tableKnown()) return '◈ From now on, the world holds its breath. The wild can still take your food — but it cannot take your people.';
      return '◈ THE TABLE — between now and the seat, the world holds its breath. The wild can still take your food — but it cannot take your people.';
    },
    ladderDeliverCapstone(kind) { // wired-exempt: leg-3 Haven entry point (app.js panelHaven calls it; the delivery action lives there)
      try {
        if (this.over) return { ok: false, kind, reason: 'over' };
        const pg = (typeof this.progState === 'function') ? this.progState() : null;
        if (!pg) return { ok: false, kind, reason: 'read-error' };
        if (pg.ladderCapstone) return { ok: false, kind, reason: 'delivered', delivered: pg.ladderCapstone };
        let ready = null;
        try { ready = (typeof this.ladderCapstoneReady === 'function') ? this.ladderCapstoneReady(kind) : null; } catch (e) { ready = null; }
        if (!ready || !ready.ready) return { ok: false, kind, reason: (ready && ready.reason) || 'not-ready' };
        const day = ((this.state || {}).scholar || {}).day || 0;
        if (kind === 'military_tribute') {
          // The price: 2 living wave-4 veterans, NEVER the scholar. Pick
          // them in waveKillLog order (first wave-4 kill first — the
          // longest-serving fighters go first), distinct killers only.
          // ROSTER CHECK (sim-tributeroster-a, 2026-12-19): a payable
          // veteran must be a living member of THIS village's roster —
          // the same rule both counters use (ladder.js
          // countLivingVeterans payable subset, standing.js
          // livingVeteranIds). Without it, a non-roster foreign ally's
          // wave-4 kill — which never counts toward readiness — could
          // be PAID at delivery (seed 283103: "Ivan and Someone walk
          // out of Haven"; Haven paid a person who never lived there,
          // and removeVillager on a non-roster vid trivially passed
          // the off-roster verify below). Whether ally kills should
          // count anywhere consistently is a steve-call; this aligns
          // delivery with the counters (nowhere), it does not broaden
          // ally counting.
          const log = (this.state && this.state.waveKillLog) || [];
          const rosterNow = ((this.state && this.state.village && this.state.village.roster) || []);
          const seen = [];
          const isLiving = (vid) => {
            if (!vid || vid === this.villagerId) return false;
            if (rosterNow.indexOf(vid) < 0) return false; // not a villager of this village
            try { const vp = (typeof this.vpOf === 'function') ? this.vpOf(vid) : null; return !!(vp && !vp.dead); }
            catch (e) { return true; }
          };
          for (const e of log) {
            if (!e || !e.by || ((e.w | 0) < 4)) continue;
            if (!isLiving(e.by)) continue;
            if (seen.indexOf(e.by) < 0) seen.push(e.by);
            if (seen.length >= 2) break;
          }
          if (seen.length < 2) return { ok: false, kind, reason: 'veterans-short', veterans: seen.length, need: 2 };
          if (typeof this.removeVillager !== 'function') return { ok: false, kind, reason: 'read-error' };
          const names = [];
          for (const vid of seen) {
            // Record name first (_capVoiceState precedent): the paid
            // are roster villagers the table asked for "by name" —
            // displayName's knowledge-gated "A person, maybe 30s" /
            // "Someone" is the player's ignorance, not the ledger's.
            const v = ((this.data && this.data.villagers) || []).find(x => x && x.id === vid);
            if (v && v.name) { names.push(String(v.name).split(' ')[0]); continue; }
            try { names.push(String(this.displayName ? this.displayName(vid) : vid)); } catch (e) { names.push(vid); }
          }
          for (const vid of seen) this.removeVillager(vid, 'tribute');
          // VERIFY the payment landed: both veterans off the roster. A
          // half-paid tribute records nothing (the safe direction — no
          // free capstone); the village can deliver again once 2 living
          // veterans stand.
          const roster = ((this.state && this.state.village && this.state.village.roster) || []);
          if (roster.indexOf(seen[0]) >= 0 || roster.indexOf(seen[1]) >= 0) {
            return { ok: false, kind, reason: 'tribute-failed', veterans: seen.slice() };
          }
          pg.ladderCapstone = kind;
          pg.ladderCapstoneDay = day;
          pg.ladderCapstoneDetail = { veterans: seen.slice(), names: names.slice() };
          this.say(this.tableKnown() ? `◈ THE TRIBUTE — ${names.join(' and ')} walk out of Haven in the table's service, two fighters the galaxy asked for by name. The village is smaller tonight. ${this._capstoneSeatLine()}`
            : `◈ THE TRIBUTE — ${names.join(' and ')} walk out of Haven, two fighters the galaxy asked for by name. The village is smaller tonight. ${this._capstoneSeatLine()}`);
          this.say(this._capstoneMercyLine());
          try { this.save(); } catch (e) {}
          return { ok: true, kind, veterans: seen.slice(), names: names.slice(), day };
        }
        if (kind === 'trade_charter') {
          let link = null;
          try {
            const ls = (typeof this.hierarchyState === 'function') ? this.hierarchyState() : [];
            link = (ls || []).find(l => l && l.status === 'active' && l.kind === 'trade' && l.chartered === true) || null;
          } catch (e) { link = null; }
          pg.ladderCapstone = kind;
          pg.ladderCapstoneDay = day;
          pg.ladderCapstoneDetail = link ? { link: (link.subordinate || link.b || link.a || null) } : {};
          this.say(this.tableKnown() ? `◈ THE CHARTER — the seal is set. Haven trades as a nation now, and the table has the charter on its ring. ${this._capstoneSeatLine()}`
            : `◈ THE CHARTER — the seal is set. Haven trades as a nation now, and the galaxy has the charter on record. ${this._capstoneSeatLine()}`);
          this.say(this._capstoneMercyLine());
          try { this.save(); } catch (e) {}
          return { ok: true, kind, day, link: (pg.ladderCapstoneDetail && pg.ladderCapstoneDetail.link) || null };
        }
        if (kind === 'feast_embassy') {
          let bundleDay = null;
          try {
            const log = (this.state && this.state.feastLog) || [];
            for (const f of log) if (f && f.bundle === true) bundleDay = (f.day | 0) || bundleDay;
          } catch (e) {}
          pg.ladderCapstone = kind;
          pg.ladderCapstoneDay = day;
          pg.ladderCapstoneDetail = { bundleDay };
          this.say(this.tableKnown() ? `◈ THE EMBASSY — the table is set, the bundle is served, and the galaxy ate from it. ${this._capstoneSeatLine()}`
            : `◈ THE EMBASSY — the bundle is served, and the galaxy ate from it. ${this._capstoneSeatLine()}`);
          this.say(this._capstoneMercyLine());
          try { this.save(); } catch (e) {}
          return { ok: true, kind, day, bundleDay };
        }
        return { ok: false, kind, reason: 'unknown-capstone' };
      } catch (e) { return { ok: false, kind, reason: 'read-error' }; }
    },

    // tableSeatLine: the audit's seat line, extracted so the voicing is
    // proof-testable without running the full tableScene modal flow.
    // journey-endgame r35 (lane B, 2026-10-21): the lesser line used to
    // hardcode "waves 1–3 faced" — villages that bled for wave-4/5 deeds
    // heard an audit that pretended those deeds didn't exist. It now names
    // nonzero w4/w5 counts (voicing only — pricing unchanged). With no
    // w4/w5 deeds the line is byte-identical to the old voicing.
    // words (lead 2026-12-28): the sitting says it with no counts on the
    // Table screen; without it the counts stay for the plan and the probes.
    tableSeatLine(seat, words) {
      const d = (seat && seat.detail) || {};
      if (words) {
        const names = ['Unranked', 'Village Standing', 'Regional Standing', 'National Standing'];
        const lad = typeof d.ladderPeakStage === 'number' ? ` The village's highest climb: ${names[d.ladderPeakStage | 0] || 'National Standing'}.` : '';
        if (seat && seat.seat === 'full') return `A full seat. ${d.rank || 'National'} standing, every wave faced, the deeds complete. The table rises when you enter.${lad}`;
        return `A lesser seat — ${d.rank || 'regional'} standing; waves faced, contests survived and crises weathered, but not all that a full seat asks. The table does not rise. It prices.${lad}`;
      }
      // LADDER leg 2 (Q10): the audit names the ladder with ladderLine() —
      // stage, counted points, capped tracks — so the climb is never
      // silent. A seat built without ladder detail (old callers,
      // hand-built seats) reads exactly as before.
      const ladLine = (d.ladderLine && String(d.ladderLine)) || '';
      const ladBit = ladLine ? ' ' + ladLine : '';
      if (seat && seat.seat === 'full') {
        return `A full seat. ${d.rank || 'National'} standing, every wave faced, the deeds complete. The table rises when you enter.${ladBit}`;
      }
      return `A lesser seat — ${d.rank || 'regional'} standing, waves 1–5 faced (${d.w1 || 0}/${d.w2 || 0}/${d.w3 || 0}/${d.w4 || 0}/${d.w5 || 0}), ${d.contestsN || 0} contests survived, ${d.crisesN || 0} crises weathered. The table does not rise. It prices.${ladBit}`;
    },

    // fullSeatShortfall: the full-seat offer/audit path never named what
    // was missing — the Nov 2 scale-onramp round (seed 97339) sat on a
    // lesser seat with every bar met except wave-4/5 deeds (0/3, 0/2)
    // and heard nothing about the full seat at all. This names the
    // shortfall in plain words: which waves are short and by how many
    // distinct monsters, which deeds are short, and whether standing,
    // integration, the food-thesis deed, the ladder, or the capstone
    // is what stands in the way.
    // VOICING ONLY: every bar and threshold below is deedGateReady()'s
    // own (5/5/4/3/2 distinct fought, 3 contests, 3 crises, stage>=2,
    // food-thesis deed, national/global standing) plus tableSeat()'s
    // ladder bars (peak stage >= National, a delivered capstone) —
    // nothing here retunes a gate, price, or requirement, and nothing
    // here writes state (the food-thesis read is from progState(), never
    // created, so calling it from an audit cannot mint a deed). Accepts
    // a tableSeat() result or nothing (live deedGateReady() + a live
    // ladder read). Returns { ready, missing, line }: ready true
    // means the full seat is earned and line is '' — callers speak only
    // when something is actually missing, so a full seat's text never
    // changes. LADDER leg 2: the feast surge is NOT named here anymore —
    // it is not a seat bar (brief §b.4); naming it would lie.
    fullSeatShortfall(seat) {
      try {
        let d = (seat && seat.detail) || null;
        if (!d || typeof d.w1 !== 'number') {
          try { d = (typeof this.deedGateReady === 'function') ? this.deedGateReady() : {}; } catch (e) { d = {}; }
        }
        const need = { w1: 5, w2: 5, w3: 4, w4: 3, w5: 2 };
        const missing = [];
        // words: the same shortfall, said at the sitting without the counts
        // (lead 2026-12-28: no counts on the Table screen). missing/line
        // keep their numbers for the Haven panel, the plan and the drivers.
        const words = [];
        const waves = [];
        for (let w = 1; w <= 5; w++) {
          const have = (d['w' + w] | 0);
          if (have < need['w' + w]) { missing.push(`only ${have} of ${need['w' + w]} different wave-${w} monsters faced`); waves.push(['first', 'second', 'third', 'fourth', 'fifth'][w - 1]); }
        }
        if (waves.length) words.push(`more of the ${waves.length > 1 ? waves.slice(0, -1).join(', ') + ' and ' + waves[waves.length - 1] : waves[0]} wave${waves.length > 1 ? 's\'' : '\'s'} monsters faced`);
        const contestsN = (d.contestsN | 0);
        if (contestsN < 3) { missing.push(`only ${contestsN} of 3 contests survived`); words.push('more contests survived'); }
        const crisesN = (d.crisesN | 0);
        if (crisesN < 3) { missing.push(`only ${crisesN} of 3 crises weathered`); words.push('more crises weathered'); }
        const rank = d.rank || 'village';
        if (rank !== 'national' && rank !== 'global') { missing.push(`standing is ${rank} — the full seat asks for national standing or higher`); words.push(`national standing or higher (yours is ${rank})`); }
        const stage = (d.stage | 0);
        if (stage < 2) { missing.push(`integration too shallow (stage ${stage} of 2 needed)`); words.push('the System deeper in you'); }
        // LADDER (leg 2, brief §b.4, Q10): the full seat also needs ladder
        // peak stage >= National (ladderCfg thresholds[2]) AND a delivered
        // capstone deed. The cap is never silent: when the peak is short,
        // the ladder line is quoted — counted points, capped tracks, and
        // all. Prefer the seat detail's ladder fields (a live tableSeat()
        // carries them); otherwise read the ladder live.
        let lad = null;
        try {
          if (d && typeof d.ladderPeakStage === 'number') {
            lad = { peak: d.ladderPeakStage | 0, counted: d.ladderCounted | 0, line: (d.ladderLine && String(d.ladderLine)) || '', capstone: d.ladderCapstone || null };
          } else if (typeof this._ladderSeatRead === 'function') {
            lad = this._ladderSeatRead();
          }
        } catch (e) { lad = null; }
        if (lad) {
          if (lad.peak < 3) {
            const names = ['Unranked', 'Village Standing', 'Regional Standing', 'National Standing'];
            missing.push(`only ${lad.counted | 0} of ${(((typeof this.ladderCfg === 'function') ? this.ladderCfg().thresholds : null) || [])[2]} counted ladder points toward National Standing (highest climb: ${names[lad.peak] || 'Unranked'})${lad.line ? ' — ' + lad.line : ''}`);
            words.push(`a village that has climbed to National Standing (its highest climb: ${names[lad.peak] || 'Unranked'})`);
          }
          if (!lad.capstone) { missing.push('no capstone deed delivered (military tribute, trade charter, or feast embassy)'); words.push('a capstone deed delivered (military tribute, trade charter, or feast embassy)'); }
        }
        // Food-thesis (LADDER leg 2): the keepsake lesson ALONE.
        // deedGateReady() reports it combined (foodDeeds), but the surge
        // half is gone as a seat bar — a feast surge unspent is not a
        // shortfall anymore, and naming it would lie. Read the lesson
        // from progState() (deedGateReady's own source); when it cannot
        // be read, fall back to the combined wording rather than guessing.
        let sentiment = null;
        try {
          const pg = (typeof this.progState === 'function') ? this.progState() : null;
          if (pg && typeof pg === 'object') sentiment = !!pg.sentimentTaught;
        } catch (e) {}
        if (sentiment === null) {
          if (!d.foodDeeds) { missing.push('the food-thesis deed is unfinished'); words.push('the food-thesis deed finished'); }
        } else if (!sentiment) {
          missing.push('the keepsake lesson has not yet been taught');
          words.push('the keepsake lesson taught');
        }
        if (!missing.length) return { ready: true, missing: [], line: '', words: '' };
        return { ready: false, missing, line: `For a full seat, the ledger still wants: ${missing.join('; ')}.`, words: `For a full seat, the ledger still wants: ${words.join('; ')}.` };
      } catch (e) { return { ready: false, missing: [], line: '' }; }
    },

    // tableMissingBars: the honest naming of what the case still lacks —
    // the single source of truth for the withdrawal beat AND the holding
    // beat. journey-scale r20 (2026-10-22): the old copy always blamed
    // the deeds — but a seat can slip on integration stage while every
    // deed stands (the r19 withdrawn-seat sim proved it live). The beat
    // must name the real loss, never a stock excuse — the System knows
    // exactly what slipped. With no readable detail it falls back to the
    // old generic line.
    tableMissingBars(seat) {
      const d = (seat && seat.detail) || {};
      const missing = [];
      try {
        const w1 = d.w1 | 0, w2 = d.w2 | 0, w3 = d.w3 | 0;
        const wg = this.lesserWaveGaps(d);
        // In words, never the counts (lead 2026-12-28): which waves' blood
        // is unpaid, not "(2/4, 4/4, 1/3)".
        if (wg.early) {
          const where = [];
          if (w1 < 4 || w2 < 4) where.push(w1 < 4 && w2 < 4 ? 'the first two waves' : w1 < 4 ? 'the first wave' : 'the second wave');
          if (w3 < 3) where.push('the third wave');
          missing.push(`wave-blood unpaid in ${where.length ? where.join(' and ') : 'the early waves'}`);
        }
        if ((d.contestsN | 0) < 2)
          missing.push('fewer than two contests survived');
        if ((d.crisesN | 0) < 2)
          missing.push('fewer than two crises weathered');
        const rank = d.rank || 'village';
        if (rank !== 'regional' && rank !== 'national' && rank !== 'global')
          missing.push(`standing too low (${rank})`);
        if ((d.stage | 0) < 2)
          missing.push('the System not yet deep enough in you');
        if (!d.foodDeeds)
          missing.push('the food-thesis unproven');
        // LADDER leg 2: the lesser seat needs Village Standing (peak
        // stage) — name it when the village has never climbed that far.
        // A detail without ladder fields (old callers) names nothing here.
        if (typeof d.ladderPeakStage === 'number' && (d.ladderPeakStage | 0) < 1)
          missing.push('ladder standing too low (the village has not yet climbed to Village Standing)');
      } catch (e) {}
      return missing.length ? missing.join('; ') : 'the deeds are not all done';
    },

    // tableWithdrawLine: the withdrawal beat names the failing bar aloud,
    // extracted so the voicing is proof-testable without running the dawn
    // flow. STICKY OFFER (Steve 2026-11-06): this line now voices ONLY
    // the pre-offer beat — a table that was never announced. Once the
    // table has been announced, a dipped bar holds the offer instead
    // (tableHoldingLine); the withdrawal never fires on an offered seat.
    tableWithdrawLine(seat) {
      const named = this.tableMissingBars(seat);
      return `◈ THE TABLE — the ring of pale light flickers... and does not come. The System is embarrassed. "YOUR CASE IS NOT COMPLETE. ${named}. WE WILL... RESCHEDULE." The table is withdrawn — for now. It will be set again when the case is complete.`;
    },

    // tableHoldingLine: the holding beat (Steve 2026-11-06, sticky offer).
    // The offer was made and a bar has since dipped: the table does not
    // take back what it set. It names the real loss (same naming as the
    // withdrawal beat — never a stock excuse) and waits: the seat stands
    // when the case is whole again. Spoken once per dip (the caller gates
    // on pg.tableHoldingTold), never every dawn.
    tableHoldingLine(seat) {
      const named = this.tableMissingBars(seat);
      return `◈ THE TABLE — the ring of pale light holds its place, and does not come tonight. "THE CASE IS NOT COMPLETE. ${named}. BUT THE TABLE DOES NOT TAKE BACK WHAT IT SET. IT WAITS — COME WHEN THE CASE IS WHOLE."`;
    },

    // _capVoiceOn: CAPVOICE default ON, =0 exact old transcript
    // (sim-capvoice-a 2026-12-06; DOORVOICE/TRUSTVOICE pattern).
    // Read at call time; browser (no process) = ON.
    _capVoiceOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.CAPVOICE === '0'); }
      catch (e) { return true; }
    },
    // _capVoiceTruthOn: CAPVOICETRUTH default ON (sim-capvoice-a
    // 2026-12-12 truth audit GO pooled 16: treatment truth
    // 18/18 vs control 2/9, identity exact). =0 = exact old
    // line + stamp key; ON appends the other-full-seat-gate
    // blocker clause and keys the stamp on the blocker set.
    _capVoiceTruthOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.CAPVOICETRUTH === '0'); }
      catch (e) { return true; }
    },
    // _capSpendOn: CAPSPEND default ON (sim-capspend-a
    // 2026-12-12 opt-in; flipped shipped-default
    // sim-capflip-a 2026-12-18 on capdamp124 GO, =0 exact
    // old). The truth stamp key embeds exact blocker
    // strings, so a numeric-only progress step ("only 0 of
    // 2" -> "only 1 of 2") re-voices and spends one of the
    // flat cap-3 lines — 244115 spent its 3rd voice that
    // way, then the wave-5 gate closing went cap-silent to
    // the sit. ON keys the stamp on the MATERIAL signature
    // (blocker categories, digits normalized, ladder detail
    // stripped): numeric progress neither re-voices nor
    // spends cap; a gate opening/closing still does.
    // CAPSPEND=0 = exact old key and lines (and silences
    // the reserve/damp layers below); browser (no process)
    // = ON.
    _capSpendOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.CAPSPEND === '0'); }
      catch (e) { return true; }
    },
    // _capReserveOn: CAPRESERVE default ON (sim-capreserve-a
    // 2026-12-12 opt-in; flipped sim-capflip-a), layered on
    // CAPSPEND (both required, via =0 opt-outs). CAPSPEND
    // fixed numeric-only spend, but villages traverse 4+
    // MATERIAL states from ~d54, so flat cap-3 still
    // exhausts before the deliverable/last-gate window — the
    // one line that matters most is the one the cap eats
    // (capspend pilot: cap-material silence 16d treatment).
    // ON: material state changes are cap-exempt up to a
    // spam ceiling of 8 utterances/village; numeric progress
    // still never voices (material stamp), same-signature
    // re-voice still suppressed while the state holds, line
    // text/truth clause unchanged. CAPRESERVE=0 or
    // CAPSPEND=0 = exact CAPSPEND behavior; browser = ON.
    _capReserveOn() {
      try {
        return this._capSpendOn() &&
          !(typeof process !== 'undefined' && process.env && process.env.CAPRESERVE === '0');
      } catch (e) { return true; }
    },
    // _capDampOn: CAPDAMP default ON (sim-capdamp-a
    // 2026-12-13 opt-in; flipped sim-capflip-a), layered on
    // CAPSPEND + CAPRESERVE (all three required, via =0
    // opt-outs). Material cap-exempt voices every state
    // change, but undamped it narrates veteran-death
    // flip-flop (capreserve pilot 252107: 8 voices d46-69,
    // consecutive near-duplicates). ON: one ceiling of 6
    // utterances/village; voices other than deliverable+
    // zero-blockers stop at count 5 (the 6th slot is
    // reserved for the last-gate line, so churn cannot
    // spend it); a voice while other full-seat blockers
    // remain (or are unreadable) is deferred until >=4
    // days after the previous voice, stamp untouched —
    // persists and it voices at gap expiry, reverts to the
    // last-voiced signature and it never voices. Empty-
    // blocker voices (last gate, short-empty) are gap-
    // exempt: final-gate news is immediate. CAPDAMP=0, or
    // a lower gate =0, = exact CAPRESERVE behavior;
    // browser = ON.
    _capDampOn() {
      try {
        return this._capReserveOn() &&
          !(typeof process !== 'undefined' && process.env && process.env.CAPDAMP === '0');
      } catch (e) { return true; }
    },
    _capVoiceMaterialKey(st, blockers) {
      const cats = (blockers || []).map(m =>
        String(m).replace(/ — Ladder — [\s\S]*$/, '').replace(/\d+/g, '#'));
      return st.key + '|mat:' + cats.join(';');
    },
    // _capVoiceBlockers: full-seat gates still closed OTHER
    // than the capstone itself, from fullSeatShortfall's own
    // missing list (single source of truth, voicing only).
    // null = unreadable (caller stays silent on blockers
    // rather than guessing); [] = capstone is the last gate.
    _capVoiceBlockers() {
      try {
        if (typeof this.fullSeatShortfall !== 'function') return null;
        const fs = this.fullSeatShortfall();
        if (!fs || !Array.isArray(fs.missing)) return null;
        return fs.missing.filter(m => !/no capstone deed delivered/.test(String(m)));
      } catch (e) { return null; }
    },
    // _capVoiceState: the capstone deed as it stands, read-only.
    // Deliverable = a road ladderCapstoneReady calls ready AND
    // payable (tribute payable>=2; charter/feast ready is
    // deliverable, no price). Payable-short = tribute ready,
    // payable<2, no deliverable road (the scholar split: readiness
    // counts the scholar, delivery pays 2 non-scholar veterans —
    // voiced truthfully, price untouched). Never-ready = null
    // (no deed in hand to name; the sit audit names it).
    // Tribute names = first two payable veterans in waveKillLog
    // order, the same pair ladderDeliverCapstone would pay.
    _capVoiceState() {
      try {
        if (typeof this.ladderCapstoneReady !== 'function') return null;
        try { if (this.ladderCapstoneDelivered && this.ladderCapstoneDelivered()) return null; } catch (e) {}
        const roads = [];
        let trib = null;
        for (const kind of ['military_tribute', 'trade_charter', 'feast_embassy']) {
          let r = null;
          try { r = this.ladderCapstoneReady(kind); } catch (e) { r = null; }
          if (!r || !r.ready) continue;
          if (kind === 'military_tribute') {
            trib = { payable: r.payable | 0, veterans: r.veterans | 0, need: (r.need | 0) || 2 };
            if (trib.payable >= trib.need) roads.push(kind);
          } else roads.push(kind);
        }
        if (roads.length) {
          let names = [];
          if (roads.indexOf('military_tribute') >= 0) {
            const roster = ((this.state && this.state.village && this.state.village.roster) || []);
            const seen = [];
            for (const e of ((this.state && this.state.waveKillLog) || [])) {
              if (!e || !e.by || ((e.w | 0) < 4) || e.by === this.villagerId) continue;
              if (roster.indexOf(e.by) < 0 || seen.indexOf(e.by) >= 0) continue;
              let living = true;
              try { const vp = (typeof this.vpOf === 'function') ? this.vpOf(e.by) : null; living = !!(vp && !vp.dead); } catch (e2) {}
              if (!living) continue;
              seen.push(e.by);
              if (seen.length >= 2) break;
            }
            // Speaker naming fellow villagers uses the villager
            // record name (doorreact precedent): displayName's
            // knowledge-gated "A person, maybe 50s" is the player's
            // ignorance, not the speaker's.
            names = seen.map(vid => {
              const v = (this.data.villagers || []).find(x => x && x.id === vid);
              if (v && v.name) return String(v.name);
              try { return String(this.displayName ? this.displayName(vid) : vid); } catch (e) { return vid; }
            });
            if (names.length < 2) return null; // payable count and names disagree: silence over a false name
          }
          return { kind: 'deliverable', roads, tribute: trib, names, key: 'deliverable:' + roads.join('+') };
        }
        if (trib) {
          const shortfall = trib.need - trib.payable;
          return { kind: 'short', roads: ['military_tribute'], tribute: trib, names: [], shortfall, key: 'short:' + trib.payable };
        }
        return null;
      } catch (e) { return null; }
    },
    // tableCapVoiceBeat(seat): CAPVOICE floor-wait voice
    // (sim-capvoice-a). The capstone census found lesser villages
    // holding a deliverable capstone 4-41 days with zero strict
    // capstone voice pre-sit — nobody's job was to mention the
    // deed in hand. During the lesser-offer window ONLY (seat
    // lesser; full implies delivered, dipped/none stays silent),
    // one present living non-scholar villager names the deed
    // truthfully: road(s) actually deliverable, who/what would
    // be paid, that it can be delivered now from Haven — or the
    // exact payable shortfall. Voice only: no delivery, no
    // spend, no price/gate/standing change; delivering stays the
    // player's Haven-button choice. The ladder bar already shows
    // this paperwork publicly (app.js, no day-90 gate), so the
    // line spoils nothing and never names the table or a seat.
    // Once per state-change (pg.capVoiceStamp {key,count,day},
    // save-safe like tableHoldingTold), cap 3/seed, deterministic
    // FNV-1a hash speaker+frame pick, no RNG. No eligible
    // villager = honest silence, stamp untouched (retry at the
    // next dawn). CAPVOICE=0 = exact old (no line, no stamp).
    tableCapVoiceBeat(seat) {
      try {
        if (!this._capVoiceOn()) return null;
        if (!seat || seat.seat !== 'lesser') return null;
        const pg = (typeof this.progState === 'function') ? this.progState() : null;
        if (!pg || pg.tableDone) return null;
        const st = this._capVoiceState();
        if (!st) return null;
        const truthOn = this._capVoiceTruthOn();
        const blockers = truthOn ? this._capVoiceBlockers() : null;
        const stampKey = truthOn
          ? (this._capSpendOn() && blockers
            ? this._capVoiceMaterialKey(st, blockers)
            : st.key + '|blk:' + (blockers ? blockers.join(';') : 'unreadable'))
          : st.key;
        const stamp = (pg.capVoiceStamp && typeof pg.capVoiceStamp === 'object') ? pg.capVoiceStamp : null;
        if (stamp && stamp.key === stampKey) return null;
        let day = 0;
        try { day = ((this.state.scholar || {}).day | 0); } catch (e) {}
        if (this._capDampOn()) {
          // CAPDAMP (default ON, =0 opt-out): ceiling 6, last
          // slot reserved for deliverable+zero-blockers,
          // 4-day min-gap while blockers remain/unreadable.
          const count = (stamp && stamp.count) | 0;
          const empty = !!(blockers && blockers.length === 0);
          const lastGate = empty && st.kind === 'deliverable';
          if (count >= (lastGate ? 6 : 5)) return null;
          if (!empty && stamp && day > (stamp.day | 0) &&
              day - (stamp.day | 0) < 4) return null;
        } else if (stamp && (stamp.count | 0) >= (this._capReserveOn() ? 8 : 3)) return null;
        // CAPRESERVE (default ON, =0 opt-out): material changes exempt
        // from cap-3, spam ceiling 8. Off = cap 3 exact.
        const away = ((this.state && this.state.village) || {}).away || {};
        const pool = (this.data.villagers || []).filter(v =>
          v && v.id && v.id !== this.villagerId && !v.dead && !away[v.id]);
        if (!pool.length) return null;
        const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
        const speaker = pool[hash(st.key + '|' + day) % pool.length];
        const LABEL = { military_tribute: 'the military tribute', trade_charter: 'the trade charter', feast_embassy: 'the feast embassy' };
        const roadList = st.roads.map(r => LABEL[r]).join(' and ');
        let body = null;
        if (st.kind === 'deliverable') {
          const pay = st.roads.map(r => {
            if (r === 'military_tribute')
              return `${st.names[0]} and ${st.names[1]} would be the two who leave — ${st.tribute.payable} payable veterans stand ready and the price is ${st.tribute.need}`;
            if (r === 'trade_charter') return 'The sealed charter is the deed itself — nothing more to pay';
            return 'The feast bundle is already served — nothing more to pay';
          }).join('; ');
          const FRAMES = [
            `The capstone deed is in our hands: ${roadList} can be delivered now from Haven. ${pay}. Somebody should say it plain before another dawn files it away.`,
            `Paperwork, but ours: the capstone deed — ${roadList} — deliverable now, from Haven, whenever we choose. ${pay}.`,
            `I keep coming back to the capstone deed. ${roadList.charAt(0).toUpperCase() + roadList.slice(1)} can be delivered now; we are holding a finished thing. ${pay}.`,
            `Nobody has said it aloud, so I will: the capstone deed, ${roadList}, is ready to deliver from Haven today. ${pay}.`,
            `The ledger has a finished page in it — the capstone deed, ${roadList}, deliverable now from Haven. ${pay}. It only waits on us choosing.`,
            `If we mean to deliver the capstone deed, the road is ${roadList} and it can be delivered now from Haven. ${pay}.`,
          ];
          body = FRAMES[hash(String(speaker.id) + '|' + st.key + '|' + day) % FRAMES.length];
        } else {
          const p = st.tribute.payable, need = st.tribute.need, short = st.shortfall;
          const scholarBit = st.tribute.veterans > p
            ? ' The count that calls it ready includes you, and you cannot be the one who leaves.' : '';
          const FRAMES = [
            `The capstone deed is close and not payable: the military tribute reads ready, but only ${p} of the ${need} who can leave stand ready — short by ${short}.${scholarBit}`,
            `Paperwork again: the military tribute, ready on paper, ${p} of ${need} payable veterans in hand, short by ${short}. The capstone deed cannot be delivered until that gap closes.${scholarBit}`,
            `I counted the military tribute twice. ${p} of the ${need} who would leave are standing here; short by ${short}, so the capstone deed cannot be delivered yet.${scholarBit}`,
            `The military tribute is the capstone deed we almost hold: ${p} of ${need} payable, short by ${short}. Almost is not delivered.${scholarBit}`,
          ];
          body = FRAMES[hash(String(speaker.id) + '|' + st.key + '|' + day) % FRAMES.length];
        }
        if (truthOn && blockers) {
          if (blockers.length) {
            body += st.kind === 'deliverable'
              ? ` But delivering it would not by itself open the full seat — the ledger still wants: ${blockers.join('; ')}.`
              : ` And even with the pair standing, the full seat would still want: ${blockers.join('; ')}.`;
          } else {
            body += st.kind === 'deliverable'
              ? ' And that delivery is the last gate the ledger names.'
              : ' Close that gap and no other gate the ledger names stands in the way.';
          }
        }
        const line = `◈ THE CAPSTONE DEED — ${speaker.name || 'someone'}: "${body}"`;
        pg.capVoiceStamp = { key: stampKey, count: ((stamp && stamp.count) | 0) + 1, day };
        this.say(line);
        try { this.save(); } catch (e) {}
        return line;
      } catch (e) { return null; }
    },

    // tableReturnLine: the re-fire beat (Steve 2026-11-06, sticky offer).
    // The case is whole again after a dip: the offer the table held is
    // still the village's. Spoken once, when the dawn check first sees
    // the seat hold again after a holding was told.
    tableReturnLine() {
      return `◈ THE TABLE — the ring steadies, and the light comes back. "THE CASE IS WHOLE. THE SEAT THE TABLE OFFERED IS STILL YOURS. TAKE IT FROM HAVEN WHEN YOU ARE READY."`;
    },

    // TABLE-DEED VOICE (2026-10-21, backlog #738): the audit never voiced
    // the village's wave-4+ deeds — villages reached the table and the
    // fiction said nothing about the war path either way. The audit now
    // names the real deeds from the village's own logs:
    //   - wave-4+ kills (monster, killer, day) from state.waveKillLog
    //   - herald/titan encounters (faced, slain) from Game.state.titans
    //   - engagements (fought but not killed) from deeds.wavesFaced
    //   - the readiness bars as they stand at audit time
    // KNOWLEDGE GATE (hard): every voiced deed is JOINED to a log record.
    // Unknown monster ids are never named and never counted — silence is
    // always legal, invention never is. Kills land the codex 'slain' stage
    // in recordWaveKill, so the true monsterNoun is earned, never leaked.
    // Cosmetic selection (variant framing) never consumes Math.random —
    // a dedicated mulberry32 seeded from stable run inputs, so the block
    // is byte-identical with the layer on vs off except the audit beats.
    // Test-only: Game._tableDeedVoiceOff skips the whole block.
    // seat (optional): the audit's already-computed tableSeat() result.
    // On a full seat the readiness-bar bits stay silent (finding #2253);
    // a bare call keeps the legacy bar voicing.
    tableDeedRecords(seat) {
      const out = { kills: [], engagements: [], titans: [], bars: [] };
      try {
        const mdefs = (this.data && this.data.monsters) || [];
        const mdefOf = (mid) => { try { return mdefs.find(m => m && m.id === mid) || null; } catch (e) { return null; } };
        // 1. kills from the kill log (def-wave is authoritative; the log's
        // w is a fallback only — a forged w never promotes a deed).
        const log = (this.state && this.state.waveKillLog) || [];
        const killed = {};
        for (const e of log) {
          try {
            if (!e || !e.mid) continue;
            const md = mdefOf(e.mid);
            if (!md) continue; // unknown mid: never voiced, never counted
            const w = (md.wave | 0) || (e.w | 0) || 0;
            if (w < 4) continue;
            killed[e.mid] = true;
            out.kills.push({ mid: e.mid, day: (e.d | 0) || 0, by: e.by || null, via: e.via || null, wave: w });
          } catch (e2) {}
        }
        // 2. engagements: fought blow-by-blow (recordDeedFight) but no
        // recorded kill — the village stood against them and lived.
        // Pure read: deedState() would CREATE pg.deeds (a state write).
        // Titan mids are skipped here — the titan block below already
        // names the encounter (naming it twice reads as padding).
        try {
          const sch = (this.state && this.state.scholar) || {};
          const pgr = sch.prog || {};
          const ds = (pgr.deeds && typeof pgr.deeds.wavesFaced === 'object') ? pgr.deeds.wavesFaced : {};
          const titanMids = {};
          try {
            const ts = (this.state && this.state.titans) || {};
            const cast = (ts && typeof ts.cast === 'object') ? ts.cast : null;
            const tids = ['herald'];
            if (cast && cast.apocalypse) tids.push(cast.apocalypse);
            for (const tid of tids) {
              const def = (typeof this.titanDef === 'function') ? this.titanDef(tid) : null;
              if (def && def.monster) titanMids[def.monster] = true;
            }
          } catch (e3) {}
          for (const mid of Object.keys(ds)) {
            try {
              if (killed[mid]) continue;
              if (titanMids[mid]) continue;
              const md = mdefOf(mid);
              if (!md) continue;
              const w = (md.wave | 0) || (ds[mid] | 0) || 0;
              if (w < 4) continue;
              out.engagements.push({ mid, wave: w });
            } catch (e2) {}
          }
        } catch (e2) {}
        // 3. titans: cast omens + slain flags are the encounter record.
        // Omen stage 1 = named, 2 = located. Pure read of state.titans —
        // titanCast() would WRITE st.cast when null. No log records a titan
        // retreat, so "fled" is not voiced (documented blank, not a gap
        // papered over).
        try {
          const ts = (this.state && this.state.titans) || {};
          const cast = (ts && typeof ts.cast === 'object') ? ts.cast : null;
          const omens = ts.omens || {}, slain = ts.slain || {};
          const tids = ['herald'];
          if (cast && cast.apocalypse) tids.push(cast.apocalypse);
          for (const tid of tids) {
            try {
              const def = (typeof this.titanDef === 'function') ? this.titanDef(tid) : null;
              if (!def) continue;
              const o = omens[tid] || { stage: 0, day: 0 };
              const st = (o.stage | 0) || 0;
              if (slain[tid]) out.titans.push({ tid, title: def.title || tid, state: 'slain', day: (o.day | 0) || 0 });
              else if (st >= 1) out.titans.push({ tid, title: def.title || tid, state: 'faced', day: (o.day | 0) || 0, located: st >= 2 });
            } catch (e2) {}
          }
        } catch (e2) {}
        // 4. readiness bars as they stand at audit time — voiced only when
        // unready. A ready bar is nothing to say aloud; the bar line names
        // exactly what the village lacks, in the village's own terms.
        // FULL-SEAT SILENCE (sim-finalvoice-b, 2026-11-11, finding
        // #2253): on a priced full seat the bar-read muddies the win —
        // the audit already said "every wave faced, the deeds complete",
        // and the wave-5 combat bar can still stand short (1 of 2
        // veterans) without the seat owing anything. The seat is passed
        // in by tableScene, which already computed it; a bare call keeps
        // the legacy voicing. This stays a pure render: tableSeat() is
        // NOT called here — deedState() would CREATE pg.deeds, a state
        // write (same reason the engagements block above reads
        // prog.deeds directly).
        const fullSeat = !!(seat && seat.seat === 'full');
        if (!fullSeat) {
          for (const w of [4, 5]) {
            const rd = (typeof this.waveUnlockReady === 'function') ? this.waveUnlockReady(w) : null;
            if (rd && !rd.ready && typeof this._readinessBarLine === 'function') {
              // words: the same shortfall without the counts, for the Table
              // screen (lead 2026-12-28); line keeps them for the records.
              const SHORT = { armor: 'armor its fighters', weapons: 'put weapons in hands', tricks: 'learn their tricks', veterans: 'blood its fighters' };
              const ws = (rd.short || []).map(k => SHORT[k]).filter(Boolean);
              out.bars.push({ wave: w, line: String(this._readinessBarLine(rd) || ''), words: ws.length ? ws.join(', ') : '' });
            }
          }
        }
      } catch (e) {}
      return out;
    },

    // tableDeedLines: the voiced audit block — pure render of
    // tableDeedRecords. [] when there is nothing war-shaped to say
    // (silence, never padding). 4 variant framings; the pick is a
    // dedicated stream (mulberry32 over a hash of stable inputs), never
    // Math.random, so the pick cannot perturb the sim downstream.
    // seat (optional): passed through to tableDeedRecords — a full seat
    // silences the readiness-bar bits (finding #2253).
    tableDeedLines(seat) {
      if (this._tableDeedVoiceOff) return [];
      let rec;
      try { rec = this.tableDeedRecords(seat); } catch (e) { return []; }
      const has = (rec.kills && rec.kills.length) || (rec.engagements && rec.engagements.length)
        || (rec.titans && rec.titans.length) || (rec.bars && rec.bars.length);
      // THE LATE WAR WITHOUT TEETH (Steve 2026-12-19, "Yes, deeds count"):
      // the Table names the people and the deeds that made them veterans.
      const lw = this.tableLateWarDeedLine();
      if (!has) return lw ? [lw] : [];
      let R = null;
      try {
        const digest = (rec.kills || []).map(k => k.mid + ':' + k.day).join(',') + '|'
          + (rec.engagements || []).map(x => x.mid).join(',') + '|'
          + (rec.titans || []).map(t => t.tid + ':' + t.state).join(',');
        const sch0 = (this.state && this.state.scholar) || {};
        const sit = ((((sch0.prog || {}).tableSittingId) | 0) || 0);
        R = this.mulberry32(this._hashStr('tabledeed|' + sit + '|' + digest));
      } catch (e) { R = null; }
      const framings = [
        'The System pauses — actually pausing. It keeps a list of every tooth pulled, and for once it reads the list instead of the press release.',
        'Footage plays. The galaxy has already watched these fights twice. The System narrates anyway — it likes the sound of its own broadcast voice.',
        'The body count, itemized. The System is not making this up — it was filming.',
        'A moment of respect, from something that rarely respects.',
      ];
      const frame = (R ? Math.floor(R() * framings.length) : 0) % framings.length;
      const lines = [];
      // kills: name up to 2 (most recent), then the honest remainder.
      try {
        const kills = (rec.kills || []).slice().sort((a, b) => (b.day - a.day) || (b.wave - a.wave));
        if (kills.length) {
          const nameOf = (k) => {
            let mname = 'something';
            try { mname = (this.monsterNoun ? this.monsterNoun(k.mid) : 'something') || 'something'; } catch (e2) {}
            const art = (typeof this.articlePhrase === 'function') ? this.articlePhrase(mname, false) : mname;
            let who = 'Haven'; // the log always attributes to the village; a person only when the log names one
            try {
              if (k.by === 'p' || k.by === 'player') who = 'you';
              else if (k.by && typeof this.disp === 'function') who = this.disp(k.by) || 'Haven';
            } catch (e2) { who = 'Haven'; }
            // No day number on the Table screen (lead 2026-12-28).
            return `${who.charAt(0).toUpperCase() + who.slice(1)} put down ${art}`;
          };
          // The same tooth twice back-to-back (two kills, same day/killer/
          // monster — e.g. two Big Louds in one fight) names ONCE with a
          // count — never the same sentence twice (the r39 engagements rule;
          // journey-endgame r43: "On day 108, Roman put down Big Loud. On day
          // 108, Roman put down Big Loud — and 3 more tooths after.").
          const n0 = nameOf(kills[0]);
          let ks;
          if (kills.length >= 2 && nameOf(kills[1]) === n0) {
            ks = `◈ THE WAR PATH — ${framings[frame]} ${n0} twice.`;
            if (kills.length > 2) ks += kills.length - 2 === 1 ? ' Another tooth after that.' : ' More teeth after that.';
          } else {
            ks = `◈ THE WAR PATH — ${framings[frame]} ${n0}.`;
            if (kills.length === 2) ks += ` ${nameOf(kills[1])}.`;
            else if (kills.length > 2) ks += ` ${nameOf(kills[1])} — and ${kills.length - 2 === 1 ? 'another tooth' : 'more teeth'} after.`;
          }
          lines.push(ks);
        }
      } catch (e) {}
      // titans + engagements + bars: one System aside.
      try {
        const bits = [];
        for (const t of (rec.titans || [])) {
          if (t.state === 'slain') bits.push(`${t.title} fell — the coalition's work, and the System had a camera on it.`);
          else bits.push(`${t.title} came. ${t.located ? 'Named and located — the war council knew its face.' : 'Named, not yet located.'}`);
        }
        // engagements: name up to 2. The same noun twice names ONCE with a count
        // — never the same sentence back-to-back (journey-endgame r39
        // sense-read: "They faced Big Loud and lived to sit here. They faced
        // Big Loud and lived to sit here.").
        const engArts = [];
        for (const g of (rec.engagements || []).slice(0, 2)) {
          let mname = 'something';
          try { mname = (this.monsterNoun ? this.monsterNoun(g.mid) : 'something') || 'something'; } catch (e2) {}
          engArts.push((typeof this.articlePhrase === 'function') ? this.articlePhrase(mname, false) : mname);
        }
        if (engArts.length === 2 && engArts[0] === engArts[1]) {
          bits.push(`They faced ${engArts[0]} twice and lived to sit here.`);
        } else {
          for (const art of engArts) bits.push(`They faced ${art} and lived to sit here.`);
        }
        const nEng = (rec.engagements || []).length;
        if (nEng > 2) bits.push('More of the later drafts faced besides.');
        for (const b of (rec.bars || [])) {
          if (b.words) bits.push(`Even now the ${['first', 'second', 'third', 'fourth', 'fifth'][b.wave - 1] || 'next'} wave's bar wants the village to ${b.words}.`);
          else if (b.line) bits.push(`Even now the wave-${b.wave} bar reads: ${b.line}.`);
        }
        if (bits.length) {
          // With kills voiced above, this is the continuing aside; with no
          // kills it opens the beat itself (header + framing intact).
          if (lines.length) lines.push(`"${bits.join(' ')}" — the System is still reading the list.`);
          else lines.push(`◈ THE WAR PATH — ${framings[frame]} ${bits.join(' ')}`);
        }
      } catch (e) {}
      if (lw) lines.push(lw);
      if (!lines.length && has) {
        // Records exist but every name failed (never happens in prod —
        // kills earn the codex 'slain' stage). Fall back to the frame only.
        lines.push(`◈ THE WAR PATH — ${framings[frame]}`);
      }
      return lines;
    },

    // tableLateWarDeedLine(): one line naming who did which late-war deed
    // other than a kill (kills are the war path's own line above). Up to
    // three people by name, then the honest remainder. '' when none.
    tableLateWarDeedLine() {
      try {
        const WORD = { carried: 'carried someone out of the fight', sheltered: 'held the shelter through the muster', runner: 'ran for help and came back', creep: 'crept a held place under its nose' };
        const v = this.tableLateWarVeterans();
        const people = [];
        for (const id of v.ids) {
          const ds = (v.by[id] || []).filter(d => WORD[d]);
          if (!ds.length) continue;
          let who = 'someone';
          try { who = String(id) === String(this.villagerId) ? 'you' : ((typeof this.disp === 'function' ? this.disp(id) : null) || 'someone'); } catch (e) { console.warn('lateWar line name', e && e.message); }
          people.push(`${who} ${ds.map(d => WORD[d]).join(' and ')}`);
        }
        if (!people.length) return '';
        const named = people.slice(0, 3).join('; ');
        const more = people.length > 3 ? ' More besides.' : '';
        return `◈ THE LATE WAR — not every veteran killed anything. ${named.charAt(0).toUpperCase() + named.slice(1)}.${more}`;
      } catch (e) { console.warn('tableLateWarDeedLine', e && e.message); return ''; }
    },

    // ============ EARNED PATHS ============
    // Each path def provides prereq() -> {earned, strength 0-100, why}.
    // Unearned paths are named and priced, never silently hidden.
    tableEarnedPaths() {
      const out = [];
      try {
        const seat = this.tableSeat();
        // NPC ASCENSION PRICING (journey-endgame r7 2026-10-13): TABLE.md
        // canon — "each ascended villager adds bargaining power (+path
        // strength)". The epilogue used to only say it aloud; now the
        // audit's standing numbers move too (+10 per ascension, cap 100),
        // and the audit voices it (see tableScene).
        let ascBonus = 0;
        try { ascBonus = (this.tableAscended ? this.tableAscended().length : 0) * 10; } catch (e) {}
        // OVERTIME (Steve 2026-10-14: "waiting should have a cost"): the
        // table docks standing per overtime tier and per Haven loss while
        // it waited (overtime.js overtimeStanding). Priced, said aloud.
        let otPen = 0;
        try { otPen = this.overtimeStanding ? this.overtimeStanding().penalty : 0; } catch (e) { console.warn('table overtime price', e); }
        for (const id of Object.keys(PATHS)) {
          const def = PATHS[id];
          let pr = { earned: false, strength: 0, why: 'The table has not priced this seat yet.' };
          try { pr = def.prereq.call(this, seat) || pr; } catch (e) {}
          // Seat floor: paths declare minSeat; the audit is honest about it.
          const order = { none: 0, lesser: 1, full: 2 };
          if ((order[seat.seat] || 0) < (order[def.minSeat || 'lesser'] || 0)) {
            pr = { earned: false, strength: 0, why: def.seatWhy || 'This seat needs a stronger table.' };
          }
          out.push({ id, name: def.name, earned: !!pr.earned, strength: Math.max(0, Math.min(100, (pr.strength | 0) + ascBonus) - (pr.earned ? otPen : 0)), why: pr.why, showGenre: def.showGenre });
        }
      } catch (e) {}
      return out;
    },

    // ============ LIGHT/DARK AXIS ============
    // Earned through play — never a menu choice. Reads: moral ledger,
    // switchboard routed/delayed/edited/skimmed, food truth shared/hoarded,
    // promises kept/broken. Each path weights the signals its own way.
    tablePromiseTally() {
      let kept = 0, broken = 0;
      try {
        const v = this.state.village || {};
        const pr = v.promises || {};
        for (const k of Object.keys(pr)) {
          const p = pr[k];
          if (!p) continue;
          if (p.kept === true) kept++;
          else if (p.kept === 'broken') broken++;
        }
        const fl = v.favorLedger || {};
        for (const k of Object.keys(fl)) {
          const f = fl[k];
          if (!f || !f.state) continue;
          if (f.state === 'fulfilled' || f.state === 'thanked') kept++;
          else if (f.state === 'broken') broken++;
        }
      } catch (e) {}
      return { kept, broken };
    },
    tableSwitchTally() {
      try {
        const sw = (typeof this.switchboard === 'function') ? this.switchboard() : null;
        if (!sw) return { routed: 0, delayed: 0, edited: 0, skimmed: 0 };
        return { routed: sw.routed | 0, delayed: sw.delayed | 0, edited: sw.edited | 0, skimmed: sw.skimmed | 0 };
      } catch (e) { return { routed: 0, delayed: 0, edited: 0, skimmed: 0 }; }
    },
    tableBranch(pathId) {
      const signals = { branch: 'light', light: 0, dark: 0, notes: [] };
      try {
        const L = (typeof this.ledger === 'function') ? this.ledger() : {};
        const pt = this.tablePromiseTally();
        const sw = this.tableSwitchTally();
        const g = (v) => (L && L[v]) | 0;
        // Shared dark signals.
        // DARK BY PLAY (2026-11-14). Two faults kept every ordinary run light:
        // (1) 'protected' gains a point for every monster the bearer kills with a
        //     party (7-64 by day 90) while 'killed' gains 3 per villager, so
        //     'killed > protected' could not happen: murder was never read;
        // (2) raids, forced tribute, extortion, theft and shakedowns wrote no
        //     moral dimension at all (ledger.js 'taken' is new).
        // Now a villager dead by the bearer's hand is a dark signal on its own
        // account, and taking is read at two weights.
        const taken = g('taken');
        if (g('killed') > g('protected')) { signals.dark += 2; signals.notes.push('the ledger counts more killed than protected'); }
        else if (g('killed') > 0) { signals.dark += 2; signals.notes.push('one of your own died by your hand'); }
        if (taken >= 3) { signals.dark += 2; signals.notes.push('you took what was not offered'); }
        if (taken >= 8) { signals.dark += 2; signals.notes.push('and kept taking'); }
        if (g('betrayed') > 0) { signals.dark += 2; signals.notes.push('betrayals on the record'); }
        if (g('foodHoarded') > g('foodShared')) { signals.dark += 1; signals.notes.push('the food truth was hoarded'); }
        if (pt.broken > pt.kept) { signals.dark += 2; signals.notes.push('more promises broken than kept'); }
        if (sw.edited + sw.skimmed > sw.routed) { signals.dark += 2; signals.notes.push('the relay edited more than it carried'); }
        // Shared light signals.
        if (g('protected') >= g('killed') && g('protected') > 0) { signals.light += 2; signals.notes.push('the protected outnumber the killed'); }
        if (g('foodShared') > g('foodHoarded')) { signals.light += 1; signals.notes.push('the food truth was shared'); }
        if (pt.kept > pt.broken) { signals.light += 2; signals.notes.push('promises kept'); }
        if (sw.routed > sw.edited + sw.skimmed + sw.delayed) { signals.light += 1; signals.notes.push('the relay carried faithfully'); }
        // Path-specific weights.
        const W = {
          feared: (s) => { if (g('might') > 0 && g('protected') >= g('killed')) s.light += 1; if (g('killed') > g('protected') * 2) s.dark += 2; if (taken >= 3) s.dark += 1; },
          indispensable: (s) => { if (g('foodShared') > g('foodHoarded') * 2) s.light += 2; if (g('foodHoarded') >= g('foodShared')) s.dark += 2; },
          beloved: (s) => { if (g('showmanship') > g('protected') * 2) s.dark += 2; if (g('betrayed') > 0) s.dark += 1; if (taken >= 3) s.dark += 1; },
          witness: (s) => { if (g('exposed') >= 3 && g('protected') >= g('killed')) s.light += 2; const crimes = g('killed') + g('betrayed') * 3 + taken; if (g('killed') > g('protected') || (crimes >= 3 && crimes * 2 >= g('exposed'))) s.dark += 2; },
          assimilated: (s) => { if (g('embrace') > g('defiance') * 3) s.dark += 2; if (g('foodShared') > 0 && g('protected') > 0) s.light += 1; },
          // THE STORM (chaos road, 2026-11-19, the lead's reading [needs-eyes]):
          // fires that took (plunder, baited titans) read dark; fires that set
          // others against each other read light.
          storm: (s) => {
            let lg = [];
            try { lg = (typeof this.roadsState === 'function' ? (this.roadsState() || {}).chaosLog : null) || []; } catch (e) { console.warn('table storm branch', e && e.message); }
            const took = lg.filter(e => e && (e.kind === 'plunder' || e.kind === 'bait')).length;
            const sown = lg.filter(e => e && (e.kind === 'feud' || e.kind === 'polity')).length;
            if (took > sown) s.dark += 2; else if (sown > 0) s.light += 1;
            if (taken >= 3) s.dark += 1;
          },
          defiant: (s) => { if ((g('killed') > 3 && g('defiance') > g('might') + g('brokerage')) || g('killed') + taken > 5) s.dark += 2; if (pt.kept >= pt.broken) s.light += 1; },
          relay: (s) => {
            const ra = ((this.state.scholar || {}).relayAbils) || {};
            // 2026-10-11: uses live at ra.<id>.uses (the relayGrant shape) —
            // the old read (ra.rewriteUses etc.) was always 0, so ability
            // use never counted. Fixed.
            const darkUses = ((ra.rewrite || {}).uses | 0) + ((ra.skim || {}).uses | 0) + ((ra.omnipresence || {}).uses | 0);
            const lightUses = ((ra.translate || {}).uses | 0) + ((ra.sanctuary || {}).uses | 0) + ((ra.advocate || {}).uses | 0);
            if (darkUses > lightUses) s.dark += 3;
            if (lightUses > darkUses) s.light += 3;
            if (this.grounding() < 50) s.dark += 2; else s.light += 1;
            // GRADIENT (2026-10-11, Steve): the relay path resolves on the
            // leaning meter, not a binary branch. band 'light' (>=40,
            // tender) / 'dark' (<=-40, total) / 'grey' (the pragmatist
            // middle). The middle is honest, not a coin flip: grey takes
            // neither side's +3. No single choice can set the band — lean
            // moves in nudges of <=10 against the 40 threshold (see
            // relay-dialogue.js GRADIENT LAW).
            let lean = 0;
            try { lean = (typeof this.relayLean === 'function') ? this.relayLean() : 0; } catch (e) {}
            s.lean = lean;
            s.band = lean >= 40 ? 'light' : lean <= -40 ? 'dark' : 'grey';
            if (s.band === 'light') s.light += 3; else if (s.band === 'dark') s.dark += 3;
          },
        };
        if (W[pathId]) W[pathId](signals);
        signals.branch = signals.dark > signals.light ? 'dark' : 'light';
      } catch (e) {}
      return signals;
    },

    // ============ THE TABLE PRICES THE RUN (2026-11-14) ============
    // Steve: "the table prices the run, never gates on godhood"; "they
    // can't lose their scenario no matter what path" was the defect; "It
    // should be a fight. A hard one." Until now a door's meters started at
    // the same numbers for every run and nothing checked them at the end,
    // so a walk that picked the quiet option three times could not lose.
    // Now (data: src/data/table-beats.json):
    //   price  — every door OPENS at its main meter plus a price read from
    //            the run: the door's standing, the seat, bearers lost,
    //            people left in Haven, doors already lost at this sitting.
    //            A price, never a gate: any run may still walk.
    //   reads  — beats offer options that only work if the run earned them
    //            ("(needs veterans 2+)"); chosen short, the door fails.
    //   bar    — the door CLOSES on a bar: the main meter must reach it
    //            before the final choice, or the door fails and the usual
    //            downgrade follows (TABLE.md law 4: never a wipe).
    // No god-path state is read here (the build option stays endingKey's).
    // tableRunFacts: what the Table reads off the run. Plain numbers, each
    // guarded; a failed read is 0 and is reported, never guessed upward.
    tableRunFacts(pathId) {
      const f = { chaos: 0, victims: 0, standing: 0, seat: 0, bearers: 0, people: 0, veterans: 0, keepsake: 0, monsters: 0, ladder: 0, bond: 0, promises: 0, exposures: 0, shared: 0, defiance: 0, weakened: 0, wave: 0, synergies: 0, abilities: 0, lateKills: 0, discovered: 0, practice: 0 };
      const rd = (k, fn) => { try { const v = fn.call(this); f[k] = (typeof v === 'number' && isFinite(v)) ? Math.round(v) : 0; } catch (e) { console.warn('table fact ' + k, e && e.message); } };
      rd('seat', () => ({ none: 0, lesser: 1, full: 2 })[this.tableSeat().seat] || 0);
      rd('bearers', () => (this.lineage() || []).filter(e => e && e.outcome !== 'table').length);
      rd('people', () => (((this.state || {}).village || {}).roster || []).length);
      // LATE-WAR DEEDS (Steve 2026-12-19, "Yes, deeds count"): a veteran is a
      // living person who came through waves 4-5 with a deed, a kill or
      // another (tableLateWarVeterans). Kills alone were the old read.
      rd('veterans', () => this.tableLateWarVeterans().ids.length);
      rd('keepsake', () => (typeof this.wornKeepsakes === 'function' ? this.wornKeepsakes() : []).reduce((m, it) => Math.max(m, this.keepsakeLevel(it) | 0), 0));
      rd('monsters', () => Object.keys(((typeof this.deedState === 'function' ? this.deedState() : {}) || {}).wavesFaced || {}).length);
      rd('ladder', () => (this._ladderSeatRead().counted | 0));
      rd('bond', () => this.sysBond());
      rd('promises', () => this.tablePromiseTally().kept);
      rd('exposures', () => (this.ledger().exposed | 0));
      rd('shared', () => (this.ledger().foodShared | 0));
      rd('defiance', () => (this.ledger().defiance | 0));
      rd('weakened', () => ((this.tableState().failedDoors || []).length));
      // THE BUILD (Steve 2026-11-16: "It should take an incredible build"):
      // how far the war reached (highest wave faced), the synergies in play
      // and the abilities held. Read on any day; a run that sits early simply
      // has less of each. Never godhood ("the table prices the run, never
      // gates on godhood"): abilities count whoever granted them.
      rd('wave', () => Object.values(((typeof this.deedState === 'function' ? this.deedState() : {}) || {}).wavesFaced || {}).reduce((m, w) => Math.max(m, w | 0), 0));
      rd('synergies', () => ((((this.state || {}).scholar || {}).activeSynergies) || []).length);
      rd('abilities', () => ((((this.state || {}).scholar || {}).abilities) || []).length);
      // WHAT THE BUILD DID (Steve 2026-11-17, picked "Both, war first": the
      // Table reads what the build actually does, not counts that fill up
      // with time). At the door nearly every run had faced wave 5, held 6
      // abilities and had 6+ synergies active (evidence/2026-11-17/
      // war-comes-home). These read play instead: late-war monsters killed
      // by Haven's people (wave 5 counts double), synergies discovered by
      // use, and ability levels earned by practice (levels above 1).
      // lateKills is now "the late war answered" (Steve 2026-12-19): the
      // kills, plus each wave-4/5 threat Haven ended without loss by a
      // neighbour's help or a runner (tableLateWarAnswered). Same bands.
      rd('lateKills', () => this.tableLateWarAnswered().n);
      rd('discovered', () => ((((this.state || {}).scholar || {}).synergies) || []).length);
      rd('practice', () => ((((this.state || {}).scholar || {}).abilities) || []).reduce((n, a) => n + Math.max(0, ((a && a.level) | 0) - 1), 0));
      // THE CHAOS ROAD (Steve 2026-11-19: "Chaos must actually be a viable
      // strategy"): deeds of chaos on the record and the distinct fires they
      // hit (roads.js roadsState().chaosLog). An absent module reads 0.
      rd('chaos', () => (typeof this.roadsState === 'function' ? ((this.roadsState() || {}).chaosLog || []).length : 0));
      rd('victims', () => (typeof this.roadsState === 'function' ? new Set(((this.roadsState() || {}).chaosLog || []).filter(e => e && e.target != null).map(e => e.target)).size : 0));
      if (pathId) rd('standing', () => { const p = (this.tableEarnedPaths() || []).find(x => x.id === pathId); return p && p.earned ? p.strength : 0; });
      return f;
    },
    // ============ THE LATE WAR: DEEDS, NOT ONLY KILLS ============
    // Steve 2026-12-19 chose "Yes, deeds count (Recommended)": the two price
    // terms that only combat could fill (veterans, lateKills) read the
    // late-war deeds too. Kills still count; a careful non-combat run can
    // win. Deeds are written at their source, once, by the module where
    // they happen (shelter.js muster all-clear, comms.js runner home and
    // crisis ended, heldPlaces.js creep, the battle rescue noteCareRescue) through
    // lateWarNote / lateWarAnswer. Only waves 4-5 count. How much a deed
    // weighs is data (table-beats.json price.lateWar), set by simulation.
    lateWarState() {
      const s = this.state;
      if (!s.lateWar || typeof s.lateWar !== 'object') s.lateWar = { deeds: [], answered: [] };
      s.lateWar.deeds = s.lateWar.deeds || []; s.lateWar.answered = s.lateWar.answered || [];
      return s.lateWar;
    },
    lateWarMonsterWave(mid) {
      try { const md = ((this.data || {}).monsters || []).find(m => m && m.id === mid); return (md && md.wave) | 0; } catch (e) { console.warn('lateWar wave', e && e.message); return 0; }
    },
    // lateWarNote(who, deed, wave, extra): a person did a late-war deed.
    // deed: kill is read from waveKillLog; the others are carried (a battle
    // rescue), sheltered (held the shelter through a muster), runner (ran for
    // help and came back), creep (took a held place by creeping).
    lateWarNote(who, deed, wave, extra) {
      try {
        if (who == null || (wave | 0) < 4 || this.over) return false;
        const L = this.lateWarState(), day = ((this.state.scholar || {}).day) | 0;
        if (L.deeds.some(d => d.who === who && d.deed === deed && d.day === day)) return false;
        L.deeds.push(Object.assign({ who, deed, wave: wave | 0, day }, extra || {}));
        if (L.deeds.length > 400) L.deeds.splice(0, L.deeds.length - 400);
        try { if (this.tele) this.tele('late_war_deed', { who, deed, wave: wave | 0, day }); } catch (e) { console.warn('lateWar tele', e && e.message); }
        return true;
      } catch (e) { console.warn('lateWarNote', e && e.message); return false; }
    },
    // lateWarAnswer(how, wave, extra): Haven ended a wave-4/5 threat without
    // loss, by a neighbour's help ('help') or a runner's call ('runner').
    lateWarAnswer(how, wave, extra) {
      try {
        if ((wave | 0) < 4 || this.over) return false;
        const L = this.lateWarState(), day = ((this.state.scholar || {}).day) | 0;
        L.answered.push(Object.assign({ how, wave: wave | 0, day }, extra || {}));
        if (L.answered.length > 200) L.answered.splice(0, L.answered.length - 200);
        try { if (this.tele) this.tele('late_war_answered', { how, wave: wave | 0, day }); } catch (e) { console.warn('lateWar tele', e && e.message); }
        return true;
      } catch (e) { console.warn('lateWarAnswer', e && e.message); return false; }
    },
    _lateWarCfg() {
      const D = (this.data || {}).tableBeats || {};
      return ((D.price || {}).lateWar) || {};
    },
    // tableLateWarVeterans(): the living people who came through the late war
    // with deeds worth at least veteranNeeds points. A wave-4+ kill counts as
    // its kill weight. -> { ids, by: { id: [deeds] } }
    tableLateWarVeterans() {
      const out = { ids: [], by: {} };
      try {
        const C = this._lateWarCfg(), W = C.veteranDeeds || {}, need = C.veteranNeeds != null ? +C.veteranNeeds : 1;
        const roster = ((this.state.village || {}).roster) || [];
        const living = (id) => {
          if (id === this.villagerId) return true;
          if (roster.indexOf(id) < 0) return false;
          let vp = null; try { vp = this.vpOf ? this.vpOf(id) : null; } catch (e) { vp = null; }
          return !!(vp && !vp.dead);
        };
        const pts = {};
        const add = (id, deed) => { if (id == null || !living(id)) return; (out.by[id] = out.by[id] || []); if (out.by[id].indexOf(deed) < 0) out.by[id].push(deed); };
        const killers = (typeof this.livingVeteranIds === 'function') ? (this.livingVeteranIds(5) || []) : [];
        for (const id of killers) { add(id, 'kill'); }
        for (const d of (this.lateWarState().deeds || [])) if (d && (d.wave | 0) >= 4) add(d.who, d.deed);
        for (const id of Object.keys(out.by)) {
          // Each kind of deed counts once per person: a veteran is made by
          // what they did, not by doing the same thing every night.
          let p = 0;
          for (const deed of out.by[id]) p += (W[deed] != null ? +W[deed] : 1);
          pts[id] = p;
          if (p >= need) out.ids.push(id);
        }
        // Keys may be numbers in the kill log and strings here: one person once.
        out.ids = Array.from(new Set(out.ids.map(String)));
      } catch (e) { console.warn('tableLateWarVeterans', e && e.message); }
      return out;
    },
    // tableLateWarAnswered(): the late war answered. Kills as before (wave 4
    // one, wave 5 two), plus each threat ended without loss, weighted by
    // answeredPoints[how] and doubled at wave 5. -> { n, kills, deeds }
    tableLateWarAnswered() {
      const out = { n: 0, kills: 0, deeds: 0, by: {} };
      try {
        out.kills = ((this.state || {}).waveKillLog || []).reduce((n, e) => n + (((e && e.w) | 0) >= 5 ? 2 : (((e && e.w) | 0) >= 4 ? 1 : 0)), 0);
        const A = this._lateWarCfg().answeredPoints || {};
        let p = 0;
        for (const a of (this.lateWarState().answered || [])) {
          if (!a || (a.wave | 0) < 4) continue;
          const w = (A[a.how] != null ? +A[a.how] : 1) * ((a.wave | 0) >= 5 ? 2 : 1);
          p += w; out.by[a.how] = (out.by[a.how] || 0) + w;
        }
        out.deeds = Math.floor(p);
        out.n = out.kills + out.deeds;
      } catch (e) { console.warn('tableLateWarAnswered', e && e.message); }
      return out;
    },
    // _lateWarDeedPhrase(fact): what the price line names, in deeds.
    _lateWarDeedPhrase(fact, words) {
      const WORD = { kill: 'killed', carried: 'carried someone out', sheltered: 'held the shelter', runner: 'ran for help and came back', creep: 'crept a held place' };
      try {
        if (fact === 'veterans') {
          const v = this.tableLateWarVeterans(), c = {};
          for (const id of v.ids) for (const d of (v.by[id] || [])) c[d] = (c[d] || 0) + 1;
          const parts = Object.keys(WORD).filter(k => c[k]).map(k => words ? WORD[k] : `${c[k]} ${WORD[k]}`);
          return parts.length ? parts.join(', ') : 'no one';
        }
        if (fact === 'lateKills') {
          const a = this.tableLateWarAnswered(), parts = [];
          if (a.kills) parts.push(words ? 'by kills' : `${a.kills} by kills`);
          if (a.by.help) parts.push(words ? 'by a neighbour\'s help' : `${Math.floor(a.by.help)} by a neighbour's help`);
          if (a.by.runner) parts.push(words ? 'by a runner' : `${Math.floor(a.by.runner)} by a runner`);
          return parts.length ? parts.join(', ') : 'none';
        }
      } catch (e) { console.warn('lateWar phrase', e && e.message); }
      return '';
    },
    _tableRules(pathId) {
      const D = (this.data || {}).tableBeats || null;
      if (!D) return null;
      return { D, P: (pathId && D.paths && D.paths[pathId]) || null };
    },
    // tablePrice(pathId): what this run opens the door at. Returns
    // { open, terms: [{fact, have, n, say}], line }.
    tablePrice(pathId) {
      const out = { open: 0, terms: [], line: '' };
      try {
        const R0 = this._tableRules(pathId);
        const price = R0 && R0.D.price;
        if (!price || !R0.P || R0.P.bar == null) return out;
        const facts = this.tableRunFacts(pathId);
        for (const t of (price.terms || [])) {
          const have = facts[t.fact] | 0;
          let n = 0;
          if (Array.isArray(t.bands)) { for (const b of t.bands) { if (have >= b[0]) { n = b[1] | 0; break; } } }
          else if (t.per != null) n = Math.round(have * t.per);
          if (t.min != null) n = Math.max(t.min, n);
          if (t.max != null) n = Math.min(t.max, n);
          let say = String(t.say || t.fact).replace('{have}', String(have));
          if (say.indexOf('{deeds}') >= 0) say = say.replace('{deeds}', this._lateWarDeedPhrase(t.fact));
          // words: what the screen says, never the count (lead 2026-12-28).
          let words = String(t.words || t.fact);
          if (words.indexOf('{deeds}') >= 0) words = words.replace('{deeds}', this._lateWarDeedPhrase(t.fact, true));
          out.terms.push({ fact: t.fact, have, n, say, words });
          out.open += n;
        }
        // In words (lead 2026-12-28): what counts for the run and what
        // against it, "heavily" where a term weighs three or more.
        const side = (pos) => out.terms.filter(t => pos ? t.n > 0 : t.n < 0).map(t => t.words + (Math.abs(t.n) >= 3 ? ' (heavily)' : ''));
        const forU = side(true), against = side(false);
        out.line = (forU.length || against.length) ? [forU.length ? 'for you: ' + forU.join(', ') : '', against.length ? 'against you: ' + against.join(', ') : ''].filter(Boolean).join('; ') : 'nothing added, nothing docked';
      } catch (e) { console.warn('tablePrice', e); }
      return out;
    },
    _tablePick(v, moral) {
      if (v == null) return null;
      if (typeof v === 'object' && !Array.isArray(v) && (v.light != null || v.dark != null || v.grey != null)) return v[moral] != null ? v[moral] : (v.light != null ? v.light : null);
      return v;
    },
    // tableBar(T): the bar the current door closes on, or null (a walk
    // begun before 2026-11-14, or a door with no bar, closes as it always
    // did: saves mid-Table keep loading).
    tableBar(T) {
      try {
        T = T || this.tableState();
        if (!T || !T.path || !T.opening || T.opening.path !== T.path) return null;
        const R0 = this._tableRules(T.path);
        if (!R0 || !R0.P || R0.P.bar == null) return null;
        const moral = T.branch || 'light';
        const main = this._tablePick(R0.P.main, moral) || this._tablePick(R0.P.meter, moral);
        const bar = this._tablePick(R0.P.bar, moral);
        if (!main || bar == null) return null;
        // barAdd (table-beats.json price): one raise for every door's bar, so
        // the beats alone never carry a door; the run's price has to.
        const add = (R0.D && R0.D.price && (R0.D.price.barAdd | 0)) || 0;
        return { main, bar: (bar | 0) + add, have: ((T.meters || {})[main] | 0), fail: R0.P.barFail || 'the table was not moved' };
      } catch (e) { console.warn('tableBar', e); return null; }
    },
    // tableDoorReads(pathId, moral): the door's run-reading options, each
    // with whether THIS run meets it. The door list and the beats show it.
    tableDoorReads(pathId, moral) {
      const out = [];
      try {
        const R0 = this._tableRules(pathId);
        if (!R0 || !R0.P) return out;
        const facts = this.tableRunFacts(pathId);
        for (const r of (R0.P.reads || [])) {
          const need = r.need || {};
          const have = facts[need.fact] | 0;
          const met = need.gte != null ? have >= need.gte : have <= need.lte;
          const needText = `${need.fact} ${need.gte != null ? need.gte + '+' : '≤' + need.lte}`;
          out.push({ id: r.id, beat: r.beat | 0, fact: need.fact, have, met, needText, read: r });
        }
      } catch (e) { console.warn('tableDoorReads', e); }
      return out;
    },
    _tableReadChoices(T) {
      const out = [];
      try {
        if (!T || !T.path || !T.opening || T.opening.path !== T.path) return out;
        const moral = T.branch || 'light';
        const used = T.readsUsed || [];
        for (const d of this.tableDoorReads(T.path, moral)) {
          if (d.beat !== (T.beat | 0) || used.indexOf(d.id) >= 0) continue;
          const r = d.read;
          const label = this._tablePick(r.label, moral);
          if (!label) continue;
          const eff = Object.assign({}, this._tablePick(r.effects, moral) || {});
          const say = this._tablePick(r.say, moral);
          out.push({
            // A read is played on top of the beat: it does not spend the
            // beat's own choice (tableChoose re-offers the beat after it).
            stay: true,
            id: 'read-' + d.id,
            // 'ALSO' marks it on screen as an extra play, not the beat's answer.
            label: `ALSO: ${label} (${this.tableReadWords(d)})`,
            met: !!d.met, // what the label says in words, for a reader of the state
            effects: (Tx) => {
              (Tx.readsUsed = Tx.readsUsed || []).push(d.id);
              const now = this.tableDoorReads(Tx.path, moral).find(x => x.id === d.id);
              if (!now || !now.met) return { fail: r.short || `the table checked, and you did not have enough ${d.fact}` };
              return eff;
            },
            say: say ? (Array.isArray(say) ? say : [say]) : null,
          });
        }
      } catch (e) { console.warn('table read choices', e); }
      return out;
    },
    // tableDoorLine(pathId): what the door list shows for an earned door:
    // the price this run opens it at, and which of its reads the run meets.
    tableDoorLine(pathId) {
      try {
        const R0 = this._tableRules(pathId);
        if (!R0 || !R0.P || R0.P.bar == null) return '';
        const price = this.tablePrice(pathId);
        const reads = this.tableDoorReads(pathId, this.tableBranch(pathId).branch);
        // In words, never the count (lead 2026-12-28): which way the price
        // leans, and for each read whether this run has it.
        const rd = reads.map(d => this.tableReadWords(d));
        return ` ${this.tableOpenWords(price.open)}.` + (rd.length ? ` It will read ${rd.join('; ')}.` : '');
      } catch (e) { console.warn('tableDoorLine', e); return ''; }
    },
    // tableStakesLine(T): the bar and the facts this beat reads, in words.
    tableStakesLine(T) {
      try {
        const b = this.tableBar(T);
        if (!b) return '';
        const reads = this.tableDoorReads(T.path, T.branch || 'light').filter(d => d.beat === (T.beat | 0) && (T.readsUsed || []).indexOf(d.id) < 0);
        const facts = reads.map(d => this.tableReadWords(d));
        return `THE BAR — ${b.have >= b.bar ? `the ${b.main} already holds what the table wants` : this.tableShortWords(b, true)} before the last choice.` + (facts.length ? ` The table reads your run: ${facts.join(' · ')}.` : '');
      } catch (e) { console.warn('tableStakesLine', e); return ''; }
    },
    // tableShortWords(b): how far a bar was missed, in words:
    // "the audience was far short of what the table wanted".
    tableShortWords(b, now) {
      const r = (b.bar > 0) ? Math.max(0, b.have) / b.bar : 0;
      const how = r < 0.34 ? 'far short of' : r < 0.67 ? 'well short of' : r < 0.9 ? 'short of' : 'just short of';
      return now ? `the ${b.main} is ${how} what the table wants` : `the ${b.main} was ${how} what the table wanted`;
    },
    // tableOpenWords(open): which way this run's price leans a door, in words.
    tableOpenWords(open) {
      const n = open | 0;
      if (n >= 5) return 'The table leans well your way on this door';
      if (n > 0) return 'The table leans a little your way on this door';
      if (n === 0) return 'The table leans neither way on this door';
      return n <= -5 ? 'The table leans well against you on this door' : 'The table leans a little against you on this door';
    },
    // tableReadWords(d): one read of the run (tableDoorReads), in words:
    // "your veterans, and you have enough" / "and you are short".
    tableReadWords(d) {
      return `your ${d.fact}, and you ${d.met ? 'have enough' : 'are short'}`;
    },
    // tableLevelWord(v): one meter's level, in a word, never the number
    // (lead 2026-12-28). Neutral: a level, not a judgement of good or bad.
    tableLevelWord(v) {
      const n = v | 0;
      return n <= -5 ? 'sunk deep' : n < 0 ? 'sunk' : n === 0 ? 'quiet' : n <= 3 ? 'faint' : n <= 8 ? 'building' : n <= 14 ? 'high' : 'towering';
    },
    // tableMetersWords(T, pairs): a path's meter line in words, for its
    // meterLine: pairs are [meterKey, label].
    tableMetersWords(T, pairs) {
      const m = (T && T.meters) || {};
      return pairs.map(([k, label]) => `${label} ${this.tableLevelWord(m[k])}`).join(' · ');
    },
    // tableNearWords(have, need): how close a door's prereq is, in words.
    tableNearWords(have, need) {
      const r = need > 0 ? Math.max(0, have | 0) / need : 0;
      return r < 0.34 ? 'far from it' : r < 0.67 ? 'getting there' : 'nearly there';
    },
    // tablePantryWords(kcal): what the pantry holds, in words, not kcal.
    tablePantryWords(kcal) {
      const k = +kcal || 0;
      return k <= 0 ? 'nothing at all' : k < 5000 ? 'a few days of food' : k < 15000 ? 'a few weeks of food' : k < 40000 ? 'a good store of food' : 'a deep store of food';
    },
    // tableStandingWords(s): how a claim stands, in words, never the number.
    tableStandingWords(s) {
      const n = s | 0;
      return n >= 60 ? 'a strong claim' : n >= 35 ? 'a fair claim' : n >= 15 ? 'a thin claim' : 'a bare claim';
    },
    // tableClose: the beats are done. The door closes on its bar: short of
    // it the door fails (downgrade, never a wipe); at or over it, the last
    // choice is yours.
    tableClose() {
      const T = this.tableState();
      const b = this.tableBar(T);
      // CLOSE RECORD: each door the Table closes, with what it read, so a
      // lost door can be explained afterwards (the run's own receipt).
      try {
        if (b) (T.closes = T.closes || []).push({ path: T.path, branch: T.branch || 'light', main: b.main, have: b.have, bar: b.bar, open: (T.opening && T.opening.path === T.path) ? T.opening.open : null, terms: (T.opening && T.opening.path === T.path && T.opening.terms) ? T.opening.terms.map(t => t.fact + ':' + t.have + '=' + t.n).join(' ') : null, day: ((this.state.scholar || {}).day) || 0 });
      } catch (e) { console.warn('table close record', e); }
      if (b && b.have < b.bar) {
        // In words, never the count (lead 2026-12-28 on "If you don't know,
        // it doesn't show"): how far short, the close record keeps the numbers.
        this.tableFail(`${b.fail} (${this.tableShortWords(b)})`);
        return;
      }
      this.tableFinals();
    },
    // tableSettle: the run ends at the Table. It is WON only when the door
    // the bearer chose was walked to its end at this sitting; a run that
    // lost a door and took a smaller one has a complete ending, recorded
    // as 'downgraded', and is not a win (Steve: "Winning shouldn't be
    // easy"; TABLE.md law 4: failure downgrades, never wipes).
    tableSettle(T, rockBottom) {
      T = T || this.tableState();
      const lost = ((T.failedDoors || []).length > 0) || !!rockBottom;
      T.result = rockBottom ? 'rockbottom' : (lost ? 'downgraded' : 'won');
      try { this.tableWalkEnded(T.result); } catch (e) { console.warn('table walk log', e); }
      T.phase = 'done';
      try { this.progState().tableWaiting = false; } catch (e) { console.warn('table settle', e); }
      this.over = true; this.won = !lost;
      // THE LOWEST WIN (Steve 2026-11-16: "The lowest level win is 'survived
      // game, but subjugated as a species after a lesser table seat'"): a
      // door walked to its end from the lesser seat wins the game show and
      // nothing else. The species is kept, not freed. Recorded as the run's
      // win tier and said aloud after the door's own ending.
      if (!lost && !rockBottom) {
        T.winTier = T.seat === 'full' ? 'full' : 'subjugated';
        if (T.winTier === 'subjugated') {
          this.say('◈ SURVIVED — SUBJUGATED. The show is over and humanity is still here. It was priced from a lesser seat, and the price is the species: kept, catalogued, owned. You won the game. You did not win the planet back.');
          try { if (typeof this.recordLegend === 'function') this.recordLegend({ outcome: 'subjugated', frame: T.path || null }); } catch (e) { console.warn('table subjugated legend', e); }
        }
      }
      // THE RUN'S END, NAMED (2026-12-17 whole-game review): every Table
      // ending records state.runEnd, like every other ending. A downgraded
      // walk (a lost door, a smaller door walked to its end) is the most
      // common Table ending and used to record nothing, so the sims filed
      // it as an unnamed game over. Rock bottom names itself below.
      if (!rockBottom) {
        try {
          const day = ((this.state.scholar || {}).day) || 0;
          this.state.runEnd = lost
            ? { reason: 'table-downgraded', day, path: T.path || null, seat: T.seat || null, failed: (T.failedDoors || []).slice() }
            : { reason: 'table-won', day, path: T.path || null, seat: T.seat || null, winTier: T.winTier || null };
        } catch (e) { console.warn('table run end', e); }
      }
      // SAD WINNERS (Steve 2026-11-15: "some endings are basically just that
      // you survived, barely. No winning planet or people back, no
      // intergalactic standing. Just sad winners of a messed up game."):
      // rock bottom is that ending. Every door was lost; the village is
      // alive and holds nothing else. Named and recorded as its own ending
      // (before this, the wipe recorded it as a death). Still not a win.
      if (rockBottom) {
        try { this.state.runEnd = { reason: 'sad-winners', day: ((this.state.scholar || {}).day) || 0 }; } catch (e) { console.warn('table sad winners', e); }
        this.say('The ring of light goes out. No planet, no people brought home, no standing among the stars. The village is alive. That is all it won.');
        try { if (typeof this.recordLegend === 'function') this.recordLegend({ outcome: 'sad-winners', frame: T.path || null }); } catch (e) { console.warn('table sad winners legend', e); }
      }
      return T.result;
    },

    // ============ GROUNDING (humanity) — the two-way cost ============
    // scholar.grounding 0-100, starts 100. Deepening integration + dark
    // relay ability use erodes it; human verbs restore it: shared meals,
    // comforted grief, KEPT favor obligations (the favor system is the
    // humanity anchor), teaching. Tiered mechanical effects — not flavor:
    // food conversions weaken as you become what forgot food.
    grounding(who) {
      try {
        if (typeof who === 'string' && who !== 'player' && who !== this.villagerId) {
          const n = (this.state.groundingByPerson || {})[who];
          return Number.isFinite(n) ? Math.max(0, Math.min(100, n | 0)) : 100;
        }
        const s = this.state.scholar || {};
        if (s.grounding == null) s.grounding = 100;
        return Math.max(0, Math.min(100, s.grounding | 0));
      } catch (e) { return 100; }
    },
    groundingTier(who) {
      const g = this.grounding(who);
      if (g >= 75) return 'grounded';
      if (g >= 50) return 'fraying';
      if (g >= 25) return 'estranged';
      return 'hollow';
    },
    // groundingMult: the food-conversion factor. The dark relay becomes
    // what forgot food — conversions weaken. Read by feastedMult() and any
    // food→power conversion. Always telegraphed where it's applied.
    groundingMult(who) {
      const t = this.groundingTier(who);
      return t === 'grounded' ? 1 : t === 'fraying' ? 0.9 : t === 'estranged' ? 0.75 : 0.6;
    },
    addGrounding(n, why, who, opts) {
      try {
        const s = this.state.scholar || {};
        const npc = typeof who === 'string' && who !== 'player' && who !== this.villagerId;
        const old = this.grounding(who), before = this.groundingTier(who);
        const value = Math.max(0, Math.min(100, old + (n | 0)));
        if (value === old) return value;
        if (npc) {
          (this.state.groundingByPerson || (this.state.groundingByPerson = {}))[who] = value;
        } else s.grounding = value;
        const after = this.groundingTier(who);
        if (before !== after) this.groundingReactionBeats(before, after, why, who, opts);
        // Receipt timestamps reuse the last recorded instant. Reading the
        // clock here would perturb seeded generated IDs in the sim harness.
        const previous = (this.state.telemetry || []).at(-1);
        if (this.tele) this.tele('grounding_changed', { t: Number.isFinite(previous && previous.t) ? previous.t : 0, who: npc ? who : 'player', person: npc ? who : this.villagerId, before: old, after: value, why });
        if (!opts || opts.save !== false) this.save();
        return value;
      } catch (e) { console.warn('[grounding] change', e); return false; }
    },
    // groundingReactionBeats: the village's view of your humanity is a
    // LIVE readout — dialogue, gossip, fear, grief — never a hidden stat
    // revealed at the end. Villagers do not always approve.
    groundingReactionBeats(from, to, why, who, opts) {
      try {
        if (typeof who === 'string' && who !== 'player' && who !== this.villagerId) {
          const name = this.displayName ? this.displayName(who) : 'Someone';
          const order = { grounded: 0, fraying: 1, estranged: 2, hollow: 3 };
          this.say((order[to] | 0) > (order[from] | 0)
            ? `${name}'s words come out cleaner, colder, more like a signal than a person. Someone at the fire notices.`
            : `${name} sounds like someone sitting at the fire again. A person, with people. The climb back is possible.`);
          return;
        }
        const order = { grounded: 0, fraying: 1, estranged: 2, hollow: 3 };
        const falling = (order[to] | 0) > (order[from] | 0);
        const v = this.state.village || {};
        const names = (this.data.villagers || []).filter(x => x.id !== this.villagerId && !x.dead).slice(0, 3).map(x => (x.name || 'someone').split(' ')[0]);
        const n1 = names[0] || 'Mara', n2 = names[1] || 'the old ones';
        if (falling && to === 'fraying') {
          this.say(`${n1} keeps a half-step of distance at the fire now. Not fear — not yet. Just... distance. "You've been up at the relay late," they say, and don't ask what you found.`);
          // This is each living resident's reaction to the bearer. Null is
          // not a global recipient: it creates a phantom trust-map entry.
          for (const id of new Set(v.roster || [])) {
            if (id === this.villagerId) continue;
            const person = this.getPerson(id);
            if (person && !person.dead) this.bumpTrust(id, -2, 'grounding fraying');
          }
        } else if (falling && to === 'estranged') {
          this.say(`The gossip has changed its grammar around you. ${n2} talk about you the way they talk about weather — something that happens, not someone who chooses. Someone new asked what your laugh sounds like. Nobody could quite remember.`);
          this.say(`Your small-talk comes out in the System's register now — clean, total, wrong. You hear yourself do it. You don't stop.`);
          try { this.recordMoment('The village started talking about the Bearer like weather.'); } catch (e) { console.warn('[grounding] recovery', e); }
        } else if (falling && to === 'hollow') {
          this.say(`They grieve you while you're alive. That's the thing nobody warned you about. ${n1} set a place for you at the feast and then quietly took it away — "for whoever you were," they said, and the fire was very kind about it, which was worse.`);
          try { this.recordMoment('The village grieved the Bearer while they lived.'); } catch (e) { console.warn('[grounding] recovery', e); }
        } else if (!falling) {
          this.say(`${n1} sat close at the fire again, shoulder to shoulder, like before. Human verbs. They work. The climb back is the story.`);
        }
        if (!opts || opts.save !== false) this.save();
      } catch (e) { console.warn('[grounding] reaction', e); }
    },

    // ============ SYSBOND — the System relationship arc ============
    // pg.sysBond 0-5: static, curious, listening, comprehending, champion, kin.
    // The System wants something: to understand caretaking (food, grief,
    // joy). Endings resolve, plant threads, or create obligations — some
    // the System owes YOU.
    // sysBondWord(): what the System is toward you, by the name its shifts
    // are said in ("It is curious now."): the bond in the words a player
    // has heard, never the number.
    sysBondWord() {
      return ['static', 'curious', 'listening', 'comprehending', 'champion', 'kin'][Math.max(0, Math.min(5, this.sysBond() | 0))];
    },
    sysBond() {
      try { const pg = this.progState(); pg.sysBond = pg.sysBond | 0; return pg.sysBond; } catch (e) { return 0; }
    },
    addSysBond(n, why) {
      try {
        const pg = this.progState();
        const before = this.sysBond();
        pg.sysBond = Math.max(0, Math.min(5, before + (n | 0)));
        if (pg.sysBond !== before) {
          // Six levels, six names (2026-10-11): the old list had five, so the
          // capped level 5 read "here" — flat after "champion". The arc ends
          // where TABLE.md says it does: the machine recognizing humans as
          // fellow strugglers — kin.
          this.say(`◈ THE SYSTEM — something shifts in the overlay's weather. It is ${this.sysBondWord()} now.${why ? ' ' + why : ''}`);
        }
        try { this.save(); } catch (e) {}
      } catch (e) {}
    },

    // ============ TABLE STATE ============
    tableState() {
      try {
        const pg = this.progState();
        pg.table = pg.table || {};
        return pg.table;
      } catch (e) { return {}; }
    },

    // WIN DAY FLOOR — LIFTED (Steve 2026-11-16: "if they are strong enough to
    // win they should be allowed to go early, but the final challenges etc
    // shouldn't become easier. It should take an incredible build. But we
    // shouldn't stop them from trying and losing."). The 2026-10-13 day-90
    // floor is gone: the Table exists as soon as the seat bar holds, and its
    // doors, bars and prices are exactly what they are on day 90 or 150.
    // Kept as a function so every caller reads one rule; the deferral below
    // is now unreachable and kept only for saves made mid-deferral.
    winDayFloorOk() {
      return true;
    },
    winDayFloorDefer(T) {
      this.say('◈ THE TABLE WAITS — "Ninety days. We do not price a life half-lived. Come back when the village has seen ninety dawns — the table will still be here."');
      T.phase = 'paths';
      // DEFERRAL RE-OFFER (2026-10-14, sim-findings #131-T2): the beat promises
      // the table will still be here — so it must be. Record the pending
      // re-offer and re-arm the dawn driver: tableScene re-fires via
      // tableWaiting (tableDone is cleared so the ledger gate lets it through;
      // sanctity is preserved — tableActive() treats winDeferred as sitting).
      // tableScene re-opens the 7-door modal via tableOfferPaths once
      // winDayFloorOk() passes — exactly once (the flag clears on fire).
      T.winDeferred = true;
      try { this.progState().tableWaiting = true; } catch (e) {}
      try { this.progState().tableDone = false; } catch (e) {}
      try { this.save(); } catch (e) {}
    },

    // TABLE SANCTITY (2026-10-12, Steve): while the table sits, the world
    // holds its breath. Ambient monster pressure against villagers is
    // suspended — no random field fights, no wild encounters, no patrol
    // contact, no new raids (lingering raiders hold the treeline without
    // gorging). ALL stakes during the finale come from the table itself
    // (pricing, light/dark branches, trial by combat — the one opt-in
    // existential risk). Ambient routers gate on this flag; the table's
    // own stakes never check it. Derived from run state (no new persisted
    // fields): active from tableScene until any resolve sets phase 'done'.
    // tableKnown(): whether the Table exists for the player yet. NO SPOILERS
    // (Steve 2026-10-14: "Not just greyed out before 90, nonexistent. Don't
    // spoil the game for them."; the day floor lifted 2026-11-16): it exists
    // once it is set (announced), sat, or in session. Lines that would name it
    // earlier read this and say something else until then.
    // TABLE UNNAMED (w13 2026-12-24): a data line with a <field>BeforeTable
    // twin (abilities.json flavor, stage-beats.json prompt) reads the twin
    // until the Table is set and the authored line once it is: nothing is
    // cut, only delayed. Run once after the data loads.
    tableGateData() {
      const G = this;
      const known = () => !!(G.tableKnown && G.tableKnown());
      const gate = (o, depth) => {
        if (!o || typeof o !== 'object' || depth > 6) return;
        for (const k of Object.keys(o)) {
          const m = /^(.+)BeforeTable$/.exec(k);
          if (m && typeof o[k] === 'string' && typeof o[m[1]] === 'string') {
            const authored = o[m[1]], before = o[k];
            Object.defineProperty(o, m[1], { get() { return known() ? authored : before; }, enumerable: true, configurable: true });
          } else if (o[k] && typeof o[k] === 'object') gate(o[k], depth + 1);
        }
      };
      gate(this.data && this.data.abilities, 0);
      gate(this.data && this.data.stageBeats, 0);
    },
    tableKnown() {
      try {
        // A question writes nothing (lead 2026-12-24): no progression record
        // means the Table is not known, and none is created to say so; the
        // Table's own record is not created either (tableState would).
        const pg = (this.state && this.state.scholar && this.state.scholar.prog) || null;
        if (!pg) return false;
        if (pg.tableAnnounced || pg.tableDone) return true;
        if (!pg.table) return !!(pg.ladderCapstone && pg.tableWaiting);
        return !!(this.tableActive && this.tableActive());
      } catch (e) { console.warn('[table] known', e); return false; }
    },
    tableActive() {
      try {
        const pg = this.progState ? this.progState() : null;
        const T = this.tableState();
        // WIN-DAY-FLOOR DEFERRAL (2026-10-14, sim-findings #131-T2): the table
        // is still sitting during the deferral window — the beat promised it
        // would still be here — so sanctity holds even though tableDone was
        // cleared to re-arm the dawn driver. The flag clears when the modal
        // re-opens (the sequence sits again, tableDone true).
        if (T && T.winDeferred) return true;
        // LADDER MERCY (2026-11-08, leg 2, brief §b.9): the sanctity window
        // starts at capstone DELIVERY, not at sitting — between the delivery
        // and the seat, no raid or roaming monster can kill villagers. This
        // is the one predicate every ambient router gates on (game.js
        // monsterTurn, overtimeScaleFight, havenGrowth, npc-triggers,
        // favor-outing, win-plan), so extending it here extends the mercy
        // everywhere at once. It ends when the finale resolves
        // (phase 'done'); a village that delivers and never sits stays
        // under sanctity, as a sitting that never chooses a door does —
        // and the overtime clock still docks the seat while it waits.
        // EARNED MERCY (2026-11-16): the window opens at delivery only once
        // the Table is waiting (the seat bar holds). A capstone bought and
        // delivered on day 15 froze every raid and monster for the rest of
        // the run; now the war goes on until the village is at the door.
        if (pg && pg.ladderCapstone && pg.tableWaiting && !(T && T.phase === 'done')) return true;
        if (!pg || !pg.tableDone) return false;
        return !!(T && T.phase && T.phase !== 'done');
      } catch (e) { return false; }
    },

    // TABLE SITTING (2026-11-18, journey-scale r239 — the r233-owed
    // tableActive distinction): true ONLY while a table sequence is
    // actually live — the win-day-floor deferral, or a tableDone sitting
    // whose finale has not resolved. The LADDER MERCY window (capstone
    // delivered, finale unresolved) is NOT a live sitting: mercy is
    // protection from AMBIENT pressure, and a titan fight is a
    // deliberate, player-initiated coalition hunt the engine never
    // gates on tableActive(). Read-only query; tableActive() is
    // untouched, so every ambient router behaves identically. The
    // muster + march steps hold only on this predicate (driver
    // MUSTER_HOLD=sitting). Equivalence, asserted by
    // scripts/test-table-sitting-20261117.js: tableActive() ===
    // tableSitting() || mercy, where mercy = ladderCapstone delivered
    // && phase != 'done'.
    tableSitting() {
      try {
        const pg = this.progState ? this.progState() : null;
        const T = this.tableState();
        if (T && T.winDeferred) return true;
        if (!pg || !pg.tableDone) return false;
        return !!(T && T.phase && T.phase !== 'done');
      } catch (e) { return false; }
    },

    // tableLiveWrap: every path's finale is televised in its genre — but
    // only when the show is actually watching (viewership >= 12, the
    // ledger's own threshold-beat rule). Otherwise the beat plays
    // untelevised, honestly.
    tableLiveWrap(genreLine) {
      try {
        // The Assimilated is never televised — the footage leaks anyway.
        // Contraband is its own genre.
        if (this.tableState && this.tableState().path === 'assimilated') {
          this.say('◈ CONTRABAND — the assimilation isn\'t televised. It doesn\'t matter. Somewhere, a camera that shouldn\'t exist is rolling, and the footage will leak. It always leaks.');
          return;
        }
        const vw = (typeof this.havenViewership === 'function') ? this.havenViewership() : 0;
        if (vw >= 12 && genreLine) this.sysSay('🔴 LIVE! ' + genreLine);
      } catch (e) {}
    },

    // tablePrompt: the modal driver. Extends the tableChoices pattern with
    // an optional prompt (multi-beat challenges need their own text).
    // app.js tableSheet honors tc.prompt.
    tablePrompt(promptHtml, options, frame) {
      try {
        const s = this.state.scholar || {};
        s.tableChoices = { frame: frame || 'the Table', prompt: promptHtml, options: options || [] };
        try { this.save(); } catch (e) {}
      } catch (e) {}
    },

    // ============ THE TABLE SCENE (overrides ledger.js) ============
    // Arc IV sets tableWaiting. The scene fires the next dawn. The audit:
    // the table reads your run aloud, prices the seat, names the earned
    // paths AND the unearned ones (priced, never hidden). Then you choose
    // — the choice is which risk you take, not which ending you get.
    tableScene() {
      const s = this.state.scholar, pg = this.progState();
      const T = this.tableState();
      // WIN-DAY-FLOOR DEFERRAL RE-OFFER (2026-10-14, sim-findings #131-T2): a
      // win deferred before day 90 kept the table's promise — "the table will
      // still be here". While the floor is unmet the table waits silently
      // (the deferral beat already spoke); once winDayFloorOk() passes, the
      // 7-door modal re-opens via tableOfferPaths — exactly once. The sequence
      // sits again (tableDone), so sanctity holds and the driver does not
      // re-fire. Paths re-price live at re-offer time (tableEarnedPaths).
      if (T.winDeferred) {
        if (!this.winDayFloorOk()) return;
        T.winDeferred = false;
        pg.tableDone = true;
        pg.tableWaiting = false;
        this.say('◈ THE TABLE RETURNS — "Ninety dawns. The life you priced is lived now — not half-lived. The table kept its word. It is still here. Choose your door."');
        this.tableOfferPaths('The ring waits. Seven doors — some open, some priced beyond you. The choice is which risk you take.');
        return;
      }
      if (pg.tableDone || T.phase === 'done') return;
      // No seat: withdraw aloud, never silently (ledger.js's law) — BUT
      // only when the table was never announced. STICKY OFFER (Steve
      // 2026-11-06): once the table has been announced, a dipped bar
      // never withdraws it. The table holds (once per dip, via
      // pg.tableHoldingTold) and re-fires when the case is whole again;
      // tableWaiting stays true so the Haven offer returns on recovery.
      const seat = this.tableSeat();
      if (seat.seat === 'none') {
        if (pg.tableAnnounced) {
          if (!pg.tableHoldingTold) {
            pg.tableHoldingTold = true;
            this.say(this.tableHoldingLine(seat));
          }
          try { this.save(); } catch (e) {}
          return;
        }
        pg.tableWaiting = false;
        this.say(this.tableWithdrawLine(seat));
        try { this.save(); } catch (e) {}
        return;
      }
      pg.tableDone = true;
      pg.tableHoldingTold = false; // a sitting clears any held-offer flag
      T.seat = seat.seat; T.phase = 'paths'; T.path = null;
      // SEAT-TAKER DEFAULT (Steve 2026-10-26, item 495): a sitting that
      // starts without a choice (an older flow, a debug scene, a direct
      // tableScene call) sits as the player character — the unchanged
      // default. A chosen sitter survives here untouched: this block
      // never overwrites T.seatTaker, and the sitter locks for the
      // sitting (tableChooseSeatTaker refuses changes from here on).
      if (!T.seatTaker || !T.seatTaker.id) {
        const bearer = (this.data.villagers || []).find(v => v.id === this.villagerId) || {};
        T.seatTaker = { id: this.villagerId, name: bearer.name || 'the Bearer', self: true };
      }
      // A new sitting: no door has failed yet (the downgrade cycle-breaker
      // in tableFail tracks per-sitting failures here).
      T.failedDoors = [];
      // the walk log writes once per sitting (tableWalkEnded)
      T.walkLogged = false;

      // ENDINGS BY BUILD (Steve 2026-10-14): "The ending you can win is set
      // as you enter the table." The build half of the ending key locks
      // here; each door entered fills the path and its moral.
      try { if (this.endingKeyLock) this.endingKeyLock(); } catch (e) { console.warn('table ending key lock', e); }

      // TABLE SITTING (journey-endgame r11 2026-10-14): conversations need to
      // know the table has sat — villagers remark on it once per sitting.
      // A new sitting starts here; the win-day-floor re-offer is the SAME
      // sitting (the table never left), so it does not bump.
      pg.tableSittingId = (pg.tableSittingId | 0) + 1;

      const d = seat.detail || {};
      // MUSIC (Steve 2026-10-12): the table gets its ceremonial bed.
      try { this.music('scenario', 'table'); } catch (e) {}
      this.say('◈ THE TABLE — it is not a table. It\'s a ring of pale light, and around it, things with too many angles to be faces. Above it all — the audience. Trillions of eyes, and every one of them knows your name. The System speaks, and for once it isn\'t performing: "HUMANITY PRESENTS ITS CASE."');
      // THE AUDIT — the table prices the run aloud.
      // (journey-endgame r35: the seat line is built by tableSeatLine so
      // the voicing is proof-testable; wave-4/5 deeds are named when nonzero.)
      const seatLine = this.tableSeatLine(seat, true);
      this.say(`◈ THE AUDIT — the System reads your run back to you, and the galaxy listens. ${seatLine}`);
      // FULL-SEAT SHORTFALL (gap round 2026-11-02, item 2): a lesser seat
      // is offered, but the audit never said what a full seat still
      // wants — the Nov 2 round's lesser holder heard its own counts and
      // nothing about the two missing waves. The audit now names the
      // full-seat shortfall right after the seat line, on a lesser seat
      // only (a full seat has nothing missing; a missing seat is already
      // withdrawn above with its own nearer bars named).
      try {
        if (seat.seat === 'lesser' && typeof this.fullSeatShortfall === 'function') {
          const fs = this.fullSeatShortfall(seat);
          if (fs && (fs.words || fs.line)) this.say(`◈ ${fs.words || fs.line}`);
        }
      } catch (e) { console.warn('table full-seat shortfall', e); }
      // SEAT-TAKER VOICE: a villager sitter is named aloud at the sitting,
      // once. A self-sitter adds no line — the self flow's transcript is
      // unchanged. (The sitter's scenario beats vary in the path modules;
      // the audit itself still prices the village's run, not the sitter.)
      try {
        const st = T.seatTaker;
        if (st && !st.self && st.id !== this.villagerId) {
          const nm = (st.name || 'someone').split(' ')[0];
          this.say(`◈ THE SEAT — ${nm} sits at the ring, not the Bearer. The case is the village's; the voice the galaxy hears is ${nm}'s.`);
        }
      } catch (e) {}
      // TABLE-DEED VOICE (2026-10-21, backlog #738): the audit names the
      // village's real wave-4+ deeds from its own logs (kills by name,
      // killer and day; titan encounters; readiness bars as they stood).
      // Silence when there is nothing war-shaped to say — never padding.
      // The audit's seat rides along: on a full seat the bar-read stays
      // silent (finding #2253).
      try {
        if (!this._tableDeedVoiceOff && typeof this.tableDeedLines === 'function') {
          for (const _dl of this.tableDeedLines(seat)) this.say(_dl);
        }
      } catch (e) { console.warn('table deed voice', e); }
      // NPC ASCENSION PRICING (journey-endgame r7 2026-10-13): the audit
      // voices the ascension bonus that tableEarnedPaths prices into each
      // path's standing — TABLE.md canon, "said aloud, priced in".
      try {
        const _ascN = this.tableAscended ? this.tableAscended().length : 0;
        if (_ascN) this.say(`The table notes ${_ascN} ascension${_ascN > 1 ? 's' : ''} from one village — its terms improve accordingly. Nobody has ever seen that before.`);
      } catch (e) {}
      try {
        const _ot = this.overtimeStanding ? this.overtimeStanding() : null;
        if (_ot && _ot.penalty) this.say(`The table notes the overtime: ${_ot.tier} week${_ot.tier === 1 ? '' : 's'} kept waiting${_ot.losses ? `, ${_ot.losses} of Haven lost meanwhile` : ''}. Every door's standing −${_ot.penalty}.`);
        if (pg.networkFallen) this.say('The table notes something it has never priced: the Network is off the air. Nobody is watching this. The faces around the ring look, for the first time, unsure who is judging whom.');
      } catch (e) { console.warn('table overtime audit', e); }
      // TABLE SANCTITY (2026-10-12, Steve): the System clears the stage.
      // One line, producer-unhinged — the world holds its breath while the
      // table sits. Ambient monster pressure is suspended for the sequence
      // (see the tableActive predicate); every stake from here is the table's own.
      this.sysSay('EVERYONE. SIT. WATCH. The teeth and the weather can WAIT — nothing out there matters until this is done. ...Did I stutter? SIT.');
      try { this.recordMoment(`Haven reached the table (${seat.seat} seat).`); } catch (e) {}
      try { this.metaNoteTable && this.metaNoteTable('table'); } catch (e) {}
      this.tableOfferPaths('The ring waits. Seven doors — some open, some priced beyond you. The choice is which risk you take.');
    },

    // TABLE SEAT AT HAVEN (Steve 2026-10-14): the table stays RELATIVE until
    // the player sits ("relative until actually entering it when it locks"),
    // and is NOT asked every morning ("It will get annoying if we ask them
    // about the table every morning after it's available. Make it an option
    // in haven once unlocked."). Qualifying announces it once; the Haven
    // panel shows tablePreview() and calls tableTakeSeat().
    tableAnnounce() {
      try {
        const pg = this.progState();
        if (pg.tableDone) return;
        const seat = this.tableSeat();
        // STICKY OFFER (Steve 2026-11-06): once the table has been
        // announced, a dipped bar never withdraws it — the table holds
        // (once per dip) and the offer re-fires when the case is whole
        // again. Only a table that was never announced is withdrawn aloud
        // (the pre-offer "does not come" path, re-extended by the TABLE
        // RE-FIRE on re-earning). Sitting stays gated on the LIVE seat
        // (tablePreview/tableTakeSeat, unchanged): a dipped offer cannot
        // be sat until the case is whole again.
        if (seat.seat === 'none') {
          if (pg.tableAnnounced) {
            if (!pg.tableHoldingTold) {
              pg.tableHoldingTold = true;
              this.say(this.tableHoldingLine(seat));
              try { this.save(); } catch (e) {}
            }
            return;
          }
          pg.tableAnnounced = false; this.tableScene(); return;
        }
        // CAPVOICE (sim-capvoice-a): the floor-wait deed voice. Runs
        // at every dawn of the lesser-offer window, before the
        // day-90 announce gate — the ladder paperwork it names is
        // already public in the Haven panel. Voice only, once per
        // state-change; see tableCapVoiceBeat.
        try { this.tableCapVoiceBeat(seat); } catch (e) {}
        if (pg.tableAnnounced) {
          // The case is whole again after a dip: the held offer re-fires.
          if (pg.tableHoldingTold) {
            pg.tableHoldingTold = false;
            this.say(this.tableReturnLine());
            try { this.save(); } catch (e) {}
          }
          return;
        }
        // NO SPOILERS (Steve 2026-10-14: "Not just greyed out before 90,
        // nonexistent. Don't spoil the game for them."): before the seat can
        // be taken, the table does not exist for the player.
        if (!this.winDayFloorOk()) return;
        pg.tableAnnounced = true;
        this.say('◈ THE TABLE IS SET. A ring of pale light waits — take your seat from Haven when you are ready. Nothing is final until you sit.');
        try { this.save(); } catch (e) {}
      } catch (e) { console.warn('tableAnnounce', e); }
    },
    // Match the native Haven access rule and preserve the current activity.
    tableEntryBlock() {
      if (this.over || this.won) return 'This expedition has ended.';
      if (this.state.activeContest) return 'Finish the current contest before taking your seat.';
      if (this.inCombat() || this.state.scholar.monster) return 'Finish the current encounter before taking your seat.';
      if (this.havenStoresAccess() === 'none') return 'Return to Haven to take your seat.';
      return '';
    },
    // THE SEAT READ (the lead's call, 2026-12-26; agent decision, not
    // Steve's words; evidence/2026-12-26/sit-seen). The door list prints the
    // price only after the seat is taken, so the seat row gave a player no
    // way to judge what waiting buys ("If you don't know, it doesn't show").
    // tableSeatRead() says it in words, no number and no name of a term:
    //   hold: whether the best earned door would carry if the seat were taken
    //     today, by the sitting's own resolution (tableDoorReach: the door's
    //     grants, its price, then every beat's choices and the reads the run
    //     meets, through the same tableBeatChoices and effects tableChoose
    //     applies, to the bar tableClose checks). 'over' if the best answers
    //     carry it, 'short' if no answers do. Nothing inside a sitting is
    //     drawn, so the sitting is decided by the answers; there is no middle.
    //   growing: the best door's margin has risen within the last overtime
    //     tier's span (overtimeInterval, the game's own clock for what waiting
    //     costs). tableReadTick records it at each day's end while the Table
    //     is set; with no record yet the run is still growing.
    // The reach walk runs on a separate copy of the run (serialized and
    // loaded back, as a save is), never the live run; kept for the day (a
    // transient cache, not saved).
    tableDoorReach(pathId) {
      const def = pathDef(pathId);
      if (!def || !def.beats) return null;
      const self = this;
      const own = {}, rnd = Math.random;
      const clone = o => JSON.parse(JSON.stringify(o));
      // The walk never touches the live run. It runs on a separate copy of the
      // run, serialized and loaded back the way a save is: this.state points at
      // the copy for the walk, so whatever a beat's answer writes (the Defiant
      // door's tribute leaves the pantry, its "Name them" takes a villager off
      // the roster) lands in the copy. tableState points at the walk's own
      // Table, speech, saving and telemetry are put aside, and the dice are
      // stubbed. The live run object is put back as it was, untouched.
      let cur = null;
      const live = this.state;
      const T0 = clone(this.tableState() || {});
      for (const k of ['say', 'sysSay', 'save', 'tele', 'recordMoment']) own[k] = Object.prototype.hasOwnProperty.call(this, k) ? this[k] : undefined;
      const realTS = this.tableState;
      try {
        this.state = JSON.parse(JSON.stringify(live));
        this.say = function () {}; this.sysSay = function () {}; this.save = function () {}; this.tele = function () {}; this.recordMoment = function () {};
        this.tableState = function () { return cur || T0; };
        Math.random = () => 0;
        const branch = this.tableBranch(pathId) || {};
        const T = Object.assign(T0, { path: pathId, phase: 'challenge', beat: 0, meters: {}, branch: branch.branch || 'light', abils: [], abilMods: {}, readsUsed: [], failedDoors: [], seat: (this.tableSeat() || {}).seat });
        if (pathId === 'relay' && branch.band) { T.branch = branch.band; T.band = branch.band; }
        const ab = def.abilities || {};
        let branchAbils = ab[T.branch] || ab.light;
        if (T.path === 'relay' && T.branch === 'grey') {
          const rl = (typeof this.relayLean === 'function') ? this.relayLean() : 0;
          branchAbils = rl > 0 ? ab.light : rl < 0 ? ab.dark : [];
        }
        for (const a of [].concat(ab.shared || [], branchAbils || [])) {
          const e = (typeof a.grant === 'function') ? a.grant.call(this, T) : a.grant;
          for (const k of Object.keys(e || {})) {
            if (k === 'abilMods') Object.assign(T.abilMods, e.abilMods);
            else if (k !== 'grounding' && k !== 'sysBond') T.meters[k] = (T.meters[k] | 0) + (e[k] | 0);
          }
        }
        const price = this.tablePrice(pathId);
        T.opening = { path: pathId, open: price.open, terms: [] };
        const bar0 = this.tableBar(T);
        if (!bar0) return null;
        T.meters[bar0.main] = (T.meters[bar0.main] | 0) + price.open;
        const apply = (Tx, choice) => {
          let eff = (typeof choice.effects === 'function' ? choice.effects.call(self, Tx) : choice.effects) || {};
          eff = Object.assign({}, eff);
          if (Tx.abilMods) for (const k of Object.keys(eff)) if (eff[k] > 0 && Tx.abilMods[k + 'Mult']) eff[k] = Math.max(0, Math.floor(eff[k] * Tx.abilMods[k + 'Mult']));
          for (const k of Object.keys(eff)) {
            if (k === 'grounding' || k === 'sysBond' || typeof eff[k] !== 'number') continue;
            Tx.meters[k] = (Tx.meters[k] | 0) + (eff[k] | 0);
          }
          if (Tx.meterFloors) for (const k of Object.keys(Tx.meterFloors)) if ((Tx.meters[k] | 0) < Tx.meterFloors[k]) Tx.meters[k] = Tx.meterFloors[k];
          return eff;
        };
        let steps = 0;
        const walk = (Tx) => {
          if (++steps > 4000) return -Infinity;
          cur = Tx;
          const beat = def.beats[Tx.beat | 0];
          if (!beat) { const b = self.tableBar(Tx); return b ? b.have : -Infinity; }
          let best = -Infinity;
          for (const c of self.tableBeatChoices(beat, Tx)) {
            const Ty = clone(Tx);
            cur = Ty;
            const eff = apply(Ty, c);
            if (eff.fail || eff.trial) continue; // a failed answer ends the door; a trial is a fight, not read here
            if (c.stay) { best = Math.max(best, walk(Ty)); continue; }
            Ty.beat = eff.goto != null ? eff.goto : (Ty.beat | 0) + 1;
            best = Math.max(best, walk(Ty));
          }
          return best;
        };
        const have = walk(T);
        return { path: pathId, have, bar: bar0.bar, carries: have >= bar0.bar, margin: have - bar0.bar };
      } catch (e) { console.warn('tableDoorReach', e); return null; }
      finally {
        this.state = live;
        for (const k of Object.keys(own)) { if (own[k] === undefined) delete this[k]; else this[k] = own[k]; }
        if (this.tableState !== realTS) this.tableState = realTS;
        Math.random = rnd;
      }
    },
    tableSeatBest() {
      let best = null;
      try {
        const day = ((this.state || {}).scholar || {}).day || 0;
        const doors = (this.tableEarnedPaths() || []).filter(p => p && p.earned);
        const key = day + '|' + doors.map(p => p.id + ':' + this.tablePrice(p.id).open + ':' + this.tableDoorReads(p.id, (this.tableBranch(p.id) || {}).branch).filter(d => d.met).length).join(',');
        if (this._seatReachCache && this._seatReachCache.key === key) return this._seatReachCache.best;
        for (const p of doors) {
          const r = this.tableDoorReach(p.id);
          if (r && (best == null || r.margin > best.margin)) best = r;
        }
        this._seatReachCache = { key, best };
      } catch (e) { console.warn('tableSeatBest', e); }
      return best;
    },
    tableReadTick() {
      try {
        const pg = this.progState();
        if (!pg.tableWaiting || pg.tableDone) return;
        if (!this.winDayFloorOk || !this.winDayFloorOk()) return;
        if ((this.tableSeat() || {}).seat === 'none') return;
        const best = this.tableSeatBest();
        if (!best || !isFinite(best.margin)) return;
        const day = ((this.state || {}).scholar || {}).day || 0;
        const m = pg.tableReadMark;
        if (!m || best.margin > (m.best | 0)) pg.tableReadMark = { best: best.margin, day };
      } catch (e) { console.warn('tableReadTick', e); }
    },
    tableSeatRead() {
      try {
        const best = this.tableSeatBest();
        if (!best || !isFinite(best.margin)) return null;
        const hold = best.carries ? 'over' : 'short';
        const pg = this.progState();
        const m = pg.tableReadMark;
        const day = ((this.state || {}).scholar || {}).day || 0;
        let span = 7;
        try { span = this.overtimeInterval ? this.overtimeInterval() : 7; } catch (e) { console.warn('tableSeatRead interval', e); }
        const growing = !m || best.margin > (m.best | 0) || (day - (m.day | 0)) < span;
        const holdLine = hold === 'over' ? 'Today the table would hear you out.' : 'Today the table would not be moved.';
        const growLine = growing ? 'Your case is still growing.' : 'Your case has stopped growing; waiting only costs.';
        return { hold, growing, line: holdLine + ' ' + growLine };
      } catch (e) { console.warn('tableSeatRead', e); return null; }
    },
    // tablePreview(): the run as priced TODAY (recomputed live). null when
    // the table isn't available. ready = the seat can be taken now.
    tablePreview() {
      try {
        const pg = this.progState();
        if (!pg.tableWaiting || pg.tableDone) return null;
        const seat = this.tableSeat();
        if (seat.seat === 'none') return null;
        const doors = this.tableEarnedPaths().filter(p => p.earned).map(p => p.name);
        const day = ((this.state || {}).scholar || {}).day || 0;
        // nonexistent before day 90 — no preview, no button (no spoilers)
        if (!this.winDayFloorOk()) return null;
        // OVERTIME (2026-10-14): the live price shows the waiting cost.
        let ot = null;
        try { ot = this.overtimeStanding ? this.overtimeStanding() : null; } catch (e) { console.warn('tablePreview overtime', e); }
        const why = this.tableEntryBlock();
        // FULL-SEAT SHORTFALL (gap round 2026-11-02, item 2): the Haven
        // offer names the seat held, never what a full seat still wants.
        // The preview now carries that naming ('' when the full seat is
        // earned) so the Haven panel can show it where the seat is.
        let fullShort = null;
        try { fullShort = (typeof this.fullSeatShortfall === 'function') ? this.fullSeatShortfall(seat) : null; } catch (e) { fullShort = null; }
        // LADDER (leg 2, brief §b.7): the preview carries the ladder block
        // for the Haven panel (leg 3 renders it) — stage, counted points,
        // capped tracks, next rung, and the delivered capstone, if any.
        let ladder = null;
        try {
          if (typeof this.villageLadder === 'function') {
            const L = this.villageLadder() || {};
            ladder = {
              stage: (L.stage | 0) || 0, peakStage: (L.peakStage | 0) || 0,
              stageName: L.stageName || 'Unranked', counted: (L.counted | 0) || 0,
              nextThreshold: L.nextThreshold == null ? null : (L.nextThreshold | 0),
              nextStageName: L.nextStageName || '', shortfall: (L.shortfall | 0) || 0,
              capped: (L.capped || []).slice(), tracks: L.tracks || {}, countedTracks: L.countedTracks || {},
              capstone: (typeof this.ladderCapstoneDelivered === 'function') ? (this.ladderCapstoneDelivered() || null) : null,
              line: (typeof this.ladderLine === 'function') ? String(this.ladderLine() || '') : '',
            };
          }
        } catch (e) { ladder = null; }
        let read = null;
        try { read = this.tableSeatRead(); } catch (e) { console.warn('tablePreview read', e); }
        return { seat: seat.seat, doors, day, ready: !why, why, read: read ? read.line : '', overtime: ot ? ot.tier : 0, standingCost: ot ? ot.penalty : 0, losses: ot ? ot.losses : 0, key: !!pg.networkFallen, fullReady: !!(fullShort && fullShort.ready), fullShortfall: (fullShort && fullShort.line) || '', ladder };
      } catch (e) { console.warn('tablePreview', e); return null; }
    },
    // ============ THE SEAT-TAKER CHOICE (Steve 2026-10-26, item 495) ============
    // The player chooses WHO takes the seat — their own character, or
    // another villager — and plays the scenario out as that villager.
    // The choice point is the Haven seat button (tableOfferSeatTaker,
    // wired in app.js): it asks before anything locks. tableTakeSeat
    // keeps its old contract (sit at once, as the player character
    // unless a sitter was already chosen or is passed in), so debug
    // scenes, bot policies, and existing seat tests keep working.
    // What the choice does NOT do: it never picks a path, never starts
    // a challenge, never changes an earned path or a meter, and never
    // waives the seat's price. The seat still has to be earned
    // (tablePreview gates it, as before), and the challenge still has
    // to be played and can still be lost. A different sitter changes
    // whose story the beats tell — never whether the table is earned.
    // Eligibility: a living villager, present (not away), other than
    // the player character. Dead villagers never sit — the same
    // liveness rule as ascension (tableAscended). The player character
    // is always an option, and is the default when a sitting starts
    // without a choice (older flows, debug scenes, direct tableScene).
    // The choice locks for the sitting: once the doors are offered or
    // a challenge runs, the sitter cannot be swapped mid-sitting.
    // _doorVoiceOn: DOORVOICE default ON, =0 exact old transcript
    // (sim-doorvoice-a 2026-12-06; PRIZEORDER/TRUSTVOICE pattern).
    // Read at call time; browser (no process) = ON.
    _doorVoiceOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.DOORVOICE === '0'); }
      catch (e) { return true; }
    },
    // tableDoorVoiceLine(pathId): the sitter speaks at the door —
    // temperament and reason in first person, varied by
    // temperament+door, so two sittings don't read identical and a
    // succession seat-taker's reason is audible (sim-doorvoice-a;
    // doorperson findings: beats verbatim across seeds, temperament
    // unvoiced). Claims ONLY the sitter's temperament (read from
    // getPerson(seatTaker.id).personality, the record doorperson
    // read policy-side), the door walked, and that door's purpose —
    // never that it was the sitter's favourite or freely chosen, so
    // a strictly-highest or downgrade door still reads true.
    // Unknown temperament: door-only line, no temperament claim.
    // Deterministic: no RNG, no state, no meter numbers.
    // DOORVOICE=0 returns null (exact old). Rock-bottom assimilated
    // never reaches tableStartPath and stays unvoiced: no door was
    // chosen there, a reason line would be dishonest.
    tableDoorVoiceLine(pathId) {
      try {
        if (!this._doorVoiceOn()) return null;
        const OPENERS = {
          steady: "I'm steady, not flashy, and I mean to stay that way",
          bold: "Call it bold if you like; I don't do halfway",
          cautious: "I'm cautious \u2014 I checked the exits twice before I sat down",
          warm: "I'm warm by nature; names and faces are how I keep count",
          prickly: "I'm prickly, I know it, and I won't perform friendliness for the ring",
          restless: "I'm restless; sitting still in this light was never going to hold me",
          dry: "I'm dry about most things; somebody should say the plain part aloud",
          gentle: "I'm gentle with people, even here, especially here",
          intense: "I'm intense \u2014 whatever this costs, I won't do it halfway",
          withdrawn: "I'm withdrawn, present but elsewhere; crowds were never my instrument",
          anxious: "I'm anxious, I checked the perimeter twice, and I'm still here",
          sardonic: "I'm sardonic enough to say the quiet part out loud",
          earnest: "I'm earnest; I mean every word I'm about to spend",
          fidgety: "I'm fidgety \u2014 my hands want a job, not a pedestal",
          stoic: "I'm stoic; few words, weighed before they're spent",
          mischievous: "I'm mischievous, glint and all; usually harmless, not tonight",
        };
        const REASONS = {
          feared: 'because a shield nobody believes in protects no one',
          indispensable: 'because they need what we know, and need can be honest terms',
          beloved: 'because the village is the cast, and love earned in the open is hard to fake',
          witness: 'because somebody kept the list, and the list deserves a hearing',
          assimilated: 'because going inside with eyes open is still a way to carry us through',
          defiant: "because freedom priced plainly is still freedom, and I won't beg for it",
          relay: 'because the voice in the machine should be one of ours, remembering food and names',
        };
        if (!REASONS[pathId]) return null;
        const st = (typeof this.tableSeatTaker === 'function') ? this.tableSeatTaker() : null;
        let name = (st && st.name) || 'the Bearer';
        let temp = null;
        try {
          const person = (st && st.id && typeof this.getPerson === 'function') ? this.getPerson(st.id) : null;
          if (person && person.name) name = person.name;
          const t = person && person.personality && typeof person.personality.temperament === 'string'
            ? person.personality.temperament.toLowerCase() : null;
          if (t && OPENERS[t]) temp = t;
        } catch (e) {}
        const first = String(name).split(' ')[0] || 'the Bearer';
        const door = 'the ' + pathId + ' door';
        if (!temp) return `\u25c8 THE DOOR \u2014 ${first}: "I walk ${door} ${REASONS[pathId]}."`;
        return `\u25c8 THE DOOR \u2014 ${first}: "${OPENERS[temp]} \u2014 I walk ${door} ${REASONS[pathId]}."`;
      } catch (e) { return null; }
    },
    // _doorReactOn: DOORREACT default ON, =0 exact old transcript
    // (sim-doorreact-a 2026-12-06; DOORVOICE/TRUSTVOICE pattern).
    // Read at call time; browser (no process) = ON.
    _doorReactOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.DOORREACT === '0'); }
      catch (e) { return true; }
    },
    // tableDoorReactLine(pathId): ONE present living villager reacts
    // aloud to the door walked — the village that earned the seat is
    // not silent while one of its own walks it (sim-doorreact-a;
    // doorvoice residual: sitter speaks, nobody answers). Reactor =
    // tableSeatTakerOptions' presence rule (data.villagers, living,
    // not away) minus the sitter and minus the scholar (the player's
    // voice is never scripted). Claims ONLY the reactor's own
    // temperament (personality.temperament off the villager record —
    // direct read, no getPerson hydrate fallback, no state/RNG),
    // the sitter's first name (present, heard them speak), the door
    // walked, and the reactor's own feeling — never deeds, standing
    // numbers, or relationships. Pick is a deterministic FNV-1a hash
    // of sitter|door|day over the eligible pool, preferring readable
    // temperaments (the voice needs a person, not a blank); eligible
    // but none readable = door-only fallback, no temperament claim;
    // no eligible villager = null (honest silence). DOORREACT=0
    // returns null (exact old). Rock-bottom assimilated never reaches
    // tableStartPath and gets no reaction: no door was chosen there.
    tableDoorReactLine(pathId) {
      try {
        if (!this._doorReactOn()) return null;
        const OPENERS = {
          steady: "I'm steady, and still my hands shook",
          bold: "Call me bold — I held my breath anyway",
          cautious: "Cautious, me: I counted who was standing near",
          warm: "I'm warm; I wanted to reach out and didn't dare",
          prickly: "Prickly as ever, and I won't pretend this is nothing",
          restless: "Restless usually — I stood still for this",
          dry: "I'm dry about most things; no joke came",
          gentle: "Gentle as I am, I hope the ring is gentle back",
          intense: "Intense as I am, I felt it in my teeth",
          withdrawn: "Withdrawn, mostly; I came close enough to hear",
          anxious: "Anxious as I am, I watched every face twice",
          sardonic: "Sardonic as I am, I kept the clever line to myself",
          earnest: "Earnest as I am, my silence meant respect",
          fidgety: "Fidgety as I am, my hands finally went quiet",
          stoic: "Stoic as I am, I nodded once and meant it",
          mischievous: "Mischievous as I am, I didn't grin this time",
        };
        const FEELINGS = {
          feared: 'I felt safer and ashamed of feeling safer',
          indispensable: 'I heard need turn into terms we can live with',
          beloved: 'every face around me was suddenly evidence',
          witness: 'the list finally had somewhere to go',
          assimilated: 'I hoped going inside still leaves a way back',
          defiant: 'my spine remembered it was mine',
          relay: 'I listened for a human voice in the machine',
        };
        if (!FEELINGS[pathId]) return null;
        const st = (typeof this.tableSeatTaker === 'function') ? this.tableSeatTaker() : null;
        const sitterId = st && st.id;
        const away = ((this.state && this.state.village) || {}).away || {};
        const eligible = (this.data.villagers || []).filter(v =>
          v && v.id && v.id !== sitterId && v.id !== this.villagerId && !v.dead && !away[v.id]);
        if (!eligible.length) return null;
        const tempOf = v => {
          const t = v.personality && typeof v.personality.temperament === 'string'
            ? v.personality.temperament.toLowerCase() : null;
          return (t && OPENERS[t]) ? t : null;
        };
        const readable = eligible.filter(v => tempOf(v));
        const pool = readable.length ? readable : eligible;
        let day = 0;
        try { day = ((this.state.scholar || {}).day | 0); } catch (e) {}
        const key = String(sitterId || '') + '|' + pathId + '|' + day;
        let h = 0x811c9dc5;
        for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
        const reactor = pool[h % pool.length];
        const temp = tempOf(reactor);
        const rName = reactor.name || 'someone';
        let sitterName = (st && st.name) || 'the Bearer';
        try {
          const sv = (this.data.villagers || []).find(v => v.id === sitterId);
          if (sv && sv.name) sitterName = sv.name;
        } catch (e) {}
        const sFirst = String(sitterName).split(' ')[0] || 'the Bearer';
        const door = 'the ' + pathId + ' door';
        if (!temp) return `◈ AT THE DOOR — ${rName}: "${sFirst} walks ${door}, and ${FEELINGS[pathId]}."`;
        return `◈ AT THE DOOR — ${rName}: "${OPENERS[temp]} — ${sFirst} walks ${door}, and ${FEELINGS[pathId]}."`;
      } catch (e) { return null; }
    },
    // _doorBeatOn: DOORBEAT default ON, =0 exact old transcript
    // (sim-doorbeat-a 2026-12-06; DOORVOICE/DOORREACT pattern).
    // Read at call time; browser (no process) = ON.
    _doorBeatOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.DOORBEAT === '0'); }
      catch (e) { return true; }
    },
    // tableDoorBeatLine(pathId, beat, beatsTotal): the sitter speaks
    // in their own temperament at each beat of the door being walked
    // — beats after the DOORVOICE opener were template-identical for
    // every sitter (sim-doorbeat-a; doorvoice/doorreact residual).
    // Claims ONLY the sitter's temperament (getPerson record, as
    // doorvoice read it), the door walked, the beat position class
    // (first/middle/last/only from beat vs beatsTotal), and the
    // sitter's first name — never the choice about to be made,
    // deeds, meters, or that the door was favourite/freely chosen,
    // so a downgrade walk's beats still read true. Phrasing variant
    // is a deterministic FNV-1a hash of sitter|door|beat|day: no
    // RNG, no game state, no meter numbers. Unknown temperament:
    // door+position line, no temperament claim. Unknown door or
    // out-of-range beat: null (honest silence). DOORBEAT=0 returns
    // null (exact old). Dedupe lives in tableRunBeat (transient
    // voice bookkeeping, not saved): a beat re-rendered within the
    // same walk does not re-speak.
    tableDoorBeatLine(pathId, beat, beatsTotal) {
      try {
        if (!this._doorBeatOn()) return null;
        const CLAUSES = {
          steady: ["Steady is what I am, even with the ring watching", "I'm steady; my breathing stays where I put it"],
          bold: ["Bold, still; I don't shrink for an audience", "Call me bold; I meet the light head-on"],
          cautious: ["Cautious as ever, I weigh each word before it leaves", "I'm cautious, and caution is a kind of care here"],
          warm: ["Warm as I am, I keep thinking of faces back home", "I'm warm; I carry the village in with me"],
          prickly: ["Prickly, yes; I won't sand myself down for them", "I'm prickly and it keeps me honest in this light"],
          restless: ["Restless as I am, standing here costs me something", "I'm restless; stillness was never my gift"],
          dry: ["Dry as ever; somebody has to keep this plain", "I'm dry about ceremony; the words still count"],
          gentle: ["Gentle as I am, I won't harden for the ring", "I'm gentle, and gentleness is not surrender"],
          intense: ["Intense as I am, I feel every eye in the room", "I'm intense; halfway was never on offer"],
          withdrawn: ["Withdrawn as I am, I speak from my own quiet", "I'm withdrawn, present in the way I can be"],
          anxious: ["Anxious as I am, my heart is loud and I stay", "I'm anxious and still standing in the light"],
          sardonic: ["Sardonic as I am, I keep the joke sheathed", "I'm sardonic; even here, somebody should notice the absurd"],
          earnest: ["Earnest as I am, I mean it in front of everyone", "I'm earnest, no varnish, not tonight"],
          fidgety: ["Fidgety as I am, my hands look for work", "I'm fidgety; the stillness itches"],
          stoic: ["Stoic as I am, I spend words like water", "I'm stoic; what needs saying gets said"],
          mischievous: ["Mischievous as I am, I keep the glint leashed", "I'm mischievous, and even mischief can behave"],
        };
        const DOORS = {
          feared: 'asks what my fear is for',
          indispensable: 'asks what my knowing is worth',
          beloved: 'asks whether love can hold a room this size',
          witness: 'asks whether the list can stay honest',
          assimilated: 'asks what of me survives going inside',
          defiant: 'asks what my freedom costs out loud',
          relay: 'asks whether a human voice can live in the machine',
        };
        const POSITIONS = {
          first: ['and this is the first of these', 'and the first of these is mine to carry'],
          middle: ["and we're in the middle of it now", 'and the middle is where it gets honest'],
          last: ['and this is the last of these', 'and the last of these gets no rehearsal'],
          only: ['and this is the only one of these', 'and the only one of these is this'],
        };
        if (!DOORS[pathId]) return null;
        const total = beatsTotal | 0, idx = beat | 0;
        if (total < 1 || idx < 0 || idx >= total) return null;
        const pos = total === 1 ? 'only' : idx === 0 ? 'first' : idx === total - 1 ? 'last' : 'middle';
        const st = (typeof this.tableSeatTaker === 'function') ? this.tableSeatTaker() : null;
        let name = (st && st.name) || 'the Bearer';
        let temp = null;
        try {
          const person = (st && st.id && typeof this.getPerson === 'function') ? this.getPerson(st.id) : null;
          if (person && person.name) name = person.name;
          const t = person && person.personality && typeof person.personality.temperament === 'string'
            ? person.personality.temperament.toLowerCase() : null;
          if (t && CLAUSES[t]) temp = t;
        } catch (e) {}
        const first = String(name).split(' ')[0] || 'the Bearer';
        let day = 0;
        try { day = ((this.state.scholar || {}).day | 0); } catch (e) {}
        const key = String((st && st.id) || '') + '|' + pathId + '|' + idx + '|' + day;
        let h = 0x811c9dc5;
        for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
        const posClause = POSITIONS[pos][(h >>> 8) % 2];
        const doorClause = 'the ' + pathId + ' door ' + DOORS[pathId] + ', ' + posClause;
        if (!temp) return `◈ THE BEAT — ${first}: "The ${pathId} door ${DOORS[pathId]}, ${posClause}."`;
        return `◈ THE BEAT — ${first}: "${CLAUSES[temp][h % 2]} — ${doorClause}."`;
      } catch (e) { return null; }
    },
    // _doorFinalOn: DOORFINAL default ON, =0 exact old transcript
    // (sim-doorfinal-a 2026-12-06; DOORVOICE/DOORBEAT pattern).
    // Read at call time; browser (no process) = ON.
    _doorFinalOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.DOORFINAL === '0'); }
      catch (e) { return true; }
    },
    // tableDoorFinalLine(surface, pathId, beat, beatsTotal, choiceId):
    // the sitter answers the three remaining template surfaces of a
    // sitting — the door's opening line, each beat choice, the
    // finale prompt — in their own temperament, so a sitting reads
    // end-to-end as one person, not one person framed by three
    // templates (sim-doorfinal-a; doorbeat residual). The templates
    // in table-<door>.js are not rewritten; the sitter answers them
    // after they render. Claims ONLY the sitter's temperament
    // (getPerson record, as doorvoice read it), the door walked, the
    // surface moment (opening heard / choice made / finale live),
    // on choices the beat position class, and the sitter's first
    // name — never the choice's content, deeds, meters, standing,
    // branch, outcome, or that the door was favourite/freely
    // chosen, so downgrade and rock-bottom walks still read true.
    // Phrasing variant is a deterministic FNV-1a hash of
    // sitter|surface|door|beat|choice|day, variant bits from high
    // hash bits (doorbeat's low-bit pick alternated by beat parity):
    // no RNG, no game state, no meter numbers. Unknown temperament:
    // door+surface line, no temperament claim. Unknown door/surface
    // or out-of-range choice beat: null (honest silence).
    // DOORFINAL=0 returns null (exact old). Dedupe lives in
    // _doorFinalSay (transient voice bookkeeping, not saved).
    tableDoorFinalLine(surface, pathId, beat, beatsTotal, choiceId) {
      try {
        if (!this._doorFinalOn()) return null;
        const CLAUSES = {
          steady: ["Steady, that's me, even with trillions watching", "I'm steady; I don't borrow panic from a room"],
          bold: ["Bold is the word they'd use, and I won't argue", "Call me bold; I say it standing up"],
          cautious: ["Cautious, yes — I look twice and then I move", "I'm cautious, and I move anyway"],
          warm: ["Warm as I am, I think of who sent me here", "I'm warm; people are the point, even here"],
          prickly: ["Prickly, I know — softening was never the plan", "I'm prickly, and the ring can cope"],
          restless: ["Restless as I am, I want the next thing named", "I'm restless; waiting in light itches"],
          dry: ["Dry as ever, I'll keep the plain part plain", "I'm dry about grandeur; the facts still stand"],
          gentle: ["Gentle as I am, I won't perform hardness", "I'm gentle, and I can be firm without cruelty"],
          intense: ["Intense as I am, I feel the weight of every eye", "I'm intense; nothing here is small to me"],
          withdrawn: ["Withdrawn as I am, I speak because it matters", "I'm withdrawn, and my quiet is not absence"],
          anxious: ["Anxious as I am, I name it and keep standing", "I'm anxious, heart loud, feet planted"],
          sardonic: ["Sardonic as I am, I notice the theatre of it", "I'm sardonic, and still I mean what I say"],
          earnest: ["Earnest as I am, I won't hide behind a joke", "I'm earnest; plain words, meant fully"],
          fidgety: ["Fidgety as I am, my hands want honest work", "I'm fidgety, and I channel it into staying"],
          stoic: ["Stoic as I am, I let the silence do some work", "I'm stoic; few words, all of them mine"],
          mischievous: ["Mischievous as I am, I keep the grin in check", "I'm mischievous, and even I know this counts"],
        };
        const SURFACES = {
          open: {
            marker: 'THE OPENING',
            doors: {
              feared: "the feared door's opening is a threat read aloud; I heard it",
              indispensable: "the indispensable door's opening says need, plainly; I heard it",
              beloved: "the beloved door's opening is a chant with my village in it; I heard it",
              witness: "the witness door's opening puts the list on the table; I heard it",
              assimilated: "the assimilated door's opening offers comfort with teeth; I heard it",
              defiant: "the defiant door's opening prices freedom out loud; I heard it",
              relay: "the relay door's opening hums like a wire waiting; I heard it",
            },
          },
          choice: {
            marker: 'THE CHOICE',
            doors: {
              feared: 'the feared door takes that choice the way it takes everything, watching',
              indispensable: 'the indispensable door weighs that choice like a term in a contract',
              beloved: 'the beloved door carries that choice back to every watching face',
              witness: 'the witness door writes that choice into the list, ink still wet',
              assimilated: 'the assimilated door folds that choice into its comfort, softly',
              defiant: 'the defiant door hears that choice and recalculates',
              relay: 'the relay door routes that choice through wires that remember',
            },
          },
          final: {
            marker: 'THE FINALE',
            doors: {
              feared: "the feared door's finale is live, and nobody here is comfortable",
              indispensable: "the indispensable door's finale is live, and need is still need",
              beloved: "the beloved door's finale is live, and the chant is holding",
              witness: "the witness door's finale is live, and the list is still open",
              assimilated: "the assimilated door's finale is live, and comfort is still a trap with terms",
              defiant: "the defiant door's finale is live, and walking still has its price",
              relay: "the relay door's finale is live, and the machine is listening",
            },
          },
        };
        const POSITIONS = {
          first: ['and that was the first of these', 'with the first of these behind me'],
          middle: ['and that was the middle of these', 'with the middle of these under my feet'],
          last: ['and that was the last of these', 'with the last of these behind me'],
          only: ['and that was the only one of these', 'with the only one of these behind me'],
        };
        const surf = SURFACES[surface];
        if (!surf || !surf.doors[pathId]) return null;
        let posClause = null;
        if (surface === 'choice') {
          const total = beatsTotal | 0, idx = beat | 0;
          if (total < 1 || idx < 0 || idx >= total) return null;
          const pos = total === 1 ? 'only' : idx === 0 ? 'first' : idx === total - 1 ? 'last' : 'middle';
          posClause = pos;
        }
        const st = (typeof this.tableSeatTaker === 'function') ? this.tableSeatTaker() : null;
        let name = (st && st.name) || 'the Bearer';
        let temp = null;
        try {
          const person = (st && st.id && typeof this.getPerson === 'function') ? this.getPerson(st.id) : null;
          if (person && person.name) name = person.name;
          const t = person && person.personality && typeof person.personality.temperament === 'string'
            ? person.personality.temperament.toLowerCase() : null;
          if (t && CLAUSES[t]) temp = t;
        } catch (e) {}
        const first = String(name).split(' ')[0] || 'the Bearer';
        let day = 0;
        try { day = ((this.state.scholar || {}).day | 0); } catch (e) {}
        const key = String((st && st.id) || '') + '|' + surface + '|' + pathId + '|' +
          (surface === 'choice' ? (beat | 0) : '-') + '|' + String(choiceId || '') + '|' + day;
        let h = 0x811c9dc5;
        for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
        // Finalizer mix: decorrelate variant bits from key suffixes
        // (surface/beat) so one sitting does not lock to one phrasing.
        h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad) >>> 0; h ^= h >>> 15;
        let doorClause = surf.doors[pathId];
        if (surface === 'choice') doorClause += ', ' + POSITIONS[posClause][(h >>> 7) % 2];
        if (!temp) return `◈ ${surf.marker} — ${first}: "${doorClause.charAt(0).toUpperCase() + doorClause.slice(1)}."`;
        return `◈ ${surf.marker} — ${first}: "${CLAUSES[temp][(h >>> 13) % 2]} — ${doorClause}."`;
      } catch (e) { return null; }
    },
    // _doorFinalSay(surface, pathId, beat, beatsTotal, choiceId):
    // render one DOORFINAL line with transient dedupe (not saved,
    // no outcome effect; reload mid-sitting may re-voice once).
    // Open/final key includes weakened, so a downgrade re-walk
    // speaks again while a re-render of the same walk does not;
    // choice key includes choiceId, so revisiting a beat and
    // choosing differently speaks again. Voice only.
    _doorFinalSay(surface, pathId, beat, beatsTotal, choiceId) {
      try {
        if (!this._doorFinalOn()) return;
        const st = (typeof this.tableSeatTaker === 'function') ? this.tableSeatTaker() : null;
        let day = 0, weakened = 0;
        try { day = ((this.state.scholar || {}).day | 0); } catch (e) {}
        try { weakened = (this.tableState().weakened | 0); } catch (e) {}
        const key = surface === 'choice'
          ? 'choice|' + String((st && st.id) || '') + '|' + pathId + '|' + (beat | 0) + '|' + String(choiceId || '') + '|' + day
          : surface + '|' + String((st && st.id) || '') + '|' + pathId + '|' + day + '|' + weakened;
        this._doorFinalVoiced = this._doorFinalVoiced || {};
        if (this._doorFinalVoiced[key]) return;
        const line = this.tableDoorFinalLine(surface, pathId, beat, beatsTotal, choiceId);
        if (line) { this._doorFinalVoiced[key] = 1; this.say(line); }
      } catch (e) {}
    },
    tableSeatTaker() {
      try {
        const T = this.tableState();
        const st = T && T.seatTaker;
        if (st && st.id) return { id: st.id, name: st.name || 'someone', self: !!st.self };
      } catch (e) {}
      try {
        const me = (this.data.villagers || []).find(v => v.id === this.villagerId) || {};
        return { id: this.villagerId, name: me.name || 'the Bearer', self: true };
      } catch (e) { return { id: this.villagerId, name: 'the Bearer', self: true }; }
    },
    tableSeatTakerOptions() {
      const out = [];
      try {
        // The self option is always the player character — build it
        // directly so the list is stable while a choice is being made,
        // even when a sitter was already recorded for this sitting.
        const bearer = (this.data.villagers || []).find(v => v.id === this.villagerId) || {};
        out.push({ id: 'self', name: bearer.name || 'the Bearer', self: true, score: null, notes: [] });
        const away = ((this.state.village || {}).away) || {};
        for (const v of (this.data.villagers || [])) {
          if (!v || !v.id || v.id === this.villagerId || v.dead || away[v.id]) continue;
          let sc = { score: 0, notes: [], name: v.name || 'someone' };
          try { if (typeof this.villagerAscensionScore === 'function') sc = this.villagerAscensionScore(v.id); } catch (e) {}
          out.push({ id: v.id, name: sc.name || v.name || 'someone', self: false, score: sc.score | 0, notes: sc.notes || [] });
        }
      } catch (e) {}
      return out;
    },
    tableChooseSeatTaker(id) {
      try {
        const T = this.tableState();
        const pg = this.progState();
        const lockedPhases = ['paths', 'challenge', 'finals', 'downgrade', 'conscript', 'demand-price'];
        if ((pg && pg.tableDone) || (T && lockedPhases.indexOf(T.phase) >= 0)) {
          return { ok: false, msg: 'The seat is already taken — the sitter cannot be changed mid-sitting.' };
        }
        if (!id || id === 'self' || id === this.villagerId) {
          const bearer = (this.data.villagers || []).find(v => v.id === this.villagerId) || {};
          T.seatTaker = { id: this.villagerId, name: bearer.name || 'the Bearer', self: true };
          try { this.save(); } catch (e) {}
          return { ok: true, msg: '' };
        }
        const opt = this.tableSeatTakerOptions().find(o => o.id === id && !o.self);
        if (!opt) return { ok: false, msg: 'That villager cannot take the seat.' };
        T.seatTaker = { id: opt.id, name: opt.name, self: false };
        try { this.save(); } catch (e) {}
        return { ok: true, msg: '' };
      } catch (e) { return { ok: false, msg: 'The seat-taker choice could not be recorded.' }; }
    },
    // tableOfferSeatTaker(): the Haven seat button's entry. Same gates
    // as tableTakeSeat (preview + entry block), then the choice sheet
    // instead of the sitting. Returns choosingSeat when the sheet is up.
    tableOfferSeatTaker() {
      const pv = this.tablePreview();
      if (!pv) return { ok: false, msg: '' };
      const why = this.tableEntryBlock();
      if (why) return { ok: false, msg: why };
      if (!pv.ready) return { ok: false, msg: pv.why };
      const T = this.tableState();
      T.phase = 'seat-taker';
      const opts = this.tableSeatTakerOptions();
      const lines = opts.map(o => {
        if (o.self) return `<p><b>${this.escHtml(o.name)}</b> — sit yourself, as today.</p>`;
        const standing = (o.notes && o.notes.length) ? this.escHtml(o.notes.join('; ')) : 'a villager, unascended';
        return `<p><b>${this.escHtml(o.name)}</b> — ${standing}.</p>`;
      }).join('');
      const prompt = `<p>The ring of pale light. The too-many-angled faces. The trillions of eyes.</p>` +
        `<p>Before the table sits, one choice is yours alone: <b>who takes the seat?</b> The case is the village's either way — but the voice at the ring, and the story the beats tell, will be theirs.</p>` + lines;
      const options = opts.map(o => ({ id: 'seat:' + o.id, label: o.self ? 'Sit yourself.' : `Send ${o.name} to the seat.` }));
      this.tablePrompt(prompt, options, 'the Table');
      try { this.save(); } catch (e) {}
      return { ok: true, choosingSeat: true, msg: '' };
    },
    // tableTakeSeat(): the player sits — this locks the seat (tableScene);
    // tableStartPath locks the branch. With a sitter id passed (or one
    // already chosen through the seat-taker sheet), the sitting plays
    // as that sitter; without one it sits as the player character, as
    // it always has.
    tableTakeSeat(sitterId) {
      const pv = this.tablePreview();
      if (!pv) return { ok: false, msg: '' };
      const why = this.tableEntryBlock();
      if (why) return { ok: false, msg: why };
      if (!pv.ready) return { ok: false, msg: pv.why };
      if (sitterId != null) {
        const r = this.tableChooseSeatTaker(sitterId);
        if (!r.ok) return r;
      }
      this.tableScene();
      const committed = !!this.progState().tableDone;
      return { ok: committed, msg: committed ? '' : 'Your seat could not be taken. Your case is still being priced.' };
    },

    // tableOfferPaths: path selection modal. Earned paths are choices;
    // unearned paths are shown priced (never hidden).
    tableOfferPaths(promptLine) {
      const T = this.tableState();
      T.phase = 'paths';
      const paths = this.tableEarnedPaths();
      const earned = paths.filter(p => p.earned);
      const lines = paths.map(p => `<p><b>${p.earned ? '◈' : '◇'} ${this.escHtml(p.name)}</b> — ${this.escHtml(p.why)}${p.earned && p.strength ? ` <i>(${this.tableStandingWords(p.strength)})</i>` : ''}${p.earned ? this.escHtml(this.tableDoorLine(p.id)) : ''}</p>`).join('');
      const prompt = `<p>The ring of pale light. The too-many-angled faces. The trillions of eyes.</p>` +
        `<p>${this.escHtml(promptLine || 'Choose your door.')}</p>` + lines;
      const options = earned.map(p => ({ id: 'path:' + p.id, label: `Walk the path of ${p.name}` }));
      this.tablePrompt(prompt, options, 'the Table');
      try { this.save(); } catch (e) {}
    },
    escHtml(t) {
      return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    },

    // ============ CHALLENGE RUNNER ============
    // chooseTableOption stays the single UI entry point (app.js calls it).
    // It routes by table phase: paths → start path; challenge → beat
    // choice; finals → resolve; downgrade → pick a lesser path.
    chooseTableOption(id) {
      const T = this.tableState();
      try {
        if (!id) return null;
        // SEAT-TAKER CHOICE (Steve 2026-10-26, item 495): choosing a
        // sitter sets WHO sits and nothing else — the table is still in
        // its no-path-chosen state afterwards, and only the player's
        // door pick below can start a path. A villager can never start
        // a path through this entry point: seat ids are not path ids,
        // and no code path here maps a sitter to a path.
        if (id.indexOf('seat:') === 0 && T.phase === 'seat-taker') {
          const r = this.tableChooseSeatTaker(id.slice(5));
          if (r && r.ok) { this.tableScene(); return null; }
          if (r && r.msg) this.say(r.msg);
          this.tableOfferSeatTaker();
          return null;
        }
        if (id.indexOf('path:') === 0 && T.phase === 'paths') { this.tableStartPath(id.slice(5)); return null; }
        if (id.indexOf('downgrade:') === 0 && T.phase === 'downgrade') { this.tableDowngradePick(id.slice(10)); return null; }
        if (T.phase === 'challenge') { this.tableChoose(id); return null; }
        if (T.phase === 'finals') { this.tableResolveFinal(id); return null; }
        // PODS WEIGHT: the demand's price choice.
        if (T.phase === 'demand-price' && id.indexOf('demandprice:') === 0) { this.tableResolveDemandPrice(id.slice(12)); return null; }
        // PODS WEIGHT: dark conscript answer — then the challenge resumes.
        if (T.phase === 'conscript' && id.indexOf('conscript:') === 0) {
          try { if (typeof this.podConscriptAnswer === 'function') this.podConscriptAnswer(id === 'conscript:yes'); } catch (e) {}
          T.phase = 'challenge'; T.beat = 0;
          const def2 = pathDef(T.path);
          if (def2) this.tableRunBeat(0);
          try { this.save(); } catch (e) {}
          return null;
        }
      } catch (e) {}
      return null;
    },

    tableStartPath(pathId) {
      const def = pathDef(pathId);
      if (!def) return;
      const T = this.tableState();
      const branch = this.tableBranch(pathId);
      T.path = pathId; T.phase = 'challenge'; T.beat = 0;
      T.meters = {}; T.branch = branch.branch; T.branchNotes = branch.notes;
      T.weakened = T.weakened | 0;
      T.abils = []; T.abilMods = {};
      // GRADIENT (2026-10-11): the relay path runs on its leaning band —
      // light / grey / dark — instead of the binary signals.branch. The
      // grey middle is an honest ending color, not a coin flip.
      if (pathId === 'relay' && branch.band) { T.branch = branch.band; T.band = branch.band; }
      try { if (this.endingKeyEnter) this.endingKeyEnter(pathId, T.branch); } catch (e) { console.warn('table ending key door', e); }
      // DOORVOICE (sim-doorvoice-a): the sitter speaks — temperament
      // and reason, first person — before the door's grants/openLine.
      // Voice only: no state, no RNG; DOORVOICE=0 = exact old.
      try { const _dv = this.tableDoorVoiceLine(pathId); if (_dv) this.say(_dv); } catch (e) {}
      // DOORREACT (sim-doorreact-a): one present villager answers —
      // temperament + feeling, truthful-only claims. Voice only: no
      // state, no RNG; DOORREACT=0 = exact old; no eligible = silence.
      try { const _dr = this.tableDoorReactLine(pathId); if (_dr) this.say(_dr); } catch (e) {}
      // Path abilities: mostly shared + several branch-unique. Granted
      // aloud at the door; grant effects are immediate and honest.
      const ab = def.abilities || {};
      const grantList = (list) => (list || []).forEach(a => {
        T.abils.push(a.id);
        // Don't re-announce what the bearer's hands already hold (2026-10-11):
        // a relay-path walker claimed the office to qualify, so the door
        // grants echo. Check BEFORE granting (the grant itself sets unlocked).
        // Still registered in T.abils — just said once.
        let already = false;
        try { already = !!(a.id && typeof this.relayHas === 'function' && this.relayHas(a.id)); } catch (e3) {}
        try {
          const e = (typeof a.grant === 'function') ? a.grant.call(this, T) : a.grant;
          for (const k of Object.keys(e || {})) {
            if (k === 'abilMods') Object.assign(T.abilMods, e.abilMods);
            else if (k !== 'grounding' && k !== 'sysBond') T.meters[k] = (T.meters[k] | 0) + (e[k] | 0);
          }
        } catch (e2) {}
        this.say(already ? `◈ ABILITY — ${a.name}: already in your hands.` : `◈ ABILITY — ${a.name}: ${a.desc}`);
      });
      // The pragmatist's door gift (2026-10-11): a grey-band relay walker
      // gets whichever hand is forward — a gradient read at the door, not
      // a lock. Acts can still open the other track through the gradient
      // gates in relayUnlockCheck.
      let branchAbils = ab[T.branch] || ab.light;
      if (T.path === 'relay' && T.branch === 'grey') {
        const rl = (typeof this.relayLean === 'function') ? this.relayLean() : 0;
        branchAbils = rl > 0 ? ab.light : rl < 0 ? ab.dark : [];
      }
      grantList(ab.shared); grantList(branchAbils);
      // THE TABLE PRICES THE RUN (2026-11-14): the door opens at what the
      // run earned, said aloud, and names the bar it closes on.
      // Only the door the bearer CHOSE is priced and barred. A smaller door
      // taken after a loss is the table's own offer: it resolves on the
      // path's old rules (its limits and its build stake still fail it).
      T.readsUsed = []; T.opening = null;
      if (!(T.failedDoors || []).length) try {
        const price = this.tablePrice(pathId);
        T.opening = { path: pathId, open: price.open, terms: price.terms.map(t => ({ fact: t.fact, have: t.have, n: t.n })) };
        const bar0 = this.tableBar(T);
        if (bar0) {
          T.meters[bar0.main] = (T.meters[bar0.main] | 0) + price.open;
          const b0 = { main: bar0.main, have: T.meters[bar0.main] | 0, bar: bar0.bar };
          this.say(`◈ THE TABLE PRICES THE RUN — ${price.line}. As you open, ${b0.have >= b0.bar ? `the ${b0.main} already holds what the table wants` : this.tableShortWords(b0, true)} before the last choice.`);
        } else T.opening = null;
      } catch (e) { console.warn('table price at the door', e); T.opening = null; }
      else this.say('The smaller door has no bar left to clear. The table has already taken what it wanted from you tonight.');
      const seat = this.tableSeat();
      // The show component: televised in the path's genre.
      this.tableLiveWrap(def.showLive);
      this.say(`◈ ${def.name.toUpperCase()} — ${def.openLine}`);
      // DOORFINAL (sim-doorfinal-a): the sitter answers the opening
      // line in temperament. Voice only; DOORFINAL=0 = exact old.
      try { this._doorFinalSay('open', pathId); } catch (e) {}
      if (branch.notes.length) {
        const noteStr = branch.notes.join('; ');
        // GREY (journey-endgame r5 2026-10-12): the relay path resolves on
        // the leaning band, not the binary ledger branch — a grey-band walker
        // hearing "the light road is open" / "the dark road is open" is
        // misvoiced. The middle gets its own road.
        // DARK (journey-endgame r43 2026-10-23): the r5 patch only covered
        // grey — a dark-band relay walker with a light ledger (protected >
        // killed, food shared, promises kept) still heard "the light road is
        // open" while walking the dark merge (seed 85012). The GRADIENT law
        // says the ledger-read line voices the BAND for relay: middle for
        // grey, the band itself otherwise.
        let road = branch.branch;
        try { if (pathId === 'relay') road = T.band === 'grey' ? 'middle' : (T.band || branch.branch); } catch (e) {}
        this.say(`The table has read your ledger. ${noteStr.charAt(0).toUpperCase() + noteStr.slice(1)}. The ${road} road is open.`);
      }
      try { this.metaNoteTable && this.metaNoteTable(pathId); } catch (e) {}
      // PODS WEIGHT — DARK CONSCRIPT (2026-10-11, KIN canon): feared-dark
      // (domination) and relay-dark (the instrument) get the offer before
      // the challenge beats. A standalone beat; the challenge waits.
      try {
        const darkConscriptPaths = { feared: 1, relay: 1 };
        const isDark = (T.branch === 'dark') || (pathId === 'relay' && (T.band === 'dark' || (typeof this.relayLean === 'function' && this.relayLean() < 0)));
        if (darkConscriptPaths[pathId] && isDark && typeof this.podConscriptOffer === 'function') {
          const already = (typeof this.podHistory === 'function') ? this.podHistory().some(h => h.kind === 'conscript-offered' || h.kind === 'conscript-accepted') : false;
          const kidsHome = (typeof this.podKidsReturned === 'function') ? this.podKidsReturned() : false;
          if (!already && !kidsHome && (Game.state.scholar || {}).day > 7) {
            T.phase = 'conscript';
            this.podConscriptOffer(pathId);
            this.tablePrompt(
              `<p>The System waits. The pods wait. The mourners — somewhere below the light — have gone very still.</p>`,
              [
                { id: 'conscript:yes', label: 'Take them. (An army. Instruments. Say it plainly.)' },
                { id: 'conscript:no', label: 'Refuse. (Even here. Even now.)' },
              ],
              'the Table'
            );
            try { this.save(); } catch (e) {}
            return;
          }
        }
      } catch (e) {}
      this.tableRunBeat();
      try { this.save(); } catch (e) {}
    },

    // tableRunBeat: render the current beat as a modal choice.
    tableRunBeat() {
      const T = this.tableState();
      const def = pathDef(T.path);
      if (!def || !def.beats || !def.beats[T.beat]) { this.tableFail('the challenge lost its thread'); return; }
      const beat = def.beats[T.beat];
      // DOORBEAT (sim-doorbeat-a): the sitter speaks in temperament
      // at each beat, before the beat prompt renders. Voice only:
      // no state/RNG; DOORBEAT=0 = exact old. Transient dedupe
      // (not saved): a beat re-rendered within the same walk —
      // beloved callback goto, modal re-render — does not re-speak.
      try {
        const _st = (typeof this.tableSeatTaker === 'function') ? this.tableSeatTaker() : null;
        let _day = 0;
        try { _day = ((this.state.scholar || {}).day | 0); } catch (e2) {}
        const _key = String((_st && _st.id) || '') + '|' + T.path + '|' + (T.beat | 0) + '|' + _day;
        this._doorBeatVoiced = this._doorBeatVoiced || {};
        if (!this._doorBeatVoiced[_key]) {
          const _db = this.tableDoorBeatLine(T.path, T.beat, def.beats.length);
          if (_db) { this._doorBeatVoiced[_key] = 1; this.say(_db); }
        }
      } catch (e) {}
      let lines = [];
      try { lines = (typeof beat.say === 'function' ? beat.say.call(this, T) : beat.say) || []; } catch (e) {}
      // THE TABLE PLAYS THE BUILD (Steve 2026-10-14, "Both, linked"): one
      // beat per path reads the ending key — its line names what you are.
      let build = null;
      try { build = this.tableBuildBeat ? this.tableBuildBeat(T) : null; } catch (e) { console.warn('table build line', e); }
      const stakes = this.tableStakesLine(T);
      const prompt = lines.map(l => `<p>${this.escHtml(l)}</p>`).join('') +
        (build && build.line ? `<p><b>◈ YOUR BUILD</b> — ${this.escHtml(build.line)}</p>` : '') +
        (beat.meterLine ? `<p><i>${this.escHtml(typeof beat.meterLine === 'function' ? beat.meterLine.call(this, T) : beat.meterLine)}</i></p>` : '') +
        (stakes ? `<p><b>◈ ${this.escHtml(stakes)}</b></p>` : '');
      const chList = this.tableBeatChoices(beat, T);
      const options = chList.map(c => (c.met == null ? { id: 'beat:' + c.id, label: c.label } : { id: 'beat:' + c.id, label: c.label, met: c.met }));
      this.tablePrompt(prompt, options, def.name);
    },
    // tableBeatChoices: the beat's own choices, plus the build-aware option
    // on the beat that plays the build (data: src/data/table-beats.json).
    // The build option always carries the path's stake: losable for every
    // build, light or dark (Steve 2026-10-14).
    tableBeatChoices(beat, T) {
      let list = (typeof beat.choices === 'function') ? beat.choices.call(this, T) : (beat.choices || []);
      try {
        const b = this.tableBuildBeat ? this.tableBuildBeat(T) : null;
        if (b && b.choices && b.choices.length) list = list.concat(b.choices);
      } catch (e) { console.warn('table build choices', e); }
      const reads = this._tableReadChoices(T);
      if (reads.length) list = list.concat(reads);
      return list;
    },

    tableChoose(id) {
      const T = this.tableState();
      const def = pathDef(T.path);
      if (!def) return;
      const beatId = (id.indexOf('beat:') === 0) ? id.slice(5) : id;
      const beat = (def.beats || [])[T.beat];
      if (!beat) return;
      const chList = this.tableBeatChoices(beat, T);
      const choice = chList.find(c => c.id === beatId);
      if (!choice) return;
      // Apply meter/effect deltas. Ability mods (e.g. oathbound halves
      // horror gains) apply to positive gains only. Copy first: choice
      // effects may be the path def's SHARED objects (plain literals, or
      // wrappers like curdleCheck/turnCheck that return their `extra`) —
      // mutating them corrupts the def for every later walk in the session
      // (2026-10-11: oathbound permanently rewrote kill's horror 2->1).
      T.meters = T.meters || {};
      let eff = (typeof choice.effects === 'function' ? choice.effects.call(this, T) : choice.effects) || {};
      eff = Object.assign({}, eff);
      if (T.abilMods) {
        for (const k of Object.keys(eff)) {
          if (eff[k] > 0 && T.abilMods[k + 'Mult']) eff[k] = Math.max(0, Math.floor(eff[k] * T.abilMods[k + 'Mult']));
        }
      }
      for (const k of Object.keys(eff)) {
        if (k === 'grounding') { this.addGrounding(eff[k], 'the table'); continue; }
        if (k === 'sysBond') { this.addSysBond(eff[k]); continue; }
        T.meters[k] = (T.meters[k] | 0) + (eff[k] | 0);
      }
      // Meter floors (e.g. standing-o: genuine love can't crater).
      if (T.meterFloors) for (const k of Object.keys(T.meterFloors)) {
        if ((T.meters[k] | 0) < T.meterFloors[k]) T.meters[k] = T.meterFloors[k];
      }
      // A failed choice narrates its failure, not its success (2026-10-11):
      // the fail check runs BEFORE the choice's say, so a stalled price
      // never claims "you name someone" and then "there is no one to name".
      if (eff.fail) { this.tableFail(eff.fail); return; }
      if (choice.say) {
        const ls = typeof choice.say === 'function' ? choice.say.call(this, T) : choice.say;
        (Array.isArray(ls) ? ls : [ls]).forEach(l => this.say(l));
      }
      // DOORFINAL (sim-doorfinal-a): the sitter answers the choice
      // in temperament (failed choices returned above, silent).
      // Voice only; DOORFINAL=0 = exact old.
      try { this._doorFinalSay('choice', T.path, T.beat, (def.beats || []).length, choice.id); } catch (e) {}
      // Trial by combat (feared path): the challenge pauses — the fight is
      // real, on the grid, right now. tbEnd resumes the table.
      if (eff.trial && typeof this.tableTrialByCombat === 'function') { this.tableTrialByCombat(); return; }
      if (choice.stay) { this.tableRunBeat(); try { this.save(); } catch (e) { console.warn('table save', e); } return; }
      if (eff.goto != null) { T.beat = eff.goto; }
      else T.beat = (T.beat | 0) + 1;
      if (T.beat >= (def.beats || []).length) { this.tableClose(); return; }
      this.tableRunBeat();
      try { this.save(); } catch (e) {}
    },

    // ============ FAILURE: downgrade, never wipe ============
    // A failed challenge resolves the story — a lesser frame, tribute
    // paid, people lost — never a run deletion. The table offers the
    // remaining earned paths, weakened. The player picks.
    // TABLE WALK LOG (Lead 2026-12-18, for w5's goal dark-side-tempts: both
    // the light and the dark walk must be losable). One entry per sitting
    // that ended: who sat (the bearer or the seat taker), the road they
    // walked it on (tracks.js roadOf, by cause), the door, and how it ended.
    tableWalkEnded(outcome) {
      const T = this.tableState();
      if (!T || !T.path || T.walkLogged) return null;
      T.walkLogged = true;
      const who = (T.seatTaker && T.seatTaker.id) || this.villagerId || null;
      const e = {
        who, road: this.roadOf ? this.roadOf(who) : 'light', path: T.path, outcome: String(outcome || 'ended'),
        day: ((this.state.scholar || {}).day) || 0, seat: T.seat || null, branch: T.branch || null,
      };
      (this.state.tableWalks = this.state.tableWalks || []).push(e);
      try { this.tele('table_walk', e); } catch (err) { console.warn('table walk tele', err); }
      return e;
    },
    tableWalkLog() {
      return ((this.state && this.state.tableWalks) || []).map(e => Object.assign({}, e));
    },
    tableFail(reason) {
      const T = this.tableState();
      const def = pathDef(T.path);
      const failDef = (def && def.failure) || {};
      T.phase = 'downgrade';
      T.weakened = (T.weakened | 0) + 1;
      // DOWNGRADE CYCLE-BREAKER (journey-endgame r15 2026-10-17): a failed
      // door is spent — the table never re-offers a door you already failed,
      // so a run that fails every door resolves at rock-bottom instead of
      // cycling the same doors forever. (TABLE.md law 4: failure RESOLVES
      // the story, never deletes the run.) Failed doors reset per sitting
      // (tableScene).
      const failed = T.failedDoors || (T.failedDoors = []);
      if (T.path && failed.indexOf(T.path) < 0) failed.push(T.path);
      // What the table said, kept for the ending and for telemetry.
      (T.fails = T.fails || []).push({ path: T.path || null, beat: T.beat | 0, reason: String(reason || '') });
      this.say(`◈ THE TABLE FALTERS — ${reason}. ${(failDef.beat) || 'The ring dims.'}`);
      const remaining = this.tableEarnedPaths().filter(p => p.earned && failed.indexOf(p.id) < 0);
      if (!remaining.length) {
        // No path left: the honest rock-bottom — Assimilated on the
        // table's terms, or the walk with nothing. The story still ends.
        // (Guarded: in production all seven paths register, so a missing
        // assimilated def means the test rig is thin — end plainly rather
        // than stranding the challenge.)
        this.say('No doors remain open. The table makes its final offer: comfort, on its terms — or the long walk with empty hands.');
        // A failed Assimilated walk is already the rock bottom (losable since
        // 2026-10-14, Steve: "they can't lose their scenario no matter what
        // path" was a defect): it ends plainly instead of looping back in.
        // (Cycle-breaker: an already-failed Assimilated is not re-offered.)
        const ad = (T.path === 'assimilated' || failed.indexOf('assimilated') >= 0) ? null : pathDef('assimilated');
        if (ad) {
          T.path = 'assimilated'; T.phase = 'challenge'; T.beat = 0; T.meters = {};
          try { if (this.endingKeyEnter) this.endingKeyEnter('assimilated', T.branch); } catch (e) { console.warn('table ending key rock-bottom', e); }
          this.say(`◈ ${ad.name.toUpperCase()} — ${ad.openLine}`);
          // DOORFINAL (sim-doorfinal-a): rock-bottom opening answered
          // in temperament (temperament+door claims stay true here).
          try { this._doorFinalSay('open', 'assimilated'); } catch (e) {}
          this.tableRunBeat();
        } else {
          this.say('You take the comfort. It is gentle. It is a trap. It is an ending — the story resolves, which is more than the void offered.');
          if (!this.winDayFloorOk()) { this.winDayFloorDefer(T); return; }
          this.tableSettle(T, true);
          try { this.wipe(); } catch (e) {}
        }
        try { this.save(); } catch (e) {}
        return;
      }
      const lines = remaining.map(p => `<p><b>◇ ${this.escHtml(p.name)}</b> — weakened terms (${this.tableStandingWords(Math.max(5, (p.strength | 0) - 25 * T.weakened))})</p>`).join('');
      this.tablePrompt(
        `<p>The faces confer. The offer changes.</p><p>${this.escHtml(failDef.offerLine || 'The table does not punish failure with death. It punishes it with smaller doors.')}</p>` + lines,
        remaining.map(p => ({ id: 'downgrade:' + p.id, label: `Take the weakened path of ${p.name}` })),
        'the Table'
      );
      try { this.save(); } catch (e) {}
    },
    tableDowngradePick(pathId) {
      const def = pathDef(pathId);
      if (!def) return;
      const T = this.tableState();
      this.say(`You take the smaller door. It is still a door.`);
      this.tableStartPath(pathId);
      try { this.save(); } catch (e) {}
    },

    // ============ FINALS ============
    tableFinals() {
      const T = this.tableState();
      const def = pathDef(T.path);
      if (!def) return;
      T.phase = 'finals';
      const branch = T.branch || 'light';
      const finals = (def.finals && (def.finals[branch] || def.finals.light)) || [];
      this.say(`◈ ${def.name.toUpperCase()} — the last choice is yours, and it's live.`);
      // DOORFINAL (sim-doorfinal-a): the sitter answers the finale
      // prompt in temperament. Voice only; DOORFINAL=0 = exact old.
      try { this._doorFinalSay('final', T.path); } catch (e) {}
      const finalOpts = finals.map(f => ({ id: 'final:' + f.id, label: f.label }));
      // PODS WEIGHT (2026-10-11, KIN canon "a weight, not a meter"): the prize
      // of the good path is replaced by a DEMAND — history determines what
      // is possible. A championed run can demand the pods opened, but the
      // table always charges. Never on dark branches.
      try {
        if (branch === 'light' && typeof this.podDemandAvailable === 'function' && this.podDemandAvailable()) {
          finalOpts.push({ id: 'final:poddemand', label: 'Demand the pods opened. (The table will charge.)' });
        }
      } catch (e) {}
      // THE HOSTS (the key, 2026-10-14): with the Network off the air,
      // every path — light or dark — gets the best human ending as its
      // last choice. The path's own challenge already ran (still losable).
      try {
        if (this.progState().networkFallen) finalOpts.push({ id: 'final:hosts', label: branch === 'dark' ? 'THE HOSTS — take the broadcaster\'s chair. Bring the Taken home.' : 'THE HOSTS — set the table. Bring the Taken home.' });
      } catch (e) { console.warn('table hosts option', e); }
      this.tablePrompt(
        `<p>The ring holds its light. Trillions of eyes. Now — the last choice is yours, and it's live:</p>`,
        finalOpts,
        def.name
      );
      try { this.save(); } catch (e) {}
    },
    tableResolveFinal(id) {
      const T = this.tableState();
      const def = pathDef(T.path);
      if (!def) return;
      const fid = (id.indexOf('final:') === 0) ? id.slice(6) : id;
      const branch = T.branch || 'light';
      const finals = (def.finals && (def.finals[branch] || def.finals.light)) || [];
      let fin = finals.find(f => f.id === fid);
      // PODS WEIGHT: the demand is a synthetic final with a price choice —
      // the table always charges. Route to the price prompt, not the outcome.
      if (!fin && fid === 'poddemand' && typeof this.podDemandAvailable === 'function' && this.podDemandAvailable()) {
        T.phase = 'demand-price';
        this.say('◈ THE DEMAND — you name it aloud: the pods. Opened. Every one. The ring goes very still. Then the System, almost respectful: "Ooh. The BIG ask. ...Alright. Everything costs. PICK your price."');
        this.tablePrompt(
          `<p>The table will open the pods. But the table always charges. Pick your price:</p>`,
          [
            // The food price says what it takes and what it leaves Haven,
            // before the press (pods.js podTributeOffer); none on an empty shelf.
            (() => { let t = null; try { t = this.podTributeOffer ? this.podTributeOffer() : null; } catch (e) { console.warn('[table] tribute offer', e); } return t ? { id: 'demandprice:tribute', label: t.label, sub: t.sub } : null; })(),
            { id: 'demandprice:favor', label: 'Pay in debt — two favors owed to the System, terms unspecified.' },
            { id: 'demandprice:standing', label: 'Pay in leverage — your bargaining strength, spent openly.' },
          ].filter(Boolean),
          'the Table'
        );
        try { this.save(); } catch (e) {}
        return;
      }
      if (!fin && fid === 'hosts' && this.progState().networkFallen) { this.tableResolveHosts(def, branch); return; }
      fin = fin || finals[0];
      if (!fin) return;
      const s = this.state.scholar, pg = this.progState();
      this.say(`◈ ${def.name.toUpperCase()} — "${fin.label}"`);
      const outcome = typeof fin.outcome === 'function' ? fin.outcome.call(this, T) : fin.outcome;
      const endingLines = this.tableEndingLines(fin.id, outcome);
      // Retain exactly what resolved; the final screen must not reroll or
      // reconstruct the outcome from a later build or a truncated log.
      T.resolution = { title: def.name, finalId: fin.id, label: fin.label, lines: endingLines.slice() };
      endingLines.forEach(l => this.say(l));
      // MUSIC (Steve 2026-10-12): endings get their bed — warm or cold.
      try { this.music('scenario', branch === 'dark' ? 'ending-dark' : 'ending-light'); } catch (e) {}
      // Epilogue: hero, facilitator, or outshone — credited honestly.
      this.tableEpilogue(def, branch, fin);
      try { this.recordMoment(`Haven's table path: ${def.name} (${branch}), choice: ${fin.label}.`); } catch (e) {}
      try { this.recordLegend({ outcome: 'table', frame: T.path, choice: fin.label }); } catch (e) {}
      try { this.metaNoteTableChoice && this.metaNoteTableChoice(T.path, fin.id); } catch (e) {}
      s.tableChoices = null;
      if (!this.winDayFloorOk()) { this.winDayFloorDefer(T); return; }
      // RESOLVED: tableSettle clears the waiting flag (post-win readers must
      // not treat a finished table as still sitting) and records whether
      // the chosen door was won or a smaller one taken.
      this.tableSettle(T);
      try { this.wipe(); } catch (e) {}
      try { this.save(); } catch (e) {}
    },

    // tableEndingLines(fid, outcome): ENDINGS BY BUILD (Steve 2026-10-14:
    // "Each playstyle and godhood path, moral choice version should have its
    // own ending."). The most specific authored ending for the locked key
    // (src/data/table-endings.json) may replace this final's outcome and adds
    // its closing lines; with nothing authored, the path's own light/dark
    // outcome stands. Which text resolved is noted for telemetry.
    tableEndingLines(fid, outcome) {
      const T = this.tableState();
      let lines = Array.isArray(outcome) ? outcome.slice() : (outcome ? [outcome] : []);
      try {
        const end = this.tableEndingFor ? this.tableEndingFor(T.path, T.branch || 'light', fid) : null;
        if (this.tableEndingNote) this.tableEndingNote(end);
        if (end) {
          if (end.outcome && end.outcome.length) lines = end.outcome.slice();
          if (end.title) lines.push(`◈ ${end.title}`);
          lines = lines.concat(end.lines || []);
        }
      } catch (e) { console.warn('table ending lines', e); }
      return lines;
    },

    // ============ THE HOSTS — the key's ending (2026-10-14) ============
    // evidence/2026-10-14/draft-abilities-skills-endgame-key.md "THE HOSTS":
    // every other ending is a bargain inside the System's frame; here the
    // pricer is dead. Humanity hosts a dinner at the Table (food is
    // humanity's superpower; the galaxy forgot food), and the Taken come
    // home to it: the adults taken on day zero, the pod sleepers among them.
    // Light = "An Open Table", dark = "The New Network". Each path flavors
    // the dinner with one line.
    tableHostsLines(pathId, branch) {
      const flavor = {
        feared: 'They eat because they don\'t dare refuse.',
        indispensable: 'No contract. You hand them a recipe.',
        beloved: 'The most-watched dinner in history, and nobody broadcasts it.',
        witness: 'The judges sit as guests at your table.',
        defiant: 'You paid nothing. They came anyway.',
        storm: 'Every fire you ever set against another is at the table, and for once nobody is burning.',
        assimilated: 'The ones who absorbed you get absorbed back, through the stomach.',
        relay: 'The switchboard goes silent. You speak in person.',
      };
      const lines = [];
      lines.push('◈ THE HOSTS — the ring of pale light has no cameras left. You don\'t arrive as a contestant. You arrive as the one who ended the show, and you set the table.');
      lines.push('You cook. Haven carries the pots in. Things with too many angles lift a spoon for the first time in their history, and eat. ' + (flavor[pathId] || ''));
      const cast = this.castTakingMourners ? this.castTakingMourners(2) : [];
      const first = (id) => { try { return this.displayName(id).split(' ')[0]; } catch (e) { return 'someone'; } };
      lines.push('Then the doors at the edge of the light open. The Taken walk in: the half of the adults gone since day zero, the sleepers from the pods among them, still blinking. The show was the only thing holding them. The show is over.');
      for (const m of cast) {
        const kin = ((m.kin && m.kin.name) || 'them').split(' ')[0];
        lines.push(`${first(m.id)} sees ${kin} across the table, and the dinner stops, and nobody minds.`);
      }
      // YOUR OWN (keepsakes.js keepsakeTakenKin, 2026-11-14): the people the
      // bearer's keepsakes belong to come home by name — the thread home,
      // closed. Only keepsakes whose memory has opened (L1+) speak: an
      // unopened one never told you whose it was.
      try {
        const mine = (typeof this.keepsakeTakenKin === 'function') ? this.keepsakeTakenKin().filter(k => k.level >= 1) : [];
        for (const k of mine.sort((a, b) => b.bond - a.bond).slice(0, 2)) {
          lines.push(`And ${k.name}. Your ${k.relation}. You have had the ${k.itemName} against your skin since the Scattering; you put it in their hand, and it is only a thing again. It did its work.`);
        }
      } catch (e) { console.warn('[table] hosts keepsake kin', e); }
      if (branch === 'dark') {
        lines.push('THE NEW NETWORK — you take the broadcaster\'s chair. The Taken come home, but the cameras turn around: the galaxy is your audience now, and it eats what humans feed it. You became the thing you killed. You like the view.');
      } else {
        lines.push('AN OPEN TABLE — you feed them, and teach them that hunger is a gift. The Taken walk home through a galaxy that has started to cook. Humanity isn\'t on the menu or the schedule. It sits at the head of the table.');
      }
      return lines;
    },
    tableResolveHosts(def, branch) {
      const T = this.tableState();
      const s = this.state.scholar;
      const endingLines = this.tableHostsLines(T.path, branch).concat(this.tableEndingLines('hosts', []));
      T.resolution = { title: 'THE HOSTS', finalId: 'hosts', label: branch === 'dark' ? 'The New Network' : 'An Open Table', lines: endingLines.slice() };
      endingLines.forEach(l => this.say(l));
      try { this.music('scenario', branch === 'dark' ? 'ending-dark' : 'ending-light'); } catch (e) { console.warn('hosts music', e); }
      try { const v = this.state.village || {}; v.kidsReturned = true; v.takenReturned = true; } catch (e) { console.warn('hosts village', e); }
      try { if (this.podRemember) this.podRemember('taken-home', { via: 'network' }); } catch (e) { console.warn('hosts pods', e); }
      const label = branch === 'dark' ? 'THE HOSTS: The New Network' : 'THE HOSTS: An Open Table';
      this.tableEpilogue(def, branch, { id: 'hosts', label });
      try { this.recordMoment(`Haven's table path: ${def.name} (${branch}), choice: ${label}. The Taken came home.`); } catch (e) { console.warn('hosts moment', e); }
      try { this.recordLegend({ outcome: 'table', frame: T.path, choice: label, key: 'network' }); } catch (e) { console.warn('hosts legend', e); }
      try { this.metaNoteTableChoice && this.metaNoteTableChoice(T.path, 'hosts'); } catch (e) { console.warn('hosts meta', e); }
      T.final = 'hosts';
      s.tableChoices = null;
      if (!this.winDayFloorOk()) { this.winDayFloorDefer(T); return; }
      // RESOLVED: tableSettle clears the waiting flag (post-win readers must
      // not treat a finished table as still sitting) and records whether
      // the chosen door was won or a smaller one taken.
      this.tableSettle(T);
      try { this.wipe(); } catch (e) { console.warn('hosts wipe', e); }
      try { this.save(); } catch (e) { console.warn('hosts save', e); }
    },

    // tableResolveDemandPrice: the table charges, the pods open, then the
    // normal epilogue (which will NOT sting — you paid).
    tableResolveDemandPrice(price) {
      const T = this.tableState();
      const def = pathDef(T.path);
      const priceLine = `◈ THE PRICE — "${price}." The table nods. The System rubs its hands.`;
      this.say(priceLine);
      const lines = (typeof this.podDemandCost === 'function') ? this.podDemandCost(price) : [];
      const costLines = Array.isArray(lines) ? lines : [lines];
      costLines.forEach(l => this.say(l));
      const closingLines = this.tableEndingLines('poddemand', []);
      closingLines.forEach(l => this.say(l));
      T.resolution = { title: 'THE PODS OPEN', finalId: 'poddemand', label: 'Demanded the pods opened.', lines: [priceLine].concat(costLines, closingLines) };
      if (def) this.tableEpilogue(def, T.branch || 'light', { id: 'poddemand', label: 'Demanded the pods opened.' });
      try { this.recordMoment(`Haven's table path: ${(def || {}).name} (${T.branch}), choice: demanded the pods opened (paid ${price}).`); } catch (e) {}
      try { this.recordLegend({ outcome: 'table', frame: T.path, choice: 'demanded the pods opened' }); } catch (e) {}
      const s = this.state.scholar;
      s.tableChoices = null;
      if (!this.winDayFloorOk()) { this.winDayFloorDefer(T); return; }
      // RESOLVED: tableSettle clears the waiting flag (post-win readers must
      // not treat a finished table as still sitting) and records whether
      // the chosen door was won or a smaller one taken.
      this.tableSettle(T);
      try { this.wipe(); } catch (e) {}
      try { this.save(); } catch (e) {}
    },

    // ============ SLEEPERS IN STASIS (2026-10-11, KIN canon; adults only 2026-12-16, Q33) ============
    // The Taking took half the adults at the Scattering, day zero; some of
    // them sleep in stasis pods. Adults only: there are no children in the
    // world (Steve 2026-11-20). The pods are a WEIGHT, not a prize
    // ("a weight, not a meter", Steve 2026-10-11): history determines what
    // is possible at the table. kidsBackEligible (ledger gate) is RETIRED —
    // see pods.js podDemandAvailable() / podOversightEpilogue().
    // castTakingMourners(n): real villagers with Taking-marked kin, the
    // kin of pod sleepers first. Never phantoms.
    castTakingMourners(n) {
      try {
        const mourners = (typeof this.villagersMourningTaken === 'function') ? this.villagersMourningTaken() : [];
        const isPodKin = (k) => /niece|nephew/i.test((k && k.relation) || '');
        const scored = mourners.map(id => {
          const kin = (typeof this.takenKinOf === 'function') ? (this.takenKinOf(id) || []) : [];
          return { id, kin: kin.find(isPodKin) || kin[0] || null };
        }).filter(s => s.kin);
        scored.sort((a, b) => (isPodKin(b.kin) ? 1 : 0) - (isPodKin(a.kin) ? 1 : 0));
        return scored.slice(0, n || 2);
      } catch (e) { return []; }
    },
    kidsBackOutcome(T) {
      const lines = [];
      const full = (T.path === 'beloved'); // centerpiece on Beloved-light; lesser elsewhere
      const cast = this.castTakingMourners(full ? 3 : 1);
      const first = (id) => { try { return this.displayName(id).split(' ')[0]; } catch (e) { return 'someone'; } };
      const promises = ((this.state.village || {}).takenPromises) || {};
      lines.push('The ring goes quiet. Even the System stops smiling — for exactly one second. Then: "OH! Oh oh oh! The REUNION episode! LIVE! PODS OPENING! CAMERAS ON THE SLEEPERS!"');
      lines.push('Somewhere below, light spills out of rows of pods. Figures sit up, blinking, and say names into the light. The galaxy holds its breath — trillions of beings who never missed anyone watch people remember how.');
      for (const m of cast) {
        const name = first(m.id);
        const kinFirst = (m.kin.name || 'the sleeper').split(' ')[0];
        const kept = promises[m.id];
        lines.push(`${name} pushes through the crowd — and stops. "${kinFirst}?" Then the running. The crying. The kind of crying that has no sound at first.${kept ? ` You asked the System, all those weeks ago. You kept your word. ${name} looks at you over ${kinFirst}'s shoulder, and doesn't need to say it.` : ''}`);
      }
      if (!cast.length) {
        lines.push('The village surges forward as one — every sleeper claimed by shouting, laughing family. Nobody is left standing alone by an empty pod.');
      }
      lines.push('The System, bright as ever: "The rest of the Taken? Oh! Them! They\'re... elsewhere! Still! Don\'t worry! NEXT SEGMENT!" Nobody believes it. Everybody lets it pass. Today is not for that question.');
      if (full) {
        lines.push('The pods are empty. The village is loud. Somewhere in the control room, a producer is weeping into nutrient paste, and the ratings don\'t matter, and that\'s how you know it worked. You got all the sleepers back. All of them.');
      } else {
        lines.push('The pods are empty. It happened fast — a segment, not a saga. But the sleepers are home, and the village will tell the long version for years.');
      }
      try { this.state.village.kidsReturned = true; } catch (e) {}
      try { this.recordMoment('The stasis pods opened. All the sleepers came home.'); } catch (e) { console.warn('[table] recordMoment', e); }
      return lines;
    },

    // ============ NPC ASCENSION + FACILITATION ============
    // Competent villagers can ascend — even several in one village;
    // ascensions stack bargaining power. Facilitation is a chosen play
    // (teach, hand them the relay, shield them) with an architect's
    // payoff. Passive players get honestly outshone in the epilogue.
    villagerAscensionScore(vid) {
      try {
        const v = (this.data.villagers || []).find(x => x.id === vid);
        if (!v) return { score: 0, notes: [] };
        let score = 0; const notes = [];
        // System abilities held (count of the 6-slot kits).
        const abils = (v.abilities || []).length;
        if (abils > 0) { score += abils * 8; notes.push(`${abils} System abilities`); }
        // Knowledge breadth: the REAL villager knowledge model (convo rebuild
        // 2026-10-11): in-run learning (v.taught — fireside, fieldwork,
        // player-taught) + background familiarity. (journey-endgame r7
        // 2026-10-13: this used to read v.knowledgeBreadth/v.taughtPlants,
        // which no game system ever writes — the component was unreachable
        // in real play. Legacy fields kept as fallback.)
        const _vv = this.state.village || {};
        const _taught = ((_vv.taught || {})[vid] || []).length;
        const _fam = ((_vv.familiar || {})[vid] || []).length;
        let kb = _taught + _fam;
        if (!kb) kb = (v.knowledgeBreadth | 0) || (((v.taughtPlants || []).length) || 0);
        if (kb > 0) { score += Math.min(20, kb); notes.push('taught and teaching'); }
        // Fights survived / contests: notability as the honest proxy.
        const not = (typeof this.notabilityWeight === 'function') ? this.notabilityWeight(vid) : 0;
        if (not > 0) { score += Math.min(20, not | 0); notes.push('the cameras know their name'); }
        // Boldness: personality traits on the person record.
        const traits = v.traits || v.personality || {};
        const bold = /bold|daring|reckless|ambitious/i.test(JSON.stringify(traits));
        if (bold) { score += 10; notes.push('bold'); }
        // Trust standing: the village would follow them.
        const trust = ((this.state.village || {}).trust || {})[vid] | 0;
        if (trust >= 30) { score += 10; notes.push('the village trusts them'); }
        // Relay held: the instrument's current hands.
        try {
          const sw = (typeof this.switchboard === 'function') ? this.switchboard() : null;
          if (sw && sw.holderId === vid) { score += 15; notes.push('holds the relay'); }
        } catch (e) {}
        return { score, notes, name: v.name || 'someone' };
      } catch (e) { return { score: 0, notes: [] }; }
    },
    // tableFacilitate(kind, vid): the chosen facilitation play.
    // kinds: 'teach' (knowledge transfer — real, via existing teaching),
    // 'relay' (hand them the relay office), 'shield' (the village
    // prioritizes their safety). Tracked for the architect's credit.
    tableFacilitate(kind, vid) {
      try {
        if (kind === 'teach') {
          const v = this.state.village || {}, person = this.getPerson && this.getPerson(vid);
          if (vid === this.villagerId || !(v.roster || []).includes(vid) || !person || person.dead || (v.away || {})[vid]) {
            this.say('There is no living villager here to receive that lesson.'); return false;
          }
        }
        const T = this.tableState();
        T.facilitated = T.facilitated || {};
        const f = T.facilitated[vid] || { acts: [] };
        if (kind !== 'teach') {
          if (f.acts.indexOf(kind) < 0) f.acts.push(kind);
          T.facilitated[vid] = f;
        }
        const sc = this.villagerAscensionScore(vid);
        // Said as the bearer knows them (displayName), never a name not yet
        // learned (world lane 2026-12-28: the play loop's back rows said "A
        // person, maybe 20s" and the line under them her full name).
        try { if (this.displayName) sc.name = this.displayName(vid); } catch (e) { console.warn('[grounding] facilitate name', e); }
        if (kind === 'relay' && typeof this.appointSwitchboard === 'function') {
          this.appointSwitchboard(vid);
        }
        if (kind === 'shield') {
          const v = this.state.village || {};
          v.shielded = v.shielded || {};
          v.shielded[vid] = true;
          this.say(`${sc.name} is shielded now — the village's fights will spend others first. Protection is a kind of authorship.`);
        }
        if (kind === 'teach') {
          // REAL knowledge transfer (journey-endgame r7 2026-10-13): the
          // villager learns the plants the Bearer actually knows — the same
          // stores the conversation teach path writes (taught + taughtByPlayer),
          // so the lesson feeds their ascension score honestly.
          let _taughtN = 0;
          try {
            const _vv = this.state.village || {};
            for (const p of (this.data.plants || [])) {
              if (_taughtN >= 12) break;
              const pid = p.id;
              if (!this.plantKnown || !this.plantKnown(pid)) continue;
              if (this.plantKnownBy && this.plantKnownBy(vid, pid, _vv)) continue;
              if (!this.villagerLearnsPlant || !this.plantKnownBy) continue;
              this.villagerLearnsPlant(vid, pid, 'player-taught');
              if (!this.plantKnownBy(vid, pid, _vv)) continue;
              _vv.taughtByPlayer = _vv.taughtByPlayer || {};
              const lst = _vv.taughtByPlayer[vid] = _vv.taughtByPlayer[vid] || [];
              if (lst.indexOf(pid) === -1) lst.push(pid);
              _taughtN++;
            }
          } catch (e) { console.warn('[grounding] Table teaching', e); }
          if (!_taughtN) { this.say(`${sc.name} already knows the lessons you can offer. No new lesson changes hands.`); return false; }
          if (f.acts.indexOf(kind) < 0) f.acts.push(kind);
          T.facilitated[vid] = f;
          this.say(`You teach ${sc.name} ${_taughtN} green thing${_taughtN > 1 ? 's' : ''}, name by name. Knowledge is the one gift that multiplies in the giving.`);
          this.addGrounding(2, 'teaching', this.villagerId, { save: false });
        }
        try { this.save(); } catch (e) { console.warn('[grounding] Table facilitation', e); }
      } catch (e) { console.warn('[grounding] Table facilitation', e); }
    },
    // tableAscended: villagers whose ascension score clears the bar at the
    // table. Each ascension stacks bargaining power (+path strength) and
    // gets one beat of pantheon politics. DEAD VILLAGERS ARE NOT ELIGIBLE
    // (sim-outshone-liveness 2026-10-20): the dead flag is set on the
    // SHARED data.villagers records at death, and the epilogue names the
    // ascendant as the present-tense god ("The god is someone else") — a
    // dead villager cannot be that, nor price the audit's standing.
    tableAscended(bar) {
      const out = [];
      try {
        const b = bar == null ? 45 : bar;
        for (const v of (this.data.villagers || [])) {
          if (!v || v.id === this.villagerId || v.dead) continue;
          const sc = this.villagerAscensionScore(v.id);
          if (sc.score >= b) out.push({ vid: v.id, name: sc.name, score: sc.score, notes: sc.notes });
        }
      } catch (e) {}
      return out;
    },

    // ============ EPILOGUE ============
    // The ending follows the village's story; the player authors it as
    // hero, facilitator, or footnote — credited honestly.
    tableEpilogue(def, branch, fin) {
      try {
        const T = this.tableState();
        const asc = this.tableAscended();
        const fac = T.facilitated || {};
        const facIds = Object.keys(fac);
        const facAscended = asc.filter(a => fac[a.vid]);
        const unbacked = asc.filter(a => !fac[a.vid]);
        // SEAT-TAKER VOICE (journey-endgame r138): the win coda names the
        // one who walked the scenario. A villager sitter played the walk,
        // so the walk-out line is theirs (with their pronouns) — the
        // bearer-named line misattributes their sitting. A self-sitter
        // keeps the current bearer: after a trial death the mantle has
        // passed, and the new bearer <redacted> the one who walks out.
        const _st = (T && T.seatTaker) || null;
        const _meId = (_st && !_st.self && _st.id) ? _st.id : this.villagerId;
        const me = ((_st && !_st.self && _st.name) || ((this.data.villagers || []).find(v => v.id === _meId) || {}).name) || 'the Bearer';
        if (facAscended.length) {
          const names = facAscended.map(a => a.name).join(' and ');
          this.say(`◈ THE ARCHITECT — ${names} ascended through doors you built: ${facAscended.map(a => (fac[a.vid].acts || []).join(', ')).join('; ')}. The galaxy will remember the god's name. The village will remember who built the door. Both are true. Neither is small.`);
        } else if (unbacked.length) {
          const names = unbacked.map(a => a.name).join(' and ');
          this.say(`◈ OUTSHONE — ${names} did what you would not: acted, boldly, while there was still time. The village thrives. The god is someone else. The record notes, kindly and accurately, that you watched. It stings exactly as much as it should.`);
        }
        // THE PANTHEON (win-path lever 2026-10-11): was dead code — the old
        // else-if chain made "asc.length > 1" unreachable here (asc partitions
        // exactly into facAscended + unbacked, so reaching the third branch
        // meant asc was empty). docs/TABLE.md: "the pantheon's politics get
        // one beat" whenever multiple villagers ascend — it fires alongside
        // the architect/outshone beat, not instead of it.
        if (asc.length > 1) {
          const names = asc.map(a => a.name).join(' and ');
          this.say(`◈ THE PANTHEON — ${names} ascended together, and gods, it turns out, have politics. They argue about you the way the living argue about weather. Mostly, they agree: the village comes first. Mostly.`);
        }
        if (!asc.length && !facIds.length) {
          // PRONOUN HONESTY (journey-endgame r5 2026-10-12): the coda names
          // the Bearer, so it should use their pronouns — not default
          // they/them. Villagers carry gender from nameGender ('m'/'f'/null;
          // null = unfamiliar, strangers' pronouns aren't assumed).
          // r138: the pronouns follow the sitter (see _meId above), not
          // always the bearer.
          let pro = 'they';
          try {
            const mv = (this.data.villagers || []).find(v => v.id === _meId) || {};
            pro = mv.gender === 'm' ? 'he' : mv.gender === 'f' ? 'she' : 'they';
          } catch (e) {}
          // OBJECT CASE (journey-endgame r41 2026-10-22): the beloved coda
          // puts the pronoun after a preposition ("behind he") — needs the
          // object form, not the subject form.
          const proObj = pro === 'he' ? 'him' : pro === 'she' ? 'her' : 'them';
          // WIN CODAS (sim-wincoda 2026-10-19, findings backlog: verbatim
          // repetition, theater class). The win coda was IDENTICAL across all
          // five walked paths — now each walked path gets its own coda keyed
          // on the live table-state path (T.path), written in the System's
          // register: alien, twisted, genuinely trying; joyous RPG overlay.
          // The coda site sits in the shared epilogue, so it fires for ALL
          // seven paths — witness and indispensable get codas too. Unknown
          // path → the original line, preserved verbatim. Text only: zero
          // RNG draws, the RNG stream cannot move.
          const winCodas = {
            feared: `◈ ${me} walks out of the light alone, which is how ${pro} walked in — and the galaxy, which came to watch a monster, leaves afraid of the right things. The fear is a shield now, held over a village that trusts the hand that holds it.`,
            indispensable: `◈ ${me} walks out of the light alone, which is how ${pro} walked in — but the table keeps the contract ${pro} priced, because the galaxy still needs what ${pro} taught it. The village endures, and this time the table owes the village.`,
            beloved: `◈ ${me} walks out of the light alone, which is how ${pro} walked in — and the audience, which came to be entertained, leaves humming the village's name. The village endures, loved and unbeholden, and the lights stay warm behind ${proObj}.`,
            witness: `◈ ${me} walks out of the light alone, which is how ${pro} walked in — with every charge read aloud and answered, the ledger closed and clean. The village endures, and the record stands: what was hidden is hidden no more.`,
            assimilated: `◈ ${me} does not walk out of the light — ${pro} went inside carrying the truth, and the light, unsteadily, has begun to carry it back. The village endures, with a Trojan horse in the walls of heaven.`,
            defiant: `◈ ${me} walks out of the light alone, which is how ${pro} walked in — and keeps walking, because ${pro} paid every price and said no twice. The village endures, poorer, unowned, free: the long shot of small figures leaving the light is the highest-rated thing the galaxy ever saw.`,
            storm: `◈ ${me} walks out of the light alone, which is how ${pro} walked in — and behind ${proObj} the region is smoke and new green, ungoverned by anyone who ever wanted to govern it. The village endures, at the eye of a storm it made and kept.`,
            relay: `◈ ${me} reached into the light and the light reached back — person and machine, two caretakers, holding the channel open between them both ways. The village endures, and the conversation does not end.`,
          };
          this.say(winCodas[T.path] || `◈ ${me} walks out of the light alone, which is how ${pro} walked in. The village endures. That was always the story.`);
        }
        // Ascensions stack bargaining power — said aloud in the audit, priced
        // into every path's standing (tableEarnedPaths); the epilogue
        // confirms the terms held through the challenge.
        if (asc.length) this.say(`The terms held — the table had priced the village, ascension${asc.length > 1 ? 's' : ''} and all, and the village paid in full.`);
        // PODS WEIGHT (2026-10-11, KIN canon): the history is read here.
        // Shrugged runs curdle (the oversight); jackpot losses are carried.
        // WIN-DAY-FLOOR DEFERRAL (journey-endgame r11 2026-10-14): the finale
        // can resolve before day 90 — the epilogue then frames the ending as
        // written, not yet won, so it never claims a win the table hasn't
        // granted (the deferral beat follows with the table's own words).
        try {
          const deferred = (typeof this.winDayFloorOk === 'function') && !this.winDayFloorOk();
          if (typeof this.podJackpotLossEpilogue === 'function') this.podJackpotLossEpilogue();
          if (typeof this.podOversightEpilogue === 'function') this.podOversightEpilogue(deferred ? { deferred: true } : null);
        } catch (e) {}
      } catch (e) {}
    },

    // ============ UI THEME HOOK ============
    // tableTheme: the System UI reskins per path as integration deepens.
    // Same verbs, different games. Stored on pg.table.theme for app.js;
    // the full app.js reskin is follow-up UI work — this is the contract.
    tableTheme() {
      try {
        const T = this.tableState();
        const themes = {
          feared: 'threat-display', beloved: 'broadcast-studio', witness: 'case-file',
          indispensable: 'treaty-desk', assimilated: 'clearance', defiant: 'static', relay: 'dialogue', storm: 'storm-map',
        };
        const theme = {
          key: themes[T.path] || 'none',
          path: T.path || null, branch: T.branch || null,
          stage: (typeof this.integrationStage === 'function') ? this.integrationStage() : 0,
          groundingTier: this.groundingTier(),
        };
        T.theme = theme;
        return theme;
      } catch (e) { return { key: 'none' }; }
    },
  };

  Object.assign(Game, methods);
})();
