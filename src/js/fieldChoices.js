// @ontology
// system: fieldChoices
// description: Hunting, fishing and foraging in the play loop's place scene,
//   with the decisions the classic grid gave them. Steve 2026-12-16: "I like
//   the place scene, but we need to find a way to give that scene the same
//   amount of character and strategy as the old grid fights have. Same for
//   all content, hunting, fishing, foraging etc." On the grid a hunt was
//   played step by step (each step the animal's own turn answers: closing
//   head-on scares it, stillness is quiet, a creep is quietest), a fish was
//   waited out, a forage was a choice of which green to stand in. The place
//   scene only offered "Hunt" (which put you beside the animal for free) and
//   "Forage" (the nearest green). This module reads the same engine state
//   the grid drew and offers each grid decision as a plain choice that says
//   what it will do before it is pressed; every choice runs the game's own
//   function (stalkAnimal, microMove, animalTurn, huntAnimal, fish, setNet,
//   setTrap, equip, unequip, cellInteract, examineCell, cleanCarcass).
// provides:
//   - fieldRead() -> {animal, wind, carry}: what the bearer can see and feel here (the animal's distance, side, state; the wind; the pack)
//   - fieldChoices() -> [{id, group:'hunt'|'fish'|'forage'|'carry', label, promise, risky, cost}]: every field decision here, each with its promise
//   - fieldDo(id) -> {ok, ran, why}: run one through the engine's own function
//   - fieldWind() -> {from, to:[dx,dy], word}: today's wind (deterministic per day, no RNG drawn)
//   - encWindRate(a, px, py) -> number: how the wind changes how fast an animal notices you (animalTurn reads it)
//   - fieldHoldStill() -> true: stay still one beat; the world (monsters, the animal, villagers) takes its turn
//   - fieldDo('twist') -> {ok, ran:'craft', line}: by water with no line and the recipe's materials in the pack, make the fishing line (Game.craft('fishing_line'): its own materials, odds and words; line is the craft's own outcome sentence)
//   - fieldDo('work:1'|'work:2') -> {ok, sweeps, stop, got, line}: stay and work the ground: the best safe patch, sweep after sweep, until the next day part (or the one after) turns, the safe green is gone, the pack is full or something interrupts (a wound ends it: stop 'hurt')
//   - fieldDo('known:1'|'known:2') -> the same stay, known greens only: each sweep takes only what you know is food (doAction forage knownOnly) and leaves the unfamiliar standing; offered beside a stay when the safe ground holds both
// rules:
//   - real_engine: each choice is one engine call (or a path of microMove steps) the grid already made; nothing here rolls an outcome of its own
//   - one_decision_not_presses: working a place's green is one choice (how long to stay); its yield is the real sweeps the time and the ground allow, not repeated presses (decisions-not-grind 2026-12-17)
//   - what_to_take: a stay's second decision is what to take, everything green or the known greens only (Steve's Q5 (c), 2026-12-18); the known card shows only where the two differ (code: forageChoices, workGround)
//   - hurt_ends_stay: a stay stops at the first sweep that costs the worker health; the line says "You break off, hurt." (code: workGround stop hurt)
//   - promise_first: a choice says what it does before it is pressed (distance kept or closed, what the patch holds as far as you know, what the line is for), and a test holds each promise
//   - whole_tradeoff: the whole stay's card says it takes unknowns, to be sorted at camp, when its sweeps (looked ahead) take any unfamiliar green (w13's busy-work audit, 2026-12-18; code: forageChoices, unfamiliarTaken)
//   - worn_is_no_choice: "Ready the X" shows only when the press would change what is in hand; a ranged weapon readied behind a blade in hand stows the blade (code: weaponChoices, handAfter, fieldDo 'ready')
//   - doesnt_show: an unknown animal's habits, an unknown plant's name and the wind's meaning to prey are not named until learned (Steve: "If you don't know, it doesn't show.")
//   - no_free_steps: moving inside a place with an animal on it walks real microMove steps it answers (journeys.js areaPrepare, ledger C1 field-depth)
//   - wind_from_engine_numbers: the wind multiplies the animal's notice rate by the engine's own approach factors (1.25 closing, 0.85 drifting); fallback until a calibration sets it (evidence/2026-12-16/field-depth)
// consumes:
//   - Game.stalkAnimal, microMove, animalTurn, monsterTurn, villagerTurn, tickAction, huntAnimal, encStrikeReact, encAnimalDef, encAnimalLabel, encAnimalKnown, encAnimalCue, encWaterPrey, encWaterCell, encWeaponMethod, encHuntWeapon, encMethodToolReady, encPreyPhaseBadge, equippedWeapon, equip, unequip, fish, setNet, setTrap, craft, hasItem, fishKnown, cellInteract, examineCell, cleanCarcass, hasCuttingTool, stashClock, packWeight, packCapacity, plantKnown, plantCalledName, treeName, cellScorched, genDetail, cellProps, findPath, areaPrepare, areaNoWay, standoffRead, abilityLevel, hasAbility
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => console.warn('[fieldChoices] ' + where, e);
  const BLOCKS = { wall: 1, water: 1, bigtree: 1, tree: 1, tent: 1, fire: 1 };
  const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  const cap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };

  // ---------- wind ----------
  // One wind a day over the whole map, from a hash of the day (no
  // Math.random: a wind must never move a seeded run). Eight directions.
  const DIRS = [['north', 0, -1], ['north-east', 1, -1], ['east', 1, 0], ['south-east', 1, 1], ['south', 0, 1], ['south-west', -1, 1], ['west', -1, 0], ['north-west', -1, -1]];
  function windHash(day) {
    let h = ((day | 0) * 2654435761 + String(G.homeRegion || 'x').length * 40503) >>> 0;
    h = (h ^ (h >>> 15)) * 2246822519 >>> 0;
    return (h ^ (h >>> 13)) >>> 0;
  }
  G.fieldWind = function () {
    const day = (G.state && G.state.scholar && G.state.scholar.day) || 1;
    const d = DIRS[windHash(day) % 8];
    // `from` names where it blows from; `to` is where your scent goes.
    return { from: d[0], to: [-d[1], -d[2]], word: 'from the ' + d[0] };
  };
  // Scent: the animal downwind of you smells you (it notices as fast as when
  // you close on it head-on); you downwind of it, it notices as slowly as a
  // drifting approach. The two factors are the engine's own (animalTurn's
  // closing 1.25 / drifting 0.85), a fallback until the field-depth trial
  // sets them (evidence/2026-12-16/field-depth).
  const WIND_SMELLS = 1.25, WIND_HIDES = 0.85;
  function windSide(ax, ay, px, py) {
    const w = G.fieldWind();
    const vx = ax - px, vy = ay - py, n = Math.hypot(vx, vy), wn = Math.hypot(w.to[0], w.to[1]);
    if (!n || !wn) return 0;
    const c = (vx * w.to[0] + vy * w.to[1]) / (n * wn); // +1: it is straight downwind of you
    return c >= 0.5 ? 1 : c <= -0.5 ? -1 : 0;
  }
  G.encWindRate = function (a, px, py) {
    try {
      if (!a || a.mx == null) return 1;
      const side = windSide(a.mx, a.my, px, py);
      return side > 0 ? WIND_SMELLS : side < 0 ? WIND_HIDES : 1;
    } catch (e) { warn('wind rate', e); return 1; }
  };
  // Who knows the wind matters to prey: a hunter's hands (practice from
  // strikes, a hunter's past seeds it), the tracker's gift, the ambusher's
  // or stalker's craft. Unknowing, the wind blows the same; it is not named.
  function windKnown() {
    try {
      const s = G.state.scholar;
      if ((s.huntXP || 0) >= 3) return true;
      if (G.abilityLevel && G.abilityLevel('tracker') >= 1) return true;
      if (G.hasAbility && (G.hasAbility('ambush') || G.hasAbility('stalk'))) return true;
      const v = (G.data.villagers || []).find(x => x.id === G.villagerId);
      return !!(v && /hunter|trapper|guide/i.test(String(v.formerOccupation || '')));
    } catch (e) { warn('wind known', e); return false; }
  }

  // ---------- reading the place ----------
  function busy() {
    try {
      if (G.over || (G.inCombat && G.inCombat()) || G.pendingEncounter) return true;
      const sd = G.standoffRead ? G.standoffRead() : null;
      return !!(sd && sd.shown); // a monster here is met by its own moves first
    } catch (e) { warn('busy', e); return true; }
  }
  function detail() { return G.genDetail(G.map.px, G.map.py); }
  function you() { const s = G.state.scholar; return { x: s.mx ?? 4, y: s.my ?? 4 }; }
  function walkable(d, x, y) {
    if (x < 0 || y < 0 || x > 8 || y > 8) return false;
    const c = d[y] && d[y][x];
    return !!c && !G.cellProps(c).blocks;
  }
  // The hunt's weapon (encounters.js encHuntWeapon): a ranged weapon with
  // no ammo hunts as the hands, and hw().dry names it.
  function hw() { return G.encHuntWeapon ? G.encHuntWeapon() : G.equippedWeapon(); }
  function reach() { try { return (hw().range) || 1; } catch (e) { return 1; } }
  function weaponWord() {
    try {
      const w = hw();
      if (!w || w.unarmed) return 'your hands';
      return 'your ' + String(w.name || 'weapon').replace(/^your\s+/i, '').toLowerCase();
    } catch (e) { return 'your hands'; }
  }
  const WATERY = { aquatic: 1, aquatic_ambush: 1, architect: 1, semiaquatic: 1, sentinel: 1 };
  // Where this animal goes when it runs: the water for a diver (when water
  // is near it), the trees for a climber, else the nearest edge of the
  // place. Read from what you can see (the place, the animal); a habit you
  // have not learned is not named in the promise.
  function exitOf(a, d) {
    const beh = (G.encAnimalDef(a.id) || {}).behavior || '';
    const near = (kinds) => {
      let best = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
        const c = d[y] && d[y][x];
        if (!kinds[c]) continue;
        const dd = cheb(x, y, a.mx, a.my);
        if (dd <= 3 && (!best || dd < best.d)) best = { x, y, d: dd };
      }
      return best;
    };
    if (WATERY[beh] && !G.encWaterPrey(a.id)) { const w = near({ water: 1, creek: 1 }); if (w) return { kind: 'water', x: w.x, y: w.y }; }
    if (beh === 'arboreal') { const t = near({ tree: 1, bigtree: 1 }); if (t) return { kind: 'trees', x: t.x, y: t.y }; }
    // the nearest edge cell straight out from it
    const opts = [{ x: 0, y: a.my, d: a.mx }, { x: 8, y: a.my, d: 8 - a.mx }, { x: a.mx, y: 0, d: a.my }, { x: a.mx, y: 8, d: 8 - a.my }];
    opts.sort((p, q) => p.d - q.d);
    return { kind: 'edge', x: opts[0].x, y: opts[0].y };
  }
  const EXIT_WORD = { water: 'the water', trees: 'the trees', edge: 'its nearest edge' };

  // The animal, as the grid showed it: how far, which side, what it is
  // doing (the same badge the grid cell carried), named only as the codex
  // knows it.
  function animalRead() {
    const s = G.state.scholar;
    const a = s.animal;
    if (!a || a.mx == null) return null;
    const def = G.encAnimalDef(a.id);
    if (!def) return null;
    const p = you();
    const dist = cheb(a.mx, a.my, p.x, p.y);
    let badge = '';
    try { badge = G.encPreyPhaseBadge ? G.encPreyPhaseBadge(a) : ''; } catch (e) { warn('badge', e); }
    const hidden = a.pstate === 'hiding';
    const known = !!(G.encAnimalKnown && G.encAnimalKnown(a.id));
    const aware = a.aware || 0;
    const mood = a.pstate === 'winded' ? 'spent' : hidden ? 'hidden' : (a.pstate === 'bolt' || a.pstate === 'regroup' || a.pstate === 'taunt') ? 'running'
      : aware >= 0.9 ? 'seen' : aware >= 0.5 ? 'watching' : 'calm';
    const MOOD = { calm: "Hasn't seen you", watching: 'Watching you', seen: 'Knows you are there', running: 'Running', spent: 'Spent, sides heaving', hidden: 'Under the water' };
    return {
      id: a.id, name: G.encAnimalLabel(a), known, dist, dx: a.mx - p.x, dy: a.my - p.y, mood, moodWord: MOOD[mood], badge,
      water: G.encWaterPrey(a.id), hidden, reach: reach(), weapon: weaponWord(),
      cue: G.encAnimalCue ? G.encAnimalCue(a.id) : null,
      // What it will do if you press it, in words (encounters.js encReactRead).
      react: (() => { try { return (G.encReactRead && (G.encReactRead(a, p) || {}).word) || ''; } catch (e) { warn('react', e); return ''; } })(),
      // How a strike from here would go, in words (encounters.js encStrikeRead/encStrikeBand): a clean shot, a hard shot, or why it cannot land.
      shot: (() => { try { const b = G.encStrikeBand && G.encStrikeBand(G.encStrikeRead()); return (b && b.word) || ''; } catch (e) { warn('shot', e); return ''; } })(),
      // Tracked (tracker.track): where it would bolt from where you stand,
      // recomputed as you move (food.js preyBoltPreview). Untracked, unread.
      bolt: a.tracked && G.preyBoltPreview ? G.preyBoltPreview(a) : null,
    };
  }
  function carryRead() {
    const s = G.state.scholar;
    let kg = 0, capKg = 0;
    try { kg = G.packWeight(); capKg = G.packCapacity(); } catch (e) { warn('carry', e); }
    const spoils = [];
    (s.inventory || []).forEach((it, i) => {
      if (it && it.foodState === 'carcass') spoils.push({ i, name: G.itemDisplayName ? G.itemDisplayName(it) : it.name, clock: G.stashClock ? G.stashClock(it) : '' });
    });
    return { kg: Math.round(kg * 10) / 10, cap: Math.round(capKg * 10) / 10, spoils };
  }
  G.fieldRead = function () {
    let animal = null;
    try { animal = busy() ? null : animalRead(); } catch (e) { warn('read animal', e); }
    const w = G.fieldWind();
    const known = windKnown();
    let windWord = known ? 'Wind ' + w.word : '';
    if (animal && known && !animal.hidden) {
      const side = windSide(G.state.scholar.animal.mx, G.state.scholar.animal.my, you().x, you().y);
      windWord += side > 0 ? ' · it can smell you' : side < 0 ? ' · you are downwind' : '';
    }
    return { animal, wind: { from: w.from, word: windWord, known }, carry: carryRead() };
  };

  // ---------- the moves of a hunt ----------
  // Every step candidate around you, with what it does to distance, to the
  // wind and to the animal's way out.
  function steps(a, d) {
    const p = you();
    const out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = p.x + dx, y = p.y + dy;
      if (!walkable(d, x, y) || (x === a.mx && y === a.my)) continue;
      out.push({ x, y, dist: cheb(x, y, a.mx, a.my) });
    }
    return out;
  }
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  // The shortest walk round the animal, never nearer to it than minDist,
  // to the cell scoring best (lowest) by goal(x, y) (null = not a goal).
  // At most ARC_STEPS steps. -> {path:[[x,y]..], target:{x,y}, score} | null
  const ARC_STEPS = 6;
  function arcTo(a, d, minDist, goal) {
    const p = you();
    const key = (x, y) => x + ',' + y;
    const seen = new Map([[key(p.x, p.y), null]]);
    let frontier = [[p.x, p.y]], best = null;
    for (let depth = 1; depth <= ARC_STEPS && frontier.length; depth++) {
      const next = [];
      for (const [fx, fy] of frontier) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = fx + dx, y = fy + dy;
        if ((!dx && !dy) || seen.has(key(x, y)) || !walkable(d, x, y) || cheb(x, y, a.mx, a.my) < minDist) continue;
        seen.set(key(x, y), [fx, fy]);
        next.push([x, y]);
        const sc = goal(x, y);
        if (sc != null && (!best || sc < best.score)) best = { x, y, score: sc, depth };
      }
      frontier = next;
    }
    if (!best) return null;
    const path = [];
    for (let c = [best.x, best.y]; c && !(c[0] === p.x && c[1] === p.y); c = seen.get(key(c[0], c[1]))) path.unshift(c);
    return { path, target: { x: best.x, y: best.y }, score: best.score };
  }
  function calmMove(a) {
    const it = (G.activatableAbilities ? G.activatableAbilities() : []).find(x => x.id === 'animal_ken.calm_beast');
    const rd = it && G.encCalmRead ? G.encCalmRead(a) : null;
    if (!it || !rd || rd.why === 'at ease') return null;
    if (!it.available) return { id: 'calm', label: 'Calm it', promise: it.why || 'It will not settle.', ok: false };
    return { id: 'calm', label: 'Calm it', promise: (rd.why === 'fed' ? 'It has eaten' : 'It is frightened') + ': low and slow, and it ' + (rd.leaves ? 'turns and goes.' : 'settles where it is.') + ' 10 min.' };
  }
  function huntMoves(a, r) {
    const d = detail();
    const p = you();
    const dist = r.dist;
    const cand = steps(a, d);
    const moves = [];
    const running = r.mood === 'running';
    // Creep: the stalk verb, one quiet step (the grid's crouch-sneak).
    if (!running && !r.hidden && dist > 1 && dist <= 6) {
      moves.push({ id: 'creep', label: 'Creep closer', promise: 'One quiet step. A creep is noticed slowest.', cost: '15 kcal' });
    }
    // Walk in: a plain step that closes; cheaper, louder, read as a charge.
    const closer = cand.filter(c => c.dist < dist).sort((u, v) => u.dist - v.dist)[0];
    if (closer && !r.hidden) {
      moves.push(running
        ? { id: 'chase', label: 'Run it down', promise: 'After it. Running tires it.', to: closer }
        : { id: 'walk', label: 'Walk straight in', promise: 'A step closer. Head-on reads as a threat.', to: closer, risky: r.mood !== 'calm' });
    }
    if (!running && !r.hidden && dist >= 2) {
      // Circle downwind: only a hunter who knows the wind sees it. A walk
      // round the animal (never nearer than you are), to the nearest cell
      // where your scent blows away from it.
      if (windKnown()) {
        const now = windSide(a.mx, a.my, p.x, p.y);
        const arc = arcTo(a, d, dist, (x, y) => { const sd = windSide(a.mx, a.my, x, y); return sd < now ? sd : null; });
        if (arc) moves.push({ id: 'downwind', label: 'Circle downwind', promise: (arc.score < 0 ? 'Round to downwind of it' : 'Round, out of its nose') + ', same distance · ' + plural(arc.path.length, 'step'), path: arc.path, target: arc.target });
      }
      // Cut off: walk round it (never nearer) toward where it would run.
      const ex = exitOf(a, d);
      const toEx = cheb(p.x, p.y, ex.x, ex.y);
      const cut = arcTo(a, d, dist, (x, y) => { const e = cheb(x, y, ex.x, ex.y); return e < toEx ? e : null; });
      if (cut) moves.push({ id: 'cutoff', label: ex.kind === 'edge' ? 'Cut off its way out' : 'Get between it and ' + EXIT_WORD[ex.kind], promise: 'Round toward ' + EXIT_WORD[ex.kind] + ', same distance · ' + plural(cut.path.length, 'step'), path: cut.path, target: cut.target, exit: ex });
    }
    // Hold still: the grid's stillness. The animal still takes its turn.
    const beh = (G.encAnimalDef(a.id) || {}).behavior || '';
    let holdLabel = 'Hold still', holdWhy = 'One still beat. Quieter than walking.';
    if (r.hidden) { holdLabel = 'Wait for it to surface'; holdWhy = 'Still at the water: it comes back up.'; }
    else if (r.known && beh === 'stalker') { holdLabel = 'Hold your ground'; holdWhy = 'Prey that holds loses its interest.'; }
    else if (running) { holdWhy = 'Let it run: out of notice it settles.'; }
    moves.push({ id: 'hold', label: holdLabel, promise: holdWhy });
    // Calm (Animal Ken, w12 2026-12-27): for someone who holds it, with the
    // read of the animal's state before the time is spent (encounters.js
    // encCalmRead). At ease, there is nothing to calm and no row; starving,
    // or its blood up and not fed, the row is there, blocked, saying why.
    const cm = calmMove(a);
    if (cm) moves.push(cm);
    // Back off: give it room.
    const away = cand.filter(c => c.dist > dist).sort((u, v) => v.dist - u.dist)[0];
    if (away && !r.hidden) {
      const settles = r.known && /territorial|charger|defensive|aggressive|stalker/.test(beh);
      moves.push({ id: 'back', label: 'Back off', promise: settles ? 'A step back: this one stands down.' : 'A step away from it.', to: away });
    }
    return moves;
  }
  function strikeChoice(a, r) {
    if (r.hidden) {
      const beh = (G.encAnimalDef(a.id) || {}).behavior || '';
      if (beh !== 'bedding') return null; // you cannot hit what you cannot see
    }
    if (r.dist > r.reach) {
      // No ammo, no shot (w11 2026-12-22): where the empty sling or bow
      // would reach, the shot is shown blocked, saying why.
      let dry = null;
      try { dry = hw().dry; } catch (e) { warn('dry', e); }
      if (dry && r.dist <= (dry.range || 1)) return { id: 'strike:dry', label: 'Loose at it', promise: 'No ' + dry.ammo + ' for it.', ok: false };
      return null;
    }
    const method = G.encWeaponMethod ? G.encWeaponMethod() : 'hands';
    const verb = method === 'bow' ? 'Loose at it' : method === 'spear' ? 'Spear it' : /hands/.test(r.weapon) ? 'Grab it' : 'Strike at it';
    const def = G.encAnimalDef(a.id) || {};
    let why, risky = false;
    if (r.mood === 'spent') why = 'Spent: it cannot dodge';
    else if (r.mood === 'seen' || r.mood === 'running') { why = 'It knows you: likely dodges'; risky = true; }
    else if (r.mood === 'watching') { why = 'Watching you: may dodge'; risky = true; }
    else why = "It hasn't seen you";
    const unarmed = method === 'hands' && /hands/.test(r.weapon);
    if (unarmed && (def.calories || 0) >= 10000) { why = 'Too much animal for bare hands'; risky = true; }
    else if (r.known && (def.method || []).length && !(def.method || []).includes(method)) why += ' · wrong tool for it';
    // A tracked line (tracker.track): where a dodge would send it.
    const b = r.bolt;
    if (b && !r.hidden && r.mood !== 'spent') {
      if (b.boxed) why += ' · boxed in: nowhere to run';
      else if (b.dir) why += ' · would bolt ' + b.dir + (b.edge ? ', to the edge' : '');
    }
    return { id: 'strike', label: verb, promise: why + ' · in reach', risky, cost: '100 kcal' };
  }
  // What is in hand now, and what would be after wearing itemId in slot
  // (stow: the melee slot emptied too). The hand reads melee, then ranged,
  // then the old weapon slot (equippedWeapon, outside a fight).
  function handNow() { try { return (G.equippedWeapon() || {}).itemId || null; } catch (e) { warn('hand', e); return null; } }
  function handAfter(slot, itemId, stow) {
    const eq = Object.assign({}, G.state.scholar.equipped || {});
    eq[slot] = { itemId };
    if (stow) delete eq.melee;
    const w = eq.melee || eq.ranged || eq.weapon;
    return (w && w.itemId) || null;
  }
  // A weapon in the pack, or a bow worn behind a melee weapon: ready it.
  function weaponChoices(a, r) {
    const out = [];
    const s = G.state.scholar;
    const def = G.encAnimalDef(a.id) || {};
    const fits = (m) => r.known ? (def.method || []).includes(m) : true;
    const curM = G.encWeaponMethod ? G.encWeaponMethod() : 'hands';
    const curR = reach();
    (s.inventory || []).forEach((it, i) => {
      if (!it || !it.itemId) return;
      const idef = (G.data.items || []).find(x => x.id === it.itemId);
      if (!idef || idef.class !== 'weapon' || !idef.weapon) return;
      const rng = idef.weapon.range || 1;
      const m = (idef.weapon.type === 'ranged' || rng >= 3) ? 'bow' : /spear/i.test(idef.id + ' ' + idef.name) ? 'spear' : 'hands';
      if (m === 'hands' || m === curM || !fits(m)) return;
      if (rng <= curR && !(r.known && !(def.method || []).includes(curM))) return;
      let slot = 'weapon';
      try { slot = (S.equipment && S.equipment.slotForItem(idef)) || 'weapon'; } catch (e) { warn('slot', e); }
      // A worn item is no choice (w13's busy-work audit, 2026-12-18: "Ready
      // the phase sling" stayed on the card with the sling worn, and 96% of
      // its presses changed nothing). The hand reads melee before ranged
      // (equippedWeapon), so a ranged weapon readied behind a blade in hand
      // would change nothing in hand: readying it stows the blade (the same
      // press "Hunt with the bow" makes), and the card says so. Offered only
      // when the press would change what is in hand.
      if (((s.equipped || {})[slot] || {}).itemId === it.itemId) return; // like for like: nothing changes
      const stow = slot === 'ranged' && !!(s.equipped || {}).melee;
      if (handAfter(slot, it.itemId, stow) === handNow()) return;
      // No ammo, no press (w6's finding 2026-12-22): the row says so in
      // the fight's words (fightChoices.js swap) and cannot be pressed.
      const ammo = idef.weapon.ammo;
      if (ammo && G.ammoCount && G.ammoCount(ammo) < 1) { out.push({ id: 'ready:' + i + ':' + slot + (stow ? ':stow' : ''), label: 'Ready the ' + String(idef.name).toLowerCase(), promise: 'No ' + ammo + ' for it.', ok: false }); return; }
      const away = stow ? '; the ' + String(s.equipped.melee.name || 'weapon in hand').toLowerCase() + ' to your pack.' : (rng === 1 ? ' pace.' : ' paces.');
      out.push({ id: 'ready:' + i + ':' + slot + (stow ? ':stow' : ''), label: 'Ready the ' + String(idef.name).toLowerCase(), promise: 'Reaches ' + rng + (stow ? ' paces' : '') + away });
    });
    // Bare-handed with a blade or club in the pack: the grid let you take it
    // in hand. Offered only where it is surely better (huntAnimal): big game
    // that bare hands cannot take at all, or an animal known to be taken by
    // hand, where the weapon adds its bonus. Never a spear or bow (above).
    try {
      const cur = hw();
      const big = (def.calories || 0) >= 10000;
      if (cur && cur.unarmed && (big || (r.known && (def.method || []).includes('hands')))) {
        let best = null;
        (s.inventory || []).forEach((it, i) => {
          const idef = it && it.itemId && (G.data.items || []).find(x => x.id === it.itemId);
          const wd = idef && idef.class === 'weapon' && idef.weapon;
          if (!wd || wd.type === 'ranged' || (wd.range || 1) >= 3 || /spear/i.test(idef.id + ' ' + idef.name) || !(wd.bonus > 0)) return;
          if (!best || wd.bonus > best.bonus) best = { i, idef, bonus: wd.bonus };
        });
        if (best) {
          let slot = 'weapon';
          try { slot = (S.equipment && S.equipment.slotForItem(best.idef)) || 'weapon'; } catch (e) { warn('slot', e); }
          out.push({ id: 'ready:' + best.i + ':' + slot, label: 'Take the ' + String(best.idef.name).toLowerCase() + ' in hand',
            promise: big ? 'Bare hands cannot take it. A blade can, now and then.' : 'A better strike than bare hands.' });
        }
      }
    } catch (e) { warn('in hand', e); }
    // A bow worn in the ranged slot sits behind the melee weapon in hand.
    try {
      const eq = s.equipped || {};
      if (eq.melee && eq.ranged && curM !== 'bow' && fits('bow')) {
        const bdef = (G.data.items || []).find(x => x.id === eq.ranged.itemId);
        const rng = (bdef && bdef.weapon && bdef.weapon.range) || 3;
        const bAmmo = bdef && bdef.weapon && bdef.weapon.ammo;
        const dry = !!bAmmo && !!G.ammoCount && G.ammoCount(bAmmo) < 1;
        if (rng > curR) out.push(Object.assign({ id: 'unready:melee', label: 'Hunt with the ' + String((bdef && bdef.name) || 'bow').toLowerCase(), promise: dry ? 'No ' + bAmmo + ' for it.' : 'Reaches ' + rng + ' paces; the ' + String(eq.melee.name || 'weapon in hand').toLowerCase() + ' to your pack.' }, dry ? { ok: false } : {}));
      }
    } catch (e) { warn('ranged slot', e); }
    return out;
  }
  function wildGround(t) {
    return !!t && !/^(haven|oldhaven|street|plaza|building|ruin|cache)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(G.map.px, G.map.py));
  }
  function snareChoice() {
    const s = G.state.scholar;
    const t = G.playerTile();
    if (!wildGround(t)) return null;
    const tool = (s.tools || []).find(x => x && x.recipeId === 'snare');
    if (!tool && !(G.hasItem && G.hasItem('snare_wire'))) return null;
    return { id: 'snare', group: 'hunt', label: 'Set a snare here', promise: 'Checked at dawn. Catches what lives here.', cost: 'A short job' };
  }

  // ---------- fishing ----------
  function waterCells(d) {
    const out = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (G.encWaterCell(d, x, y)) out.push({ x, y });
    return out;
  }
  // TWIST A LINE (fishing-line gap, 2026-12-18): by water with no line, and
  // the pack holds what the recipe takes, the line is made here (Game.craft,
  // the recipe's own materials and odds). The promise is the recipe's own
  // last words; the materials are named only to someone who knows the
  // recipe (L2+). At L1 you have only seen one, and the card says so (the
  // place card shows the promise, so the warning rides on it).
  function packMaterial(mat) {
    return (G.state.scholar.inventory || []).filter(i => i && i.material === mat).reduce((t, i) => t + (i.units || 0), 0);
  }
  function twistChoice() {
    const r = (G.data.recipes || []).find(x => x.id === 'fishing_line');
    if (!r) return null;
    const lvl = (((G.state.codex || {}).recipes || {}).fishing_line || {}).level || 0;
    if (lvl < 1) return null;
    for (const [m, n] of Object.entries(r.materials || {})) if (packMaterial(m) < n) return null;
    const words = String(r.description || '').split('.').map(x => x.trim()).filter(Boolean);
    const last = words.length ? words[words.length - 1] : 'a line';
    const said = last.charAt(0).toUpperCase() + last.slice(1) + '.';
    const promise = lvl >= 2 ? said : said + ' From memory: it may fail.';
    const cost = lvl >= 2
      ? Object.entries(r.materials).map(([m, n]) => n + ' ' + m).join(', ')
      : 'From memory: it may come apart';
    return { id: 'twist', group: 'fish', label: 'Twist a line and hook', promise, cost };
  }
  // The craft's own words for what happened (made, or came apart) are the
  // place's line; the "only seen it" preface stays in the log.
  function twistLine() {
    const said = [];
    const say0 = G.say;
    G.say = function (m) { said.push(String(m)); return say0.apply(this, arguments); };
    let made = null;
    try { made = G.craft('fishing_line'); } finally { G.say = say0; }
    const ok = made != null && !!(G.hasItem && G.hasItem('fishing_line'));
    const line = said.filter(l => !/^You've only SEEN/.test(l))[0] || '';
    return { ok, ran: 'craft', line };
  }
  function fishChoices() {
    const out = [];
    const d = detail();
    const wet = waterCells(d);
    if (!wet.length) return out;
    const t = G.playerTile();
    const p = you();
    wet.sort((u, v) => cheb(u.x, u.y, p.x, p.y) - cheb(v.x, v.y, p.x, p.y));
    const spot = wet[0];
    const running = t.type === 'creek' || t.type === 'wetland';
    const reads = G.fishKnown && G.fishKnown();
    if (G.hasItem && G.hasItem('fishing_line')) {
      out.push({ id: 'cast:' + spot.x + ',' + spot.y, group: 'fish', label: 'Cast a line',
        promise: (running ? 'Running water' : 'Still water: small fish') + (reads ? ', and you read it' : '') + ' · an hour', cost: '60 kcal' });
    } else {
      const tw = twistChoice();
      if (tw) out.push(tw);
    }
    if (G.hasItem && G.hasItem('gill_net') && /^(creek|wetland|pond)$/.test(t.type)) {
      out.push({ id: 'net:' + spot.x + ',' + spot.y, group: 'fish', label: 'Stake the gill net', promise: 'Checked at dawn. Fishes this water.', cost: 'A short job' });
    }
    return out;
  }

  // ---------- foraging ----------
  // A patch is the 3x3 a forage sweeps, centred on a plant or bush you step
  // onto. It is described only as far as you know it: plants whose species
  // you have met here and know are named; the rest are "unfamiliar".
  const FORAGEABLE = { plant: 1, bush: 1, tree: 1, bigtree: 1 };
  function cellKnowing(t, d, x, y) {
    const c = d[y] && d[y][x];
    if (!FORAGEABLE[c]) return null;
    try { if (G.cellScorched && G.cellScorched(x, y)) return null; } catch (e) { warn('scorched', e); }
    const key = x + ',' + y;
    if (t.detailRegrow && t.detailRegrow[key]) return { regrow: true };
    if (c === 'tree' || c === 'bigtree') {
      const mod = t.modifiers && t.modifiers[key];
      const nm = mod && mod.known && G.treeName ? G.treeName(mod.species) : null;
      return { wood: true, name: nm ? String(nm).toLowerCase() : null };
    }
    const pid = c === 'bush' ? (t.bushSpecies || {})[key] : (t.plantSpecies || {})[key];
    // A bush is named once you have recognized that patch (its note);
    // greens once their species here has been handled and you know it.
    const recognized = c === 'bush' ? (pid && (t.bushNotes || {})[key] === pid) : !!pid;
    if (pid && recognized && G.plantKnown && G.plantKnown(pid)) {
      const pdef = (G.data.plants || []).find(p => p.id === pid) || {};
      return { pid, name: String(G.plantCalledName(pid)).toLowerCase(), avoid: pdef.edibility === 'avoid' };
    }
    // The green tells some people which of it is wrong (spawn-knack.js
    // greenWarns): not its name, only to leave it. Such a patch is not worked.
    if (pid && G.greenWarns && G.greenWarns(pid)) return { pid, name: 'one that leans away from your hand', avoid: true, warned: true };
    // Looked at but not learned (examine.js observedPlant; the classic grid
    // marked it): still unnamed, but studied.
    let studied = false;
    try { studied = !!(pid && S.Examine && S.Examine.observedPlant && S.Examine.observedPlant(pid)); } catch (e) { warn('studied', e); }
    return { unknown: true, bush: c === 'bush', studied };
  }
  // gone: cells to read as already picked (unfamiliarTaken looks ahead).
  function patches(gone) {
    const t = G.playerTile();
    if (!t || /^(ruin|building|cache|street|plaza)$/.test(t.type)) return [];
    const d = detail();
    const p = you();
    const all = [];
    for (let cy = 0; cy < 9; cy++) for (let cx = 0; cx < 9; cx++) {
      const c = d[cy] && d[cy][cx];
      if (c !== 'plant' && c !== 'bush') continue;
      const centre = cellKnowing(t, d, cx, cy);
      if (!centre || centre.regrow || (gone && gone[cx + ',' + cy])) continue;
      const names = {}, avoid = {};
      let unknown = 0, studied = 0, wood = 0, cells = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const k = cellKnowing(t, d, cx + dx, cy + dy);
        if (!k || k.regrow || (gone && gone[(cx + dx) + ',' + (cy + dy)])) continue;
        cells++;
        if (k.wood) { wood++; continue; }
        if (k.unknown) { unknown++; if (k.studied) studied++; continue; }
        (k.avoid ? avoid : names)[k.name] = ((k.avoid ? avoid : names)[k.name] || 0) + 1;
      }
      const nKnown = Object.values(names).reduce((a, b) => a + b, 0);
      const nAvoid = Object.values(avoid).reduce((a, b) => a + b, 0);
      const score = nKnown * 2 + unknown - nAvoid * 2 + wood * 0.2 - cheb(cx, cy, p.x, p.y) * 0.05;
      all.push({ cx, cy, names, avoid, unknown, studied, wood, cells, score });
    }
    all.sort((u, v) => v.score - u.score);
    // Distinct patches: centres at least two apart (a sweep is 3x3).
    const out = [];
    for (const q of all) {
      if (out.some(o => cheb(o.cx, o.cy, q.cx, q.cy) < 2)) continue;
      out.push(q);
      if (out.length >= 3) break;
    }
    return out;
  }
  // unfamiliarTaken(sweeps) -> [n after 0, 1, ... sweeps]: the unfamiliar
  // green cells the whole stay takes, sweep by sweep, looked ahead the way
  // workGround goes (the best safe patch of what is left, again and again);
  // each cell once (two patches' 3x3 sweeps can share a row). The phone pass
  // found the first three patches alone undercount a long stay.
  // known: the known-greens stay (only what you know is taken, the
  // unfamiliar left standing). The array's length less one is how many
  // sweeps the ground holds (blind study 1, G1: the card promised 14 by the
  // clock where the ground held 4).
  function unfamiliarTaken(sweeps, known) {
    const t = G.playerTile(), d = detail(), gone = {}, out = [0];
    let n = 0;
    for (let i = 0; i < sweeps; i++) {
      const q = patches(gone).find(p => !Object.keys(p.avoid).length && (!known || Object.keys(p.names).length));
      if (!q) break;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const key = (q.cx + dx) + ',' + (q.cy + dy);
        if (gone[key]) continue;
        const k = cellKnowing(t, d, q.cx + dx, q.cy + dy);
        if (!k || k.regrow || k.wood) continue;
        if (known && (k.unknown || k.avoid)) continue;
        gone[key] = 1;
        if (k.unknown) n++;
      }
      out.push(n);
    }
    return out;
  }
  function patchWords(q) {
    const bits = Object.keys(q.names).map(n => n);
    if (q.unknown) bits.push(q.unknown + ' unfamiliar' + (q.studied ? (q.studied === q.unknown ? ', studied' : `, ${q.studied} studied`) : ''));
    if (q.wood) bits.push(q.wood === 1 ? 'a tree' : q.wood + ' trees');
    let s = bits.join(', ');
    const av = Object.keys(q.avoid);
    if (av.length) s += (s ? '. ' : '') + cap(av.join(' and ')) + ' among it';
    return s;
  }
  // How long staying lasts: until the next day part turns (n = 1) or the
  // one after (n = 2); the ticks left over a sweep's 16 ticks plus the
  // tap's one (doAction forage, cellInteract).
  const SWEEP_TICKS = 17;
  function workRead(n) {
    const parts = S.DAY_PARTS || ['dawn', 'midday', 'dusk', 'night'];
    const per = (G.TIME && G.TIME.TICKS_PER_PART) || 128;
    const dt = (G.state.scholar.dayTicks || 0) % per;
    const part = G.dayPart || 0;
    return { sweeps: Math.floor((per - dt + (n - 1) * per) / SWEEP_TICKS), now: parts[part] || 'part of the day', until: parts[(part + n) % parts.length] || 'later' };
  }
  // workGround: sweep the best safe patch, again and again, until the day
  // part turns, the ground holds no safe green, the pack is full, or the
  // world interrupts (a fight, an encounter, a monster seen). Each sweep is
  // the engine's own forage (cellInteract -> doAction('forage')).
  // What the pack holds, by name: the stay's account is what came into it.
  function packCounts() {
    const m = {};
    for (const it of (G.state.scholar.inventory || [])) {
      if (!it) continue;
      const k = it.name || it.itemId || it.id;
      m[k] = (m[k] || 0) + (it.units || 1);
    }
    return m;
  }
  // stayLine: one account of the stay, for the place's line (the play loop
  // shows a choice's returned line; the sweeps' own lines stay in the log).
  // refusal: the engine's own words when a sweep took nothing (blind study
  // 1, G2: "Nothing more comes up" with plants listed; the engine had said
  // why, the pack full by the sweep's own weight, or the patch worked out).
  function stayLine(n, stop, until, got, known, refusal) {
    // Four lines on a phone (the place line's clamp): the count, the three
    // biggest takes, a word on unknowns, why it ended.
    const head = n ? 'You work ' + n + (n === 1 ? ' patch' : ' patches') + (stop === 'time' ? ' until ' + until : '') + '.' : 'You look the ground over.';
    const shown = got.slice(0, 3).map(g => g.n + ' ' + g.name);
    const bag = got.length ? ' Into the bag: ' + shown.join(', ') + (got.length > 3 ? ' and more' : '') + '.' : (n ? ' Nothing came up.' : '');
    const unk = got.some(g => /^unknown /i.test(g.name)) ? ' Sort the unknowns at camp.' : '';
    let why = '';
    if (stop === 'clean') why = known ? (n ? ' The green you know here is worked.' : ' There is no green you know here.') : (n ? ' The safe green here is worked.' : ' There is no safe green to work here.');
    else if (stop === 'nothing') why = ' ' + (refusal || 'Nothing more comes up.');
    else if (stop === 'interrupted') why = ' Something cuts the work short.';
    else if (stop === 'hurt') why = ' You break off, hurt.';
    // The green is there; the way to it from this side is not (journeys
    // areaPrepare, w9 2026-12-25).
    else if (stop === 'noway') why = ' No way through to the green from this side.';
    return head + bag + unk + why;
  }
  // known: the known greens only (each sweep is doAction forage knownOnly:
  // what you know is food is taken, the rest stays standing).
  function workGround(parts, known) {
    const s = G.state.scholar;
    const part0 = G.dayPart, day0 = s.day, end = part0 + (parts === 2 ? 2 : 1);
    const until = workRead(parts === 2 ? 2 : 1).until;
    const before = packCounts();
    let n = 0, stop = 'clean', refusal = '';
    for (let i = 0; i < 24; i++) {
      if (busy()) { stop = 'interrupted'; break; }
      if (G.dayPart >= end || s.day !== day0) { stop = 'time'; break; }
      const q = patches().find(p => !Object.keys(p.avoid).length && (!known || Object.keys(p.names).length));
      if (!q) { stop = 'clean'; break; }
      if (!G.areaPrepare(q.cx, q.cy) || G.inCombat()) { stop = !G.inCombat() && G.areaNoWay && G.areaNoWay() ? 'noway' : 'interrupted'; break; }
      // The engine's last word on this sweep is the reason it took nothing
      // (heard through say itself: the log drops a repeat, and sims mute it).
      let last = '';
      const say0 = G.say;
      G.say = function (m) { last = String((m && m.text) || m || ''); return say0.apply(this, arguments); };
      let r;
      const hp0 = s.health;
      try { r = known ? G.doAction('forage', { cx: q.cx, cy: q.cy, knownOnly: true }) : G.cellInteract(q.cx, q.cy); }
      finally { G.say = say0; }
      if (r == null) { stop = 'nothing'; refusal = last; break; }
      n++;
      // HURT ENDS THE STAY (tile fun, 2026-12-31): a wound is something
      // interrupting. A goose's eleven wing-beats took 71 -> 2 inside one
      // "until night" stay, then the bearer died in the night; nobody keeps
      // picking greens while a bird beats them.
      if ((s.health || 0) < (hp0 || 0)) { stop = 'hurt'; break; }
    }
    const after = packCounts();
    const got = Object.keys(after).filter(k => after[k] > (before[k] || 0)).map(k => ({ name: k, n: after[k] - (before[k] || 0) })).sort((a, b) => b.n - a.n);
    const line = stayLine(n, stop, until, got, known, refusal);
    G.say(line);
    return { ok: n > 0, ran: 'cellInteract', sweeps: n, stop, got, line };
  }
  function forageChoices() {
    const out = [];
    const ps = patches();
    ps.forEach((q, i) => {
      const named = Object.keys(q.names);
      const label = named.length ? 'Gather ' + named.slice(0, 2).join(' and ') : i === 0 ? 'Forage the green' : 'Forage the other patch';
      out.push({ id: 'patch:' + q.cx + ',' + q.cy, group: 'forage', label, promise: cap(patchWords(q)), risky: Object.keys(q.avoid).length > 0, cost: 'A short job', info: q });
    });
    // WORK THE GROUND (decisions-not-grind 2026-12-17, w13's audit: away,
    // the same place's patches were pressed one after another until the
    // place was empty, about 0.85 presses a day. Steve: "We want the player
    // making decisions, not just grinding out resources constantly.").
    // One decision: how long to stay. Stay until the day part turns and the
    // sweeps run, best safe patch first, for as long as the time lasts and
    // the ground holds; ground with something to avoid is left alone. The
    // yield is the real sweeps (each a forage of 16 ticks on the real
    // cells), so time spent and the place's real stock set it. The patch
    // rows above stay: which green to take is the other decision. Two
    // lengths: until the next part, or the one after (from dawn or midday;
    // a longer stay, more green, a later walk home).
    const safe = ps.filter(q => !Object.keys(q.avoid).length);
    if (safe.length >= 2) {
      const part = G.dayPart || 0;
      const most = Math.min(24, workRead(part <= 1 ? 2 : 1).sweeps);
      const ahead = unfamiliarTaken(most);
      let aheadKnown = null;
      const mixed = safe.some(q => Object.keys(q.names).length) && safe.some(q => q.unknown > 0);
      for (const n of part <= 1 ? [1, 2] : [1]) {
        const w = workRead(n);
        if (w.sweeps < 2) continue;
        const cost = n === 1 ? 'The rest of the ' + w.now : 'The rest of the ' + w.now + ' and the next part';
        // The whole stay takes the unfamiliar too (w13's busy-work audit,
        // 2026-12-18: the card showed only half its tradeoff). Counted on
        // the patches it works, as many as the time allows. The card names
        // no number: the phone pass showed a count of cells (12) read as
        // things to sort, where the stay brought home 78 unknown foods of 4
        // kinds (a cell gives several, and trees whose food you do not know
        // give nuts the card cannot name without telling you they are food).
        const unk = ahead[Math.min(w.sweeps, ahead.length - 1)];
        // The smaller of what the time allows and what the ground holds.
        const holds = ahead.length - 1;
        // One short line on the phone card (40 characters).
        const promise = holds < w.sweeps ? (unk ? 'Ground holds about ' + holds + '; unknowns to sort' : 'The ground holds about ' + holds + (holds === 1 ? ' patch' : ' patches'))
          : unk ? 'About ' + w.sweeps + ' patches; unknowns to sort' : 'Time for about ' + w.sweeps + ' patches, best first';
        out.push({ id: 'work:' + n, group: 'forage', label: 'Work the ground until ' + w.until, promise: cap(promise), risky: false, cost, info: { sweeps: Math.min(w.sweeps, holds), time: w.sweeps, holds, until: w.until, parts: n, unfamiliar: unk } });
        // WHAT TO TAKE (Steve's Q5 (c), 2026-12-18): the same stay, known
        // greens only, where the ground holds both what you know and what
        // you don't (otherwise the two cards would be the same).
        if (mixed) {
          if (!aheadKnown) aheadKnown = unfamiliarTaken(most, true);
          const kh = aheadKnown.length - 1;
          out.push({ id: 'known:' + n, group: 'forage', label: 'Take only known greens until ' + w.until, promise: kh < w.sweeps ? 'About ' + kh + ' known ' + (kh === 1 ? 'patch' : 'patches') + '; the rest stands' : 'Leaves the unfamiliar standing', risky: false, cost, info: { sweeps: Math.min(w.sweeps, kh), time: w.sweeps, holds: kh, until: w.until, parts: n, known: true } });
        }
      }
    }
    // A close look at a green you do not know (the grid's Examine).
    const t = G.playerTile();
    const d = detail();
    const p = you();
    let look = null;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const c = d[y] && d[y][x];
      if (c !== 'plant' && c !== 'bush') continue;
      const k = cellKnowing(t, d, x, y);
      if (!k || !k.unknown) continue;
      const dd = cheb(x, y, p.x, p.y);
      if (!look || dd < look.d) look = { x, y, d: dd, bush: k.bush };
    }
    if (look && ps.length) out.push({ id: 'look:' + look.x + ',' + look.y, group: 'forage', label: look.bush ? 'Look closely at the bush' : 'Look closely at the unfamiliar green', promise: 'A close look, no harvest.', cost: 'A few minutes' });
    return out;
  }

  // ---------- the pack ----------
  // A KILL TOO BIG TO CARRY (killCarry.js): one card where it lies. What you
  // and the people with you can take, what would have to come out of the pack
  // for more, and whether Haven hears of the rest. One press takes it all in.
  function killChoices() {
    const r = G.killRead ? G.killRead() : null;
    if (!r) return [];
    const out = [], left = r.leftKg >= 0.5, wt = n => (n >= 10 ? Math.round(n) : n) + ' kg';
    const turns = r.turns <= 0 ? 'turns today' : r.turns === 1 ? 'turns tomorrow' : 'good for ' + r.turns + ' days';
    const stuck = !(r.canKg > 0);
    if (stuck && r.whole && !r.blade) out.push({ id: 'kill:take', group: 'carry', label: 'Cut up the ' + r.name, promise: 'Nobody here has a blade for this', ok: false, cost: '' });
    else if (stuck) { if (!r.putDown && !r.tell) out.push({ id: 'kill:take', group: 'carry', label: 'Take some of the ' + r.name, promise: 'Your pack is full', ok: false, cost: '' }); }
    else {
      const who = r.mates.length ? 'You ' + wt(r.ownKg) + ', the others ' + wt(Math.max(0, Math.round((r.canKg - r.ownKg) * 10) / 10)) : wt(r.canKg);
      out.push({ id: 'kill:take', group: 'carry', label: (r.whole && r.blade ? 'Cut up the ' + r.name + (r.count > 1 ? 's' : '') : 'Take the ' + r.name) + (left ? ', take what fits' : ''), promise: who + (left ? ' · ' + wt(r.leftKg) + ' stays, ' + turns : ' · all of it') + (r.whole && r.blade ? ' · smells of blood' : ''), cost: r.whole && r.blade ? 'A short job' : '' });
    }
    if (left) out.push(r.tell ? { id: 'kill:quiet', group: 'carry', label: 'Keep it to yourself', promise: 'You mean to tell Haven of the ' + wt(r.leftKg), cost: '' }
      : { id: 'kill:tell', group: 'carry', label: "Tell Haven when you're back", promise: 'Someone may come for ' + wt(r.leftKg) + ', ' + turns, cost: '' });
    if (r.putDown) out.push({ id: 'kill:drop', group: 'carry', label: 'Put down the ' + String(r.putDown.name).toLowerCase(), promise: wt(r.putDown.kg) + ' out of the pack, that much more meat', cost: '' });
    return out;
  }
  function carryChoices() {
    const out = killChoices();
    const c = carryRead();
    if (c.spoils.length && G.hasCuttingTool && G.hasCuttingTool()) {
      const sp = c.spoils[0];
      out.push({ id: 'dress:' + sp.i, group: 'carry', label: 'Dress the ' + String(sp.name).replace(/\s*\(.*\)\s*$/, '').toLowerCase() + ' here', promise: 'Gut it here' + (sp.clock ? ' · ' + sp.clock : ''), cost: '8 ticks' });
    }
    return out;
  }

  G.fieldChoices = function () {
    if (busy()) return [];
    const out = [];
    try {
      const a = G.state.scholar.animal;
      const r = a ? animalRead() : null;
      if (a && r) {
        const st = strikeChoice(a, r);
        if (st) out.push(Object.assign({ group: 'hunt' }, st));
        for (const m of huntMoves(a, r)) out.push(Object.assign({ group: 'hunt' }, m));
        for (const w of weaponChoices(a, r)) out.push(Object.assign({ group: 'hunt' }, w));
      }
      const sn = snareChoice();
      if (sn) out.push(sn);
      for (const f of fishChoices()) out.push(f);
      for (const f of forageChoices()) out.push(f);
      for (const f of carryChoices()) out.push(f);
    } catch (e) { warn('choices', e); }
    return out;
  };

  // ---------- doing it ----------
  G.fieldHoldStill = function () {
    if (G.over || (G.inCombat && G.inCombat())) return null;
    // Its own line, with how the animal took it: without one the line
    // before (a Creep's "quiet step") stays on screen as if it were this.
    let was = null;
    try { was = animalRead(); } catch (e) { warn('hold read', e); }
    G.monsterTurn(); G.animalTurn();
    try { G.villagerTurn(); } catch (e) { warn('hold villagers', e); }
    G.tickAction(1);
    let now = null;
    try { now = busy() ? null : animalRead(); } catch (e) { warn('hold read', e); }
    const told = holdLine(was, now, !!(G.inCombat && G.inCombat()));
    if (told) G.say(told);
    return true;
  };
  function holdLine(was, now, fight) {
    if (!was) return 'You hold still. Nothing stirs.';
    const lead = was.hidden ? 'You wait at the water. ' : 'You hold still. ';
    if (fight) return lead + 'It comes at you.';
    if (!now || now.id !== was.id) return lead + 'It is gone.';
    if (was.hidden && !now.hidden) return lead + 'It comes back up, ' + plural(now.dist, 'pace') + ' off.';
    if (now.hidden) return lead + (was.hidden ? 'It stays under.' : 'It goes under the water.');
    const TURNS = { calm: 'It settles: it has not seen you.', watching: 'It is watching you now.', seen: 'It knows you are there.', running: 'It runs.', spent: 'It stops, sides heaving.' };
    const STAYS = { calm: 'It has not seen you.', watching: 'It is still watching you.', seen: 'It still knows you are there.', running: 'It is still running.', spent: 'It is still spent, sides heaving.' };
    const how = (now.mood !== was.mood ? TURNS : STAYS)[now.mood] || now.moodWord + '.';
    const gap = now.dist - was.dist;
    const moved = gap < 0 ? ' It comes closer: ' + plural(now.dist, 'pace') + '.' : gap > 0 ? ' It moves off: ' + plural(now.dist, 'pace') + '.' : '';
    return lead + how + moved;
  }
  function stepTo(c) {
    const s = G.state.scholar;
    if (!c) return false;
    // The step is re-read from where you stand now (the screen may be stale).
    if (cheb(c.x, c.y, s.mx ?? 4, s.my ?? 4) !== 1) return false;
    return !!G.microMove(c.x, c.y);
  }
  // Walk an arc step by step; it stops the moment the animal pays you more
  // attention (crosses into watching, or runs), or goes, or a fight starts:
  // you choose again from there, as on the grid.
  function walkArc(path) {
    const s = G.state.scholar;
    let n = 0;
    for (const [x, y] of path || []) {
      const a = s.animal;
      const was = a ? a.aware || 0 : 0, ran = a && a.pstate;
      if (!stepTo({ x, y })) break;
      n++;
      if (G.inCombat && G.inCombat()) return { ok: n > 0, steps: n, stop: 'fight' };
      const b = s.animal;
      if (!b) return { ok: true, steps: n, stop: 'gone' };
      if ((was < 0.5 && (b.aware || 0) >= 0.5) || (b.pstate === 'bolt' && ran !== 'bolt')) return { ok: true, steps: n, stop: 'seen' };
    }
    return { ok: n > 0, steps: n, stop: n === (path || []).length ? 'done' : 'blocked' };
  }
  function findChoice(id) { return (G.fieldChoices() || []).find(c => c.id === id) || null; }
  G.fieldDo = function (id) {
    id = String(id || '');
    if (busy()) return { ok: false, why: 'not now' };
    const ch = findChoice(id);
    if (!ch) return { ok: false, why: 'not offered' };
    if (ch.ok === false) return { ok: false, why: ch.promise };
    const [head, rest, slot, also] = id.split(':');
    const xy = (rest || '').split(',').map(Number);
    try {
      switch (head) {
        case 'strike': return { ok: G.huntAnimal() != null, ran: 'huntAnimal' };
        case 'creep': return { ok: G.stalkAnimal() != null, ran: 'stalkAnimal' };
        case 'walk': case 'chase': case 'back':
          return { ok: stepTo(ch.to), ran: 'microMove' };
        case 'downwind': case 'cutoff': return Object.assign(walkArc(ch.path), { ran: 'microMove' });
        case 'hold': return { ok: !!G.fieldHoldStill(), ran: 'animalTurn' };
        case 'calm': return { ok: G.useAbility('animal_ken', 'calm_beast') !== false, ran: 'useAbility' };
        case 'ready': {
          const it = G.state.scholar.inventory[+rest];
          const want = it && it.itemId;
          G.equip(+rest, slot || 'weapon');
          const worn = (G.state.scholar.equipped || {})[slot || 'weapon'];
          const on = !!(want && worn && worn.itemId === want);
          // readied behind a blade in hand: the blade goes to the pack
          if (on && also === 'stow' && (G.state.scholar.equipped || {}).melee) G.unequip('melee');
          return { ok: on && handNow() === want, ran: 'equip' };
        }
        case 'unready': { G.unequip(rest); return { ok: true, ran: 'unequip' }; }
        case 'snare': return { ok: G.setTrap('snare') != null, ran: 'setTrap' };
        case 'cast':
          if (!G.areaPrepare(xy[0], xy[1]) || G.inCombat()) return { ok: false, why: 'could not reach the water' };
          return { ok: G.fish() != null, ran: 'fish' };
        case 'twist': return twistLine();
        case 'net':
          if (!G.areaPrepare(xy[0], xy[1]) || G.inCombat()) return { ok: false, why: 'could not reach the water' };
          return { ok: G.setNet() != null, ran: 'setNet' };
        case 'patch':
          if (!G.areaPrepare(xy[0], xy[1]) || G.inCombat()) return { ok: false, why: !G.inCombat() && G.areaNoWay && G.areaNoWay() ? 'no way through to the patch from this side' : 'could not reach the patch' };
          return { ok: G.cellInteract(xy[0], xy[1]) != null, ran: 'cellInteract' };
        case 'work': return workGround(+rest);
        case 'known': return workGround(+rest, true);
        case 'look':
          if (!G.areaPrepare(xy[0], xy[1]) || G.inCombat()) return { ok: false, why: 'could not reach it' };
          G.examineCell(xy[0], xy[1]);
          return { ok: true, ran: 'examineCell' };
        case 'kill': {
          const k = rest === 'take' ? G.killTake() : rest === 'drop' ? G.killPutDown() : G.killTell(rest === 'tell');
          return { ok: k.ok, ran: 'kill:' + rest, line: k.line };
        }
        case 'dress': G.cleanCarcass(+rest); return { ok: true, ran: 'cleanCarcass' };
      }
    } catch (e) { warn('do ' + id, e); return { ok: false, why: 'error' }; }
    return { ok: false, why: 'unknown' };
  };
})();
