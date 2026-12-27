#!/usr/bin/env node
// Risk is learned (Steve 2026-12-15): "Risk is learned, not given. It's a
// historical calc based only on survivor accounts." Proves on the real
// engine: a place nobody has told of shows no risk; terrain alone adds
// nothing; a fight lived through, a monster walked away from, an animal that
// hurt you and you lived, and a body found or brought home each add an
// account after the fact; a death with no survivor adds nothing until the
// village brings the body home; accounts fade with age; places where
// monsters keep turning up count more.
// Usage: node scripts/test-place-risk.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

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
  const home = { x: Game.map.px, y: Game.map.py };
  const near = [];
  for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const x = home.x + dx, y = home.y + dy;
    if (Game.tileAt(x, y) && !Game.isSafeTile(x, y)) near.push({ x, y });
  }
  const [A, B, C, D] = near;
  const rnd = Math.random;
  const withRoll = (v, fn) => { Math.random = () => v; try { return fn(); } finally { Math.random = rnd; } };
  const clearMon = () => { let m; while ((m = Game.playerMonster())) Game.removeWorldMonster(m); };
  const goTo = async (p) => { await quietLog(() => Game.travelTo(p.x, p.y)); clearMon(); s.animal = null; Game.state.village.positions = {}; };
  const leg = async (to) => { Game.journeyStart({ kind: 'home', target: to, path: [to], legs: 1 }); const r = await quietLog(() => Game.journeyLeg()); Game.journeyEnd(); return r; };

  ok('never visited, never told of: no risk shown', Game.placeRisk(A.x, A.y).level === 'none' && !Game.placeRisk(A.x, A.y).why);
  await leg(A); clearMon(); s.animal = null; Game.state.village.positions = {};
  Game.state.placeAccounts = {}; // whatever the arrival roll put there, start from nothing told
  const r0 = Game.placeRisk(A.x, A.y);
  ok('visited, nothing happened: low, said as an account', Game.placeRecord(A.x, A.y).visits >= 1 && r0.level === 'low' && /Quiet/.test(r0.why), JSON.stringify(r0));
  ok('terrain adds nothing (no accounts at all)', Game.placeAccounts(A.x, A.y).length === 0);

  // A monster seen and walked away from.
  Game.spawnWorldMonster({ id: 'gallowdeer' }, A.x, A.y, { mx: 4, my: 1 });
  s.mx = 4; s.my = 8;
  const away = await leg(home);
  const ra = Game.placeRisk(A.x, A.y);
  ok('walked away from a monster: an account, risk some', away.ok && Game.placeAccounts(A.x, A.y).some(a => a.kind === 'met' && a.id === 'gallowdeer') && ra.level === 'some' && /got away/.test(ra.why), JSON.stringify(ra));

  // A fight lived through.
  await goTo(B);
  Game.spawnWorldMonster({ id: 'nevermore' }, B.x, B.y, { mx: 4, my: 3 });
  s.mx = 4; s.my = 4;
  await quietLog(() => Game.startCombat('nevermore'));
  await quietLog(() => Game.tbEnd('fled'));
  const rb = Game.placeRisk(B.x, B.y);
  ok('a fight lived through: an account, risk high', Game.placeAccounts(B.x, B.y).some(a => a.kind === 'fought' && a.id === 'nevermore') && rb.level === 'high' && /You lived/.test(rb.why), JSON.stringify(rb));

  // An animal that hurt you, and you lived.
  await goTo(C);
  s.health = 100;
  s.mx = 4; s.my = 4;
  s.animal = { id: 'snapping_turtle', mx: 4, my: 3, aware: 1, pstate: 'graze', stamina: 2, edgeTurns: 0, hissed: true,
    // it snaps at one who stayed beside it through its turn (test-close-react; no roll since 2026-12-26)
    lastPX: s.mx == null ? 4 : s.mx, lastPY: s.my == null ? 4 : s.my };
  const h0 = s.health;
  await quietLog(() => withRoll(0, () => Game.animalTurn()));
  const rc = Game.placeRisk(C.x, C.y);
  ok('an animal hurt you and you lived: an account, risk some', s.health < h0 && Game.placeAccounts(C.x, C.y).some(a => a.kind === 'hurt' && a.id === 'snapping_turtle') && rc.level === 'some' && /hurt you/.test(rc.why), JSON.stringify(rc));
  s.animal = null;

  // A death nobody survived: nothing, until the body comes home.
  if (D) {
    await goTo(D);
    const who = s.name || '';
    await quietLog(() => Game.playerDeath('a test'));
    ok('a death with no survivor adds no account', Game.placeAccounts(D.x, D.y).length === 0);
    // The next day the village brings the body home.
    s.day += 1;
    await quietLog(() => Game.recoverBearer());
    const rd = Game.placeRisk(D.x, D.y);
    ok('the body brought home: where they fell is known, risk high', Game.placeAccounts(D.x, D.y).some(a => a.kind === 'body' && a.bearer) && rd.level === 'high' && /fell here/.test(rd.why), JSON.stringify(rd) + ' ' + who);
  } else ok('death account (no fourth neighbour on seed ' + seed + ')', true);

  // Old accounts fade; places where monsters keep coming back count more.
  const list = Game.state.placeAccounts[A.x + ',' + A.y];
  list.forEach(a => { a.day -= 40; });
  ok('an old account fades', Game.placeRisk(A.x, A.y).level === 'low', JSON.stringify(Game.placeRisk(A.x, A.y)));
  for (const back of [30, 20, 10]) list.push({ kind: 'met', id: 'gallowdeer', day: s.day - back });
  const often = Game.placeRisk(A.x, A.y);
  ok('it keeps coming back: more risk, and said', often.level !== 'low' && /keeps coming back/.test(often.why), JSON.stringify(often));

  ok('Haven is safe ground', Game.placeRisk(home.x, home.y).level === 'low');
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
