// @ontology
// system: fight-choices
// description: The fight as choices, built from the real tbfight (ledger C11;
//   docs/ONE-GAME.md). Steve 2026-12-16: "I like the place scene, but we need
//   to find a way to give that scene the same amount of character and
//   strategy as the old grid fights have." The engine keeps its squares,
//   turn shape (steps plus one action), telegraphs, signature hooks, party
//   AI and numbers. This module only reads that state and offers it as named
//   choices, each saying what it does before it is pressed, then walks the
//   chosen intent on the real squares through the engine's own verbs
//   (tbPlayerMove walks tile by tile, and the beam answers each step).
//   Intent vocabulary (generic; every monster gets the same words):
//     clear   - out of the attack that lands before your next turn (only once
//               that attack has been survived: "If you don't know, it doesn't show.")
//     cover   - to a square it cannot see (line of sight, canSee)
//     close   - into your weapon's reach of it
//     back    - as far from it as your steps allow
//     side    - sideways off the line between you and it (left or right)
//     behind  - beside it, on the far side from where it is aiming
//     together- beside an ally
//   An act that could take several (whom, what to say, where) is one choice
//   per aim, sharing a fold: the screen draws them as one row that asks.
//   Asks (free): one of the party gets somebody clear, draws it off, stands
//   fast or gets behind it (party-formal.js orderOffers), at most two.
//   Actions: strike/shoot each target in reach, swap weapon (free), the
//   engine's verbs (study, shout, offer food, eat, flip, well, scream, talk,
//   rally, war cry), food-priced abilities, signature counters, hold, end
//   turn, and the priced escape.
// provides:
//   - Game.fightChoices() -> {mine, fight, round, moveLeft, acted, blocked:{move?, strike?}, choices:[{id, group, label, promise, risky, steps, dest, cost, check, counter?, fold?, who?, about?, head?}], ground:[the same: every other spot a leap could end on], scene}
//   - Game.fightChoose(id) -> {ok, why}: runs the choice through the engine's own verb
//   - Game.fightScene() -> {bleeding:[{key, ends, text}], foes:[...], allies:[...], you, signs:[text]}: what the place scene draws (the tell: phase, line, sound; the signature's pinned signs)
//   - Game.fightClearSquare(m, tg, x, y, path) -> true | false | null: would this square be out of tg if it lands before your next turn (null: not dodgeable by moving)
//   - Game.fightEscapePlan(mode) -> {ok, why, mode, blows, caught, lost, outrun, take, clear}: the priced escape, no side effects
//   - Game.fightEscape(mode) -> {ok, clear, caught}: runs it
//   - Game.fightSigActions() -> [{key, label, hint, call}]: the signature counter buttons as data
//   - Game.fightInPlace() -> true when the place scene plays this fight as choices (its family has passed strategy parity, Haven's raids too: fight-parity.js --cohort raid); the play-loop screen and the play-loop sim policy share this one rule
//   - Game.fightFamilies: the monster families played as choices (1-5 the waves, 6 titans and campaign pieces)
// rules:
//   - real_state: every choice is computed from the live tbfight, the map's own findPath/tbTerrainCost and the engine's pattern geometry; nothing is rolled to make a choice
//   - shown_before_commit: each choice states its promise (steps, where it ends, what it costs) before it is pressed
//   - earned_danger: an attack is named, and "clear" is offered, only once that monster's attack is known (encTelegraphKnown); before that, moves state movement facts only
//   - same_turn_shape: a move spends steps (tbPlayerMove), an action spends the action; the engine ends the turn as it always has
//   - bleeding_shown: who of yours is bleeding stays on the card while it lasts, and says when it is all they have; within reach the wound can be held (game.js tbHoldWound), and 'Beside X' goes to them first
//   - pack_in_a_fight: every usable thing in the pack (game.js isUsable: first-aid kits, sutures, medicine, healing items) is a choice, folded under 'Use from your pack', run through useItem, which spends the action as the classic pack did (code: act:use)
//   - refused_not_offered: a signature verb the engine refuses without spending anything (its own line says why) is not offered again while the fight stands as it did (the same people in it, the same pack); once someone comes or goes or the pack changes it is offered again, as the grid's button was (the influencer's followers arrive after you first tried). A verb the engine takes (returns true) is taken, even when it changes nothing (reading your notes) (code: refusalStamp)
//   - known_counter: once a monster's trick is known (found, or its carcass read: codex 'slain'), the choice that performs it says so ("What you know works on it: ..."); unknown, nothing is marked
//   - sig_signs: the signature's pinned lines (the grid's sig-strip: ratings, a trial's charge, what is pointed at) are on the card as scene.signs, after whom a pack is set on while they stand apart (code: packSign)
//   - health_earned: a foe's health bar shows once its attack has been survived (known); before that the scene says how it looks in words (unhurt, hurt, badly hurt, staggering, nearly down), never a number
//   - system_staged: what the System reads into a fight grows with integrationStage, as the classic combat strip's did (app.js hudStage), and only of a foe you know ("If you don't know, it doesn't show."): stage 2 its exact health and the odds of its next move (tbMoveOddsList, empty once every pattern is learned), stage 3 also the damage of the blow it is winding up and the codex's trick for it (mdef.counter.trick, hint) as scene.intel; below stage 2 nothing (code: systemRead)
//   - every_aim: every target, spot and thing to say the engine allows is a choice or in ground; the list is never cut (scripts/godpath/test-fight-every-aim.js)
//   - told_apart: two of one name are told apart by where they stand, in steps from you, and how hurt they look; nothing else
//   - priced_escape: running is priced by what you carry: laden speed against its speed (only a faster chaser runs you down; one as fast tires, as the grid's chase does), a free blow from anything within reach (never rolled: at its hardest with its attack already up, at its lightest with nothing raised; the card says which, and when it would finish you), cover breaks off a sight hunter and water a scent hunter (mdef.scentHunter), one with no way for its whole body to within its longest reach of you cannot catch you and one that catches you stands only where it could have walked (comesTo), dropping the pack clears you but loses what it held; a fled fight is met (wavesFaced), not beaten; only the arena and noFlee are sealed: a fight at or beside Haven can be left, the promise says what stays (Game.havenLeaveNote), and the village meets it (Game.havenLeftBehind)
//   - leave_said: what getting clear ends is in the promise: a march's assault, and who of the finale's crew is still to face (titans.js assaultLeaveNote, finaleStillToFace); the Table's trial, lost (table-feared.js tableTrialResume of a fled fight) (code: escapeChoices)
// consumes:
//   - Game.tbfight, tbFighter, tbIsPlayerTurn, tbPlayerMove, tbPlayerStrike, tbPlayerWait, tbAfterPlayerAction, tbSwapWeapon, weaponChoices, equippedWeapon, ammoCount, tbShotCover
//   - Game.findPath, tbTerrainCost, fighterDistTo, fighterTiles, tbPatternCells, tbLungePath, tbMothArcCells, tbBeamCells, canSee, encConfig, encTelegraphKnown, encAttackName, encSubject, tbMonsterReach, tbBlowGap
//   - Game.activatableAbilities, combatBarAbilityActions, abilityTargetChoices, useAbility, sig*CombatButtons, sigCombatAct
//   - Game.isUsable, useItem, itemDisplayName (the pack's Use in a fight)
//   - Game.playerSpeed, packWeight, packCapacity, tbDamage, tbEnd, tileAt, monsterDisplayName
//   - Game.counterIsLead, urIs, isTitan, playerAtHaven, havenFightOpen, havenLeaveNote, markLeftHaven, state.monsterCounters, state.codex.monsters (what you know of it)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => { try { console.warn('[fightChoices] ' + where, e); } catch (e2) { /* no console */ } };
  const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  const K = (x, y) => x + ',' + y;

  // ---------- reading the fight ----------
  function read() {
    const f = G.tbfight;
    if (!f || f.over) return null;
    const p = G.tbFighter('p');
    if (!p) return null;
    const foes = f.fighters.filter(x => (x.kind === 'monster' || x.kind === 'hostile') && x.alive && !x.fled);
    const allies = f.fighters.filter(x => (x.kind === 'villager' || x.kind === 'ally') && x.alive && !x.fled && x.key !== 'p');
    // Two of one name in one fight are told apart, from here on in every line
    // and row that names them (havenLife.js tellApart). Nobody else changes.
    const named = allies.filter(x => x.villagerId), dup = named.filter(x => named.some(o => o !== x && o.name === x.name));
    if (dup.length && G.tellApart) { const nm = G.tellApart(dup.map(x => x.villagerId)); for (const x of dup) x.name = nm[x.villagerId] || x.name; }
    const knelt = f.fighters.filter(x => x.kind === 'kneeling' && x.alive); // gave up (party.js tbKneel): out of it, and still here
    return { f, p, foes, allies, knelt, ground: [] };
  }
  // Inside a sentence: a beast's name goes small, a person's stays theirs.
  function nameOf(m) {
    try {
      const mid = m.mdef ? m.mdef.id : m.monsterId;
      // What another beast brings along (a follower, an eye-head) is no species
      // of the codex: it goes by what it was brought as.
      const listed = mid && (G.data.monsters || []).some(x => x.id === mid);
      const n = (G.monsterDisplayName && (listed || !m.name)) ? G.monsterDisplayName(mid) : m.name;
      return String(n || m.name || 'it').replace(/\.+$/, '');
    } catch (e) { warn('name', e); return m.name || 'it'; }
  }
  function known(m) {
    // A raised weapon is seen, not learned: the stranger's beam points down
    // its lane at you (alienPlayers.js apMaybeBeamAttack, telegraph.seen).
    if (m && m.telegraph && m.telegraph.seen) return true;
    try { return !!(G.encTelegraphKnown && G.encTelegraphKnown(m)); } catch (e) { warn('known', e); return false; }
  }
  function weapon() {
    try { return G.equippedWeapon() || { range: 1, name: 'your hands' }; } catch (e) { warn('weapon', e); return { range: 1, name: 'your hands' }; }
  }
  // WHO AND WHERE (2026-12-25). A choice that can be aimed at several things
  // is one row on the phone and opens as "which?" (playloop-fight.js); each
  // aim is still its own choice here, and carries what that panel says:
  //   fold {key, label, promise, title}: the row they share and its question
  //   who / about / head: the aim's own name, what shows of it, its heading
  // Every aim the engine allows is a choice: nothing is cut off the end.
  // Where it stands is told in steps from you, the one thing no two share.
  function whereFrom(p, x, y) {
    const dx = x - p.mx, dy = y - p.my;
    return [dy && `${Math.abs(dy)} ${dy < 0 ? 'north' : 'south'}`, dx && `${Math.abs(dx)} ${dx < 0 ? 'west' : 'east'}`].filter(Boolean).join(', ') || 'where you stand';
  }
  function person(R, key) { return R.allies.find(a => a.key === key) || R.foes.find(m => m.key === key) || (key === 'p' ? R.p : null); }
  function callOf(R, x) { return x === R.p ? 'yourself' : x.kind === 'monster' || x.kind === 'hostile' ? nameOf(x) : x.name; }
  // Two of one name in this fight cannot be told apart by it: the name then
  // says where that one stands.
  function pointAt(R, x) {
    const n = callOf(R, x), twin = R.foes.concat(R.allies).some(o => o !== x && callOf(R, o) === n);
    return twin ? `${n} (${whereFrom(R.p, x.mx, x.my)})` : n;
  }
  // In the middle of a line: a beast's name goes small, a person's stays a name.
  function inLine(R, x) { const n = pointAt(R, x); return x.kind === 'monster' ? n.toLowerCase() : n; }
  function aboutOf(R, x) {
    const look = `Looks ${lookOf(frac(x))}.`;
    return x === R.p ? look : `${cap(whereFrom(R.p, x.mx, x.my))}. ${look}`;
  }
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function aim(R, x, fold) { return { fold, who: cap(callOf(R, x)), about: aboutOf(R, x) }; }
  function canStrikeWith(w) {
    try { return !(w && w.ammo && G.ammoCount && G.ammoCount(w.ammo) < 1); } catch (e) { warn('ammo', e); return true; }
  }
  // The squares this turn's steps reach, priced exactly as tbPlayerMove
  // prices them (findPath, then the terrain cost of every tile on it).
  function reachable(R) {
    const out = [];
    const { f, p } = R;
    if (!(p.moveLeft > 0)) return out;
    const gmax = G.tbGridMax();
    const taken = new Set();
    for (const o of f.fighters) {
      if (!o.alive || o.fled || o.key === 'p') continue;
      let tiles = [[o.mx, o.my]];
      try { tiles = G.fighterTiles(o); } catch (e) { warn('tiles', e); }
      for (const [tx, ty] of tiles) taken.add(K(tx, ty));
    }
    for (let y = 0; y <= gmax; y++) for (let x = 0; x <= gmax; x++) {
      if (x === p.mx && y === p.my) continue;
      if (cheb(x, y, p.mx, p.my) > p.moveLeft) continue;
      if (taken.has(K(x, y))) continue;
      let path = null;
      try { path = G.findPath(p.mx, p.my, x, y); } catch (e) { warn('path', e); }
      if (!path || !path.length) continue;
      let cost = 0;
      for (const [tx, ty] of path) cost += G.tbTerrainCost(tx, ty);
      if (cost > p.moveLeft) continue;
      if (isDoor(x, y)) continue; // a door ends the fight: that is the escape's business
      out.push({ x, y, path, cost, steps: path.length });
    }
    return out;
  }
  // THE WAY ROUND (stuck fight 2026-12-22): walking steps from every square
  // to the nearest open square within `range` of m, by findPath's own moves
  // (8-dir, blocked terrain refused, no corner-cutting; fighters on the way
  // are walked round as findPath ignores them). Squares other fighters
  // stand on are not ends. A foe across water is many steps away though
  // its straight distance barely moves; this is the walk.
  function routeSteps(R, m, range) {
    const out = new Map();
    try {
      const gmax = G.tbGridMax();
      const detail = G.genDetail(G.map.px, G.map.py);
      const solid = (x, y) => {
        if (x < 0 || y < 0 || x > gmax || y > gmax) return true;
        try { if (G.cellProps(detail[y] && detail[y][x]).blocks) return true; } catch (e) { warn('route props', e); return true; }
        try { if (G.tbShutGround && G.tbShutGround(x, y)) return true; } catch (e) { warn('route wall', e); }
        return false;
      };
      const taken = new Set();
      for (const o of R.f.fighters) {
        if (!o.alive || o.fled || o.key === 'p') continue;
        let tiles = [[o.mx, o.my]];
        try { tiles = G.fighterTiles(o); } catch (e) { warn('route tiles', e); }
        for (const [tx, ty] of tiles) taken.add(K(tx, ty));
      }
      const queue = [];
      for (let y = 0; y <= gmax; y++) for (let x = 0; x <= gmax; x++) {
        if (solid(x, y) || taken.has(K(x, y)) || G.fighterDistTo(m, x, y) > range) continue;
        out.set(K(x, y), 0); queue.push([x, y]);
      }
      for (let qi = 0; qi < queue.length; qi++) {
        const [x, y] = queue[qi];
        const d = out.get(K(x, y));
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx, ny = y + dy;
          if (out.has(K(nx, ny)) || solid(nx, ny)) continue;
          if (dx && dy && (solid(nx, y) || solid(x, ny))) continue;
          out.set(K(nx, ny), d + 1); queue.push([nx, ny]);
        }
      }
    } catch (e) { warn('route', e); }
    return out;
  }
  function isDoor(x, y) {
    try { const d = G.genDetail(G.map.px, G.map.py); return (d[y] && d[y][x]) === 'door'; } catch (e) { warn('door', e); return false; }
  }

  // ---------- will it land, and where ----------
  function sweeping(tg) {
    const pat = (tg && tg.pattern) || {};
    return !!(pat.sweep && (pat.type === 'beam' || pat.type === 'line'));
  }
  // Does m's pending attack land on its next turn, before yours comes back?
  function landsNext(m) {
    const tg = m && m.telegraph;
    if (!tg) return false;
    if (sweeping(tg)) return (tg.firing || 0) > 0; // the ignition beat burns nothing
    return (tg.turnsLeft || 0) <= 1;
  }
  function rotate(angle, mx, my, tx, ty, budget) {
    const want = Math.atan2(ty - my, tx - mx);
    let d = want - angle;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return angle + Math.max(-budget, Math.min(budget, d));
  }
  // fightClearSquare(m, tg, x, y, path): if tg lands before your next turn,
  // does it miss the square (x, y) you walked to by path? true = misses,
  // false = hits, null = moving cannot dodge it (direct, lock-on, re-aimed
  // at someone you cannot account for). Uses the engine's own geometry.
  function clearSquare(m, tg, x, y, path) {
    try {
      if (!m || !tg) return true;
      const R = read();
      const pat = tg.pattern || {};
      const ptype = pat.type;
      const rcfg = (G.encConfig && G.encConfig(m)) || {};
      const allies = R ? R.allies : [];
      if (sweeping(tg)) {
        if (!((tg.firing || 0) > 0)) return true;
        // The beam turns toward its target on every step you take and every
        // action, then once more on its own turn, and burns its lane then.
        if ((tg.aimKey || 'p') !== 'p' || allies.length) return null;
        const budget = pat.sweepRate || 0.65;
        let a = typeof tg.angle === 'number' ? tg.angle
          : Math.atan2(((tg.aim ? tg.aim.y : m.my) - m.my), ((tg.aim ? tg.aim.x : m.mx) - m.mx));
        for (const [sx, sy] of (path || [])) a = rotate(a, m.mx, m.my, sx, sy, budget);
        // Up to two ticks at the square (your action, then ending the turn),
        // then the monster's own; how many depends on what you do next, so
        // the square must stay out of the lane after one, two or three.
        for (let k = 1; k <= 3; k++) {
          a = rotate(a, m.mx, m.my, x, y, budget);
          const r = G.tbBeamCells(m.mx, m.my, m.mx + Math.cos(a) * 12, m.my + Math.sin(a) * 12, tg.dir);
          if (r.cells.some(c => c.cx === x && c.cy === y)) return false;
        }
        return true;
      }
      if (tg.kind === 'direct') return null;
      // A stranger's marked ground stays where it was marked, whoever it was
      // meant for (minds.js); a name read aloud is only that person's.
      if (tg.seen && /^ap(Net|Warrant|Heavy)$/.test(tg.kind || '')) {
        if (tg.only && tg.only !== 'p') return true;
        return !(tg.cells || []).some(c => c.cx === x && c.cy === y);
      }
      const aimed = tg.aimKey || 'p';
      if (aimed !== 'p' && tg.kind !== 'squares' && tg.kind !== 'line') return null;
      // The mirror stag loses you when it cannot see you at the charge.
      if (G.stagIs && G.stagIs(m) && (tg.kind === 'squares' || tg.kind === 'line') && aimed === 'p' && !G.canSee(m.mx, m.my, x, y)) return true;
      let cells = tg.cells || [];
      if (G.pzIs && G.pzIs(m) && tg.unavoidable) {
        if (allies.length) return null;
        return !G.canSee(m.mx, m.my, x, y);
      }
      if (tg.kind === 'squares') {
        if (ptype === 'lockon') return null;
        if (ptype !== 'beam' && ptype !== 'line' && ptype !== 'patches' && !rcfg.commitCharge && !tg.commitCells) {
          // Re-aimed at the nearest of you at the resolve: with allies near,
          // that may not be you, so nothing is promised.
          // A burst spreads from its own body, whoever it is meant for.
          if (allies.length && ptype !== 'burst') return null;
          cells = G.tbPatternCells(m, pat, x, y);
        }
      }
      if (ptype === 'lunge') cells = G.tbLungePath(m, pat, tg.aim).cells;
      if (G.mothIs && G.mothIs(m) && G.tbMothArcCells) cells = G.tbMothArcCells(m, cells);
      return !cells.some(c => c.cx === x && c.cy === y);
    } catch (e) { warn('clearSquare', e); return null; }
  }

  // WHOM IT GOES FOR (w14 2026-12-26), when somebody is beside you: a known blow
  // held on one person, or one that takes whoever is nearest as it lands. By the
  // engine's own rule (tbMonsterTurn's resolve, combat.nearestEnemy) on the board
  // as it is now, so it follows every step. null: it marked its ground, rings
  // itself, sweeps, or is not yet known: nothing is claimed about anybody.
  function goesFor(R, m) {
    const tg = m.telegraph;
    if (!tg || tg.seen || !R.allies.length || !known(m) || sweeping(tg) || tg.unavoidable) return null;
    const type = (tg.pattern || {}).type, near = () => (S.combat.nearestEnemy(R.f.fighters, m) || {}).f;
    let o = null, closest = false;
    if (tg.kind === 'direct') o = G.tbFighter(tg.targetKey);
    else if (tg.kind === 'squares' && type === 'lockon') { o = G.tbFighter(tg.aimKey); if (!o || !o.alive || o.fled) o = near(); }
    else if (tg.kind === 'squares' && type === 'single' && !tg.commitCells && !((G.encConfig && G.encConfig(m)) || {}).commitCharge) { o = near(); closest = true; }
    if (!o || !o.alive || o.fled) return null;
    const short = x => { const n = String(x.name || ''); return /^(A|An) /.test(n) ? n[0].toLowerCase() + n.slice(1).split(',')[0] : n.split(' ')[0]; };
    const twin = R.allies.some(x => x !== o && short(x) === short(o));
    return { key: o.key, closest, who: o === R.p ? 'you' : short(o) + (twin ? ` (${whereFrom(R.p, o.mx, o.my)})` : '') };
  }

  // WHERE IT LANDS, AS THE BOARD STANDS (w8 2026-12-27, the lead's order): clearSquare
  // answers "does it miss" for a square you might step to, and with company it
  // promises nothing for a blow re-aimed at the nearest as it lands. Where you stand
  // now the nearest is known (goesFor, the engine's own rule): the blow lands on its
  // squares, and those can be yours. The belltoad's Lunge named you as the nearest
  // and never said it lands where you stand.
  function hereNow(m, tg, p, goes) {
    const c = clearSquare(m, tg, p.mx, p.my, []);
    if (c !== null) return c === false;
    if (!goes || !goes.closest) return null;
    const o = G.tbFighter(goes.key);
    if (!o) return null;
    return G.tbPatternCells(m, tg.pattern || {}, o.mx, o.my).some(q => q.cx === p.mx && q.cy === p.my);
  }

  // ---------- movement intents ----------
  function wantLabel(n) { return n === 1 ? '1 step' : n + ' steps'; }
  function sideOf(m, p, c) {
    // + = to your right as you face it
    const vx = m.mx - p.mx, vy = m.my - p.my;
    return Math.sign(vx * (c.y - p.my) - vy * (c.x - p.mx));
  }
  function offLine(m, p, c) {
    const vx = m.mx - p.mx, vy = m.my - p.my;
    const L = Math.hypot(vx, vy) || 1;
    return Math.abs(vx * (c.y - p.my) - vy * (c.x - p.mx)) / L;
  }
  function primaryFoe(R) {
    const tele = R.foes.filter(m => m.telegraph);
    const pool = tele.length ? tele : R.foes;
    return pool.slice().sort((a, b) => G.fighterDistTo(a, R.p.mx, R.p.my) - G.fighterDistTo(b, R.p.mx, R.p.my))[0] || null;
  }
  function moveChoices(R, sq) {
    const out = [];
    const { p, foes, allies } = R;
    if (!sq.length || !foes.length) return out;
    const w = weapon();
    const range = w.range || 1;
    const fewest = (list, score) => list.slice().sort((a, b) => (score ? score(a) - score(b) : 0) || (a.cost - b.cost) || (a.y - b.y) || (a.x - b.x))[0];
    const distTo = (m, c) => G.fighterDistTo(m, c.x, c.y);
    const minDist = (c) => Math.min(...foes.map(m => distTo(m, c)));
    const inReach = (c) => foes.some(m => distTo(m, c) <= range);
    // CLEAR: only for an attack you have survived, landing before your turn.
    const landing = foes.filter(m => landsNext(m));
    const dodgeable = landing.filter(m => known(m));
    if (dodgeable.length) {
      const hereSafe = dodgeable.map(m => clearSquare(m, m.telegraph, p.mx, p.my, []));
      const safe = sq.filter(c => dodgeable.every(m => clearSquare(m, m.telegraph, c.x, c.y, c.path) === true));
      const verdicts = dodgeable.map(m => ({ m, here: clearSquare(m, m.telegraph, p.mx, p.my, []) }));
      const anyNull = verdicts.some(v => v.here === null);
      if (!anyNull && hereSafe.some(v => v === false) && safe.length) {
        // Fewest steps; among those, keep within reach if you can.
        const c = fewest(safe, c2 => (inReach(c2) ? 0 : 0.5));
        const names = dodgeable.map(m => G.encAttackName ? G.encAttackName(m, m.telegraph.attackName) : 'its attack');
        const what = names[0] === 'the attack' ? 'its attack' : names[0];
        out.push({ id: 'move:clear', group: 'move', label: `Out of ${what}`, promise: `${wantLabel(c.steps)}. ${inReach(c) ? 'A blow before your turn misses you. Still within reach.' : 'If it lands before your turn, it misses you.'}`,
          steps: c.steps, dest: [c.x, c.y], check: { kind: 'clear', keys: dodgeable.map(m => m.key) } });
      }
    }
    // COVER: a square no foe can see.
    const sees = (m, c) => { try { return G.canSee(m.mx, m.my, c.x, c.y); } catch (e) { warn('canSee', e); return true; } };
    const seenNow = foes.some(m => sees(m, { x: p.mx, y: p.my }));
    if (seenNow) {
      const hid = sq.filter(c => foes.every(m => !sees(m, c)));
      if (hid.length) {
        const c = fewest(hid);
        out.push({ id: 'move:cover', group: 'move', label: foes.length > 1 ? 'Into cover from them all' : 'Into cover', promise: `${wantLabel(c.steps)}. It cannot see you there.`,
          steps: c.steps, dest: [c.x, c.y], check: { kind: 'cover', keys: foes.map(m => m.key) } });
      }
    }
    const m0 = primaryFoe(R);
    // CLOSE: into your weapon's reach of each foe, the nearest first.
    const near = foes.slice().sort((a, b) => G.fighterDistTo(a, p.mx, p.my) - G.fighterDistTo(b, p.mx, p.my));
    const closer = { key: 'move:close', label: 'Close in on one of them', promise: 'You choose which.', title: 'Close in on which?' };
    for (const m of near) {
      if (G.fighterDistTo(m, p.mx, p.my) <= range) continue;
      const ok = sq.filter(c => distTo(m, c) <= range);
      const nm = foes.length > 1 ? ' ' + inLine(R, m) : '';
      const n0 = out.length;
      if (ok.length) {
        const c = fewest(ok);
        out.push({ id: 'move:close:' + m.key, group: 'move', label: `Close in${nm ? ' on' + nm : ''}`, promise: `${wantLabel(c.steps)}. Ends within your reach of it.`,
          steps: c.steps, dest: [c.x, c.y], check: { kind: 'close', key: m.key, range } });
      } else {
        const c = fewest(sq, c2 => distTo(m, c2) * 10);
        // THE WAY ROUND (stuck fight 2026-12-22, seed 9641): the square
        // nearest as the crow flies can be the bank of water between you,
        // and from the bank no square is nearer: the card offered Back off
        // alone and the fight stood still. When the nearest-looking square
        // is not on the shortest walk to it, the choice is the first steps
        // of that walk. On open ground they are the same square.
        const route = routeSteps(R, m, range);
        const now = route.get(K(p.mx, p.my));
        const on = sq.filter(c2 => route.has(K(c2.x, c2.y)));
        const r = on.length ? fewest(on, c2 => route.get(K(c2.x, c2.y)) * 10) : null;
        const walkBetter = r && now !== undefined && route.get(K(r.x, r.y)) < now &&
          !(c && route.get(K(c.x, c.y)) === route.get(K(r.x, r.y)) && distTo(m, c) < G.fighterDistTo(m, p.mx, p.my));
        if (walkBetter) {
          const left = route.get(K(r.x, r.y));
          out.push({ id: 'move:close:' + m.key, group: 'move', label: `The way round${nm ? ' to' + nm : ''}`, promise: `${wantLabel(r.steps)}. Then ${wantLabel(left)} more to reach it.`,
            steps: r.steps, dest: [r.x, r.y], check: { kind: 'route', key: m.key, range, d: left } });
        } else if (c && distTo(m, c) < G.fighterDistTo(m, p.mx, p.my)) {
          out.push({ id: 'move:close:' + m.key, group: 'move', label: `Toward it${nm ? ' (' + nm.trim() + ')' : ''}`, promise: `${wantLabel(c.steps)}. Ends ${distTo(m, c)} squares from it.`,
            steps: c.steps, dest: [c.x, c.y], check: { kind: 'dist', key: m.key, d: distTo(m, c) } });
        }
      }
      const last = out[n0];
      if (last) Object.assign(last, aim(R, m, closer), { about: `${cap(whereFrom(p, m.mx, m.my))}. ${last.promise}` });
    }
    // BACK: as far as the steps allow from the nearest of them.
    const here = minDist({ x: p.mx, y: p.my });
    const far = fewest(sq, c => -minDist(c) * 10);
    if (far && minDist(far) > here) {
      out.push({ id: 'move:back', group: 'move', label: 'Back off', promise: foes.every(m => distTo(m, far) > blowReach(m)) && foes.some(m => G.fighterDistTo(m, p.mx, p.my) <= blowReach(m)) ? `${wantLabel(far.steps)}. ${minDist(far)} squares off, out of ${foes.length > 1 ? 'their' : 'its'} reach: no free blow if you run.` : `${wantLabel(far.steps)}. Ends ${minDist(far)} squares from ${foes.length > 1 ? 'the nearest' : 'it'}.`,
        steps: far.steps, dest: [far.x, far.y], check: { kind: 'mindist', d: minDist(far), outOfReach: foes.every(m => distTo(m, far) > blowReach(m)) } });
    }
    // SIDE: off the line between you and it, keeping about the same distance.
    if (m0) {
      const d0 = G.fighterDistTo(m0, p.mx, p.my);
      for (const side of [1, -1]) {
        const ok = sq.filter(c => sideOf(m0, p, c) === side && Math.abs(distTo(m0, c) - d0) <= 1 && offLine(m0, p, c) >= 1);
        if (!ok.length) continue;
        const c = fewest(ok, c2 => -offLine(m0, p, c2) * 2);
        out.push({ id: 'move:side:' + (side > 0 ? 'right' : 'left'), group: 'move', label: `Sideways, ${side > 0 ? 'right' : 'left'}`, promise: `${wantLabel(c.steps)}. Off the line between you and it, ${distTo(m0, c)} squares away.`,
          steps: c.steps, dest: [c.x, c.y], check: { kind: 'side', key: m0.key, d: distTo(m0, c) } });
      }
      // BEHIND: beside it, on the far side from where it is aiming.
      const aim = m0.telegraph && m0.telegraph.aim;
      if (aim) {
        const look = S.combat.facingFrom(m0, aim.x, aim.y);
        const ok = sq.filter(c => distTo(m0, c) === 1 && S.combat.sideOfBody(m0, c.x, c.y, look.x, look.y) === 'behind');
        if (ok.length) {
          const c = fewest(ok);
          out.push({ id: 'move:behind', group: 'move', label: 'Get behind it', promise: `${wantLabel(c.steps)}. Beside it, on the side away from where it is looking.`,
            steps: c.steps, dest: [c.x, c.y], check: { kind: 'behind', key: m0.key } });
        }
      }
    }
    // TOGETHER: beside the most hurt ally.
    if (allies.length) {
      // Whoever is bleeding their last comes first: beside them it can be held.
      const last = o => { const b = G.bleedOf ? G.bleedOf(o) : null; return b && b.ends ? 1 : 0; };
      const a = allies.slice().sort((x, y) => (last(y) - last(x)) || (x.hp / (x.maxHp || 1)) - (y.hp / (y.maxHp || 1)))[0];
      if (cheb(a.mx, a.my, p.mx, p.my) > 1) {
        const ok = sq.filter(c => cheb(c.x, c.y, a.mx, a.my) <= 1);
        if (ok.length) {
          const c = fewest(ok);
          out.push({ id: 'move:together', group: 'move', label: `Beside ${a.name}`, promise: `${wantLabel(c.steps)}. Ends right next to them.`,
            steps: c.steps, dest: [c.x, c.y], check: { kind: 'together', key: a.key, bleeds: !!last(a), apart: packOn(R) === p } }); // apart: it answers the pack's sign
        }
      }
    }
    // THE CUTTING-ROOM FLOOR (sigW5.js, the Editor): what it cut lies on a
    // marked square and is taken back only from beside it (tbEdRetrieve). The
    // grid drew the square; the card walks you to it.
    const fl = R.f.edFloor;
    if (fl && (R.f.edFloorItems || []).length && cheb(fl.x, fl.y, p.mx, p.my) > 1) {
      const ok = sq.filter(c => cheb(c.x, c.y, fl.x, fl.y) <= 1);
      if (ok.length) {
        const c = fewest(ok);
        out.push({ id: 'move:floor', group: 'move', label: 'To the cutting-room floor', promise: `${wantLabel(c.steps)}. Beside what it cut: from there you can take it back.`,
          steps: c.steps, dest: [c.x, c.y], check: { kind: 'beside', x: fl.x, y: fl.y } });
      } else {
        // Too far for this turn's steps: as near as they go.
        const c = fewest(sq, c2 => cheb(c2.x, c2.y, fl.x, fl.y) * 10);
        const d = c && cheb(c.x, c.y, fl.x, fl.y);
        if (c && d < cheb(fl.x, fl.y, p.mx, p.my)) out.push({ id: 'move:floor', group: 'move', label: 'Toward the cutting-room floor', promise: `${wantLabel(c.steps)}. Ends ${d} squares from what it cut.`,
          steps: c.steps, dest: [c.x, c.y], check: { kind: 'near', x: fl.x, y: fl.y, d } });
      }
    }
    return out;
  }

  // THE PACK'S SIGN (w14 2026-12-26, the lead's order): the warning is said once and
  // other lines cover it, so while the pack is set on whoever stands apart the card
  // says so. Read off the board: a step that brings them back together ends it.
  function packOn(R) {
    const o = G.tbIsolatedFighter ? G.tbIsolatedFighter() : null;
    return o && R.f.fighters.some(m => m.kind === 'monster' && m.alive && !m.fled && m.packFocusKey === o.key) ? o : null;
  }
  function packSign(R) {
    const o = packOn(R);
    if (!o) return [];
    const short = x => { const n = String(x.name || ''); return /^(A|An) /.test(n) ? n[0].toLowerCase() + n.slice(1).split(',')[0] : n.split(' ')[0]; };
    const twin = R.allies.some(x => x !== o && short(x) === short(o));
    return [`The pack turns on ${o === R.p ? 'you' : short(o) + (twin ? ` (${whereFrom(R.p, o.mx, o.my)})` : '')}, standing apart.`];
  }

  // ---------- actions ----------
  // The signature counters are the engine's own buttons (sig*CombatButtons
  // build them as HTML for the grid). Read them as data: label, hint, enabled.
  function sigHtml(R) {
    let html = '';
    // By name: the census (scripts/conversion-census.js) reads these as the
    // play loop's calls into each wave's file.
    const grab = (name, args) => { const fn = G[name]; if (typeof fn !== 'function') return; try { const h = fn.apply(G, args || []); if (h) html += h; } catch (e) { warn('sig buttons', e); } };
    grab('sigCombatButtonsHTML', [R.foes, R.p]);
    grab('sigW3bCombatButtons');
    grab('sigW3cCombatButtons', [R.foes, R.p]);
    grab('sigW4CombatButtons');
    grab('sigW5CombatButtons');
    return html;
  }
  const unHtml = (t) => String(t).replace(/<[^>]+>/g, '').replace(/&ldquo;|&rdquo;/g, '"').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&mdash;/g, '—').replace(/&middot;/g, '·').replace(/\s+/g, ' ').trim();
  // The signature's pinned lines (the grid's sig-strip: a focus group's
  // ratings, a trial's charge, what the redactor points at) are signs on
  // the card: the same facts the grid pins, in its words.
  function sigSigns(R) {
    const out = [];
    const re = /<div class="sig-strip">([\s\S]*?)<\/div>/g;
    const html = sigHtml(R);
    let mm;
    while ((mm = re.exec(html))) { const t = unHtml(mm[1]); if (t) out.push(t); }
    return out;
  }
  function sigActions(R) {
    const html = sigHtml(R);
    const W3C = { 'c-funeral': 'tbPlayerFuneral', 'c-nameit': 'tbPlayerNameIt', 'c-closeeyes': 'tbPlayerCloseEyes', 'c-skipad': 'tbPlayerSkipAd', 'c-lookaway': 'tbPlayerLookAway' };
    const out = [];
    const re = /<button([^>]*)>([\s\S]*?)<\/button>/g;
    let mm;
    while ((mm = re.exec(html))) {
      const attrs = mm[1];
      if (/\sdisabled\b/.test(attrs)) continue;
      const get = (n) => { const r = new RegExp(n + '="([^"]*)"').exec(attrs); return r ? r[1] : null; };
      const label = String(mm[2]).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
      const hint = (get('title') || '').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
      let key = null, call = null;
      const sa = get('data-sig-act');
      if (sa) { key = sa; call = () => G.sigCombatAct(sa); }
      else {
        const fn = get('data-sigw3b') || get('data-sigw4') || get('data-sigw5') || get('data-finale') || (get('id') && W3C[get('id')]);
        const arg = get('data-sigw5') ? get('data-arg') : null;
        if (fn && typeof G[fn] === 'function') { key = arg ? fn + ':' + arg : fn; call = () => (arg ? G[fn](arg) : G[fn]()); }
      }
      if (!key) continue;
      out.push({ key, label, hint, call });
    }
    return out;
  }
  // What a press could change: every body's place, health and turn, the
  // round, the fighters' state flags, the pack and the food. Unchanged after
  // a verb means the engine refused it.
  function footprint() {
    const f = G.tbfight;
    if (!f) return 'none';
    const flat = (o) => Object.keys(o).filter(k => o[k] == null || typeof o[k] !== 'object').map(k => k + '=' + o[k]).join(',');
    const sc = G.state.scholar || {};
    return [f.round, f.turnIdx, flat(f), f.fighters.map(x => flat(x) + '|' + JSON.stringify(x.telegraph || null)).join(';'), (sc.inventory || []).length, sc.kcal].join('#');
  }
  // What a refusal stood on: who is still in the fight, and what you carry.
  // A refused answer comes back when either changes.
  function refusalStamp(R) {
    const sc = G.state.scholar || {};
    const who = R.f.fighters.filter(x => x && x.alive !== false && !x.fled && !(x.hp <= 0)).map(x => x.key).join(',');
    const pack = (sc.inventory || []).map(it => (it ? (it.itemId || it.id) + 'x' + it.units : '')).join(',');
    return who + '#' + pack;
  }
  function untouchable(m) {
    try { return !!(G.urIs && G.urIs(m) && m.urWalkout); } catch (e) { warn('untouchable', e); return false; }
  }
  function isControlled(m) { return (m.stunned || 0) > 0 || (m._frozen || 0) > 0 || (m._bound || 0) > 0 || (m.blind || 0) > 0 || (m.hesitate || 0) > 0; }
  function actChoices(R) {
    const out = [];
    const { f, p, foes, allies, knelt } = R;
    const w = weapon();
    // STRIKE / SHOOT every foe in reach.
    if (!p.acted) {
      const ready = canStrikeWith(w);
      const swing = { key: 'act:strike', label: 'Strike another', promise: 'You choose which.', title: 'Strike which?' };
      for (const m of foes) {
        const d = G.fighterDistTo(m, p.mx, p.my);
        if (d > (w.range || 1)) continue;
        if (!ready) continue;
        // Behind the picket line (the union rep's WALKOUT) it cannot be
        // struck at all (tbPlayerStrike refuses): not offered.
        if (untouchable(m)) continue;
        let cover = null;
        try { cover = G.tbShotCover ? G.tbShotCover(p, m, w) : null; } catch (e) { warn('cover', e); }
        const ranged = (w.type === 'ranged') && d > 1;
        const ammo = w.ammo ? ` · ${G.ammoCount(w.ammo)} ${w.ammo} left` : '';
        out.push({ id: 'act:strike:' + m.key, group: 'act', label: `${ranged ? 'Shoot' : 'Strike'} ${foes.length > 1 ? inLine(R, m) : m.kind === 'hostile' ? 'them' : 'it'}`,
          promise: `With ${String(w.name || 'your hands').toLowerCase()}${ammo}.${cover === 'covered' ? ' Cover is in the way.' : ''}`, risky: false, target: m.key,
          ...aim(R, m, swing), about: `${aboutOf(R, m)}${cover === 'covered' ? ' Cover is in the way.' : ''}` });
      }
    }
    // SWAP: free, costs neither step nor action.
    try {
      for (const c of (G.weaponChoices ? G.weaponChoices() : [])) {
        if (c.held) continue;
        const lbl = c.key === 'hands' ? 'Fists' : (c.from === 'pack' ? 'Draw the ' : 'Switch to the ') + String(c.name).toLowerCase();
        // No ammo: shown, saying why, and not pressable (tbSwapWeapon refuses it).
        out.push(Object.assign({ id: 'free:swap:' + c.key, group: 'free', label: lbl, promise: c.ready ? 'Free: costs no step and no action.' : `No ${c.ammo || 'ammo'} for it.`, risky: false }, c.ready ? {} : { ok: false }));
      }
    } catch (e) { warn('swap', e); }
    // ASK ONE OF THE PARTY: free to say, before or after your own action.
    try {
      for (const o of (G.orderOffers ? G.orderOffers() : [])) out.push({ id: `free:order:${o.order}:${o.vid}`, group: 'free', label: o.label, promise: o.promise, risky: false, ...(o.again && { again: true }) });
    } catch (e) { warn('orders', e); }
    if (p.acted) return out;
    // SIGNATURE counters (the monster's own answers).
    // The answer to a count that is running (feeding the finale's title card)
    // comes first: the card shows one signature up front, the rest behind More.
    // So does taking back what the Editor cut, once you stand beside its
    // floor; away from it, that answer (not pressable there) comes last.
    const beside = !!(f.edFloor && cheb(f.edFloor.x, f.edFloor.y, p.mx, p.my) <= 1);
    const due = s => (/^tbFiSacrifice:/.test(s.key) || (s.key === 'tbEdRetrieve' && beside) ? 0 : s.key === 'tbEdRetrieve' ? 2 : 1);
    for (const s of sigActions(R).slice().sort((a, b) => due(a) - due(b))) {
      const no = (f._fcRefused || {})[s.key];
      if (no && (typeof no === 'string' || no.stamp === refusalStamp(R))) continue; // refused, and nothing it stood on has changed
      // Taking back what the Editor cut is done from beside the floor only:
      // away from it the answer is shown, saying so, and not pressable.
      const fl = s.key === 'tbEdRetrieve' && f.edFloor;
      const far = fl && cheb(fl.x, fl.y, p.mx, p.my) > 1;
      out.push(Object.assign({ id: 'act:sig:' + s.key, group: 'act', label: s.label, promise: far ? 'From beside the cutting-room floor only.' : (s.hint || 'Its answer.'), sig: true }, far ? { ok: false } : {}));
    }
    // Feeding the title card is a choice of what ("WHAT you feed it is the
    // choice", sigW5.js). With more than one thing to give, the choice
    // carries its options and the screen opens them; taken without an
    // option (a bot, an old caller) it feeds what it always did.
    const feed = out.find(c => c.id === 'act:sig:tbFiSacrifice:item');
    const can = feed && G.tbFiFeedChoices ? G.tbFiFeedChoices() : [];
    if (can.length > 1 || (can[0] && can[0].slot)) {
      const mem = out.filter(c => /^act:sig:tbFiSacrifice:memor/.test(c.id));
      const ends = 'It would be satisfied with this.', chews = 'It will chew on this a while.';
      feed.ask = { label: '\u{1F381} Feed it', promise: 'A trifle buys time. Something of yours ends it.', title: 'What do you give it?' };
      // price: the cost alone; the screen puts what it would do over each group.
      const opt = (id, matters, label, price) => ({ id, group: 'act', matters, label, price, promise: `${price} ${matters ? ends : chews}` });
      feed.options = can.map(c => opt(feed.id + ':' + c.id, c.matters, c.name, c.slot ? 'In use. Gone for good.' : c.units > 1 ? `Costs 1 of your ${c.units}.` : 'Gone for good.'))
        .concat(mem.map(c => { const all = /memories$/.test(c.id); return opt(c.id, all, all ? 'Every good meal you remember' : 'A memory', c.promise.replace(/ It (would|will) .*$/, '')); }))
        .sort((a, b) => (b.matters ? 1 : 0) - (a.matters ? 1 : 0));
    }
    // FOOD-PRICED abilities (the combat bar's own list).
    try {
      for (const a of (G.combatBarAbilityActions ? G.combatBarAbilityActions() : [])) {
        if (!a.ok) continue;
        const price = a.kcal ? ` · ${a.kcal} kcal` : '';
        if (a.needsTarget) {
          const tc = G.abilityTargetChoices ? G.abilityTargetChoices(a.aid, a.act) : { choices: [] };
          const many = (tc.choices || []).length > 1, fold = { key: `act:ability:${a.aid}.${a.act}`, label: a.name, promise: `Ability${price}. You choose ${tc.type === 'tile' ? 'where' : 'who'}.`, title: `${a.name}: ${tc.type === 'tile' ? 'where to' : 'who'}?` };
          const row = (t, look, more) => Object.assign({ id: `${fold.key}:${t.key}`, group: 'act', label: a.name, promise: `Ability${price}.${look}`, cost: { kcal: a.kcal || 0 } }, more);
          if (tc.type === 'tile') {
            const spots = groundOf(R, tc.choices || []);
            for (const c of spots) (c.named ? out : R.ground).push(row(c, ' ' + c.about, { label: `${a.name} · ${c.named || c.who}`, fold, who: c.named || cap(c.who), about: c.about, head: c.named ? '' : 'Any other spot' }));
            continue;
          }
          for (const t of tc.choices || []) {
            const stare = a.act === 'stare_down', look = stare ? stareNote(t.key, foes, a.kcal) : { ok: true };
            if (!look.ok) continue;
            const x = person(R, t.key), of = x ? aim(R, x, fold) : { fold, who: t.label || t.key, about: '' };
            // What differs from one to the next is said of each; the price is on the row that asks.
            if (look.promise) of.about += ` ${stareNote(t.key, foes, 0).promise}`;
            out.push(row(t, '', Object.assign(of, { label: `${a.name}${many ? ' · ' + (x ? pointAt(R, x) : of.who) : ''}`, known: look.fails }, look.promise && { promise: look.promise })));
          }
        } else {
          const talk = a.act === 'walk_in' ? walkInNote(foes, a.kcal) : null;
          out.push({ id: `act:ability:${a.aid}.${a.act}`, group: 'act', label: a.name, promise: talk ? talk.promise : `Ability${price}.`, known: talk ? talk.fails : undefined, cost: { kcal: a.kcal || 0 } });
        }
      }
    } catch (e) { warn('abilities', e); }
    // FROM YOUR PACK: the classic pack's Use in a fight (game.js useItem:
    // a first-aid kit, sutures, medicine; it costs your action). Every usable
    // thing you carry, folded into one row that opens them.
    try {
      const inv = (G.state.scholar || {}).inventory || [];
      const items = G.data.items || [];
      const fold = { key: 'act:use', label: 'Use from your pack', promise: 'Your action.', title: 'Use what?' };
      inv.forEach((it, i) => {
        if (!it || it.bonded || !((it.units == null ? 1 : it.units) > 0) || !G.isUsable(it)) return;
        const def = items.find(d => d.id === (it.itemId || it.id)) || {};
        const name = G.itemDisplayName ? G.itemDisplayName(it) : (it.name || def.name || 'it');
        const n = it.units > 1 ? ` You have ${it.units}.` : '';
        out.push({ id: `act:use:${i}:${it.itemId || it.id}`, group: 'act', label: `Use ${name}`, promise: `${def.healAmount ? `Heals up to ${def.healAmount}. ` : ''}Your action.${n}`, fold, who: name });
      });
    } catch (e) { warn('pack use', e); }
    // The engine's own verbs, gated as the grid gates them.
    const s = G.state.scholar || {};
    const adj1 = foes.filter(m => G.fighterDistTo(m, p.mx, p.my) <= 1 && (G.fighterSize(m) || 1) <= 1);
    const ctl = adj1.filter(isControlled);
    const it = (l, m) => (l.length > 1 ? inLine(R, m) : 'it');
    if (ctl.length && G.hasAbility && G.hasAbility('shoulder_check')) for (const m of ctl) out.push({ id: 'act:ability:shoulder_check.shove:' + m.key, group: 'act', label: 'Shove ' + it(ctl, m), promise: SHOVE.promise, cost: { kcal: 30 }, ...aim(R, m, SHOVE) });
    if (ctl.length && G.hasAbility && G.hasAbility('hogtie') && G.hasItem && G.hasItem('rope_50ft')) for (const m of ctl) out.push({ id: 'act:ability:hogtie.bind:' + m.key, group: 'act', label: 'Bind ' + it(ctl, m), promise: BIND.promise, cost: { kcal: 40 }, ...aim(R, m, BIND) });
    const goad = foes.filter(m => (m.blind || 0) > 0 && G.fighterDistTo(m, p.mx, p.my) <= 3);
    if (goad.length && G.hasAbility && G.hasAbility('come_get_some')) for (const m of goad) out.push({ id: 'act:ability:come_get_some.goad:' + m.key, group: 'act', label: 'Goad ' + it(goad, m), promise: GOAD.promise, cost: { kcal: 20 }, ...aim(R, m, GOAD) });
    if (G.hasAbility && G.hasAbility('scream_cheese') && s.screamDay !== s.day) out.push({ id: 'act:ability:scream_cheese.scream', group: 'act', label: 'Scream', promise: 'Ability. Once a day.' });
    if (foes.some(m => G.turtleIs && G.turtleIs(m) && G.fighterDistTo(m, p.mx, p.my) <= 1)) {
      const t = foes.find(m => G.turtleIs(m) && G.fighterDistTo(m, p.mx, p.my) <= 1);
      out.push({ id: 'act:flip:' + t.key, group: 'act', label: 'Flip it', promise: 'A test of strength. Fail and it snaps you.', risky: true });
    }
    if (G.hasItem && G.hasItem('gravity_well')) out.push({ id: 'act:well', group: 'act', label: 'Gravity well', promise: 'Holds everything within 3 squares for 2 turns. One use.' });
    if ((f.shouts || 0) < 2) out.push({ id: 'act:shout', group: 'act', label: 'Shout', promise: `Noise scatters what fears it. ${2 - (f.shouts || 0)} left this fight.` });
    if (foes.some(m => G.lockpickIs && G.lockpickIs(m)) && (s.inventory || []).some(i => (i.units || 0) > 0 && (i.kcalEach || 0) > 0)) out.push({ id: 'act:offer', group: 'act', label: 'Offer it food', promise: 'From your pack.' });
    if (foes.some(m => m.kind === 'hostile' && !m.raider) && G.tbTalkTactics) {
      // Whom, and what to say: everything you could say, to each who would hear it.
      const hear = foes.filter(m => m.kind === 'hostile' && !m.raider);
      // What you can see of them is what the card says (tbTalkRead cue).
      const cueOf = (h, t) => { try { const c = G.tbTalkRead ? G.tbTalkRead(h, t.id).cue : ''; return c ? ' ' + c + '.' : ''; } catch (e) { warn('talk cue', e); return ''; } };
      for (const h of hear) for (const t of G.tbTalkTactics() || []) out.push({ id: `act:talk:${h.key}:${t.id}`, group: 'act', label: t.label, promise: (hear.length > 1 ? `To ${pointAt(R, h)}.` : 'Words, instead of a blow.') + cueOf(h, t),
        fold: TALK, who: t.label, about: '', head: hear.length > 1 ? `${cap(callOf(R, h))} · ${aboutOf(R, h)}` : '' });
    }
    if (allies.length && !f.rallyUsed) out.push({ id: 'act:rally', group: 'act', label: 'Rally them', promise: 'Your people regroup on you and take your target. Once a fight.' });
    if (allies.length && !f.warCryUsed) out.push({ id: 'act:warcry', group: 'act', label: 'War cry', promise: 'Staggers them, steadies yours. Once a fight.' });
    if (G.bleedOf) for (const o of [p].concat(allies)) {
      const b = G.bleedOf(o);
      if (!b || cheb(o.mx, o.my, p.mx, p.my) > 1) continue;
      out.push({ id: 'act:hold:' + o.key, group: 'act', label: o === p ? 'Hold your wound' : `Hold ${o.name}'s wound`, promise: `${b.ends ? 'It would finish ' + (o === p ? 'you' : 'them') + '. ' : 'Stops the bleeding. '}Your action.`, check: { kind: 'hold', key: o.key, ends: b.ends } });
    }
    // A person who came at you can be spared: their wound is within reach too.
    if (G.bleedOf) for (const o of foes.concat(knelt)) {
      const b = (o.kind === 'hostile' || o.kind === 'kneeling') && o.villagerId && !o.alienPid && G.bleedOf(o);
      if (b && cheb(o.mx, o.my, p.mx, p.my) <= 1) out.push({ id: 'act:hold:' + o.key, group: 'act', label: `Hold ${o.name}'s wound`, promise: `${b.ends ? 'They will bleed to death without it. ' : 'Stops the bleeding. '}Your action.`, check: { kind: 'spare', key: o.key, ends: b.ends } });
    }
    if (p.hp < (p.maxHp || 100)) out.push({ id: 'act:eat', group: 'act', label: 'Eat a ration', promise: 'Up to 250 kcal for up to 25 health. Costs the action, not your steps.' });
    // Somebody who gave up can still be struck: said plainly, listed last.
    if (!p.acted) for (const o of knelt) {
      if (cheb(o.mx, o.my, p.mx, p.my) > 1 || !canStrikeWith(w)) continue;
      const seen = !o.raider && f.fighters.some(x => x !== o && x.kind !== 'player' && x.alive && !x.fled && x.villagerId && !x.alienPid && G.canSee(x.mx, x.my, o.mx, o.my));
      out.push({ id: 'act:struck:' + o.key, group: 'more', label: `Strike ${o.name} on the ground`, promise: `They have given up.${seen ? ' It will be seen.' : ''} Your action.`, risky: true, target: o.key });
    }
    out.push({ id: 'act:study', group: 'act', label: 'Study it', promise: 'Watch how it moves. Costs the action.' });
    return out;
  }

  // The rows the engine's own verbs share when more than one can take them.
  const SHOVE = { key: 'act:ability:shoulder_check.shove', label: 'Shove one', promise: 'Ability · 30 kcal. Two squares away from you.', title: 'Shove which?' };
  const BIND = { key: 'act:ability:hogtie.bind', label: 'Bind one', promise: 'Ability · 40 kcal and a rope. Rooted, no wind-ups.', title: 'Bind which?' };
  const GOAD = { key: 'act:ability:come_get_some.goad', label: 'Goad one', promise: 'Ability · 20 kcal. It lurches toward the noise.', title: 'Goad which?' };
  const TALK = { key: 'act:talk', label: 'Talk', promise: 'Words, instead of a blow.', title: 'What do you say?' };

  // The ground a leap can end on (Blink). First the few spots worth a name,
  // read the way the steps are read (moveChoices): out of what is coming, out
  // of sight, far off, beside each of them and of yours. Then every other
  // spot, north to south, each by its steps from you.
  function groundOf(R, tiles) {
    const { p, foes, allies } = R;
    const at = tiles.map(t => ({ key: t.key, x: t.cx, y: t.cy, far: cheb(t.cx, t.cy, p.mx, p.my) })).sort((a, b) => (a.y - b.y) || (a.x - b.x));
    const off = (m, c) => G.fighterDistTo(m, c.x, c.y), near = (c) => Math.min(...foes.map(m => off(m, c)));
    const sees = (m, c) => { try { return G.canSee(m.mx, m.my, c.x, c.y); } catch (e) { warn('ground sight', e); return true; } };
    const hid = (c) => foes.every(m => !sees(m, c));
    const pick = (list, score) => list.slice().sort((a, b) => (score ? score(a) - score(b) : 0) || (a.far - b.far))[0];
    for (const c of at) {
      c.who = whereFrom(p, c.x, c.y);
      c.about = foes.length ? `${near(c)} pace${near(c) === 1 ? '' : 's'} from ${foes.length > 1 ? 'the nearest' : 'it'}.${hid(c) ? (foes.length > 1 ? ' None of them can see you there.' : ' It cannot see you there.') : ''}` : '';
    }
    const name = (c, n) => { if (c && !c.named) { c.named = n; c.about = `${cap(c.who)}. ${c.about}`; c.at = seq++; } };
    let seq = 0;
    if (foes.length) {
      const due = foes.filter(m => landsNext(m) && known(m));
      const misses = (c) => due.every(m => clearSquare(m, m.telegraph, c.x, c.y, []) === true);
      if (due.length && due.some(m => clearSquare(m, m.telegraph, p.mx, p.my, []) === false)) name(pick(at.filter(misses)), 'Out of what is coming');
      name(pick(at.filter(hid)), 'Out of sight');
      name(pick(at, c => -near(c)), 'Far off');
      for (const m of foes) name(pick(at.filter(c => off(m, c) <= 1)), 'Beside ' + pointAt(R, m));
    }
    for (const a of allies) name(pick(at.filter(c => cheb(c.x, c.y, a.mx, a.my) <= 1)), 'Beside ' + pointAt(R, a));
    return at.filter(c => c.named).sort((a, b) => a.at - b.at).concat(at.filter(c => !c.named));
  }

  // Odds out of 100, in words. What becomes of a foe that leaves (tbEnd): a
  // one of the Finale's crew is faced again, a raider that hung about is gone, others stay about.
  function oddsSaid(n) { return n >= 80 ? 'Very likely' : n >= 60 ? 'Likely' : n >= 45 ? 'An even chance' : 'A poor chance'; }
  function wayBack() {
    const o = (G.tbfight || {}).worldOrigin;
    return (G.state || {}).arenaContest ? 'none' : ((G.state.titans || {})._fight || {}).campaign === 'finale_crew' ? 'march' : o && o.lingering ? 'gone' : 'about';
  }

  // Walk In said plainly: who leaves, as hurt as they are, and whether they come
  // back; how likely, in words, from the odds the talk itself is drawn at
  // (Game.walkInChance); and, under its name, what a failed one costs.
  function walkInNote(all, kcal) {
    const foes = all.filter(m => m.kind === 'monster'), hears = foes.filter(m => !m.elderCalm), fails = 'If it fails: your action is gone, and no dodging until your next turn.';
    if (!hears.length) return { promise: 'It has heard it all before. It will not go.', fails };
    const odds = oddsSaid(G.walkInChance());
    const one = all.length === 1, go = foes.length < all.length ? 'the beasts go' : hears.length < foes.length ? 'all but the Elder go' : one ? 'it goes' : 'they go';
    const w = wayBack(), back = w === 'none' ? '' : w === 'march' ? (one ? ', and comes back as it is' : ', and come back as they are')
      : w === 'gone' ? ', for good' : hears.length < foes.length ? ', and may be back' : one ? ', as hurt as it is, and may be back' : ', as hurt as they are, and may be back';
    return { promise: `${kcal ? kcal + ' kcal. ' : ''}${odds} ${go}${back}.`, fails };
  }

  // What a look would meet, before you try it: a stranger's bearing, seen
  // (alienPlayers.js apBearing). ok false: it would do nothing now.
  function stareNote(key, foes, kcal) {
    try {
      const m = G.tbFighter(key);
      const fee = kcal ? kcal + ' kcal. ' : '';
      if (m && !m.alienPid) {
        if (m.fearless || (m.mdef && m.mdef.fearless)) return { ok: true, promise: `${fee}It does not know fear. It will not go.`, fails: 'Costs your action.' };
        const w = wayBack(), more = (foes || []).length > 1;
        const back = w === 'march' ? ' and comes back as it is' : w === 'gone' ? ' for good' : w === 'none' ? '' : more ? ' and may be back' : ', as hurt as it is, and may be back';
        return { ok: true, promise: `${fee}${oddsSaid(Math.round(G.stareChance() * 100))} it backs off${back}.${more ? ' The others stay.' : ''}`, fails: 'If it holds: your action is gone.' };
      }
      if (!m || !G.apBearing) return { ok: true, text: '' };
      const menace = G.apMenace();
      const plan = G.apStarePlan(m, 'p', menace).does;
      return { ok: plan !== 'nothing', promise: `${fee}They look ${G.apBearing(m, menace)}. Costs your action.` };
    } catch (e) { warn('stare', e); return { ok: true, text: '' }; }
  }

  // ---------- the priced escape ----------
  // Sealed: the arena and noFlee fights only. A fight at or beside Haven
  // can be left, as on the phone grid (tbBarrierExit); leaving it has its
  // price (Game.havenLeftBehind), stated in the promise (Game.havenLeaveNote).
  // One rule for bots and players (2026-12-17).
  function sealed(f) {
    try { return !!(f.noFlee || (G.state && G.state.arenaContest)); } catch (e) { warn('sealed', e); return true; }
  }
  function blowReach(m) {
    const pat = (((m.mdef || {}).attack) || {}).pattern || {};
    return pat.type === 'melee' ? (pat.reach || 1) : 1;
  }
  function blowDamage(m) {
    const atk = (m.mdef || {}).attack || {};
    if (Array.isArray(atk.damage)) return atk.damage;
    try {
      const kit = G.tbMoveKit ? G.tbMoveKit(m) : [];
      const hit = kit.find(a => Array.isArray(a.damage));
      if (hit) return hit.damage;
    } catch (e) { warn('kit', e); }
    return null;
  }
  // THE FREE BLOW IS NOT A DIE (2026-12-26): at 60 to 100 health the roll
  // decided whether the Editor killed the one who left, and the card said
  // only "You get clear." How hard it lands is what you can see: its attack
  // already up lands at its hardest, and nothing raised at its lightest.
  // Your health and armour do the rest, and the card says it first.
  function woundUp(m) {
    const tg = m.telegraph;
    return !!tg && !sweeping(tg) && (Array.isArray(tg.dmg) || +tg.dmg > 0);
  }
  function freeBlow(m) {
    const d = blowDamage(m);
    return !d ? 0 : woundUp(m) ? d[1] : d[0];
  }
  // What of it gets through what you wear (game.js tbDamage's own sum).
  function throughArmour(m, dmg) {
    const prot = G.armorBonus ? G.armorBonus() : 0;
    if (!(prot > 0) || !(dmg > 0)) return dmg;
    return dmg - Math.min(dmg - 1, Math.round(dmg * G.armorReduction(prot, (m.mdef || {}).pierce || 0)));
  }
  // What the pack holds that you would leave behind: everything carried but
  // bonded keepsakes and weapons (what you fight with stays in your hands).
  function takeOf() {
    const s = G.state.scholar || {};
    const items = (G.data && G.data.items) || [];
    const out = [];
    (s.inventory || []).forEach((it, idx) => {
      if (!it || it.bonded || it.sentimental) return;
      const def = items.find(d => d.id === (it.itemId || it.id));
      if (def && def.class === 'weapon') return;
      out.push(idx);
    });
    const kg = out.reduce((t, i) => t + ((s.inventory[i].units || 1) * (s.inventory[i].kg || 0.1)), 0);
    return { idx: out, n: out.length, kg: Math.round(kg * 10) / 10 };
  }
  function nature(m) {
    const md = m.mdef || {};
    if (md.relentless) return 'relentless';
    if (md.scentHunter) return 'scent';
    if (md.waterAffinity) return 'water';
    return 'sight';
  }
  function placeWet() {
    try { const t = G.tileAt(G.map.px, G.map.py); return !!(t && (t.type === 'creek' || t.type === 'wetland')); } catch (e) { warn('wet', e); return false; }
  }
  function pursuitLeft(m) {
    let left = m._pursuit;
    if (left === undefined || left === null) { try { left = G.chasePersistence ? G.chasePersistence(m.mdef || {}) : 2; } catch (e) { warn('pursuit', e); left = 2; } }
    try { if (G.keepsakeAnchorPursuit) left -= G.keepsakeAnchorPursuit(); } catch (e) { warn('anchor', e); }
    return left;
  }
  // CAN IT GET TO YOU (2026-12-26): the run asked only how fast it was, so a tiger
  // held off by trees "never stopped", ran you down without moving, or was put
  // beside you through them. One search answers the button and what happens:
  // the squares its whole body can walk to over this ground. It goes round
  // you, never over you; anyone else on the board moves. What flies or breaks its way through is not held,
  // nor is a titan or a piece of one.
  function heldByGround(m) {
    const md = m.mdef || {};
    if (md.flight || md.campaignNode || (m.battleSize || 0) > 3) return false;
    try { return !((G.glasswingIs && G.glasswingIs(m)) || (G.isTitan && G.isTitan(md.id)) || ((G.encConfig && G.encConfig(m)) || {}).bulldoze); } catch (e) { warn('held', e); return false; }
  }
  // Every blow it has that could hurt you from where it stands, asked of what the
  // blow itself uses: tbBlowGap for one aimed at a person, tbPatternCells for one
  // that marks ground (some mark your square however far off you are). What a
  // beast does on a turn of its own (the Gavel's verdict, a kick) is in no attack
  // list: monsterBehaviors.json says how far that goes (ownReach), and the sweep
  // over every animal (test-run-says-what-lands) says when one is missing there.
  function ownReach(m) {
    if (G.spoolReach && (m.mdef || {}).id === 'spool') return G.spoolReach(m);
    const own = ((((G.data || {}).monsterBehaviors || {}).behaviors || {})[(m.mdef || {}).id] || {}).ownReach;
    return own === 'anywhere' ? Infinity : +own || 0;
  }
  function blowsOf(m) {
    const kit = G.tbMoveKit(m).filter(a => !a.tactic && Array.isArray(a.damage)), one = (m.mdef || {}).attack;
    return kit.length || !one || !Array.isArray(one.damage) ? kit : [one];
  }
  function hurtsFrom(m, p, touch, det, blows, own) {
    if (own && Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)) <= own) return true;
    return blows.some(a => {
      const pat = a.pattern || {};
      if (pat.type === 'rush' || pat.type === 'ambush') return touch <= 1; // some part of it beside you
      if (pat.type === 'direct') return G.tbBlowGap(m, p) <= (pat.range || 3);
      for (const c of G.tbPatternCells(m, pat, p.mx, p.my)) {
        if ((pat.type === 'beam' || pat.type === 'line') && !pat.sweep && G.cellProps((det[c.cy] || [])[c.cx]).blocks) return false;
        if (c.cx === p.mx && c.cy === p.my) return true;
      }
      return false;
    });
  }
  // {way: could it come to where some blow of its reaches you, walks: could it walk
  // up to you, at: the free square nearest you that it could walk to (only when
  // asked to stand there), or null}
  function comesTo(m, p, stand) {
    const held = heldByGround(m), gm = G.tbGridMax(), size = G.fighterSize(m), det = G.genDetail(G.map.px, G.map.py);
    const touch = (x, y) => Math.max(x - p.mx, p.mx - x - size + 1, y - p.my, p.my - y - size + 1, 0);
    // Its own blow's measure, whatever that is (game.js tbBlowGap).
    const there = Object.assign({}, m), gap = (x, y) => { there.mx = x; there.my = y; return G.tbBlowGap(there, p); };
    const fits = (x, y) => {
      if (x < 0 || y < 0 || x + size - 1 > gm || y + size - 1 > gm || touch(x, y) < 1) return false; // not over you
      if (held) for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) if (G.cellProps((det[y + dy] || [])[x + dx]).blocks) return false;
      return true;
    };
    const seen = new Set([m.mx * 64 + m.my]), walk = [[m.mx, m.my]], here = gap(m.mx, m.my);
    const blows = stand ? [] : blowsOf(m), own = stand ? 0 : ownReach(m);
    const hurts = (x, y) => { there.mx = x; there.my = y; return hurtsFrom(there, p, touch(x, y), det, blows, own); };
    let way = stand || !held || hurts(m.mx, m.my), walks = !held || touch(m.mx, m.my) <= 1;
    for (const [x, y] of walk) if (way && walks && !stand) break; else for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const k = (x + dx) * 64 + y + dy;
      if (seen.has(k) || !fits(x + dx, y + dy)) continue;
      seen.add(k); walk.push([x + dx, y + dy]);
      if (!way) way = hurts(x + dx, y + dy);
      if (touch(x + dx, y + dy) <= 1) walks = true;
    }
    let at = null, best = Math.max(1, here);
    if (stand && touch(m.mx, m.my) > 1) for (const [x, y] of walk.sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
      const d = gap(x, y), off = cheb(x, y, m.mx, m.my);
      if (d > best || (d === best && at && off >= at.off) || !G.tbCanOccupy(m, x, y)) continue;
      best = d; at = { x, y, off };
    }
    return { way, walks, at };
  }
  function escapePlan(mode) {
    const R = read();
    if (!R) return { ok: false, why: 'No fight.' };
    if (!G.tbIsPlayerTurn()) return { ok: false, why: 'Not your turn.' };
    if (sealed(R.f)) return { ok: false, why: 'Sealed: no one leaves until this is decided.' };
    const { p, foes } = R;
    const drop = mode === 'drop';
    const take = takeOf();
    if (drop && !take.n) return { ok: false, why: 'Nothing in the pack to drop.' };
    // Laden: your speed with what you carry (burden). Dropped: without it.
    let laden = 3;
    try { laden = G.playerSpeed(); } catch (e) { warn('speed', e); }
    const free = 3;
    const speed = drop ? Math.max(laden, free) : laden;
    const blows = [], caught = [], lost = [], outrun = [];
    const wet = placeWet();
    for (const m of foes) {
      const d = G.fighterDistTo(m, p.mx, p.my);
      const able = !((m.stunned || 0) > 0 || m.loomHesitate);
      if (able && d <= blowReach(m) && blowDamage(m)) blows.push(m);
      if ((m.mdef || {}).follows === false) { outrun.push({ m, why: 'it does not chase' }); continue; }
      const nat = nature(m);
      const ms = m.speed || (m.mdef || {}).speed || 3;
      if (nat === 'sight' && !G.canSee(m.mx, m.my, p.mx, p.my)) { lost.push({ m, why: 'it cannot see you go' }); continue; }
      if (nat === 'scent' && wet) { lost.push({ m, why: 'the water takes your scent' }); continue; }
      if (nat === 'water') { lost.push({ m, why: 'it will not leave the water' }); continue; }
      if (drop && nat !== 'relentless') { lost.push({ m, why: 'it stops at what you dropped' }); continue; }
      // The grid's chase, ported (tbBarrierExit, Steve 2026-10-09): a chaser
      // as fast as you keeps its distance and tires (chasePersistence); only
      // a faster one gains on you, and the relentless never stop.
      if (ms <= speed) { outrun.push({ m, why: ms < speed ? `you are faster (${speed} to its ${ms})` : `it keeps pace and tires (${ms} to your ${speed})` }); continue; }
      // Spool never walks. Nothing of yours on its tape: no blow to give, near or far.
      const stays = (m.mdef || {}).id === 'spool' && !!G.spoolReach;
      if (stays && !G.spoolReach(m)) { lost.push({ m, why: 'it has no blow of yours to play back' }); continue; }
      const to = comesTo(m, p);
      if (!to.way) { lost.push({ m, noWay: true, why: 'it has no way through to you' }); continue; }
      if (nat === 'relentless') { caught.push({ m, stays, afar: stays || !to.walks, why: 'it never stops' }); continue; }
      // A faster chaser runs you down, but it tires: each run spends one of
      // its pursuits (m._pursuit, chasePersistence, as the grid's crossings do).
      const left = pursuitLeft(m);
      if (left <= 1) { lost.push({ m, why: 'it has run you down before and tires now' }); continue; }
      caught.push({ m, left, stays, afar: stays || !to.walks, why: `it is faster (${ms} to your ${speed}); it tires after ${left - 1} more run${left - 1 === 1 ? '' : 's'}` });
    }
    // Only from blows you have felt ("If you don't know, it doesn't show.").
    const finishes = blows.length > 0 && blows.reduce((t, m) => t + (known(m) ? throughArmour(m, freeBlow(m)) : 0), 0) >= p.hp;
    return { ok: true, mode: drop ? 'drop' : 'haul', speed, laden, take, blows, finishes, caught, lost, outrun, clear: !caught.length };
  }
  function escapeChoices(R) {
    const out = [];
    for (const mode of ['haul', 'drop']) {
      const e = escapePlan(mode);
      if (!e.ok) continue;
      const bits = [];
      // Getting clear of a titan ends the assault for everyone who came.
      let assault = '';
      try { assault = e.clear && G.assaultLeaveNote ? G.assaultLeaveNote(R.f) : ''; } catch (err) { warn('assault note', err); }
      if (e.blows.length) {
        const many = e.blows.length > 1, up = e.blows.filter(woundUp).length;
        // With the rest of an assault to tell (below) there is only room for the state itself.
        const how = !up ? (many ? 'none raised' : 'not raised') : many ? `${up} raised` : 'raised', so = assault ? '' : `, so ${many ? 'the' : 'its'} ${up ? 'hardest' : 'lightest'}`;
        bits.push(`${many ? 'They get' : 'It gets'} a free blow, ${how}${so}.`);
        if (e.finishes) bits.push('You would die.');
        else if (!e.blows.every(known)) bits.push('Not yet felt.');
      }
      const shut = e.lost.filter(x => x.noWay).length, all = e.lost.length + e.outrun.length + e.caught.length;
      if (shut) bits.push(all === 1 ? 'It has no way through to you.' : shut === all ? 'They have no way through to you.' : `${shut} of them can't get through to you.`);
      if (e.clear) { if (!e.finishes && !(assault && e.blows.length)) bits.push('You get clear.'); } // the assault's end says it
      else {
        // Shut off by the ground, yet not done with you: say what it can do from
        // there once you know it, and else no more than you can see. Never safe.
        const x = e.caught.find(c => !c.afar) || e.caught[0], but = `You don't get clear: ${x.why.replace(/^it is faster [^;]*; /, '')}.`; // it need not chase
        if (x.stays) bits.push(`It can hurt you from where it stands. ${but}`);
        else bits.push(!x.afar ? `It catches you: ${x.why}.` : `It can't walk to you${known(x.m) ? ', but can still hurt you' : ''}. ${but}`);
      }
      if (mode === 'drop') bits.push(`You leave ${e.take.n} thing${e.take.n === 1 ? '' : 's'}${assault ? '' : `, ${e.take.kg} kg`}.`);
      else if (e.laden < 3) bits.push(`The load slows you to ${e.laden}.`);
      let haven = '';
      try { haven = G.havenLeaveNote ? G.havenLeaveNote(R.f) : ''; } catch (err) { warn('haven note', err); }
      if (haven) bits.push(haven);
      if (assault) bits.push(assault);
      // The Table's trial (table-feared.js): getting clear is a fled fight, and
      // the Table resumes it as a trial lost (tableTrialResume).
      let trial = false;
      try { trial = e.clear && !!(G.tableTrialFight && G.tableTrialFight(R.f)); } catch (err) { warn('trial note', err); }
      if (trial) bits.push('The trial is lost: the Table goes on, at a worse price.');
      out.push({ id: 'escape:' + mode, group: 'escape', label: mode === 'drop' ? 'Drop the pack and run' : 'Run with what you carry', promise: bits.join(' '),
        risky: !e.clear || e.blows.length > 0, check: { kind: 'escape', clear: e.clear, blows: e.blows.map(m => m.key), finishes: e.finishes, leavesHaven: !!haven, endsAssault: !!assault, losesTrial: trial } });
    }
    return out;
  }
  function runEscape(mode) {
    const e = escapePlan(mode);
    if (!e.ok) { G.say(e.why); return { ok: false, why: e.why }; }
    const R = read();
    const { f, p } = R;
    const tellName = (m) => String(G.encSubject ? G.encSubject(m) : nameOf(m));
    for (const m of e.blows) {
      const dmg = freeBlow(m);
      if (!dmg) continue;
      G.say(`You turn your back on ${tellName(m).replace(/^The /, 'the ')} — it gets a free blow.`);
      G.tbDamage('p', dmg, G.encDamageSource ? G.encDamageSource(m, ((m.mdef || {}).attack || {}).name) : nameOf(m), m.key);
      if (!G.tbfight || G.tbfight.over || G.over) return { ok: true, clear: false, dead: true };
    }
    if (e.mode === 'drop') {
      const s = G.state.scholar;
      const drop = new Set(e.take.idx);
      s.inventory = (s.inventory || []).filter((it, i) => !drop.has(i));
      G.say(`You shrug the pack off and run. ${e.take.n} thing${e.take.n === 1 ? '' : 's'} stay${e.take.n === 1 ? 's' : ''} behind.`);
    }
    for (const x of e.lost) G.say(`${tellName(x.m)} loses you: ${x.why}.`);
    for (const x of e.outrun) G.say(`You leave ${tellName(x.m).replace(/^The /, 'the ')} behind: ${x.why}.`);
    try { G.tele('fight_escape', { mode: e.mode, clear: e.clear, blows: e.blows.length, caught: e.caught.length, dropped: e.mode === 'drop' ? e.take.n : 0, noWay: e.lost.filter(x => x.noWay).length }); } catch (err) { warn('tele', err); }
    if (e.clear) {
      p.fled = true;
      if (f.betrayal) f.playerFled = true;
      // Leaving a fight at Haven: it stays, and the village meets it.
      try { if (G.havenFightOpen && G.havenFightOpen(f)) G.markLeftHaven(f, true); } catch (err) { warn('haven leave', err); }
      G.say('You get clear. It is behind you now.');
      G.tbEnd('fled');
      return { ok: true, clear: true };
    }
    // Caught: they close on you and the turn is spent.
    for (const x of e.caught) {
      if (x.left != null) x.m._pursuit = x.left - 1;
      const to = x.stays ? null : comesTo(x.m, p, true).at;
      if (to) { x.m.mx = to.x; x.m.my = to.y; }
      G.say(G.fighterDistTo(x.m, p.mx, p.my) <= 1 ? `${tellName(x.m)} runs you down: ${x.why}.` : `${tellName(x.m)} ${x.stays ? 'has not lost you' : x.afar ? "can't walk to you, and has not lost you" : 'comes after you'}: ${x.why}.`);
    }
    for (const x of e.lost.concat(e.outrun)) x.m.fled = true;
    if (G.tbEndCheck && G.tbEndCheck()) return { ok: true, clear: true };
    p.moveLeft = 0; p.acted = true;
    G.tbAfterPlayerAction();
    return { ok: true, clear: false, caught: e.caught.length };
  }

  // What announces itself (encounter.announces) says its blow in its own
  // written words. A line that counts rounds counts the ones still left.
  const ROUNDS = ['no rounds', 'one round', 'two rounds', 'three rounds', 'four rounds'];
  function warningOf(m, tg) {
    const md = m.mdef || {};
    if (!(md.encounter || {}).announces) return null;
    const line = ((md.attacks || []).find(a => a.name === tg.attackName) || {}).telegraph;
    return line ? line.replace(/\b(two|three|four) rounds\b/, w => ROUNDS[tg.turnsLeft] || w) : null;
  }

  // ---------- the scene ----------
  function frac(m) { return Math.max(0, Math.min(1, (m.hp || 0) / (m.maxHp || 1))); }
  // How hurt it looks, in words (five bands, no number).
  const LOOKS = [[0.95, 'unhurt'], [0.7, 'hurt'], [0.4, 'badly hurt'], [0.15, 'staggering'], [0, 'nearly down']];
  // Every status somebody carries, as the card tells it; bleeding has its own
  // line (bleeding_shown), so it is not said twice.
  function shownOn(t, withBleed) {
    try { return (G.seShown ? G.seShown(t) : []).filter(st => withBleed || st.id !== 'bleed'); } catch (e) { warn('scene statuses', e); return []; }
  }
  // The System's reading of a known foe (system_staged); null below stage 2
  // or before you know it.
  function systemRead(m, k, stage) {
    if (stage < 2 || !k || !m) return null;
    const out = { hp: Math.max(0, Math.round(m.hp || 0)), maxHp: Math.round(m.maxHp || 1), odds: null, dmg: null };
    try { out.odds = (m.telegraph && G.tbMoveOddsList ? G.tbMoveOddsList(m) : '') || null; } catch (e) { warn('scene odds', e); }
    if (stage >= 3 && m.telegraph && m.telegraph.dmg != null) {
      const d = m.telegraph.dmg;
      out.dmg = Array.isArray(d) ? `${d[0]}–${d[1]}` : String(d);
    }
    return out;
  }
  function lookOf(x) { for (const [at, w] of LOOKS) if (x >= at) return w; return 'nearly down'; }
  function scene() {
    const R = read();
    if (!R) return null;
    const { p, foes, allies } = R;
    let stage = 0;
    try { stage = G.integrationStage ? G.integrationStage() : 0; } catch (e) { warn('scene stage', e); }
    const foeRows = foes.map(m => {
      const k = known(m);
      const tg = m.telegraph;
      let tell = null;
      if (tg) {
        const goes = goesFor(R, m);
        tell = {
          winding: !sweeping(tg) || !((tg.firing || 0) > 0),
          firing: sweeping(tg) && (tg.firing || 0) > 0,
          landsNext: landsNext(m),
          name: k && G.encAttackName ? G.encAttackName(m, tg.attackName) : null,
          beam: (tg.pattern || {}).type === 'beam' || (tg.pattern || {}).type === 'line',
          angle: typeof tg.angle === 'number' ? tg.angle : null,
          goes, // {key, who, closest}: the one it is held on, or whoever is nearest just now
          here: k ? hereNow(m, tg, p, goes) : null, // it lands where you stand
          // The Herald's own words for the blow, once it is known (encounter.announces).
          warning: k ? warningOf(m, tg) : null,
        };
      }
      let shown = null;
      try { shown = G.apShown ? G.apShown(m) : null; } catch (e) { warn('scene shown', e); }
      let seesYou = true;
      try { seesYou = G.canSee(m.mx, m.my, p.mx, p.my); } catch (e) { warn('scene sight', e); }
      return {
        shown, key: m.key, id: (m.mdef || {}).id || m.monsterId, name: nameOf(m), size: (G.fighterSize && G.fighterSize(m)) || 1,
        dist: G.fighterDistTo(m, p.mx, p.my), dx: m.mx - p.mx, dy: m.my - p.my,
        // Its health: the bar once you have survived what it does (known),
        // before that only how it looks (coordinator's call from canon,
        // 2026-12-16: "If you don't know, it doesn't show.").
        // A stranger is a person: how they carry themselves shows (apBearing).
        // So is a villager who turned on you (party.js tbPanicBearing).
        bearing: m.alienPid && G.apBearing ? G.apBearing(m, G.apMenace())
          : (m.kind === 'hostile' && m.villagerId && G.tbPanicBearing ? (G.tbPanicBearing(m) || null) : null),
        // A person who comes at you (a stranger, or one of your own turned) is
        // "they", never "it", and has no beast's feel (w15's list, w11 2026-12-26).
        person: m.kind === 'hostile',
        hp: k ? frac(m) : null, look: lookOf(frac(m)), known: k, tell, seesYou,
        // What the System reads into it, by integration stage (system_staged).
        system: systemRead(m, k, stage),
        phase: m.beamPhase || null, stunned: (m.stunned || 0) > 0, running: !!m._running, untouchable: untouchable(m),
        // What it carries (statusEffects seShown): what you can see on it.
        // A person of yours who turned is on the bleeding line; a beast's
        // bleeding is told here.
        statuses: shownOn(m, !(m.kind === 'hostile' && m.villagerId && !m.alienPid)),
        // A feeling, never a number (monsterThreatSense): what the body says.
        feel: m.kind !== 'hostile' && G.monsterThreatSense ? G.monsterThreatSense(m.mdef || {}) : null,
      };
    });
    const allyRows = allies.map(a => ({ key: a.key, kind: a.kind, name: a.name, dist: cheb(a.mx, a.my, p.mx, p.my), dx: a.mx - p.mx, hp: Math.max(0, Math.min(1, (a.hp || 0) / (a.maxHp || 1))), statuses: shownOn(a) }));
    // Who is bleeding, for as long as they are; and when it is all they have.
    const bleeding = [];
    if (G.bleedOf) for (const o of [p].concat(allies, foes.filter(x => x.kind === 'hostile' && x.villagerId && !x.alienPid), R.knelt)) {
      const b = G.bleedOf(o);
      if (b) bleeding.push({ key: o.key, ends: b.ends, harder: b.cuts > 1, text: `${o === p ? 'You ' : o.name + ' '}${b.cuts > 1 ? 'took another cut and ' : ''}${o === p ? 'are' : 'is'} bleeding${b.cuts > 1 ? ' harder' : ''}${b.ends ? (o === p ? ', and you have little left.' : ', and has little left.') : '.'}` });
    }
    bleeding.sort((a, b) => b.ends - a.ends);
    // Who gave up, for as long as they are on the ground there.
    const knelt = R.knelt.length ? [R.knelt.map(o => o.name).join(', ').replace(/, ([^,]*)$/, ' and $1') + (R.knelt.length > 1 ? ' have' : ' has') + ' given up.'] : [];
    for (const o of foes) if (o._running) knelt.push(`${o.name} is running.`);
    // What you carry: the fight's on your body, then what you brought into it
    // (a fever, a meat quirk), the same once.
    const yours = shownOn(p);
    for (const st of shownOn('scholar')) if (!yours.some(o => o.id === st.id)) yours.push(st);
    // Stage 3: the codex's trick for the one winding up (or the first), once known.
    let intel = null;
    if (stage >= 3 && foes.length) {
      const im = foes.find(x => x.telegraph) || foes[0];
      const ctr = im && im.mdef && im.mdef.counter;
      if (ctr && ctr.trick && known(im)) intel = `Codex: ${String(ctr.trick).replace(/\.$/, '')}${ctr.hint ? ' — ' + String(ctr.hint).replace(/\.$/, '') : ''}.`;
    }
    return { intel, bleeding, knelt, foes: foeRows, allies: allyRows, you: { hp: p.hp, maxHp: p.maxHp, moveLeft: p.moveLeft || 0, acted: !!p.acted, x: p.mx, y: p.my, kcal: (G.state.scholar || {}).kcal || 0, statuses: yours }, signs: packSign(R).concat(sigSigns(R)) };
  }

  // ---------- what you know works ----------
  // A monster's counter (mdef.counter) is known once its trick has been
  // found (state.monsterCounters) or its carcass read (codex 'slain': the
  // codex shows the hint). The card then names it on the choice that
  // performs it, the same act the engine observes (checkMonsterCounter).
  function counterOf(m) {
    const md = m.mdef || {};
    const ctr = md.counter;
    if (!ctr || !ctr.kind || !md.id) return null;
    try {
      const e = ((G.state.codex || {}).monsters || {})[md.id];
      if ((G.state.monsterCounters || {})[md.id] || (e && e.stage === 'slain')) return ctr;
    } catch (e) { warn('counter', e); }
    return null;
  }
  function markCounters(R, list) {
    const { f, foes } = R;
    const by = (id) => list.find(c => c.id === id);
    const mark = (c, ctr) => {
      if (!c || c.counter) return;
      c.counter = ctr.trick || 'its weakness';
      // Said apart from the promise (c.known): joined to it, the pair ran past
      // the button and the promise lost its end.
      c.known = `You know this works: ${String(ctr.trick || 'this').replace(/\.$/, '')}.`;
    };
    for (const m of foes) {
      const ctr = counterOf(m);
      if (!ctr) continue;
      const strike = by('act:strike:' + m.key);
      switch (ctr.kind) {
        case 'shout': mark(by('act:shout'), ctr); break;
        case 'offer_food': mark(by('act:offer'), ctr); break;
        case 'wait': mark(by('end:hold'), ctr); break;
        case 'strike_lead': if (G.counterIsLead && G.counterIsLead(m)) mark(strike, ctr); break;
        case 'strike_windup': case 'eyes': if (m.telegraph) mark(strike, ctr); break;
        case 'strike_recovery': if (m._counterDischarged && !m.telegraph) mark(strike, ctr); break;
        case 'strike_first': if (!((f._counterStrikes | 0) !== 0) && !m.urWalkout) mark(strike, ctr); break;
        case 'strike_nonhead': if (((m.segmentIndex | 0) > 0)) mark(strike, ctr); break;
        case 'move_windup': case 'blindside': case 'sidestep':
          if (m.telegraph) mark(by('move:clear') || by('move:side:left') || by('move:side:right'), ctr);
          break;
        case 'keep_distance': case 'face_it': {
          const b = by('move:back');
          if (b && (!b.check || ctr.kind === 'face_it' || (b.check.d || 0) >= (ctr.tiles || 3))) mark(b, ctr);
          break;
        }
        default: break;
      }
    }
    return list;
  }

  // THE MODERATOR mutes a verb inside its field (modVerbBlocked spends the
  // turn and punishes the attempt). The same test, without its side effects:
  // a muted verb is not offered, and the list says why.
  function muted(verb) {
    try {
      const m = G.modLive && G.modLive();
      if (!m || !G.encUsesFifo(m)) return false;
      if (m.beamPhase !== 'muting' && m.beamPhase !== 'shadowban') return false;
      if (!(m.modMuted || []).includes(verb)) return false;
      return !!G.modPlayerInField(m);
    } catch (e) { warn('muted', e); return false; }
  }

  function choices() {
    const R = read();
    if (!R) return { mine: false, choices: [], scene: null };
    const mine = !!G.tbIsPlayerTurn();
    if (!mine) return { mine: false, fight: R.f.id || null, round: R.f.round || 0, moveLeft: 0, acted: true, choices: [], scene: scene() };
    const blocked = {};
    if (muted('move')) blocked.move = 'Moving is muted here. Strike or hold still to flip it.';
    if (muted('strike')) blocked.strike = 'Striking is muted here. Move or hold still to flip it.';
    const sq = blocked.move ? [] : reachable(R);
    let list = [];
    try { list = list.concat(moveChoices(R, sq)); } catch (e) { warn('moves', e); }
    try { list = list.concat(actChoices(R).filter(c => !(blocked.strike && /^act:strike:/.test(c.id)))); } catch (e) { warn('acts', e); }
    const p = R.p;
    if (!p.acted) list.push({ id: 'end:hold', group: 'end', label: 'Hold still', promise: 'Spend the rest of the turn watching.' });
    else if (p.moveLeft > 0) list.push({ id: 'end:done', group: 'end', label: 'Stay here', promise: 'End your turn where you stand.' });
    // Somebody has said they are going back: a word keeps them (ofUse.js).
    try {
      const going = G.ofUseLeaving ? G.ofUseLeaving() : [];
      if (going.length) list.push({ id: 'free:stay', group: 'free', label: `Ask ${String(going[0].name).replace(/^(A|An|The) /, w => w.toLowerCase())}${going.length > 1 ? ` and ${going.length - 1} more` : ''} to stay`,
        promise: `Going back: ${going.every(o => o.leaving.why === going[0].leaving.why) ? going[0].leaving.why : 'each for their own reason'}. Free.` });
    } catch (e) { warn('leaving', e); }
    try { list = list.concat(escapeChoices(R)); } catch (e) { warn('escape', e); }
    try { markCounters(R, list); } catch (e) { warn('counters', e); }
    return { mine: true, fight: R.f.id || null, round: R.f.round || 0, moveLeft: p.moveLeft || 0, acted: !!p.acted, blocked, choices: list, ground: R.ground, scene: scene() };
  }

  function choose(id) {
    const R = read();
    if (!R) return { ok: false, why: 'No fight.' };
    if (!G.tbIsPlayerTurn()) return { ok: false, why: 'Not your turn.' };
    const now = choices(), all = now.choices.concat(now.ground || []);
    const c = all.find(x => x.id === id) || all.reduce((o, x) => o || (x.options || []).find(y => y.id === id), null);
    if (!c) return { ok: false, why: 'That choice is not open now.' };
    if (c.ok === false) return { ok: false, why: c.promise, choice: c };
    const { p } = R;
    const parts = id.split(':');
    try {
      if (c.group === 'move') {
        const bx = p.mx, by = p.my;
        const r = G.tbPlayerMove(c.dest[0], c.dest[1]);
        const q = G.tbFighter('p');
        return { ok: !!r && (!q || q.mx !== bx || q.my !== by || !G.tbfight || G.tbfight.over), choice: c };
      }
      if (parts[0] === 'free' && parts[1] === 'order') return { ok: !!G.orderMember(parts.slice(3).join(':'), parts[2]).ok, choice: c };
      if (id === 'free:stay') return { ok: !!G.ofUseStay(), choice: c };
      if (parts[0] === 'free' && parts[1] === 'swap') return { ok: !!G.tbSwapWeapon(parts.slice(2).join(':')), choice: c };
      if (parts[0] === 'escape') return Object.assign(runEscape(parts[1]), { choice: c });
      if (id === 'end:hold') return { ok: !!G.tbPlayerWait(), choice: c };
      if (id === 'end:done') {
        p.moveLeft = 0; p.acted = true;
        G.tbAfterPlayerAction();
        return { ok: true, choice: c };
      }
      if (parts[1] === 'struck') return { ok: G.tbStrikeKneeling(parts[2]) !== false, choice: c };
      if (parts[1] === 'strike') return { ok: G.tbPlayerStrike(parts[2]) !== false, choice: c };
      if (parts[1] === 'sig') {
        const FEED = 'act:sig:tbFiSacrifice:item:', given = id.indexOf(FEED) === 0 ? id.slice(FEED.length) : null;
        const s = given != null ? { key: 'tbFiSacrifice:item', call: () => G.tbFiSacrifice('item', given) } : sigActions(R).find(x => x.key === parts.slice(2).join(':'));
        if (!s) return { ok: false, why: 'Gone.' };
        // The engine's signature verb can refuse without spending anything
        // ("Nothing poisonous to offer."): the grid's button stays lit. Here a
        // refusal is remembered for the fight and the verb is not offered
        // again; the engine's own line says why.
        const before = footprint();
        const log0 = (G.log || []).length;
        const took = s.call();
        if (took !== true && G.tbfight === R.f && !R.f.over && footprint() === before) {
          const said = (G.log || []).slice(log0).map(e => String((e && e.text) || e)).filter(Boolean).pop() || 'It does not take.';
          (R.f._fcRefused = R.f._fcRefused || {})[s.key] = { why: said, stamp: refusalStamp(R) };
          return { ok: false, why: said, choice: c, refused: true };
        }
        return { ok: true, choice: c };
      }
      if (parts[1] === 'ability') {
        const [aid, act] = parts[2].split('.');
        const tgt = parts[3];
        return { ok: !!(tgt ? G.useAbility(aid, act, tgt) : G.useAbility(aid, act)), choice: c };
      }
      if (parts[1] === 'flip') return { ok: !!G.tbPlayerFlip(parts[2]), choice: c };
      if (parts[1] === 'well') return { ok: !!G.tbPlayerGravityWell(), choice: c };
      if (parts[1] === 'shout') return { ok: !!G.tbPlayerShout(), choice: c };
      if (parts[1] === 'offer') return { ok: !!G.tbPlayerOfferFood(), choice: c };
      if (parts[1] === 'talk') return { ok: !!G.tbPlayerTalk(parts[2], parts[3]), choice: c };
      if (parts[1] === 'rally') return { ok: !!G.tbPlayerRally(), choice: c };
      if (parts[1] === 'warcry') return { ok: !!G.tbPlayerWarCry(), choice: c };
      if (parts[1] === 'hold') return { ok: !!G.tbHoldWound(parts[2]), choice: c };
      if (parts[1] === 'eat') return { ok: !!G.tbEatRations(), choice: c };
      if (parts[1] === 'use') {
        // The row names a thing at a place in the pack; it must still be there.
        const inv = (G.state.scholar || {}).inventory || [], it = inv[+parts[2]];
        if (!it || (it.itemId || it.id) !== parts.slice(3).join(':')) return { ok: false, why: 'It is not in your pack now.', choice: c };
        const before = footprint();
        G.useItem(+parts[2]);
        return { ok: footprint() !== before || !G.tbfight || G.tbfight.over, choice: c };
      }
      if (parts[1] === 'study') return { ok: G.tbPlayerStudy() !== false, choice: c };
    } catch (e) { warn('choose ' + id, e); return { ok: false, why: String(e && e.message) }; }
    return { ok: false, why: 'Unknown choice.' };
  }

  // Which fights the place scene plays as choices: the families that have
  // passed strategy parity (scripts/fight-parity.js: waves 1-5 alone, in a
  // party and late; titans and campaign pieces with their muster and the
  // titans alone), anywhere but Haven (Haven's raids are their own screen's
  // work).
  const FAMILIES = [1, 2, 3, 4, 5, 6];
  function familyOf(m) {
    const md = m.mdef || {};
    if (md.campaignOnly || (G.isTitan && G.isTitan(md.id))) return 6;
    return md.wave || 0;
  }
  function inPlace() {
    const R = read();
    // A titan or a piece of its march is no raid on Haven, however near it
    // stands. The Network's heart holds Haven's own sector, so its place is
    // always one step from the fire: read as "at Haven", the last boss was
    // always sent to the classic grid.
    // The same for who is left of a march piece once its titan is dead: the
    // screen changed to the grid in the middle of the fight.
    const march = /^(finale_|network:)/.test(String((((G.state || {}).titans || {})._fight || {}).campaign || ''));
    if (R && R.foes.length && (march || R.foes.some(m => familyOf(m) === 6))) return R.foes.every(m => m.kind === 'hostile' || FAMILIES.includes(familyOf(m)));
    if (!R || !R.foes.length) return false;
    // At Haven too (C11, 2026-12-27): a raid on Haven, a den's or a
    // band's, with Haven's people on the board, is played here once its
    // families passed strategy parity (fight-parity.js --cohort raid); a
    // contest's arena was already (C2). Running from Haven says what it
    // leaves (havenLeaveNote, markLeftHaven in the escape).
    return R.foes.every(m => m.kind === 'hostile' || FAMILIES.includes(familyOf(m)));
  }

  Object.assign(G, {
    fightInPlace: inPlace,
    fightFamilies: FAMILIES,
    fightChoices: choices,
    fightChoose: choose,
    fightScene: scene,
    fightClearSquare: clearSquare,
    fightEscapePlan: escapePlan,
    fightEscape: runEscape,
    fightSigActions() { const R = read(); return R ? sigActions(R) : []; },
  });
})();
