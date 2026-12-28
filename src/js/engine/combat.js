// @ontology
// system: combat-engine
// description: Turn-based grid combat pure helpers. 9x9 detail grid, speed order, square-targeted telegraphed attacks.
// provides:
//   - roll(range)
//   - cheb(ax, ay, bx, by)
//   - inGrid(x, y)
//   - turnOrder(fighters)
//   - patternCells(pattern, ax, ay, tx, ty)
//   - isFoe(a, b)
//   - nearestEnemy(fighters, f)
//   - distanceToBody(x, y, body)
//   - stepToward(fx, fy, tx, ty, blocked, avoidCells)
//   - routeField(fx, fy, tx, ty, blocked)
//   - straightStep(fx, fy, tx, ty, blocked, avoidCells)
//   - stepAway(fx, fy, tx, ty, blocked, avoidCells)
//   - villagerDecide(f, fighters, blocked, dangerCells)
// rules:
//   - zero-range: beam/line/charge with attacker and target on the same tile covers the shared tile — zero range never whiffs. (code: patternCells)
// consumes:
//   - (none documented)
/* Turn-based grid combat engine — pure helpers.
   Combat happens on the 9x9 detail grid. Everyone acts in speed order.
   Attacks typically target SQUARES (telegraphed — dodge by moving).
   Some attacks target fighters directly (unavoidable by movement).
   Stateful turn logic lives in Game (game.js); geometry + AI live here. */
