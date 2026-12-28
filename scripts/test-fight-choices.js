#!/usr/bin/env node
// test-fight-choices.js — every promise the fight's choices make holds
// (ledger C11, docs/ONE-GAME.md order of work 2: "across all 72 monsters on
// many seeds, every promise holds. A 'get clear' square is outside the
// attack's cells when the attack lands, and a 'cover' square blocks line of
// sight. A failing control proves the test catches a broken promise.").
//
// For every monster in monsters.json and every seed, a fresh bearer meets it
// alone (K.fight), half the fights knowing it (codex slain) and half not.
// A seeded driver plays only through Game.fightChoices()/fightChoose():
// whenever "clear" is offered it takes it and stays put; otherwise it picks
// among the offered choices at random. Checked:
//   - clear: if the attack it promised against lands on the monster's next
//     turn, the player's square is in none of the cell sets that turn's
//     resolve hit-tests against the player (observed independently, by
//     wrapping Game.fighterInCells during that monster's turn);
//   - cover: no foe can see the square on arrival (canSee);
//   - close/dist/back/side/behind/together: where the move ends is what it said;
//   - escape: a "you get clear" escape ends the fight fled; a "caught" one does not;
//   - unknown: an unknown monster's choices never offer "clear" and never name its attack;
//   - pressable: a move that is offered moves you; a strike that is offered is taken;
//   - health: a foe's health is a number only once its attack is survived, words before.
// --control breaks one promise on purpose (the clear move walks to a square
// the attack will hit) and must FAIL: the observer catches a broken promise.
//
//   node scripts/test-fight-choices.js                # quick: 1 seed, all 72
//   node scripts/test-fight-choices.js --seeds 8      # 8 seeds
//   node scripts/test-fight-choices.js --only gallowdeer,bulldozer --seeds 20
//   node scripts/test-fight-choices.js --control      # must fail
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SEEDS = Math.max(1, +arg('seeds', 1));
const SEED0 = +arg('seed0', 9101);
const ONLY = arg('only', null);
const CONTROL = args.includes('--control');
const VERBOSE = args.includes('--verbose');
const DEBUG = args.includes('--debug');

