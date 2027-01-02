// @ontology
// system: membership
// description: Village membership. Joining, leaving, exile status.
// provides:
//   - isMember(vid)
//   - mshipState()
//   - memberBenefits(vid)
//   - awayMembers()
//   - acceptApplication(app)
//   - refuseApplication(app)
//   - lettersWaitOut(day) -> a letter asking to join waits fireWaitDays from the evening the player could first have read it at Haven (heard), then the silence is taken as a refusal at a refusal's cost, through refuseApplication with its words muted, one line said only if the player is at Haven; an applicant dead or whose village is gone costs nothing (agent decision, the lead's, 2026-12-26)
//   - letterGone(app) -> 'here'|'unknown'|null: the applicant is at Haven already, or dead or their village gone (which Haven has no word of), or neither
//   - genApplicant()
//   - judgeApplication(app)
//   - applicationFoodWords(fs) -> the card's food line from the real stores (foodSupports(1)): whether the day carries one more and the nights the stores hold with them in; "can't feed" on every no (w10 2026-12-24)
//   - considerApplications()
//   - applicationAsks(app) -> what a request to join puts to you: its cause, the card's reasons and the home's state (the join log's record); applicationHeld(app) -> true while a refused person (or the same ask from their village) has nothing new in their own life since they last asked (w13 r5; w10 2026-12-25)
//   - applicantLife(app) -> what is true for the one asking when they ask: their reason, their home's stores (ok/short/famine), the trouble they feel, a partner at Haven or dead, their own people at Haven, their trade, and the card's food and roof answers; applicantChanges(prev, now, scope) -> what changed for them since (a new reason, home worse, a new or different trouble, a partner gone to Haven or buried, word from one of their own at Haven, or Haven's food or roof turning over when that is what stood in the way at the no and word of it has reached their village since: someone from Haven at their fire, havenWordReaches); havenWordReaches(ovId) -> the village hears how Haven stands (can feed one more, has room), on a visit to its fire; applicantSinceWords(app, keys) -> the card's words for it (w10 2026-12-25)
//   - havenDecisionsWaiting(), havenPointerTick() -> what waits in the Haven card, and the one-time line saying where to answer (2026-11-19)
//   - leaverLands(vid) -> village id | 'road' | null: someone whose own goal was escape, a day past Haven's watch, is gone for good through the leave rule (sense review 2026-12-17 #6)
//   - newcomerExpectedDaily(p) -> what a newcomer would bring home a day on arriving, by the residents' reader (villagerExpectedDaily at 0 days settled); foodSupports(n, who) counts it (w10 2026-12-25)
//   - havenDrawWithMore(extra) -> the evening header's draw with the newcomers' need added; the card's nights held and the reserve it keeps are both over it
//   - applicantDeed(villageId, kind, opts) -> people moved: a deed Haven did to that village (fed, feast, defended, helped, trade; raid, plunder, begRefused, turnedAway) moves each adult's resolve once by migration.json apply.deeds x restless, good toward Haven and bad away (w10 2026-12-25)
//   - villageShort(ov) -> true when a neighbour not in famine holds under one day's food a head in its own stores (the shortage push, w10 2026-12-25)
//   - migrantSources(), villageGrowthTick(), migrantFrom(prefId), takeMigrant(villageId, name, opts), migrantDrawn(), migrantLands(person, how, destId), takeCaptives(villageId), carryOff(villageId, n), migrationDaily(), villageWarlike(ov), familyArrivalTick(), collapseMergeTick(), havenFailing(), havenRecovered(), foldHostCan(ov), foldOfferStands(pf), foldOfferTick(), answerFoldOffer(how) — people are finite and moving is not cooperative (Steve 2026-11-17)
//   - villageTroubleFor(ov, p) -> {kind, ...facts} | null: the trouble at home this person feels today: Haven-made disorder and a monster or raid crisis touch everyone; a succession's losers, the bereaved and those who walked out in a split feel their village's own crisis, the winners and bystanders do not; for roads.json plunder.disarrayDays from its start (w10 2026-12-24)
//   - villageKnowsHavenByContact(ovId) -> true only when the village met Haven at its fire or swore a bond (lore visit/link), never by hearsay or broadcast
//   - joinLogNote(app, fields), joinLogRequest(app, via): state.joinLog, one entry per request to join, for the probes only (never read by game code): day, via, arch, cause, trouble, village, stores kcal and nights, pantry days shown, the card's food words, hard season, then answer, answerDay, arriveDay, arriveFailed, rosterId, leftDay, leftHow (w10 2026-12-24, names agreed with w14)
//   - tallySource(kind, src, n) -> counts the tribute Haven gained, by source: state.sourceTally.tribute (kcal); joins are counted by the join log (joinLogNote), not here (w10 2026-12-25)
//   - debateIntake(app)
//   - rejoinMembership()
//   - severMembership(vid)
//   - housingCap()
//   - buildShelter()
//   - foodSupports(n)
//   - growthStatus()
//   - regionalStanding(village)
//   - villageStandingOf(villageId)
//   - formAlliance(villageId)
//   - allianceBlock(villageId) -> {ok, gate, why}: the one rule an understanding is proposed or refused on (the fire list reads it)
//   - proposeAlliance(villageId)
//   - isAllied(aId, bId)
//   - recognizedAbroad(vid, otherVillage)
//   - memberReputationAbroad(vid)
//   - guestMeal(villageId)
//   - loanedReturnTick()
//   - membershipDaily()
// rules:
//   - membership_needs_no_presence: on the roster, alive, not severed = member, wherever they are; exile is the one severing. (code: membership.js)
//   - alliance_is_played: proposeAlliance is opinion-gated and feast-priced; the guest's meal (guestMeal) is the alliance made playable — once per village per day, real food from their pantry. (code: membership.js)
//   - guest_meal_face_to_face: the guest's meal is eaten at their fire (dist<=1, like villageTalk) and costs tickAction(32) — no menu magic from afar, no free instant lunch. (code: membership.js)
//   - the_loaned_come_home: m.loaned is surfaced in awayMembers and the return is said aloud by loanedReturnTick. (code: membership.js)
//   - loaned_return_names_are_honest: the return line names the loaned via _repName — a stranger descriptor ("A person, maybe 40s") is used whole, never its first word ("A walks back in" read broken). (code: membership.js, travel lever r4 2026-10-12)
//   - guest_meal_wastes_nothing: a full player is not served — the ally's pantry is never charged for zero gain. (code: membership.js)
//   - people_are_finite: every person lives in one village. A newcomer left another village by choice (only while Haven has room and food and looks better than home: famine there, or lower standing) or was carried off; that village is not asked, can be emptied, and resents each loss (migration.json lossOpinion), which feeds its raids (grudge raids). Haven's people leave the same ways (low trust walks out, more readily while Haven is crowded or hungry; an overrunning raid carries off) and whoever leaves Haven alive lands in a real village. No automatic top-up, no thin-village arrival floor (Steve 2026-11-17: "People are finite. They must come from another village." / "It's not necessarily cooperative."). (code: membership.js migration section, removeVillager wrap; betrayal.js invite; hierarchy.js answerRaid; villageAgency.js answerRaidDefense)
//   - food_judged_by_work: with work food on, whether Haven can feed one more (arrivals) or is hungry (leaving) reads each person's food brought home lately (foodStore.js foodLately, a week known), not the flat expectation; with a hard season ahead or here, one more is fed only if the stores hold leanReserveDays for everyone, the newcomer too (code: foodSupports)
//   - a_no_holds: a refused request to join holds until something in the person's own life changes since they last asked: a new reason, their home's stores worse, a new or different trouble, a partner gone to Haven or buried, one of their own people newly at Haven (who sends word), or what Haven was short of at the no (food, a roof; Haven's state then) no longer short in the word their village has had of Haven since (someone from Haven at their fire), never the moment Haven's numbers turn. No timer, no roll: on nothing new they do not ask. Someone else from that village asking the same thing on nothing new holds too; a trade Haven needs is a new question. The card says what changed, in their words. An old save's refusal counts the state when first read after load as the last ask (Steve: "Decisions, not chores."; the lead 2026-12-25: 39 same-reason asks again in the who-comes 16) (code: refuseApplication, applicationHeld, applicantLife, applicantChanges, applicantSinceWords, genApplicant, applicantResolveTick)
// consumes:
//   - village.members
/* VILLAGE MEMBERSHIP — src/js/membership.js
 *
 * Steve: "Villages shouldn't strictly require presence or check ins. Unless
 * exiled, I think a villager stays tied to that village and reaps the
 * benefits. If the haven is strong enough maybe some of them apply remotely.
 * And the village could grow in size to allow for more people."
 *
 * Steve (architectural): "this also allows us to more easily expand to the
 * network and regional or national effects without much trouble." Villages
 * are nodes; members are the edges. The network stage is this graph getting
 * denser. Design so it scales without rework.
 *
 * What this module builds:
 * 1. MEMBERSHIP WITHOUT PRESENCE — explicit isMember(). No check-ins, no
 *    decay-by-distance. On the roster (and not severed) = a member, whether
 *    at Haven, three nodes out, or drifting. Benefits flow by right:
 *    pantry share (villageEats feeds the whole roster wherever they are),
 *    the codex (the village's book is theirs), "one of ours" standing with
 *    neighbors, and cast membership (the audience follows them).
 * 2. EXILE IS THE SEVERING — severMembership() makes the cut complete and
 *    legible: no pantry, no codex sync, not one of ours abroad. Rejoining
 *    (petition/founding) clears it.
 * 3. REMOTE APPLICATIONS — a strong haven attracts people who've heard
 *    (gossip, reputation, the broadcast). They apply without being present;
 *    the village judges (reputation, skills, mouths, roof). Accept/refuse
 *    with social weight. Big intakes get debated, not blocked.
 * 4. VILLAGE GROWTH — housing caps (expandable via buildShelter), food
 *    projections, notability-driven demand. Over-cap intake has honest
 *    consequences (crowding), not a hard wall.
 * 5. NETWORK HOOKS — regionalStanding() (member fame raises the village),
 *    alliances (allied villages recognize each other's members),
 *    memberReputationAbroad() (the village's name travels with its people),
 *    village-to-village applications (the prototype for regional population
 *    flow: applicant.fromVillage, judged with home standing).
 *
 * Self-attaching module. Load after codex-people.js. Chain-safe wraps.
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };

  // Occupations a village is always glad to see. Loose match on formerOccupation.
  var NEEDY_OCC = ['cook', 'chef', 'baker', 'carpenter', 'builder', 'construction',
    'healer', 'nurse', 'doctor', 'medic', 'paramedic', 'veterinarian',
    'farmer', 'gardener', 'fisherman', 'hunter', 'blacksmith', 'mechanic', 'engineer'];

  var methods = {

    // ---------- STATE ----------

    mshipState() {
      var v = this.state.village || {};
      v.mship = v.mship || {};
      var m = v.mship;
      if (m.housing == null) m.housing = 12; // tents. Expandable.
      m.applications = m.applications || [];
      m.arrivals = m.arrivals || [];
      m.allies = m.allies || [];
      m.intakesThisWeek = m.intakesThisWeek || 0;
      m.intakeWeek = (m.intakeWeek != null) ? m.intakeWeek : -1;
      return m;
    },

    // ---------- 1. MEMBERSHIP CORE ----------

    // isMember: the whole rule in one place. On the roster, alive, not
    // severed. Distance is irrelevant — no presence requirement, no check-ins.
    isMember(vid, village) {
      var v = village || this.state.village || {};
      var id = vid || this.villagerId;
      // exile is the severing (player side)
      if (id === this.villagerId && this.state.scholar && this.state.scholar.exiled) return false;
      if ((v.severed || {})[id]) return false;
      var roster = v.roster || [];
      if (roster.indexOf(id) < 0) return false;
      try { var vp = this.vpOf(id); if (vp && vp.dead) return false; } catch (e) {}
      return true;
    },

    // memberBenefits: what membership IS, for legibility (Haven panel, etc.)
    memberBenefits(vid) {
      if (!this.isMember(vid)) return [];
      return [
        { key: 'pantry', label: 'Pantry share — the village feeds its own, wherever they are' },
        { key: 'codex', label: 'Codex — the village\'s book is theirs' },
        { key: 'protection', label: '"One of ours" — neighbors know the name' },
        { key: 'viewership', label: 'Cast — the audience follows them' },
      ];
    },

    // awayMembers: roster members not currently at Haven (expeditions etc.)
    // Membership needs no presence — this is informational, never punitive.
    // The loaned representative (accord gesture / aid demand) counts: three
    // days at another fire is away, honestly shown. (Regional audit
    // 2026-10-09: m.loaned was set but never surfaced anywhere — the "walks
    // out for three days" was a fiction. Now the panel shows it.)
    // DRIFTER BREAK-IT 2026-10-10: away PARTIES (raid/defense/trade) and
    // raid-wound recoveries count too — they were the same fiction one layer
    // down (state.raidParty/covenantAway/tradeAway written, never read).
    awayMembers() {
      var out = [];
      try {
        var roster = (this.state.village.roster || []);
        var ag = null;
        try { ag = this.agencyState ? this.agencyState() : null; } catch (e) {}
        var loanedVid = null;
        var m = null;
        try {
          m = this.mshipState ? this.mshipState() : null;
          var day = (this.state.scholar || {}).day || 0;
          if (m && m.loaned && day < (m.loaned.untilDay || 0)) loanedVid = m.loaned.vid;
        } catch (e2) {}
        var partyVids = {};
        var woundedVids = {};
        try {
          var day2 = (this.state.scholar || {}).day || 0;
          var ps = (m && m.awayParties) || [];
          for (var pi = 0; pi < ps.length; pi++) {
            if (day2 < (ps[pi].untilDay || 0)) {
              var pv = ps[pi].vids || [];
              for (var pj = 0; pj < pv.length; pj++) partyVids[pv[pj]] = 1;
            }
          }
          var wu = (m && m.woundedUntil) || {};
          for (var wk in wu) if ((wu[wk] || 0) > day2) woundedVids[wk] = 1;
        } catch (e3) {}
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (id === this.villagerId) continue;
          var away = (id === loanedVid) || !!partyVids[id] || !!woundedVids[id];
          if (ag && ag.exped && ag.exped[id] && ag.exped[id].status === 'away') away = true;
          // npcNodeTravel away-system: villagers have node positions
          try {
            if (!away && this.npcNodePos && this.npcNodePos(id)) away = true;
          } catch (e3) {}
          if (away && this.isMember(id)) out.push(id);
        }
      } catch (e) {}
      return out;
    },

    // ---------- 2. PANTRY (distance-free by construction) ----------
    // (The exiled are cut off by the _blockIfExiled wraps below — legible,
    // per-action. No separate gate needed.)

    // ---------- 3. EXILE IS THE SEVERING ----------

    // severMembership: the complete, legible cut. Called on exile.
    severMembership(vid, how) {
      var v = this.state.village || {};
      var id = vid || this.villagerId;
      v.severed = v.severed || {};
      v.severed[id] = { day: (this.state.scholar || {}).day || 0, how: how || 'exile' };
      if (id !== this.villagerId) {
        try { if (this.removeVillager) this.removeVillager(id, how); } catch (e) {}
      } else {
        // the book stays behind: no more village-synced knowledge
        try { this.state.scholar.codexCut = true; } catch (e) {}
      }
      return true;
    },

    // rejoinMembership: joining a new village (or founding a haven).
    // (Steve 2026-10-05): Exile sticks until you join another village OR
    // convince the village to trust you again. Joining a new village ends
    // YOUR exile (you're somewhere new, the mantle picks up there), but the
    // OLD village's severed record stays — they still remember. If you ever
    // go back, you'll need to earn trust.
    rejoinMembership() {
      var s = this.state.scholar || {};
      var wasExiled = !!s.exiled;
      try {
        s.codexCut = false;
        s.exiled = false; // you're somewhere new now — the exile is over for you
        // EXILE-REFUSAL THROTTLE (journey-endgame r9): a future exile is a
        // new episode — re-arm the full refusal line.
        if (this.state) delete this.state._exileRefusalSaid;
      } catch (e) {}
      // NOTE: we do NOT delete v.severed[id]. The old village still considers
      // you cut off. That's their record, not yours. If you return, the trust
      // rebuild mechanic (amends via justice system) is the path back.
      if (wasExiled) {
        try { this.say('The old village is behind you. The mantle picks up here now — new fire, new names, same codex.'); } catch (e) {}
      }
      return true;
    },

    // ---------- 4. HOUSING & GROWTH ----------

    housingCap() {
      // HAVEN TIERS (haven growth 2026-10-10, PROGRESSION.md §10): the
      // milestone ladder raises the ceiling — 12 → 16 → 20 → 24. Shelters
      // still add their own roof; the cap is whichever is higher. The tier
      // is the intended path; a shelter is a side roof.
      // A SHELTER IS A SIDE ROOF (2026-11-18): beds a shelter raised stand on
      // top of the tier's ceiling. Before, the cap was the larger of the two,
      // so once Haven reached tier 1 the first two shelters added nothing.
      const housing = (this.mshipState().housing) || 12;
      let cap = 12;
      try { if (this.havenTier) cap = Math.max(cap, 12 + 4 * this.havenTier()); } catch (e) { console.warn('[membership] tier cap', e && e.message); }
      cap += Math.max(0, housing - 12);
      // a village that merged in brought its own shelters (villageAgency.js)
      cap += (this.mshipState().mergedRoofs | 0);
      return cap;
    },

    // buildShelter: +2 housing. Costs 10 wood and the work of hands. Villages
    // grow by building, not by wishing. At Haven the woodpile pays first
    // (2026-11-18): ten logs are 20 kg, a whole pack, and hauling them from
    // the pile into your arms to put them back down was a chore, not a choice.
    buildShelter() {
      var inv = (this.state.scholar.inventory || []);
      var w = null;
      for (var i = 0; i < inv.length; i++) {
        if (inv[i].itemId === 'wood' || inv[i].id === 'wood') { w = inv[i]; break; }
      }
      var have = w ? (w.units || 0) : 0;
      var v = this.state.village || {};
      var home = false;
      try { home = this.playerAtHaven ? !!this.playerAtHaven() : false; } catch (e) { console.warn('[membership] shelter home', e && e.message); }
      var pile = home ? Math.max(0, v.wood || 0) : 0;
      if (have + pile < 10) {
        this.say(`A new shelter takes 10 wood and willing hands. You have ${have}${home ? ', the woodpile ' + pile : ''}. The forest has the rest.`);
        return null;
      }
      var fromPile = Math.min(10, pile);
      v.wood = pile - fromPile;
      var fromPack = 10 - fromPile;
      if (fromPack > 0) { w.units -= fromPack; if (w.units <= 0) inv.splice(inv.indexOf(w), 1); }
      var m = this.mshipState();
      m.housing += 2;
      var capNow = m.housing;
      try { capNow = this.housingCap(); } catch (e) { console.warn('[membership] shelter cap', e && e.message); }
      this.say(`Raised together: posts, canvas, a fire ring. Two more sleep warm. Haven has beds for ${capNow}.`);
      try { if (this.journalNote) this.journalNote('village', 'housing', 'Built shelter. Housing ' + m.housing + '.'); } catch (e) {}
      return true;
    },

    // foodSupports: can the village feed `extra` more mouths? Projection
    // using the same math as villageEats (providesPerDay x knowledge).
    // who (optional): the newcomers as the card knows them ({formerOccupation,
    // age}); each is judged by the same expected-work reader as a resident
    // (villagerExpectedDaily's parts: their trade and age, knowing none of
    // Haven's plants yet, at the stranger's first-day settling), never by a
    // person record (nothing is created to ask). Without who, each extra
    // mouth eats 2000 and brings in nothing (w10 2026-12-25, the lead's c).
    foodSupports(extra, who) {
      var v = this.state.village || {};
      var roster = v.roster || [];
      var give = 0, eat = 0;
      for (var i = 0; i < roster.length; i++) {
        var person = null;
        try {
          person = this.getPerson(roster[i]);
        } catch (e) {}
        if (!person) continue;
        // VILLAGER GRIT (Steve 2026-10-09): projection from identity, not flat %.
        var produced = 0;
        try { produced = this.villagerExpectedDaily ? this.villagerExpectedDaily(person, roster[i], v) : ((person.providesPerDay || 0)); } catch (e) { produced = (person.providesPerDay || 0); }
        // WORK FOOD (2026-12-17): with food from work, Haven is judged by what
        // this person's work has actually been bringing home lately (a week
        // known), in this season, on this ground; not a flat expectation.
        try {
          if (this.workFoodOn && this.workFoodOn() && this.foodLately) {
            var lately = this.foodLately(roster[i]);
            if (lately != null) produced = lately;
          }
        } catch (eWL) { console.warn('[membership] food lately', eWL && eWL.message); }
        var health = (v.health && v.health[roster[i]] !== undefined) ? v.health[roster[i]] : 100;
        var hf = Math.min(1, health / 100);
        var needed = (person.kcalPerDay || 2000) * (0.7 + 0.3 * hf);
        if (produced >= needed) give += (produced - needed) * 0.5;
        else eat += (needed - produced);
      }
      var net = eat - give; // daily shortfall at current size
      var pantryDays = 0;
      try {
        var pk = 0;
        for (var j = 0; j < (v.pantry || []).length; j++) pk += ((v.pantry[j].kcalEach || 0) * (v.pantry[j].units || 0));
        pantryDays = net > 0 ? pk / net : 999;
      } catch (e) {}
      var extraNeed = (extra || 0) * 2000;
      var newWork = 0;
      var newGive = 0;
      for (var w = 0; w < (who || []).length && w < (extra || 0); w++) {
        var nw = this.newcomerExpectedDaily(who[w]);
        newWork += nw;
        if (nw >= 2000) { extraNeed -= 2000; newGive += (nw - 2000) * 0.5; }
        else extraNeed -= nw;
      }
      var dailyOk = (net + extraNeed - newGive) <= Math.max((give + newGive) * 0.5 + 4000, 2000);
      var ok = dailyOk;
      // THE STORES COUNT (the lead 2026-12-24: the card said "can't feed"
      // without looking at the stores): out of a hard season, stores that hold
      // everyone, the newcomer too, for the winter put-by (leanReserveDays)
      // feed one more even when the day's food falls short.
      var living0 = 0;
      for (var l0 = 0; l0 < roster.length; l0++) { var lp0 = null; try { lp0 = this.getPerson(roster[l0]); } catch (eL0) { lp0 = null; } if (lp0 && !lp0.dead) living0++; }
      var reserve0 = Number(((((this.data || {}).tracks || {}).feed) || {}).leanReserveDays) || 20;
      var stores0 = 0;
      try { stores0 = this.pantryKcal ? this.pantryKcal() : 0; } catch (eSt) { console.warn('[membership] stores', eSt && eSt.message); }
      var storeNights = Math.floor(stores0 / Math.max(1, (living0 + (extra || 0)) * 2000));
      var hard = false;
      try { hard = !!(this.workFoodOn && this.workFoodOn() && this.hardSeasonAhead && this.hardSeasonAhead()); } catch (eH0) { console.warn('[membership] hard season', eH0 && eH0.message); }
      if (!ok && !hard && storeNights >= reserve0) ok = true;
      // A HARD SEASON AHEAD (work food, 2026-12-17): with a lean season here or
      // coming, Haven's people know the land will not carry more mouths
      // through it; one more is fed only if the stores already hold the
      // winter put-by (leanReserveDays) for everyone, the newcomer too.
      try {
        if (ok && this.workFoodOn && this.workFoodOn() && this.hardSeasonAhead && this.hardSeasonAhead()) {
          var living = 0;
          for (var li = 0; li < roster.length; li++) { var lp = null; try { lp = this.getPerson(roster[li]); } catch (eLp) { lp = null; } if (lp && !lp.dead) living++; }
          var reserve = Number(((((this.data || {}).tracks || {}).feed) || {}).leanReserveDays) || 20;
          var stores = this.pantryKcal ? this.pantryKcal() : 0;
          if (stores < (living + (extra || 0)) * 2000 * reserve) ok = false;
        }
      } catch (eHS) { console.warn('[membership] hard season', eHS && eHS.message); }
      return { ok: ok, dailyOk: dailyOk, hardSeason: hard, stores: Math.round(stores0), storeNights: storeNights, nightsShown: this.havenNightsWithOneMore(extra || 0), reserveNights: reserve0, reserveShown: (function (d) { return d > 0 ? Math.ceil((living0 + (extra || 0)) * 2000 * reserve0 / d) : null; })(this.havenDrawWithMore(extra || 0)), shortfall: Math.round(net), pantryDays: Math.round(pantryDays), extraNeed: extraNeed, newcomerWork: Math.round(newWork) };
    },

    // newcomerExpectedDaily(p): what one newcomer should bring home a day on
    // arriving, by the residents' own reader (villagerExpectedDaily): their
    // trade and age, Haven's plants they know (none yet), the stranger's
    // first-day settling (strangerFactor at 0 days: the game's model of the
    // time a new body needs), whole health. Pure; reads only the card's facts.
    newcomerExpectedDaily(p) {
      var q = p || {};
      try {
        return this.villagerExpectedDaily({ formerOccupation: q.formerOccupation || q.occupation, age: q.age }, null, this.state.village || {}, 0);
      } catch (e) { console.warn('[membership] newcomer work', e && e.message); return 0; }
    },

    growthStatus() {
      var v = this.state.village || {};
      var used = (v.roster || []).length;
      var cap = this.housingCap();
      var fs = this.foodSupports(1);
      var notab = 0;
      try { notab = this.villageNotability ? this.villageNotability() : 0; } catch (e) {}
      return { housing: cap, used: used, room: cap - used, foodOk: fs.ok, food: fs, notability: notab };
    },

    // crowdingTick: over housing cap has honest consequences — trust frays,
    // sleep is rough. Not a wall: people still come. But the village feels it.
    crowdingTick() {
      try {
        var v = this.state.village || {};
        var over = (v.roster || []).length - this.housingCap();
        if (over <= 0) return;
        for (var i = 0; i < (v.roster || []).length; i++) {
          var id = v.roster[i];
          if (id === this.villagerId) continue;
          // BREAK-IT (social r10 2026-10-10, sibling sweep): (t[id] || 20)
          // resurrected a real-0 trust to 19 — overcrowding made haters like
          // you. Penalties land whole and 0 stays 0 (bumpTrust).
          this.bumpTrust(id, -1, 'overcrowding frays the village');
        }
        if (R() < 0.3) {
          this.say(`Too many bodies, not enough roof — ${over} sleeping rough. The village frays a little. Build shelter, or don't grow.`);
        }
      } catch (e) {}
    },

    // ---------- 5. REMOTE APPLICATIONS ----------

    // considerApplications: daily. PEOPLE DECIDE TO LEAVE (sense review
    // 2026-12-17: applications came almost nightly off a notability roll;
    // Steve: "People are finite. They must come from another village." and
    // "ver few things in this should be 'dice3 driven"). Every adult in a
    // neighbour village carries a resolve to leave (p.leaveResolve) that
    // grows from what is true for them: hunger at home, a home tearing
    // itself apart, a partner already at Haven, their own people at Haven,
    // and Haven's name as their village knows it, scaled by how restless
    // they are (migration.json apply). It fades when nothing pushes. The
    // one most set on going, past their own threshold, sends word, while
    // Haven draws (migrantDrawn: room, food, a home that stands lower).
    considerApplications() {
      try {
        var v = this.state.village || {};
        if (this.state.scholar.exiled) return; // no applications for the cast-out
        var m = this.mshipState();
        var pick1 = this.applicantResolveTick();
        if (m.applications.length >= 3) return; // inbox full
        if (!pick1) return;
        var app = this.genApplicant(pick1);
        if (!app) return;
        m.applications.push(app);
        this.joinLogRequest(app, 'applicant');
        this.say(`📨 Word came: ${app.name} ${app.fromVillageName ? 'of ' + app.fromVillageName + ' ' : ''}wants to join Haven. "${app.reason}" — they haven't set foot here. The village will judge.`);
        try { if (this.journalNote) this.journalNote('village', 'application', app.name + ' applied remotely.'); } catch (e) {}
      } catch (e) {}
    },

    // deadMarked: the DEAD-IS-DEAD mark read three ways. removeVillager
    // ('killed'/'ambushed') marks the FIRST record it finds (villagers
    // record OR background_survivors seed), and hydration can leave the
    // mark visible only through vpOf (rosterChars). Intake must consult
    // all three, or a dead villager re-enters through the copy that
    // wasn't marked (sim-deadid-a, 2026-11-02: a killed background
    // survivor re-applied, walked in, and won the mantle).
    deadMarked(id) {
      try {
        if (!id) return false;
        var vrec = (this.data.villagers || []).find(function (r) { return r.id === id; });
        if (vrec && vrec.dead) return true;
        var brec = (this.data.background_survivors || []).find(function (r) { return r.id === id; });
        if (brec && brec.dead) return true;
        var vp = this.vpOf ? this.vpOf(id) : null;
        if (vp && vp.dead) return true;
      } catch (e) {}
      return false;
    },

    // _applyRules(): migration.json apply (rates per day, thresholds).
    _applyRules() { return (this._migRules().apply) || {}; },
    // _havenTiesOf(ovId): living Haven residents who came from that village.
    _havenTiesOf(ovId) {
      var v = this.state.village || {}, cf = v.cameFrom || {}, hf = v.homeOf || {}, n = 0, self = this;
      (v.roster || []).forEach(function (id) {
        if ((cf[id] === ovId || hf[id] === ovId) && !(self.deadMarked && self.deadMarked(id))) n++;
      });
      return n;
    },
    // applicantMotives(ov, p, ctx): today's push on one person to leave for
    // Haven, by cause. Pure read. ctx = {known, regard, famine, trouble, ties}.
    applicantMotives(ov, p, ctx) {
      var A = this._applyRules();
      var rest = ((A.restless || {})[p.temperament]);
      if (rest == null) rest = A.restlessDefault != null ? A.restlessDefault : 0.4;
      var out = { famine: 0, shortage: 0, trouble: 0, partner: 0, ties: 0, name: 0 };
      if (ctx.famine) out.famine = (A.famine || 0) * rest;
      // A real shortage short of famine (w10 2026-12-25, the lead's b): the
      // stores at home hold under a day's food a head (villageShort).
      else if (ctx.short) out.shortage = (A.shortage || 0) * rest;
      // Trouble touches people unequally (villageTroubleFor): ctx.trouble is
      // the village-wide kind, or a function of the person.
      var tr = typeof ctx.trouble === 'function' ? ctx.trouble(p) : ctx.trouble;
      if (tr) out.trouble = (A.trouble || 0) * rest;
      var gone = ov.goneToHaven || {};
      var pHere = p.partner && gone[p.partner];
      if (pHere && !(this.deadMarked && this.deadMarked(pHere)) && (this.state.village.roster || []).indexOf(pHere) >= 0) out.partner = A.partner || 0;
      if (ctx.ties > 0) out.ties = (A.tie || 0) * Math.min(ctx.ties, A.tieMax != null ? A.tieMax : Infinity) * rest;
      if (ctx.known && ctx.regard > 0) out.name = (A.name || 0) * Math.min(1, ctx.regard / 100) * rest;
      // A village that hates Haven: only hunger or love sends anyone there.
      if (ctx.regard <= (A.hateBelow != null ? A.hateBelow : -30)) { out.trouble = 0; out.ties = 0; out.name = 0; }
      return out;
    },
    // applicantResolveTick(opts): grow and fade every neighbour adult's
    // resolve; returns {ov, face, cause} for the one most set on Haven, past
    // their threshold, from a village Haven draws, or null. No roll.
    // opts.peek: change nothing; the one most minded to go today, threshold
    // or not, provided something real pushes them (genApplicant() asks this).
    applicantResolveTick(opts) {
      var peek = !!(opts && opts.peek);
      var A = this._applyRules();
      var ovs = (this.state && this.state.otherVillages) || [];
      var m = this.mshipState();
      var pending = {};
      (m.applications || []).concat(m.arrivals || []).forEach(function (a) { if (a && a.faceId) pending[a.faceId] = 1; });
      // Someone standing at Haven's gate as a visitor does not also send word
      // to join (the mirror of the gate's own check, w14 36d01ce8a0).
      (((this.state && this.state.village) || {}).visitors || []).forEach(function (vz) { if (vz && vz.faceId) pending[vz.faceId] = 1; });
      var drawn = {};
      try { this.migrantDrawn().forEach(function (d) { drawn[d.id] = 1; }); } catch (e) { console.warn('[membership] apply drawn', e && e.message); }
      var best = null;
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!ov || ov.extinct) continue;
        if (!Array.isArray(ov.roster) && this.genVillageRoster) {
          try { this.genVillageRoster(ov); } catch (e) { console.warn('[membership] apply roster', e && e.message); }
        }
        if (!Array.isArray(ov.roster)) continue;
        var ties = this._havenTiesOf(ov.id);
        // Haven's name counts only where the village really knows Haven: it
        // met Haven at its fire or swore a bond (lore visit/link). Hearsay, a
        // broadcast or a tie does not carry Haven's name (the lead 2026-12-24).
        var known = this.villageKnowsHavenByContact(ov.id);
        var self = this, ovT = ov;
        var ctx = { known: known, regard: ov.opinion || 0, famine: !!ov.famine, short: this.villageShort(ov), ties: ties,
          trouble: function (pp) { return self.villageTroubleFor(ovT, pp); } };
        for (var r = 0; r < ov.roster.length; r++) {
          var p = ov.roster[r];
          if (!p || p.alive === false || (p.age | 0) < 18) continue;
          var mo = this.applicantMotives(ov, p, ctx);
          var push = mo.famine + mo.shortage + mo.trouble + mo.partner + mo.ties + mo.name;
          var res = +(p.leaveResolve || 0);
          // A leaky stock: resolve settles at push/fade, so a mild, steady
          // pull alone never sends anyone; hunger, love or several causes do.
          res = res * (1 - (A.fade || 0)) + push;
          // A bad deed can leave resolve below nothing (applicantDeed); it
          // leaks back toward nothing the same way.
          if (!peek) p.leaveResolve = Math.abs(res) < 0.001 ? 0 : +res.toFixed(4);
          if (pending[p.id] || !drawn[ov.id] || (peek ? !(push > 0) : res < (A.threshold || 1))) continue;
          if (this.applicationHeld(this.genApplicant({ ov: ov, face: p, cause: this._topMotive(mo) }))) continue;
          if (!best || res > best.res) {
            best = { ov: ov, face: p, cause: this._topMotive(mo), res: res };
          }
        }
      }
      return best;
    },

    // applicantDeed(villageId, kind, opts): something Haven did to that
    // village that its people saw or were told of, as a village: food of
    // Haven's reaching their pot (fed), the feast that sealed an
    // understanding with them (feast), Haven's people at their treeline when
    // their war-pact called (defended), Haven's hands sent when their trade
    // route asked (helped), a trade charter sworn with them (trade); and
    // Haven's war party at their fire (raid, plunder), one of theirs turned
    // away hungry at Haven's door (begRefused, turnedAway). Each adult's resolve to leave for Haven
    // moves once by migration.json apply.deeds[kind] x how restless they are:
    // a good deed toward Haven, a bad one away, through this one path. The
    // same deed (kind, day, opts.key) never pushes twice. Returns the people
    // moved. No roll. (w10 2026-12-25, the lead's joining a.)
    applicantDeed(villageId, kind, opts) {
      try {
        var A = this._applyRules(), D = A.deeds || {};
        var size = +D[kind] || 0;
        if (!size || !villageId || villageId === 'haven') return 0;
        var ov = ((this.state && this.state.otherVillages) || []).find(function (o) { return o && o.id === villageId; });
        if (!ov || ov.extinct) return 0;
        var day = (this.state.scholar || {}).day || 0;
        var key = kind + '@' + day + (opts && opts.key != null ? ':' + opts.key : '');
        var seen = ov.deedsSeen || (ov.deedsSeen = {});
        if (seen[key] != null) return 0;
        seen[key] = day;
        var ks = Object.keys(seen);
        if (ks.length > 40) ks.forEach(function (k) { if (day - seen[k] > 60) delete seen[k]; });
        if (!Array.isArray(ov.roster) && this.genVillageRoster) this.genVillageRoster(ov);
        var n = 0;
        for (var i = 0; i < (ov.roster || []).length; i++) {
          var p = ov.roster[i];
          if (!p || p.alive === false || p.left || (p.age | 0) < 18) continue;
          var rest = (A.restless || {})[p.temperament];
          if (rest == null) rest = A.restlessDefault != null ? A.restlessDefault : 0.4;
          p.leaveResolve = +((+(p.leaveResolve || 0)) + size * rest).toFixed(4);
          n++;
        }
        return n;
      } catch (e) { console.warn('[membership] deed', e && e.message); return 0; }
    },

    // villageShort(ov): the village's own stores, as they stand today, hold
    // under one day's food a head (2000 kcal a person), and it is not yet in
    // famine. What its people see in their own stores. Pure read.
    villageShort(ov) {
      if (!ov || ov.extinct || ov.famine) return false;
      var n = ov.population | 0;
      if (n <= 0) return false;
      return (+ov.pantryKcal || 0) < n * 2000;
    },

    // havenWordReaches(ovId): someone from Haven is at that village's fire,
    // so the village hears how Haven stands today: whether it can feed one
    // more and has a roof for one more. Called by catchUpSim on a visit
    // (face to face, dist 1). This is what applicantChanges reads for a
    // Haven change, never Haven's live numbers.
    havenWordReaches(ovId) {
      try {
        var ov = ((this.state && this.state.otherVillages) || []).find(function (o) { return o && o.id === ovId; });
        if (!ov) return null;
        ov.havenWord = { day: (this.state.scholar || {}).day || 0, fed: !!this.foodSupports(1).ok, room: (this.growthStatus().room || 0) > 0 };
        return ov.havenWord;
      } catch (e) { console.warn('[membership] haven word', e && e.message); return null; }
    },
    // villageKnowsHavenByContact(ovId): the village met Haven at its fire or
    // swore a bond with it (its own lore, how visit or link). A rumor, a
    // broadcast or a teller's word is not contact. Pure read.
    villageKnowsHavenByContact(ovId) {
      var e = null;
      try { e = this.villageLoreEntry ? this.villageLoreEntry('village:' + ovId, 'haven') : null; } catch (err) { console.warn('[membership] contact lore', err && err.message); }
      return !!(e && (e.how === 'visit' || e.how === 'link'));
    },

    // villageTroubleFor(ov, p): the trouble at home this person feels today,
    // as {kind, ...facts}, or null. A crisis touches people unequally, as far
    // as the records tell them apart (the lead 2026-12-24):
    //  - Haven-made disorder (plunder's disarray, a feud), a monster at
    //    their door, a raid they suffered: the whole village.
    //  - A succession: those who claimed the fire and lost it; the winner
    //    and everyone else (whose side is not recorded) not at all.
    //  - A split: the ones who walked out (a splinter village's people,
    //    hardliners apart); those who stayed not at all.
    //  - Anyone whose partner died while their village was in crisis.
    // A crisis counts while it holds and for roads.json plunder.disarrayDays
    // from its start, the length Haven's own plunder leaves a village in
    // disorder. Hunger is not trouble: famine has its own push. Pure read.
    villageTroubleFor(ov, p) {
      if (!ov || ov.extinct) return null;
      var R = (this.roadsCfg && this.roadsCfg()) || {};
      var D = ((R.plunder || {}).disarrayDays) | 0;
      var day = (this.state.scholar || {}).day || 0;
      var inner = ov.inner || {};
      var recent = function (since) { return since != null && day - since < D; };
      var feud = null;
      try { feud = this.villageFeuding ? this.villageFeuding(ov.id) : null; } catch (e) { console.warn('[membership] trouble feud', e && e.message); }
      if (ov.disarray && (ov.disarray.until | 0) > day) return { kind: 'plundered', by: ov.disarray.by || null, since: ov.disarray.day != null ? ov.disarray.day : null };
      if (feud) return { kind: 'feud', other: feud.a === ov.id ? feud.b : feud.a };
      var cr = ov.crisis, last = inner.lastCrisis;
      var inCrisis = false;
      if (cr && (cr.kind === 'monster' || cr.kind === 'raid')) return { kind: cr.kind, since: cr.since };
      if (last && (last.kind === 'monster' || last.kind === 'raid') && recent(last.since)) return { kind: last.kind, since: last.since };
      if (cr || (last && recent(last.since))) inCrisis = true;
      var ls = inner.lastSuccession;
      if (inner.crisis && inner.crisis.type === 'succession') inCrisis = true;
      if (ls && recent(ls.day)) {
        inCrisis = true;
        if (p && p.id && (ls.loserIds || []).indexOf(p.id) >= 0) return { kind: 'lost-fire', winner: ls.winner, since: ls.day };
      }
      if (ov.isSplinter && ov.splinterCause !== 'hardline' && ov.foundedDay != null && recent(ov.foundedDay)) {
        var par = null;
        try { par = this._roadsVillage ? this._roadsVillage(ov.parentVillage) : null; } catch (e) { console.warn('[membership] trouble parent', e && e.message); }
        return { kind: 'walked', cause: ov.splinterCause, from: (par && par.name) || null, since: ov.foundedDay };
      }
      if (inCrisis && p && p.partner && Array.isArray(ov.roster)) {
        for (var i = 0; i < ov.roster.length; i++) {
          var q = ov.roster[i];
          if (q && q.id === p.partner && q.alive === false && q.deathDay != null && (ov.day | 0) - q.deathDay < D) return { kind: 'bereaved', who: q.name || null, cause: q.cause || null };
        }
      }
      return null;
    },

    // joinLogNote(app, fields): the probes' record of one request to join
    // (state.joinLog). Observation only: game code never reads it, it draws
    // no random number and it changes nothing a request decides. The entry
    // is found by app.logKey (set on its first note), so a person who asks
    // again gets a new entry.
    joinLogNote(app, fields) {
      try {
        if (!app) return null;
        var st = this.state, L = st.joinLog || (st.joinLog = []);
        var e = null;
        if (app.logKey) for (var i = L.length - 1; i >= 0; i--) if (L[i].key === app.logKey) { e = L[i]; break; }
        if (!e) {
          app.logKey = String(app.id || 'join') + '@' + ((st.scholar || {}).day || 0) + '#' + L.length;
          e = { key: app.logKey, id: app.id || null };
          L.push(e);
        }
        for (var k in fields) if (Object.prototype.hasOwnProperty.call(fields, k)) e[k] = fields[k];
        return e;
      } catch (err) { console.warn('[membership] join log', err && err.message); return null; }
    },
    // joinLogRequest(app, via): the entry as the request is made: who, why,
    // from where, and what the stores and the card said about feeding them.
    joinLogRequest(app, via) {
      try {
        if (!app) return null;
        var day = (this.state.scholar || {}).day || 0;
        var ov = app.fromVillage ? ((this.state.otherVillages || []).find(function (o) { return o && o.id === app.fromVillage; }) || null) : null;
        var trouble = null;
        if (app.cause === 'trouble' && ov) {
          var face = (ov.roster || []).find(function (q) { return q && q.id === app.faceId; }) || null;
          var t = this.villageTroubleFor(ov, face); trouble = t ? t.kind : null;
        }
        var fs = this.foodSupports(1, [app]);
        var shown = null;
        try { shown = this.pantryDaysEstimate ? this.pantryDaysEstimate() : null; } catch (e1) { console.warn('[membership] join log days', e1 && e1.message); }
        return this.joinLogNote(app, {
          day: day, via: via || app.via || (app.road ? 'road' : 'applicant'), arch: app.arch || null,
          cause: app.cause || null, trouble: trouble, since: app.since || null,
          village: app.fromVillage || null, villageName: app.fromVillageName || null,
          storesKcal: fs.stores, storesNights: fs.nightsShown, putByNights: fs.storeNights, pantryDaysShown: shown,
          foodWords: this.applicationFoodWords(fs), hardSeason: !!fs.hardSeason,
        });
      } catch (err) { console.warn('[membership] join log request', err && err.message); return null; }
    },
    // tallySource(kind, src, n): what Haven gained and by which road, a plain
    // count the sims read: state.sourceTally.tribute[src] kcal. Joins are
    // the join log's (joinLogNote); an old save's sourceTally.join is left
    // as it lies, read by nothing (the lead's joining f, 2026-12-24).
    tallySource(kind, src, n) {
      try {
        var t = this.state.sourceTally || (this.state.sourceTally = {});
        var k = t[kind] || (t[kind] = {});
        k[src] = (k[src] || 0) + (n == null ? 1 : +n || 0);
      } catch (e) { console.warn('[membership] tally', e && e.message); }
    },

    // applicantOwnReason(ov, p, cause): what this person says, in their own
    // words, from what is true for them: who they buried, who took the fire,
    // who of theirs is at Haven, how their village came to know Haven. Pure.
    applicantOwnReason(ov, p, cause) {
      var home = ov.name || 'home';
      var first = function (n) { return String(n || '').split(' ')[0]; };
      var day = (this.state.scholar || {}).day || 0;
      var self = this;
      var nameOf = function (id) { try { var o = self._roadsVillage ? self._roadsVillage(id) : null; return (o && o.name) || null; } catch (e) { console.warn('[membership] reason village', e && e.message); return null; } };
      var ago = function (since) { var n = since != null ? day - since : null; return n == null ? '' : n <= 1 ? ' a day ago' : ' ' + n + ' days ago'; };
      if (cause === 'famine') {
        var lost = (ov.roster || []).filter(function (q) { return q && q.alive === false && q.cause === 'hunger' && q.deathDay != null && (ov.day | 0) - q.deathDay < (((self.roadsCfg && self.roadsCfg().plunder) || {}).disarrayDays | 0); });
        if (lost.length) return 'We buried ' + first(lost[lost.length - 1].name) + (lost.length > 1 ? ' and ' + (lost.length - 1) + ' more' : '') + ' at ' + home + ', all of them to hunger. You have food. I will not be next.';
        return 'The stores at ' + home + ' are gone. You have food. That is the whole of it.';
      }
      if (cause === 'shortage') return 'The stores at ' + home + ' are down to the last of it. Not hunger yet. I would rather go before it is.';
      if (cause === 'trouble') {
        var t = this.villageTroubleFor(ov, p) || {};
        if (t.kind === 'plundered') return (t.by && t.by !== 'haven' && nameOf(t.by) ? nameOf(t.by) : 'Raiders') + ' burned what ' + home + ' had' + ago(t.since) + '. I will not wait for them to come back.';
        if (t.kind === 'feud') return home + ' and ' + (nameOf(t.other) || 'our neighbours') + ' are at each other\'s throats. I want no part of what comes next.';
        if (t.kind === 'monster') return 'Something has stood at ' + home + '\'s door since' + (ago(t.since) || ' it came') + '. Nobody goes out any more. I would rather walk.';
        if (t.kind === 'raid') return home + ' was raided' + ago(t.since) + '. They are still counting what was taken. I am done counting.';
        if (t.kind === 'lost-fire') return 'I stood for ' + home + '\'s fire and ' + (t.winner || 'the other one') + ' took it. I will not kneel to ' + (t.winner || 'them') + '.';
        if (t.kind === 'bereaved') return 'I buried ' + (first(t.who) || 'the one I loved') + ' at ' + home + (t.cause === 'hunger' ? ', to hunger' : '') + '. There is nothing there for me now.';
        if (t.kind === 'walked') {
          var why = { 'succession-loser': 'when we backed the wrong fire', peaceful: 'rather than raid', 'famine-flight': 'to find a fire that feeds', cannibal: 'after what was eaten there' }[t.cause] || '';
          return 'We walked out of ' + (t.from || 'our old fire') + (why ? ' ' + why : '') + '. ' + home + ' is too small to hold us.';
        }
        return home + ' is tearing itself apart. I want no part of what comes next.';
      }
      if (cause === 'ties') {
        var v = this.state.village || {}, cf = v.cameFrom || {}, hf = v.homeOf || {}, ours = [];
        (v.roster || []).forEach(function (id) { if ((cf[id] === ov.id || hf[id] === ov.id) && !(self.deadMarked && self.deadMarked(id))) ours.push(id); });
        var nm = null;
        try { nm = ours.length && this.displayName ? first(this.displayName(ours[0])) : null; } catch (e) { console.warn('[membership] reason tie', e && e.message); }
        if (nm) return nm + (ours.length > 1 ? ' and ' + (ours.length - 1) + ' more' : '') + ' from ' + home + ' are with you. They send word it is better.';
        return 'People from ' + home + ' are with you now. They send word it is better.';
      }
      if (cause === 'name') {
        var e = null;
        try { e = this.villageLoreEntry ? this.villageLoreEntry('village:' + ov.id, 'haven') : null; } catch (err) { console.warn('[membership] reason lore', err && err.message); }
        var how = e && e.how === 'link' ? 'Haven swore a bond with ' + home : 'Haven came to our fire at ' + home;
        return how + ((ov.opinion || 0) >= 50 ? ', and they still talk of it' : '') + '. I want to see if it is true, what they say.';
      }
      return null;
    },

    _topMotive(mo) { var cause = 'name', top = -1; for (var k in mo) if (mo[k] > top) { top = mo[k]; cause = k; } return cause; },
    // applicationAsks(app): what this request to join puts to you, as the
    // card reads it plus the home's state: the reason they come, the card's
    // reasons (their name, their trade, the pantry, the roof, the home's
    // standing), their home's famine and trouble, and how many of their own
    // people are at Haven. Pure read.
    applicationAsks(app) {
      if (!app) return '';
      var ov = ((this.state && this.state.otherVillages) || []).find(function (o) { return o && o.id === app.fromVillage; }) || {};
      var reasons = [];
      // The food line counts the nights the stores hold, which move every
      // day; a no is held against the answer it gives (can Haven feed one
      // more), not the count (w10 2026-12-25: with the count in, the same
      // person asked again the next day, up to 21 times on one seed).
      try {
        var jd = this.judgeApplication(app);
        reasons = (jd.reasons || []).slice();
        if (jd.foodAt != null && jd.foodAt < reasons.length) reasons[jd.foodAt] = 'fed:' + !!jd.fed;
      } catch (e) { console.warn('[membership] asks judge', e && e.message); }
      var trouble = false;
      try {
        var face = (ov.roster || []).find(function (q) { return q && q.id === app.faceId; }) || null;
        var tk = ov.id ? this.villageTroubleFor(ov, face) : null;
        trouble = tk ? tk.kind : false;
      } catch (e) { console.warn('[membership] asks trouble', e && e.message); }
      return [app.cause || '', reasons.join(' '), ov.famine ? 'famine' : (this.villageShort(ov) ? 'short' : ''), trouble ? 'trouble:' + trouble : '', app.fromVillage ? this._havenTiesOf(app.fromVillage) : 0].join('|');
    },
    // applicationHeld(app): a no holds. True while this person was turned
    // away, or someone from their village was turned away asking the same
    // thing, and nothing they would say or the card would show has changed.
    // A no is held against what is true for them (applicantLife), compared
    // with when they last asked: only a change in their own life, or in what
    // Haven was short of when their village would know, brings a new ask.
    // An old save's record (no life kept) takes today's as the last ask.
    applicationHeld(app) {
      if (!app) return false;
      var m = this.mshipState(), ta = m.turnedAway || {};
      var mine = app.faceId && ta['p:' + app.faceId], home = app.fromVillage && ta['v:' + app.fromVillage];
      if (!mine && !home) return false;
      var now = this.applicantLife(app);
      if (mine && !mine.life) mine.life = now;
      if (home && !home.life) home.life = now;
      // Their own record decides for them; the village's speaks only for
      // someone else from there asking the same thing.
      if (mine) return !this.applicantChanges(mine.life, now, 'person').length;
      return !this.applicantChanges(home.life, now, 'village').length;
    },
    // applicantLife(app): what is true for this person as they ask. Pure read.
    applicantLife(app) {
      var out = { day: 0, cause: '', home: 0, trouble: '', partnerHere: false, partnerDead: false, ties: 0, need: false, fed: null, room: null, word: null };
      if (!app) return out;
      try {
        var ov = ((this.state && this.state.otherVillages) || []).find(function (o) { return o && o.id === app.fromVillage; }) || {};
        var face = (ov.roster || []).find(function (q) { return q && q.id === app.faceId; }) || null;
        out.day = (this.state.scholar || {}).day || 0;
        out.cause = app.cause || '';
        out.home = ov.famine ? 2 : (this.villageShort(ov) ? 1 : 0);
        var tk = ov.id ? this.villageTroubleFor(ov, face) : null;
        out.trouble = tk ? tk.kind : '';
        if (face && face.partner) {
          var pHere = (ov.goneToHaven || {})[face.partner];
          out.partnerHere = !!(pHere && !(this.deadMarked && this.deadMarked(pHere)) && ((this.state.village || {}).roster || []).indexOf(pHere) >= 0);
          var pr = (ov.roster || []).find(function (q) { return q && q.id === face.partner; });
          out.partnerDead = !!(pr && pr.alive === false);
        }
        out.ties = app.fromVillage ? this._havenTiesOf(app.fromVillage) : 0;
        var occ = String(app.formerOccupation || '').toLowerCase();
        for (var i = 0; i < NEEDY_OCC.length; i++) if (occ.indexOf(NEEDY_OCC[i]) >= 0) { out.need = true; break; }
        out.fed = !!this.foodSupports(1, [app]).ok;
        out.room = (this.growthStatus().room || 0) > 0;
        // What their village last heard of Haven (havenWordReaches), not
        // Haven as it is this minute.
        var w = ov.havenWord;
        out.word = w ? { day: w.day | 0, fed: !!w.fed, room: !!w.room } : null;
      } catch (e) { console.warn('[membership] applicant life', e && e.message); }
      return out;
    },
    // applicantChanges(prev, now, scope): what changed for them since they
    // last asked, as keys. scope 'village': someone else from that village,
    // so their trade is the question and a partner's fate is not theirs.
    // Haven's own food and roof count only when (a) that was what stood in
    // the way when they were told no (Haven's state then, prev.fed/room) and
    // (b) word of the change has reached their village since, the way news
    // travels: someone from Haven at their fire (havenWordReaches), not the
    // moment the number flips. Food clears the way only if the roof did not
    // stand in it too, and the other way round.
    applicantChanges(prev, now, scope) {
      var out = [];
      if (!prev || !now) return out;
      if ((now.cause || '') !== (prev.cause || '')) out.push('reason');
      if ((now.home | 0) > (prev.home | 0)) out.push('home');
      if (now.trouble && now.trouble !== prev.trouble) out.push('trouble');
      if (scope !== 'village') {
        if (now.partnerHere && !prev.partnerHere) out.push('partner');
        if (now.partnerDead && !prev.partnerDead) out.push('bereaved');
      } else if (!!now.need !== !!prev.need) out.push('need');
      if ((now.ties | 0) > (prev.ties | 0)) out.push('word');
      var heard = now.word && (now.word.day | 0) > (prev.day | 0) ? now.word : null;
      if (heard) {
        if (prev.fed === false && heard.fed && !(prev.room === false && !heard.room)) out.push('haven-food');
        if (prev.room === false && heard.room && !(prev.fed === false && !heard.fed)) out.push('haven-room');
      }
      return out;
    },
    // applicantSinceWords(app, keys): what the card says has changed since
    // they last asked, in their words (at most two things). Pure.
    applicantSinceWords(app, keys) {
      if (!app || !keys || !keys.length) return '';
      var ov = ((this.state && this.state.otherVillages) || []).find(function (o) { return o && o.id === app.fromVillage; }) || {};
      var home = ov.name || 'home', self = this;
      var first = function (n) { return String(n || '').split(' ')[0]; };
      var face = (ov.roster || []).find(function (q) { return q && q.id === app.faceId; }) || {};
      var partner = (ov.roster || []).find(function (q) { return q && q.id === face.partner; }) || {};
      var tieName = null;
      try {
        var v = this.state.village || {}, cf = v.cameFrom || {}, hf = v.homeOf || {};
        var ours = (v.roster || []).filter(function (id) { return (cf[id] === ov.id || hf[id] === ov.id) && !(self.deadMarked && self.deadMarked(id)); });
        if (ours.length && this.displayName) tieName = first(this.displayName(ours[ours.length - 1]));
      } catch (e) { console.warn('[membership] since tie', e && e.message); }
      var W = {
        reason: 'It is not what I came about before.',
        home: ov.famine ? 'Since I last asked, the stores at ' + home + ' ran out.' : 'Since I last asked, the stores at ' + home + ' ran low.',
        trouble: 'Since I last asked, things at ' + home + ' got worse.',
        partner: 'Since I last asked, ' + (first(partner.name) || 'my partner') + ' came to you.',
        bereaved: 'Since I last asked, I buried ' + (first(partner.name) || 'the one I loved') + '.',
        word: 'Since I last asked, ' + (tieName || 'one of ours') + ' at Haven sent word for me.',
        need: '',
        'haven-food': 'Word reached ' + home + ' that Haven can feed one more now.',
        'haven-room': 'Word reached ' + home + ' that Haven has a roof to spare now.',
      };
      var said = [];
      for (var i = 0; i < keys.length && said.length < 2; i++) if (W[keys[i]]) said.push(W[keys[i]]);
      return said.join(' ');
    },
    // genApplicant(pick): the application of a real person in a real
    // village ({ov, face, cause} from applicantResolveTick). They are the
    // one who leaves that village if accepted (takeMigrant by faceId).
    // With no pick: the person most minded to go today (a peek; nobody is
    // invented, and nobody with no reason to leave is sent).
    genApplicant(pick1) {
      if (!pick1) pick1 = this.applicantResolveTick({ peek: true });
      if (!pick1 || !pick1.ov || !pick1.face) return null;
      var ov = pick1.ov, face = pick1.face;
      var home = ov.name || 'home';
      var occs = ['cook', 'carpenter', 'nurse', 'farmer', 'mechanic', 'teacher', 'hunter', 'forager', 'builder'];
      var occ = face.formerOccupation || occs[(String(face.id).length + (face.age | 0)) % occs.length];
      var partnerName = 'my partner';
      try {
        var pid = (ov.goneToHaven || {})[face.partner];
        if (pid) partnerName = String(this.displayName(pid)).split(' ')[0];
      } catch (e) { console.warn('[membership] applicant partner', e && e.message); }
      var regard = ov.opinion || 0;
      var reasons = { partner: partnerName + ' is with you. I am coming to them.' };
      reasons[pick1.cause] = this.applicantOwnReason(ov, face, pick1.cause) || reasons[pick1.cause];
      if (!reasons[pick1.cause]) reasons[pick1.cause] = 'Word of Haven reached ' + home + '. I want to see if it is true.';
      var app = {
        id: 'mig_' + face.id, faceId: face.id, name: face.name, age: face.age, temperament: face.temperament || null,
        formerOccupation: occ, charId: null, keepName: true,
        reputation: regard >= 20 ? 'good' : regard <= -20 ? 'bad' : 'unknown',
        fromVillage: ov.id, fromVillageName: ov.name, cause: pick1.cause,
        day: (this.state.scholar || {}).day || 0,
        reason: reasons[pick1.cause],
      };
      // Asking again after a no: the card says what changed since (their words).
      try {
        var prev = ((this.mshipState().turnedAway) || {})['p:' + face.id];
        if (prev && prev.life) {
          var ch = this.applicantChanges(prev.life, this.applicantLife(app), 'person');
          if (ch.length) {
            app.since = ch;
            // When their new reason is itself the change (the stores ran out,
            // a partner came to Haven), it is said once, as what changed.
            var own = { famine: 'home', shortage: 'home', trouble: 'trouble', partner: 'partner', ties: 'word' }[pick1.cause];
            var told = ch.indexOf('reason') >= 0 || (own && ch.indexOf(own) >= 0);
            var rest = told ? ch.filter(function (k) { return k !== 'reason' && k !== own && !(pick1.cause === 'trouble' && k === 'bereaved'); }) : ch;
            var w = this.applicantSinceWords(app, rest);
            if (told) app.reason = 'Since I last asked: ' + app.reason + (w ? ' ' + w : '');
            else if (w) app.reason = w + ' ' + app.reason;
          }
        }
      } catch (e) { console.warn('[membership] since', e && e.message); }
      return app;
    },
    // havenNightsWithOneMore(extra): the evening header's count of Haven's
    // food (game.js pantryDaysEstimate: the stores over the measured draw,
    // whole nights; heads x 2000 before any day is measured) with the
    // newcomers' own need added to the draw. The one count the player sees
    // (the lead 2026-12-24); the put-by rule above is a different question
    // and its count is never shown. Pure.
    havenNightsWithOneMore(extra) {
      var v = this.state.village || {};
      var pk = 0;
      for (var i = 0; i < (v.pantry || []).length; i++) pk += (v.pantry[i].kcalEach || 0) * (v.pantry[i].units || 1);
      var draw = this.havenDrawWithMore(extra);
      return draw > 0 ? Math.floor(pk / draw) : null;
    },
    // havenDrawWithMore(extra): the draw the evening header divides by
    // (the measured net burn, or heads x 2000 before any day is measured),
    // with the newcomers' own need added. Pure.
    havenDrawWithMore(extra) {
      var v = this.state.village || {};
      var add = (extra || 0) * 2000;
      if (!(v.burnHistory || []).length) return (((v.roster || []).length) || 12) * 2000 + add;
      var b = null;
      try { b = this.pantryNetBurn ? this.pantryNetBurn() : null; } catch (e) { console.warn('[membership] burn', e && e.message); }
      return (b == null ? 0 : b) + add;
    },
    // applicationFoodWords(fs): what the card says about feeding one more,
    // from the real stores (foodSupports(1)): the nights the stores hold with
    // them in, and whether the day's food carries them. It says only what it
    // knows: no nights when the stores are empty, and one count of nights,
    // the evening header's (havenNightsWithOneMore). The yes or no is
    // judgeApplication's fed field; the bot reads that, not these words.
    applicationFoodWords(fs) {
      fs = fs || {};
      var n = fs.nightsShown;
      var held = (fs.stores | 0) <= 0 ? 'there are no stores' : n == null ? 'the stores are not being drawn on' : 'the stores hold ' + (n === 1 ? '1 night' : n + ' nights') + ' with them in';
      if (fs.ok && fs.dailyOk) return 'The day\'s food carries one more; ' + held + '.';
      if (fs.ok) return 'The day\'s food falls short, but ' + held + '.';
      // The reserve the answer wants (the lead's c, 2026-12-24), in the
      // header's own nights: the put-by (reserveNights of everyone's eating,
      // the newcomer too) over the header's draw with them in, so the card
      // carries one kind of night and the two counts compare.
      // Advice, not a gate (the lead 2026-12-25): Accept is always there.
      var want = fs.reserveShown > 0 ? 'Haven\'s people would want ' + fs.reserveShown + ' nights put by before taking anyone in' : 'Haven\'s people would want more put by before taking anyone in';
      if (fs.hardSeason && fs.dailyOk) return 'A hard season is ahead, and ' + want + '; ' + held + '.';
      // In a hard season a short day is a no whatever the stores hold
      // (foodSupports): the card says that, not a reserve it may already have.
      if (fs.hardSeason) return 'The day\'s food falls short of one more, and with a hard season ahead Haven\'s people would not spend the stores on another mouth; ' + held + '.';
      return 'The day\'s food falls short of one more, and ' + want + '; ' + held + '.';
    },
    // judgeApplication: the pipeline. Reputation, skills, mouths, roof —
    // and, for village-to-village applicants, the home village's standing.
    judgeApplication(app) {
      var score = 50, reasons = [];
      if (!app) return { score: 0, reasons: ['No application.'], fed: false };
      // REPUTATION: what have we heard?
      if (app.reputation === 'good') { score += 20; reasons.push('Word of them is good.'); }
      else if (app.reputation === 'bad') { score -= 30; reasons.push('You\'ve heard bad things.'); }
      else { reasons.push('Nobody knows them.'); }
      // SKILLS: what do they offer that the village needs?
      var occ = String(app.formerOccupation || '').toLowerCase();
      var needy = false;
      for (var i = 0; i < NEEDY_OCC.length; i++) {
        if (occ.indexOf(NEEDY_OCC[i]) >= 0) { needy = true; break; }
      }
      if (needy) { score += 10; reasons.push('A ' + app.formerOccupation + ' — the village could use one.'); }
      // FOOD: another mouth the pantry can (or can't) feed, with their work
      var fs = this.foodSupports(1, [app]);
      if (fs.ok) score += 15; else score -= 20;
      var fed = !!fs.ok;
      var foodAt = reasons.length;
      reasons.push(this.applicationFoodWords(fs));
      // ROOF
      var g = this.growthStatus();
      if (g.room > 0) { score += 10; reasons.push('There\'s roof to spare.'); }
      else { score -= 10; reasons.push('They\'d sleep rough.'); }
      // HOME STANDING (village-to-village): the village's name travels with them
      if (app.fromVillage) {
        var mod = this.villageStandingOf(app.fromVillage);
        if (mod >= 5) { score += 10; reasons.push(app.fromVillageName + ' vouches by reputation.'); }
        else if (mod <= -5) { score -= 10; reasons.push('Nobody trusts ' + (app.fromVillageName || 'that place') + '.'); }
        if (this.isAllied('haven', app.fromVillage)) { score += 10; reasons.push('They\'re one of an allied village — nearly one of ours already.'); }
      }
      return { score: Math.max(0, Math.min(100, score)), reasons: reasons, fed: fed, foodAt: foodAt };
    },

    acceptApplication(appId) {
      var m = this.mshipState();
      var idx = -1;
      for (var i = 0; i < m.applications.length; i++) if (m.applications[i].id === appId) { idx = i; break; }
      if (idx < 0) return null;
      var app = m.applications[idx];
      // BIG INTAKES get debated: the village weighs in, then you decide —
      // overruling a hostile room costs trust. Decisions, not chores.
      var g = this.growthStatus();
      var weekIntakes = this._weekIntakes();
      if (g.room <= 0 || (g.used + m.arrivals.length) >= g.housing + 3 || weekIntakes >= 3) {
        this.debateIntake(app);
        if (app.debateAgainst >= 60) {
          this.say(`You overrule the room. They'll remember that.`);
          var t = (this.state.village.trust || {});
          var roster = this.state.village.roster || [];
          for (var k = 0; k < roster.length; k++) {
            var rid = roster[k];
            if (rid === this.villagerId) continue;
            t[rid] = Math.max(0, (t[rid] || 20) - 3);
          }
        }
      }
      m.applications.splice(idx, 1);
      app.status = 'accepted';
      app.arriveDay = (this.state.scholar.day || 0) + 2 + Math.floor(R() * 3);
      m.arrivals.push(app);
      this.joinLogNote(app, { answer: 'accept', answerDay: (this.state.scholar || {}).day || 0 });
      m.intakesThisWeek = weekIntakes + 1;
      this.say(`Accepted. ${app.name} is walking. They'll reach Haven in a few days — membership starts when they arrive, but the village already counts them.`);
      try { if (this.journalNote) this.journalNote('village', 'application', 'Accepted ' + app.name + '. Arrives ~day ' + app.arriveDay + '.'); } catch (e) {}
      return true;
    },

    // letterGone(app): the applicant came to Haven by another road ('here':
    // closes at once, at no cost, saying nothing), or is dead or their
    // village is gone ('unknown': no word of it reaches Haven, so the letter
    // simply runs out as unanswered, at no cost, in the same words as any
    // other), or neither (null).
    letterGone(app) {
      if (!app) return null;
      var ov = null;
      try { ov = app.fromVillage && this._otherVillage ? this._otherVillage(app.fromVillage) : null; } catch (e) { console.warn('[membership] letter village', e && e.message); }
      if (ov && app.faceId && (ov.goneToHaven || {})[app.faceId]) return 'here';
      if (!app.fromVillage) return null;
      if (!ov || ov.extinct) return 'unknown';
      if (app.faceId && Array.isArray(ov.roster)) {
        var f = ov.roster.find(function (p) { return p && p.id === app.faceId; });
        if (!f || f.alive === false) return 'unknown';
      }
      return null;
    },

    // lettersWaitOut(day): JOIN LETTERS WAIT (agent decision, the lead's,
    // 2026-12-26; silence is an answer, hierarchy.js silenceWaitOut). A
    // letter has no clock until the evening the player could first have read
    // it at Haven (heard: older saves' letters too); then it waits
    // fireWaitDays like any card, and the silence is a refusal at exactly a
    // refusal's cost (refuseApplication itself, its words muted), taken once.
    // The inbox frees with it.
    lettersWaitOut(day) {
      var m = null;
      try { m = this.mshipState(); } catch (e) { return; }
      var apps = (m && m.applications) || [];
      if (!apps.length) return;
      var here = false;
      try { here = !!(this.playerAtHaven && this.playerAtHaven()); } catch (e) { console.warn('[membership] letters presence', e && e.message); }
      var self = this;
      apps.slice().forEach(function (app) {
        try {
          var gone = self.letterGone(app);
          if (gone === 'here') {
            var i0 = m.applications.indexOf(app); if (i0 >= 0) m.applications.splice(i0, 1);
            self.joinLogNote(app, { answer: 'came', answerDay: day });
            return;
          }
          if (app.heard == null) {
            if (here) app.heard = Math.max(app.day != null ? app.day : day - 1, day - 1);
            return;
          }
          if (!self.fireWaitOver(app.heard, day)) return;
          if (gone === 'unknown') {
            var i1 = m.applications.indexOf(app); if (i1 >= 0) m.applications.splice(i1, 1);
            self.joinLogNote(app, { answer: 'lapsed', answerDay: day });
          } else {
            var said = [], realSay = self.say;
            self.say = function (t) { said.push(t); };
            try { self.refuseApplication(app.id); } finally { self.say = realSay; }
            self.joinLogNote(app, { answer: 'silence', answerDay: day });
          }
          if (here) self.say(`📨 ${app.name}${app.fromVillageName ? ' of ' + app.fromVillageName : ''} waited ${self.fireWaitWords(self.fireWaitDays())} for an answer to their letter and heard nothing. The chance has passed.`);
          try { self.tele('silence_answer', { kind: 'app', here: here }); } catch (e) { console.warn('[membership] letters tele', e && e.message); }
        } catch (e) { console.warn('[membership] letter wait', e && e.message); }
      });
    },

    refuseApplication(appId) {
      var m = this.mshipState();
      var idx = -1;
      for (var i = 0; i < m.applications.length; i++) if (m.applications[i].id === appId) { idx = i; break; }
      if (idx < 0) return null;
      var app = m.applications[idx];
      try {
        var asks = this.applicationAsks(app), day = (this.state.scholar || {}).day || 0;
        m.turnedAway = m.turnedAway || {};
        var life = this.applicantLife(app);
        if (app.faceId) m.turnedAway['p:' + app.faceId] = { asks: asks, day: day, life: life };
        if (app.fromVillage) m.turnedAway['v:' + app.fromVillage] = { asks: asks, day: day, life: life };
      } catch (e) { console.warn('[membership] turned away', e && e.message); }
      m.applications.splice(idx, 1);
      this.joinLogNote(app, { answer: 'refuse', answerDay: (this.state.scholar || {}).day || 0 });
      this.say(`You turn ${app.name} away. The road takes them. Word travels about that, too.`);
      try {
        this.seedGossip('refused_' + app.id, { generous: -4 }, (this.npcIds ? this.npcIds().slice(0, 3) : []));
        var bs = this.betrayalState ? this.betrayalState() : null;
        if (bs) bs.strangersHeard = (bs.strangersHeard || 0) + 1;
      } catch (e) {}
      return true;
    },

    // debateIntake: the village weighs a big intake. Weighted by trust —
    // the people you trust most count most. Sets app.debateAgainst (0-100).
    debateIntake(app) {
      var v = this.state.village || {};
      var roster = v.roster || [];
      var trust = v.trust || {};
      var forW = 0, againstW = 0;
      var voices = [];
      for (var i = 0; i < roster.length; i++) {
        var id = roster[i];
        if (id === this.villagerId) continue;
        var t = trust[id] || 20;
        // temperament: the generous welcome, the territorial resist
        var rc = null;
        try { rc = (v.rosterChars || {})[id]; } catch (e) {}
        var temper = rc && rc.temperament ? String(rc.temperament) : '';
        var welcoming = /generous|warm|kind|welcoming/.test(temper);
        var wary = /suspicious|territorial|cold|wary/.test(temper);
        var w = 10 + t;
        if (welcoming || (!wary && R() < 0.5)) { forW += w; }
        else { againstW += w; if (voices.length < 3) voices.push(id); }
      }
      var total = forW + againstW;
      app.debateAgainst = total > 0 ? Math.round(againstW / total * 100) : 50;
      var names = voices.map(function (vid) {
        try { return String(this.displayName(vid)).split(' ')[0]; } catch (e) { return 'someone'; }
      }, this).join(', ');
      this.say(`The village debates ${app.name}. ${app.debateAgainst >= 60 ? 'The room is cold — ' + (names || 'too many') + ' against. "More mouths, same fire."' : app.debateAgainst >= 40 ? 'Split room. Some for, some against. It\'s your call.' : 'Warm, mostly. "One more pair of hands."'} (${100 - app.debateAgainst}% for.)`);
      return app.debateAgainst;
    },

    _weekIntakes() {
      var m = this.mshipState();
      var day = (this.state.scholar || {}).day || 0;
      var week = Math.floor(day / 7);
      if (m.intakeWeek !== week) { m.intakeWeek = week; m.intakesThisWeek = 0; }
      return m.intakesThisWeek || 0;
    },

    // arrivalTick: the accepted walk in.
    arrivalTick() {
      try {
        var m = this.mshipState();
        var day = (this.state.scholar || {}).day || 0;
        var v = this.state.village || {};
        for (var i = m.arrivals.length - 1; i >= 0; i--) {
          var app = m.arrivals[i];
          if ((app.arriveDay || 0) > day) continue;
          m.arrivals.splice(i, 1);
          // A wayfarer taken in at the gate asks and is answered at once (w14).
          if (app.via && !app.logKey) { this.joinLogRequest(app, app.via); this.joinLogNote(app, { answer: 'accept', answerDay: app.day != null ? app.day : day }); }
          v.roster = v.roster || [];
          // ensure a character record exists
          var nid = app.charId || app.id;
          // DEAD-ID EXCLUSION, BACKSTOP (sim-deadid-a, 2026-11-02):
          // an application accepted BEFORE the applicant died must
          // still never walk in. Refused honestly, not silently —
          // one generic non-arrival line. This names no burial and
          // no prior life: identity-aware narration is a separate
          // future arm and is deliberately not built here.
          var _deadArrival = false;
          try { _deadArrival = this.deadMarked ? !!this.deadMarked(nid) : false; } catch (e2) {}
          if (_deadArrival) {
            this.joinLogNote(app, { arriveFailed: 'dead' });
            this.say(`Word came too late: ${app.name} never made it — they're already gone.`);
            try { if (this.journalNote) this.journalNote('village', 'arrival-refused', app.name + ' never arrived — already gone.'); } catch (e2) {}
            continue;
          }
          if (v.roster.indexOf(nid) >= 0) continue;
          // PEOPLE ARE FINITE (Steve 2026-11-17): they leave their village to
          // come, whether it likes it or not. Only an emptied world sends no one.
          var mig = this.takeMigrant(app.fromVillage, app.name, { road: !!app.road, faceId: app.faceId || null });
          if (!mig.ok && mig.reason === 'gone') {
            this.joinLogNote(app, { arriveFailed: 'gone' });
            this.say(`Word came back from ${app.fromVillageName || 'their village'}: ${app.name} isn't coming. They are not there to leave any more.`);
            try { if (this.journalNote) this.journalNote('village', 'arrival-refused', app.name + ' never came: gone from ' + (app.fromVillageName || 'their village') + '.'); } catch (e2) { console.warn('[membership] journal', e2 && e2.message); }
            continue;
          }
          if (!mig.ok) {
            this.joinLogNote(app, { arriveFailed: 'none-left' });
            this.say(app.road ? `${app.name} never comes. Whoever was on that road settled somewhere else.` : `Word came back: ${app.name} isn't coming. There is no one left out there to come.`);
            try { if (this.journalNote) this.journalNote('village', 'arrival-refused', app.name + ' never came: no village has anyone left.'); } catch (e2) { console.warn('[membership] journal', e2 && e2.message); }
            continue;
          }
          if (!mig.road) { app.fromVillage = mig.id; app.fromVillageName = mig.name; }
          v.roster.push(nid);
          if (app.logKey) this.joinLogNote(app, { arriveDay: day, rosterId: nid });
          // Who they left: their village remembers where they went (a
          // partner may follow), and Haven where they came from.
          if (!mig.road && mig.id) {
            v.cameFrom = v.cameFrom || {}; v.cameFrom[nid] = mig.id;
            var _ovFrom = this._migVillage(mig.id);
            if (_ovFrom && mig.face && mig.face.id) { _ovFrom.goneToHaven = _ovFrom.goneToHaven || {}; _ovFrom.goneToHaven[mig.face.id] = nid; }
          }
          // RECRUIT-GHOST FIX (journey deepening r11 2026-10-13): a bare
          // roster id is an un-talkable ghost (vpOf misses -> startConvo
          // null). Hydrate the person once, here, at arrival.
          try { if (this.ensureRosterPerson) this.ensureRosterPerson(nid, app); } catch (e2) {}
          if (this.bringTheirThings) this.bringTheirThings(nid, mig.face);
          if (this.recordLifeseedEvent) this.recordLifeseedEvent(nid, 'welcomed');
          var t = v.trust || (v.trust = {});
          if (t[nid] == null) t[nid] = 20;
          // PARTY-BOND (2026-10-12): arrival day — newcomers (<14d) get
          // paired with veterans on outdoor work, not sent out first.
          try { v.arrivedDay = v.arrivedDay || {}; v.arrivedDay[nid] = day; } catch (e2) {}
          this.say(mig.road ? `🚶 ${app.name} walks in off the road — pack light, eyes wide. Haven grows by one. (${v.roster.length} souls.)` : `🚶 ${app.name} walks in from ${mig.name} — pack light, eyes wide. Haven grows by one. (${v.roster.length} souls.)`);
          try { if (this.journalNote) this.journalNote('village', 'arrival', app.name + ' arrived and joined.'); } catch (e) {}
          this.memberReactions(nid);
        }
      } catch (e) {}
    },

    // memberReactions: the village notices newcomers. The generous welcome,
    // the territorial resent. Temperament, not a dice roll on nothing.
    memberReactions(nid) {
      try {
        var v = this.state.village || {};
        var roster = v.roster || [];
        var t = v.trust || {};
        var said = 0;
        for (var i = 0; i < roster.length && said < 2; i++) {
          var id = roster[i];
          if (id === this.villagerId || id === nid) continue;
          var rc = null;
          try { rc = (v.rosterChars || {})[id]; } catch (e) {}
          var temper = rc && rc.temperament ? String(rc.temperament) : '';
          var nm = 'Someone';
          try { nm = String(this.displayName(id)).split(' ')[0]; } catch (e2) {}
          if (/generous|warm|kind|welcoming/.test(temper)) {
            t[nid] = Math.min(100, (t[nid] || 20) + 4);
            if (R() < 0.4 && said < 2) { this.say(`${nm} shows the newcomer where the water is. Small kindnesses, fast.`); said++; }
          } else if (/suspicious|territorial|cold/.test(temper)) {
            t[nid] = Math.max(0, (t[nid] || 20) - 3);
            if (R() < 0.3 && said < 2) { this.say(`${nm} watches the newcomer the way you watch weather.`); said++; }
          }
        }
      } catch (e) {}
    },

    // ---------- 6. NETWORK SCALING (nodes & edges) ----------

    // regionalStanding: a village's weight in the region. Its own notability
    // PLUS its members' fame — a famous member raises the whole village.
    // This is the number other villages judge by, and the network stage's
    // gravity well. Works for home and away villages alike.
    regionalStanding(village) {
      var v = village || this.state.village || {};
      var standing = 0;
      try {
        if (v === this.state.village || v.id === 'haven' || !v.id) {
          standing += this.villageNotability ? this.villageNotability() : 0;
        } else {
          standing += (v.viewership || 10);
          standing += ((v.population || 10) - 10);
        }
      } catch (e) {}
      // member fame: deeds raise the village
      try {
        var fame = 0;
        var ag = this.agencyState ? this.agencyState() : null;
        if (ag && ag.ach) {
          for (var i = 0; i < ag.ach.length; i++) fame += (ag.ach[i].mag || 0);
        }
        standing += Math.round(fame / 4);
      } catch (e) {}
      return Math.round(standing);
    },

    // villageStandingOf: standing for any village by id ('haven' = home).
    villageStandingOf(villageId) {
      if (!villageId || villageId === 'haven') return this.regionalStanding();
      var ov = null;
      try { ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; }); } catch (e) {}
      if (!ov) return 0;
      return this.regionalStanding(ov);
    },

    // Alliances: villages that recognize each other's members. Stored both
    // sides; the network stage will grow diplomacy on top of this.
    formAlliance(villageId) {
      var m = this.mshipState();
      if (m.allies.indexOf(villageId) < 0) m.allies.push(villageId);
      try {
        var ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; });
        if (ov) { ov.allies = ov.allies || []; if (ov.allies.indexOf('haven') < 0) ov.allies.push('haven'); }
      } catch (e) {}
      var nm = 'them';
      try {
        var ov2 = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; });
        nm = (ov2 && ov2.name) || nm;
      } catch (e) {}
      this.say(`An understanding with ${nm}: their people are nearly ours, and ours nearly theirs. The network has one more thread.`);
      return true;
    },

    isAllied(aId, bId) {
      try {
        if (aId === 'haven' || !aId) return (this.mshipState().allies || []).indexOf(bId) >= 0;
        var ov = (this.state.otherVillages || []).find(function (x) { return x.id === aId; });
        return ov && (ov.allies || []).indexOf(bId) >= 0;
      } catch (e) { return false; }
    },

    // recognizedAbroad: "one of ours" extends across alliances. An allied
    // village treats your members as guests — meal, roof, the benefit of
    // the doubt. THE hook the network stage builds on.
    recognizedAbroad(vid, otherVillage) {
      if (!this.isMember(vid)) return false;
      if ((this.state.village.severed || {})[vid]) return false;
      var ovId = otherVillage && otherVillage.id;
      if (!ovId) return false;
      return this.isAllied('haven', ovId);
    },

    // memberReputationAbroad: the village's name travels with its people.
    // Returns a standing modifier other villages' judgments can apply.
    // WIRED (break-it regional 2026-10-09): the petition judgment in
    // betrayal.js — "We've heard about Haven" is the reputation-abroad
    // moment. (The old comment claimed judgeApplication used it; it never
    // did — the hook was dead.)
    memberReputationAbroad(vid) {
      if (!this.isMember(vid)) return -10; // the severed carry the cut with them
      var st = this.regionalStanding();
      if (st >= 60) return 10;
      if (st >= 40) return 5;
      if (st >= 20) return 0;
      return -5;
    },

    // proposeAlliance: an understanding, sealed with a feast. NOT a link —
    // no tribute, no bowing, no primary. Their fire opens to our people and
    // ours to theirs (recognizedAbroad becomes real: the guest's meal).
    // This is what formAlliance was built for — it had no callers, and the
    // "already allies" bonuses in judgeLink/judgeApplication were
    // unreachable. Played: opinion-gated (they must know Haven), feast-priced
    // (1,500 real kcal), knowledge-gated (no proposing to the unheard-of).
    // (Regional audit 2026-10-09.)
    // allianceBlock(villageId): the one rule for whether an understanding
    // can be proposed today — {ok, gate, why}. proposeAlliance refuses on
    // it, and the fire's list reads it, so the list never offers a press
    // the proposal would refuse (w8 2026-12-22: trade-linked villages were
    // offered and then refused). gate: unknown | linked | allied | regard
    // | feast. "Linked" is linkWith: every kind, overlord, underling,
    // covenant and trade.
    allianceBlock(villageId) {
      var ov = null;
      try { ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; }); } catch (e) { console.warn('[membership] allianceBlock', e && e.message); }
      var nm = (ov && ov.name) || 'them';
      if (!ov || (this.knowsVillage && !this.knowsVillage(ov))) return { ok: false, gate: 'unknown', why: 'You don\'t know them well enough to propose anything.' };
      if (this.linkWith && this.linkWith(villageId)) return { ok: false, gate: 'linked', why: 'There is already a link. One organization, one link — tend it.' };
      if (this.isAllied('haven', villageId)) return { ok: false, gate: 'allied', why: 'The understanding with ' + nm + ' already holds.' };
      var opinion = ov.opinion || 0;
      if (opinion < 10) return { ok: false, gate: 'regard', why: `${nm} isn't ready for an understanding — they don't know Haven well enough yet. (Regard: ${opinion}. Sit at their fire. Share food. Study their book.)` };
      var have = 0;
      try { have = this.pantryKcal ? this.pantryKcal() : 0; } catch (e) { console.warn('[membership] allianceBlock pantry', e && e.message); }
      if (have < 1500) return { ok: false, gate: 'feast', why: `An understanding is sealed with a feast — 1,500 kcal. The pantry holds ${Math.round(have).toLocaleString()}. Not yet.` };
      return { ok: true, gate: null, why: '' };
    },
    proposeAlliance(villageId) {
      var ov = null;
      try { ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; }); } catch (e) { console.warn('[membership] otherVillages', e); }
      var nm = (ov && ov.name) || 'them';
      var blk = this.allianceBlock(villageId);
      if (!blk.ok) { this.say(blk.why); return null; }
      try { this._removePantryKcal(1500); } catch (e) {}
      this.formAlliance(villageId);
      if (this._nudgeOpinion) this._nudgeOpinion(villageId, 5);
      // Their people ate at the feast that sealed it (applicantDeed).
      try { this.applicantDeed(villageId, 'feast'); } catch (eD) { console.warn('[membership] feast deed', eD && eD.message); }
      try { if (this.journalNote) this.journalNote('village', 'alliance', 'Understanding with ' + nm + ', sealed with a feast. Their fire is open to our people.'); } catch (e) {}
      this.say(`🤝 An understanding with ${nm}, sealed with a feast (1,500 kcal from the pantry). Their fire is open to our people — and ours to theirs. No tribute, no bowing. Just: we know each other now.`);
      return true;
    },

    // guestMeal: the alliance, played. An allied village's fire is open —
    // a guest's meal, once per village per day. Real food from THEIR pantry
    // (they feel it), honest when the pot is empty. Guests, not locusts.
    // (Regional audit 2026-10-09: recognizedAbroad had no callers.)
    // DRIFTER BREAK-IT 2026-10-09: three holes closed —
    //  (1) FACE-TO-FACE: the meal had no distance gate while every sibling
    //      verb (talk, study, petition) refuses from afar — a guest's meal
    //      was eatable from across the map. Now dist>1 refuses, same voice
    //      as villageTalk.
    //  (2) TIME COST: the meal charged zero ticks (talk charges 64) — an
    //      instant 1500 kcal, violating "everything costs time, time and
    //      calories, or just calories" (DIRECTIVES). Now tickAction(32):
    //      a meal takes a while; you're a guest, you sit.
    //  (3) catchUpSim first (like villageTalk): they've lived since you
    //      last looked — the pantry you eat from is today's, not genesis.
    guestMeal(villageId) {
      var ov = null;
      try { ov = (this.state.otherVillages || []).find(function (x) { return x.id === villageId; }); } catch (e) {}
      if (!ov) return null;
      var nm = ov.name || 'them';
      if (!this.recognizedAbroad(this.villagerId, ov)) {
        this.say('Their fire is not open to you. Earn an understanding first.');
        return null;
      }
      // FACE-TO-FACE (drifter break-it 2026-10-09): a guest's meal is eaten
      // at their fire, not ordered from across the map. Same gate as talk.
      var pdx = Math.abs((ov.x || 0) - ((this.map && this.map.px) || 0));
      var pdy = Math.abs((ov.y || 0) - ((this.map && this.map.py) || 0));
      if (pdx + pdy > 1) {
        this.say('You\'re not at ' + nm + '. Walk there first — a guest\'s meal happens face to face.');
        return null;
      }
      // they've lived since you last looked (same as villageTalk)
      try { this.catchUpSim(ov); } catch (e) {}
      var day = (this.state.scholar || {}).day || 0;
      var m = this.mshipState();
      m.lastGuestMeal = m.lastGuestMeal || {};
      if (m.lastGuestMeal[villageId] === day) {
        this.say('They already fed you today. Guests, not locusts.');
        return null;
      }
      var s = this.state.scholar || {};
      var cap = 3000;
      try { cap = this.kcalCap ? this.kcalCap() : 3000; } catch (e) {}
      var before = s.kcal || 0;
      // A FULL PLAYER ISN'T SERVED (break-it regional 2026-10-09): the old
      // code charged their pantry 1,500 and served whatever fit under the
      // cap — a full belly burned 1,500 of the ally's food for +0. Guests,
      // not locusts: come back hungry.
      var room = cap - before;
      var serve = Math.min(1500, Math.max(0, room));
      if (serve <= 0 || (ov.pantryKcal || 0) < serve) {
        if ((ov.pantryKcal || 0) < 1500) {
          this.say(`Their pot is nearly empty too — ${nm} shares the embarrassment, not the meal. (Their pantry: ${Math.round(ov.pantryKcal || 0).toLocaleString()} kcal.)`);
        } else {
          this.say(`You're full — and ${nm}'s pot isn't bottomless. Don't waste their food; come back hungry.`);
        }
        return null;
      }
      ov.pantryKcal -= serve;
      s.kcal = before + serve;
      this.recordHarvestIntake(this.captureIntakeEater(this.villagerId),[{kcal:serve,nourishment:serve}],'guest');
      var gained = serve;
      m.lastGuestMeal[villageId] = day;
      if (this._nudgeOpinion) this._nudgeOpinion(villageId, 2);
      // TIME COST (drifter break-it 2026-10-09): a guest's meal takes a
      // while — you sit, you eat, you're company. Named cost, no free lunch.
      try { this.tickAction(32); } catch (e) {}
      this.say(`🍲 ${nm} feeds you from their pot — a guest's meal, +${gained.toLocaleString()} kcal. "Eat. You're one of the understood." Their pantry feels it; so does their regard.`);
      return gained;
    },

    // ---------- 7. DAILY ----------

    // loanedReturnTick: the loaned walk back in when their days are served —
    // the accord gesture and the aid demand both promise three days, and the
    // return is said aloud. (Regional audit 2026-10-09: m.loaned was
    // write-only — nobody came home because nobody tracked the leaving.)
    loanedReturnTick() {
      try {
        var m = this.mshipState();
        if (!m.loaned) return;
        var day = (this.state.scholar || {}).day || 0;
        if (day < (m.loaned.untilDay || 0)) return;
        var nm = 'Someone';
        // REP-NAME HONESTY (travel longsim r4 2026-10-12): a stranger
        // descriptor's first word is not a name — "A walks back in" read
        // broken. Descriptors are used whole via _repName.
        try { nm = this._repName({ id: m.loaned.vid }); } catch (e) {}
        var to = m.loaned.to;
        var lvid = m.loaned.vid;
        m.loaned = null;
        var tonm = 'them';
        try { tonm = this._ovName ? this._ovName(to) : tonm; } catch (e2) {}
        // NAMED NON-VILLAGE POSTINGS (journey-scale r15): 'the world feed'
        // and 'the first court' are not villages — _ovName degrades to
        // "them" and the line read "days at them's fire". They read as
        // places instead: "days in the light" / "days in the first court".
        var _placeWord = { 'the world feed': 'the light', 'the first court': 'the first court' };
        var _place = _placeWord[to] || null;
        // BREAK-IT travel r12 (sibling): same dead-class as awayParties —
        // a loaned representative killed while "abroad" (their node never
        // moves) doesn't walk back in. The death was already said aloud.
        var ldead = false;
        try { var _lvp = this.vpOf ? this.vpOf(lvid) : null; if (_lvp && _lvp.dead) ldead = true; } catch (e0) {}
        if (ldead) this.say(_place ? `Word comes late: ${nm} never made it home from ${_place}.`
                                   : `Word comes late: ${nm} never made it home from ${tonm}'s fire.`);
        else if (_place) this.say(`${nm} walks back in — days in ${_place}, served. Still ours; membership never needed presence.`);
        else this.say(`${nm} walks back in — days at ${tonm}'s fire, served. Still ours; membership never needed presence.`);
      } catch (e) {}
    },

    // awayPartiesReturnTick: the away parties (raid/defense/trade) walk back
    // in when their days are served — said aloud, like the loaned return.
    // Trade favors deliver their priced repayment WITH the party ("repaid
    // after", not instantly on sending). Raid-wound recoveries are announced
    // too: a week of healing is a week, honestly kept.
    // DRIFTER BREAK-IT 2026-10-10: state.raidParty/covenantAway/tradeAway
    // were write-only — nobody ever came home because nobody tracked the
    // leaving. Parties ride m.awayParties now; this is the other half.
    awayPartiesReturnTick() {
      try {
        var m = this.mshipState();
        if (!m) return;
        var day = (this.state.scholar || {}).day || 0;
        var ps = m.awayParties || [];
        if (ps.length) {
          var keep = [];
          for (var i = 0; i < ps.length; i++) {
            var p = ps[i];
            if (day < (p.untilDay || 0)) { keep.push(p); continue; }
            var living = [], gone = [];
            try {
              var vs = p.vids || [];
              for (var j = 0; j < vs.length; j++) {
                var _nmj = String(this.displayName(vs[j])).split(' ')[0];
                var _dead = false;
                try { var _vpj = this.vpOf ? this.vpOf(vs[j]) : null; if (_vpj && _vpj.dead) _dead = true; } catch (e2b) {}
                (_dead ? gone : living).push(_nmj);
              }
            } catch (e2) {}
            var tonm = 'the road';
            try { tonm = (this._ovName && p.to) ? this._ovName(p.to) : (p.to || tonm); } catch (e3) {}
            var kindWord = p.kind === 'raid' ? 'the raid' : p.kind === 'defense' ? 'the treeline' : p.kind === 'trade' ? 'the favor' : p.kind === 'parley' ? 'the parley' : 'the road';
            // BREAK-IT travel r12: the return used to announce "X walks back
            // in" with no death check — a villager killed at Haven while
            // "away" (their node never moves) walked back in as a corpse,
            // the same lie the DEAD-IS-DEAD rule (betrayal.js 2026-10-08)
            // bans everywhere else. The dead don't walk in; the loss is
            // said aloud (their death already was, when it happened).
            if (living.length) this.say(`${living.join(', ')} walk${living.length === 1 ? 's' : ''} back in — ${kindWord} at ${tonm}, days served. Still ours; membership never needed presence.`);
            if (gone.length) this.say(`Word comes late: ${gone.join(', ')} never made it home from ${kindWord} at ${tonm}.`);
            if ((p.repayKcal || 0) > 0 && living.length) {
              try {
                // PRICED FAVOR, HONESTLY PRICED (break-it regional
                // 2026-10-10): the repayment used to mint from thin air —
                // same class as the subordinate-tribute fix. It comes from
                // the payer's own stores now; a bare pot repays bare, aloud.
                var _repayWant = Math.round(p.repayKcal);
                var _repayGot = _repayWant;
                try {
                  var _pov = (this._otherVillage && p.to) ? this._otherVillage(p.to) : null;
                  if (_pov) {
                    var _phave = Math.max(0, Math.round(_pov.pantryKcal || 0));
                    _repayGot = Math.min(_repayWant, _phave);
                    _pov.pantryKcal = _phave - _repayGot;
                  }
                } catch (e4a) {}
                if (_repayGot > 0) {
                  var v = this.state.village || {}; v.pantry = v.pantry || [];
                  this.tallySource('tribute', 'favor-repaid', _repayGot);
                  this.depositPantryPieces(v, { name: 'Favor repaid — ' + tonm, kcalEach: _repayGot, units: 1, spoilDay: day + 21, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500); // in pieces, as tribute grain (agent/w10-granary-pieces)
                }
                if (_repayGot >= _repayWant) {
                  this.say(`🤝 The favor comes home with them: ${_repayGot.toLocaleString()} kcal repaid, real food, into the pantry.`);
                } else {
                  this.say(`🤝 The favor comes home with them — but ${tonm}'s pot is nearly bare: ${_repayGot.toLocaleString()} of ${_repayWant.toLocaleString()} kcal repaid. A priced favor, honestly short. They'll remember it.`);
                }
              } catch (e4) {}
            }
            try { if (this.ledgerAdd) this.ledgerAdd('membership', 'party-return:' + (p.kind || '?')); } catch (e5) {}
          }
          m.awayParties = keep;
        }
        var wu = m.woundedUntil || {};
        var wks = Object.keys(wu);
        if (wks.length) {
          var wkeep = {};
          for (var wi = 0; wi < wks.length; wi++) {
            var wk = wks[wi];
            if ((wu[wk] || 0) > day) { wkeep[wk] = wu[wk]; continue; }
            var wnm = 'Someone';
            try { wnm = String(this.displayName(wk)).split(' ')[0]; } catch (e6) {}
            // BREAK-IT travel r12 (sibling): same dead-class as the party
            // return above — a villager who died mid-recovery isn't "back
            // on their feet". Their death was already said aloud; say
            // nothing here, just close the recovery out.
            var wdead = false;
            try { var _wvp = this.vpOf ? this.vpOf(wk) : null; if (_wvp && _wvp.dead) wdead = true; } catch (e7) {}
            if (!wdead) this.say(`${wnm} is back on their feet — the raid's wounds closed. A week of healing is a week.`);
          }
          m.woundedUntil = wkeep;
        }
      } catch (e) {}
    },

    // ---------- 6. PEOPLE ARE FINITE, AND MOVING IS NOT COOPERATIVE ----------
    // Steve 2026-11-17: "People are finite. They must come from another
    // village." / "It's not necessarily cooperative. I think you built that
    // mechanic wrong." (he picked: they choose to leave, taken by force, both
    // directions). Every person lives in exactly one village. A newcomer to
    // Haven left another village by choice (applications, visitors,
    // wayfarers) or was carried off (takeCaptives, a Haven strike). The
    // village is not asked: it can be emptied, and it resents each person it
    // loses (data migration.json lossOpinion), which feeds its raids. Haven's
    // people leave the same ways (migrationDaily: low trust walks; carryOff:
    // an overrunning raid), and whoever leaves Haven alive lands in a real
    // village (migrantLands, from the removeVillager wrap below).
    // Petitioners already leave their village when it splits (villageAgency
    // fireSplinter), so they do not pass through here.
    _migRules() { return (this.data && this.data.migration) || {}; },
    _migVillage(id) {
      var ovs = (this.state && this.state.otherVillages) || [];
      for (var i = 0; i < ovs.length; i++) if (ovs[i] && ovs[i].id === id) return ovs[i];
      return null;
    },
    // _roads(): the people on the road, in no village (Steve 2026-11-18:
    // "New Villagers can also be nomads or people looking for their family").
    // Finite: drawn once (migration.json roads min-max), spent as they settle.
    _roads() {
      var st = this.state;
      if (!st.roads) {
        var rd = this._migRules().roads || {};
        var lo = rd.min | 0, hi = Math.max(lo, rd.max | 0);
        st.roads = { nomads: lo + Math.floor(R() * (hi - lo + 1)), settled: 0 };
      }
      return st.roads;
    },
    // villageWarlike(ov): WAR IS A POSSIBILITY (Steve 2026-11-18: "It's a
    // possibility depending on the neighboring villages that spawn and the
    // people that spawn in them"). Bold and ungiving villages make war; the
    // rest resent, beg, endure. Read from minds.js vaCharacter (their people).
    villageWarlike(ov) {
      var w = this._migRules().war || {};
      var ch = null;
      try { ch = this.vaCharacter ? this.vaCharacter(ov) : null; } catch (e) { console.warn('[membership] vaCharacter', e && e.message); }
      if (!ch) return false;
      return ch.bold >= (w.boldAtLeast != null ? w.boldAtLeast : 0.6) && ch.giving < (w.givingBelow != null ? w.givingBelow : 0.6);
    },
    // _havenStrain(): { crowded, hungry } — what pushes Haven's own people out
    // and keeps newcomers away (migration.json leave/draw).
    _havenStrain() {
      var L = this._migRules().leave || {};
      var out = { crowded: false, hungry: false };
      try { var g = this.growthStatus(); out.crowded = g.room < 0; } catch (e) { console.warn('[membership] strain room', e && e.message); }
      try { var f = this.foodSupports(0); out.hungry = f.shortfall > 0 && f.pantryDays < (L.hungryPantryDays || 0); } catch (e) { console.warn('[membership] strain food', e && e.message); }
      return out;
    },
    // migrantDrawn(): the villages whose people would choose Haven now —
    // Haven has room and food, and their home is in famine or stands lower
    // than Haven. Each entry carries a weight (famine pulls harder).
    migrantDrawn() {
      var out = [];
      var room = 0;
      try { room = this.growthStatus().room; } catch (e) { console.warn('[membership] drawn room', e && e.message); }
      if (room <= 0 || this._havenStrain().hungry) return out;
      var ours = 0;
      try { ours = this.regionalStanding(); } catch (e) { console.warn('[membership] drawn standing', e && e.message); }
      var pull = ((this._migRules().draw || {}).faminePull) || 1;
      var src = this.migrantSources();
      for (var i = 0; i < src.length; i++) {
        var ov = this._migVillage(src[i].id);
        var theirs = 0;
        try { theirs = this.villageStandingOf(src[i].id); } catch (e) { console.warn('[membership] drawn theirs', e && e.message); }
        if (ov && ov.famine) out.push({ id: src[i].id, name: src[i].name, weight: pull });
        else if (theirs < ours) out.push({ id: src[i].id, name: src[i].name, weight: 1 });
      }
      return out;
    },
    // migrantSources: the villages someone could choose to leave. A village
    // keeps its core (migration.json keep.atLeast) unless it is in famine;
    // people counts only those free to go.
    migrantSources() {
      var out = [];
      var ovs = (this.state && this.state.otherVillages) || [];
      var keep = ((this._migRules().keep || {}).atLeast) | 0;
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!ov || ov.extinct) continue;
        // A village in famine keeps no core; one in disorder (roads.js)
        // keeps a smaller one (roads.json disorder.keepFloor).
        var floor = ov.famine ? 0 : (this.villageInDisorder && this.villageInDisorder(ov.id)) ? Math.min(keep, (((this.roadsCfg && this.roadsCfg().disorder) || {}).keepFloor) | 0) : keep;
        var free = (ov.population | 0) - floor;
        if (free > 0) out.push({ id: ov.id, name: ov.name || 'a far village', people: free });
      }
      return out;
    },
    // villageGrowthTick: a village not in famine, below the size it was
    // first seen at, takes in one grown wanderer (migration.json growth).
    // No children (Steve 2026-11-20: "There aren't supposed to be kids.").
    villageGrowthTick() {
      var G0 = this._migRules().growth || {};
      if (!(G0.everyDays > 0)) return 0;
      var ovs = (this.state && this.state.otherVillages) || [];
      var born = 0;
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!ov || ov.extinct) continue;
        var pop = ov.population | 0;
        if (ov.homePop == null || pop > ov.homePop) ov.homePop = pop;
        if (ov.famine || pop <= 0 || pop >= ov.homePop) continue;
        // PEOPLE COME FROM SOMEWHERE (Steve 2026-12-17: "ver few things in
        // this should be 'dice3 driven"): a village refills only from the
        // finite road (state.roads.nomads), one settler at a time, at most
        // one every G0.everyDays days per village. No one from nowhere.
        var rds0 = this._roads();
        if ((rds0.nomads | 0) <= 0) continue;
        var dnow = (this.state.scholar || {}).day || 0;
        if (ov.lastSettlerDay != null && dnow - ov.lastSettlerDay < (G0.everyDays || 21)) continue;
        if (ov.lastSettlerDay == null) { ov.lastSettlerDay = dnow; continue; }
        rds0.nomads--; rds0.settled = (rds0.settled | 0) + 1;
        ov.lastSettlerDay = dnow;
        ov.population = pop + 1; born++;
        // The newcomer is a named adult, so the roster keeps pace with the
        // count and a titan call can find them.
        var who = 'A wanderer';
        if (Array.isArray(ov.roster)) {
          try {
            var nm = this.genNameForOrigin ? this.genNameForOrigin('village', true) : null;
            var p = { id: ov.id + '_w' + ((this.state.scholar || {}).day || 0) + '_' + ov.roster.length, name: (nm && nm.name) || 'a wanderer', age: 18 + Math.floor(R() * 40), alive: true, partner: null, children: [], temperament: null };
            // who they are, by the same rule as everyone on a foreign roster
            p.temperament = this.villagePersonTemperament ? this.villagePersonTemperament(R()) : null;
            ov.roster.push(p);
            if (nm && nm.name) who = String(nm.name).split(' ')[0] + ', a wanderer,';
          } catch (e) { console.warn('[membership] settler face', e && e.message); }
        }
        ov.news = ov.news || [];
        ov.news.push(`🏕 ${who} settled at ${ov.name || 'their fire'} on day ${(this.state.scholar || {}).day || 0}.`);
      }
      return born;
    },
    // migrantFrom(prefId): where a newcomer comes from — prefId if anyone is
    // left there, else the fullest village (list order on ties). Reads only.
    migrantFrom(prefId) {
      var src = this.migrantSources();
      if (!src.length) return null;
      for (var i = 0; i < src.length; i++) if (src[i].id === prefId) return src[i];
      var best = src[0];
      for (var j = 1; j < src.length; j++) if (src[j].people > best.people) best = src[j];
      return best;
    },
    // _migFace(ov, name, faceId): take one face off a village roster: the
    // person with that id when given (the applicant themself, or null if
    // they are no longer there), else by name, else any living adult.
    // Returns the person record taken, or null.
    _migFace(ov, name, faceId) {
      if (!Array.isArray(ov.roster) || !ov.roster.length) return null;
      if (faceId) {
        for (var f = 0; f < ov.roster.length; f++) {
          var pf = ov.roster[f];
          if (pf && pf.id === faceId) return pf.alive !== false ? ov.roster.splice(f, 1)[0] : null;
        }
        return null;
      }
      var at = -1, want = String(name || '').toLowerCase();
      for (var r = 0; want && r < ov.roster.length; r++) {
        var p = ov.roster[r];
        if (p && p.alive !== false && String(p.name || '').toLowerCase() === want) { at = r; break; }
      }
      for (var r2 = 0; at < 0 && r2 < ov.roster.length; r2++) {
        var p2 = ov.roster[r2];
        if (p2 && p2.alive !== false && (p2.age | 0) >= 16) at = r2;
      }
      return at >= 0 ? ov.roster.splice(at, 1)[0] : null;
    },
    // takeMigrant(villageId, name, opts): a person leaves that village for
    // Haven, by choice or (opts.taken) by force. Their village loses them,
    // resents it, and can be emptied. Returns { ok, id, name, face }.
    takeMigrant(villageId, name, opts) {
      opts = opts || {};
      if (opts.road) {
        // A nomad settles: one fewer on the road. No village loses anyone.
        var rds = this._roads();
        if ((rds.nomads | 0) <= 0) return { ok: false, reason: 'no-one-on-the-road' };
        rds.nomads--; rds.settled = (rds.settled | 0) + 1;
        var mm = this.mshipState();
        mm.migrants = (mm.migrants || 0) + 1;
        mm.fromRoad = (mm.fromRoad || 0) + 1;
        return { ok: true, id: null, name: 'the road', road: true, face: null };
      }
      var src = null;
      if (opts.faceId) {
        // A named person of a named village: only they can come, and only
        // from there (sense review 2026-12-17: _migFace took the wrong one).
        var fv = this._migVillage(villageId);
        var here = fv && !fv.extinct && Array.isArray(fv.roster) && fv.roster.some(function (p) { return p && p.id === opts.faceId && p.alive !== false; });
        if (!here) return { ok: false, reason: 'gone' };
        src = { id: fv.id };
      } else if (opts.taken) {
        var tv = this._migVillage(villageId);
        if (tv && !tv.extinct && (tv.population | 0) > 0) src = { id: tv.id };
      } else src = this.migrantFrom(villageId);
      if (!src) return { ok: false, reason: 'no-one-left' };
      var ov = this._migVillage(src.id);
      if (!ov) return { ok: false, reason: 'no-one-left' };
      var day = (this.state.scholar || {}).day || 0;
      ov.population = Math.max(0, (ov.population | 0) - 1);
      var face = this._migFace(ov, name, opts.faceId || null);
      var who = name || (face && face.name) || 'One of them';
      ov.lostToHaven = (ov.lostToHaven | 0) + 1;
      ov.news = ov.news || [];
      ov.news.push(opts.taken ? `⛓️ ${who} was carried off to Haven on day ${day}.` : `🚶 ${who} left for Haven on day ${day}.`);
      var R0 = this._migRules();
      var pride = 0.5;
      try { pride = (this.vaCharacter ? this.vaCharacter(ov).proud : 0.5); } catch (e) { console.warn('[membership] pride', e && e.message); }
      try { if (this._nudgeOpinion) this._nudgeOpinion(ov.id, Math.round((R0.lossOpinion | 0) * (opts.taken ? 2 : (R0.chosenFactor == null ? 1 : R0.chosenFactor)) * (0.5 + pride)), opts.taken ? 'people-taken' : 'people-lost'); } catch (e) { console.warn('[membership] migrant opinion', e && e.message); }
      if ((ov.population | 0) <= 0 && !ov.extinct) {
        ov.extinct = true; ov.emptiedDay = day;
        this.say(`🕯️ ${ov.name || 'A village'} is empty now. The last of them came to Haven.`);
        try { if (this.journalNote) this.journalNote('village', 'emptied', (ov.name || ov.id) + ' emptied: its last person left for Haven.'); } catch (e) { console.warn('[membership] journal', e && e.message); }
      }
      var m = this.mshipState();
      m.migrants = (m.migrants || 0) + 1;
      return { ok: true, id: ov.id, name: ov.name || 'a far village', face: face };
    },
    // migrantLands(person, how, destId): someone who left Haven alive arrives
    // in a real village: destId if it stands, else their home village, else
    // the fullest. Returns the village id, or null when none stands.
    migrantLands(person, how, destId) {
      person = person || {};
      var self = this;
      var standing = function (id) { var o = id ? self._migVillage(id) : null; return o && !o.extinct ? o : null; };
      var dest = standing(destId) || standing(person.from);
      if (!dest) {
        var ovs = (this.state && this.state.otherVillages) || [];
        for (var i = 0; i < ovs.length; i++) if (ovs[i] && !ovs[i].extinct && (!dest || (ovs[i].population | 0) > (dest.population | 0))) dest = ovs[i];
      }
      if (!dest) return null;
      var day = (this.state.scholar || {}).day || 0;
      dest.population = (dest.population | 0) + 1;
      // They keep who they are (their own temperament); someone with none
      // known takes one by the foreign roster's rule.
      var tmp = person.temperament || (this.villagePersonTemperament ? this.villagePersonTemperament(R()) : null);
      if (Array.isArray(dest.roster)) dest.roster.push({ id: dest.id + '_from_haven_' + (person.vid || day), name: person.name || 'A stranger', age: person.age || 30, alive: true, partner: null, children: [], fromHaven: true, temperament: tmp });
      dest.news = dest.news || [];
      dest.news.push(how === 'taken' ? `⛓️ ${person.name || 'Someone'} was brought from Haven on day ${day}.` : `🚶 ${person.name || 'Someone'} came from Haven on day ${day}.`);
      var m = this.mshipState();
      m.lostTo = m.lostTo || {};
      m.lostTo[dest.id] = (m.lostTo[dest.id] || 0) + 1;
      return dest.id;
    },
    // takeCaptives(villageId): a Haven strike carries some of their people
    // home (migration.json strikeCaptives). They join Haven at low trust and
    // may try for home (migrationDaily). Returns the new roster ids.
    takeCaptives(villageId) {
      var R0 = this._migRules().strikeCaptives || {};
      var lo = R0.min | 0, hi = Math.max(lo, R0.max | 0);
      var n = lo + Math.floor(R() * (hi - lo + 1));
      var v = this.state.village || {};
      v.roster = v.roster || [];
      var ids = [];
      var day = (this.state.scholar || {}).day || 0;
      for (var i = 0; i < n; i++) {
        var mig = this.takeMigrant(villageId, null, { taken: true });
        if (!mig.ok) break;
        var nm = (mig.face && mig.face.name) || null;
        if (!nm) { try { var g = this.genNameForOrigin('village', true); nm = g && g.name; } catch (e) { console.warn('[membership] captive name', e && e.message); } }
        var nid = 'cap_' + villageId + '_' + day + '_' + i;
        v.roster.push(nid);
        try { if (this.ensureRosterPerson) this.ensureRosterPerson(nid, { id: nid, name: nm || 'a captive', age: (mig.face && mig.face.age) || 30, formerOccupation: 'survivor' }); } catch (e) { console.warn('[membership] captive hydrate', e && e.message); }
        if (this.bringTheirThings) this.bringTheirThings(nid, mig.face);
        if (this.recordLifeseedEvent) this.recordLifeseedEvent(nid, 'exile');
        v.trust = v.trust || {}; v.trust[nid] = R0.trust | 0;
        v.homeOf = v.homeOf || {}; v.homeOf[nid] = mig.id;
        v.arrivedDay = v.arrivedDay || {}; v.arrivedDay[nid] = day;
        ids.push(nid);
      }
      if (ids.length) {
        var self = this;
        var names = ids.map(function (id) { try { return String(self.displayName(id)).split(' ')[0]; } catch (e) { return 'someone'; } });
        var tv = this._migVillage(villageId);
        this.say(`⛓️ The war party brings ${names.join(' and ')} back from ${tv ? tv.name : 'the raid'}. Haven's people now, whether they like it or not. They don't.`);
      }
      return ids;
    },
    _migAway() {
      var away = {};
      try { (this.awayMembers ? this.awayMembers() : []).forEach(function (a) { away[(a && (a.vid || a.id)) || a] = 1; }); } catch (e) { console.warn('[membership] away read', e && e.message); }
      return away;
    },
    // carryOff(villageId, n): a raid that overruns Haven takes n of Haven's
    // people (never the bearer, never someone away) to the raiders' village.
    carryOff(villageId, n) {
      var v = this.state.village || {};
      var taken = [];
      var away = this._migAway();
      var bearer = this.villagerId;
      var pool = (v.roster || []).filter(function (id) { return id !== bearer && !away[id]; });
      for (var i = 0; i < (n | 0) && pool.length; i++) {
        var vid = pool.splice(Math.floor(R() * pool.length), 1)[0];
        var nm = 'Someone';
        try { nm = String(this.displayName(vid)); } catch (e) { console.warn('[membership] carryOff name', e && e.message); }
        this.removeVillager(vid, 'taken', { dest: villageId });
        taken.push(nm);
      }
      if (taken.length) this.say(`⛓️ When they go, they take ${taken.join(' and ')} with them, dragged into the trees toward ${(this._migVillage(villageId) || {}).name || 'their fire'}.`);
      return taken;
    },
    // havenDecisionsWaiting(): DISCOVERABILITY (2026-11-19, Steve: "a human
    // player will know or learn how to access each feature in a timely
    // manner"). The decisions that wait in the Haven card, in plain words,
    // so the phone can light Place and say where to answer. Read-only.
    havenDecisionsWaiting() {
      var out = [];
      var st = this.state || {};
      try {
        if (st.pendingRaid) out.push({ id: 'raid', label: 'your war party' });
        if (st.pendingNational) out.push({ id: 'national', label: st.pendingNational.shape === 'chaos' ? 'the Broken Crown' : 'the national court' });
        if (st.pendingGlobal) out.push({ id: 'global', label: 'the world feed' });
        if (st.pendingCounter) out.push({ id: 'counter', label: 'a counter-offer' });
        if (st.pendingAccord) out.push({ id: 'accord', label: 'a first accord' });
        var links = this.hierarchyState ? this.hierarchyState() : [];
        if (links.some(function (l) { return l && l.status === 'active' && (l.pendingDemand || l.pendingRenegotiation || l.pendingDefense || l.pendingTradeCall); })) out.push({ id: 'link', label: 'a neighbour wants an answer' });
        var apps = ((this.mshipState ? this.mshipState() : {}).applications) || [];
        if (apps.length) out.push({ id: 'applicant', label: apps.length === 1 ? 'someone asking to join' : apps.length + ' people asking to join' });
        var rt = (st.scholar || {}).riverTrader;
        if (rt && rt.day === ((st.scholar || {}).day || 1)) out.push({ id: 'trader', label: 'the river trader (until dusk)' });
        var tp = this.tablePreview ? this.tablePreview() : null;
        var pg = this.progState ? this.progState() : {};
        if (tp && tp.ready && !(pg && pg.tableDone) && !(this.tableActive && this.tableActive())) out.push({ id: 'table', label: 'your seat at the Table' });
      } catch (e) { console.warn('[membership] haven waits', e && e.message); }
      return out;
    },
    // havenPointerTick(): the first time each kind of Haven decision waits,
    // say once where it is answered. Called daily.
    havenPointerTick() {
      var said = this.state._havenPointed = this.state._havenPointed || {};
      var fresh = this.havenDecisionsWaiting().filter(function (w) { return !said[w.id]; });
      if (!fresh.length) return 0;
      fresh.forEach(function (w) { said[w.id] = 1; });
      // Said for either screen (world lane 2026-12-28): the play loop answers
      // each of these at the evening fire (havenLife.js asks and rows), the
      // classic view in Place on the Haven tile.
      this.say('⌂ ' + fresh.map(function (w) { return w.label; }).join(', ') + ' — answered at Haven: at the evening fire, or in the classic view on the Haven tile under Place.');
      return fresh.length;
    },
    // leaverLands(vid): THE WALK-OUT ENDS SOMEWHERE (sense review 2026-12-17
    // #6). Someone whose own goal is escape walks away from Haven at dawn
    // (villager-objectives.js objPick LEAVE). A day past the watch they are
    // gone for good, through the leave rule, never a ghost on the roster who
    // still drinks Haven's water and dies as Haven's: home if it stands,
    // else the nearest village Haven knows that thinks no worse of Haven and
    // has room, else the road, by name (the same landing scatter.js gives
    // the scattered; a road arrival may later be them again). Their own
    // kept food goes with them (removeVillager). Returns the village id,
    // 'road', or null when they were no longer on the roster.
    leaverLands(vid) {
      var v = this.state.village || {};
      if ((v.roster || []).indexOf(vid) < 0 || vid === this.villagerId) return null;
      var nm = 'Someone';
      try { nm = String(this.displayName(vid)); } catch (e) { console.warn('[membership] leaver name', e && e.message); }
      var self = this;
      var standing = function (id) { var o = id ? self._migVillage(id) : null; return o && !o.extinct && (o.population | 0) > 0 ? o : null; };
      var home = standing((v.homeOf || {})[vid]);
      var dest = home;
      if (!dest) {
        var kid;
        try { kid = this.playerKnowerId ? this.playerKnowerId() : undefined; } catch (e) { kid = undefined; }
        var aw = (v.away || {})[vid] || {};
        var fx = Number.isFinite(aw.nx) ? aw.nx : (v.px != null ? v.px : 4), fy = Number.isFinite(aw.ny) ? aw.ny : (v.py != null ? v.py : 4);
        var best = null, bestD = Infinity;
        var ovs = this.state.otherVillages || [];
        for (var i = 0; i < ovs.length; i++) {
          var ov = ovs[i];
          if (!ov || ov.extinct || ov.id === 'haven' || !Number.isFinite(ov.x) || (ov.population | 0) <= 0) continue;
          if ((ov.opinion || 0) < 0) continue;
          try { if (this.knowsVillage && !this.knowsVillage(ov, kid)) continue; } catch (e) { console.warn('[membership] leaver knows', e && e.message); continue; }
          try { if (this.villageRoom && this.villageRoom(ov) <= 0) continue; } catch (e) { console.warn('[membership] leaver room', e && e.message); continue; }
          var dd = Math.abs(ov.x - fx) + Math.abs(ov.y - fy);
          if (dd < bestD) { best = ov; bestD = dd; }
        }
        dest = best;
      }
      if (v.away) delete v.away[vid];
      var day = (this.state.scholar || {}).day || 0;
      // Said now only with the bearer at Haven to hear it; out, Haven tells
      // them when they come home (betrayal.js departuresHeardHome, blind
      // study 2027-01-02: the line was said to a bearer miles off and lost).
      var here = this.bearerOnHavenTile ? this.bearerOnHavenTile() : true;
      if (dest) {
        this.removeVillager(vid, 'left', { dest: dest.id });
        if (here) { this.say(home ? `🚶 ${nm} doesn't come back. They went home, the way they always meant to.` : `🚶 ${nm} doesn't come back. They found another fire to sit at.`); }
      } else {
        var real = nm, age = 30;
        try { var p = this.vpOf ? this.vpOf(vid) : null; if (p && p.name) real = String(p.name); if (p && p.age) age = p.age; } catch (e) { console.warn('[membership] leaver person', e && e.message); }
        this.removeVillager(vid, 'scattered');
        try {
          var rd = this._roads();
          rd.nomads = (rd.nomads | 0) + 1;
          rd.wanderers = rd.wanderers || [];
          rd.wanderers.push({ name: real, age: age, from: v.name || 'Haven', day: day, left: true });
        } catch (e) { console.warn('[membership] leaver road', e && e.message); }
        if (here) { this.say(`🚶 ${nm} doesn't come back. They took the road alone.`); }
      }
      // The journal is the bearer's: written when they hear of it (out, betrayal.js departuresHeardHome).
      if (here) { try { if (this.journalNote) this.journalNote('village', 'left', nm + ' walked away from Haven and did not come back.'); } catch (e) { console.warn('[membership] leaver journal', e && e.message); } }
      return dest ? dest.id : 'road';
    },
    // migrationDaily: the two daily pulls. A village that has lost people to
    // Haven and holds a grudge may raid. A Haven villager whose trust is low
    // may walk out to another village (captives try for home).
    migrationDaily() {
      var R0 = this._migRules();
      var v = this.state.village || {};
      if (this.over || !this.state.otherVillages) return;
      // GRUDGE RAIDS HAVE NO ROLL (Steve 2026-12-17: raids are "a known
      // onsequence of an enemy village getting more and more powerr without
      // being cheked plus a leader or members with certain personlities"):
      // a grudge feeds that village's resolve to raid (raidSources.js
      // villageRaidDrive: opinion and the people it lost to Haven, weighed
      // by who leads it), and Haven hears it building before it comes.
      try { this.familyArrivalTick(); } catch (e) { console.warn('[membership] family', e && e.message); }
      try { this.collapseMergeTick(); } catch (e) { console.warn('[membership] collapse merge', e && e.message); }
      try { this.villageGrowthTick(); } catch (e) { console.warn('[membership] village growth', e && e.message); }
      try { this.havenPointerTick(); } catch (e) { console.warn('[membership] haven pointer', e && e.message); }
      try { this.foldOfferTick(); } catch (e) { console.warn('[membership] fold offer', e && e.message); }
      var L = R0.leave || {};
      var t = v.trust || {};
      var away = this._migAway();
      var homeOf = v.homeOf || {};
      var roster = (v.roster || []).slice();
      var strain = this._havenStrain();
      var bar = (strain.crowded || strain.hungry) ? Math.max(L.trustBelow || 0, L.strainedTrustBelow || 0) : (L.trustBelow || 0);
      for (var k = 0; k < roster.length; k++) {
        var id = roster[k];
        if (id === this.villagerId || away[id]) continue;
        var tr = t[id] == null ? 20 : t[id];
        if (tr >= bar) { if (v.leaveMind && v.leaveMind[id]) delete v.leaveMind[id]; continue; }
        var since = ((v.arrivedDay || {})[id]) || 0;
        if (((this.state.scholar || {}).day || 0) < since + (L.graceDays || 0)) continue;
        if (!this.migrantSources().length && !homeOf[id]) continue;
        // No roll (Steve 2026-12-17: "ver few things in this should be 'dice3
        // driven"): their mind to go grows each day by dailyChance x how far
        // under the bar their trust has fallen (from 1 at the bar to 2 at
        // nothing), and they go when it reaches 1. Earned back above the
        // bar, it is forgotten.
        v.leaveMind = v.leaveMind || {};
        v.leaveMind[id] = (v.leaveMind[id] || 0) + (L.dailyChance || 0) * (1 + Math.max(0, bar - tr) / Math.max(1, bar));
        if (v.leaveMind[id] < 1) continue;
        delete v.leaveMind[id];
        var nm = 'Someone';
        try { nm = String(this.displayName(id)); } catch (e) { console.warn('[membership] leave name', e && e.message); }
        var home = homeOf[id] || null;
        this.removeVillager(id, 'left', { dest: home });
        this.say(home ? `🌲 ${nm} is gone by morning: out past the watch, back toward home. Nobody in Haven ever gave them a reason to stay.` : `🚶 ${nm} packs their things and walks out to another fire. Haven never earned them.`);
        try { if (this.journalNote) this.journalNote('village', 'left', nm + ' left Haven for another village.'); } catch (e) { console.warn('[membership] journal', e && e.message); }
        break; // one leaving a day
      }
    },
    // familyArrivalTick: PEOPLE LOOKING FOR THEIR FAMILY (Steve 2026-11-18).
    // A scattered relative of a living Haven villager (state.world.kin) finds
    // their own way to Haven: "If they're out there, they're looking for me
    // too." They join; the kin entry is found. Never the Taken. No roll
    // (Steve 2026-12-17): they walk. Each day a relative comes
    // (1 + villageNotability / 100) / (hops x family.hopDays) of the way,
    // where hops is how many regions lie between where they were scattered
    // and Haven's (regions.json neighbors): one from the next region over
    // comes first, one from across the world last, and all sooner when Haven
    // is talked about on the roads. At 1 they find it, and wait for room.
    _kinHops(from, to) {
      var F = this._migRules().family || {};
      var far = F.farHops || 6;
      if (!from || !to) return far;
      if (from === to) return 1;
      var seen = {}; seen[from] = 0;
      var q = [from];
      while (q.length) {
        var id = q.shift();
        var r = this.regionDef ? this.regionDef(id) : null;
        var ns = (r && r.neighbors) || [];
        for (var j = 0; j < ns.length; j++) {
          if (seen[ns[j]] != null) continue;
          seen[ns[j]] = seen[id] + 1;
          if (ns[j] === to) return Math.min(far, seen[ns[j]]);
          q.push(ns[j]);
        }
      }
      return far;
    },
    familyArrivalTick() {
      var F = this._migRules().family || {};
      var w = this.state.world;
      var v = this.state.village || {};
      if (!w || !Array.isArray(w.kin) || !(F.hopDays > 0)) return null;
      var roster = v.roster || [];
      var loud = 0;
      try { loud = this.villageNotability ? this.villageNotability() : 0; } catch (e) { console.warn('[membership] kin word', e && e.message); }
      var home = this.state.region || null;
      // Kin wait for room like every newcomer (the draw rule): a family-seeker
      // walking into a Haven already sleeping people rough overcrowded it and
      // broke the village on seeded runs (2026-11-18, person-trust panel).
      // They keep walking while there is none; they wait at the edge.
      var kinRoom = 0;
      try { kinRoom = this.growthStatus().room; } catch (e) { console.warn('[membership] kin room', e && e.message); }
      for (var i = 0; i < w.kin.length; i++) {
        var k = w.kin[i];
        if (!k || k.found || k.fate !== 'scattered' || roster.indexOf(k.owner) < 0) continue;
        if (k.owner === this.villagerId) continue; // the bearer's own kin are the Long Way Home's to seek
        var dead = false;
        try { dead = this.deadMarked ? !!this.deadMarked(k.owner) : false; } catch (e) { console.warn('[membership] kin owner', e && e.message); }
        if (dead) continue;
        var hops = this._kinHops(k.region, home);
        if ((k.search || 0) < 1) k.search = (k.search || 0) + (1 + Math.max(0, loud) / 100) / (Math.max(1, hops) * F.hopDays);
        if (k.search < 1 || kinRoom <= 0) continue;
        var day = (this.state.scholar || {}).day || 0;
        var nid = 'kin_' + String(k.owner) + '_' + i;
        if (roster.indexOf(nid) >= 0) continue;
        roster.push(nid);
        try { if (this.ensureRosterPerson) this.ensureRosterPerson(nid, { id: nid, name: k.name, age: 30, formerOccupation: 'survivor' }); } catch (e) { console.warn('[membership] kin hydrate', e && e.message); }
        if (this.recordLifeseedEvent) this.recordLifeseedEvent(nid, 'welcomed');
        v.trust = v.trust || {}; v.trust[nid] = 40;
        v.arrivedDay = v.arrivedDay || {}; v.arrivedDay[nid] = day;
        k.found = true; k.foundDay = day; k.foundHow = 'came to Haven';
        var m = this.mshipState();
        m.migrants = (m.migrants || 0) + 1; m.kinArrived = (m.kinArrived || 0) + 1;
        var owner = 'someone here';
        try { owner = String(this.displayName(k.owner)); } catch (e) { console.warn('[membership] kin owner name', e && e.message); }
        this.say(`🕯️ Someone is at the edge of the firelight asking for ${owner} by name. It's ${k.name}, ${owner}'s ${k.relation || 'family'}, thin from the road. They looked until they found you. Haven grows by one.`);
        try { if (this.recordMoment) this.recordMoment(`${k.name} walked in looking for ${owner}, and found them.`); } catch (e) { console.warn('[membership] kin moment', e && e.message); }
        try { if (this.journalNote) this.journalNote('village', 'kin', k.name + ' (' + (k.relation || 'kin') + ' of ' + owner + ') found Haven.'); } catch (e) { console.warn('[membership] kin journal', e && e.message); }
        return nid; // one a day
      }
      return null;
    },
    // havenFailing(): Haven about to collapse (migration.json fold): few
    // living people besides the bearer, or days of an empty pantry.
    havenFailing() {
      var F = this._migRules().fold || {};
      var v = this.state.village || {};
      var bearer = this.villagerId, self = this;
      var living = (v.roster || []).filter(function (id) {
        if (!id || id === bearer) return false;
        try { return !(self.deadMarked && self.deadMarked(id)); } catch (e) { return true; }
      }).length;
      return living <= (F.peopleAtMost | 0) || (v.hungryDays | 0) >= (F.hungryDays || 999);
    },
    // foldOfferTick: OR VICE VERSA (Steve 2026-11-18). A neighbour that could
    // carry Haven offers to take it in while Haven is failing. A played
    // offer (state.pendingFold), answered by answerFoldOffer.
    // havenRecovered(): the way out matches the way in (agent decision
    // 2026-12-26): failing after hungryDays empty days, recovered only after
    // as many fed days in a row (v.fedDays, game.js endDay); failing for too
    // few people, recovered once there are enough. One meal among hungry
    // days is not a recovery.
    havenRecovered() {
      var F = this._migRules().fold || {};
      var v = this.state.village || {};
      var bearer = this.villagerId, self = this;
      var living = (v.roster || []).filter(function (id) {
        if (!id || id === bearer) return false;
        try { return !(self.deadMarked && self.deadMarked(id)); } catch (e) { return true; }
      }).length;
      if (living <= (F.peopleAtMost | 0)) return false;
      return (v.hungryDays | 0) === 0 && (v.fedDays | 0) >= (F.hungryDays || 999);
    },
    // foldHostCan(ov): could this neighbour make the offer, by the test the
    // offer is made on (size, opinion of Haven, not warlike, giving enough).
    foldHostCan(ov) {
      var F = this._migRules().fold || {};
      if (!ov || ov.extinct || (ov.population | 0) < (F.hostMin | 0) || (ov.opinion || 0) < (F.opinionAtLeast || 0)) return false;
      if (this.villageWarlike(ov)) return false;
      var ch = null;
      try { ch = this.vaCharacter ? this.vaCharacter(ov) : null; } catch (e) { console.warn('[membership] fold character', e && e.message); }
      return !!(ch && ch.giving >= (F.givingAtLeast || 0));
    },
    // foldOfferStands(pf): the offer's reason is still there: Haven has not
    // recovered and the host could still make it (agent decision 2026-12-26).
    foldOfferStands(pf) {
      if (!pf || this.havenRecovered()) return false;
      return this.foldHostCan(this._migVillage(pf.villageId));
    },
    // _foldWithdraw(pf): the reason is gone, so the offer is withdrawn: no
    // cost, said once if the player is home, and the next offer keeps the
    // spacing a declined one has (declineCooldown), so it cannot flicker.
    _foldWithdraw(pf) {
      var F = this._migRules().fold || {};
      var st = this.state, s = st.scholar || {};
      st.pendingFold = null;
      st.foldDeclinedUntil = (s.day || 0) + (F.declineCooldown || 10); // the declined offer's spacing
      var here = false;
      try { here = !!(this.playerAtHaven && this.playerAtHaven()); } catch (e) { console.warn('[membership] fold presence', e && e.message); }
      var why = this.havenRecovered() ? `${pf.speaker} hears Haven is finding its feet` : `${pf.villageName} can no longer carry you`;
      if (here) this.say(`Word from ${pf.villageName}: ${why}. The offer to take Haven in is withdrawn, with no hard words.`);
      return 'withdrawn';
    },
    foldOfferTick() {
      var F = this._migRules().fold || {};
      var st = this.state, s = st.scholar || {};
      if (st.pendingFold && !s.joinedVillage && !s.exiled && !this.foldOfferStands(st.pendingFold)) return this._foldWithdraw(st.pendingFold);
      if (st.pendingFold || s.joinedVillage || s.exiled) return null;
      if (!this.havenFailing()) { st.foldWord = 0; return null; }
      var day = s.day || 0;
      if (day < (st.foldDeclinedUntil || 0)) return null;
      if (this.tableActive && this.tableActive()) return null;
      var best = null;
      var ovs = st.otherVillages || [];
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!this.foldHostCan(ov)) continue;
        if (!best || (ov.opinion || 0) > (best.opinion || 0)) best = ov;
      }
      // No roll (Steve 2026-12-17): the word of Haven's trouble reaches that
      // fire and they talk it over: each failing day adds dailyChance x how
      // giving they are (vaCharacter giving / givingAtLeast); at 1 they come.
      if (!best) { st.foldWord = 0; return null; }
      var bch = null;
      try { bch = this.vaCharacter ? this.vaCharacter(best) : null; } catch (e) { console.warn('[membership] fold word', e && e.message); }
      st.foldWord = (st.foldWord || 0) + (F.dailyChance || 0) * ((bch && bch.giving) || 0) / Math.max(0.01, F.givingAtLeast || 0.5);
      if (st.foldWord < 1) return null;
      st.foldWord = 0;
      var speaker = 'Their speaker';
      try { var fc = this.ensureFaces ? this.ensureFaces(best) : null; if (fc && fc.speaker && fc.speaker.name) speaker = fc.speaker.name; } catch (e) { console.warn('[membership] fold faces', e && e.message); }
      st.pendingFold = { villageId: best.id, villageName: best.name || 'a neighbour', speaker: speaker, day: day };
      this.say(`🤝 ${speaker} of ${best.name || 'a neighbour'} comes to Haven's fire. "We've heard how it is with you. Come to us, all of you. We have room and we'd rather have you than bury you." Join them, or hold on here.`);
      return best.id;
    },
    // answerFoldOffer(how): 'join' folds Haven into the neighbour (the bearer
    // and every living villager move; betrayal adoptJoinedVillage carry);
    // 'hold' declines, and the offer may come again after declineCooldown.
    answerFoldOffer(how) {
      var st = this.state, pf = st.pendingFold;
      if (!pf) return null;
      st.pendingFold = null;
      var s = st.scholar || {};
      if (how === 'join') {
        var ov = this._migVillage(pf.villageId);
        if (!ov || ov.extinct) { this.say(`${pf.villageName} is gone before you can get there.`); return 'gone'; }
        // nobody folds a healthy Haven on an old offer
        if (!this.foldOfferStands(pf)) return this._foldWithdraw(pf);
        s.joinedVillage = ov.id; s.probation = null;
        var nv = null;
        try { nv = this.adoptJoinedVillage ? this.adoptJoinedVillage({ carry: true }) : null; } catch (e) { console.warn('[membership] fold adopt', e && e.message); }
        if (!nv) { s.joinedVillage = null; return 'failed'; }
        var m = this.mshipState();
        m.folded = (m.folded || 0) + 1;
        try { if (this.journalNote) this.journalNote('village', 'folded', 'Haven folded into ' + nv.name + '.'); } catch (e) { console.warn('[membership] fold journal', e && e.message); }
        return 'joined';
      }
      var F = this._migRules().fold || {};
      st.foldDeclinedUntil = (s.day || 0) + (F.declineCooldown || 10);
      this.say(`You thank ${pf.speaker} and send them home. Haven holds on, for now.`);
      return 'held';
    },
    // collapseMergeTick: A VILLAGE ABOUT TO COLLAPSE MAY COMBINE WITH HAVEN
    // (Steve 2026-11-18). A village down to a few people, or long in
    // famine, that does not hate Haven and is not too proud comes to the
    // fire as one petition (villageAgency openPetition, cause 'collapse').
    collapseMergeTick() {
      var M = this._migRules().merge || {};
      if (this.state.pendingPetition || !this.openPetition) return null;
      var ovs = this.state.otherVillages || [];
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (!ov || ov.extinct || ov.mergeAsked || (ov.population | 0) <= 0) continue;
        var inner = ov.inner || {};
        var dying = (ov.population | 0) <= (M.collapseAt | 0);
        var starving = !!ov.famine && (inner.famineDays | 0) >= (M.famineDays || 999);
        if (!dying && !starving) continue;
        // At the very end grudges matter less than survival: a dying village
        // asks whatever it thinks of Haven, unless it is warlike.
        if (dying ? this.villageWarlike(ov) : (ov.opinion || 0) < (M.opinionAtLeast != null ? M.opinionAtLeast : -10)) continue;
        var ch = null;
        try { ch = this.vaCharacter ? this.vaCharacter(ov) : null; } catch (e) { console.warn('[membership] merge character', e && e.message); }
        if (ch && ch.proud >= (M.proudBelow != null ? M.proudBelow : 0.7)) continue;
        // No roll (Steve 2026-12-17): they swallow their pride a day at a
        // time: dailyChance x (1 - proud) x 2 a day (the prouder, the
        // longer), and at 1 they come to Haven's fire.
        ov.mergeMind = (ov.mergeMind || 0) + (M.dailyChance || 0) * 2 * (1 - ((ch && ch.proud != null) ? ch.proud : 0.5));
        if (ov.mergeMind < 1) continue;
        var people = [];
        var faces = (ov.roster || []).filter(function (p) { return p && p.alive !== false; });
        for (var n = 0; n < (ov.population | 0); n++) {
          var f = faces[n];
          var nm = f && f.name;
          if (!nm) { try { var g = this.genNameForOrigin('village', true); nm = g && g.name; } catch (e) { console.warn('[membership] merge name', e && e.message); } }
          people.push({ name: nm || 'one of them', age: (f && f.age) || 30, temperament: (f && f.temperament) || 'steady', occupation: 'survivor' });
        }
        ov.mergeAsked = (this.state.scholar || {}).day || 0;
        this.openPetition({ petitioners: people, cause: 'collapse', originVillage: ov.id, originName: ov.name || 'their fire', mergeVillage: true });
        return ov.id;
      }
      return null;
    },

    membershipDaily() {
      try { this.considerApplications(); } catch (e) {}
      // PEOPLE ARE FINITE (Steve 2026-11-17): the thin-village auto-recruit
      // (2026-10-13) is gone. Nobody is taken in without the bearer's word.
      try { this.arrivalTick(); } catch (e) {}
      try { this.migrationDaily(); } catch (e) { console.warn('[membership] migrationDaily', e && e.message); }
      try { this.crowdingTick(); } catch (e) {}
      try { this.loanedReturnTick(); } catch (e) {}
      try { this.awayPartiesReturnTick(); } catch (e) {}
    },
  };

  for (var k in methods) G[k] = methods[k];

  // ---------- WRAPS ----------

  // villageEats feeds MEMBERS. The exiled don't draw from the common pot —
  // filter the roster for the call, restore after. Membership itself has no
  // presence check (away members stay members — no check-ins). But MEALS are
  // physical: the away player neither draws from nor provides to the pot that
  // day (see the gate in villageMeal / the skip in villageEats). The village
  // feeds its own — at the table, not by teleport.
  var _villageEats = G.villageEats;
  G.villageEats = function () {
    var v = this.state.village;
    if (!v || !v.roster) return _villageEats ? _villageEats.call(this) : undefined;
    var saved = v.roster;
    var self = this;
    // non-members are withheld from the pot during the call — but they must
    // come back after, even though the call below may kill members.
    var withheld = saved.filter(function (id) { return !self.isMember(id); });
    try {
      v.roster = saved.filter(function (id) { return self.isMember(id); });
      return _villageEats.call(this);
    } finally {
      // DEAD STAY DEAD (drifter break-it 2026-10-09): villagers who starved
      // during the call were correctly dropped from the live roster by
      // removeVillager. The old `v.roster = saved` restored the pre-call
      // array wholesale — resurrecting corpses onto the roster as
      // dead-marked zombies (eating again tomorrow, counted in meals).
      // Restore = live roster (deaths honored) + pre-call non-members.
      var live = v.roster || [];
      var seen = {}, out = [], i, id;
      for (i = 0; i < live.length; i++) { id = live[i]; if (!seen[id]) { seen[id] = true; out.push(id); } }
      for (i = 0; i < withheld.length; i++) { id = withheld[i]; if (!seen[id]) { seen[id] = true; out.push(id); } }
      v.roster = out;
    }
  };

  // Pantry draws are a membership benefit. The exiled are cut off — legibly.
  // MISER BREAK-IT 2026-10-08: the stash wasn't in the block list. Exile
  // doesn't move you — an exiled player could walk back into the old hall
  // (enterBuilding has no membership check) and loot the village stash
  // freely while the pantry stayed closed (measured: 5 wood taken, no
  // refusal). Stash takes are membership benefits too. DONATIONS stay
  // allowed: gifts toward amends are how the exiled earn trust back, and
  // the justice loop's "convince the village" path needs a verb.
  function _blockIfExiled(G, fnName, place) {
    var _fn = G[fnName];
    if (!_fn) return;
    var what = place || 'pantry';
    G[fnName] = function () {
      if (this.state.scholar && this.state.scholar.exiled) {
        // EXILE-REFUSAL THROTTLE (journey-endgame r9, 2026-10-13): the full
        // dramatic line reads ONCE per exile episode per place; repeats get
        // the short refusal. Measured: a policy retrying the pantry printed
        // the same story beat ~81x/day for 20 days (~1,600 identical lines).
        // Every refusal still narrates (no silent actions) — just briefly.
        // The flag clears on rejoin (rejoinMembership) and on fresh exile
        // (exilePlayer wrap below), so a new episode re-arms the full line.
        var st = this.state || {};
        st._exileRefusalSaid = st._exileRefusalSaid || {};
        if (st._exileRefusalSaid[what]) {
          this.say('The ' + what + ' is closed to you.');
        } else {
          st._exileRefusalSaid[what] = true;
          this.say('The ' + what + ' is not yours anymore. Exile means exile — membership had no check-ins, but it had exactly one way to lose it.');
        }
        return null;
      }
      return _fn.apply(this, arguments);
    };
  }
  _blockIfExiled(G, 'takeFromPantry');
  _blockIfExiled(G, 'takeFromPantryBulk');
  _blockIfExiled(G, 'villageMeal');
  _blockIfExiled(G, 'takeMaterial', 'stash');
  _blockIfExiled(G, 'takeTool', 'stash');

  // exilePlayer: the severing, complete and legible.
  var _exilePlayer = G.exilePlayer;
  G.exilePlayer = function (how) {
    var r = _exilePlayer ? _exilePlayer.call(this, how) : undefined;
    try {
      // EXILE-REFUSAL THROTTLE (journey-endgame r9): fresh exile, fresh
      // episode — the first pantry/stash refusal re-arms the full line.
      if (this.state) delete this.state._exileRefusalSaid;
      this.severMembership(this.villagerId, how);
      this.say('The pantry is closed to you. The book stays behind. To Haven, you are not one of ours anymore. Membership asked nothing — no presence, no check-ins. Exile is the one way to lose it.');
      // DRIFTER BREAK-IT 2026-10-10: a mustered war party answers to its
      // commander — the cast-out commands nothing. The muster dissolves
      // rather than hanging forever (answerRaid refuses non-members).
      if (this.state.pendingRaid) {
        this.state.pendingRaid = null;
        this.say('The war party you mustered stands down — it answers to Haven\'s council now, not to the road. No blood on your leaving.');
      }
    } catch (e) {}
    return r;
  };

  // removeVillager: NPC exile severs too.
  var _removeVillager = G.removeVillager;
  // LEAVING ALIVE LANDS SOMEWHERE (Steve 2026-11-17, people are finite,
  // both directions): whoever leaves Haven alive arrives in a real village
  // (migrantLands). opts.dest names it (the raiders' fire, a captive's home).
  var LIVING_DEPARTURES = { fled: 1, splinter: 1, exile: 1, exiled: 1, taken: 1, left: 1 };
  G.removeVillager = function (vid, how, opts) {
    var person = null;
    if (LIVING_DEPARTURES[how]) {
      try {
        var hv = this.state.village || {};
        var rc = (this.vpOf ? this.vpOf(vid) : null) || ((hv.rosterChars || {})[vid]) || {};
        person = { vid: vid, name: String(this.displayName ? this.displayName(vid) : (rc.name || vid)), age: rc.age || 30, temperament: (rc.personality && rc.personality.temperament) || (this.npcTemper ? this.npcTemper(vid) : null), from: (hv.homeOf || {})[vid] || null, things: { items: (rc.items || []).slice(), stashed: (rc.stashed || []).slice() } };
      } catch (e) { console.warn('[membership] departure read', e && e.message); }
    }
    var r = _removeVillager ? _removeVillager.call(this, vid, how) : undefined;
    if (person && (this.state.village.roster || []).indexOf(vid) < 0) {
      try { this.migrantLands(person, how, opts && opts.dest); } catch (e) { console.warn('[membership] migrantLands', e && e.message); }
    }
    try {
      if (how === 'exile' || how === 'exiled') {
        var v = this.state.village || {};
        v.severed = v.severed || {};
        v.severed[vid] = { day: (this.state.scholar || {}).day || 0, how: how };
      }
    } catch (e) {}
    return r;
  };

  // Rejoining heals the cut: petition accepted, haven founded — and the REAL
  // join path, joinVillageReal (betrayal.js). The old wrap sat on
  // G.joinVillage (game.js), which has no callers. (Regional audit 2026-10-09.)
  var _joinVillageRealM = G.joinVillageReal;
  if (_joinVillageRealM) {
    G.joinVillageReal = function (villageId) {
      var r = _joinVillageRealM.apply(this, arguments);
      try { this.rejoinMembership(); } catch (e) {}
      return r;
    };
  }
  var _foundHaven = G.foundHaven;
  G.foundHaven = function () {
    var r = _foundHaven ? _foundHaven.call(this) : undefined;
    // only rejoin on SUCCESS — a refused founding (requirements unmet)
    // must not clear the exile (2026-10-06: founding is a gated project now)
    if (r) { try { this.rejoinMembership(); } catch (e) {} }
    return r;
  };

  // membershipDaily rides the day boundary.
  var _endDay = G.endDay;
  G.endDay = function () {
    try { this.membershipDaily(); } catch (e) {}
    return _endDay ? _endDay.call(this) : undefined;
  };

})();
