// @ontology
// system: journeys
// description: Journeys replace walking the detail grid (Steve 2026-12-14,
//   STEVE-ANSWERS "journeys replace walking"). You pick what the day is for
//   (forage, hunt, explore, visit, tend Haven); the game offers a route over
//   the real world tiles; each tile on it is a place you arrive at and act in.
//   Travel is charged leg by leg at what walking the tile cost; arrival runs
//   the same travelTo pipeline (blockages, arrival hooks, encounters). The
//   detail grid stays as data and as the fight board.
// provides:
//   - journeyKinds() -> [{id,label,tracks,targets:[plan]}]: what today can be for, each with ranked routes
//   - journeyPlan(kind, i) -> plan {kind,target,path,legs,ticks,kcal,backBy,crossings} | null: crossings are the seen blocks on the way, with what each takes (counted in ticks, kcal and backBy)
//   - journeyPlanTo(kind, target) -> plan | null: a route to one known place (heldPlaces.js offers held ground this way)
//   - journeyStart(plan) -> journey: stores state.journey; legs run with journeyLeg
//   - journeyLeg() -> {ok, arrived, done, blocked, interrupted}: walk ONE tile of the route, charged
//   - journeyHomePlan() / journeyHeadHome() -> the way back as a journey of kind 'home'; with no way back, journeyHeadHome ends the outward journey, says why and returns null
//   - journeyNoWayHome() -> null | the line naming what stands between the bearer and home (blockCrossing's walls, seen blocks only)
//   - journeyEnd(): clears state.journey (home reached or abandoned)
//   - journeyStay() / journeyPlanned() / journeyReplan(): today's plan is made (out or in), saved in state.journeyOutDay
//   - journeyPlanPick(kind, x, y) -> {plan} | {why} | null: a known place picked on the dawn map, planned as journeyPlanTo plans an offered way (same route, reach and costs); why says what stops it; null for ground you do not know
//   - journeyRouteStops(path, at) -> [{name, done, here, x, y, tiles}]: a route's places in order, neighbouring tiles that read the same as one stop (a plan's names are these stops' names)
//   - placeRecord(x,y) -> {visits, firstDay, lastDay, met:[...]}: what this place has shown you
//   - arrivedToday(who) -> whether the bearer (or a party member with them) came to where the bearer stands by a journey today (C39)
//   - placeRisk(x,y,when) -> {level:'none'|'low'|'some'|'high', why, say, who, darkUnknown}: say is the reason in a few words, as the one who heard it knows it ("the Jaguar that killed Gina"), for the dawn row and the place title; learned only from survivor accounts of that place; when 'light'|'dark' weighs accounts from the other half of the day less
//   - placeTaught(x,y) -> [{d, id, day, up, text}]: what this place has taught, newest first, in the codex's own words (ledger C3)
//   - placeLessonsSettle(): credit what was learned since the last look to where it was learned
//   - placeAccounts(x,y) -> [{kind:'fought'|'met'|'hurt'|'body'|'sign', id, day, who}]: what survivors know of a place
//   - placeTell(kind, id, x, y, extra): add a survivor account (one per kind, id and day)
//   - areaActions() -> [{label, cx, cy, kind}]: everything this area offers, one spot per action, from cellActions
//   - bodiesHere() -> [{id, who, looks, ash, days, when, rows:[{verb:'look'|'search'|'words'|'bury'|'butcher', label, sub, ok, why, dark}]}]: the people's bodies the bearer knows lie on this tile (found or told), with the classic body actions and their time before the press
//   - landmarkHereLine() -> text | '': a landmark the bearer found, on the bearer's tile, in the classic cell's words (landmarkCardText)
//   - carcassesHere() -> [{id, carcass:true, who, days, when, rows:[{verb:'search'|'look', label, sub, ok}]}]: a beast's or animal's carcass with something left on it, on the bearer's tile (the classic cell's "A carcass"); killCarry's own kills are left to the field card
//   - nightOutRead() -> null | {ok:false, why} | {ok:true, bed:{cx,cy,mine}|null, quality, name, heal, warn, warnShort, camp}: out past dusk, the night where the bearer stands, read through sleepPreview at the bed (a standing tent here, else the ground or the fireside)
//   - nightOutDo() -> {ok, ran:'sleep', slept} | {ok:false, why}: step to the tent if there is one (areaPrepare), then the engine's own sleep
//   - troubleRead() -> null | {kind:'tent'|'feast'|'thicket', mid, name, why, choices:[{id:'face'|'driveoff', label, sub}]}: a pending encounter as the classic panel met it; troubleDo(id) -> {ok, ran}: faceTentIntruder, faceFeastDraw, driveOffFeastDraw or startCombat
//   - bodyItems(cid) -> [{idx, item, verbs:['take','use','eat','leave']}]: a body's things, by the classic loot view's gates
//   - bodyDo(cid, verb, idx) -> {ok, ran} | {ok:false, ui:'search'} | {ok:false, why}: run a body action through the classic function (examineCorpse, corpseLootAll/TakeItem/UseItem/EatItem, payRespects, buryCorpse, corpseButcher)
//   - areaPrepare(cx, cy) -> bool: put the bearer within reach of (cx,cy) before the real action runs; with an animal or monster there it walks the shortest real way to any open side, and finding none records the bearer's place.noWay
//   - areaNoWay() -> {x, y, cx, cy} | null: the last areaPrepare found no walkable way to that cell
//   - areaDo(cx, cy, label, extra) -> {ok, ran} | {ok:false, ui}: run a place action by its label (the classic cell buttons and the play loop both use it); Talk, Garden, Set up camp and Leave the village need their own screen
//   - counterOptions(pick) -> {item, idx, ready, more, items:[{idx, name, units, clock, ready}], clock, needs, head (no item: what the card says is there), options:[{verb,idx,label,detail,vid,blocked}], batch:[...], putAway, full, hands:{mode,waiting,names,modes}} | null: the counter at Haven, most urgent raw haul first (or the counter row pick, from items: any raw haul, or finished food to pack), with every choice the classic counter offers; putAway only when the pantry has room for a finished batch, else full says so; what Haven's hands will do this part is left off (hands.waiting says how much, hands.modes the standing choice)
//   - pantryTakeRead() -> null | {ok, why, rows:[{key, idx, name, units, fit, kcalEach, kg, facts}], water, unknownKg, carry, cap, watch, note}: the pantry into your pack, at Haven or by the System's requisition (the classic pantry: pack for the day); pantryTakeWords(key, n) -> what that take leaves Haven; pantryTakeDo(key, n, name): takeFromPantryBulk, through the hall's door first, refused when the row at that index is no longer the one named
//   - counterDo(verb, i, vid): sort | sortask | test | rush | nibble | watch | system | meattest | clean | askclean | shell | cook | askcook | smoke | asksmoke | render | detox | raw | takemat | cleanall | cookall | smokeall | renderall | pemmican | packfood | stage | putaway | hands (i = season|cook|smoke|off, the standing choice): the counter's real engine calls
//   - counterHandsTurn() -> {done:{butcher,cook,preserver,shell}, shelved, hands:[vid], held:[vid]}: at each part's turn (resolveAssignments), residents at Haven free this part do the counter's obvious work at their own skill; knife and fire work holds them their next part (a HAVEN_CHORE cook objective), shelling and shelving are done in passing
//   - journeyWalk(home) -> {stop:'arrived'|'home'|'blocked'|'nohome'|'interrupted'|'monster'|'contest'|'encounter', ...}: one leg, or legs home until home or trouble; 'nohome' {why} when no way home is known
//   - fireEvening() -> tonight's tellings: the day at Haven runs to dusk, then supper (at Haven's own fire the bearer drinks from the cistern, game.js hallCup, kept in scholar.supperCup for the night screen), then the fire (placeLoreHearFire); each telling carries voice {shared} or {shared:false, lang, tongue, words}: a teller you share no words with tells it in their tongue and you hear it (langExposureGain)
//   - placeSkillActions() -> [{id, name, desc, context, available, why, choice}]: the bearer's own actions out of a fight (the classic ability bar's explore/field/camp entries: occupation skills, learned skills, System abilities)
//   - placeSkillDo(id, target?) -> {ok, ran} | {ok:false, why}: use one through activateAbility, as the classic bar does (target: the named item of a choice action, as the classic market card passes it)
//   - playerDeath wrap: a bearer's death clears state.journey and records state.lastFall {day,x,y,n}
// rules:
//   - scattered_seek_blind: while the Haven is scattered, a visit to a known fire may route blind over fog when no known road exists, as a flee home may (Steve 2026-12-16: scatter and "hope they can find a New Haven"). (code: lost, journeyKinds visit, journeyLeg re-aim)
//   - leg_costs_walking: a leg is LEG_STEPS cell steps: tickAction(LEG_STEPS, moving) + LEG_STEPS x walkStepKcal() (JOURNEYS-CHANGE §2.1: the walking cost moves onto the leg, not a new tax)
//   - one_leg_at_a_time: each leg settles before the next; a fight or a block stops the journey honestly (code: journeyLeg)
//   - leaving_a_monster: a leg from a place with a monster on it first asks standoffTryLeave (no roll: where you stand and what it sees); blocked = nothing walked, caught = the fight starts, nothing is walked or charged
//   - same_arrival_pipeline: every leg is an adjacent travelTo, so blockages, arrival text, reveal, landmarks and checkEncounter run unchanged
//   - knowledge_only: route ranking and risk read only what the player could know (revealed/seen tiles, visits, what they met, placeYield's hauls and empty hands); never bountyFor or the live stock (a leak fixed 2026-12-15). "If you don't know, it doesn't show."
//   - risk_is_learned: Steve 2026-12-15, "Risk is learned, not given. It's a historical calc based only on survivor accounts." placeRisk reads only state.placeAccounts, added after the fact: a fight the bearer lived through there (tbEnd not lost), a monster seen there and walked away from (journeyLeg), an animal that hurt the bearer there and the bearer lived (animalTurn/huntAnimal), a person's body found there or a fallen bearer brought home from there (journeyLeg arrival, recoverBearer). A death nobody survived adds nothing until the body is found. Accounts fade with age; a place where monsters keep turning up counts more. No terrain odds.
//   - own_actions: a character's skills reach the play loop as offers only they get (placeSkillActions); social actions stay in the conversation, targeted ones in the classic bar
//   - one_calm_row: with an animal in front of the bearer the hunt card's own Calm row (fieldChoices.js calmMove, 'Calm it', which says why it cannot settle) is the one Calm row; the ability row is left out there, and only there (code: placeSkillActions, FIELD_OWNED)
//   - fire_in_their_tongue: a fire telling from someone you share no words with is in their own tongue (foreignLine/renderForeign, never auto-translated) and is heard (langExposureGain); the food they carried shows without words
//   - counter_hands: Steve 2026-12-17, "We want the player making decisions, not just grinding out resources constantly." Free residents clean (butcher skill), cook or smoke (cook/preserver skill, by the standing choice), shell and shelve; never lumps, unknown flesh, materials, bonded items or keepsakes; only while the bearer is at Haven; no cost in the bearer's time and nothing watched (code: counterHandsTurn, handsPlan, askSpecialist opts.hands)
//   - one_stop_per_place: a route names each place once; neighbouring tiles that read the same are one stop on the dawn row and the route bar (code: routeStops)
//   - the_dead_known: a person's body shows only once found (an arrival there, or a death where the bearer stands, leaves the body account) or told (anyone's account, or brought home); its account names them only if the bearer knows the name, so the dawn row's risk and the body on the place say the same death (code: bodyKnown, bodyWho, registerDeath wrap; w9 2026-12-24)
//   - one_dispatch: the play loop's screen and the sim bots choose through areaDo / counterDo / journeyWalk / fireEvening, so a bot plays exactly what a player can press (Steve 2026-12-15: "Thresholds need to be determined by good simulation")
//   - grid_kept: areaPrepare moves the bearer's cell within the tile; it never crosses tiles and never charges (the leg already paid the walking), except with a monster or an animal here: then the steps are real microMove steps it answers, and a fight stops the action
//   - lessons_are_the_codex: Steve 2026-12-15, "A place should teach other stuff, again see the original built game." A place's lessons are the codex's own entries (plants, animals, trees, monsters, their strikes and counters, recipes, techniques, people) read before and after the time spent there; level-0 entries are bookkeeping; what is learned at Haven, or across a move that was not a walk, is credited to no place.
//   - crossings_are_roads: a known block hands can get past (blockCrossing can) is planned through at its real cost, a crossing's ticks counted as legs; only what blockCrossing calls a wall is one. The journey still stops at the block and the player chooses the crossing (one_leg_at_a_time); nothing is crossed unseen (code: crossCost, route)
//   - no_silent_no_way_home: with no way home known, head-home ends the outward journey and says what stands in the way; journeyWalk(home) returns 'nohome' (code: journeyHeadHome, journeyNoWayHome)
// consumes:
//   - Game.blockCrossing (game.js: the one reader of what a block takes)
//   - Game.activatableAbilities, activateAbility (the classic ability bar)
//   - Game.commLevel, foreignLine, renderForeign, langExposureGain, langDef (languages: conversation.js)
//   - Game.travelTo, travelBlockage, findPath, microMove, standoffRead, tileAt, mapSeen, nodeEpithet, placeYield (placeLore.js), cellActions, cellProps, genDetail, walkStepKcal, tickAction, inCombat, isSafeTile, monsterAt, isNight
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  const LEG_STEPS = 8;              // cells crossed walking a tile (1 tick, walkStepKcal each)
  const MAX_REACH = 6;              // tiles out; past that a journey is a camp-out
  const KINDS = [
    { id: 'forage', label: 'Forage', tracks: ['field'] },
    { id: 'hunt', label: 'Hunt', tracks: ['combat', 'field'] },
    { id: 'explore', label: 'Explore', tracks: ['field'] },
    { id: 'visit', label: 'Visit', tracks: ['social'] },
    { id: 'tend', label: 'Tend Haven', tracks: ['craft', 'social'] },
  ];
  // Where the character's own actions are offered: out on a place or at
  // Haven (explore, field, camp). Social actions belong to a conversation.
  const SKILL_CONTEXTS = { explore: 1, field: 1, camp: 1 };
  // Actions the hunt card offers as its own row while an animal is in front
  // of the bearer: there the ability row would be a second copy (w12
  // 2026-12-27: the starving deer showed 'Calm it' and 'Calm' both).
  const FIELD_OWNED = {
    'animal_ken.calm_beast': () => { const a = (G.state.scholar || {}).animal; return !!(a && a.id && Number.isFinite(a.mx) && Number.isFinite(a.my)); },
  };
  const PLANT_TYPES = { grove: 1, wetland: 1, creek: 1, meadow: 1, thicket: 1, trail_edge: 1, forest_floor: 1 };
  const SCAVENGE_TYPES = { ruin: 1, building: 1, cache: 1 };
  const GAME_TYPES = { thicket: 1.2, forest_floor: 1.1, grove: 1, wetland: 1, creek: 0.9, meadow: 0.8, trail_edge: 0.7 };

  function home() {
    // On the road after Haven broke (scatter.js), home is tonight's camp.
    try { const c = G.scatterCamp ? G.scatterCamp() : null; if (c) return c; } catch (e) { console.warn('[journeys] camp', e); }
    const v = G.state.village || {};
    return { x: v.px ?? 4, y: v.py ?? 4 };
  }
  function onBoard(x, y) {
    const t = G.map && G.map.tiles;
    return !!t && y >= 0 && y < t.length && x >= 0 && x < (t[y] || []).length;
  }
  function known(x, y) {
    if (!onBoard(x, y)) return false;
    const t = G.tileAt(x, y);
    return !!(t && (t.revealed || (G.mapSeen && G.mapSeen(x, y))));
  }

  // Cheapest route over known ground (4-way; a crossing costs its legs, see crossCost). The last step may enter
  // fog when allowFogEnd. A tile whose entry is blocked from the previous
  // tile is not a road unless hands can get past it (crossCost; the player sees blocked paths on the map already).
  // blind: any step may cross fog. Only for getting home when no known way
  // exists (a flee into unknown ground): you know which way home is, not
  // what lies between (sim 2026-12-15: "lost" forever was a softlock).
  // lost(): the Haven has scattered and the party walks without one.
  function lost() {
    try { return !!(G.scatterActive && G.scatterActive()); } catch (e) { console.warn('[journeys] scatterActive', e && e.message); return false; }
  }
  // endOpen: the end itself may be a known blockage (a re-aim toward a
  // journey's own end walks up to it and meets it as 'blocked').
  // A known block that hands can get past (blockCrossing can: a fallen
  // tree, rubble, a washed-out bank, a creek with 4 wood) is a road at its
  // real cost in time: a crossing's ticks count as that many legs' worth of
  // walking, so the plan goes around when around is shorter (w13 2026-12-24,
  // agent decision: AB3 playloop 75903's bearer sat 17 days on a creek tile
  // whose way out was a washed-out bank this planner called a wall). Only
  // what really cannot be passed is a wall. A block on ground the bearer has
  // not seen is not known, so it is not planned for (met when walked).
  function crossCost(nx, ny, cx, cy) {
    let c = null;
    try { c = G.blockCrossing ? G.blockCrossing(nx, ny, cx, cy) : null; } catch (e) { console.warn('[journeys] blockCrossing', e && e.message); c = null; }
    if (!c) {
      // a reader-less build still sees the old wall
      let b = null;
      try { b = G.travelBlockage(nx, ny, cx, cy); } catch (e) { b = null; }
      return b ? { wall: true, block: b } : null;
    }
    return c.can ? { wall: false, legs: Math.max(1, Math.ceil((c.ticks || 0) / LEG_STEPS)), block: c } : { wall: true, block: c };
  }
  function route(from, to, allowFogEnd, blind, endOpen, avoid) {
    const key = (x, y) => x + ',' + y;
    // Cheapest route (Dijkstra, 4-way, on the 9x9 board): a leg costs 1, a
    // crossing adds its legs. Ties keep the BFS order (east, west, south,
    // north), so open ground plans exactly as before.
    const prev = new Map([[key(from.x, from.y), null]]);
    const dist = new Map([[key(from.x, from.y), 0]]);
    const done = new Set();
    let q = [{ x: from.x, y: from.y, d: 0, n: 0 }]; let seq = 1;
    while (q.length) {
      let bi = 0;
      for (let i = 1; i < q.length; i++) if (q[i].d < q[bi].d || (q[i].d === q[bi].d && q[i].n < q[bi].n)) bi = i;
      const c = q.splice(bi, 1)[0];
      const ck = key(c.x, c.y);
      if (done.has(ck)) continue;
      done.add(ck);
      if (c.x === to.x && c.y === to.y) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c.x + dx, ny = c.y + dy, k = key(nx, ny);
        if (done.has(k) || !onBoard(nx, ny)) continue;
        const isEnd = nx === to.x && ny === to.y;
        if (!known(nx, ny) && !(isEnd && allowFogEnd) && !blind) continue;
        let step = 1;
        // a block the bearer has met (metBlocks) is known to them, fog or not
        if (known(nx, ny) || (avoid && avoid[k])) {
          const cc = crossCost(nx, ny, c.x, c.y);
          if (cc && !(isEnd && endOpen)) {
            if (cc.wall) continue;
            step += cc.legs;
          }
        }
        const nd = c.d + step;
        if (dist.has(k) && dist.get(k) <= nd) continue;
        dist.set(k, nd); prev.set(k, c);
        q.push({ x: nx, y: ny, d: nd, n: seq++ });
      }
    }
    if (!prev.has(key(to.x, to.y))) return null;
    const path = [];
    let c = to;
    while (c && !(c.x === from.x && c.y === from.y)) { path.unshift({ x: c.x, y: c.y }); c = prev.get(key(c.x, c.y)); }
    return path;
  }
  // What keeps the bearer from home when no route exists: the walls at the
  // edge of the ground they can reach, in the reader's words. -> [why]
  function homeWalls(from, blind) {
    const key = (x, y) => x + ',' + y;
    const met = metBlocks();
    const seen = new Set([key(from.x, from.y)]), q = [from], why = [];
    while (q.length) {
      const c = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c.x + dx, ny = c.y + dy, k = key(nx, ny);
        if (seen.has(k) || !onBoard(nx, ny)) continue;
        if (!known(nx, ny) && !blind) continue;
        const cc = (known(nx, ny) || (met && met[k])) ? crossCost(nx, ny, c.x, c.y) : null;
        if (cc && cc.wall) { const w = (cc.block && cc.block.why) || 'Something blocks the path.'; if (why.indexOf(w) < 0) why.push(w); continue; }
        seen.add(k); q.push({ x: nx, y: ny });
      }
    }
    return why;
  }

  // MET BLOCKS (2026-12-24): a step the bearer has walked into and been
  // stopped by (journeyWalk records it), kept while it still blocks: a
  // tree cleared, a creek bridged or swum is a way again. The way home is
  // planned around them; nothing the fog still hides is avoided.
  // -> {'x,y': day} (live; null when none)
  function metBlocks() {
    const m = G.state.metBlocks;
    if (!m) return null;
    let swim = false;
    try { swim = !!(G.hasAbility && G.hasAbility('swimmer')); } catch (e) { console.warn('[journeys] swimmer', e && e.message); }
    for (const k of Object.keys(m)) {
      const [bx, by] = k.split(',').map(Number), t = G.tileAt(bx, by);
      if (!(t && (t.blockFrom || (t.type === 'creek' && t.needsBridge && !t.bridged && !swim)))) delete m[k];
    }
    return Object.keys(m).length ? m : null;
  }

  // What the walk there and back takes, in words that stay true whatever
  // is done at the far end ("Back by midday", Steve's call 2026-12-23,
  // lead: change the wording to what is true, leave the clock alone). The
  // clock turns with the day's work, not with a plan's guess at it: "back
  // by midday" counted an assumed 96 ticks of work, so a bearer home after
  // a short trip still saw First light. A walk that reaches night, or past
  // the day's end, still says so (C4: the last quarter of the day is night).
  function backBy(walkTicks) {
    const s = G.state.scholar;
    const T = G.TIME || { TICKS_PER_DAY: 512, TICKS_PER_PART: 128 };
    const part = T.TICKS_PER_PART || 128;
    const at = (s.dayTicks || 0) + walkTicks;
    if (at >= T.TICKS_PER_DAY) return 'not tonight';
    if (at >= 3 * part) return 'after dark';
    if (walkTicks < part / 4) return 'a short walk';
    if (walkTicks < part) return 'a long walk';
    return 'a good part of the day on foot';
  }

  // The seen blocks a route crosses, with what each takes (blockCrossing):
  // the plan carries them and their time and food, so a cost the bearer
  // already knows is on the plan before setting out, never a surprise on
  // arrival. A block on unseen ground is not on the plan (it is met when
  // walked). -> [{x, y, blockType, how, label, ticks, kcal, wood}]
  function crossingsOn(path) {
    const out = [];
    let px = G.map.px, py = G.map.py;
    for (const p of path || []) {
      if (known(p.x, p.y)) {
        const cc = crossCost(p.x, p.y, px, py);
        const b = cc && cc.block;
        if (cc && !cc.wall && b) out.push({ x: p.x, y: p.y, blockType: b.blockType, how: b.how || null, label: b.label || '', ticks: b.ticks || 0, kcal: b.kcal || 0, wood: b.wood || 0 });
      }
      px = p.x; py = p.y;
    }
    return out;
  }
  function plan(kind, target, path) {
    if (!path) return null;
    const legs = path.length;
    const kcalStep = (G.walkStepKcal ? G.walkStepKcal() : 2);
    const crossings = crossingsOn(path);
    const crossTicks = crossings.reduce((a, c) => a + c.ticks, 0), crossKcal = crossings.reduce((a, c) => a + c.kcal, 0);
    // There and back, plus the crossings it knows of (once: crossed, the
    // way stays open). The work at the far end is the bearer's to choose.
    const ticks = legs * 2 * LEG_STEPS + crossTicks;
    return {
      kind, target, path, legs,
      ticks: legs * LEG_STEPS + crossTicks, kcal: Math.round(legs * LEG_STEPS * kcalStep) + crossKcal,
      backBy: kind === 'tend' ? 'at home' : backBy(ticks),
      names: routeStops(path).map(st => st.name),
      crossings,
    };
  }

  function placeName(x, y) {
    if (!known(x, y)) return 'Unknown ground';
    const v = (G.state.otherVillages || []).find(o => o.x === x && o.y === y && o.generated);
    if (v && v.name) return v.name;
    const e = G.nodeEpithet ? G.nodeEpithet(x, y) : 'somewhere';
    return e.charAt(0).toUpperCase() + e.slice(1);
  }

  // ONE STOP PER PLACE (2026-12-28): neighbouring tiles that read the same
  // (two trail tiles are both "The old trail") are one place to the player,
  // so a route says it once: the dawn row, the route bar and the dedupe key
  // all read the route's stops from here. done: every tile of the stop is
  // behind the bearer (at = journey.at); here: the bearer stands on one.
  function routeStops(path, at) {
    const out = [];
    const px = G.map ? G.map.px : null, py = G.map ? G.map.py : null;
    (path || []).forEach((p, i) => {
      const name = placeName(p.x, p.y);
      const done = at != null && i < at, here = p.x === px && p.y === py;
      const last = out[out.length - 1];
      if (last && last.name === name) { last.done = last.done && done; last.here = last.here || here; last.tiles++; }
      else out.push({ name, done, here, x: p.x, y: p.y, tiles: 1 });
    });
    return out;
  }

  // The leg walking in now (journeyLeg, before travelTo): never saved.
  let arriving = null;
  function rec(x, y) {
    const st = G.state;
    st.places = st.places || {};
    const k = x + ',' + y;
    if (!st.places[k]) {
      const t = onBoard(x, y) ? G.tileAt(x, y) : null;
      // Old saves: a tile already walked counts as one visit.
      st.places[k] = { visits: t && t.visited ? 1 : 0, firstDay: null, lastDay: null, met: [] };
    }
    return st.places[k];
  }

  // NO WAY THROUGH (w9 2026-12-25, the lead: "Record what is true: they
  // found no way to the green from the side they came in"). The bearer's
  // own place record keeps it (state.places[k].noWay = {day, from, cx, cy}:
  // from is the tile they came in from, null when not known), never place
  // lore: the ground is not empty, and it is nobody's account to tell.
  // Cleared when a patch there is next reached. The ranking reads it on a
  // route that comes in from the same side (NOWAY_OFF).
  let noWayAt = null;
  const NOWAY_OFF = 0.25;
  function cameFrom() {
    const j = G.state.journey;
    if (!j || !Array.isArray(j.path) || !j.path.length) return null;
    const last = j.path[j.path.length - 1];
    if (!last || last.x !== G.map.px || last.y !== G.map.py) return null;
    const prev = j.path.length >= 2 ? j.path[j.path.length - 2] : j.from;
    return prev ? prev.x + ',' + prev.y : null;
  }
  function noteNoWay(cx, cy) {
    const x = G.map.px, y = G.map.py;
    noWayAt = { x, y, cx, cy };
    if (G.isSafeTile && G.isSafeTile(x, y)) return;
    rec(x, y).noWay = { day: G.state.scholar.day || 0, from: cameFrom(), cx, cy };
  }
  function clearNoWay() {
    const r = G.state.places && G.state.places[G.map.px + ',' + G.map.py];
    if (r && r.noWay) delete r.noWay;
  }
  // A route into a place where this person last found no way to the green
  // from that same side (or from a side not known).
  function noWaySide(x, y, path, from) {
    const r = G.state.places && G.state.places[x + ',' + y];
    const nw = r && r.noWay;
    if (!nw) return false;
    if (!nw.from) return true;
    const prev = path && path.length >= 2 ? path[path.length - 2] : from;
    return !!prev && prev.x + ',' + prev.y === nw.from;
  }

  // What a day out there is worth, from what is known of the place only
  // (placeLore: hauls, catches and empty hands, yours or told at the fire).
  // Ground you can see the kind of but have never worked is a fair guess.
  // Never the true stock, richness or wildlife ("If you don't know, it
  // doesn't show").
  function scoreTarget(kind, x, y, d) {
    const t = G.tileAt(x, y);
    const r = G.state.places && G.state.places[x + ',' + y];
    const y0 = G.placeYield ? G.placeYield(x, y, (G.dayPart || 0) >= 2 ? 'dark' : 'light') : null;
    const today = G.state.scholar.day || 0;
    if (kind === 'forage') {
      if (!PLANT_TYPES[t.type]) return -1;
      const a = y0 && y0.acts.forage;
      let s = a ? 0.2 + 0.45 * a.level : 0.8;
      // Ground you saw picked over comes back a cell at a time (3 days).
      if (y0 && y0.ground && y0.groundDay != null) {
        const since = today - y0.groundDay;
        const back = Math.min(1, since / 3);
        const hit = y0.ground === 'barren' ? 0.1 : y0.ground === 'picked' ? 0.4 : y0.ground === 'thinning' ? 0.75 : 1;
        s *= hit + (1 - hit) * back;
      }
      return s - 0.25 * d;
    }
    if (kind === 'hunt') {
      if (!GAME_TYPES[t.type]) return -1;
      let s = GAME_TYPES[t.type];
      if (r && r.met && r.met.some(m => m.kind === 'animal')) s += 0.6;
      const a = y0 && y0.acts.hunt;
      if (a) s += 0.4 * (a.level - 2);
      return s - 0.2 * d;
    }
    return -1;
  }

  // ---------- what a place teaches (ledger C3) ----------
  // Steve 2026-12-15: "A place should teach other stuff, again see the
  // original built game." No new store of knowledge: the codex's own entries
  // (plants, animals, trees, monsters and their strikes and counters,
  // recipes, techniques, people) are read before and after the time spent at
  // a place, and what changed is credited to that place's record. A level-0
  // entry is bookkeeping, never a lesson (the Codex's K0 honesty). Lessons
  // made at Haven (the counter, the fire) belong to Haven, not the map.
  function knowSnap() {
    const c = G.state.codex || {};
    const out = {};
    const lv = (d, m) => {
      for (const id of Object.keys(m || {})) {
        const e = m[id];
        const l = e && typeof e === 'object' ? (e.level || 0) : (e ? 1 : 0);
        if (l > 0) out[d + ':' + id] = l;
      }
    };
    lv('plant', c.plants); lv('animal', c.animals); lv('tree', c.trees);
    for (const d of ['recipe', 'technique']) for (const id of Object.keys(c[d + 's'] || {})) if (c[d + 's'][id]) out[d + ':' + id] = 1;
    for (const id of Object.keys(c.monsters || {})) {
      const e = c.monsters[id] || {};
      out['monster:' + id] = 1;
      const n = Object.keys(e.patterns || {}).length;
      if (n) out['strike:' + id] = n;
    }
    for (const id of Object.keys(G.state.monsterCounters || {})) if (G.state.monsterCounters[id]) out['counter:' + id] = 1;
    for (const id of Object.keys(c.people || {})) out['person:' + id] = 1;
    return out;
  }

  function lessonsSince(was, now, day) {
    const out = [];
    for (const k of Object.keys(now)) {
      const a = was[k], b = now[k];
      if (a === b || (a !== undefined && !(b > a))) continue;
      const i = k.indexOf(':');
      out.push({ d: k.slice(0, i), id: k.slice(i + 1), day, up: a !== undefined });
    }
    return out;
  }

  // Credit what changed since the last look to where the bearer was (at),
  // then look again from here. at = null: where the last look was taken.
  function settleLessons(at) {
    const now = knowSnap();
    const was = G._placeKnow;
    // Moved some other way than a walk (a flee, a fall, a new bearer at
    // Haven): what changed since cannot be placed, so it is not credited.
    const moved = !at && was && (was.x !== G.map.px || was.y !== G.map.py);
    if (was && was.state === G.state && !moved) {
      const x = at ? at.x : was.x, y = at ? at.y : was.y;
      const h = home();
      const gained = (x === h.x && y === h.y) ? [] : lessonsSince(was.snap, now, G.state.scholar.day || 0);
      if (gained.length) {
        const r = rec(x, y);
        r.learned = (r.learned || []).concat(gained).slice(-16);
      }
    }
    G._placeKnow = { state: G.state, x: G.map.px, y: G.map.py, snap: now };
  }

  function lessonText(l) {
    const capf = (t) => String(t || '').charAt(0).toUpperCase() + String(t || '').slice(1);
    const beast = (id) => {
      const n = String((G.monsterNoun ? G.monsterNoun(id) : G.monsterDisplayName(id)) || 'something');
      return n === 'something' || /^[A-Z]/.test(n) ? n : 'the ' + n;
    };
    switch (l.d) {
      case 'plant': { const n = G.plantCalledName ? G.plantCalledName(l.id) : l.id; return l.up ? `${capf(n)}, better known` : `Learned ${n}`; }
      case 'animal': {
        const def = (G.data.animals || []).find(a => a.id === l.id);
        const n = def ? String(G.encDescribeAnimal ? G.encDescribeAnimal(def) : def.name).replace(/^(a|an|the)\s+/i, '') : l.id;
        return l.up ? `${capf(n)}, better known` : `Learned the ${n}`;
      }
      case 'tree': { const n = G.treeName ? G.treeName(l.id) : l.id; return l.up ? `${capf(n)}, better known` : `Learned ${n}`; }
      case 'monster': return `Saw ${beast(l.id)}`;
      case 'strike': return `Learned how ${beast(l.id)} strikes`;
      case 'counter': return `Found a way past ${beast(l.id)}`;
      case 'recipe': { const r = (G.data.recipes || []).find(x => x.id === l.id); return `Found how to make ${String((r && r.name) || l.id.replace(/_/g, ' ')).toLowerCase()}`; }
      case 'technique': return `Learned ${l.id.replace(/_/g, ' ')}`;
      case 'person': return `Met ${G.displayName ? G.displayName(l.id) : 'someone'}`;
      default: return '';
    }
  }

  function areaRun(cx, cy, label, extra) {
    label = String(label || '').replace(/\s*[←-⇿]\s*$/, '').trim();
    const mon = G.playerMonster ? G.playerMonster() : null;
    if (label === 'Fight' && mon && mon.mx === cx && mon.my === cy) { G.startCombat(mon.id); return { ok: true, ran: 'startCombat' }; }
    if (extra && extra.blockX !== undefined) { G.clearBlockage(extra.blockX, extra.blockY); return { ok: true, ran: 'clearBlockage' }; }
    const UI_ONLY = { Talk: 'talk', Garden: 'garden', 'Set up camp': 'camp', 'Leave the village': 'leave' };
    if (UI_ONLY[label]) return { ok: false, ui: UI_ONLY[label] };
    const run = (name, ...args) => { G[name](...args); return { ok: true, ran: name }; };
    if (label === 'Hunt') return run('huntAnimal');
    if (label === 'Stalk') { try { G.audioEvent('animalStalk'); } catch (e) { console.warn('[journeys] stalk audio', e); } return run('stalkAnimal'); }
    // Named calls, not strings: every scanner in the repo (check-wired, the
    // census, the camps tests) sees each method called from here.
    const AT = {
      'Cut down (big job)': ['cutTree', () => G.cutTree(cx, cy)], 'Prune branches': ['pruneBranches', () => G.pruneBranches(cx, cy)],
      'Gather fallen': ['gatherFallen', () => G.gatherFallen(cx, cy)], 'Clear brush (a while)': ['clearBrush', () => G.clearBrush(cx, cy)],
      'Start a fire (big job)': ['makeFire', () => G.makeFire(cx, cy)], 'Feed the fire': ['feedFire', () => G.feedFire(cx, cy)],
      'Pitch tent': ['pitchTent', () => G.pitchTent(cx, cy)], 'Pack up tent': ['packTent', () => G.packTent(cx, cy)],
      'Enter tent': ['enterTent', () => G.enterTent(cx, cy)], Search: ['searchRoom', () => G.searchRoom(cx, cy)],
      Examine: ['examineCell', () => G.examineCell(cx, cy)],
      'Fill water (1L)': ['fillWater', () => G.fillWater()], Fish: ['fish', () => G.fish()],
      'Step outside': ['exitBuilding', () => G.exitBuilding()], 'Go inside': ['enterBuilding', () => G.enterBuilding()],
      'Investigate the quiet woods': ['investigateQuietWoods', () => G.investigateQuietWoods()] };
    if (AT[label]) { AT[label][1](); return { ok: true, ran: AT[label][0] }; }
    if (label.startsWith('Cook (')) return run('cookAll');
    if (label.startsWith('Smoke ')) return run('preserveFood');
    if (label === 'Rest' || label === 'Rest (a while)') return run('doAction', 'rest');
    // Use, Drink, Warm hands, Forage: the universal interact.
    return run('cellInteract', cx, cy);
  }

  // Two routes that read the same (same places in the same order) are one
  // choice to the player: keep the first, so "Another way" is always another.
  function dedupe(plans) {
    const keys = new Set();
    for (let i = 0; i < plans.length; i++) {
      // Two fires are two choices even when the ground there reads the same
      // (a blind way to each: "Unknown ground" then an epithet).
      const tv = plans[i].target && plans[i].target.village;
      const key = (tv ? tv + ':' : '') + (plans[i].names || []).join('>');
      if (keys.has(key)) { plans.splice(i, 1); i--; } else keys.add(key);
    }
  }

  // ---------- Haven's hands at the counter ----------
  // Steve 2026-12-17: "We want the player making decisions, not just
  // grinding out resources constantly." The counter's obvious work (clean a
  // carcass, shell nuts, cook or smoke meat and plants that need the fire,
  // shelve what is finished) is done by residents at Haven who are free, at
  // their own skill, as their own part's work. The player keeps one standing
  // choice (how meat is kept, or "leave it to me") and every decision about
  // food nobody knows: lumps, unknown flesh, eating raw, the road, materials.
  const HANDS_MODES = [
    { id: 'season', label: 'Hands: by the season', detail: 'Meat cooked now, smoked when a hard season is coming' },
    { id: 'cook', label: 'Hands: cook it', detail: 'Meat cooked, to eat soon' },
    { id: 'smoke', label: 'Hands: smoke it', detail: 'Meat smoked, to keep' },
    { id: 'off', label: 'Leave the counter to me', detail: 'Nobody touches it but you' },
  ];
  const HAND_TICKS = { butcher: 8, cook: 8, preserver: 8, shell: 4 }; // what the same work costs the bearer
  function handsMode() {
    const m = ((G.state.village || {}).counterHands || {}).mode;
    return HANDS_MODES.some(x => x.id === m) ? m : 'season';
  }
  function bearerAtHaven() {
    const v = G.state.village || {};
    return !!(G.map && G.map.px === (v.px ?? 4) && G.map.py === (v.py ?? 4));
  }
  // The work this item needs that a resident may do without asking you, or null.
  function handTask(it, mode) {
    if (!it || it.bonded || it.lump || (it.units ?? 1) <= 0) return null;
    try {
      if (G.isKeepsake && G.isKeepsake(it)) return null;
      if (G.isPrepMaterial && G.isPrepMaterial(it)) return null;
      if (G.isSpoiled && G.isSpoiled(it)) return null;
      const mid = String(it.plantId || '').replace(/^meat_/, '');
      if (mid && G.monsterMeatGated && G.monsterMeatGated(mid) && !(G.monsterFoodSafe && G.monsterFoodSafe(mid))) return null;
    } catch (e) { console.warn('[journeys] hand task', e); return null; }
    if (it.foodState === 'carcass') return 'butcher';
    if (it.foodKind === 'nut' && it.foodState === 'in_shell') return 'shell';
    if (it.edible === false) return null;
    const keep = mode === 'smoke' || (mode === 'season' && !!(G.hardSeasonAhead && G.hardSeasonAhead()));
    if (it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.undercooked)) return keep ? 'preserver' : 'cook';
    if (it.foodKind === 'meat' && it.foodState === 'cooked') return keep ? 'preserver' : null;
    if (it.rawKcal || (it.needsCooking && it.diseaseRisk)) return 'cook';
    return null;
  }
  // Residents at Haven free this part: alive, well, not sheltering, not on
  // an order, a lead or the garden today, not out, not in a conversation,
  // and with nothing of their own under way (objective idle or done).
  function freeHands() {
    const v = G.state.village || {};
    const d = G.state.scholar.day;
    const out = [];
    for (const id of v.roster || []) {
      try {
        if (!(G.gardenKeeperReady ? G.gardenKeeperReady(id) : id !== G.villagerId)) continue;
        if ((v.away || {})[id] || (v.assignments || {})[id]) continue;
        if (Object.values(v.taskLeads || {}).includes(id)) continue;
        if (v.gardenKeeper === id && v.gardenKeeperDay === d) continue;
        if ((v.homeCookDay || {})[id] === d) continue;
        if (G.isEngaged && G.isEngaged(id)) continue;
        const o = G.objOf ? G.objOf(id) : null;
        if (o && o.kind && o.kind !== 'idle' && o.state !== 'done') continue;
        out.push(id);
      } catch (e) { console.warn('[journeys] free hands', e); }
    }
    return out;
  }
  function handSkill(id, task) {
    if (task === 'shell') return 1;
    const p = (G.villagePeople ? G.villagePeople() : []).find(x => x.id === id);
    return p ? G.specialistSkill(p, task) : 0;
  }
  // Who takes which item now: [{idx, task, vid}], each hand within one
  // part's time, the best hand for each task first.
  function handsPlan() {
    const mode = handsMode();
    if (mode === 'off' || !bearerAtHaven() || !G.prepStash) return [];
    const st = G.prepStash();
    const hands = freeHands();
    if (!hands.length) return [];
    const left = {};
    for (const id of hands) left[id] = (G.TIME && G.TIME.TICKS_PER_PART) || 128;
    const plan = [];
    // A cold hearth (Form A 2026-12-21): the hands still clean carcasses
    // and shell nuts; nothing goes on to cook or smoke.
    let cold = false;
    try { cold = !!(G.havenHearthCold && G.havenHearthCold()); } catch (e) { console.warn('[journeys] hearth', e); }
    st.forEach((it, idx) => {
      const task = handTask(it, mode);
      if (!task) return;
      if (cold && (task === 'cook' || task === 'preserver')) return;
      const cost = HAND_TICKS[task];
      const best = hands.map(id => ({ id, k: handSkill(id, task) }))
        .filter(h => h.k > 0 && left[h.id] >= cost)
        .sort((a, b) => b.k - a.k || String(a.id).localeCompare(String(b.id)))[0];
      if (!best) return;
      left[best.id] -= cost;
      plan.push({ idx, task, vid: best.id });
    });
    return plan;
  }

  Object.assign(G, {
    JOURNEY_LEG_STEPS: LEG_STEPS,

    journeyKinds() {
      const from = { x: G.map.px, y: G.map.py };
      return KINDS.map(k => {
        const plans = [];
        if (k.id === 'tend') {
          const h = home();
          const p = (h.x === from.x && h.y === from.y) ? [] : route(from, h, false);
          if (p) plans.push(plan('tend', h, p));
        } else if (k.id === 'visit') {
          for (const v of (G.state.otherVillages || [])) {
            if (!v.generated && !known(v.x, v.y)) continue;
            if (!known(v.x, v.y)) continue;
            // Scattered (Steve 2026-12-16: "hope they can find a New Haven
            // that will adopt them"): a known fire is worth heading for even
            // when you know no road there, as a flee home may go blind.
            const p = route(from, { x: v.x, y: v.y }, false) || (lost() ? route(from, { x: v.x, y: v.y }, true, true) : null);
            if (p && p.length && p.length <= MAX_REACH) plans.push(plan('visit', { x: v.x, y: v.y, village: v.id, name: v.name }, p));
          }
        } else if (k.id === 'explore') {
          const seen = new Set();
          // A special spot you have found and not yet worked (a cache, a
          // wreck, a tower, a den) is somewhere worth going: offered first.
          // Only what you know: an unfound spot is never hinted at.
          const spots = [];
          try {
            for (const lm of (G.ensureLandmarks ? G.ensureLandmarks() : [])) {
              if (!lm.known || lm.done || (lm.x === from.x && lm.y === from.y)) continue;
              // Heard of (a rumour, the fire tower) is not seen: the way
              // there may cross ground you don't know yet.
              const p = route(from, { x: lm.x, y: lm.y }, false) || route(from, { x: lm.x, y: lm.y }, true);
              const kd = G._lmKind ? G._lmKind(lm.kind) : null;
              // The row says what the bearer knows of it (landmarkRowWords); a den
              // they last saw taken by something else offers nothing today.
              let rw = null;
              try { rw = G.landmarkRowWords ? G.landmarkRowWords(lm.x, lm.y) : null; } catch (e) { console.warn('[journeys] spot words', e); }
              if (p && p.length && p.length <= MAX_REACH) spots.push(plan('explore', { x: lm.x, y: lm.y, landmark: lm.kind, spot: (kd && kd.name) || 'something you found', spotHeard: !lm.discoveredDay, spotSay: rw ? rw.say : '', spotIdle: !!(rw && rw.idle) }, p));
            }
          } catch (e) { console.warn('[journeys] spots', e); }
          // A ruin, building or cache you know of is somewhere to scavenge, as
          // the classic map's Forage on its rubble (forage: loot, the first
          // search's book): not yet worked, or worked with something left as
          // far as you saw (tileInfo). Picked clean, it is not offered. Only
          // ground you know (C10, 2026-12-28: no dawn way ever aimed at it).
          try {
            for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
              const t = G.tileAt(x, y);
              if (!t || !SCAVENGE_TYPES[t.type] || !known(x, y) || (x === from.x && y === from.y)) continue;
              if (t.visited && !(t.loot || []).length) continue;
              if (G.landmarkAt && G.landmarkAt(x, y)) continue;
              // Known held ground (the sealed cellar) has its own held way at the
              // dawn; offered here too it would read as an old place to scavenge.
              const hk = G.heldKnown ? G.heldKnown(x, y) : null;
              if (hk && hk.state === 'held') continue;
              const p = route(from, { x, y }, false) || route(from, { x, y }, true);
              if (!p || !p.length || p.length > MAX_REACH) continue;
              const info = G.tileInfo ? G.tileInfo(x, y) : null;
              spots.push(plan('explore', { x, y, ruin: t.type, spot: (G.nodeEpithet && G.nodeEpithet(x, y)) || 'the old place', spotHeard: false, spotSay: t.visited && info ? info.text : '' }, p));
            }
          } catch (e) { console.warn('[journeys] ruin spots', e); }
          spots.sort((a, b) => a.legs - b.legs);
          for (const sp of spots) { plans.push(sp); seen.add(sp.target.x + ',' + sp.target.y); }
          for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
            if (known(x, y)) continue;
            const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => known(x + dx, y + dy));
            if (!edge || seen.has(x + ',' + y)) continue;
            seen.add(x + ',' + y);
            const p = route(from, { x, y }, true);
            if (p && p.length <= MAX_REACH) plans.push(plan('explore', { x, y }, p));
          }
          // Found spots that offer something first, then new ground, then a
          // spot the bearer last saw offering nothing (a den with something
          // else at its mouth): behind the rest, but kept within the three
          // shown, so it never leaves the list (the lead, 2026-12-25).
          const rank = t => (t.landmark || t.ruin) ? (t.spotIdle ? 0 : 2) : 1;
          plans.sort((a, b) => rank(b.target) - rank(a.target) || a.legs - b.legs);
          const idle = plans.filter(q => q.target.spotIdle);
          if (idle.length && plans.slice(3).some(q => q.target.spotIdle)) { const rest = plans.filter(q => !q.target.spotIdle); plans.length = 0; plans.push(...rest.slice(0, Math.max(1, 3 - idle.length)), ...idle); }
        } else {
          const scored = [];
          for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
            if (x === from.x && y === from.y && k.id !== 'forage') continue;
            if (G.isSafeTile && G.isSafeTile(x, y)) continue;
            const d = Math.abs(x - from.x) + Math.abs(y - from.y);
            if (d > MAX_REACH) continue;
            if (!known(x, y)) {
              // Unknown ground next to what you know: a blind try, ranked
              // below anything you've seen. Its type stays hidden.
              const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => known(x + dx, y + dy));
              if (edge) scored.push({ x, y, s: 0.3 - 0.05 * d, fog: true });
              continue;
            }
            const s = scoreTarget(k.id, x, y, d);
            if (s > 0) scored.push({ x, y, s });
          }
          // Where this person found no way to the green from the side the
          // route comes in by, the ground is worth less to them that way.
          if (k.id === 'forage') for (const c of scored) {
            if (c.fog || !(G.state.places && G.state.places[c.x + ',' + c.y] && G.state.places[c.x + ',' + c.y].noWay)) continue;
            const p = (c.x === from.x && c.y === from.y) ? [] : route(from, c, false);
            if (p && noWaySide(c.x, c.y, p, from)) { c.s *= NOWAY_OFF; c.noWay = true; }
          }
          scored.sort((a, b) => b.s - a.s);
          for (const c of scored) {
            if (plans.length >= 3) break;
            const p = (c.x === from.x && c.y === from.y) ? [] : route(from, c, !!c.fog);
            const pl = p ? plan(k.id, { x: c.x, y: c.y }, p) : null;
            if (pl && c.noWay) pl.noWay = true;
            if (pl) plans.push(pl);
            dedupe(plans);
          }
        }
        dedupe(plans);
        // Scattered, every known fire within reach is a choice (the road screen
        // lists each haven you might ask), not only the first three.
        return { id: k.id, label: k.label, tracks: k.tracks.slice(), plans: plans.slice(0, k.id === 'visit' && lost() ? 8 : 3) };
      });
    },

    // The tests' lookup (test-journey-backby): game code indexes journeyKinds() plans itself, so check-wired flags this as unwired; kept on purpose (the lead's call, 2026-12-27).
    journeyPlan(kind, i) {
      const k = G.journeyKinds().find(j => j.id === kind);
      return (k && k.plans[i || 0]) || null;
    },

    // A plan to one known place (held places offer their ground this way,
    // heldPlaces.js): the same route and costing as any other target.
    journeyPlanTo(kind, target) {
      const from = { x: G.map.px, y: G.map.py };
      if (!target || (target.x === from.x && target.y === from.y)) return null;
      // Someone who knows the way is walking with you (nightWord.js): ground you have not seen is no wall.
      const p = route(from, target, false) || route(from, target, true) || (target.outing ? route(from, target, true, true) : null);
      return p && p.length && p.length <= MAX_REACH ? plan(kind, target, p) : null;
    },

    // A known place picked on the dawn map (the lead, 2026-12-25): the same
    // planner, reach and costs as an offered way, for the kind already
    // chosen. {plan} when it can be walked today, {why} when not, null for a
    // square you do not know (nothing is said of it).
    journeyPlanPick(kind, x, y) {
      if (!known(x, y)) return null; // ground you do not know: nothing is said of it
      const from = { x: G.map.px, y: G.map.py };
      if (x === from.x && y === from.y) return { why: 'You are standing there.' };
      let target = { x, y };
      if (kind === 'forage' || kind === 'hunt') {
        const verb = kind === 'forage' ? 'gather' : 'hunt';
        if (G.isSafeTile && G.isSafeTile(x, y)) return { why: `Haven's own ground: nothing to ${verb} there.` };
        if (scoreTarget(kind, x, y, 0) < 0) return { why: kind === 'forage' ? 'Nothing grows there to gather.' : 'No game lives on that ground.' };
      } else if (kind === 'visit') {
        const v = (G.state.otherVillages || []).find(q => q.x === x && q.y === y);
        if (!v) return { why: 'No fire there to visit.' };
        target = { x, y, village: v.id, name: v.name };
      } else if (kind === 'explore') {
        const lm = G.landmarkAt ? G.landmarkAt(x, y) : null;
        if (lm && lm.known && !lm.done) {
          const kd = G._lmKind ? G._lmKind(lm.kind) : null;
          target = { x, y, landmark: lm.kind, spot: (kd && kd.name) || 'something you found', spotHeard: !lm.discoveredDay };
        }
      } else return null;
      const pl = this.journeyPlanTo(kind, target);
      if (pl) return { plan: pl };
      const p = route(from, target, false) || route(from, target, true);
      if (!p || !p.length) return { why: 'No way you know of goes there.' };
      return { why: `Too far for a day out: ${p.length} legs, and a day reaches ${MAX_REACH}.` };
    },

    journeyStart(p) {
      if (!p) return null;
      G.state.journey = {
        kind: p.kind, target: p.target, path: p.path.map(s => ({ x: s.x, y: s.y })), at: 0,
        day: G.state.scholar.day, startTicks: G.state.scholar.dayTicks || 0,
        from: { x: G.map.px, y: G.map.py },
      };
      G.state.journeyOutDay = G.state.scholar.day;
      return G.state.journey;
    },

    journeyLeg() {
      const j = G.state.journey;
      if (!j) return { ok: false, why: 'no journey' };
      if (G.over) return { ok: false, interrupted: 'over' };
      if (G.inCombat && G.inCombat()) return { ok: false, interrupted: 'combat' };
      if (j.at >= j.path.length) return { ok: true, done: true };
      const next = j.path[j.at];
      // The route was planned from a tile; if something moved you (a flee,
      // an event), re-aim from where you are instead of teleporting.
      if (Math.abs(next.x - G.map.px) + Math.abs(next.y - G.map.py) !== 1) {
        const end = j.path[j.path.length - 1];
        // Moved onto the end itself (a flee home): the journey is walked.
        if (G.map.px === end.x && G.map.py === end.y) { j.at = j.path.length; return { ok: true, done: true }; }
        // The end found blocked since the plan (a creek seen from the step
        // before, then a flee back): you are not lost, the way ends at it;
        // walk up to it and meet it as blocked (playloop sim, seed 7 day 4,
        // 2026-12-18).
        const p = route({ x: G.map.px, y: G.map.py }, end, j.kind === 'explore') || ((j.kind === 'home' || (j.kind === 'visit' && lost())) ? route({ x: G.map.px, y: G.map.py }, end, true, true) : null)
          || route({ x: G.map.px, y: G.map.py }, end, j.kind === 'explore', false, true);
        if (!p || !p.length) return { ok: false, interrupted: 'lost' };
        j.path = p; j.at = 0;
        return G.journeyLeg();
      }
      // A monster here may not let you go (standoff.js): unseen you just
      // go; watched, you must stand at the edge of the clearing, and one
      // close enough cuts you off. Nothing is walked unless you get away.
      if (G.standoffTryLeave) {
        const sl = G.standoffTryLeave();
        if (sl.blocked) return { ok: false, interrupted: 'watched', at: next };
        if (!sl.ok) return { ok: false, interrupted: 'combat', caught: true, at: next };
      }
      // Check the way is open before paying for the walk.
      let block = null;
      try { block = G.travelBlockage(next.x, next.y); } catch (e) { block = null; }
      if (block) {
        try { G.travelTo(next.x, next.y); } catch (e) { console.warn('[journeys] blocked travelTo', e); }
        return { ok: false, blocked: block, at: next };
      }
      // What was learned where the bearer stood is that place's (C3).
      try { settleLessons(null); } catch (e) { console.warn('[journeys] lessons', e); }
      // Pay the walk: the same ticks and calories walking the tile cost.
      const s = G.state.scholar;
      s.kcal = Math.max(0, (s.kcal || 0) - LEG_STEPS * (G.walkStepKcal ? G.walkStepKcal() : 2));
      G.tickAction(LEG_STEPS, { moving: true });
      if (G.over) return { ok: false, interrupted: 'over' };
      if (G.inCombat && G.inCombat()) return { ok: false, interrupted: 'combat', at: next };
      // Open the record before travelTo marks the tile walked, or the
      // old-save rule (walked tile = one visit) counts this arrival twice.
      // Walking away from a monster you saw is an account of the place.
      try {
        const sd = G.standoffRead && G.standoffRead();
        if (sd && sd.aware !== 'lurking') tell('met', sd.mid);
      } catch (e) { console.warn('[journeys] met account', e); }
      const r = rec(next.x, next.y);
      // Coming in off the road (arrivedToday): a fight travelTo opens on the
      // way in is an arrival's, before the place record is written.
      arriving = { day: s.day, x: next.x, y: next.y };
      const res = G.travelTo(next.x, next.y);
      if (G.map.px !== next.x || G.map.py !== next.y) {
        return { ok: false, blocked: (res && res.blockType) ? res : null, interrupted: (res && res.blockType) ? null : 'refused', at: next };
      }
      j.at++;
      r.visits++;
      if (r.firstDay == null) r.firstDay = s.day;
      r.lastDay = s.day;
      // The place after dark is its own knowledge (C4).
      if ((G.dayPart || 0) >= 2) r.darkVisits = (r.darkVisits || 0) + 1;
      try { settleLessons(next); } catch (e) { console.warn('[journeys] lessons', e); }
      try {
        const m = G.playerMonster && G.playerMonster();
        if (m) r.met.push({ kind: 'monster', id: m.id, day: s.day });
        const an = s.animal;
        if (an && an.id) r.met.push({ kind: 'animal', id: an.id, day: s.day });
        if (r.met.length > 12) r.met.splice(0, r.met.length - 12);
      } catch (e) { console.warn('[journeys] place record', e); }
      // A person's body lying here is found.
      try {
        for (const c of (G.corpses ? G.corpses() : (G.state.corpses || []))) {
          if (!c || c.buried || c.recovered || !c.node || c.node.x !== next.x || c.node.y !== next.y) continue;
          if (!(G.corpseIsPerson && G.corpseIsPerson(c))) continue;
          tell('body', c.id, next.x, next.y, { who: bodyWho(c) });
        }
      } catch (e) { console.warn('[journeys] body account', e); }
      return { ok: true, arrived: { x: next.x, y: next.y }, done: j.at >= j.path.length, combat: !!(G.inCombat && G.inCombat()) };
    },

    // Around the blocks the bearer has met (metBlocks); with no way around
    // them, the way it had before (a met block is met again, as before).
    journeyHomePlan() {
      const h = home();
      if (G.map.px === h.x && G.map.py === h.y) return plan('home', h, []);
      const from = { x: G.map.px, y: G.map.py };
      const avoid = metBlocks();
      return plan('home', h, route(from, h, false, false, false, avoid) || route(from, h, true, true, false, avoid));
    },

    // journeyNoWayHome() -> null when a way home is planned; else the line
    // that says there is none and names what stands in the way (the walls
    // at the edge of the ground the bearer can reach, in blockCrossing's
    // words). "If you don't know, it doesn't show": only seen blocks.
    journeyNoWayHome() {
      if (G.journeyHomePlan()) return null;
      const from = { x: G.map.px, y: G.map.py };
      const walls = homeWalls(from, true);
      return 'No way home from here that you know of.' + (walls.length ? ' ' + walls.join(' ') : '');
    },
    // NO SILENT NULL (w13 2026-12-24, agent decision): with no way home the
    // old outward journey is ended (it must not stay the next step: in AB3
    // playloop 75903 "Turn for home" walked the outward path into a fast
    // creek every day for 17 days) and the game says why, once a day-part.
    journeyHeadHome() {
      const p = G.journeyHomePlan();
      if (!p) {
        const why = G.journeyNoWayHome() || 'No way home from here that you know of.';
        if (G.state.journey && G.state.journey.kind !== 'home') G.journeyEnd();
        const s = G.state.scholar || {}, mark = (s.day || 0) + ':' + (G.dayPart || 0) + ':' + G.map.px + ',' + G.map.py;
        if (G.state.noWayHomeSaid !== mark) { G.state.noWayHomeSaid = mark; G.say(why); }
        return null;
      }
      return G.journeyStart(p);
    },

    journeyEnd() { G.state.journey = null; },

    // The day's plan is made: out (journeyStart) or staying in (journeyStay).
    // The screen reads it to show dawn's choice or the evening at Haven.
    journeyStay() { G.state.journeyOutDay = G.state.scholar.day; },
    journeyPlanned() { return G.state.journeyOutDay === G.state.scholar.day; },
    journeyReplan() { G.state.journeyOutDay = null; },

    journeyAtHome() { const h = home(); return G.map.px === h.x && G.map.py === h.y; },

    journeyPlaceName: placeName,
    journeyRouteStops: routeStops,

    placeRecord(x, y) { return rec(x, y); },
    // arrivedToday(who): the bearer, or someone of the party walking with
    // them, came to the place where the bearer stands by a journey today
    // (Sand and Knuckles' arrival shove, C39). The place's own record, or
    // the leg walking in now.
    arrivedToday(who) {
      try {
        const v = G.state.village || {}, s = G.state.scholar || {};
        const me = who == null || who === 'p' || who === 'player' || who === G.villagerId;
        if (!me && !(v.party || []).includes(who)) return false;
        const x = G.map.px, y = G.map.py;
        if (arriving && arriving.day === s.day && arriving.x === x && arriving.y === y) return true;
        const st = (G.state.places || {})[x + ',' + y];
        return !!st && st.lastDay === s.day;
      } catch (e) { console.warn('[journeys] arrivedToday', e); return false; }
    },

    // What this place has taught (C3), newest first, one line per thing,
    // in the codex's own words for it. Counts what was learned here since
    // the last step too, so the place screen sees it before you move on.
    // -> [{d, id, day, up, text}]
    placeTaught(x, y) {
      const r = (G.state.places || {})[x + ',' + y];
      let all = (r && r.learned) ? r.learned.slice() : [];
      const was = G._placeKnow;
      const h = home();
      if (was && was.state === G.state && was.x === x && was.y === y && !(x === h.x && y === h.y) && G.map.px === x && G.map.py === y) {
        all = all.concat(lessonsSince(was.snap, knowSnap(), G.state.scholar.day || 0));
      }
      const seen = new Set();
      const out = [];
      for (let i = all.length - 1; i >= 0; i--) {
        const l = all[i];
        const k = l.d + ':' + l.id;
        if (seen.has(k)) continue;
        seen.add(k);
        let text = '';
        try { text = lessonText(l); } catch (e) { console.warn('[journeys] lesson text', e); }
        // Two beasts the village calls by one name read as one lesson.
        if (text && !seen.has('=' + text)) { seen.add('=' + text); out.push(Object.assign({}, l, { text })); }
      }
      return out;
    },
    // Settle now (the bot and the tests; the walk settles on its own).
    placeLessonsSettle() { settleLessons(null); }, // wired-exempt: tests and sims settle on demand; the walk and every place action settle on their own

    placeAccounts(x, y) { return accountsAt(x, y).slice(); },
    placeTell: tell,

    // Risk is learned, not given: only what survivors know of the place.
    // when: 'light' or 'dark' (C4, Steve 2026-12-15: "Time of day
    // definitely matters, for animals and monsters"). What happened in the
    // other half of the day counts for less; an account with no hour (an
    // old save) counts in full. Never been there after dark: you do not know
    // the place at night (darkUnknown), whatever the day says.
    placeRisk(x, y, when) {
      if (G.isSafeTile && G.isSafeTile(x, y)) return { level: 'low', why: 'Safe ground.' };
      const all = accountsAt(x, y);
      const r = G.state.places && G.state.places[x + ',' + y];
      const t = G.tileAt && G.tileAt(x, y);
      const dark = when === 'dark';
      const half = (a) => (!when || a.part == null) ? 1 : ((a.part >= 2) === dark ? 1 : 0.35);
      const darkBeen = !!((r && r.darkVisits) || all.some(a => a.part != null && a.part >= 2));
      const darkUnknown = dark && !darkBeen;
      const been = dark ? darkBeen : ((r && r.visits) || (t && t.visited)); // a classic-view visit is lived experience too
      const list = all;
      if (!list.length) return been ? { level: 'low', why: dark ? 'Quiet, the nights you were there.' : 'Quiet, the times you were there.' } : { level: 'none', why: '', darkUnknown };
      const d = G.state.scholar.day;
      let score = 0, top = null;
      const wOf = (a) => (WEIGHT[a.kind] || 1) * half(a);
      for (const a of list) {
        const age = d - (a.day || 0);
        score += wOf(a) * (age <= 7 ? 1 : age <= 21 ? 0.6 : 0.3);
        if (!top || wOf(a) > wOf(top) || (wOf(a) === wOf(top) && a.day >= top.day)) top = a;
      }
      // Monsters keep turning up here: the sign that they come often.
      const often = new Set(list.filter(a => a.kind === 'fought' || a.kind === 'met').map(a => a.day)).size >= 3;
      if (often) score += 1;
      const level = score >= 2 ? 'high' : score >= 0.5 ? 'some' : 'low';
      return { level, why: whyOf(top) + (often ? ' It keeps coming back.' : ''), say: sayOf(top), who: top.id, accounts: list.length, darkUnknown };
    },

    areaActions() {
      const out = [];
      const seen = new Map();
      let detail = null;
      try { detail = G.genDetail(G.map.px, G.map.py); } catch (e) { return out; }
      const s = G.state.scholar;
      const cx0 = s.mx ?? 4, cy0 = s.my ?? 4;
      for (let cy = 0; cy < 9; cy++) for (let cx = 0; cx < 9; cx++) {
        let labels = [];
        try { labels = G.cellActions(cx, cy) || []; } catch (e) { continue; }
        for (const raw of labels) {
          if (raw === 'Talk') continue; // people are their own row
          const label = raw.replace(/\s*[←-⇿]\s*$/, '').trim();
          const d = Math.max(Math.abs(cx - cx0), Math.abs(cy - cy0));
          // A tent is never pitched on the bearer's own square (pitchTent:
          // "on top of yourself"): the nearest other clear ground is the spot,
          // or the row would refuse every press (field lane, 2026-12-28).
          if (label === 'Pitch tent' && d === 0) continue;
          const cur = seen.get(label);
          if (!cur || d < cur.d) seen.set(label, { label, raw, cx, cy, d, cell: (detail[cy] || [])[cx] });
        }
      }
      for (const v of seen.values()) out.push(v);
      // The quiet woods (evQuietWoods) asks a real question: spend a
      // day-part tracking the pack (with flame you learn them; without, they
      // rush you) or bar the door and learn nothing. The classic view lists
      // it beside the cell actions (app.js); the play loop offers it the same
      // way, while the event is open and the pack is still out there. Not
      // pressing it is barring the door.
      if (s.quietWoods && !seen.has('Investigate the quiet woods')) {
        let pack = [];
        try { pack = (G.worldMonsters ? G.worldMonsters() : []).filter(m => m.id === 'hushwolf'); } catch (e) { console.warn('[journeys] quiet woods pack', e); }
        if (pack.length) out.push({ label: 'Investigate the quiet woods', raw: 'Investigate the quiet woods', cx: cx0, cy: cy0, d: 0, cell: (detail[cy0] || [])[cx0] });
      }
      return out;
    },

    areaPrepare(cx, cy) {
      const s = G.state.scholar;
      const px = s.mx ?? 4, py = s.my ?? 4;
      if (Math.max(Math.abs(cx - px), Math.abs(cy - py)) <= 1) return true;
      let detail;
      try { detail = G.genDetail(G.map.px, G.map.py); } catch (e) { return false; }
      const walkable = (x, y) => {
        if (x < 0 || y < 0 || x > 8 || y > 8) return false;
        const c = detail[y] && detail[y][x];
        return !!c && !G.cellProps(c).blocks;
      };
      let best = null;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx, y = cy + dy;
        if (!walkable(x, y)) continue;
        const d = Math.abs(x - px) + Math.abs(y - py);
        if (!best || d < best.d) best = { x, y, d };
      }
      if (!best) return false;
      // A monster here sees you cross the place: the steps are real
      // (microMove), it answers each one, and a fight stops the action.
      // So does an animal: it hears each step, as it did on the grid
      // (field depth 2026-12-16: a hunt was a free walk to its side).
      const sd = G.standoffRead ? G.standoffRead() : null;
      noWayAt = null;
      if ((sd && sd.shown) || (s.animal && s.animal.mx != null)) {
        // The way that is really there (w9 2026-12-25: the nearest side of
        // a patch can sit behind trees while its far side is open; taking
        // only the nearest and finding no path left the bearer saying
        // "Something cuts the work short" on lush ground, every visit).
        // Every open side is tried; the shortest walk is taken, the long
        // way round at its real steps.
        let pick = null;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx, y = cy + dy;
          if (!walkable(x, y)) continue;
          const path = G.findPath(px, py, x, y);
          if (!path) continue;
          const d = Math.abs(x - px) + Math.abs(y - py);
          if (!pick || path.length < pick.path.length || (path.length === pick.path.length && d < pick.d)) pick = { x, y, d, path };
        }
        if (!pick) { noteNoWay(cx, cy); return false; }
        for (const [x, y] of pick.path) {
          if (!G.microMove(x, y)) return false;
          if (G.inCombat && G.inCombat()) return false;
        }
        const ok = s.mx === pick.x && s.my === pick.y;
        if (ok) clearNoWay();
        return ok;
      }
      s.mx = best.x; s.my = best.y;
      clearNoWay();
      return true;
    },

    // The last areaPrepare found no walkable way to the cell (null when it
    // did, or was refused for any other reason).
    areaNoWay() { return noWayAt; },

    // ---------- the human dead on the map (w9 2026-12-24) ----------
    // The classic cell's five body actions (app.js CORPSE SYSTEM: Look
    // closely, Search the body, Say a few words, Bury them, Butcher the
    // body), with the classic conditions and the classic functions, for a
    // person's body the bearer knows lies here. Known only once found (the
    // arrival's account, or the death seen here) or told (another's account
    // of it, or brought home to the fire). Each row says its time before the
    // press: the classic tick cost, in the play loop's words (timeWords).
    bodiesHere() {
      const out = [];
      const x = G.map.px, y = G.map.py;
      for (const c of (G.corpses ? G.corpses() : [])) {
        if (!c || c.buried || !c.node || c.node.x !== x || c.node.y !== y) continue;
        if (!(G.corpseIsPerson && G.corpseIsPerson(c)) || !bodyKnown(c)) continue;
        const days = Math.max(0, ((G.state.scholar || {}).day || 0) - (c.dayDied || 0));
        out.push({ id: c.id, who: bodyWho(c), looks: bodyLooks(c), ash: !!c.ash, days, when: days <= 0 ? 'today' : days === 1 ? 'since yesterday' : `${days} days`, rows: bodyRows(c) });
      }
      return out;
    },
    // A body's things, for the pack sheet: the classic loot view's rows
    // (Take; Use when usable; Eat when it is food; Leave until left).
    bodyItems(cid) {
      const c = (G.corpses ? G.corpses() : []).find(k => k && k.id === cid);
      if (!c || c.buried) return [];
      return (c.items || []).map((it, idx) => ({ it, idx })).filter(({ it }) => it && (it.units == null ? 1 : it.units) > 0).map(({ it, idx }) => ({
        idx, item: Object.assign({}, it),
        verbs: ['take'].concat(G.isUsable && G.isUsable(it) ? ['use'] : [], (it.kcalEach || 0) > 0 && it.edible !== false ? ['eat'] : [], it._left ? [] : ['leave']),
      }));
    },
    // A landmark here, said as the classic cell said it (landmarks.js
    // landmarkCardText: "A den. Something big sleeps there.", "A den. The
    // rockback guards it.", "A wreck: done.", "Ada Moss's hut."). The play
    // loop offered only its choices: a den whose guardian is out, a worked
    // place or a hut already visited stood unnamed. Only what the bearer has
    // found standing there; one heard of says nothing here.
    landmarkHereLine() {
      if (!G.landmarkAt || !G.landmarkCardText || !G.map) return '';
      const p = G.landmarkAt(G.map.px, G.map.py);
      if (!p || !p.known || !p.discoveredDay) return '';
      return G.landmarkCardText(G.map.px, G.map.py) || '';
    },
    // A beast's or an animal's carcass here (C14, the classic cell's "A
    // carcass": Look closely and Search the body). A monster the bearer
    // killed leaves its meat, hide, glands and any gift of the System on its
    // body (tbKillRewards: "search the body if you want the meat"); the
    // play loop had no way to it. Seen when you stand on its ground, as the
    // classic grid always drew it. A kill killCarry deals with (c.kill:
    // the field card's cut, tell or leave) is not offered twice.
    carcassesHere() {
      const out = [];
      const x = G.map.px, y = G.map.py;
      for (const c of (G.corpses ? G.corpses() : [])) {
        if (!c || c.buried || c.kill || !c.node || c.node.x !== x || c.node.y !== y) continue;
        if (G.corpseIsPerson && G.corpseIsPerson(c)) continue;
        const left = (c.items || []).filter(i => i && (i.units == null ? 1 : i.units) > 0).length;
        if (!left) continue;
        const days = Math.max(0, ((G.state.scholar || {}).day || 0) - (c.dayDied || 0));
        out.push({ id: c.id, carcass: true, who: carcassWho(c), days, when: days <= 0 ? 'today' : days === 1 ? 'since yesterday' : `${days} days`, rows: carcassRows(c) });
      }
      return out;
    },
    // Run one: the bearer steps to the body first (areaPrepare), then the
    // classic function runs. 'search' is the pack sheet's to open; its rows
    // are take, use, eat, leave (one item) and takeall (the classic Take
    // all: never the human meat).
    bodyDo(cid, verb, idx) {
      const b = this.bodiesHere().concat(this.carcassesHere()).find(k => k.id === cid);
      if (!b) return { ok: false, why: 'Nothing there.' };
      const item = ['take', 'use', 'eat', 'leave', 'takeall'].indexOf(verb) >= 0;
      const row = b.rows.find(r => r.verb === (item ? 'search' : verb));
      if (!row) return { ok: false, why: 'Not now.' };
      if (row.ok === false) { if (row.why) G.say(row.why); return { ok: false, why: row.why }; }
      if (verb === 'search') return { ok: false, ui: 'search', cid };
      if (item && verb !== 'takeall' && !this.bodyItems(cid).some(r => r.idx === idx && r.verbs.indexOf(verb) >= 0)) return { ok: false, why: 'Nothing left of that.' };
      const c = G.corpses().find(k => k.id === cid);
      if (!this.areaPrepare(c.mx, c.my)) return { ok: false, why: 'Too far — get closer to the body.' };
      const run = (name, fn) => { const r = fn(); return { ok: r != null && r !== false, ran: name, result: r }; };
      if (verb === 'look') return run('examineCorpse', () => G.examineCorpse(cid));
      if (verb === 'words') return run('payRespects', () => G.payRespects(cid));
      if (verb === 'bury') return run('buryCorpse', () => G.buryCorpse(cid));
      if (verb === 'butcher') return run('corpseButcher', () => G.corpseButcher(cid));
      if (verb === 'takeall') return run('corpseLootAll', () => G.corpseLootAll(cid, it => it.plantId === 'meat_human'));
      if (verb === 'take') return run('corpseTakeItem', () => G.corpseTakeItem(cid, idx));
      if (verb === 'use') return run('corpseUseItem', () => G.corpseUseItem(cid, idx));
      if (verb === 'eat') return run('corpseEatItem', () => G.corpseEatItem(cid, idx));
      if (verb === 'leave') { c.items[idx]._left = true; return { ok: true, ran: 'leave' }; }
      return { ok: false, why: 'Not now.' };
    },

    // ---------- a night out (C4) ----------
    // Out past dusk the bearer can sleep where they are: the engine's own
    // sleep (game.js sleep, rough when not at Haven), its bed read first
    // (sleepPreview: where, how much it heals, the cold, the raw meat, the
    // eyes). A tent standing on this ground is the bed (the bearer steps to
    // it, areaPrepare); else the ground, by a fire if one burns. Camping is
    // never forced (Steve: "Camping shouldn't be forced"): heading home,
    // going on and sleeping rough all stay open; pitching a tent, a fire and
    // making camp are the place's own actions. -> null when it is not the
    // time (at Haven, a fight, before dusk); {ok:false, why} when too late.
    nightOutRead() {
      if (G.over || (G.inCombat && G.inCombat()) || G.journeyAtHome()) return null;
      if ((G.dayPart || 0) < 2) return null;
      const s = G.state.scholar, T = G.TIME || { TICKS_PER_DAY: 512, TICKS_PER_BATCH: 32 };
      if (T.TICKS_PER_DAY - (s.dayTicks || 0) < T.TICKS_PER_BATCH * 2) return { ok: false, why: 'Dawn is an hour off: too late for real sleep' };
      const bed = bedHere();
      const p = previewAt(bed);
      if (!p) return null;
      // The warnings in a few words, for one row on the phone; the whole
      // line is said by sleep itself ("Sleeping rough means ...").
      const w = String(p.warn || ''), short = [];
      if (/freezing night/i.test(w)) short.push('a freezing night');
      if (p.meatWarn) short.push('raw meat, no fire to last');
      if (/Running on empty/.test(w)) short.push('running on empty');
      else if (/Tonight will cost you/.test(w)) short.push('eat and drink first');
      if (p.eyesWarn) short.push('a long night');
      return { ok: true, bed, quality: p.quality, name: p.name, heal: p.heal, warn: w, warnShort: short.join(', '), camp: !!(G.state.camp && G.state.camp.px === G.map.px && G.state.camp.py === G.map.py) };
    },
    // -> {ok, ran:'sleep', slept} | {ok:false, why}
    nightOutDo() {
      const r = G.nightOutRead();
      if (!r || !r.ok) return { ok: false, why: (r && r.why) || 'Not now.' };
      if (r.bed && !G.areaPrepare(r.bed.cx, r.bed.cy)) return { ok: false, why: 'No way to the tent from here.' };
      const s = G.state.scholar, day = s.day;
      G.sleep();
      return { ok: true, ran: 'sleep', slept: s.day !== day };
    },

    // ---------- trouble that will not go around ----------
    // A pending encounter, as the classic panel met it (app.js renderPanel
    // and wirePanel): in the tent with you (faceTentIntruder: out through
    // the flap with it right behind you), drawn by the feast's smoke
    // (faceFeastDraw, or driveOffFeastDraw: the watch drives it off and the
    // feast's devotion stays unspent), or out of the thicket (startCombat).
    // -> null | {kind:'tent'|'feast'|'thicket', mid, name, why, choices:[{id, label, sub}]}
    troubleRead() {
      if (!G.pendingEncounter || (G.inCombat && G.inCombat())) return null;
      const mid = G.pendingMonsterId || 'bulldozer';
      const name = String((G.monsterDisplayName && G.monsterDisplayName(mid)) || 'something big');
      if (G.pendingInTent) return { kind: 'tent', mid, name, why: 'It is inside the tent with you. Eyes in the dark, breath on your face.', choices: [{ id: 'face', label: 'Face it', sub: 'Out through the flap, it close behind' }] };
      if (G.feastDrawPending && G.feastDrawPending()) return { kind: 'feast', mid, name, why: 'It circles the cookfire\'s edge, drawn in by the feast\'s smoke. The feast is in you. Meet it, or let the watch drive it off.', choices: [{ id: 'face', label: 'Face it', sub: 'While the feast is in you' }, { id: 'driveoff', label: 'Let the watch drive it off', sub: 'The feast\'s strength stays unspent' }] };
      return { kind: 'thicket', mid, name, why: 'It is not going around.', choices: [{ id: 'face', label: 'Face it', sub: '' }] };
    },
    // -> {ok, ran} | {ok:false, why}
    troubleDo(id) {
      const t = G.troubleRead();
      if (!t || !t.choices.some(c => c.id === id)) return { ok: false, why: 'Nothing there.' };
      if (id === 'driveoff') { const r = G.driveOffFeastDraw(); return { ok: !!(r && r.ok !== false), ran: 'driveOffFeastDraw' }; }
      if (t.kind === 'tent') { G.faceTentIntruder(); return { ok: true, ran: 'faceTentIntruder' }; }
      if (t.kind === 'feast') { const r = G.faceFeastDraw(); return { ok: !!(r && r.ok), ran: 'faceFeastDraw' }; }
      G.startCombat();
      return { ok: true, ran: 'startCombat' };
    },

    // ---------- the play loop's choices, engine side ----------
    // The screen (playloop.js) and the sim bots (scripts/policies/playloop.js)
    // make the same choices through these, so a bot plays exactly what a
    // player can press (C1, docs/conversion/ledger.json).

    // Run a place action by its label, the way the classic cell buttons do
    // (app.js doContextAction delegates here). Labels that need a screen of
    // their own (Talk, Garden, Set up camp's confirm, Leave the village)
    // return {ok:false, ui} for the screen to handle.
    areaDo(cx, cy, label, extra) {
      const r = areaRun(cx, cy, label, extra);
      // What the action taught is this place's (C3).
      try { settleLessons(null); } catch (e) { console.warn('[journeys] lessons', e); }
      return r;
    },

    // The counter at Haven: raw hauls become food. Every choice the classic
    // counter offers (app.js stashActionsHtml and the batch row), in one
    // place, so the play loop's counter card and the sim bots offer the same
    // (Steve 2026-12-15: "actual items that add weight and go in an
    // inventory, to be processed back at home"). The most urgent item first.
    // -> {item, idx, more, clock, needs, options:[{verb,idx,label,detail,vid,blocked}], batch:[...], putAway} | null
    counterOptions(pick) {
      if (!G.prepStash || !G.atCamp || !G.atCamp()) return null;
      const stash = G.prepStash();
      // Time in words, never ticks (Game.timeWords).
      const tw = (t) => (G.timeWords ? G.timeWords(t) : 'a while'), cap1 = (w) => w.charAt(0).toUpperCase() + w.slice(1);
      const spoiled = it => { try { return !!(G.isSpoiled && G.isSpoiled(it)); } catch (e) { console.warn('[journeys] spoiled', e); return false; } };
      // What Haven's hands will see to this part is not yours to press.
      let plan = [];
      try { plan = handsPlan(); } catch (e) { console.warn('[journeys] hands plan', e); }
      const theirs = new Set(plan.map(p => p.idx));
      const order = (G.stashUrgency ? G.stashUrgency() : stash.map((it, idx) => ({ it, idx })))
        .filter(o => o.it && !spoiled(o.it) && !(G.isFinishedFood && G.isFinishedFood(o.it)) && !theirs.has(o.idx));
      const ready = stash.filter(it => it && G.isFinishedFood && G.isFinishedFood(it) && !spoiled(it) && !it.bonded && (it.units ?? 1) > 0);
      // Into the pantry only when it would put something there. A full
      // pantry is said on the counter, never offered as a button that does
      // nothing (the 2026-12-17 audit: 9 of 10 presses of it moved nothing).
      let room = Infinity;
      try { if (G.pantryCapKcal && G.pantryKcal) room = G.pantryCapKcal() - G.pantryKcal(); } catch (e) { console.warn('[journeys] pantry room', e); }
      const fits = ready.filter(it => (it.kcalEach || 0) * (it.units ?? 1) <= room);
      const shelving = fits.length && handsMode() !== 'off' && bearerAtHaven() && freeHands().length > 0;
      // The button names what it puts away (blind study 1, H: "N finished"
      // put away food the player meant to keep).
      const nameOf = it => (G.itemDisplayName ? G.itemDisplayName(it) : it.name) || 'Food';
      const fitNames = [...new Set(fits.map(nameOf))];
      const putAway = fits.length && !shelving ? { verb: 'putaway', idx: -1, label: 'Into the pantry', detail: fitNames.length <= 2 ? fitNames.join(' and ') : `${fitNames.slice(0, 2).join(', ')} and ${fitNames.length - 2} more` } : null;
      const mode = handsMode();
      const hands = { mode, waiting: plan.length + (shelving ? fits.length : 0), names: [...new Set(plan.map(p => p.vid))].map(id => G.displayName ? G.displayName(id) : 'Someone'), modes: HANDS_MODES.filter(m => m.id !== mode).map(m => ({ verb: 'hands', idx: m.id, label: m.label, detail: m.detail })) };
      const full = ready.length && !fits.length ? `The pantry is full. ${ready.length === 1 ? 'This stays' : ready.length + ' finished batches stay'} on the counter until there is room.` : '';
      // The batch row: honest counts of what each verb will touch.
      const batch = [];
      // Food for the road: a finished portion into your pack (2 ticks).
      const readyIdx = stash.findIndex(it => it && G.isFinishedFood && G.isFinishedFood(it) && !spoiled(it) && !it.bonded && (it.units ?? 1) > 0 && !(G.isKeepsake && G.isKeepsake(it)));
      if (readyIdx >= 0) batch.push({ verb: 'packfood', idx: readyIdx, label: 'Pack food for the road', detail: (G.itemDisplayName ? G.itemDisplayName(stash[readyIdx]) : 'Food') + ' · ' + tw(2) });
      // Hauls still in your pack go onto the counter.
      let packed = [];
      try {
        packed = (G.state.scholar.inventory || []).filter(it => it && (it.lump || it.foodState === 'carcass' || it.foodState === 'in_shell' || (it.foodKind === 'meat' && it.foodState === 'cleaned') || it.needsCooking));
        if (packed.length) batch.push({ verb: 'stage', idx: -1, label: 'Unpack hauls onto the counter', detail: 'From your pack' });
      } catch (e) { console.warn('[journeys] stage', e); }
      const n = f => stash.filter(it => it && !spoiled(it) && f(it)).length;
      const nClean = n(it => it.foodState === 'carcass');
      const nCook = stash.filter(it => it && (it.rawKcal || (it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.undercooked) && !spoiled(it)) || (it.foodKind === 'plant' && it.needsCooking && it.diseaseRisk))).length;
      const nSmoke = n(it => it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.foodState === 'cooked'));
      const nRender = n(it => it.foodKind === 'fat' && it.foodState === 'raw');
      if (nClean > 1) batch.push({ verb: 'cleanall', idx: -1, label: `Clean all (${nClean})`, detail: '' });
      if (nCook > 1) batch.push({ verb: 'cookall', idx: -1, label: `Cook all (${nCook})`, detail: G.nearFire && !G.nearFire() ? 'Needs fire' : '' });
      if (nSmoke > 1) batch.push({ verb: 'smokeall', idx: -1, label: `Smoke all (${nSmoke})`, detail: G.nearFire && !G.nearFire() ? 'Needs fire' : '' });
      if (nRender > 1) batch.push({ verb: 'renderall', idx: -1, label: `Render all (${nRender})`, detail: '' });
      try {
        if (G.knowsTechnique && G.knowsTechnique('render') && G.pemmicanPreview) {
          const prev = G.pemmicanPreview(stash);
          if (prev.sets > 0) batch.push({ verb: 'pemmican', idx: -1, label: `Make pemmican (${prev.bars} bar${prev.bars === 1 ? '' : 's'})`, detail: 'Keeps for months' });
        }
      } catch (e) { console.warn('[journeys] pemmican', e); }
      // The standing choice sits with the counter's other choices.
      const anything = putAway || batch.length || full || hands.waiting;
      batch.push(...hands.modes);
      // With nothing raw on the counter, the card says what is there: finished
      // food, or hauls still in your pack (foraging at Haven leaves them
      // there; only a walk home unpacks them). Never "food, ready" over an
      // empty counter (blind play 2026-12-23).
      const packName = packed.length === 1 ? (G.itemDisplayName ? G.itemDisplayName(packed[0]) : (packed[0].name || 'A haul')) : '';
      const head = full || (ready.length ? 'Food, ready to eat.' : packed.length ? `In your pack: ${packed.length === 1 ? packName : packed.length + ' hauls'}, not food yet.` : '');
      // Everything on the counter the bearer can choose to work instead
      // (the classic counter listed every haul with its own choices): the
      // raw hauls, most urgent first, then finished food to pack.
      const readyRows = stash.map((it2, i2) => ({ it: it2, idx: i2 })).filter(o => o.it && G.isFinishedFood && G.isFinishedFood(o.it) && !spoiled(o.it) && !o.it.bonded && (o.it.units ?? 1) > 0 && !(G.isKeepsake && G.isKeepsake(o.it)) && !theirs.has(o.idx));
      const items = order.map(o => ({ idx: o.idx, name: nameOf(o.it), units: o.it.units ?? 1, clock: G.stashClock ? G.stashClock(o.it) : '', ready: false }))
        .concat(readyRows.map(o => ({ idx: o.idx, name: nameOf(o.it), units: o.it.units ?? 1, clock: '', ready: true })));
      // A finished batch chosen from the list: pack it for the road.
      const readyPick = pick != null ? readyRows.find(o => o.idx === pick) : null;
      if (readyPick) {
        const u = readyPick.it.units ?? 1;
        return { item: readyPick.it, idx: readyPick.idx, ready: true, more: items.length - 1, items, clock: '', needs: '', head, batch, putAway, full, hands,
          options: [{ verb: 'packfood', idx: readyPick.idx, label: 'Pack it for the road', detail: `${u > 1 ? u + ' portions, what fits' : 'Into your pack'} · ${tw(2)}`, vid: null, blocked: null }] };
      }
      if (!order.length) return (anything) ? { item: null, idx: -1, more: 0, items, clock: '', needs: '', head, options: [], batch, putAway, full, hands } : null;
      const { it, idx } = (pick != null && order.find(o => o.idx === pick)) || order[0];
      const options = [];
      const opt = (verb, label, detail, vid, blocked) => options.push({ verb, idx, label, detail: detail || '', vid: vid || null, blocked: blocked || null });
      if (G.isPrepMaterial && G.isPrepMaterial(it)) opt('takemat', 'Take to pack', 'Crafting material · ' + tw(2));
      // Unknown monster flesh: the village's cautious test (gap round 2026-11-02).
      try {
        const mid = String(it.plantId || '').replace(/^meat_/, '');
        if (it.foodKind === 'meat' && it.edible === false && (it.foodState === 'cleaned' || it.foodState === 'cooked' || it.foodState === 'preserved')
            && mid && G.monsterMeatGated && G.monsterMeatGated(mid) && !(G.monsterFoodSafe && G.monsterFoodSafe(mid))) opt('meattest', 'Test cautiously', 'Small taste, wait: food or poison · ' + tw(8));
      } catch (e) { console.warn('[journeys] meattest', e); }
      if (it.lump) {
        const canName = Object.keys(it.lump || {}).some(pid => (G.plantKnown && G.plantKnown(pid)) || (G.plantFieldClick && G.plantFieldClick(pid)));
        if (canName) opt('sort', 'Sort the bag', 'Name what you know');
        const kn = (G.whoKnowsLump && G.whoKnowsLump(it)) || [];
        if (kn.length) opt('sortask', `Ask ${kn[0].name}`, 'They know some of it', kn[0].id);
        // Each says what it costs in time, as Nibble does (blind study 1, D2).
        const tt = (r) => { try { return G.testCautiouslyTicks ? G.testCautiouslyTicks(it, r) : 0; } catch (e) { console.warn('[journeys] test ticks', e); return 0; } };
        const tMost = tt(false), tRush = tt(true);
        opt('test', 'Test cautiously', 'Small taste, then wait' + (tMost ? ` · up to ${tw(tMost)}` : ''));
        opt('nibble', 'Nibble', 'How filling, and does your body object · ' + tw(8));
        opt('rush', 'Rush it', 'Faster, riskier' + (tRush ? ` · ${tw(tRush)}` : ''));
        opt('watch', 'Watch the fauna', it.hint ? `Animals ${it.hint.kind === 'safe' ? 'eat it' : 'avoid it'}, not proof` : 'What eats it?');
        if (G.state.systemArrived) opt('system', 'Ask the System', '');
      }
      if (it.foodState === 'carcass') {
        for (const o of ((G.whoOptions && G.whoOptions(it, 'butcher')) || [])) {
          if (o.id === 'you') opt('clean', o.label, o.detail, null, o.blocked || null);
          else if (o.id && o.id.indexOf('spec:') === 0) opt('askclean', o.label, o.detail, o.id.slice(5));
        }
      }
      if (it.foodState === 'in_shell') opt('shell', 'Shell them', cap1(tw(4)) + ' · net 75%');
      if ((it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.foodState === 'cooked')) || it.needsCooking) {
        for (const o of ((G.howFarOptions && G.howFarOptions(it)) || [])) {
          if (o.id === 'raw') opt('raw', o.label, o.detail);
          else if (o.id === 'cook') {
            opt('cook', 'Cook it', o.detail, null, o.blocked || null);
            const sp = (G.specialistsHere && G.specialistsHere('cook')) || [];
            // A cold hearth (Form A 2026-12-21): nobody cooks at Haven, so the
            // ask is offered blocked with the same reason.
            if (sp.length) opt('askcook', 'Ask someone to cook it', sp[0].name, sp[0].id, o.blocked === 'the hearth is cold' ? o.blocked : null);
          } else if (o.id === 'smoke') {
            opt('smoke', 'Smoke it', o.detail, null, o.blocked || null);
            const sp = (G.specialistsHere && G.specialistsHere('preserver')) || [];
            if (sp.length) opt('asksmoke', 'Ask someone to smoke it', sp[0].name, sp[0].id, o.blocked === 'the hearth is cold' ? o.blocked : null);
          }
        }
      }
      if (it.foodKind === 'fat' && it.foodState === 'raw') opt('render', 'Render', cap1(tw(12)) + ' · keeps ~3 months');
      // A plant that must be detoxed (bitter manioc): two steps, days apart.
      try {
        const dx = G.detoxOf && G.detoxOf(it);
        // Not knowing how it is prepared: the step shows shut, saying so, where
        // the danger already shows (cassava); a danger still to be learned
        // (bitter manioc) shows nothing ("If you don't know, it doesn't show.").
        if (dx && G.detoxKnown && !G.detoxKnown(it.plantId) && it.diseaseRisk && !(it.diseaseRisk.learned && !(G.rawDangerKnown && G.rawDangerKnown(it.plantId))))
          opt('detox', 'Grate and ferment it', `The first step of the detox · ferments ${dx.days || 2} days`, null, 'you do not know how it is prepared');
        if (dx && G.detoxKnown && G.detoxKnown(it.plantId)) { // the same bar as a resident's: knowing how it is prepared
          const day = G.state.scholar.day || 1;
          if (it.detoxFrom == null) opt('detox', 'Grate and ferment it', `The first step of the detox · ferments ${dx.days || 2} days · ${tw(dx.startTicks || 24)}`);
          else {
            const ready = it.detoxFrom + (dx.days || 2);
            opt('detox', 'Press and roast it', `${cap1(tw(dx.finishTicks || 32))} · keeps ~${Math.max(1, Math.round((dx.keepsDays || 30) / 30))} ${Math.round((dx.keepsDays || 30) / 30) > 1 ? 'months' : 'month'}`, null, day < ready ? `fermenting until day ${ready}` : !(G.nearFire && G.nearFire()) ? 'roasting needs a fire' : null);
          }
        }
      } catch (e) { console.warn('[journeys] detox', e); }
      return { item: it, idx, more: items.length - 1, items, clock: G.stashClock ? G.stashClock(it) : '', needs: G.prepNeeds ? G.prepNeeds(it) : '', options, batch, putAway, full, hands };
    },
    // Haven's hands work the counter at the turn of the part (called once
    // from resolveAssignments). Each hand spends their next part on it
    // (their objective is a cook chore, so they are not out gathering and
    // the hall's racks do not count them twice). Shelling and shelving are
    // done in passing and hold nobody. -> {done, shelved, hands, held}
    counterHandsTurn() {
      const res = { done: {}, shelved: 0, hands: [] };
      if (G.over || (G.inCombat && G.inCombat())) return res;
      const plan = handsPlan();
      const st = G.prepStash ? G.prepStash() : [];
      // used: everyone who did something (named); held: those whose knife or
      // fire work holds them at the counter, so the work is their part.
      // Shelling a bag and shelving a batch are done in passing.
      const used = new Set(), held = new Set();
      const items = plan.map(p => ({ it: st[p.idx], task: p.task, vid: p.vid }));
      for (const p of items) {
        const idx = st.indexOf(p.it);
        if (idx < 0) continue;
        let ok = false;
        try {
          if (p.task === 'shell') ok = !!G.shellNuts(idx, st, { hands: true });
          else ok = !!G.askSpecialist(p.vid, idx, st, p.task, { hands: true });
        } catch (e) { console.warn('[journeys] hands ' + p.task, e); }
        if (ok) { res.done[p.task] = (res.done[p.task] || 0) + 1; used.add(p.vid); if (p.task !== 'shell') held.add(p.vid); }
      }
      // A carcass cleaned this part waits for the next part's cook (the plan
      // was made before the work). Finished food onto the pantry shelves, where there is room.
      const free = handsMode() !== 'off' && bearerAtHaven() ? freeHands() : [];
      if (used.size || free.length) {
        const shelver = used.size ? [...used][0] : free[0];
        for (let i = st.length - 1; i >= 0; i--) {
          const it = st[i];
          try {
            if (!it || it.bonded || (G.isKeepsake && G.isKeepsake(it)) || (G.isSpoiled && G.isSpoiled(it))) continue;
            if (!G.isFinishedFood(it) || !Number.isSafeInteger(it.units ?? 1) || (it.units ?? 1) <= 0 || !Number.isFinite(it.kcalEach)) continue;
            if (!G.pantryAdd(it)) continue;
            st.splice(i, 1);
            // Shelved under your standing word: your gift, as Into the pantry is.
            if (G._creditPantryGift) G._creditPantryGift(it, it.kcalEach * (it.units ?? 1));
            res.shelved++;
            used.add(shelver);
          } catch (e) { console.warn('[journeys] hands shelve', e); }
        }
      }
      const v = G.state.village || {}, d = G.state.scholar.day;
      for (const id of held) {
        try {
          const o = G.objOf(id);
          Object.assign(o, { kind: 'HAVEN_CHORE', chore: 'cook', purpose: 'chore', state: 'indoor', indoor: true, partsLeft: 2, counterHands: d });
          (v.homeCookDay = v.homeCookDay || {})[id] = d;
        } catch (e) { console.warn('[journeys] hands part', e); }
      }
      res.hands = [...used]; res.held = [...held];
      if (used.size && bearerAtHaven()) {
        const words = { butcher: 'cleaned', cook: 'cooked', preserver: 'smoked', shell: 'shelled' };
        const did = Object.entries(res.done).map(([t, n]) => n + ' ' + words[t]).concat(res.shelved ? [res.shelved + ' onto the pantry shelves'] : []);
        const names = res.hands.map(id => G.displayName ? G.displayName(id) : 'Someone');
        G.say(`🍳 ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]} work${names.length > 1 ? '' : 's'} the counter: ${did.join(', ')}.`);
      }
      v.counterHandsLast = { day: d, part: G.dayPart, done: res.done, shelved: res.shelved, hands: res.hands.length };
      return res;
    },
    // The pantry into your pack (the classic "Pantry: pack for the day",
    // app.js renderPantryInline): what Haven holds that you know, each with
    // how many fit your pack; the clean water; the heft of what you do not
    // know; what a take leaves Haven (pantryTakeNote) and, with light
    // fingers, who in the hall is watching (lightFingersWatch). At Haven, or
    // anywhere once the System brings the pantry to you (havenStoresAccess
    // 'remote').
    pantryTakeRead() {
      const s = G.state && G.state.scholar, v = G.state && G.state.village;
      if (!s || !v) return null;
      const acc = G.havenStoresAccess ? G.havenStoresAccess() : 'none';
      if (!bearerAtHaven() && acc !== 'remote') return null;
      if (s.exiled) return { ok: false, why: 'You left with what you carried. The pantry is not yours to take from.', rows: [] };
      const carry = G.packWeight ? G.packWeight() : 0, cap = G.carryCapacity ? G.carryCapacity() : 0;
      const mult = G.modTarget ? G.modTarget('carry.weight_mult', 1) : 1;
      const room = Math.max(0, cap - carry);
      const fitOf = (kg, have) => { const w = (kg || 0.1) * mult; return Math.max(0, Math.min(have, w > 0 ? Math.floor(room / w + 1e-9) : have)); };
      const rows = [];
      let unknownKg = 0;
      (v.pantry || []).forEach((p, idx) => {
        if (!p || !((p.units || 0) > 0)) return;
        if (G.pantryItemKnown && !G.pantryItemKnown(p)) { unknownKg += (p.kg || 0.1) * (p.units || 1); return; }
        // The classic pantry's gate: kcal only for food you know is food.
        let kcalShown = true;
        try { if (p.plantId && !String(p.plantId).startsWith('meat_') && (G.data.plants || []).some(x => x.id === p.plantId) && G.canShow && !G.canShow('plant', p.plantId, 'kcal')) kcalShown = false; } catch (e) { console.warn('[journeys] pantry kcal gate', e); }
        const marks = [p.safe ? '' : 'unsafe', (G.isSpoiled && G.isSpoiled(p)) ? 'spoiled' : '', p.needsCooking ? 'needs cooking' : ''];
        try { const fm = G.foodMarker ? String(G.foodMarker(p) || '').replace(/<[^>]+>/g, '').trim() : ''; if (fm) marks.push(fm); } catch (e) { console.warn('[journeys] pantry marker', e); }
        rows.push({ key: String(idx), idx, name: G.itemDisplayName ? G.itemDisplayName(p) : (p.name || 'something'), units: p.units, fit: fitOf(p.kg, p.units),
          kcalEach: kcalShown ? p.kcalEach : null, kg: p.kg || 0.1, facts: marks.filter(Boolean).join(' · ') });
      });
      const wc = (v.water && v.water.clean) || 0;
      const water = wc > 0 ? { key: 'water', units: wc, fit: fitOf(1, wc) } : null;
      let watch = null, note = null;
      try { watch = G.lightFingersWatch ? G.lightFingersWatch() : null; } catch (e) { console.warn('[journeys] pantry watch', e); }
      try { note = G.pantryTakeNote ? G.pantryTakeNote(0) : null; } catch (e) { console.warn('[journeys] pantry note', e); }
      return { ok: true, why: '', rows, water, unknownKg: Math.round(unknownKg * 10) / 10, carry: Math.round(carry * 10) / 10, cap: Math.round(cap * 10) / 10, watch, note };
    },
    // What a take of n of one row leaves Haven, before the press (the
    // classic pantry's own line under its sliders). -> {words, past, mark} | null
    pantryTakeWords(key, n) {
      const v = G.state && G.state.village;
      if (!v || key === 'water') return null;
      const p = (v.pantry || [])[+key];
      if (!p) return null;
      try { return G.pantryTakeNote ? G.pantryTakeNote((p.kcalEach || 0) * Math.max(0, n | 0)) : null; } catch (e) { console.warn('[journeys] pantry take words', e); return null; }
    },
    // Take n of one row into your pack: the classic pantry's own take
    // (takeFromPantryBulk), through the hall's real door first when you are
    // at Haven outside it.
    pantryTakeDo(key, n, name) {
      const r = this.pantryTakeRead();
      if (!r) { G.say('The pantry is back at Haven.'); return { ok: false, why: 'away' }; }
      if (!r.ok) { G.say(r.why); return { ok: false, why: r.why }; }
      const row = key === 'water' ? r.water : r.rows.find(x => x.key === String(key));
      // The row the stepper was opened on, not whatever now sits at its index.
      if (!row || (name != null && key !== 'water' && row.name !== name)) { G.say('That is no longer in the pantry.'); return { ok: false, why: 'gone' }; }
      const want = Math.max(0, Math.min(row.units, n | 0));
      if (!want) return { ok: false, why: 'none' };
      if (G.havenStoresAccess && G.havenStoresAccess() === 'none' && !G.state.scholar.insideHaven && G.enterBuilding) G.enterBuilding();
      const v = G.state.village;
      const left = () => key === 'water' ? ((v.water && v.water.clean) || 0) : (((v.pantry || [])[row.idx] || {}).units || 0) + ((v.pantry || []).length * 1e6);
      const before = left();
      G.takeFromPantryBulk({ [key === 'water' ? 'water' : String(row.idx)]: want });
      // takeFromPantryBulk says what it packed and returns nothing: a take is what left the pantry.
      return { ok: left() !== before };
    },
    counterDo(verb, i, vid) {
      // The counter's verbs take the stash they index into.
      const st = G.prepStash();
      switch (verb) {
        case 'sort': return G.sortBag(null, i, st);
        case 'sortask': return G.sortBag(vid, i, st);
        case 'test': return G.testCautiously(i, {}, st);
        case 'rush': return G.testCautiously(i, { rush: true }, st);
        case 'nibble': return G.experimentWith(i, st);
        case 'watch': return G.watchFauna(i, st);
        case 'system': return G.askSystemAbout(i, st);
        case 'meattest': return G.testMonsterMeat(i, st);
        case 'clean': return G.cleanCarcass(i, st);
        case 'askclean': return G.askSpecialist(vid, i, st);
        case 'shell': return G.shellNuts(i, st);
        case 'cook': return G.cookFood(i, st);
        case 'askcook': return G.askSpecialist(vid, i, st, 'cook');
        case 'smoke': return G.preserveFood(i, st);
        case 'asksmoke': return G.askSpecialist(vid, i, st, 'preserver');
        case 'render': return G.renderFat(i, st);
        case 'detox': return G.detoxFood(i, st);
        case 'raw': return G.eatStashOne(i);
        case 'takemat': return G.takePrepMaterial(i);
        case 'cleanall': return G.cleanCarcass(undefined, st);
        case 'cookall': return G.cookAll(st);
        case 'smokeall': return G.preserveFood(undefined, st);
        case 'renderall': return G.renderFat(undefined, st);
        case 'pemmican': return G.makePemmican(st);
        case 'packfood': return G.takePrepFood(i);
        case 'stage': return G.stageForPrep();
        case 'hands': {
          const m = HANDS_MODES.find(x => x.id === i);
          if (!m) { console.warn('[journeys] hands: unknown mode ' + i); return null; }
          const v = G.state.village;
          v.counterHands = Object.assign(v.counterHands || {}, { mode: m.id, day: G.state.scholar.day });
          G.say(m.id === 'off' ? 'The counter is yours alone: nobody at Haven touches it.' : `Haven's hands will see to the counter: ${m.detail.charAt(0).toLowerCase() + m.detail.slice(1)}.`);
          return null;
        }
        case 'putaway':
          // The pantry is in the hall: walk in through the real door first.
          if (G.havenStoresAccess && G.havenStoresAccess() === 'none' && !G.state.scholar.insideHaven && G.enterBuilding) G.enterBuilding();
          return G.putAwayFinished();
      }
      console.warn('[journeys] counterDo: unknown verb ' + verb);
      return null;
    },

    // Walk on: one leg, or (heading home) legs until home or trouble.
    // -> {stop:'arrived'|'home'|'blocked'|'interrupted'|'monster'|'contest'|'encounter', blocked, interrupted}
    // Turning for home on a way home that runs into a block already met (a
    // fast creek with no bridge, no wood, no swimmer) plans the way home
    // again around it (2026-12-24: "Turn for home" walked back into the same
    // creek, and the play loop's block card came back unchanged).
    journeyWalk(home) {
      const j0 = G.state.journey;
      if (home && (!j0 || j0.kind !== 'home')) G.journeyHeadHome();
      else if (home && j0) {
        const met = metBlocks();
        if (met && j0.path.slice(j0.at).some(q => met[q.x + ',' + q.y])) {
          const p = G.journeyHomePlan();
          if (p && p.path.length) { j0.path = p.path.map(q => ({ x: q.x, y: q.y })); j0.at = 0; }
          // no way around what was met: no way home (journeyNoWayHome)
          else { G.journeyEnd(); G.journeyHeadHome(); }
        }
      }
      if (home && !G.state.journey && !G.journeyAtHome()) return { stop: 'nohome', why: G.journeyNoWayHome() || 'No way home from here that you know of.' };
      let guard = 0;
      do {
        const r = G.journeyLeg();
        if (r.blocked) {
          if (r.at) { G.state.metBlocks = G.state.metBlocks || {}; G.state.metBlocks[r.at.x + ',' + r.at.y] = (G.state.scholar || {}).day || 0; }
          return { stop: 'blocked', blocked: r.blocked };
        }
        if (!r.ok) return { stop: 'interrupted', interrupted: r.interrupted || null };
        if (r.done && G.state.journey && G.state.journey.kind === 'home') { G.journeyEnd(); return { stop: 'home' }; }
        if (!home || r.done) return { stop: 'arrived', done: !!r.done };
        if (G.playerMonster && G.playerMonster()) return { stop: 'monster' };
        if (G.pendingEncounter) return { stop: 'encounter' };
        if (G.state.activeContest && G.state.activeContest.phase !== 'done') return { stop: 'contest' };
      } while (guard++ < 12);
      return { stop: 'arrived' };
    },

    // What this person can do out of a fight that nobody else can: the
    // classic ability bar's non-combat entries (activatableAbilities). Their
    // old trade's skills (a hunting guide reads sign, a butcher dresses game,
    // a nurse treats a wound), skills learned since and System abilities.
    // A conversation's own actions (social) stay in the conversation, and an
    // action that needs a picked target stays in the classic bar (out of a
    // fight the bar already leaves combat actions out; an old hardcoded
    // ability such as Field Medicine carries no context and is offered); the rest
    // is offered where the bearer stands, with the bar's own availability
    // and its reason when not (C15; Steve 2026-12-15, "Did we trash our
    // character diversity in the port over?").
    // -> [{id, name, desc, context, available, why}]
    placeSkillActions() {
      if (G.over || (G.inCombat && G.inCombat()) || typeof G.activatableAbilities !== 'function') return [];
      let all = [];
      try { all = G.activatableAbilities() || []; } catch (e) { console.warn('[journeys] skill actions', e); return []; }
      return all.filter(a => a && (a.context == null || SKILL_CONTEXTS[a.context]) && (!a.target || a.target === 'none' || a.target === 'self') && !(FIELD_OWNED[a.id] && FIELD_OWNED[a.id]()))
        .map(a => ({ id: a.id, name: a.name, desc: a.desc || '', context: a.context || null, available: !!a.available, why: a.why || null, choice: !!a.choiceAvailable }));
    },
    // Use one, through the same call the classic bar makes (activateAbility).
    // -> {ok, ran} | {ok:false, why}. A press its own branch refuses (the
    // game says why) is a refusal, not a run (w10 2026-12-27).
    // target: what the press names (the Market God's item, playloop-market.js), passed on as the classic card passes it;
    // an action that asks for a choice (choice) runs with one even when its default pick is not available.
    placeSkillDo(id, target) {
      const a = G.placeSkillActions().find(x => x.id === id);
      if (!a) return { ok: false, why: 'not offered' };
      if (!a.available && !(a.choice && target != null)) return { ok: false, why: a.why || 'not now' };
      const r = target != null ? G.activateAbility(id, target) : G.activateAbility(id);
      // What the action taught is this place's (C3).
      try { settleLessons(null); } catch (e) { console.warn('[journeys] lessons', e); }
      return r === false ? { ok: false, why: 'refused' } : { ok: true, ran: true };
    },

    // The evening fire: the day at Haven runs to dusk on the game's own
    // day-parts (so the people out working come home and Sleep is not
    // refused as "barely dawn"), then those who came home tell what the
    // ground gave (placeLore).
    fireEvening() {
      const day0 = G.state.scholar.day;
      for (let i = 0; i < 4 && (G.dayPart || 0) < 2 && !G.over && G.state.scholar.day === day0; i++) G.endDayPart();
      try { if (G.placeLoreHearFire) G.placeLoreHearFire(); } catch (e) { console.warn('[journeys] fire talk', e); }
      // SUPPER (2026-12-18): at Haven's own fire the bearer drinks from the
      // cistern, the hall's cup (game.js hallCup), so someone home from a
      // night away is not sent to their bottles. Kept for the night screen,
      // which says it only when it changed something.
      try {
        const s = G.state.scholar;
        if (G.hallCup && G.pantryInReach && G.pantryInReach() && !s.joinedVillage) {
          const cup = G.hallCup();
          s.supperCup = { day: s.day, litres: cup.litres, creek: !!cup.creek && !!(G.state.scholar.hydration < 95) };
          if (cup.litres > 0) G.say(`Supper at the hall fire: you drink ${cup.litres}L from the cistern.`);
        }
      } catch (e) { console.warn('[journeys] supper cup', e); }
      const heard = G.placeLoreHeardTonight ? G.placeLoreHeardTonight() : [];
      for (const h of heard) {
        if (h.voice) continue;
        try { h.voice = fireVoice(h); } catch (e) { console.warn('[journeys] fire voice', e); h.voice = { shared: true }; }
      }
      return heard;
    },
  });

  // A teller you share no words with tells it in their own tongue, as every
  // classic beat with them does (game.js NPC requests: foreignLine +
  // renderForeign; "Never auto-translated"), and hearing a tongue is how it
  // is learned (conversation.js langExposureGain: words, then phrases, then
  // getting by). Understanding is earned, so the words shown are what you
  // can catch; the food they carried needs no words.
  function fireVoice(h) {
    if (!h || h.who === 'you' || typeof G.commLevel !== 'function') return { shared: true };
    const cl = G.commLevel(h.who);
    if (!cl || cl.level !== 'none' || !cl.lang) return { shared: true };
    const ph = typeof G.foreignLine === 'function' ? (G.foreignLine(h.who, h.empty ? 'need_food' : 'agree') || G.foreignLine(h.who, 'openers')) : null;
    const r = ph && typeof G.renderForeign === 'function' ? G.renderForeign(h.who, ph) : null;
    if (typeof G.langExposureGain === 'function') G.langExposureGain(h.who, cl.lang, 1);
    const def = typeof G.langDef === 'function' ? G.langDef(cl.lang) : null;
    return { shared: false, lang: cl.lang, tongue: (def && def.name) || cl.lang, words: r ? r.text : null };
  }

  // ---------- the human dead on the map (w9 2026-12-24) ----------
  // Found or told: an account of this body at its place (by anyone), or
  // brought home (recoverBearer). At Haven's own fire, where no account is
  // kept, the village tells you (deathKnown). Read from the save, never
  // creating an empty list (accountsAt would).
  function bodyKnown(c) {
    if (c.recovered) return true;
    const list = ((G.state.placeAccounts || {})[c.node.x + ',' + c.node.y]) || [];
    if (list.some(a => a && a.kind === 'body' && a.id === c.id)) return true;
    return !!(G.isSafeTile && G.isSafeTile(c.node.x, c.node.y) && c.deathKnown);
  }
  // Their name only once the bearer knows it (the classic body's own gate).
  // One of Haven's people whose name the bearer never learned is still seen:
  // said by looks, as everywhere else (displayName: personDescriptor), never
  // as nobody (w9 2026-12-26). Ashes show no looks.
  function bodyLooks(c) {
    try { if (!c.ash && c.villagerId && G.nameKnown && !G.nameKnown(c.villagerId) && G.personDescriptor) return String(G.personDescriptor(c.villagerId) || ''); } catch (e) { console.warn('[journeys] body looks', e); }
    return '';
  }
  // liveBody(a): a body's account with the name the body has now. The
  // account was told when it was found ("Stranger"); a stranger known since
  // (apRevealAlien names their body) is said by name.
  function liveBody(a) {
    try {
      const c = !a.bearer && a.id && G.corpses ? G.corpses().find(x => x && x.id === a.id) : null;
      const now = c ? bodyWho(c) : '';
      return now && now !== a.who ? Object.assign({}, a, { who: now }) : a;
    } catch (e) { console.warn('[journeys] live body', e); return a; }
  }
  function bodyWho(c) {
    try { if (c.villagerId && G.nameKnown && !G.nameKnown(c.villagerId)) return ''; } catch (e) { console.warn('[journeys] body name', e); }
    try { return String((c.villagerId && G.displayName ? G.displayName(c.villagerId) : '') || c.name || ''); } catch (e) { console.warn('[journeys] body name', e); return String(c.name || ''); }
  }
  // The classic tick costs: examineCorpse none; the first handling of the
  // body 8 (_corpseFirstTouch), then each take none; payRespects 4;
  // buryCorpse 16; corpseButcher 4.
  const BODY_TICKS = { search: 8, words: 4, bury: 16, butcher: 4 };
  function bodyRows(c) {
    const tw = (t) => { const w = G.timeWords ? G.timeWords(t) : 'a while'; return w.charAt(0).toUpperCase() + w.slice(1); };
    const rows = [{ verb: 'look', label: 'Look closely', sub: 'Who it was. No time', ok: true }];
    const left = (c.items || []).filter(i => i && (i.units == null ? 1 : i.units) > 0).length;
    if (left) rows.push({ verb: 'search', label: c.ash ? 'Sift the ashes' : 'Search the body', sub: c._touched ? 'Take what you choose. No time' : `${tw(BODY_TICKS.search)} the first time you handle ${c.ash ? 'them' : 'the body'}, then take what you choose`, ok: true });
    if (!c.respectsPaid) rows.push({ verb: 'words', label: 'Say a few words', sub: tw(BODY_TICKS.words), ok: true });
    rows.push({ verb: 'bury', label: c.ash ? 'Bury the ashes' : 'Bury them', sub: `${tw(BODY_TICKS.bury)}${left ? '; what they carry goes with them' : ''}`, ok: true });
    if (!c.ash && !c.butchered && G.corpseButcher) {
      let blade = true;
      try { blade = !G.hasCuttingTool || !!G.hasCuttingTool(); } catch (e) { console.warn('[journeys] blade', e); }
      rows.push({ verb: 'butcher', label: 'Butcher the body', sub: blade ? tw(BODY_TICKS.butcher) : 'Needs a blade', ok: blade, why: blade ? '' : 'You need a blade for this.', dark: true });
    }
    return rows;
  }

  // A standing tent on this ground (not shredded, the bed sleepQuality
  // counts), the bearer's own first; null when there is none.
  function bedHere() {
    let detail = null, t = null;
    try { detail = G.genDetail(G.map.px, G.map.py); t = G.playerTile(); } catch (e) { console.warn('[journeys] bed', e); return null; }
    let best = null;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      if (!detail[y] || detail[y][x] !== 'tent') continue;
      const sec = t && t.secrets && t.secrets[x + ',' + y];
      if (sec && sec.condition === 'shredded') continue;
      const mine = !!(sec && sec.yours);
      if (!best || (mine && !best.mine)) best = { cx: x, cy: y, mine };
    }
    return best;
  }
  // The engine's bed read as if the bearer lay at the bed (a tent counts
  // from beside it, and sleepQuality counts the cell itself the same).
  function previewAt(bed) {
    const s = G.state.scholar, mx = s.mx, my = s.my;
    try {
      if (bed) { s.mx = bed.cx; s.my = bed.cy; }
      return G.sleepPreview();
    } catch (e) { console.warn('[journeys] night preview', e); return null; }
    finally { s.mx = mx; s.my = my; }
  }
  // A carcass is named as the bearer knew it when it fell (the monster's
  // name of the day, kept on the body), an animal as the codex knows it.
  function carcassWho(c) {
    if (c.kind === 'monster') return String(c.descriptor || (G.monsterDisplayName && c.monsterId ? G.monsterDisplayName(c.monsterId) : '') || 'the beast');
    try {
      const def = c.animalId && (G.data.animals || []).find(a => a.id === c.animalId);
      if (def && G.encDescribeAnimal) return String(G.encDescribeAnimal(def));
    } catch (e) { console.warn('[journeys] carcass name', e); }
    return 'an animal';
  }
  // The classic cell's two for a carcass: Look closely (no time) and Search
  // the body (the first handling's time, then each take none).
  function carcassRows(c) {
    const tw = (t) => { const w = G.timeWords ? G.timeWords(t) : 'a while'; return w.charAt(0).toUpperCase() + w.slice(1); };
    return [
      { verb: 'search', label: 'Search the carcass', sub: c._touched ? 'Take what you choose. No time' : `${tw(BODY_TICKS.search)} the first time you handle it, then take what you choose`, ok: true },
      { verb: 'look', label: 'Look closely at the carcass', sub: 'How long it has lain. No time', ok: true },
    ];
  }

  // ---------- what survivors know of a place ----------
  const WEIGHT = { body: 3, fought: 2, met: 1.5, hurt: 1 };
  function accountsAt(x, y) {
    const all = G.state.placeAccounts || (G.state.placeAccounts = {});
    return all[x + ',' + y] || (all[x + ',' + y] = []);
  }
  function tell(kind, id, x, y, extra) {
    if (x == null) { x = G.map.px; y = G.map.py; }
    if (G.isSafeTile && G.isSafeTile(x, y)) return false;
    const list = accountsAt(x, y), day = G.state.scholar.day;
    if (list.some(a => a.kind === kind && a.id === id && a.day === day)) return false;
    // The hour is part of the account (C4): a place is learned by day and by night.
    // Who heard it (w9 2026-12-24, the lead: "the fear belongs to who heard
    // it"): the bearer at the telling, so a successor reads it as told.
    list.push(Object.assign({ kind, id, day, part: G.dayPart != null ? G.dayPart : null, by: G.villagerId || null }, extra || {}));
    if (list.length > 24) list.splice(0, list.length - 24);
    return true;
  }
  // The reason in a few words, for one line on the phone (w9 2026-12-24):
  // what the person knows, as told to them. A bearer's body brought home
  // names what killed them (the fallen card said it); a body found names
  // nobody's killer. A beast is said as the codex knows it.
  const BODY_WANTS = /starv|dehydrat|thirst|sick|night|cold|heat|freez|poison|old age|exhaust|the wild/i;
  function sayOf(a) {
    if (!a) return '';
    const first = (n) => String(n || '').split(' ')[0];
    const mon = (id) => { const n = String((G.monsterDisplayName && G.monsterDisplayName(id)) || 'something').replace(/\.+$/, ''); return /^(the|an?|something)\b/i.test(n) ? n : (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; };
    let teller = 'you';
    // Told by someone else: their name if the bearer knows it, else "one of yours".
    try {
      if (a.by && a.by !== G.villagerId) {
        const n = String((G.placeLoreWho ? G.placeLoreWho(a.by) : (G.displayName ? G.displayName(a.by) : '')) || '');
        teller = n && !/[,\s]/.test(n.trim()) ? n.trim() : (n && /^[A-Z][a-z]+ [A-Z]/.test(n) ? first(n) : 'one of yours');
      }
    } catch (e) { console.warn('[journeys] teller', e); }
    if (a.kind === 'body') {
      a = liveBody(a);
      const cause = String(a.cause || '').trim();
      if (a.bearer && cause && !BODY_WANTS.test(cause) && !/^combat$/i.test(cause)) return `the ${cause.replace(/^the\s+/i, '')} that killed ${first(a.who) || 'one of yours'}`;
      return a.bearer ? `where ${first(a.who) || 'one of yours'} fell` : `${first(a.who) || 'someone'} found dead here`;
    }
    if (a.kind === 'fought') return `${mon(a.id)} fought ${teller} here`;
    // Word from another village (seenWord.js): theirs, not one of yours.
    if (a.kind === 'met' && a.from) return `${a.from} spoke of ${mon(a.id)} here`;
    if (a.kind === 'met') return `${teller} saw ${mon(a.id)} here`;
    // Sign (seenWord.js): tracks, not the beast, as far as the finder could read them.
    if (a.kind === 'sign') {
      const it = !a.read ? 'something big' : !a.named ? 'a beast nobody here has a name for' : mon(a.id);
      return a.what === 'kill' ? `${teller} found where ${it} killed here` : `${teller} found sign of ${it} here`;
    }
    if (a.kind === 'hurt') {
      const def = G.encAnimalDef ? G.encAnimalDef(a.id) : null;
      return `${def && G.encDescribeAnimal ? G.encDescribeAnimal(def) : 'an animal'} hurt ${teller} here`;
    }
    return '';
  }
  function whyOf(a) {
    const cap = (t) => { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); };
    const mon = (id) => String((G.monsterDisplayName && G.monsterDisplayName(id)) || 'something').replace(/\.+$/, '');
    if (a.kind === 'body') a = liveBody(a);
    if (a.kind === 'body') return a.bearer ? `${String(a.who || 'One of yours').split(' ')[0]} fell here.` : `${a.who || 'Someone'} was found dead here.`;
    if (a.kind === 'fought') return `${cap(mon(a.id))} fought you here. You lived.`;
    // Told by somebody who saw it (seenWord.js): theirs, not yours.
    if (a.kind === 'met' && a.told && a.from) {
      const m = mon(a.id), it = /^[A-Z]/.test(m) || /^(a|an|the|something)\b/i.test(m) ? m : (/^[aeiou]/i.test(m) ? 'an ' : 'a ') + m;
      return `${a.from} spoke of ${it} here.` + (a.gone != null ? ' Gone when you came.' : '');
    }
    if (a.kind === 'met' && a.told && a.by && a.by !== G.villagerId) {
      let who = 'Someone';
      try { who = G.placeLoreWho ? G.placeLoreWho(a.by) : who; } catch (e) { console.warn('[journeys] teller', e); }
      const m = mon(a.id), it = /^[A-Z]/.test(m) || /^(a|an|the|something)\b/i.test(m) ? m : (/^[aeiou]/i.test(m) ? 'an ' : 'a ') + m;
      return `${cap(who)} saw ${it} here.` + (a.gone != null ? ' Gone when you came.' : '');
    }
    if (a.kind === 'met') return `${cap(mon(a.id))} was here. You got away.`;
    // Sign found here (seenWord.js): what the finder could read of it.
    if (a.kind === 'sign') {
      let who = 'Someone';
      try { who = a.by === G.villagerId ? 'You' : (G.placeLoreWho ? G.placeLoreWho(a.by) : who); } catch (e) { console.warn('[journeys] finder', e); }
      const m = mon(a.id), it = !a.read ? 'something big' : !a.named ? 'a beast nobody here has a name for' : (/^[A-Z]/.test(m) || /^(a|an|the|something)\b/i.test(m) ? m : (/^[aeiou]/i.test(m) ? 'an ' : 'a ') + m);
      return `${cap(who)} found ${a.what === 'kill' ? 'where ' + it + ' killed' : 'sign of ' + it} here.`;
    }
    if (a.kind === 'hurt') {
      const def = G.encAnimalDef ? G.encAnimalDef(a.id) : null;
      return `${cap(def && G.encDescribeAnimal ? G.encDescribeAnimal(def) : 'an animal')} hurt you here.`;
    }
    return 'Something happened here.';
  }

  // A fight the bearer lived through is an account of where it was fought.
  const _sc = G.startCombat;
  if (typeof _sc === 'function') {
    G.startCombat = function () {
      const at = { x: G.map.px, y: G.map.py };
      const r = _sc.apply(this, arguments);
      try { if (G.tbfight && !G.tbfight._place) G.tbfight._place = at; } catch (e) { console.warn('[journeys] fight place', e); }
      return r;
    };
  }
  const _te = G.tbEnd;
  if (typeof _te === 'function') {
    G.tbEnd = function (result) {
      const f = G.tbfight;
      const bearer = G.villagerId;
      const at = f && !f.over && f._place;
      const mids = at ? [...new Set((f.fighters || []).filter(x => x && x.kind === 'monster').map(x => (x.mdef && x.mdef.id) || x.monsterId || x.id))] : [];
      const r = _te.apply(this, arguments);
      try {
        if (at && result !== 'lost' && !G.over && G.villagerId === bearer) for (const mid of mids) tell('fought', mid, at.x, at.y);
      } catch (e) { console.warn('[journeys] fought account', e); }
      return r;
    };
  }
  // An animal that hurt the bearer, who lived, is an account of the place.
  for (const fn of ['animalTurn', 'huntAnimal']) {
    const orig = G[fn];
    if (typeof orig !== 'function') continue;
    G[fn] = function () {
      const s = G.state.scholar, a = s.animal, h0 = s.health, bearer = G.villagerId;
      const at = { x: G.map.px, y: G.map.py };
      const r = orig.apply(this, arguments);
      try {
        if (a && a.id && s.health < h0 && s.health > 0 && !G.over && G.villagerId === bearer) tell('hurt', a.id, at.x, at.y);
      } catch (e) { console.warn('[journeys] hurt account', e); }
      return r;
    };
  }
  // A person who dies where the bearer stands is found there and then
  // (w9 2026-12-24): the body is known on this ground, as on arrival.
  const _rd = G.registerDeath;
  if (typeof _rd === 'function') {
    G.registerDeath = function () {
      const bearer = G.villagerId;
      const c = _rd.apply(this, arguments);
      try {
        if (c && c.node && !G.over && G.villagerId === bearer && c.villagerId !== bearer && G.corpseIsPerson && G.corpseIsPerson(c)
            && c.node.x === G.map.px && c.node.y === G.map.py) tell('body', c.id, c.node.x, c.node.y, { who: bodyWho(c) });
      } catch (e) { console.warn('[journeys] body seen', e); }
      return c;
    };
  }
  // A fallen bearer brought home: the village knows where they fell.
  const _rb = G.recoverBearer;
  if (typeof _rb === 'function') {
    G.recoverBearer = function () {
      const was = new Map();
      try { for (const c of (G.corpses ? G.corpses() : [])) if (c && c.node && !c.recovered) was.set(c.id, { x: c.node.x, y: c.node.y }); } catch (e) { console.warn('[journeys] bodies', e); }
      const r = _rb.apply(this, arguments);
      try {
        for (const c of (G.corpses ? G.corpses() : [])) {
          const at = c && c.recovered && was.get(c.id);
          if (at) tell('body', c.id, at.x, at.y, { who: c.name || '', bearer: true, cause: c.cause || null });
        }
      } catch (e) { console.warn('[journeys] fall account', e); }
      return r;
    };
  }

  // A bearer's death ends their journey: the successor wakes at Haven with
  // no route of their own. state.lastFall keeps where it happened for the
  // play loop's "who fell" card (lastFall.n = the lineage length after it).
  const _pd = G.playerDeath;
  if (typeof _pd === 'function') {
    G.playerDeath = function () {
      const where = { x: G.map.px, y: G.map.py };
      const before = G.lineage ? G.lineage().length : 0;
      const r = _pd.apply(this, arguments);
      try {
        const lin = G.lineage ? G.lineage() : [];
        if (lin.length > before) {
          G.state.journey = null;
          G.state.lastFall = { day: G.state.scholar.day, x: where.x, y: where.y, n: lin.length };
        }
      } catch (e) { console.warn('[journeys] fall', e); }
      return r;
    };
  }
})();
