#!/usr/bin/env node
// Standoff (Steve 2026-12-14, 2026-12-15): a monster on your place is met in
// that place and played, not picked from a menu of gambles, and not on a
// separate board either ("not two games glued together"): the moves are
// plain choices walked through microMove, the grid only for the fight.
// Proves on the real engine: each move is real steps the monster answers
// one by one, and a walk stops when it notices you more; backing out of a
// warning deer's ground calms it; cover hides you; lying low outlasts it;
// leaving under its eye walks to the edge first; a place action with a
// monster here walks there for real; where its attention is comes from its own
// stance and line of sight; leaving is free unseen, needs the edge of the
// clearing once it is watching, and starts the fight when it is close
// enough to cut you off (further for a follower that is faster than you);
// a refused leave walks and charges nothing; the unseen can be struck first;
// quiet (Soft Step) lets you closer before a grazing deer notices; the deer
// warns once, and you hear it lock on.
// Usage: node scripts/test-standoff.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { giveAbility, openSlots } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;
  ok('standoff reads the board, with no odds table', typeof Game.standoffRead === 'function' && typeof Game.standoffLeave === 'function' && !Game.data.standoff && !Game.standoffChoose);

  // Step off Haven onto a neighbouring place.
  const home = { x: Game.map.px, y: Game.map.py };
  let away = null;
  for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
    const t = Game.tileAt(home.x + dx, home.y + dy);
    if (t && !(Game.isSafeTile && Game.isSafeTile(home.x + dx, home.y + dy))) { away = { x: home.x + dx, y: home.y + dy }; break; }
  }
  await quietLog(() => Game.travelTo(away.x, away.y));
  ok('stood on a place off Haven', Game.map.px === away.x && Game.map.py === away.y);
  // Nobody else on this board: the monster's nearest target is you.
  Game.state.village.positions = {};

  const clear = () => {
    if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    Game.tbfight = null;
    let m; while ((m = Game.playerMonster())) Game.removeWorldMonster(m);
    s.health = Game.maxHealth ? Game.maxHealth() : 100;
  };
  const spawn = (id, at, extra) => { clear(); Game.spawnWorldMonster({ id }, Game.map.px, Game.map.py, Object.assign({ mx: at[0], my: at[1] }, extra || {})); return Game.playerMonster(); };
  const put = (p) => { s.mx = p[0]; s.my = p[1]; };
  const rnd = Math.random;
  const withRoll = (v, fn) => { Math.random = () => v; try { return fn(); } finally { Math.random = rnd; } };

  // Squares on this board, from the game's own grid and line of sight.
  const detail = Game.genDetail(Game.map.px, Game.map.py);
  const open = (x, y) => x >= 0 && y >= 0 && x <= 8 && y <= 8 && !Game.cellProps(detail[y] && detail[y][x]).blocks;
  const cells = [];
  for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) if (open(x, y)) cells.push([x, y]);
  const d = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  const sees = (a, b) => Game.canSee(a[0], a[1], b[0], b[1]);
  const edge = (p) => p[0] === 0 || p[1] === 0 || p[0] === 8 || p[1] === 8;
  function find(pred) {
    for (const M of cells) for (const P of cells) if (d(M, P) > 0 && pred(M, P)) return [M, P];
    return null;
  }
  // A spot where the move under test is actually open (the place's own
  // trees and walls decide that, so the test asks the engine, not a guess).
  function laneFor(pred, id, extra, moveId, check) {
    for (const M of cells) for (const P of cells) {
      if (d(M, P) === 0 || !pred(M, P)) continue;
      spawn(id, M, Object.assign({}, extra || {})); put(P);
      if (Game.standoffMoves().some(x => x.id === moveId && (!check || check(x)))) return [M, P];
    }
    return null;
  }

  // ---- where its attention is ----
  const inSight = find((M, P) => sees(M, P) && d(M, P) >= 3 && !edge(P));
  let m = spawn('gallowdeer', inSight[0]); put(inSight[1]);
  let sd = Game.standoffRead();
  ok('a grazing deer in sight has not seen you', sd && sd.aware === 'unaware' && sd.shown && sd.label === "Hasn't seen you", JSON.stringify(sd));
  ok('unseen, leaving is free and says so', sd.leave.ok && sd.leave.kind === 'clean' && /seen/.test(sd.leave.why));
  const hidden = find((M, P) => !sees(M, P) && d(M, P) >= 2);
  if (hidden) {
    m = spawn('gallowdeer', hidden[0], { stance: 'hungry' }); put(hidden[1]);
    sd = Game.standoffRead();
    ok('behind cover even a hunting monster cannot see you', sd.aware === 'lost' && sd.leave.ok, JSON.stringify(sd));
  } else ok('behind cover (no cover on this board, seed ' + seed + ')', true);
  m = spawn('gallowdeer', inSight[0], { stance: 'territorial', warned: true }); put(inSight[1]);
  sd = Game.standoffRead();
  ok('a deer that has warned you is warning you off', sd.aware === 'warning' && sd.label === 'Warning you off');
  m.stance = 'hungry';
  ok('a hungry monster in sight is coming for you', Game.standoffRead().aware === 'coming');
  m.stance = 'ambush';
  sd = Game.standoffRead();
  // Design change 2026-12-15 (Steve: "not two games glued together"): no
  // board before the fight. A lurking monster stays unshown; a frightened
  // one is drawn in the place, with nothing to do about it but run it down.
  ok('a lurking monster is not shown (you would not know it is there)', sd.aware === 'lurking' && !sd.shown && sd.leave.ok && !sd.moves.length);
  m.stance = 'fearful';
  sd = Game.standoffRead();
  ok('a frightened monster is shown, with no moves to make about it', sd.shown && sd.aware === 'fearful' && !sd.moves.length);

  // ---- leaving, watched ----
  const plan = { kind: 'home', target: home, path: [home], legs: 1 };
  m = spawn('gallowdeer', inSight[0], { stance: 'territorial', warned: true }); put(inSight[1]);
  ok('watched mid-board: leaving is refused until you reach the edge', Game.standoffLeave().kind === 'blocked');
  Game.journeyStart(plan);
  let k0 = s.kcal, t0 = s.dayTicks || 0;
  const held = await quietLog(() => Game.journeyLeg());
  ok('a refused leave walks nothing, charges nothing, starts no fight', !held.ok && held.interrupted === 'watched' && Game.map.px === away.x && s.kcal === k0 && (s.dayTicks || 0) === t0 && !Game.inCombat(), JSON.stringify(held));

  const farEdge = find((M, P) => edge(P) && sees(M, P) && d(M, P) >= 3);
  m = spawn('gallowdeer', farEdge[0], { stance: 'territorial', warned: true }); put(farEdge[1]);
  ok('watched, at the edge and out of reach: you can slip out', Game.standoffLeave().kind === 'edge');
  Game.journeyStart(plan);
  const slip = await quietLog(() => Game.journeyLeg());
  ok('slipping out at the edge walks the leg', slip.ok && Game.map.px === home.x && Game.map.py === home.y, JSON.stringify(slip));
  await quietLog(() => Game.travelTo(away.x, away.y));
  Game.state.village.positions = {};

  const nearEdge = find((M, P) => edge(P) && d(M, P) === 1);
  m = spawn('gallowdeer', nearEdge[0], { stance: 'territorial', warned: true }); put(nearEdge[1]);
  ok('watched, at the edge but beside it: it will cut you off, and says so first', Game.standoffLeave().kind === 'caught' && /cut you off/.test(Game.standoffLeave().why));
  Game.journeyStart(plan);
  k0 = s.kcal; t0 = s.dayTicks || 0;
  const cut = await quietLog(() => Game.journeyLeg());
  ok('cut off: the fight starts and nothing is walked or charged', !cut.ok && cut.caught && Game.inCombat() && Game.map.px === away.x && s.kcal === k0 && (s.dayTicks || 0) === t0, JSON.stringify(cut));
  clear();

  // A follower that is faster than you reaches further than the deer does:
  // one square past the deer's own reach.
  const ps = Game.playerSpeed();
  const deerReach = Math.max(1, 1 + Math.sign(4 - ps)); // keeps to its ground, speed 4
  // In its sight (the board's own trees can hide a square two away).
  const two = find((M, P) => edge(P) && d(M, P) === deerReach + 1 && sees(M, P));
  const wolf = (Game.data.monsters || []).find(x => x.id === 'hushwolf');
  m = spawn('gallowdeer', two[0], { stance: 'territorial', warned: true }); put(two[1]);
  const deerAt2 = Game.standoffLeave().kind;
  m = spawn('hushwolf', two[0], { stance: 'hungry' }); put(two[1]);
  const wolfAt2 = Game.standoffLeave().kind;
  ok('just past the deer\'s reach: the deer keeps to its ground, the pack follows you out', deerAt2 === 'edge' && wolfAt2 === 'caught' && wolf.follows, deerAt2 + ' / ' + wolfAt2);
  Game.journeyEnd();

  // ---- strike first ----
  m = spawn('gallowdeer', inSight[0]); put(inSight[1]);
  const st1 = await quietLog(() => Game.standoffStrike());
  let deer = Game.tbfight && Game.tbfight.fighters.find(f => f.kind === 'monster');
  ok('unseen: you strike first, on your turn', st1.first && Game.inCombat() && Game.tbIsPlayerTurn());
  ok('unseen: the deer hesitates its first turn', deer && deer.hesitate >= 1 && deer._unaware === true);
  m = spawn('gallowdeer', inSight[0], { stance: 'territorial', warned: true }); put(inSight[1]);
  const st2 = await quietLog(() => Game.standoffStrike());
  deer = Game.tbfight && Game.tbfight.fighters.find(f => f.kind === 'monster');
  ok('seen: no first strike', !st2.first && Game.inCombat() && deer && !deer._unaware);
  clear();

  // ---- the deer notices you, on its own turn ----
  const lane = find((M, P) => d(M, P) === 5 && sees(M, P) && cells.some(Q => d(M, Q) === 4 && sees(M, Q) && d(P, Q) === 1));
  if (lane) {
    const [M, P5] = lane;
    const P4 = cells.find(Q => d(M, Q) === 4 && sees(M, Q) && d(P5, Q) === 1);
    const heard = [];
    const realAudio = Game.audioEvent;
    Game.audioEvent = function (name, data) { heard.push(name); return realAudio.call(this, name, data); };
    const said = [];
    const realSay = Game.say;
    Game.say = function (t, ...rest) { said.push(String(t)); return realSay.call(this, t, ...rest); };
    m = spawn('gallowdeer', M); put(P5);
    await quietLog(() => withRoll(0.99, () => Game.monsterTurn()));
    ok('five squares off, in sight: the grazing deer notices you', m.stance === 'territorial', m.stance);
    const wary = Game.standoffRead();
    ok('noticed but outside its ground: it knows you are here, lets you go, and cannot be struck first', wary.aware === 'wary' && wary.leave.ok && wary.label === "Knows you're here", JSON.stringify(wary));
    put(P4); // within its ground: it warns
    await quietLog(() => withRoll(0.99, () => Game.monsterTurn()));
    Game.say = realSay;
    const warns = said.filter(t => /legs lock/i.test(t));
    ok('then it warns you, and you hear it lock on', m.warned && heard.includes('gallowdeerAim'), heard.join(','));
    ok('the warning is said once, not twice', warns.length === 1, said.join(' | '));
    Game.audioEvent = realAudio;

    openSlots(Game, 4);
    giveAbility(Game, 'soft_step', { force: true });
    m = spawn('gallowdeer', M); put(P5);
    await quietLog(() => withRoll(0.99, () => Game.monsterTurn()));
    ok('Soft Step: at five squares it does not look up', m.stance === 'grazing', m.stance);
    put(P4);
    await quietLog(() => withRoll(0.99, () => Game.monsterTurn()));
    ok('Soft Step: at four it does', m.stance === 'territorial', m.stance);
  } else ok('notice lane (no five-square sightline on this board, seed ' + seed + ')', true);

  // ---- moves in the place's own space ----
  clear();
  let turns = 0;
  const realTurn = Game.monsterTurn;
  Game.monsterTurn = function () { turns++; return realTurn.apply(this, arguments); };
  const heat = { lost: 0, unaware: 1, fearful: 1, lurking: 1, wary: 2, watching: 3, warning: 4, coming: 5 };

  // Every move says what it will do before you press it.
  m = spawn('gallowdeer', inSight[0]); put(inSight[1]);
  sd = Game.standoffRead();
  ok('moves are offered with what they will do', sd.moves.length >= 1 && sd.moves.every(x => x.label && x.why && Array.isArray(x.steps)), JSON.stringify(sd.moves));

  // Into cover: walked square by square, it answers each one, and you end out of its sight.
  const coverLane = laneFor((M, P) => sees(M, P) && d(M, P) >= 7, 'gallowdeer', {}, 'cover');
  if (coverLane) {
    m = spawn('gallowdeer', coverLane[0]); put(coverLane[1]);
    const cv = Game.standoffMoves().find(x => x.id === 'cover');
    if (cv) {
      turns = 0; k0 = s.kcal;
      const r = await quietLog(() => withRoll(0.99, () => Game.standoffMove('cover')));
      const now = Game.standoffRead();
      ok('into cover: real steps, the monster answers each', r.steps >= 1 && turns === r.steps && s.kcal < k0, JSON.stringify(r) + ' turns ' + turns);
      ok('into cover: you end out of its sight (or stop the moment it notices)', (r.stop === 'done' && now && now.aware === 'lost') || r.stop === 'seen' || r.stop === 'fight', JSON.stringify(r) + ' ' + (now && now.aware));
    } else ok('into cover (no cover reachable here, seed ' + seed + ')', true);
  } else ok('into cover lane (none on this board, seed ' + seed + ')', true);

  // Close in on a grazing deer: the walk stops the moment it notices you.
  const longLane = laneFor((M, P) => sees(M, P) && d(M, P) === 7 && !edge(P), 'gallowdeer', {}, 'close');
  if (longLane) {
    m = spawn('gallowdeer', longLane[0]); put(longLane[1]);
    const cl = Game.standoffMoves().find(x => x.id === 'close');
    turns = 0;
    const r = await quietLog(() => withRoll(0.99, () => Game.standoffMove('close')));
    const now = Game.standoffRead();
    const seenAt = d([m.mx, m.my], [s.mx, s.my]);
    ok('close in: offered, said before you press it', cl && /paces/.test(cl.why), JSON.stringify(cl));
    ok('close in: the walk stops when it notices you, and you choose again from there', r.stop === 'seen' ? (now && heat[now.aware] > heat.unaware && seenAt <= 5 && r.steps <= cl.steps.length) : (r.stop === 'done' && now && (now.aware === 'unaware' || now.aware === 'lost')), JSON.stringify(r) + ' at ' + seenAt + ' ' + (now && now.aware));
  } else ok('close-in lane (none on this board, seed ' + seed + ')', true);

  // Back off out of a warning deer's ground: it lets you go, no fight.
  // (A spot where the engine itself promises it lets you go: then it must.)
  const ground = laneFor((M, P) => sees(M, P) && d(M, P) === 4, 'gallowdeer', { stance: 'territorial', warned: true, warnTurns: 0 }, 'back', x => /lets you go/.test(x.why));
  if (ground) {
    m = spawn('gallowdeer', ground[0], { stance: 'territorial', warned: true, warnTurns: 0 }); put(ground[1]);
    const bk = Game.standoffMoves().find(x => x.id === 'back');
    const r = await quietLog(() => withRoll(0.99, () => Game.standoffMove('back')));
    ok('back off at four paces: out of its ground, it says it lets you go', bk && /lets you go/.test(bk.why) && !bk.risky, JSON.stringify(bk));
    const after = Game.standoffRead();
    // It stands down when it sees you leave its ground; out of its sight it simply cannot follow.
    ok('back off at four paces: no fight; it stands down, or has lost sight of you', !Game.inCombat() && r.steps >= 1 && (!m.warned || (after && after.aware === 'lost')), JSON.stringify(r) + ' warned ' + m.warned + ' ' + (after && after.aware));
  } else ok('ground lane (none on this board, seed ' + seed + ')', true);
  // Inside its ground, backing off is marked as the risk it is.
  const tight = laneFor((M, P) => sees(M, P) && d(M, P) === 2, 'gallowdeer', { stance: 'territorial', warned: true, warnTurns: 0 }, 'back');
  if (tight) {
    m = spawn('gallowdeer', tight[0], { stance: 'territorial', warned: true, warnTurns: 0 }); put(tight[1]);
    const bk = Game.standoffMoves().find(x => x.id === 'back');
    ok('back off at two paces: marked risky, it may charge first', bk && bk.risky && /if it lets you/.test(bk.why), JSON.stringify(bk));
  } else ok('tight lane (none on this board, seed ' + seed + ')', true);

  // Lie low out of its sight: its turns pass until it loses your trail or finds you.
  const lowLane = laneFor((M, P) => !sees(M, P) && d(M, P) >= 2, 'gallowdeer', { stance: 'hungry' }, 'low');
  if (lowLane) {
    m = spawn('gallowdeer', lowLane[0], { stance: 'hungry' }); put(lowLane[1]);
    const lo = Game.standoffMoves().find(x => x.id === 'low');
    turns = 0;
    const r = await quietLog(() => Game.standoffMove('low'));
    ok('lie low: offered only out of its sight', !!lo, JSON.stringify(Game.standoffMoves()));
    ok('lie low: its own turns pass, and it loses you or finds you', turns >= 1 && ['gone', 'seen', 'fight', 'done'].includes(r.stop) && (r.stop !== 'gone' || !Game.playerMonster()), JSON.stringify(r) + ' turns ' + turns);
  } else ok('lie low (no cover on this board, seed ' + seed + ')', true);
  clear();

  // Leaving under its eye: the edge first, walked, then the leg.
  const outs = cells.filter(edge);
  const mid = find((M, P) => sees(M, P) && d(M, P) >= 4 && !edge(P) && outs.some(E => { const q = Game.findPath(P[0], P[1], E[0], E[1]); return q && q.length && !q.some(([x, y]) => x === M[0] && y === M[1]); }));
  m = spawn('hushwolf', mid[0], { stance: 'cautious', cautiousTurns: 0 }); put(mid[1]);
  const gp = Game.standoffGoPlan();
  const last = gp.steps[gp.steps.length - 1];
  ok('watched mid-place: going on walks to the edge first, and says so', gp.kind === 'walk' && last && edge(last) && /edge/.test(gp.why) && gp.ok, JSON.stringify(gp));
  turns = 0;
  const wo = await quietLog(() => Game.standoffWalkOut());
  ok('walking out: real steps it answers; at the edge, or stopped the moment it turns on you', turns >= 1 && ((wo.ok && wo.atEdge && edge([s.mx, s.my])) || wo.stop === 'seen' || wo.stop === 'fight'), JSON.stringify(wo) + ' turns ' + turns);
  clear();

  // A place action with a monster here walks there for real.
  // Two squares with a walk between them (the board's trees can wall a
  // corner off), and a deer that has them in sight.
  const walkBetween = (a, b) => { const q = Game.findPath(a[0], a[1], b[0], b[1]); return !!(q && q.length); };
  let far = null, near = null;
  for (const F of cells) { if (far) break; if (d(F, [4, 4]) < 3) continue; const N = cells.find(c => d(c, F) >= 4 && d(c, [4, 4]) >= 3 && walkBetween(c, F)); if (N) { far = F; near = N; } }
  if (far && near) {
    clear(); put(near); turns = 0;
    Game.areaPrepare(far[0], far[1]);
    const noMon = turns;
    const deerAt = cells.find(c => d(c, near) >= 6 && d(c, far) >= 6 && sees(c, near)) || cells.find(c => d(c, near) >= 4 && sees(c, near));
    spawn('gallowdeer', deerAt); put(near); turns = 0;
    await quietLog(() => withRoll(0.99, () => Game.areaPrepare(far[0], far[1])));
    ok('a place action: no monster, no turns; a monster here answers every step', noMon === 0 && turns >= 1, noMon + ' / ' + turns);
  } else ok('area lane (none on this board, seed ' + seed + ')', true);
  Game.monsterTurn = realTurn;

  clear();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
