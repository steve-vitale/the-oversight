// @ontology
// system: green-field
// description: The agreed sketch's pieces for the green field (Steve 2026-12-27: main play screen "World map + detail grid", trip length "Grows over the run", Haven on screen "Both"; 2026-12-29 "We agreed on a sketch for a reason"). Each piece reads the game's own systems and numbers; app.js draws them on the classic field.
// provides:
//   - worldInset(r) -> {r, rows:[[{x, y, seen:'visited'|'shared'|null, type, haven, village, you, trips:[first names]}]]}: the world map around the bearer, (2r+1) tiles square, for the field's corner; only seen ground has a type
//   - homeReach() -> {home:true} | {noWay:true, why} | {legs, ticks, nights, dark, needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL, verdict:'enough'|'tight'|'short'}: what you carry against the walk back to Haven, by the game's own way home (journeyHomePlan) and its own night costs (calories.js dailyNeed, hydrationBurn; metabolicDaily)
//   - tripReach() -> {tiles, more (past the 40 counted), nights, needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL}: how many tiles out from Haven a round trip starting now reaches on what the bearer carries (journeys.js legs, homeReach's night costs)
//   - greenNightCost() -> {nightKcal, nightHyd}; greenCarried() -> {foodKcal, waterL, haveKcal, haveHyd}: the night's price and what the bearer carries, shared by homeReach and tripReach
//   - tripMarkers() -> [{vid, name, purpose, nx, ny, seen, reason}]: Haven's people out on trips of their own (village.away), where they are now (npcNode); a marker is placed only on ground the bearer has seen
//   - partyCandidates() -> {formal, open, line, cap, withYou, people:[{vid, name, where:'home'|'out'|'gone'|'with_you', ready:'party'|'following'|'no_party'|'held'|'not_yet'|'full'|'ask'|'may_come', words, holdSay}]}: who could travel with you, by the party's own gates (party.js inviteToParty before its decision; followerCheck before the System)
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
//   - home_costs_are_the_nights: the walk back costs its legs' walking kcal (journeyHomePlan); every night it crosses (the day's 512 ticks run out on the way: tickAction ends the day at 512 and calories.js resolveDay charges the day's dailyNeed, with metabolicDaily, from the belly wherever the bearer is) costs a night's eating and drinking at the overnight rates (dailyNeed + metabolicDaily kcal, hydrationBurn; water must stay above 0, where resolveDay dehydrates); a walk that ends before the day's 512th tick crosses no night and costs only its walking, against the belly (kcal) and food you carry and your hydration plus 50 a carried litre (the drink's own +50 per litre). Enough with a night's food to spare, or no night out, is enough; less spare is tight; less than needed is short (the sketch's own ok / tight / short). (code: homeReach)
//   - reach_grows_with_what_you_carry: a trip of d tiles out and back is 2d journeys.js legs (LEG_STEPS 8 ticks, 8 x walkStepKcal), starting now, plus each night it crosses at homeReach's night price, against the belly, food carried, hydration and carried water; reach is the largest d that fits (up to 40), so it grows only as what you carry grows (code: tripReach)
//   - trips_where_known: a person out on a trip of their own (village.away, not one who walked away for good, not one travelling with the bearer, not the dead) is marked at their own map node, only on ground the bearer has seen; elsewhere they are out past what the bearer knows (code: tripMarkers)
//   - party_by_its_own_gates: after the System a person can be asked once the party exists (partyUnlocked), they are not held home (sendHomeHoldWhy), trust reaches partyTrustFloor (20) and the party has room (partyCap); before it nobody is asked, a person at the follower line (trust 50, party.js followerCheck) may come along on their own while fewer than two follow. Whether they say yes stays the conversation's own decision (inviteToParty); trust shows as words, never the number (code: partyCandidates)
//   - haven_counts_everyone: Haven's own view counts each living person but the bearer once (home, out, with you, gone), names everyone out on a trip of their own even past what the bearer has seen (Haven knows who left), and reads its stores by the header's one rule (pantryDaysEstimate) and its hungry nights by pantryReserveStatus (code: havenView)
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
          const seen = this.mapSeen(x, y);
          let t = null;
          try { t = seen ? this.tileAt(x, y) : null; } catch (e) { console.warn('[greenField] tile', e && e.message); t = null; }
          const village = seen ? (this.state.otherVillages || []).find(o => o.x === x && o.y === y && o.generated && o.id !== 'haven') : null;
          row.push({
            x, y, seen,
            type: t ? (t.type || null) : null,
            haven: !!seen && ((x === hx && y === hy) || !!(t && t.type === 'haven')),
            village: village ? (village.name || 'a village') : null,
            you: x === m.px && y === m.py,
            trips: seen ? trips.filter(k => k.nx === x && k.ny === y).map(k => k.name) : [],
          });
        }
        rows.push(row);
      }
      return { r, rows };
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
      // TILE DAY (proto): the load is a calorie tax on the walk (calories.js
      // burdenTier, Steve 2026-10-06: "Movement multiplies"); the walk itself
      // burns water by calories.js hydrationBurn over its own ticks.
      const C = S.calories || {};
      let burden = { name: 'light', moveMult: 1 };
      try { if (C.burdenTier) burden = C.burdenTier(this.packWeight(), this.packCapacity()); } catch (e) { console.warn('[greenField] burden', e && e.message); }
      const walkHyd = nights ? 0 : (C.hydrationBurn ? C.hydrationBurn(s, { weather: this.state.weather, dayTicks: plan.ticks }) : 0);
      const needKcal = Math.round(plan.kcal * burden.moveMult) + nights * nightKcal, needHyd = nights ? nights * nightHyd : walkHyd;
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
        const ticks = 2 * d * LEG, nights = Math.floor(((s.dayTicks || 0) + ticks) / T.TICKS_PER_DAY);
        const kcal = ticks * step + nights * nightKcal, hyd = nights * nightHyd;
        return haveKcal >= kcal && (nights === 0 || haveHyd > hyd) ? { nights, kcal, hyd } : null;
      };
      let tiles = 0, at = null;
      for (let d = 1; d <= 40; d++) { const f = fits(d); if (!f) break; tiles = d; at = f; }
      return { tiles, more: tiles === 40 && !!fits(41), nights: at ? at.nights : 0, needKcal: at ? at.kcal : 0, needHyd: at ? at.hyd : 0, haveKcal, haveHyd, foodKcal, waterL };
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
  });
})();
