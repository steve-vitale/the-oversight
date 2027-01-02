// @ontology
// system: green-field
// description: The agreed sketch's pieces for the green field (Steve 2026-12-27: main play screen "World map + detail grid", trip length "Grows over the run", Haven on screen "Both"; 2026-12-29 "We agreed on a sketch for a reason"). Each piece reads the game's own systems and numbers; app.js draws them on the classic field.
// provides:
//   - worldInset(r) -> {r, rows:[[{x, y, seen:'visited'|'shared'|null, glimpsed, type, haven, village, you, trips:[first names], passed:[labels]}]]}: the world map around the bearer, (2r+1) tiles square, for the field's corner; only seen ground has a type; glimpsed: ground the far walk plans over that you have not seen (not fog, no type)
//   - homeReach() -> {home:true} | {noWay:true, why} | {legs, ticks, nights, dark, needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL, verdict:'enough'|'tight'|'short'}: what you carry against the walk back to Haven, by the game's own way home (journeyHomePlan) and its own night costs (calories.js dailyNeed, hydrationBurn; metabolicDaily)
//   - tripReach() -> {tiles, more (past the 40 counted), nights, needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL, byDark, foodShort}: how many tiles out from Haven a round trip starting now reaches on what the bearer carries (journeys.js legs, homeReach's night costs); byDark: the farthest out you can go and be home before dark on it; foodShort: food, not the light, sets byDark
//   - groundKnown(x, y) -> 'visited'|'shared'|'glimpsed'|null: the ground journeys.js plans over (mapSeen, or a tile the game revealed), one truth for the board and the walk
//   - notePassed(animal, why) -> entry; passedOn(x, y) -> [{id, x, y, mx, my, label, emoji, why}]: a creature a walk passed without stopping, kept for the day where it was seen
//   - packRowKind(item) -> {name, what, known}; packOrder(haul) -> {order:[idx], first}: the pack's canonical indices, today's haul first
//   - havenHeadcount() -> n: Haven's people as the bearer knows them, the unheard dead still counted (blind study 2027-01-02)
//   - haulBaseNow(), haulArrive(), haulPutBy(before, afterStores), haulToday() -> {day, brought, stores, counter}: the day's haul as it comes home through the door, read before the door unloads it (blind study 2027-01-02)
//   - greenNightCost() -> {nightKcal, nightHyd}; greenCarried() -> {foodKcal, waterL, haveKcal, haveHyd}: the night's price and what the bearer carries, shared by homeReach and tripReach
//   - tripMarkers() -> [{vid, name, purpose, nx, ny, seen, reason}]: Haven's people out on trips of their own (village.away), where they are now (npcNode); a marker is placed only on ground the bearer has seen
//   - partyCandidates() -> {formal, open, line, cap, withYou, people:[{vid, name, where:'home'|'out'|'gone'|'with_you', ready:'party'|'following'|'no_party'|'held'|'not_yet'|'full'|'ask'|'may_come', words, holdSay}]}: who could travel with you, by the party's own gates (party.js inviteToParty before its decision; followerCheck before the System)
//   - walkToWords(x, y, plan) -> ' to <place>' | ' to new ground' | ' into the fog' | '': the far walk's end in the button, named only when walked or told of (mapSeen)
//   - knownReach() -> legs: how far out from Haven the ground journeys.js plans over goes (4-neighbour steps over groundKnown); tripReach().known carries it
//   - sortDefault(item, atHaven) -> 'clean'|'ask'|'test'|'meattest'|'shell'|'donate'|'eatone'|'stashmat'|'stashtool'|'stashmed'|null: the pack row's one default way to sort it (data-<key>), the rest behind it
//   - stayNearName(animal) -> string: the short name a stay warning gives a creature on the tile (its name once known, else "Something alive")
//   - havenView() -> {atHaven, dist, arrow, people:{home, out, withYou, gone}, nights, water:{clean, dirty}, hungryNights, graceNights, trips:[{name, reason, seen}], applications}: Haven in its own view, from anywhere: its people, stores and what waits on you, from the game's own reads
// consumes:
//   - tileAt(x, y), mapSeen(x, y) (game.js); the bearer's world tile (map px/py)
//   - state.village.px/py (Haven's tile), state.otherVillages (generated, seen)
//   - journeyHomePlan(), journeyNoWayHome() (journeys.js): the way back, its legs, ticks and walking kcal
//   - Scattering.calories.dailyNeed, hydrationBurn (engine/calories.js); metabolicDaily(), isSpoiled(), kcalShown() (game.js, food.js); TIME.TICKS_PER_DAY, TICKS_PER_PART
//   - scholar.kcal, hydration, inventory (kcalEach, units, edible), water bottles (liters)
//   - state.village.away, roster (villager-agency.js startExpedition, game.js npcNodeTravel); npcNode(vid), awayReasonSentence(vid), getPerson(vid), firstRef(vid) (the name as the bearer knows it), travelingWith() (party.js)
//   - party.js partyUnlocked, partyTrustFloor, partyFull, partyCap, inParty, sendHomeHoldWhy, sendHomeRefusal; state.systemArrived; village.trust, followers; trustGapWords (game.js)
//   - homeVector(), pantryDaysEstimate(), pantryReserveStatus() (game.js); village.water; mshipState().applications (membership.js)
// rules:
//   - knowledge_only: a tile the bearer has not seen (mapSeen null) shows no type, no village and no Haven; fog is fog (Steve 2026-10-06 "only tiles you've WALKED IN reveal"; "If you don't know, it doesn't show.") (code: worldInset)
//   - home_costs_are_the_nights: the walk back costs its legs' walking kcal (journeyHomePlan) and what the body burns while it walks: the day drains dailyNeed and hydrationBurn as its ticks pass and the night settles the rest (early stakes, Steve 2027-01-01; game.js bodyDrainAhead, the clock's own drain, never counted twice), and every night it crosses adds the abilities' price (metabolicDaily) as endDay takes it; water must stay above 0 through a night, where resolveDay dehydrates. Against the belly (kcal) and food you carry and your hydration plus 50 a carried litre (the drink's own +50 per litre). Enough with a night's food to spare, or no night out, is enough; less spare is tight; less than needed is short (the sketch's own ok / tight / short). (code: homeReach)
//   - reach_grows_with_what_you_carry: a trip of d tiles out and back is 2d journeys.js legs (LEG_STEPS 8 ticks, 8 x walkStepKcal), starting now, plus the body's drain over those ticks and any night crossed (bodyDrainAhead, homeReach's own price), against the belly, food carried, hydration and carried water; reach is the largest d that fits (up to 40), so it grows only as what you carry grows (code: tripReach)
//   - trips_where_known: a person out on a trip of their own (village.away, not one who walked away for good, not one travelling with the bearer, not the dead) is marked at their own map node, only on ground the bearer has seen; elsewhere they are out past what the bearer knows (code: tripMarkers)
//   - party_by_its_own_gates: after the System a person can be asked once the party exists (partyUnlocked), they are not held home (sendHomeHoldWhy), trust reaches partyTrustFloor (20) and the party has room (partyCap); before it nobody is asked, a person at the follower line (trust 50, party.js followerCheck) may come along on their own while fewer than two follow. Whether they say yes stays the conversation's own decision (inviteToParty); trust shows as words, never the number (code: partyCandidates)
//   - haven_counts_everyone: Haven's own view counts each living person but the bearer once (home, out, with you, gone), names everyone out on a trip of their own even past what the bearer has seen (Haven knows who left), and reads its stores by the header's one rule (pantryDaysEstimate) and its hungry nights by pantryReserveStatus (code: havenView)
//   - no_repeat_stops: a creature left be is not a stop again that day; an unknown creature, a territorial one or a region predator always stops the walk (code: leaveBe, sightPass, cantTakeKnown)
//   - refused_hidden: a move the bearer cannot make (fieldChoices refused) is never a button; it is said as a reason (code: sightingChoices)
//   - paid_walks: a far walk is journeys.js legs at walkStepKcal (which already carries the load's moveMult), never free and never charged twice (code: farWalkPlan; game.js walkStepKcal load_taxes_walking)
//   - haul_as_known: the haul names only what itemDisplayName shows; kcal only when kcalShown; a carcass is not food till cleaned (code: packSnapshot, haulWords)
//   - home_by_dark: the home line's reach is the farthest round trip back before the night part (3 x TICKS_PER_PART) that fits what you carry, said as how far out you can go and be home by dark (code: tripReach byDark)
//   - one_known_ground: the board draws as fog only ground the far walk cannot plan over (journeys.js known: mapSeen or revealed); glimpsed ground (revealed, not seen) is drawn apart from fog and shows no type (code: groundKnown, worldInset)
//   - passed_shown: a creature passed on a walk stays on its tile for the day (code: notePassed, passedOn, worldInset passed)
//   - dark_stay_warned: a stay that ends with the walk home at or past the night part says so (code: stayChoices homeDark)
//   - out_where_heard: a person out is said by the kind of trip Haven heard at the door, and by its place only on ground you know; past your map only when neither is known (code: fireScene doing, went)
//   - count_as_known: the home line's headcount counts the dead the bearer has not heard of; it drops when the bearer hears (code: havenHeadcount; corpses.js the_screen_shows_what_the_bearer_knows)
//   - haul_read_before_unload: what came home today is every arrival's pack beyond what was carried out, read before returnToVillage puts food in the stores and lumps and carcasses on the counter; what the door put by is said by where it went (code: haulArrive, haulPutBy, haulToday; game.js returnToVillage, enterBuilding, exitBuilding)
//   - haul_first: Sort the haul lists today's haul first, every row keeping its own index (code: packOrder)
//   - named_when_walked: a far walk names where it ends only on ground walked or told of (mapSeen); glimpsed ground is new ground, the rest fog (Steve 2026-10-06 "only tiles you've WALKED IN reveal") (code: walkToWords)
//   - reach_within_known: the home line says how far the ground you know goes before how far the light lets you walk, so a reach past the map is not read as ground to go to (code: knownReach, tripReach known)
//   - one_default_sort: each haul row shows one way to sort it, chosen from the row's own buttons by what the thing is and where you are; every other button stays one tap behind it (code: sortDefault)
//   - said_at_the_door: a person out is said with when they told Haven they'd be back, when someone heard it (code: fireScene back)
//   - stay_shares_ground: a stay on ground where a creature you can see is now says so on its choices, by what you know it as (code: stayChoices near)
//   - stores_with_yours: the fire says how many nights the stores would last with the known food you carry added, by the header's rule (code: fireScene withYours)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  Object.assign(G, {
    // The world map around the bearer, for the field's corner: the same
    // fog as the full world map (renderMap) and the same Haven tile.
    worldInset(r) {
      r = Math.max(1, Math.min(4, (r >>> 0) || 2));
      const m = this.map || {}, v = this.state.village || {};
      const hx = v.px ?? 4, hy = v.py ?? 4;
      let trips = [];
      try { trips = this.tripMarkers().filter(k => k.seen); } catch (e) { console.warn('[greenField] trips', e && e.message); }
      const rows = [];
      for (let y = m.py - r; y <= m.py + r; y++) {
        const row = [];
        for (let x = m.px - r; x <= m.px + r; x++) {
          // Glimpsed ground (revealed, not seen) is ground the far walk plans
          // over, so it is not drawn as fog; what it is stays unshown till
          // seen (Steve 2026-10-06: "only tiles you've WALKED IN reveal").
          const known = this.groundKnown(x, y), seen = known === 'glimpsed' ? null : known;
          let t = null;
          try { t = seen ? this.tileAt(x, y) : null; } catch (e) { console.warn('[greenField] tile', e && e.message); t = null; }
          const village = seen ? (this.state.otherVillages || []).find(o => o.x === x && o.y === y && o.generated && o.id !== 'haven') : null;
          row.push({
            x, y, seen, glimpsed: known === 'glimpsed',
            type: t ? (t.type || null) : null,
            haven: !!seen && ((x === hx && y === hy) || !!(t && t.type === 'haven')),
            village: village ? (village.name || 'a village') : null,
            you: x === m.px && y === m.py,
            trips: seen ? trips.filter(k => k.nx === x && k.ny === y).map(k => k.name) : [],
            passed: this.passedOn(x, y).map(p => p.label),
          });
        }
        rows.push(row);
      }
      return { r, rows };
    },

    // ONE TRUTH FOR KNOWN GROUND (tile polish, 2026-12-31): the board draws
    // the ground journeys.js plans over (its known(): mapSeen, or a tile
    // the game revealed: the door's view south, arriving somewhere maps the
    // ground around it, a scout's report). Walked ground is 'visited', told
    // or reported ground 'shared', ground only glimpsed on arrival
    // 'glimpsed'; fog is
    // ground neither knows. The board shows a glimpsed tile's type only once
    // it is seen (worldInset).
    groundKnown(x, y) {
      const seen = this.mapSeen(x, y);
      if (seen) return seen;
      let t = null;
      try { t = this.tileAt(x, y); } catch (e) { console.warn('[greenField] known', e && e.message); }
      return t && t.revealed ? 'glimpsed' : null;
    },

    // CAN I GET HOME (the agreed sketch's home line): what you carry
    // against the walk back, priced by the game's own way home and its own
    // overnight costs. Food you cannot name as food (edible false, or a
    // plant whose food value you do not know) and spoiled food do not count.
    homeReach() {
      const v = this.state.village || {}, s = this.state.scholar || {};
      const hx = v.px ?? 4, hy = v.py ?? 4;
      if (this.map.px === hx && this.map.py === hy) return { home: true };
      const plan = this.journeyHomePlan ? this.journeyHomePlan() : null;
      if (!plan) return { noWay: true, why: (this.journeyNoWayHome && this.journeyNoWayHome()) || 'No way home from here that you know of.' };
      const T = this.TIME || { TICKS_PER_DAY: 512, TICKS_PER_PART: 128 };
      const at = (s.dayTicks || 0) + plan.ticks;
      const nights = Math.floor(at / T.TICKS_PER_DAY);
      const { nightKcal, nightHyd } = this.greenNightCost();
      // The load is a calorie tax on every step (game.js walkStepKcal reads
      // calories.js burdenTier, Steve 2026-10-06: "Movement multiplies"), so
      // the plan's kcal already carries it; burden is returned for the line.
      // The walk itself burns water by calories.js hydrationBurn over its ticks.
      const C = S.calories || {};
      let burden = { name: 'light', moveMult: 1 };
      try { if (C.burdenTier) burden = C.burdenTier(this.packWeight(), this.packCapacity()); } catch (e) { console.warn('[greenField] burden', e && e.message); }
      // THE BODY DRAINS ON THE WAY (early stakes, Steve 2027-01-01): the
      // walk costs its steps and what the body burns while it walks, the
      // night's bill included when one falls on the way (game.js
      // bodyDrainAhead: the same drain the clock bills, never twice).
      const drain = this.bodyDrainAhead ? this.bodyDrainAhead(plan.ticks) : { kcal: nights * nightKcal, hyd: nights * nightHyd };
      const needKcal = plan.kcal + drain.kcal, needHyd = drain.hyd;
      const { foodKcal, waterL, haveKcal, haveHyd } = this.greenCarried();
      const carcasses = (s.inventory || []).filter(it => it && it.foodState === 'carcass').length;
      // calories.js resolveDay: the night starves a belly below 0 kcal and
      // dehydrates at 0 hydration or under, so water must stay above it.
      const enough = haveKcal >= needKcal && haveHyd > needHyd;
      const spare = nights === 0 || (haveKcal - needKcal >= nightKcal && haveHyd - needHyd > nightHyd);
      return {
        legs: plan.legs, ticks: plan.ticks, nights, dark: at >= 3 * (T.TICKS_PER_PART || 128),
        needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL, burden, carcasses, thirsty: !(haveHyd > needHyd),
        verdict: !enough ? 'short' : spare ? 'enough' : 'tight',
      };
    },

    // A night on the road, at the overnight rates (calories.js resolveDay:
    // dailyNeed and the gifts' metabolicDaily from the belly; hydrationBurn
    // over a full day's ticks).
    greenNightCost() {
      const s = this.state.scholar || {}, C = S.calories || {}, T = this.TIME || { TICKS_PER_DAY: 512 };
      // A whole day's bill, as the body pays it (game.js bodyDayTotals: the
      // day drains it and the night settles the rest).
      if (this.bodyDayTotals) {
        const tot = this.bodyDayTotals();
        return { nightKcal: tot.kcal + (this.metabolicDaily ? this.metabolicDaily() : 0), nightHyd: tot.hyd };
      }
      return {
        nightKcal: (C.dailyNeed ? C.dailyNeed(s) : 2200) + (this.metabolicDaily ? this.metabolicDaily() : 0),
        nightHyd: C.hydrationBurn ? C.hydrationBurn(s, { weather: this.state.weather, dayTicks: T.TICKS_PER_DAY }) : 58,
      };
    },
    // What the bearer carries to live on: the belly and food known as food
    // and not spoiled; hydration and the carried litres at the drink's +50.
    greenCarried() {
      const s = this.state.scholar || {};
      let foodKcal = 0;
      for (const it of (s.inventory || [])) {
        if (!it || !(it.kcalEach > 0) || it.edible === false) continue;
        try { if (this.isSpoiled && this.isSpoiled(it)) continue; if (this.kcalShown && !this.kcalShown(it)) continue; } catch (e) { console.warn('[greenField] food', e && e.message); continue; }
        foodKcal += (it.units ?? 1) * it.kcalEach;
      }
      const waterL = (s.water || []).reduce((t, b) => t + (b && b.liters > 0 ? b.liters : 1), 0);
      return { foodKcal, waterL, haveKcal: Math.max(0, s.kcal || 0) + foodKcal, haveHyd: Math.max(0, s.hydration || 0) + 50 * waterL };
    },

    // TRIP RANGE THAT GROWS OVER THE RUN (the agreed sketch, Steve
    // 2026-12-27: trip length "Grows over the run"): how many tiles out from
    // Haven the bearer could walk and come back, starting now, on what they
    // carry. Each tile is a journeys.js leg (LEG_STEPS 8: 8 ticks and 8
    // walking steps' kcal); each night the round trip crosses costs a
    // night's food and water as homeReach prices it. It grows with what
    // you carry: more food, more water, a bigger pack.
    tripReach() {
      const s = this.state.scholar || {}, T = this.TIME || { TICKS_PER_DAY: 512 };
      const LEG = 8; // journeys.js LEG_STEPS
      const step = this.walkStepKcal ? this.walkStepKcal() : 2;
      const { nightKcal, nightHyd } = this.greenNightCost();
      const { haveKcal, haveHyd, foodKcal, waterL } = this.greenCarried();
      const fits = d => {
        const ticks = 2 * d * LEG;
        // the body's drain on the way and any night crossed (bodyDrainAhead)
        const dr = this.bodyDrainAhead ? this.bodyDrainAhead(ticks) : null;
        const nights = dr ? dr.nights : Math.floor(((s.dayTicks || 0) + ticks) / T.TICKS_PER_DAY);
        const kcal = ticks * step + (dr ? dr.kcal : nights * nightKcal), hyd = dr ? dr.hyd : nights * nightHyd;
        return haveKcal >= kcal && (nights === 0 || haveHyd > hyd) ? { nights, kcal, hyd } : null;
      };
      let tiles = 0, at = null;
      for (let d = 1; d <= 40; d++) { const f = fits(d); if (!f) break; tiles = d; at = f; }
      // HOME BY DARK (tile polish, 2026-12-31: the home line in a player's
      // words): the farthest d whose round trip, starting now, is back
      // before the night part (tick 3 x TICKS_PER_PART, homeReach's own
      // dark) and fits what you carry; food says when it, not the light,
      // is what stops you short of that.
      const darkAt = 3 * (T.TICKS_PER_PART || 128);
      let byDark = 0;
      for (let d = 1; d <= 40; d++) { if ((s.dayTicks || 0) + 2 * d * LEG >= darkAt || !fits(d)) break; byDark = d; }
      const lightTiles = Math.max(0, Math.ceil((darkAt - (s.dayTicks || 0)) / (2 * LEG)) - 1);
      let known = 0;
      try { known = this.knownReach(); } catch (e) { console.warn('[greenField] known reach', e && e.message); }
      return { tiles, more: tiles === 40 && !!fits(41), nights: at ? at.nights : 0, needKcal: at ? at.kcal : 0, needHyd: at ? at.hyd : 0, haveKcal, haveHyd, foodKcal, waterL, byDark, foodShort: byDark < Math.min(40, lightTiles), known };
    },

    // OTHER PARTIES' TRIPS (the agreed sketch's markers on the map): who
    // from Haven is out on a trip of their own, and where they are now.
    // Only on ground the bearer has seen; past that, they are just out.
    tripMarkers() {
      const v = this.state.village || {}, away = v.away || {};
      let withYou = [];
      try { withYou = this.travelingWith ? this.travelingWith() : []; } catch (e) { console.warn('[greenField] party', e && e.message); }
      const out = [];
      for (const vid of (v.roster || [])) {
        const aw = away[vid];
        if (!aw || vid === this.villagerId || aw.purpose === 'leave' || withYou.includes(vid)) continue;
        const p = this.getPerson ? this.getPerson(vid) : null;
        if (p && p.dead) continue;
        const node = this.npcNode(vid);
        let name = 'Someone';
        try { name = String((this.firstRef ? this.firstRef(vid) : this.displayName(vid)) || 'Someone'); } catch (e) { console.warn('[greenField] name', e && e.message); }
        let reason = '';
        try { reason = this.awayReasonSentence ? this.awayReasonSentence(vid) : ''; } catch (e) { console.warn('[greenField] reason', e && e.message); }
        out.push({ vid, name, purpose: aw.purpose || null, nx: node.nx, ny: node.ny, seen: !!this.mapSeen(node.nx, node.ny), reason });
      }
      return out;
    },

    // BUILDING YOUR PARTY AT HAVEN (the agreed sketch's people list): who
    // is home, out, or with you, and what stands between you and asking
    // them along, read from the party's own gates in their own order
    // (inviteToParty, before its decision; followerCheck before the
    // System). Asking stays in the conversation (invite_party).
    partyCandidates() {
      const v = this.state.village || {}, away = v.away || {}, trust = v.trust || {};
      let withYou = [];
      try { withYou = this.travelingWith ? this.travelingWith() : []; } catch (e) { console.warn('[greenField] party', e && e.message); }
      const formal = !!this.state.systemArrived;
      const open = formal ? !!(this.partyUnlocked && this.partyUnlocked()) : true;
      // party.js: partyTrustFloor after the System; followerCheck's line (50) and its two followers before it
      const line = formal ? this.partyTrustFloor() : 50;
      const cap = formal ? this.partyCap() : 2;
      const full = formal ? this.partyFull() : (v.followers || []).length >= 2;
      const people = [];
      for (const vid of (v.roster || [])) {
        if (vid === this.villagerId) continue;
        const p = this.getPerson ? this.getPerson(vid) : null;
        if (p && (p.dead || p.departed)) continue;
        const t = trust[vid] || 10;
        const aw = away[vid];
        const where = withYou.includes(vid) ? 'with_you' : aw ? (aw.purpose === 'leave' ? 'gone' : 'out') : 'home';
        let hold = false;
        try { hold = !!(this.sendHomeHoldWhy && this.sendHomeHoldWhy(vid).holds); } catch (e) { console.warn('[greenField] hold', e && e.message); }
        let ready;
        if (where === 'with_you') ready = this.inParty(vid) ? 'party' : 'following';
        else if (!open) ready = 'no_party';
        else if (hold) ready = 'held';
        else if (t < line) ready = 'not_yet';
        else if (full) ready = 'full';
        else ready = formal ? 'ask' : 'may_come';
        let name = 'Someone', words = '', holdSay = null;
        try { name = String((this.firstRef ? this.firstRef(vid) : this.displayName(vid)) || 'Someone'); } catch (e) { console.warn('[greenField] name', e && e.message); }
        try { words = this.trustGapWords ? this.trustGapWords(t, line, formal ? 'to join you' : 'to come along') : ''; } catch (e) { console.warn('[greenField] words', e && e.message); }
        if (hold) { try { holdSay = this.sendHomeRefusal(vid); } catch (e) { console.warn('[greenField] hold words', e && e.message); } }
        people.push({ vid, name, where, ready, words, holdSay });
      }
      return { formal, open, line, cap, withYou: withYou.length, people };
    },

    // HAVEN IN ITS OWN VIEW (the agreed sketch, Steve 2026-12-27: Haven on
    // screen "Both"): on the map it is the Haven tile (worldInset, the
    // world map); this is the other way, from anywhere: its people, its
    // stores and what waits on you there.
    havenView() {
      const v = this.state.village || {};
      const hp = this.partyCandidates();
      const count = w => hp.people.filter(p => p.where === w).length;
      let hv = null;
      try { hv = this.homeVector ? this.homeVector() : null; } catch (e) { console.warn('[greenField] home', e && e.message); }
      let reserve = { warning: false, nights: 0, limit: 3 };
      try { reserve = this.pantryReserveStatus(); } catch (e) { console.warn('[greenField] reserve', e && e.message); }
      let trips = [];
      try { trips = this.tripMarkers().map(k => ({ name: k.name, reason: k.reason, seen: k.seen })); } catch (e) { console.warn('[greenField] trips', e && e.message); }
      let applications = 0;
      try { applications = ((this.mshipState && this.mshipState().applications) || []).length; } catch (e) { console.warn('[greenField] applications', e && e.message); }
      const w = v.water || {};
      return {
        atHaven: !hv || hv.dist === 0, dist: hv ? hv.dist : 0, arrow: hv ? hv.arrow : '',
        people: { home: count('home'), out: count('out'), withYou: count('with_you'), gone: count('gone') },
        nights: this.pantryDaysEstimate ? this.pantryDaysEstimate() : null,
        water: { clean: Math.round(w.clean || 0), dirty: Math.round(w.dirty || 0) },
        hungryNights: reserve.warning ? reserve.nights : 0, graceNights: reserve.limit,
        trips, applications,
      };
    },
    // ===== THE TILE DAY (game format, Steve 2026-12-31: "Lock tiles, build
    // for real") =====
    // The rules the board's walk, its sighting card and its thumb row obey,
    // here so node tests and sims can hold them; app.js draws them.

    // NO REPEAT STOPS (format item 2): "it doesn't stop again for a kind you
    // already left that day". Left-be kinds are the bearer's own decision,
    // kept on the save for the day.
    leaveBe(id) {
      const s = this.state.scholar || {};
      if (!id) return;
      if (!s.leftBe || s.leftBe.day !== s.day) s.leftBe = { day: s.day, ids: [] };
      if (!s.leftBe.ids.includes(id)) s.leftBe.ids.push(id);
    },
    leftBeToday(id) {
      const s = this.state.scholar || {}, lb = s.leftBe;
      return !!(id && lb && lb.day === s.day && Array.isArray(lb.ids) && lb.ids.includes(id));
    },
    // "... or for prey you have no way to take": you know the animal's habits
    // (encAnimalKnown) and no hunt method it allows has its tool ready
    // (encounters.js encMethodToolReady over def.method). An unknown animal
    // always stops you (you do not know what it takes), and so does one that
    // comes for you: a region predator (encounters.js isRegionPredator) or a
    // territorial kind, which "advances on YOU" (encounters.js, Steve
    // 2026-10-06).
    // The short name a stay's warning gives a creature on the tile: its
    // name once you know it ("Timber Rattlesnake"), else only that
    // something is there (If you don't know, it doesn't show). The long
    // sight line stays on the animal's own card.
    stayNearName(a) {
      try {
        const def = a && this.encAnimalDef ? this.encAnimalDef(a.id) : null;
        if (def && def.name && this.encAnimalKnown && this.encAnimalKnown(a.id)) return String(def.name);
      } catch (e) { console.warn('[greenField] nearName', e && e.message); }
      return 'Something alive';
    },
    cantTakeKnown(a) {
      try {
        const def = a && this.encAnimalDef ? this.encAnimalDef(a.id) : null;
        if (!def || !this.encAnimalKnown || !this.encAnimalKnown(a.id)) return false;
        if (def.behavior === 'territorial' || (this.isRegionPredator && this.isRegionPredator(a.id))) return false;
        const m = def.method || [];
        return m.length > 0 && !m.some(x => this.encMethodToolReady(x, def));
      } catch (e) { console.warn('[greenField] cantTake', e && e.message); return false; }
    },
    // A walk meets an animal: null to stop and show its card, or why it is
    // passed and the line said as you walk on.
    sightPass(a) {
      if (!a || !a.id) return null;
      let label = 'an animal';
      try { label = (this.encAnimalLabel ? this.encAnimalLabel(a) : '') || label; } catch (e) { console.warn('[greenField] label', e && e.message); }
      const L = String(label).charAt(0).toUpperCase() + String(label).slice(1);
      if (this.leftBeToday(a.id)) return { why: 'left', line: `${L} again. You left one be today, and walk on.` };
      if (this.cantTakeKnown(a)) return { why: 'cantTake', line: `${L}. Nothing you carry takes one; you walk on.` };
      return null;
    },

    // A SIGHTING PASSED ON THE WAY (tile polish, 2026-12-31): a creature the
    // walk did not stop for (sightPass) is still something you saw. Where
    // you saw it is kept for the day, so the board can show it on its tile
    // and not only say it in a line. -> the entry kept
    notePassed(a, why) {
      const s = this.state.scholar || {};
      if (!a || !a.id) return null;
      if (!s.passedSeen || s.passedSeen.day !== s.day) s.passedSeen = { day: s.day, list: [] };
      let label = 'an animal', emoji = '';
      try { label = (this.encAnimalLabel ? this.encAnimalLabel(a) : '') || label; } catch (e) { console.warn('[greenField] label', e && e.message); }
      try { const d = this.encAnimalDef ? this.encAnimalDef(a.id) : null; emoji = (d && d.emoji) || ''; } catch (e) { console.warn('[greenField] emoji', e && e.message); }
      const e = { id: a.id, x: this.map.px, y: this.map.py, mx: a.mx, my: a.my, label: String(label), emoji, why: why || null };
      const list = s.passedSeen.list.filter(p => !(p.id === e.id && p.x === e.x && p.y === e.y));
      list.push(e);
      s.passedSeen.list = list.slice(-12);
      return e;
    },
    // The day's passed sightings on one world tile.
    passedOn(x, y) {
      const s = this.state.scholar || {}, ps = s.passedSeen;
      if (!ps || ps.day !== s.day || !Array.isArray(ps.list)) return [];
      return ps.list.filter(p => p.x === x && p.y === y);
    },

    // THE SIGHTING CARD (format item 3, 4): 2-3 choices from the game's own
    // hunt moves (fieldChoices group 'hunt'). A move the game would refuse
    // (ok false) is never a button: it is listed with its reason.
    sightingChoices() {
      let list = [];
      try { list = (this.fieldChoices() || []).filter(c => c.group === 'hunt'); } catch (e) { console.warn('[greenField] choices', e && e.message); }
      const offered = list.filter(c => c.ok !== false);
      const refused = list.filter(c => c.ok === false).map(c => ({ id: c.id, label: c.label, why: c.promise || '' }));
      const get = (...ids) => { for (const id of ids) { const c = offered.find(x => x.id === id || x.id.split(':')[0] === id); if (c) return c; } return null; };
      return { quiet: get('creep', 'downwind', 'hold'), bold: get('strike', 'chase', 'walk'), offered, refused };
    },

    // STAY CHOICES (fieldChoices work:N / known:N): a stay the pack cannot
    // take is not offered. Its first sweep is the first patch fieldChoices
    // offers with nothing to avoid; game.js forage refuses a sweep whose
    // estKg (cells x 4 x 0.1 kg) the pack cannot carry (canCarry). When no
    // stay fits, why says so in the forage refusal's own words.
    stayChoices() {
      let all = [];
      try { all = this.fieldChoices() || []; } catch (e) { console.warn('[greenField] stays', e && e.message); }
      const stays = all.filter(c => c.group === 'forage' && /^(work|known):[12]$/.test(c.id) && c.ok !== false);
      const pats = all.filter(c => /^patch:/.test(c.id) && c.info && !Object.keys(c.info.avoid || {}).length).map(c => c.info);
      const sweepKg = (known) => {
        const q = pats.find(p => !known || Object.keys(p.names || {}).length);
        if (!q) return null;
        const n = known ? Object.values(q.names).reduce((a, b) => a + b, 0) : q.cells;
        return Math.round(n * 4 * 0.1 * 10) / 10;
      };
      const fits = c => { const k = sweepKg(/^known/.test(c.id)); return k == null || this.canCarry(k); };
      // WHEN THE STAY ENDS (tile polish, 2026-12-31): a stay runs until the
      // day part turns (fieldChoices workRead: n parts on); the walk home
      // then takes the way home's own ticks (journeyHomePlan). Ending at or
      // past the night part (tick 3 x TICKS_PER_PART, homeReach's dark)
      // means walking home in the dark: homeDark says so on the choice.
      const T = this.TIME || { TICKS_PER_PART: 128 }, per = T.TICKS_PER_PART || 128;
      let homeTicks = 0;
      try { const hp = this.journeyHomePlan ? this.journeyHomePlan() : null; homeTicks = hp ? hp.ticks : 0; } catch (e) { console.warn('[greenField] home plan', e && e.message); }
      const v = this.state.village || {}, atHome = this.map.px === (v.px ?? 4) && this.map.py === (v.py ?? 4);
      const list = stays.filter(fits).map(c => {
        const n = Number(String(c.id).split(':')[1]) || 1;
        const endTick = ((this.dayPart || 0) + n) * per;
        return Object.assign({}, c, { endTick, homeTicks: atHome ? 0 : homeTicks, homeDark: !atHome && endTick + homeTicks >= 3 * per });
      });
      const why = stays.length && !list.length ? 'Your pack is full. Eat something, test a lump from your pack, or leave some for the woods.' : null;
      // WHO ELSE IS ON THIS GROUND (tile fun, 2026-12-31): a stay works the
      // tile for hours; a creature you can see on it now (the board's own
      // animal, by what you know it as) shares those hours, and the choice
      // says so. The 2026-12-31 play: a rattlesnake left be, a stay until
      // dusk beside it, health 100 to 34, and the stay said only its patches.
      let near = null;
      try {
        const sc = this.state.scholar || {}, a = sc.animal;
        if (a && a.id && !atHome) near = { id: a.id, label: this.stayNearName(a), paces: Math.max(Math.abs((a.mx || 0) - (sc.mx || 0)), Math.abs((a.my || 0) - (sc.my || 0))) };
      } catch (e) { console.warn('[greenField] stay near', e && e.message); }
      return { list, why, near };
    },

    // A FAR WALK (format item 2, 7): the engine's own plan (journeyHomePlan,
    // journeyPlanTo, through fog when no known road goes), every tile a
    // journeys.js leg at walkStepKcal (which carries the load's moveMult).
    // -> {plan} | {why}
    farWalkPlan(tx, ty, opts) {
      opts = opts || {};
      const v = this.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
      const home = !!opts.home || (tx === hx && ty === hy);
      if (this.map.px === tx && this.map.py === ty) return { why: 'You are standing there.', here: true, home };
      if (home) {
        const p = this.journeyHomePlan ? this.journeyHomePlan() : null;
        return p && p.legs ? { plan: p, home: true } : { why: (this.journeyNoWayHome && this.journeyNoWayHome()) || 'No way home from here that you know of.', home: true };
      }
      const kind = opts.kind || 'explore';
      const p = this.journeyPlanTo ? this.journeyPlanTo(kind, { x: tx, y: ty }) : null;
      if (p) return { plan: p };
      if (this.journeyPlanPick && this.mapSeen(tx, ty)) { const pk = this.journeyPlanPick(kind, tx, ty); if (pk && pk.why) return { why: pk.why }; }
      // journeys.js plans over ground you know, fog only at the end: deep
      // fog has no plan ("If you don't know, it doesn't show").
      return { why: 'You do not know the ground between. Walk to the edge of what you know.', fog: !this.mapSeen(tx, ty) };
    },

    // WHAT YOU CARRY, AS FAR AS YOU KNOW IT (format "First work": the haul
    // says what it is, as far as you know it): one row per name the pack
    // shows (itemDisplayName, knowledge-gated), its units and kg, its kcal
    // only when the food's value is known (kcalShown), a carcass as a
    // carcass (not food till cleaned), an unnamed green as not known food.
    // One pack item as the haul names it: its shown name and its kind
    // (carcass, food you know, unknown food, or a thing).
    packRowKind(it) {
      let name = it.name || 'something';
      try { name = (this.itemDisplayName ? this.itemDisplayName(it) : name) || name; } catch (e) { console.warn('[greenField] name', e && e.message); }
      let known = false;
      try { known = it.kcalEach > 0 && it.edible !== false && (!this.kcalShown || this.kcalShown(it)) && !(this.isSpoiled && this.isSpoiled(it)); } catch (e) { console.warn('[greenField] food', e && e.message); }
      // A lump of unknowns (food.js addUnknownToLump: no plantId, no kcal
      // yet) is unknown food, not a thing (blind study 2027-01-02).
      const what = it.foodState === 'carcass' ? 'carcass' : known ? 'food' : (it.plantId && !String(it.plantId).startsWith('meat_')) || it.kcalEach > 0 || it.lump || it.foodState === 'unknown' ? 'unknown' : 'thing';
      return { name, what, known };
    },
    packSnapshot() {
      const rows = new Map();
      for (const it of ((this.state.scholar || {}).inventory || [])) {
        if (!it) continue;
        const { name, what, known } = this.packRowKind(it);
        const units = it.units ?? 1, kg = units * (it.kg || 0.1);
        const kcal = known ? units * it.kcalEach : null;
        const key = name + '|' + what;
        const r = rows.get(key) || { name, what, units: 0, kg: 0, kcal: what === 'food' ? 0 : null };
        if (what === 'unknown' && it.plantId && this.plantKnown) { try { r.named = !!this.plantKnown(it.plantId); } catch (e) { console.warn('[greenField] plant', e && e.message); } }
        r.units += units; r.kg += kg; if (r.kcal != null && kcal != null) r.kcal += kcal;
        rows.set(key, r);
      }
      return [...rows.values()];
    },
    // TODAY'S HAUL FIRST (tile polish, 2026-12-31: Sort the haul opened on
    // water and keepsakes, the raw haul further down): the pack's canonical
    // indices, today's haul rows (haulBetween's names and kinds) first in
    // pack order, then the rest in pack order. Only the order of the view
    // changes; every index still addresses its own live item.
    // -> {order:[idx], first:n}
    packOrder(haul) {
      const inv = (this.state.scholar || {}).inventory || [];
      const want = new Set((haul || []).map(r => r.name + '|' + r.what));
      const head = [], rest = [];
      inv.forEach((it, i) => {
        if (!it) return;
        const k = this.packRowKind(it);
        (want.has(k.name + '|' + k.what) ? head : rest).push(i);
      });
      return { order: head.concat(rest), first: head.length };
    },
    // The difference between two snapshots: what is in b beyond a.
    haulBetween(a, b) {
      const key = r => r.name + '|' + r.what, A = new Map((a || []).map(r => [key(r), r]));
      const out = [];
      for (const r of (b || [])) {
        const o = A.get(key(r)), du = r.units - (o ? o.units : 0);
        if (du <= 0) continue;
        const f = du / (r.units || 1);
        out.push({ name: r.name, what: r.what, named: r.named, units: du, kg: Math.round(r.kg * f * 10) / 10, kcal: r.kcal != null ? Math.round(r.kcal * f) : null });
      }
      return out;
    },
    // TODAY'S HAUL (blind study 2027-01-02, p22 n93-96: "Into the bag: 45
    // unknown shoots" and then "You brought nothing home today"). The fire
    // used to set the pack you left with against the pack last drawn
    // outside, and the door (returnToVillage) had already unloaded the haul
    // by then: finished food to the stores, lumps and carcasses onto the
    // counter. A haul brought home at midday was never at the fire either.
    // Now the engine keeps the day's haul as it comes in: haulBaseNow() is
    // what you carry out the door (not haul); haulArrive() adds what you
    // carry beyond that when you come home, before anything is unloaded;
    // haulPutBy(before, afterStores) says what the door put in the stores
    // and what on the counter. haulToday() -> {day, brought, stores, counter}.
    haulBaseNow() {
      const s = this.state.scholar || {};
      s.haulBase = this.packSnapshot();
      return s.haulBase;
    },
    _haulDay() {
      const s = this.state.scholar || {}, day = s.day || 0;
      if (!s.haulDay || s.haulDay.day !== day) s.haulDay = { day, brought: [], stores: [], counter: [] };
      return s.haulDay;
    },
    _haulAdd(list, rows) {
      const key = r => r.name + '|' + r.what;
      for (const r of rows || []) {
        const o = list.find(x => key(x) === key(r));
        if (!o) { list.push(Object.assign({}, r)); continue; }
        o.units += r.units; o.kg = Math.round((o.kg + r.kg) * 10) / 10;
        o.kcal = o.kcal != null && r.kcal != null ? o.kcal + r.kcal : (o.kcal != null ? o.kcal : r.kcal);
      }
      return list;
    },
    haulArrive() {
      const s = this.state.scholar || {};
      const now = this.packSnapshot();
      const d = this._haulDay();
      if (s.haulBase) this._haulAdd(d.brought, this.haulBetween(s.haulBase, now));
      s.haulBase = now;
      return now;
    },
    haulPutBy(before, afterStores) {
      const s = this.state.scholar || {};
      const now = this.packSnapshot(), mid = afterStores || now, d = this._haulDay();
      this._haulAdd(d.stores, this.haulBetween(mid, before));
      this._haulAdd(d.counter, this.haulBetween(now, mid));
      s.haulBase = now;
      return d;
    },
    haulToday() {
      const s = this.state.scholar || {};
      const d = s.haulDay && s.haulDay.day === (s.day || 0) ? s.haulDay : null;
      return d ? { day: d.day, brought: d.brought.slice(), stores: d.stores.slice(), counter: d.counter.slice() } : { day: s.day || 0, brought: [], stores: [], counter: [] };
    },
    // HAVEN'S HEADCOUNT AS THE BEARER KNOWS IT (blind study 2027-01-02: 12
    // to 10 on stepping in, nothing said): the living on the roster, and
    // the dead the bearer has not heard of yet (corpses.js
    // deathsUnknownToBearer), who are still out as far as they know. A
    // leaver is off the roster when they go; the bearer hears it coming
    // home (betrayal.js departuresHeardHome), as the count drops.
    havenHeadcount() {
      const v = this.state.village || {};
      const alive = (v.roster || []).filter(id => { const p = this.getPerson ? this.getPerson(id) : null; return !(p && (p.dead || p.departed)); });
      let unheard = 0;
      try { unheard = (this.deathsUnknownToBearer ? this.deathsUnknownToBearer() : []).filter(r => r && r.vid && alive.indexOf(r.vid) < 0).length; } catch (e) { console.warn('[greenField] unheard dead', e && e.message); }
      return alive.length + unheard;
    },
    haulWords(r) {
      const n = r.units > 1 ? r.units + ' ' : '';
      const note = r.what === 'carcass' ? 'a carcass: not food till cleaned'
        : r.what === 'food' ? (r.kcal != null ? Math.round(r.kcal).toLocaleString('en-US') + ' kcal' : 'food')
        : r.what === 'unknown' ? (r.named ? 'food value not known yet' : 'not known as food yet') : '';
      return { name: n + r.name, note };
    },

    // THE HOMECOMING AT THE FIRE (format item 8): who is at the fire (Haven's
    // people at home, named as the bearer knows them), who is still out and
    // where (only on ground the bearer has seen, tripMarkers), what is asked
    // (havenFireLines asks) and the stores (pantryDaysEstimate).
    // WHERE A WALK GOES, AS FAR AS YOU KNOW IT (tile fun, 2026-12-31; Steve
    // 2026-10-06: "only tiles you've WALKED IN reveal"): the far walk names
    // its end only when it is ground you have walked or been told of
    // (mapSeen); ground only glimpsed is new ground, and fog is fog, though
    // journeys.js plans over glimpsed ground and names it in its own plan.
    walkToWords(x, y, plan) {
      const v = this.state.village || {};
      if (x === (v.px ?? 4) && y === (v.py ?? 4)) return ' to Haven';
      const names = (plan && plan.names) || [], nm = names.length ? names[names.length - 1] : '';
      if (this.mapSeen(x, y)) return nm && nm !== 'Unknown ground' ? ' to ' + nm : '';
      return this.groundKnown(x, y) === 'glimpsed' ? ' to new ground' : ' into the fog';
    },

    // HOW FAR THE GROUND YOU KNOW GOES (tile fun, 2026-12-31): the most legs
    // out from Haven to ground journeys.js will plan over (groundKnown), by
    // 4-neighbour steps across that ground. A reach past it is a walk into
    // fog, so the home line says the known ground first.
    knownReach() {
      const v = this.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
      const seen = new Set([hx + ',' + hy]), q = [[hx, hy, 0]];
      let far = 0;
      while (q.length) {
        const [x, y, d] = q.shift();
        if (d > far) far = d;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
          if (seen.has(k)) continue;
          let t = null;
          try { t = this.tileAt(nx, ny); } catch (e) { console.warn('[greenField] reach', e && e.message); }
          if (!t || !this.groundKnown(nx, ny)) continue;
          seen.add(k); q.push([nx, ny, d + 1]);
        }
      }
      return far;
    },

    // ONE SENSIBLE WAY TO SORT EACH THING (tile fun, 2026-12-31: "Decisions,
    // not chores"; "don't restrict depth"): the pack row's own button to put
    // first, the rest a tap behind it. It reads what the row already offers:
    // a carcass is cleaned (or taken to a butcher), an unknown lump or meat
    // is tested, food goes to Haven's stores when you are at Haven (the
    // stores are what the village eats) and is eaten when you are not,
    // materials and tools to the stash, gear and medicine to theirs. Returns
    // the button's data key (data-<key>), or null for the row's first.
    sortDefault(it, atHaven) {
      if (!it) return null;
      const food = (it.kcalEach || 0) > 0 && it.edible !== false && !it.bonded;
      if (it.foodState === 'carcass') return this.knowsTechnique && this.knowsTechnique('clean') ? 'clean' : 'ask';
      if (it.lump) return 'test';
      if (it.foodKind === 'meat' && it.edible === false) return 'meattest';
      if (it.foodKind === 'nut' && it.foodState === 'in_shell') return 'shell';
      if (food) return atHaven ? 'donate' : 'eatone';
      if (it.material && (!this.isStashableMaterial || this.isStashableMaterial(it.material))) return 'stashmat';
      if (this.isStashableTool && this.isStashableTool(it)) return 'stashtool';
      if (this.isMedicine && this.isMedicine(it)) return 'stashmed';
      return null;
    },

    fireScene() {
      let pc = { people: [] }, trips = [], asks = [];
      try { pc = this.partyCandidates(); } catch (e) { console.warn('[greenField] people', e && e.message); }
      try { trips = this.tripMarkers(); } catch (e) { console.warn('[greenField] trips', e && e.message); }
      try { const fl = this.havenFireLines ? this.havenFireLines() : null; asks = ((fl && fl.asks) || []).map(a => typeof a === 'string' ? a : (a && (a.text || a.words || a.line || a.say || a.label)) || '').filter(Boolean); } catch (e) { console.warn('[greenField] asks', e && e.message); }
      const v = this.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
      const where = t => {
        if (!t.seen || t.nx == null) return null;
        const dx = t.nx - hx, dy = t.ny - hy, d = Math.abs(dx) + Math.abs(dy);
        return d ? { d, dir: (dy < 0 ? 'N' : dy > 0 ? 'S' : '') + (dx > 0 ? 'E' : dx < 0 ? 'W' : '') } : { d: 0, dir: '' };
      };
      // WHERE THEY WENT (tile polish, 2026-12-31): Haven heard what each
      // trip is for at the door (the departure line: "heads out to forage",
      // "for water", "to check the snares"), so the kind is always said;
      // the trip's own target (village.away nx/ny) is named only when it is
      // ground you know (groundKnown, journeys' own place name). "Past your
      // map" is left for a trip whose kind Haven did not hear.
      const away = v.away || {};
      const kindWords = (aw) => {
        if (!aw) return null;
        const p = aw.purpose;
        if (p === 'forage') return ({ hunt: 'hunting', fish: 'fishing' })[aw.role] || 'foraging';
        return ({ water: 'fetching water', traps: 'checking the snares', expedition: 'on a long trek', explore: 'on a long trek', visit: 'visiting', guard: 'walking with someone', haul: 'on a haul', hunt: 'hunting' })[p] || null;
      };
      const went = (vid) => {
        const aw = away[vid];
        if (!aw || aw.nx == null || (aw.nx === hx && aw.ny === hy)) return null;
        // journeys' place name is 'Unknown ground' off the ground you know
        let name = null;
        try { name = this.journeyPlaceName ? this.journeyPlaceName(aw.nx, aw.ny) : null; } catch (e) { console.warn('[greenField] place', e && e.message); }
        return name && name !== 'Unknown ground' ? name : null;
      };
      const atFire = (pc.people || []).filter(p => p.where === 'home').map(p => ({ vid: p.vid, name: p.name }));
      // WHEN THEY SAID THEY'D BE BACK (tile fun, 2026-12-31): what was heard
      // at the door (away.saidBack, villager-objectives.js tripSaid), in the
      // same words as the Haven view (playloop-haven.js); null when nobody
      // heard it.
      const now = ((this.state.scholar || {}).day || 0) * 4 + (this.dayPart || 0);
      const back = (vid) => {
        const aw = away[vid];
        if (!aw || aw.saidBack == null) return null;
        try { return aw.saidBack < now ? 'meant to be back by now' : 'back ' + this.tripBackWord(aw.saidBack); } catch (e) { console.warn('[greenField] back', e && e.message); return null; }
      };
      const out = trips.map(t => ({ vid: t.vid, name: t.name, purpose: t.purpose, where: where(t), doing: kindWords(away[t.vid]), went: went(t.vid), back: back(t.vid) }));
      // WHAT YOUR FOOD WOULD MEAN TO THE STORES (tile fun): the known food you
      // carry (greenCarried, kcal only where you know it) added to the
      // pantry, in the header's own nights (pantryNightsFor).
      let withYours = null;
      try {
        const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0), mine = this.greenCarried().foodKcal || 0;
        if (mine > 0 && this.pantryNightsFor) withYours = this.pantryNightsFor(pk + mine);
      } catch (e) { console.warn('[greenField] stores with yours', e && e.message); }
      return { atFire, out, gone: (pc.people || []).filter(p => p.where === 'gone').length, asks, nights: this.pantryDaysEstimate ? this.pantryDaysEstimate() : null, withYours };
    },
  });
})();