(async () => {
  const T = K.reporter('fight-choices' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: SEED0 });
  const S = globalThis.Scattering;
  const all = (Game.data.monsters || []).map(m => m.id);
  const mons = all.filter(id => !ONLY || ONLY.split(',').includes(id));
  const stats = { fights: 0, turns: 0, clearOffered: 0, clearLanded: 0, clearBroken: 0, cover: 0, coverBroken: 0, moves: 0, moveBroken: 0, moveRefused: 0,
    escapes: 0, escapeBroken: 0, escapeRule: 0, overlap: 0, unknownLeak: 0, hpLeak: 0, strikes: 0, strikeRefused: 0, errors: 0, results: {}, notCovered: {} };
  const broken = [];
  const note = (id, seed, what) => { if (broken.length < 40) broken.push(`${id}@${seed}: ${what}`); };

  // Observe every cell set the resolve hit-tests the player against during a
  // monster's own turn (independent of the choices' predictor).
  let actor = null, hits = [];
  const origIn = Game.fighterInCells;
  // A hit counts against the promise only when the set tested is the watched
  // attack's own cells (its lane this tick, or its cells at the resolve, or
  // the square it leapt at): a new attack declared in the same turn is not it.
  Game.fighterInCells = function (o, set) {
    const r = origIn.apply(this, arguments);
    if (actor && o && o.key === 'p' && r && watch && actor === watch.m) {
      const tg = watch.tg;
      const own = new Set((tg.cells || []).map(c => c.cx + ',' + c.cy));
      if (tg.aim) own.add(Math.round(tg.aim.x) + ',' + Math.round(tg.aim.y));
      if ([...set].every(k => own.has(k))) hits.push(actor.key);
    }
    return r;
  };
  const origTurn = Game.tbMonsterTurn;
  let watch = null; // {m, tg, firing}
  const landed = [];
  Game.tbMonsterTurn = function (m) {
    const tg = m && m.telegraph, firing = tg ? (tg.firing || 0) : 0;
    const prev = actor; actor = m; hits = [];
    const before = pairs();
    try { return origTurn.apply(this, arguments); }
    finally {
      actor = prev;
      oneBody(m, before);
      if (watch && watch.m === m && tg === watch.tg) {
        const resolved = m.telegraph !== tg || (tg.firing || 0) < firing;
        if (resolved) landed.push({ m, hit: hits.includes(m.key), round: (Game.tbfight || {}).round });
      }
    }
  };

  // One body per square: after a monster's turn, no two standing fighters
  // share a tile (the scene draws one body per place).
  let curId = '';
  function pairs() {
    const f = Game.tbfight, out = new Set();
    if (!f || f.over) return out;
    const seen = new Map();
    for (const x of f.fighters) {
      if (!x.alive || x.fled || x.hp <= 0) continue;
      for (const [tx, ty] of Game.fighterTiles(x)) {
        const k = tx + ',' + ty;
        if (seen.has(k) && seen.get(k) !== x.key) out.add([seen.get(k), x.key].sort().join('+') + '@' + k);
        else seen.set(k, x.key);
      }
    }
    return out;
  }
  // Counted only for a pair the monster's own turn created, with itself in it.
  function oneBody(m, before) {
    if (!m || !before) return;
    for (const pr of pairs()) {
      if (before.has(pr)) continue;
      const who = pr.split('@')[0].split('+');
      if (!who.includes(m.key)) continue;
      // Passable by design: duck segments (tbSnakeMove: "or it would wall you
      // in"; walking on them is the bite), small things that do not block
      // (tbBlocked: mdef.blocks false), fliers passing overhead, and the ad's
      // sponsor-creature, which is born on its host's square (sigW3c).
      if (who.some(k => { const x = Game.tbFighter(k); const d = (x && x.mdef) || {}; return d.snake || d.blocks === false || d.flight || d.id === 'ad_sponsor'; })) continue;
      stats.overlap++;
      const mm = curId.split('@')[0]; (stats.overlapBy = stats.overlapBy || {})[mm] = (stats.overlapBy[mm] || 0) + 1;
      note(curId, '', `${m.key}'s turn put ${pr}` + (VERBOSE ? ' :: ' + say.slice(-6).join(' | ') : ''));
    }
  }

  // Move promises are about where the walk ends, before anyone else acts: a
  // move that spends the last step of a turn already acted ends the turn,
  // so the check runs on the first end-turn/advance after it.
  let arrival = null;
  for (const fn of ['tbPlayerEndTurn', 'tbAdvance']) {
    const orig = Game[fn];
    Game[fn] = function () { if (arrival) { const a = arrival; arrival = null; a(); } return orig.apply(this, arguments); };
  }
  const trace = [];
  if (DEBUG) {
    const ost = Game.tbBeamSweepTick;
    Game.tbBeamSweepTick = function (m, tg, vis) { const a0 = tg.angle; const r = ost.apply(this, arguments); const p = Game.tbFighter('p'); trace.push(`tick${vis ? 'v' : 'D'} ${a0 != null ? a0.toFixed(3) : '-'}->${tg.angle.toFixed(3)} p${p.mx},${p.my} lane ${(tg.cells || []).map(c => c.cx + ',' + c.cy).join(' ')}`); return r; };
  }
  const say = [];
  const origSay = Game.say;
  Game.say = function (s) { say.push(String(s)); return origSay.apply(this, arguments); };

  for (let si = 0; si < SEEDS; si++) {
    const seed = SEED0 + si;
    mons.forEach((mid) => {
      const mi = all.indexOf(mid); // stable across --only, for reproduction
      Math.random = K.H.mulberry32((seed * 7919 + mi * 104729) >>> 0);
      let rs = (seed * 31 + mi) >>> 0;
      const rnd = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const knows = ((si + mi) % 2) === 0;
      curId = mid + '@' + seed;
      try {
        // Met alone in the wild (scripts/lib/fight-fixture.js): the ground kind
        // rotates so cover and water vary; every third fight carries a spear and
        // a bow, so reach and shooting are offered too.
        // Titans and campaign pieces are met as the game opens them: with
        // their muster (a prepared allied fire), or, every other seed for the
        // three titans, alone (fight-fixture.js meetTitan).
        const md0 = Game.data.monsters.find(x => x.id === mid) || {};
        if (md0.campaignOnly || (Game.isTitan && Game.isTitan(mid))) F.meetTitan(Game, mid, { i: si + mi, known: knows, hp: 400, alone: Game.isTitan(mid) && ((si + mi) % 2) === 1 });
        else F.meet(Game, mid, { i: si + mi, known: knows, hp: 400, kit: (mi % 3 === 0) ? { weapon: 'hunting_spear', bow: 'bow', arrows: 'arrow', arrowN: 6 } : null });
      } catch (e) { stats.errors++; note(mid, seed, 'start: ' + e.message); return; }
      if (!Game.tbfight) {
        // A titan or piece the fixture could not open is a failure, not a skip.
        const md1 = Game.data.monsters.find(x => x.id === mid) || {};
        if (md1.campaignOnly || (Game.isTitan && Game.isTitan(mid))) { stats.notCovered[mid] = 1; return; }
        // It left before the first turn (a sessile thing out of its own reach,
        // a drifter): nothing to choose. Counted, and must stay rare.
        stats.leftAtStart = (stats.leftAtStart || 0) + 1; if (VERBOSE) note(mid, seed, 'left at start: ' + say.slice(-3).join(' | ')); return;
      }
      stats.fights++;
      const f0 = Game.tbfight;
      const mdef = Game.data.monsters.find(x => x.id === mid) || {};
      const attackNames = new Set([((mdef.attack || {}).name)].concat((mdef.attacks || []).map(a => a.name)).filter(Boolean));
      let guard = 0;
      // A coalition fight (twenty blades on a 24-square field) is slow to
      // step: its promises are checked over its first 40 turns.
      const turns = f0.fighters.some(x => x.kind === 'ally') ? 40 : 120;
      while (Game.tbfight === f0 && !f0.over && guard++ < turns && !Game.over) {
        if (!Game.tbIsPlayerTurn()) { try { Game.tbAdvance(); } catch (e) { stats.errors++; note(mid, seed, 'advance: ' + e.message); break; } continue; }
        stats.turns++;
        let fc;
        try { fc = Game.fightChoices(); } catch (e) { stats.errors++; note(mid, seed, 'choices: ' + e.message); break; }
        const list = fc.choices;
        const knownNow = f0.fighters.some(x => (x.kind === 'monster' || x.kind === 'hostile') && x.alive && Game.encTelegraphKnown(x));
        // Its health shows as a number only once its attack is survived.
        for (const fr of (fc.scene || {}).foes || []) {
          const m = Game.tbFighter(fr.key);
          if (m && !Game.encTelegraphKnown(m) && fr.hp != null) { stats.hpLeak++; note(mid, seed, `${fr.key} health shown before it is known`); }
          if (!fr.look) { stats.hpLeak++; note(mid, seed, `${fr.key} has no look`); }
        }
        if (!knownNow) {
          if (list.some(c => c.id === 'move:clear')) { stats.unknownLeak++; note(mid, seed, 'unknown monster offered clear'); }
          for (const c of list) for (const n of attackNames) if (n && n.length > 3 && (c.label + ' ' + c.promise).includes(n)) { stats.unknownLeak++; note(mid, seed, `unknown names "${n}" in ${c.id}`); }
        }
        let pick = list.find(c => c.id === 'move:clear');
        if (pick) {
          stats.clearOffered++;
          if (CONTROL) {
            // Break the promise on purpose: walk to a reachable square the
            // landing attack will hit, if there is one.
            const keys = pick.check.keys;
            const m = Game.tbFighter(keys[0]);
            const p = Game.tbFighter('p');
            let bad = null;
            for (let y = 0; y <= Game.tbGridMax() && !bad; y++) for (let x = 0; x <= Game.tbGridMax() && !bad; x++) {
              if (Math.max(Math.abs(x - p.mx), Math.abs(y - p.my)) > p.moveLeft) continue;
              const path = Game.findPath(p.mx, p.my, x, y);
              if (!path || path.length > p.moveLeft || Game.tbBlocked(x, y)) continue;
              if (Game.fightClearSquare(m, m.telegraph, x, y, path) === false) bad = [x, y];
            }
            if (bad) pick = Object.assign({}, pick, { dest: bad });
          }
          const m = Game.tbFighter(pick.check.keys[0]);
          watch = { m, tg: m.telegraph };
          trace.length = 0;
          if (DEBUG) trace.push(`pick ${pick.dest} from ${Game.tbFighter('p').mx},${Game.tbFighter('p').my} m ${m.mx},${m.my} angle ${m.telegraph.angle} firing ${m.telegraph.firing} mv ${Game.tbFighter('p').moveLeft} acted ${Game.tbFighter('p').acted}`);
          landed.length = 0;
          const bx = Game.tbFighter('p').mx, by = Game.tbFighter('p').my;
          const r0 = f0.round;
          if (CONTROL) Game.tbPlayerMove(pick.dest[0], pick.dest[1]); else Game.fightChoose(pick.id);
          const p = Game.tbFighter('p');
          if (p && p.mx === bx && p.my === by && Game.tbfight === f0 && !f0.over) { stats.moveRefused++; note(mid, seed, 'clear did not move'); }
          // Stay put: act without moving, then end the turn.
          // (Only within the same turn: a move or an action that ends the turn
          // lets the round run, and the next turn is not this one.)
          const same = () => Game.tbfight === f0 && !f0.over && Game.tbIsPlayerTurn() && f0.round === r0;
          if (same()) {
            const acts = Game.fightChoices().choices.filter(c => c.group === 'act' && !/^act:(talk|offer)/.test(c.id));
            const a = acts.find(c => c.id.startsWith('act:strike')) || acts[Math.floor(rnd() * acts.length)];
            if (a) Game.fightChoose(a.id);
            if (same()) {
              const end = Game.fightChoices().choices.find(c => c.group === 'end');
              if (end) Game.fightChoose(end.id);
            }
          }
          // Let the round run to the player's next turn.
          let g2 = 0;
          while (Game.tbfight === f0 && !f0.over && !Game.tbIsPlayerTurn() && g2++ < 40) Game.tbAdvance();
          // Landings after the next turn began are not this promise's.
          for (let i = landed.length - 1; i >= 0; i--) if (landed[i].round > r0 + 1) landed.splice(i, 1);
          for (const L of landed) {
            stats.clearLanded++;
            if (L.hit) { stats.clearBroken++; note(mid, seed, `clear broken: ${pick.dest} hit by ${L.m.key} (${(watch.tg.pattern || {}).type}/${watch.tg.kind})` + (DEBUG ? '\n    ' + trace.join('\n    ') : '')); }
          }
          watch = null;
          continue;
        }
        // Otherwise, random among what is offered (rarely an escape).
        const r = rnd();
        const pool = list.filter(c => c.group !== 'escape' || (f0.round > 2 && r < 0.08));
        const moves = pool.filter(c => c.group === 'move');
        const c = (moves.length && r < 0.45) ? moves[Math.floor(rnd() * moves.length)] : pool[Math.floor(rnd() * pool.length)];
        if (!c) break;
        const p0 = Game.tbFighter('p');
        const bx = p0.mx, by = p0.my;
        let plan = null;
        let inv0 = 0;
        if (c.group === 'escape') {
          plan = Game.fightEscapePlan(c.id.split(':')[1]);
          inv0 = (Game.state.scholar.inventory || []).length;
          // The rule as decided (OPEN-QUESTIONS escape): you run at your laden
          // speed, or unladen when you drop the pack; a chaser is outrun only
          // when no faster than that (it keeps pace and tires, as the grid's
          // chase does), caught when faster or relentless; dropping only helps.
          if (plan && plan.ok) {
            const spd = (m) => m.speed || (m.mdef || {}).speed || 3;
            const laden = Game.playerSpeed();
            const why = [];
            if (plan.mode === 'haul' && plan.speed !== laden) why.push(`haul speed ${plan.speed} vs laden ${laden}`);
            if (plan.mode === 'drop' && plan.speed < laden) why.push('dropping made you slower');
            for (const x of plan.outrun) if ((x.m.mdef || {}).follows !== false && spd(x.m) > plan.speed) why.push(`${x.m.key} outrun at speed ${spd(x.m)} vs ${plan.speed}`);
            for (const x of plan.caught) if (spd(x.m) <= plan.speed && !(x.m.mdef || {}).relentless) why.push(`${x.m.key} caught though slower`);
            const other = Game.fightEscapePlan(plan.mode === 'drop' ? 'haul' : 'drop');
            const h = plan.mode === 'haul' ? plan : other, d = plan.mode === 'drop' ? plan : other;
            if (h && d && h.ok && d.ok && h.clear && !d.clear) why.push('hauling clear but dropping caught');
            if (why.length) { stats.escapeRule++; note(mid, seed, 'escape rule: ' + why.join('; ')); }
          }
        }
        let res;
        let checkMove = null;
        if (c.group === 'move') {
          checkMove = () => {
          stats.moves++;
          const p = Game.tbFighter('p');
          const over = Game.tbfight !== f0 || f0.over;
          if (!over && p && p.mx === bx && p.my === by) { stats.moveRefused++; note(mid, seed, c.id + ' did not move'); }
          else if (!over && p) {
            const ck = c.check || {};
            const at = (k) => Game.tbFighter(k);
            let ok = true;
            if (p.mx !== c.dest[0] || p.my !== c.dest[1]) ok = false;
            else if (ck.kind === 'cover') { stats.cover++; ok = ck.keys.every(k => { const m = at(k); return !m || !m.alive || !Game.canSee(m.mx, m.my, p.mx, p.my); }); if (!ok) stats.coverBroken++; }
            else if (ck.kind === 'close') { const m = at(ck.key); ok = !m || Game.fighterDistTo(m, p.mx, p.my) <= ck.range; }
            else if (ck.kind === 'dist' || ck.kind === 'side') { const m = at(ck.key); ok = !m || Game.fighterDistTo(m, p.mx, p.my) === ck.d; }
            else if (ck.kind === 'mindist') { const fs = f0.fighters.filter(x => (x.kind === 'monster' || x.kind === 'hostile') && x.alive && !x.fled); ok = !fs.length || Math.min(...fs.map(m => Game.fighterDistTo(m, p.mx, p.my))) === ck.d;
              // "Out of its reach: no free blow if you run" — the escape's own plan agrees.
              if (ok && ck.outOfReach) { const e = Game.fightEscapePlan('haul'); if (e && e.ok && e.blows.length) ok = false; } }
            else if (ck.kind === 'route') {
              // The way round: the promised steps still to walk, by findPath.
              const m = at(ck.key), gm = Game.tbGridMax(), d = Game.genDetail(Game.map.px, Game.map.py);
              if (m) { let best = 99;
                for (let y = 0; y <= gm; y++) for (let x = 0; x <= gm; x++) {
                  if (Game.fighterDistTo(m, x, y) > ck.range || Game.cellProps(d[y] && d[y][x]).blocks || Game.tbBlocked(x, y)) continue;
                  const pth = (x === p.mx && y === p.my) ? [] : Game.findPath(p.mx, p.my, x, y);
                  if (pth) best = Math.min(best, pth.length);
                }
                ok = best === ck.d; } }
            else if (ck.kind === 'behind') { const m = at(ck.key); ok = !m || Game.fighterDistTo(m, p.mx, p.my) === 1; }
            else if (ck.kind === 'beside') ok = Math.max(Math.abs(ck.x - p.mx), Math.abs(ck.y - p.my)) <= 1;
            else if (ck.kind === 'near') ok = Math.max(Math.abs(ck.x - p.mx), Math.abs(ck.y - p.my)) === ck.d;
            else if (ck.kind === 'together') { const a = at(ck.key); ok = !a || Math.max(Math.abs(a.mx - p.mx), Math.abs(a.my - p.my)) <= 1; }
            if (!ok) { stats.moveBroken++; note(mid, seed, `${c.id} ended at ${p.mx},${p.my} (dest ${c.dest}): ${c.promise}`); }
          }
          };
          arrival = checkMove;
        }
        try { res = Game.fightChoose(c.id); } catch (e) { stats.errors++; note(mid, seed, c.id + ': ' + e.message); break; }
        if (arrival) { const a = arrival; arrival = null; a(); }
        // An offered strike is one the engine takes (never refused unseen).
        if (/^act:strike:/.test(c.id)) { stats.strikes++; if (res && res.ok === false) { stats.strikeRefused++; note(mid, seed, `${c.id} refused: ${c.promise}`); } }
        if (c.group === 'escape' && plan && plan.ok) {
          stats.escapes++;
          const over = Game.tbfight !== f0 || f0.over;
          const died = Game.over || !Game.tbFighter('p') || (Game.tbFighter('p').hp || 0) <= 0;
          if (plan.clear && !(over && (f0.result === 'fled')) && !died) { stats.escapeBroken++; note(mid, seed, `escape said clear, result ${f0.result}`); }
          if (!plan.clear && over && f0.result === 'fled') { stats.escapeBroken++; note(mid, seed, 'escape said caught, but fled'); }
          // The price: dropping leaves exactly the take behind.
          const inv1 = (Game.state.scholar.inventory || []).length;
          if (!died && plan.mode === 'drop' && inv0 - inv1 !== plan.take.n) { stats.escapeBroken++; note(mid, seed, `drop left ${inv0 - inv1}, said ${plan.take.n}`); }
          if (!died && plan.mode === 'haul' && inv1 !== inv0) { stats.escapeBroken++; note(mid, seed, `haul lost ${inv0 - inv1} things`); }
        }
      }
      const res = f0.over ? (f0.result || '?') : 'open';
      stats.results[res] = (stats.results[res] || 0) + 1;
      if (Game.tbfight && !Game.tbfight.over) { try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; } }
      if (Game.over) { Game.over = false; }
    });
  }
  Game.say = origSay;
  Game.fighterInCells = origIn;
  Game.tbMonsterTurn = origTurn;

  console.log(JSON.stringify(stats));
  if (VERBOSE || broken.length) console.log(broken.join('\n'));
  if (CONTROL) {
    // The control must show the observer catching the broken promise.
    T.ok('control: a clear move walked into the attack is caught', stats.clearBroken > 0, `${stats.clearBroken} caught of ${stats.clearLanded} landed`);
    const r = T.done();
    // Inverted: the control run "passes" only by failing the promise check.
    process.exitCode = stats.clearBroken > 0 ? 1 : 0;
    return r;
  }
  const nc = Object.keys(stats.notCovered);
  T.ok(`fights ran (${stats.fights}, ${stats.leftAtStart || 0} left before the first turn, of ${mons.length * SEEDS}; titans and campaign pieces not opened: ${nc.join(', ') || 'none'})`, stats.fights + (stats.leftAtStart || 0) === mons.length * SEEDS && (stats.leftAtStart || 0) <= Math.ceil(0.03 * mons.length * SEEDS) && nc.length === 0);
  T.ok(`clear offered and landed (${stats.clearOffered} offered, ${stats.clearLanded} landed)`, ONLY ? true : stats.clearLanded > 0);
  T.ok(`clear holds when the attack lands (${stats.clearBroken} broken)`, stats.clearBroken === 0);
  T.ok(`escape follows the speed rule (${stats.escapeRule} broken)`, stats.escapeRule === 0);
  T.ok(`one body per square (${stats.overlap} overlaps)`, stats.overlap === 0);
  T.ok(`cover blocks sight (${stats.cover} taken, ${stats.coverBroken} broken)`, stats.coverBroken === 0);
  T.ok(`moves end where they say (${stats.moves} moves, ${stats.moveBroken} broken)`, stats.moveBroken === 0);
  T.ok(`offered moves move you (${stats.moveRefused} refused)`, stats.moveRefused === 0);
  T.ok(`escape does what it said (${stats.escapes} escapes, ${stats.escapeBroken} broken)`, stats.escapeBroken === 0);
  T.ok(`unknown monsters: movement facts only (${stats.unknownLeak} leaks)`, stats.unknownLeak === 0);
  T.ok(`health in words until its attack is survived (${stats.hpLeak} leaks)`, stats.hpLeak === 0);
  T.ok(`offered strikes are taken (${stats.strikes} strikes, ${stats.strikeRefused} refused)`, stats.strikes > 0 && stats.strikeRefused === 0);
  T.ok(`no errors (${stats.errors})`, stats.errors === 0);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
