// @ontology
// system: place-lore
// description: What a place has given, learned only from what people brought
//   back (Steve 2026-12-15: "Just like risk, we should also gradually record
//   rewards from foraging or special looting locations etc. also a reflection
//   of how well known that spot is."). The other half of placeRisk: risk is
//   what survivors know went wrong there; place lore is what they know it
//   gave. Nothing is read from the world's true stock, richness or loot
//   tables; only from hauls, catches, finds and empty hands, yours or those
//   of villagers who came home and told it at the fire.
// provides:
//   - placeGains(x,y) -> [{act, day, who, told, heard, kcal, items, empty, ground, part}]: the accounts
//   - placeYield(x,y,when) -> {known, knownWord, acts:{act:{level,word,why,day}}, best, ground, groundDay, lines}: when 'light'|'dark' weighs the other half of the day's accounts less
//   - placeKnownness(x,y) -> 'none'|'heard'|'known'|'well'
//   - placeTellYield(act, x, y, rec): add an account (merged per act, day and teller)
//   - placeLoreHearFire() -> [{who, x, y, act, kcal, units, day, empty}]: at Haven, hear the unheard tellings (the evening fire)
//   - placeLoreHeardTonight() -> the same, all heard this evening
//   - placeLoreWho(vid) -> how a teller is said at the start of a line: a known first name, or the description you have of them
//   - placeLoreWhoList(vids) -> the listeners as one phrase inside a line ('Ann and a man, maybe 60s,'), '' for none; a description's closing comma is never doubled
//   - placeLoreVillagerHaul(vid, away, kcal) / placeLoreVillagerHunt(vid, at, kcal, aid): a forager or hunter who came home tells where they worked (game.js)
//   - placeLoreTalk(vid) -> {heard, told}: a held conversation trades best ground both ways (conversation.js)
//   - placeLoreToldTonight() -> [{x, y, act, gave, got, units, gotText, ground, story, to:[vid]}]: what you told the fire tonight (gave = the kcal you got; got/gotText = what you got there today, food of unknown kcal and finds included; story = the yield they hear, scaled by the ground you left)
// rules:
//   - learned_not_given: placeYield reads only state.placeGains. bountyFor, tile stock, wildlife and loot tables are never read (Steve: "Risk is learned, not given"; the same rule for reward).
//   - hauls_are_measured: an account is what actually came into the pack (inventory diff), or water drunk or bottled, around the real verb (cellInteract, huntAnimal, fish, searchRoom, fillWater, gatherFallen, pruneBranches, cutTree, clearBrush). No verb outcome is predicted.
//   - empty_hands_count: a forage, hunt, fish or search that brought nothing is an account too. It lowers what a place is believed to give.
//   - ground_seen: a forage account keeps depletionLevel at that moment (what you saw when you left), never a later truth. Lines say how long ago it was seen.
//   - survivors_tell: a villager's forage trip that comes home is an account of the ground they worked (who = their id, trip = true). It is heard only at Haven's fire (placeLoreHearFire from the evening screen, or at the latest Game.sleep at Haven); a villager who never came home tells nothing.
//   - talk_trades_ground: a held conversation (conversation.js, 4+ lines) trades best ground both ways, as villagers do on a visit: their best seen place becomes an account from them, heard at once; your best recent find (honest, scaled by the ground you left) goes into their place memory as a story. Neither is told twice.
//   - the_fire_runs_both_ways: at the fire, what you found foraging today is told to everyone sitting there, into their own place memory as a story (vbrainNotePlace secondhand); their own eyes outrank it. The story is honest: what you took is not there for them, so the yield they hear is what you got scaled by the ground you left (lush 1, thinning 0.6, picked 0.25, barren 0). A hunter who came home tells where, like a forager (ledger C5).
//   - unpriced_food_is_food: a haul with no calories anyone can know yet is told by the handful and heard as what such an armful of known food is worth, never as nothing (code: worth, tellTheFire, bestYours)
//   - known_is_accounts: how well known a place is comes from the number of distinct days and people with accounts, never from visits alone.
// consumes:
//   - Game.vbrainNotePlace, npcNode, getPerson, Game.cellInteract, huntAnimal, fish, searchRoom, fillWater, gatherFallen, pruneBranches, cutTree, clearBrush, sleep, genDetail, tileAt, depletionLevel, isSafeTile, displayName, journeyAtHome, playerTile, state.scholar.inventory/water/kcal/hydration
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  const CAP = 20;
  // Levels of what one account brought: poor | fair | good | rich
  // boundaries per kind (forage, hunt, fish: kcal per try; units: handfuls
  // of food you can't name yet, per try; trip: a villager's day out). Set by
  // simulation (Steve 2026-12-15: "Thresholds need to be determined by good
  // simulation"): src/data/place-lore.json, written by
  // scripts/place-lore-calibrate.js. These are only the fallback if the file
  // is missing; a kind the calibration had too few accounts for uses forage's.
  const FALLBACK = { forage: [60, 200, 500], trip: [250, 450, 700], units: [3, 8, 15], kg: [2, 5, 15] };
  function levelsFor(kind) {
    const L = (G.data && G.data.placeLore && G.data.placeLore.levels) || null;
    const v = L && Array.isArray(L[kind]) && L[kind].length === 3 ? L[kind] : null;
    if (v) return v;
    if (kind === 'hunt' || kind === 'fish') return levelsFor('forage');
    return FALLBACK[kind] || FALLBACK.forage;
  }
  const ACT_NAME = { forage: 'forage', hunt: 'hunting', fish: 'fishing', salvage: 'salvage', water: 'water', wood: 'wood', material: 'materials' };

  function all() { return G.state.placeGains || (G.state.placeGains = {}); }
  // Reading never creates a record: only a real account does (tell).
  const NONE = Object.freeze([]);
  function gainsAt(x, y) { const a = G.state.placeGains; return (a && a[x + ',' + y]) || NONE; }
  function gainsFor(x, y) { const a = all(); return a[x + ',' + y] || (a[x + ',' + y] = []); }
  function day() { return (G.state.scholar && G.state.scholar.day) || 0; }

  function tell(act, x, y, rec) {
    if (x == null) { x = G.map.px; y = G.map.py; }
    if (G.isSafeTile && G.isSafeTile(x, y)) return null;
    const list = gainsFor(x, y), d = rec.day != null ? rec.day : day();
    const who = rec.who || 'you';
    let a = list.find(g => g.act === act && g.day === d && g.who === who);
    if (!a) {
      a = { act, day: d, who, told: who !== 'you', heard: who === 'you', kcal: 0, items: {}, empty: true, tries: 0, trip: !!rec.trip };
      list.push(a);
      if (list.length > CAP) list.splice(0, list.length - CAP);
    }
    a.tries++;
    a.kcal += Math.max(0, Math.round(rec.kcal || 0));
    a.units = (a.units || 0) + Math.max(0, rec.units || 0);
    if (rec.raw > 0) a.raw = (a.raw || 0) + rec.raw;
    if (rec.kg > 0) a.kg = Math.round(((a.kg || 0) + rec.kg) * 10) / 10;
    for (const [k, n] of Object.entries(rec.items || {})) a.items[k] = (a.items[k] || 0) + n;
    if (!rec.empty) a.empty = false;
    if (rec.ground) { a.ground = rec.ground; a.groundDay = d; }
    if (rec.spent) a.spent = true;
    if (rec.part != null) a.part = rec.part;
    return a;
  }

  // ---------- measuring what came in ----------
  function snap() {
    const s = G.state.scholar || {};
    const inv = {};
    for (const i of (s.inventory || [])) {
      if (!i) continue;
      const k = i.name || i.id;
      // Unknown food (foodState 'unknown') is food with no kcal you can know.
      if (!inv[k]) inv[k] = { units: 0, kg: 0, kcalEach: i.kcalEach || 0, material: i.material || null, edible: (i.kcalEach || 0) > 0 || !!i.foodKind };
      inv[k].units += (i.units || 0);
      // A carcass's calories are hidden until it is cleaned (foodCarcass);
      // what the hunter can see is its weight.
      if (i.foodState === 'carcass') inv[k].kg += (i.kg || 0);
    }
    return { inv, kcal: s.kcal || 0, hyd: s.hydration || 0, water: (s.water || []).length, x: G.map.px, y: G.map.py };
  }
  function diff(a, b) {
    const food = {}, mats = {}, other = {};
    let kcal = 0, units = 0, kg = 0, raw = 0;
    for (const [k, v] of Object.entries(b.inv)) {
      const n = v.units - ((a.inv[k] && a.inv[k].units) || 0);
      if (n <= 0) continue;
      if (v.edible) { food[k] = n; kcal += n * v.kcalEach; units += n; if (!(v.kcalEach > 0) && !v.kg) raw += n; kg += Math.max(0, v.kg - ((a.inv[k] && a.inv[k].kg) || 0)); }
      else if (v.material) mats[k] = n;
      else other[k] = n;
    }
    // Only what came into the pack counts. Body kcal is not read: a verb
    // runs the clock, and a meal eaten from stores meanwhile is not what the
    // place gave (calibration 2026-12-15 caught a 1,845 kcal "forage").
    return { food, mats, other, units, raw, kcal, kg: Math.round(kg * 10) / 10, drank: b.hyd > a.hyd + 0.5, filled: b.water > a.water };
  }
  const has = (o) => Object.keys(o).length > 0;
  function part() { try { return G.dayPart != null ? G.dayPart : null; } catch (e) { return null; } }
  function groundNow() {
    try { const t = G.playerTile(); return t && t.maxStock > 0 && G.depletionLevel ? G.depletionLevel(t) : null; }
    catch (e) { console.warn('[placeLore] ground', e); return null; }
  }

  // Wrap a verb: measure around it and file what it gave (or didn't).
  // classify(d, before) -> [act, rec] | null; null means "this was not a
  // try at getting anything" (examining a tree, a refused action).
  let depth = 0; // only the outermost verb files (cellInteract delegates to doAction('forage'))
  function watch(name, classify) {
    const fn = G[name];
    if (typeof fn !== 'function') return;
    G[name] = function () {
      if (depth) return fn.apply(this, arguments);
      const before = snap();
      const args = arguments;
      let r;
      depth++;
      try { r = fn.apply(this, args); } finally { depth--; }
      try {
        if (G.inCombat && G.inCombat()) return r; // a fight started; the try is not a haul
        if (before.x !== G.map.px || before.y !== G.map.py) return r;
        const d = diff(before, snap());
        const out = classify(d, r, args);
        if (out) tell(out[0], before.x, before.y, Object.assign({ part: part() }, out[1]));
      } catch (e) { console.warn('[placeLore] ' + name, e); }
      return r;
    };
  }
  const food = (d, act, extra) => [act, Object.assign({ kcal: d.kcal, units: d.units, raw: d.raw, kg: d.kg, items: d.food, empty: d.kcal <= 0 && !has(d.food) }, extra || {})];

  function cellKind(cx, cy) {
    try { const det = G.genDetail(G.map.px, G.map.py); return (det[cy] || [])[cx] || null; }
    catch (e) { console.warn('[placeLore] cell', e); return null; }
  }

  // cellInteract is many verbs: picking what grows, drinking at a creek,
  // examining a tree. Filed by what it gave; an empty try is filed only when
  // it was a try at food (a plant or a bush).
  const _ci = G.cellInteract;
  if (typeof _ci === 'function') {
    G.cellInteract = function (cx, cy) {
      if (depth) return _ci.apply(this, arguments);
      const kind = cellKind(cx, cy);
      const before = snap();
      let r;
      depth++;
      try { r = _ci.apply(this, arguments); } finally { depth--; }
      try {
        if (G.over || (G.inCombat && G.inCombat()) || before.x !== G.map.px || before.y !== G.map.py) return r;
        const s = G.state.scholar, near = Math.max(Math.abs(cx - (s.mx ?? 4)), Math.abs(cy - (s.my ?? 4))) <= 1;
        // A refused pick at arm's length is a try that found nothing left;
        // any other refusal (too far, mid-fight) is not a try.
        if (r == null && !(near && (kind === 'plant' || kind === 'bush'))) return r;
        const d = diff(before, snap());
        const at = [before.x, before.y];
        if (d.kcal > 0 || has(d.food)) tell('forage', at[0], at[1], { kcal: d.kcal, units: d.units, raw: d.raw, items: d.food, empty: false, ground: groundNow(), part: part() });
        else if (kind === 'plant' || kind === 'bush') tell('forage', at[0], at[1], { empty: true, ground: groundNow(), part: part() });
        if (d.drank || d.filled) tell('water', at[0], at[1], { empty: false, part: part() });
        if (has(d.mats)) tell('material', at[0], at[1], { items: d.mats, empty: false, part: part() });
        if (has(d.other)) tell('salvage', at[0], at[1], { items: d.other, empty: false, part: part() });
      } catch (e) { console.warn('[placeLore] cellInteract', e); }
      return r;
    };
  }
  watch('huntAnimal', (d, r) => r == null && !d.kcal && !has(d.food) ? null : food(d, 'hunt'));
  watch('fish', (d, r) => r == null && !d.kcal && !has(d.food) ? null : food(d, 'fish'));
  // A search is a try unless that spot was already searched (refused, no time).
  const _sr = G.searchRoom;
  if (typeof _sr === 'function') {
    G.searchRoom = function (cx, cy) {
      const done = !!((G.state.searchedRooms || {})[`${G.map.px},${G.map.py},${cx},${cy}`]);
      if (depth || done) return _sr.apply(this, arguments);
      const before = snap();
      let r;
      depth++;
      try { r = _sr.apply(this, arguments); } finally { depth--; }
      try {
        if (!G.over && !(G.inCombat && G.inCombat()) && before.x === G.map.px && before.y === G.map.py) {
          const d = diff(before, snap());
          const items = Object.assign({}, d.other, d.food, d.mats);
          tell('salvage', before.x, before.y, { items, kcal: d.kcal, empty: !has(items), part: part() });
        }
      } catch (e) { console.warn('[placeLore] searchRoom', e); }
      return r;
    };
  }
  watch('doAction', (d, r, args) => {
    if (args[0] !== 'forage') return null;
    const items = Object.assign({}, d.other, d.mats);
    if (has(items) && !has(d.food)) return ['salvage', { items, empty: false }];
    return ['forage', { kcal: d.kcal, units: d.units, raw: d.raw, items: d.food, empty: d.kcal <= 0 && !has(d.food), ground: groundNow() }];
  });
  watch('landmarkAct', (d, r) => {
    if (!r || r.ok === false) return null;
    const items = Object.assign({}, d.other, d.mats, d.food);
    return has(items) || d.kcal > 0 ? ['salvage', { items, kcal: d.kcal, empty: false, spent: true }] : null;
  });
  watch('fillWater', (d) => d.filled ? ['water', { empty: false }] : null);
  for (const v of ['gatherFallen', 'pruneBranches', 'cutTree', 'clearBrush']) {
    watch(v, (d) => has(d.mats) || has(d.other) ? ['wood', { items: Object.assign({}, d.mats, d.other), empty: false }] : null);
  }

  // ---------- villagers who came home ----------
  // game.js calls this from the forage return (the trip's real haul and the
  // node they worked). Heard at the fire the next time the bearer sleeps at
  // Haven.
  function villagerHaul(vid, away, kcal) {
    if (!away || away.nx == null || away.ny == null) return null;
    return tell('forage', away.nx, away.ny, { who: vid, kcal, items: {}, empty: !(kcal > 0), trip: true });
  }
  // A hunter who came home (game.js villagerHuntResolve's caller): where
  // they hunted and what they brought, told at the fire (ledger C5).
  function villagerHunt(vid, at, kcal, aid) {
    if (!at || at.x == null || at.y == null) return null;
    let name = '';
    try { const def = aid && (G.data.animals || []).find(a => a.id === aid); name = def ? def.name : ''; } catch (e) { console.warn('[placeLore] hunt name', e); }
    return tell('hunt', at.x, at.y, { who: vid, kcal: kcal > 0 ? kcal : 0, items: kcal > 0 && name ? { [name + ' (meat)']: 1 } : {}, empty: !(kcal > 0), trip: true });
  }

  // The fire runs both ways (C5, Steve 2026-12-15: "villagers should be
  // constant info source and vice versa"). What you found today is told to
  // whoever sits at the fire, into their own place memory as a story
  // (villager-brain notePlace, secondhand): their choice of ground reads it,
  // and their own eyes outrank it. Only what you found by foraging: the
  // brain keeps forage, and game only as seen with their own eyes.
  function presentAtFire() {
    const v = G.state.village || {};
    const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    const out = [];
    for (const vid of (v.roster || [])) {
      if (vid === G.villagerId) continue;
      try {
        const p = G.getPerson && G.getPerson(vid);
        if (!p || p.dead) continue;
        const n = G.npcNode && G.npcNode(vid);
        if (n && n.nx === hx && n.ny === hy) out.push(vid);
      } catch (e) { console.warn('[placeLore] at the fire', e); }
    }
    return out;
  }
  // How much of what a place gave is still there, by the ground you left
  // (depletionLevel's words).
  const LEFT = { lush: 1, thinning: 0.6, picked: 0.25, barren: 0 };
  // What a day's forage is worth in a story. Food nobody can put a number on
  // yet (nuts in the shell, an unsorted bag) is told by the handful, and a
  // listener takes a poor, fair, good or rich armful for what a poor, fair,
  // good or rich haul of known food is (the two calibrated scales side by
  // side; blind study 1 item A, 2026-12-23: the fire heard "nothing" over a
  // grove that gave 115 handfuls of nuts). No number of theirs is the world's.
  function worth(a) {
    if (a.empty) return 0;
    const kcal = Math.max(0, a.kcal || 0);
    const raw = a.raw != null ? a.raw : (!kcal && !a.kg ? a.units || 0 : 0);
    if (!(raw > 0)) return Math.round(kcal);
    const n = Math.max(1, a.tries || 1), u = raw / n, U = levelsFor('units'), L = levelsFor('forage');
    const per = u >= U[2] ? L[2] : u >= U[1] ? L[1] : u >= U[0] ? L[0] : L[0] / 2;
    return Math.round(kcal + per * n);
  }
  function tellTheFire() {
    if (!G.vbrainNotePlace) return [];
    const present = presentAtFire();
    if (!present.length) return [];
    const told = [];
    for (const [k, list] of Object.entries(all())) {
      for (const a of list) {
        if (a.who !== 'you' || a.act !== 'forage' || a.day !== day() || a.toldFire) continue;
        a.toldFire = true;
        const [x, y] = k.split(',').map(Number);
        const kcal = a.empty ? 0 : Math.round(a.kcal || 0);
        // An honest story says what it gave and how you left it: what you
        // took is not there for them (ground_seen). The brain hears the
        // yield the ground still holds.
        const story = Math.round(worth(a) * (a.ground && LEFT[a.ground] != null ? LEFT[a.ground] : 1));
        // The kind of ground is part of the story (a place with no terrain is
        // unknown ground to the brain).
        let terrain = null;
        try { const t = G.tileAt && G.tileAt(x, y); terrain = (t && t.type) || null; } catch (e) { console.warn('[placeLore] terrain', e); }
        for (const vid of present) G.vbrainNotePlace(vid, x, y, { secondhand: true, toldBy: G.villagerId, terrain, forage: story });
        // What you say you got there today: food whose calories you cannot
        // know yet (nuts in the shell, an unsorted bag) and what the place
        // gave by another act (a book from a ruin) count. "It gave nothing"
        // is only for nothing (blind play 2026-12-23: "gave nothing" over 115
        // handfuls of Brazil nuts, and over the ruin that gave a book).
        const got = {};
        for (const b of list) {
          if (b.who !== 'you' || b.day !== day() || b.empty || !['forage', 'hunt', 'fish', 'salvage', 'material'].includes(b.act)) continue;
          for (const [n, u] of Object.entries(b.items || {})) got[n] = (got[n] || 0) + (u || 0);
        }
        const units = a.empty ? 0 : (a.units || 0);
        const gotText = itemsText(got) || (units > 0 ? `${units} handfuls` : '');
        told.push({ x, y, act: a.act, gave: kcal, got, units, gotText, ground: a.ground || null, story, to: present.slice() });
      }
    }
    return told;
  }

  // Talk carries place news both ways (C5): a held conversation is two
  // people trading where the good ground is, as villagers do with each other
  // on a visit (villager-objectives, vbrainTellPlace). They tell you their
  // best ground as they last saw it (an account from them, heard now: you
  // were there to hear it); you tell them yours, honestly (what you got,
  // scaled by the ground you left). A telling already on record is not
  // told again.
  function bestOwn(vid) {
    const br = G.state.village && G.state.village.vbrain;
    const mine = br && br.places && br.places[vid];
    let best = null;
    for (const [k, p] of Object.entries(mine || {})) {
      if (!p || p.src !== 'seen' || !(p.forage > 0)) continue;
      const [x, y] = k.split(',').map(Number);
      if (G.isSafeTile && G.isSafeTile(x, y)) continue;
      if (!best || p.forage > best.kcal) best = { x, y, kcal: Math.round(p.forage), day: p.lastVisitDay != null ? p.lastVisitDay : p.lastDay };
    }
    return best;
  }
  function bestYours() {
    let best = null;
    for (const [k, list] of Object.entries(all())) {
      for (const a of list) {
        if (a.who !== 'you' || a.act !== 'forage' || a.empty || !(worth(a) > 0) || day() - a.day > 7) continue;
        const story = Math.round(worth(a) * (a.ground && LEFT[a.ground] != null ? LEFT[a.ground] : 1));
        if (!best || story > best.story) { const [x, y] = k.split(',').map(Number); best = { x, y, gave: Math.round(a.kcal), ground: a.ground || null, story }; }
      }
    }
    return best;
  }
  function talk(vid) {
    if (!vid || vid === G.villagerId) return null;
    const out = { heard: null, told: null };
    const theirs = bestOwn(vid);
    if (theirs && theirs.day != null && !gainsAt(theirs.x, theirs.y).some(a => a.act === 'forage' && a.who === vid && a.day === theirs.day)) {
      const a = tell('forage', theirs.x, theirs.y, { who: vid, kcal: theirs.kcal, items: {}, empty: false, day: theirs.day });
      if (a) { a.heard = true; a.talk = true; out.heard = theirs; }
    }
    const yours = bestYours();
    if (yours && G.vbrainNotePlace) {
      const known = G.state.village && G.state.village.vbrain && G.state.village.vbrain.places && G.state.village.vbrain.places[vid];
      const had = known && known[yours.x + ',' + yours.y];
      if (!(had && had.src === 'told' && had.toldBy === G.villagerId && had.forage === yours.story)) {
        let terrain = null;
        try { const t = G.tileAt && G.tileAt(yours.x, yours.y); terrain = (t && t.type) || null; } catch (e) { console.warn('[placeLore] terrain', e); }
        const p = G.vbrainNotePlace(vid, yours.x, yours.y, { secondhand: true, toldBy: G.villagerId, terrain, forage: yours.story });
        if (p && p.src === 'told') out.told = yours;
      }
    }
    return out;
  }

  // The fire: tellings are heard when the bearer is at Haven for the
  // evening (the play loop's "Go to the fire"), or at the latest when they
  // sleep there.
  let heardTonight = [], heardDay = null, toldTonight = [];
  function hearFire() {
    if (!(G.journeyAtHome && G.journeyAtHome()) || G.over) return [];
    if (heardDay !== day()) { heardTonight = []; toldTonight = []; heardDay = day(); }
    const fresh = [];
    for (const [k, list] of Object.entries(all())) {
      for (const a of list) {
        if (a.heard) continue;
        a.heard = true;
        const [x, y] = k.split(',').map(Number);
        fresh.push({ who: a.who, x, y, act: a.act, kcal: a.kcal, units: a.units || 0, day: a.day, empty: a.empty });
      }
    }
    heardTonight = heardTonight.concat(fresh);
    try { toldTonight = toldTonight.concat(tellTheFire()); } catch (e) { console.warn('[placeLore] tell the fire', e); }
    return fresh;
  }
  const _sl = G.sleep;
  if (typeof _sl === 'function') {
    G.sleep = function () {
      try { hearFire(); } catch (e) { console.warn('[placeLore] fire', e); }
      return _sl.apply(this, arguments);
    };
  }

  // ---------- reading ----------
  function heard(x, y) { return gainsAt(x, y).filter(a => a.heard); }
  // A name you know is said short ("Ana"); someone you can't name yet is
  // said as you know them ("A person, maybe 20s"), never cut to "A".
  function whoName(a) {
    if (a.who === 'you') return 'you';
    try {
      const vid = a.who;
      const named = vid === G.villagerId || G.state.systemArrived || (G.nameKnown && G.nameKnown(vid));
      if (named && G.npcName) return String(G.npcName(vid) || 'Someone').split(' ')[0];
      return String((G.displayName && G.displayName(vid)) || 'Someone');
    } catch (e) { console.warn('[placeLore] who', e); return 'Someone'; }
  }
  // The same, as the start of a sentence ("A person, maybe 20s, got ...").
  function whoSays(a) {
    const n = whoName(a);
    if (n === 'you') return 'You';
    return /,/.test(n) ? n + ',' : n;
  }
  function ago(d) { const n = day() - d; return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; }
  function levelOf(a) {
    if (a.empty) return 0;
    if (a.act === 'forage' || a.act === 'hunt' || a.act === 'fish') {
      if (!a.kcal && a.kg > 0) {
        const k = a.kg / Math.max(1, a.tries), K = levelsFor('kg');
        return k >= K[2] ? 4 : k >= K[1] ? 3 : k >= K[0] ? 2 : 1;
      }
      if (!a.kcal && a.units) {
        const u = a.units / Math.max(1, a.tries);
        const U = levelsFor('units');
        return u >= U[2] ? 4 : u >= U[1] ? 3 : u >= U[0] ? 2 : 1;
      }
      const per = a.trip ? a.kcal : a.kcal / Math.max(1, a.tries);
      const L = levelsFor(a.trip ? 'trip' : a.act);
      return per >= L[2] ? 4 : per >= L[1] ? 3 : per >= L[0] ? 2 : 1;
    }
    return 2; // water, wood, salvage: it was there
  }
  const WORD = ['nothing', 'poor', 'fair', 'good', 'rich'];
  function itemsText(items) {
    const ks = Object.keys(items || {});
    if (!ks.length) return '';
    return ks.slice(0, 2).map(k => String(k).toLowerCase()).join(' and ') + (ks.length > 2 ? ' and more' : '');
  }

  function knownness(x, y) {
    const list = heard(x, y);
    if (!list.length) return 'none';
    const own = new Set(list.filter(a => a.who === 'you').map(a => a.day)).size;
    const people = new Set(list.map(a => a.who)).size;
    if (!own) return list.length >= 3 && people >= 2 ? 'known' : 'heard';
    return (own >= 3 || (own >= 2 && people >= 2)) ? 'well' : 'known';
  }
  const KNOWN_WORD = { none: '', heard: 'Heard of', known: 'Known', well: 'Well known' };

  // when: 'light' or 'dark' (C4): what the place gave in the other half of
  // the day counts for less; an account with no hour counts in full.
  function yieldAt(x, y, when) {
    const list = heard(x, y);
    const half = (a) => (!when || a.part == null) ? 1 : ((a.part >= 2) === (when === 'dark') ? 1 : 0.35);
    const k = knownness(x, y);
    const out = { known: k, knownWord: KNOWN_WORD[k], acts: {}, best: null, ground: null, groundDay: null, lines: [] };
    if (!list.length) return out;
    const by = {};
    for (const a of list) (by[a.act] = by[a.act] || []).push(a);
    for (const [act, as] of Object.entries(by)) {
      // Recent accounts weigh more; empty hands pull it down.
      let w = 0, sum = 0, last = null;
      for (const a of as) {
        const age = day() - a.day;
        const wt = (age <= 7 ? 1 : age <= 21 ? 0.6 : 0.3) * (a.told ? 0.6 : 1) * half(a);
        w += wt; sum += wt * levelOf(a);
        if (!last || a.day > last.day || (a.day === last.day && a.who === 'you')) last = a;
      }
      const lv = Math.max(0, Math.min(4, Math.round(sum / Math.max(w, 0.0001))));
      const who = whoName(last);
      let why;
      if (last.empty) why = `${whoSays(last)} came back empty-handed ${ago(last.day)}.`;
      else if (act === 'forage' || act === 'hunt' || act === 'fish') {
        const what = itemsText(last.items);
        const amount = last.kcal > 0 ? `about ${Math.round(last.kcal / 10) * 10} kcal` : last.kg > 0 ? (/carcass/i.test(what) ? `${last.kg} kg` : `${last.kg} kg of carcass`) : last.units ? `${last.units} handfuls` : 'something';
        why = `${whoSays(last)} got ${what ? what + ', ' : ''}${amount}, ${ago(last.day)}.`;
      } else if (act === 'water') why = `Water, drawn ${ago(last.day)}.`;
      else why = `${itemsText(last.items) ? itemsText(last.items).replace(/^./, c => c.toUpperCase()) : 'Something'}, ${ago(last.day)}.`;
      if (act === 'salvage' && as.some(x => x.spent)) why += ' Nothing left to take.';
      // The short form for a button: what it gave last, and when.
      const amt = last.empty ? 'Empty-handed' : last.kcal > 0 ? `About ${Math.round(last.kcal / 10) * 10} kcal` : last.kg > 0 ? `${last.kg} kg carcass` : last.units ? `${last.units} handfuls` : act === 'water' ? 'Water' : cap(itemsText(last.items) || 'Something');
      const short = `${amt}${last.who === 'you' ? '' : ' (' + who + ')'}, ${ago(last.day)}`;
      // A one-time find that was taken (a cache, a wreck) gives nothing
      // more: it is said as taken, never as a place that still gives.
      const spent = act === 'salvage' && !!last.spent;
      out.acts[act] = { level: spent ? 0 : lv, word: spent ? 'taken' : WORD[lv], why, short, day: last.day, who: last.who, spent };
    }
    const food = ['forage', 'hunt', 'fish', 'salvage'].map(a => out.acts[a] ? Object.assign({ act: a }, out.acts[a]) : null).filter(Boolean);
    food.sort((a, b) => b.level - a.level || b.day - a.day);
    out.best = food[0] || null;
    // The ground as you last saw it with your own eyes.
    const seen = list.filter(a => a.who === 'you' && a.ground).sort((a, b) => b.groundDay - a.groundDay)[0];
    if (seen) { out.ground = seen.ground; out.groundDay = seen.groundDay; }
    for (const a of food) out.lines.push(a.spent ? a.why : `${cap(WORD[a.level])} ${ACT_NAME[a.act]}. ${a.why}`);
    if (out.ground && out.ground !== 'lush') out.lines.push(`${cap(out.ground === 'thinning' ? 'thinning' : out.ground === 'picked' ? 'picked over' : 'stripped bare')} when you left, ${ago(out.groundDay)}.`);
    if (out.acts.water) out.lines.push(out.acts.water.why);
    return out;
  }
  function cap(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }

  Object.assign(G, {
    placeLoreWho(vid) { return whoSays({ who: vid }); },
    placeLoreWhoList(vids) {
      // Inside a line, "A man, maybe 60s," reads "a man, maybe 60s,": the
      // description keeps its closing comma, so a list never adds a second one.
      const names = (vids || []).map(id => whoSays({ who: id })).filter(Boolean)
        .map(n => /^(The|A|An) /.test(n) ? n[0].toLowerCase() + n.slice(1) : n);
      if (names.length <= 1) return names[0] || '';
      if (names.length === 2) return names[0] + ' and ' + names[1];
      return (/,$/.test(names[0]) ? names[0] + ' ' : names[0] + ', ') + names[1] + ' and ' + (names.length - 2) + ' more';
    },
    placeGains(x, y) { return gainsAt(x, y).map(a => Object.assign({}, a, { items: Object.assign({}, a.items) })); },
    placeYield: yieldAt,
    placeKnownness: knownness,
    placeTellYield: tell,
    placeLoreVillagerHaul: villagerHaul,
    placeLoreVillagerHunt: villagerHunt,
    placeLoreTalk: talk,
    placeLoreToldTonight() { return toldTonight.slice(); }, // wired-exempt: what you told the fire tonight, for the night screen and the tests
    placeLoreHearFire: hearFire,
    placeLoreHeardTonight() { return heardTonight.slice(); },
  });
})();