(function (global) {
  'use strict';

  function roll(range) { return range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1)); }
  function cheb(ax, ay, bx, by) { return Math.max(Math.abs(ax - bx), Math.abs(ay - by)); }
  function key(x, y) { return x + ',' + y; }
  function inGrid(x, y, gridMax = 8) { return x >= 0 && x <= gridMax && y >= 0 && y <= gridMax; }

  // turnOrder: speed desc. Ties: player first, then villagers, then monsters.
  function turnOrder(fighters) {
    // ALLY RANK (2026-10-13): kind 'ally' (titan coalition faces) sorts with
    // villagers. (Before: undefined rank -> NaN sort.)
    const rank = { player: 0, villager: 1, ally: 1, monster: 2 };
    return fighters
      .filter(f => f.alive && !f.fled)
      .slice()
      .sort((a, b) => (b.speed - a.speed) || (rank[a.kind] - rank[b.kind]) || (Math.random() - 0.5))
      .map(f => f.key);
  }

  // patternCells: squares an attack will hit, given attacker pos + target pos.
  // pattern: {type, length, width, radius, range}
  function patternCells(pattern, ax, ay, tx, ty, gridMax = 8) {
    const cells = [];
    const type = pattern.type;
    if (type === 'beam' || type === 'line' || type === 'charge') {
      // DDA rasterization along the TRUE bearing (Steve 2026-10-06). The old
      // sign()-snap drew the lane along the nearest 8-way ray, so a
      // committed charge could miss a stationary target at off-axis angles
      // (aim was the player, the lane went diagonal, threatened=false).
      // Walking the real bearing guarantees the lane passes through the aim
      // point; at 8-way angles the output is identical to the old snap.
      const ex = tx - ax, ey = ty - ay;
      const n = Math.max(Math.abs(ex), Math.abs(ey));
      // ZERO-RANGE (break-it 2026-10-08): attacker and target share a tile.
      // The lane is the tile itself — a beam/line/charge at zero range hits
      // what's on top of you. (Was: empty cell list — the attack whiffed
      // forever, and beams lied "cover works" while standing on your square.
      // Same-tile spawns are real: bump-in-the-dark, door-flee re-engage.)
      if (n === 0) cells.push({ cx: ax, cy: ay });
      const len = pattern.length || 5, w = pattern.width || 1;
      const dx = Math.sign(ex), dy = Math.sign(ey);
      for (let i = 1; n > 0 && i <= len; i++) {
        const cx = Math.round(ax + ex * i / n), cy = Math.round(ay + ey * i / n);
        if (!inGrid(cx, cy, gridMax)) break;
        cells.push({ cx, cy });
        // width: perpendicular spread (unchanged semantics)
        if (w > 1 && dx !== 0 && dy !== 0) {
          // diagonal beam: widen orthogonally
          if (inGrid(cx + 1, cy, gridMax)) cells.push({ cx: cx + 1, cy });
          if (inGrid(cx, cy + 1, gridMax)) cells.push({ cx, cy: cy + 1 });
        } else if (w > 1) {
          const px = dy !== 0 ? 1 : 0, py = dx !== 0 ? 1 : 0;
          if (inGrid(cx + px, cy + py, gridMax)) cells.push({ cx: cx + px, cy: cy + py });
          if (inGrid(cx - px, cy - py, gridMax)) cells.push({ cx: cx - px, cy: cy - py });
        }
      }
    } else if (type === 'patches') {
      // PATCHES (C41, Second Omen): a patch of radius r on the aim square.
      // The fight adds the others where the rest of that side stands
      // (game.js tbPatternCells); alone here it is the first patch.
      const r = pattern.radius || 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const cx = tx + dx, cy = ty + dy;
        if (inGrid(cx, cy, gridMax)) cells.push({ cx, cy });
      }
    } else if (type === 'burst' || type === 'ambush') {
      const r = pattern.radius || 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (cheb(0, 0, dx, dy) > r) continue;
        const cx = ax + dx, cy = ay + dy;
        if (inGrid(cx, cy, gridMax)) cells.push({ cx, cy });
      }
    } else if (type === 'melee') {
      if (inGrid(tx, ty, gridMax) && cheb(ax, ay, tx, ty) <= (pattern.reach || 1)) cells.push({ cx: tx, cy: ty });
    } else if (type === 'lunge') {
      // A physical leap commits to the target's current square, not a lane
      // through everyone behind it. Movement/cover are checked at resolve.
      if (inGrid(tx, ty, gridMax) && cheb(ax, ay, tx, ty) <= (pattern.range || 3)) cells.push({ cx: tx, cy: ty });
    } else if (type === 'single') {
      // SINGLE-TARGET (fix 2026-10-12, combat matrix): one tile — the aim
      // point. 'single' was missing here, so every monster with a 'single'
      // pattern and no bespoke declare (strike, eulogy, cancellation,
      // spoiler, suburb, terms_of_service, ad_break; nielsen is titan-gated)
      // telegraphed forever against EMPTY cells and dealt zero damage — the
      // wave-5 Cancellation was a 1800-HP punching bag that never stamped.
      // encWantRange already treats 'single' like 'direct' (range 3); this
      // completes the circuit through the generic declare/resolve path.
      // ITS OWN RANGE (w8 2026-12-27, the lead's decision): a blow written with
      // a range lands no farther than that. A Lunge of range 2 landed from 4.
      // Written without one, it reaches the aim square at any distance, as before.
      if (inGrid(tx, ty, gridMax) && (pattern.range == null || cheb(ax, ay, tx, ty) <= pattern.range)) cells.push({ cx: tx, cy: ty });
    }
    // dedupe
    const seen = new Set(), out = [];
    for (const c of cells) { const k = key(c.cx, c.cy); if (!seen.has(k)) { seen.add(k); out.push(c); } }
    return out;
  }

  // nearestEnemy: closest living fighter of an opposing side.
  // sides: player+villager vs monster. (hostile survivors count as monsters.)
  function isFoe(a, b) {
    if (a.kind === 'monster' || a.kind === 'hostile') return b.kind !== 'monster' && b.kind !== 'hostile';
    return b.kind === 'monster' || b.kind === 'hostile';
  }
  function bodySize(f) { return Number.isInteger(f.battleSize) && f.battleSize>0 && f.battleSize<=12 ? f.battleSize : Math.max(1, Math.min(3, (f.mdef && f.mdef.size) || f.size || 1)); }
  function distanceToBody(x, y, body) {
    return Math.max(0, body.mx - x, x - (body.mx + bodySize(body) - 1),
      body.my - y, y - (body.my + bodySize(body) - 1));
  }
  // sideOfBody: which side of a body the square (x,y) is on, when the body
  // faces along (lx,ly): 'front', 'side' or 'behind'. THE ONE READER for
  // "behind" and "flanked". The whole body counts: behind is past its last
  // square, in front is past its first, and beside any of it is its side.
  function sideOfBody(body, x, y, lx, ly) {
    if (!lx && !ly) return 'side';
    const s = bodySize(body);
    let lo = Infinity, hi = -Infinity;
    for (const dx of [0, s - 1]) for (const dy of [0, s - 1]) {
      const along = (body.mx + dx) * lx + (body.my + dy) * ly;
      if (along < lo) lo = along;
      if (along > hi) hi = along;
    }
    const at = x * lx + y * ly;
    return at > hi ? 'front' : at < lo ? 'behind' : 'side';
  }
  // facingFrom: the way a body faces when it is looking at (x,y), from its middle.
  function facingFrom(body, x, y) {
    const s = bodySize(body);
    return { x: 2 * x - (2 * body.mx + s - 1), y: 2 * y - (2 * body.my + s - 1) };
  }
  // pathTo: the shortest walk from (fx,fy) to a square want(x,y) accepts, as
  // [[x,y]..], by the same steps stepToward makes. Never through a blocked
  // or a marked square. [] when already there, null when there is no way.
  function pathTo(fx, fy, want, blocked, avoidCells, gridMax = 8) {
    const from = new Map([[key(fx, fy), null]]);
    const queue = [[fx, fy]];
    for (let qi = 0; qi < queue.length; qi++) {
      const [x, y] = queue[qi];
      if (want(x, y)) {
        const path = [];
        for (let at = [x, y]; from.get(key(at[0], at[1])); at = from.get(key(at[0], at[1]))) path.unshift(at);
        return path;
      }
      // straight steps before slanting ones: of two equal walks, the plainer
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (from.has(k) || !inGrid(nx, ny, gridMax) || blocked(nx, ny) || (avoidCells && avoidCells.has(k))) continue;
        from.set(k, [x, y]);
        queue.push([nx, ny]);
      }
    }
    return null;
  }
  function nearestEnemy(fighters, f) {
    let best = null, bestD = 99;
    for (const o of fighters) {
      if (!o.alive || o.fled || o.key === f.key) continue;
      if (!isFoe(f, o)) continue;
      const d = f.battleSize ? Math.max(0,
        f.mx - (o.mx + bodySize(o) - 1), o.mx - (f.mx + bodySize(f) - 1),
        f.my - (o.my + bodySize(o) - 1), o.my - (f.my + bodySize(f) - 1)) : distanceToBody(f.mx, f.my, o);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best ? { f: best, d: bestD } : null;
  }

  // routeField: walking steps from every square to (tx,ty), by the same
  // moves stepToward makes (8-dir, blocked cells refused). The target's own
  // square is the seed whether or not someone stands on it; the walker's
  // own square (fx,fy) counts as open ground. Map of "x,y" -> steps. The
  // search stops once it reaches the walker: nearer squares are all known.
  function routeField(fx, fy, tx, ty, blocked, gridMax = 8) {
    const dist = new Map();
    const open = new Map();
    const isOpen = (x, y) => {
      const k = key(x, y);
      if (!open.has(k)) open.set(k, (x === fx && y === fy) || !blocked(x, y));
      return open.get(k);
    };
    dist.set(key(tx, ty), 0);
    const queue = [[tx, ty]];
    for (let qi = 0; qi < queue.length; qi++) {
      const [x, y] = queue[qi];
      const d = dist.get(key(x, y));
      if (dist.has(key(fx, fy)) && d >= dist.get(key(fx, fy))) break;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (!inGrid(nx, ny, gridMax) || dist.has(k) || !isOpen(nx, ny)) continue;
        dist.set(k, d + 1);
        queue.push([nx, ny]);
      }
    }
    return dist;
  }

  // stepToward: one step (8-dir) toward (tx,ty), avoiding blocked cells.
  // blocked(x,y): callback. avoidCells: Set of "x,y" to avoid (telegraphs).
  // THE WAY ROUND (stuck fight 2026-12-22, seed 9641): the step that cuts
  // the straight-line distance is taken when it lies on a shortest walk to
  // the target. Across water or a wall it does not: the old rule stood a
  // Stranger at the bank for 20,000 presses with no improving square, and
  // the party, stepping the same way, never closed either. Then the step
  // is the first of the shortest walk round. With no walk round at all the
  // straight step stands (as near as the ground allows).
  function stepToward(fx, fy, tx, ty, blocked, avoidCells, gridMax = 8) {
    const straight = straightStep(fx, fy, tx, ty, blocked, avoidCells, gridMax);
    const field = routeField(fx, fy, tx, ty, blocked, gridMax);
    const here = field.get(key(fx, fy));
    if (here === undefined) return straight;
    if (straight && field.get(key(straight.x, straight.y)) === here - 1) return straight;
    let best = null, bestSafe = false, bestC = 1e9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = fx + dx, ny = fy + dy;
      if (field.get(key(nx, ny)) !== here - 1) continue;
      if (nx === tx && ny === ty && blocked(nx, ny)) continue; // the target's own square is not a step
      const safe = !(avoidCells && avoidCells.has(key(nx, ny)));
      const c = cheb(nx, ny, tx, ty);
      if ((safe && !bestSafe) || (safe === bestSafe && c < bestC)) { best = { x: nx, y: ny }; bestSafe = safe; bestC = c; }
    }
    return best || straight;
  }

  // straightStep: the step reducing Chebyshev distance — stepToward's old
  // whole rule, and still its answer on open ground.
  function straightStep(fx, fy, tx, ty, blocked, avoidCells, gridMax = 8) {
    let best = null, bestD = cheb(fx, fy, tx, ty);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = fx + dx, ny = fy + dy;
      if (!inGrid(nx, ny, gridMax) || blocked(nx, ny)) continue;
      const d = cheb(nx, ny, tx, ty);
      const danger = avoidCells && avoidCells.has(key(nx, ny));
      if (d < bestD && !danger) { bestD = d; best = { x: nx, y: ny }; }
    }
    // if every improving step is dangerous, take the least-bad improving step anyway
    if (!best) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = fx + dx, ny = fy + dy;
        if (!inGrid(nx, ny, gridMax) || blocked(nx, ny)) continue;
        if (cheb(nx, ny, tx, ty) < cheb(fx, fy, tx, ty)) { best = { x: nx, y: ny }; break; }
      }
    }
    return best;
  }

  function stepAway(fx, fy, tx, ty, blocked, avoidCells, gridMax = 8) {
    let best = null, bestD = -1;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = fx + dx, ny = fy + dy;
      if (!inGrid(nx, ny, gridMax) || blocked(nx, ny)) continue;
      const d = cheb(nx, ny, tx, ty);
      const danger = avoidCells && avoidCells.has(key(nx, ny)) ? -100 : 0;
      if (d + danger > bestD) { bestD = d + danger; best = { x: nx, y: ny }; }
    }
    return best;
  }

  // The distances a temper acts at: the helpful close on a foe this near, the
  // cautious step back from one this near. The walk in (villagerDecide) reads the same.
  const HELPFUL_CLOSES = 3, CAUTIOUS_KEEPS = 4;

  // villager AI: personality -> behavior. Returns {moves:[[x,y]..], action}.
  // action: {type:'strike', target} | {type:'harry', target} | {type:'help', target} | {type:'flee'} | {type:'wait'}
  // preferKey (2026-10-13): Rally's focus-fire mark — when set to a living
  // foe's key, the brave AI closes on and strikes THAT foe instead of the
  // nearest. Optional; null preserves the old behavior exactly.
  function villagerDecide(f, fighters, blocked, dangerCells, preferKey, gridMax = 8) {
    const moves = [];
    let fx = f.mx, fy = f.my;
    let foe = nearestEnemy(fighters, f);
    // The nearest foe is what the cautious keep away from, whatever the
    // focus target is (the survival read never follows the focus).
    const nearFoe = foe;
    if (preferKey) {
      const pf = fighters.find(o => o.key === preferKey && o.alive && !o.fled && isFoe(f, o));
      // FOCUS, NOT A WASTED TURN (minds 2026-11-14): a focus target that
      // cannot be reached this turn does not pull them off a foe they are
      // already standing next to.
      if (pf) {
        const dpf = distanceToBody(fx, fy, pf);
        if (!(foe && foe.f !== pf && foe.d <= 1 && dpf - 1 > (f.speed || 0))) foe = { f: pf, d: dpf };
      }
    }
    let stepsLeft = f.speed || 0;
    // OFF THE MARKED GROUND, AND NOT BACK ONTO IT (minds 2026-11-14; w14
    // 2026-12-25). dangerCells holds only blows they understand. They stepped
    // out and closed again in the same turn, and never looked further than one
    // square for the way out. Now they leave by the shortest way they can walk
    // before it lands, and go round, or wait at the edge, instead of back in.
    // Who stays: rallied, braced to hold, on the way to somebody badly hurt, or
    // with a blow in hand that surely ends it. No way out in time: as before.
    const marked = (x, y) => !!(dangerCells && dangerCells.size && dangerCells.has(key(x, y)));
    const holds = !!f.noDodge || (f.rallied || 0) > 0 || !!f.holding || finishesNow() || goingToHurt();
    let careful = !holds && !!(dangerCells && dangerCells.size);
    if (careful && marked(fx, fy)) {
      // How many of their turns come before it lands, this one counted.
      const turns = Math.max(1, (dangerCells.turns && dangerCells.turns.get(key(fx, fy))) || 1);
      const way = stepsLeft > 0 ? wayOffMarked(stepsLeft * turns) : null;
      if (way) {
        for (const [x, y] of way.slice(0, stepsLeft)) { fx = x; fy = y; moves.push([fx, fy]); }
        stepsLeft = Math.max(0, stepsLeft - way.length);
        if (marked(fx, fy)) stepsLeft = 0; // still on the way out: no turning back in
      } else careful = false;
    }
    // Of the nearest clear squares, the one closest to their foe.
    function wayOffMarked(most) {
      const from = new Map([[key(fx, fy), null]]);
      let ring = [[fx, fy]];
      for (let n = 0; n < most && ring.length; n++) {
        const next = []; let best = null, bestD = 1e9;
        for (const [x, y] of ring) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy, k = key(nx, ny);
          if (from.has(k) || !inGrid(nx, ny, gridMax) || blocked(nx, ny)) continue;
          from.set(k, [x, y]); next.push([nx, ny]);
          if (marked(nx, ny)) continue;
          const d = foe ? distanceToBody(nx, ny, foe.f) : 0;
          if (d < bestD) { bestD = d; best = [nx, ny]; }
        }
        if (best) {
          const path = [];
          for (let at = best; from.get(key(at[0], at[1])); at = from.get(key(at[0], at[1]))) path.unshift(at);
          return path;
        }
        ring = next;
      }
      return null;
    }
    // dangerCells.sureBlow: whether the least their strike can do ends that foe
    // (game.js tbSureBlow). Only if they can reach it now.
    function finishesNow() {
      if (f.ai === 'cautious' && !(f.speciesFought === true && (f.hp || 0) / Math.max(1, f.maxHp || 1) >= 0.35)) return false; // they do not strike
      if (!foe || !dangerCells || !dangerCells.sureBlow || !dangerCells.sureBlow(f, foe.f)) return false;
      const way = pathTo(fx, fy, (x, y) => distanceToBody(x, y, foe.f) <= 1, blocked, null, gridMax);
      return !!way && way.length <= (f.speed || 0);
    }
    function goingToHurt() {
      if (f.helped || f.ai === 'brave' || f.ai === 'cautious') return false;
      return fighters.some(o => o.alive && !o.fled && o.key !== f.key && !isFoe(f, o) && (o.hp || 0) / Math.max(1, o.maxHp || 1) < 0.4 &&
        (o.kind === 'player' || (!f.noTriage && (o.kind === 'villager' || o.kind === 'ally'))));
    }
    const moveTo = (tx, ty, toward) => {
      for (let i = 0; i < stepsLeft; i++) {
        const s = toward ? stepToward(fx, fy, tx, ty, blocked, dangerCells, gridMax)
                         : stepAway(fx, fy, tx, ty, blocked, dangerCells, gridMax);
        if (!s || (careful && marked(s.x, s.y))) break;
        fx = s.x; fy = s.y; moves.push([fx, fy]);
      }
    };
    const distance = body => distanceToBody(fx, fy, body);
    const moveToBody = (body, toward) => {
      // A clear way to where they can strike this turn, when there is one.
      const round = careful && toward && stepsLeft > 0 && distance(body) > 1
        ? pathTo(fx, fy, (x, y) => distanceToBody(x, y, body) <= 1, blocked, dangerCells, gridMax) : null;
      if (round && round.length <= stepsLeft) { for (const [x, y] of round) { fx = x; fy = y; moves.push([fx, fy]); } stepsLeft -= round.length; return; }
      moveTo(
        Math.max(body.mx, Math.min(fx, body.mx + bodySize(body) - 1)),
        Math.max(body.my, Math.min(fy, body.my + bodySize(body) - 1)), toward);
    };
    // THE WALK IN (2026-12-24): whoever came by muster agreed to march on this
    // thing (titans.js placeBlade stamps `mustered`). They walk toward it until
    // they stand near enough for their own temper to act; the temper decides
    // from there, as for anyone. Hurt past their own line, they do not walk in.
    // Answers whether the turn's walking was this.
    const walkIn = (body, stop) => {
      if (!f.mustered || (f.hp || 0) / Math.max(1, f.maxHp || 1) < (f.fleeLine != null ? f.fleeLine : 0.5)) return false;
      while (stepsLeft > 0 && distance(body) > stop) {
        const s = stepToward(fx, fy, Math.max(body.mx, Math.min(fx, body.mx + bodySize(body) - 1)),
          Math.max(body.my, Math.min(fy, body.my + bodySize(body) - 1)), blocked, dangerCells, gridMax);
        // Nobody walks into a blow they can see coming: they wait for it to land.
        if (!s || (dangerCells && dangerCells.has(key(s.x, s.y)))) break;
        fx = s.x; fy = s.y; moves.push([fx, fy]); stepsLeft--;
      }
      return true;
    };
    const ally = (kind) => fighters.find(o => o.alive && !o.fled && o.kind === kind && o.key !== f.key);
    const player = ally('player');

    // Phase 5: fighterState stamps fleeLine / speciesFought / fighterFear on
    // the fighter (applyFighterState). Pure combat.js has no Game handle —
    // when those fields are present, knows-vs-naive changes engage/flee.
    // Absent fields → legacy ai-tag script unchanged.
    if (f.speciesFought !== undefined) {
      const hpFrac = (f.hp || 0) / Math.max(1, f.maxHp || 1);
      const fleeLine = f.fleeLine != null ? f.fleeLine
        : (f.ai === 'brave' ? 0.4 : f.ai === 'helpful' ? 0.7 : 0.5);
      // Naive + below their personality line + scared → withdraw.
      if (f.speciesFought === false && foe && hpFrac < fleeLine && (f.fighterFear || 0) >= 0.35) {
        moveToBody(foe.f, false);
        return { moves, action: { type: 'flee' } };
      }
      // Knows this species: even a cautious tag closes and strikes when
      // they still have meaningful HP (lived knowledge changes engage).
      if (f.speciesFought === true && f.ai === 'cautious' && hpFrac >= 0.35 && foe) {
        if (distance(foe.f) <= 1) {
          return { moves, action: { type: 'strike', target: foe.f.key } };
        }
        moveToBody(foe.f, true);
        if (distance(foe.f) <= 1) return { moves, action: { type: 'strike', target: foe.f.key } };
        if (distance(foe.f) <= 3) return { moves, action: { type: 'harry', target: foe.f.key } };
        return { moves, action: { type: 'wait' } };
      }
    }

    if (f.ai === 'brave') {
      if (!foe) return { moves, action: { type: 'wait' } };
      if (distance(foe.f) <= 1) {
        return { moves, action: { type: 'strike', target: foe.f.key } };
      }
      moveToBody(foe.f, true);
      const d2 = distance(foe.f);
      if (d2 <= 1) return { moves, action: { type: 'strike', target: foe.f.key } };
      if (d2 <= 3) return { moves, action: { type: 'harry', target: foe.f.key } }; // thrown rock
      return { moves, action: { type: 'wait' } };
    }
    if (f.ai === 'cautious') {
      // flee if hurt or if a monster is close
      if ((f.hp / f.maxHp) < 0.5 || (nearFoe && nearFoe.d <= 2)) {
        if (nearFoe) moveToBody(nearFoe.f, false);
        return { moves, action: { type: 'flee' } };
      }
      // otherwise keep distance from the fight
      if (nearFoe && nearFoe.d <= CAUTIOUS_KEEPS) moveToBody(nearFoe.f, false);
      else if (nearFoe) walkIn(nearFoe.f, CAUTIOUS_KEEPS + 1);
      return { moves, action: { type: 'wait' } };
    }
    // helpful: stick near the player, patch them up, harry monsters
    // THE BADLY WOUNDED (minds 2026-11-14): with the bearer fine (or not in
    // this fight), the one patch-up goes to the worst-hurt friend below 40%
    // — a villager bleeding out two tiles away is the same emergency.
    let hurt = (player && (player.hp / player.maxHp) < 0.7) ? player : null;
    if (!hurt && !f.helped && !f.noTriage) {
      let worst = null, wf = 0.4;
      for (const o of fighters) {
        if (!o.alive || o.fled || o.key === f.key || isFoe(f, o)) continue;
        if (o.kind !== 'villager' && o.kind !== 'ally' && o.kind !== 'player') continue;
        const fr = (o.hp || 0) / Math.max(1, o.maxHp || 1);
        if (fr < wf) { wf = fr; worst = o; }
      }
      hurt = worst;
    }
    if (hurt && !f.helped) {
      if (distance(hurt) <= 1) {
        return { moves, action: { type: 'help', target: hurt.key } };
      }
      moveToBody(hurt, true);
      if (distance(hurt) <= 1) return { moves, action: { type: 'help', target: hurt.key } };
      // HELP-BRANCH FALLBACK (journey-endgame r143): the hurt player
      // cannot be reached — do NOT wait silently. Fight from where she
      // stands: strike if the foe is adjacent, harry if it is in range.
      // No second move — her steps were spent closing on the player.
      // (r140's Fix A patched only the strike branch below; the help
      // branch above it kept returning 'wait' — Ruth waited 3/5 rounds
      // in the v1a losing walk at body-distance 2 from the Finale.)
      if (foe && distance(foe.f) <= 1) return { moves, action: { type: 'strike', target: foe.f.key } };
      if (foe && distance(foe.f) <= 3) return { moves, action: { type: 'harry', target: foe.f.key } };
      return { moves, action: { type: 'wait' } };
    }
    // HELPFUL STRIKE (combat-survival 2026-10-13): adjacent to the enemy,
    // they strike — harrying for [2,4] forever read as a losing trajectory
    // and fled at 70% having contributed nothing. A strike is [4,8].
    if (foe && distance(foe.f) <= 1) {
      return { moves, action: { type: 'strike', target: foe.f.key } };
    }
    const walked = !!foe && foe.d > HELPFUL_CLOSES && walkIn(foe.f, HELPFUL_CLOSES);
    if (foe && (foe.d <= HELPFUL_CLOSES || (walked && distance(foe.f) <= HELPFUL_CLOSES))) {
      // close in to strike, but don't stand in telegraphs
      moveToBody(foe.f, true);
      if (distance(foe.f) <= 1) return { moves, action: { type: 'strike', target: foe.f.key } };
      // HARRY-WHEN-STUCK (journey-endgame r140): a helpful villager who
      // cannot close to strike — every adjacent tile blocked, as Ruth was
      // for 16/16 trial rounds at body-distance 2 — throws a rock instead
      // of waiting silently. Same [2,4] harry the brave branch uses at
      // range <= 3; strikes are still preferred whenever adjacency is
      // reachable, so the combat-survival strike rule above stands.
      if (distance(foe.f) <= 3) return { moves, action: { type: 'harry', target: foe.f.key } };
    } else if (player && !walked) {
      moveToBody(player, true);
    }
    return { moves, action: { type: 'wait' } };
  }

  global.Scattering = global.Scattering || {};
  global.Scattering.combat = {
    roll, cheb, key, inGrid, turnOrder, patternCells,
    isFoe, nearestEnemy, distanceToBody, sideOfBody, facingFrom, pathTo, stepToward, straightStep, routeField, stepAway, villagerDecide,
  };
})(typeof window !== 'undefined' ? window : globalThis);
