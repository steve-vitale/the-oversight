// test-explorer-worldedge-20261006.js — explorer loop: the world has an edge.
// Regression: tapping "➡️ Head west/east/..." on the rim of a border node
// called Game.travelTo with out-of-bounds coords (e.g. (-1,3)) — travelTo
// dereferenced the undefined tile BEFORE the travelTargets guard and threw
// a TypeError, killing the tap handler. The button is also a dead end:
// no path exists beyond the 7x7 map, so the tap must never promise travel.
// Expected behavior now:
//   1. travelTo(-1,3) / travelTo(7,3) returns null — no throw.
//   2. tryNodeExit at the map border tells the player the known world ends
//      here (once ever — not spam on hold-to-walk), instead of dying quiet.
//   3. Sanity: a real adjacent travel target still works.
// Usage: node scripts/test-explorer-worldedge-20261006.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
// Loader: scripts/godpath/lib.js — index.html script order, seeded
// Math.random, frozen Date.now (flake fix 2026-10-14; the old
// hand-rolled eval list was unseeded and missed modules).
const K = require('./godpath/lib');
let Game;

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) { pass++; }
  else { fail++; console.log(`FAIL ${name}${note ? ' — ' + note : ''}`); }
}

(async () => {
  Game = await K.load({ seed: Number(process.env.SEED || 20261006), narration: true });
  const said = [];
  const _say = Game.say.bind(Game);
  Game.say = (m) => { said.push(String(m)); return _say(m); };
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  Game.depart();
  Game.exitBuilding();

  // put the player on the west rim of the westmost node
  Game.map.px = 0; Game.map.py = 3;
  Game.reveal(0, 3);
  const det = Game.genDetail(0, 3);
  det[4][0] = 'grass'; det[4][1] = 'grass';
  Game.state.scholar.mx = 1; Game.state.scholar.my = 4;
  Game.microMove(0, 4);
  const ex = Game.edgeExit(Game.state.scholar.mx, Game.state.scholar.my);
  ok('standing on the world-border rim', ex && ex.dx === -1 && ex.dir === 'west', JSON.stringify(ex));

  // DESIGN CHANGE (5ddd06a84, tackle-map 2026-10-28): the old world-end
  // refusal is gone; past the 9x9 home board the world keeps going. The
  // edge stays honest: the first crossing says so once per game and names
  // the way home, and travel brings you back.
  // 1. crossing the old edge is a real move onto generated ground
  said.length = 0;
  const r1 = Game.tryNodeExit(-1, 0);
  ok('stepping off the old edge crosses west', !!(r1 && r1.moved && r1.dir === 'west') && Game.map.px === -1 && Game.map.py === 3, JSON.stringify(r1) + ` at ${Game.map.px},${Game.map.py}`);
  ok('the first crossing says the world keeps going', said.some(t => /world keeps going past the old edge/.test(t)), said.slice(0, 3).join(' | ').slice(0, 120));

  // 2. the way home still works, and the message never repeats
  let threw = null;
  try { Game.travelTo(0, 3); } catch (e) { threw = e; }
  ok('travel back home does not throw', !threw, threw && threw.message);
  ok('back on the home board', Game.map.px === 0 && Game.map.py === 3, `at ${Game.map.px},${Game.map.py}`);
  said.length = 0;
  Game.state.scholar.mx = 0; Game.state.scholar.my = 4;
  Game.tryNodeExit(-1, 0);
  ok('the edge message does not repeat (no hold-to-walk spam)', !said.some(t => /world keeps going/.test(t)), said.slice(0, 2).join(' | ').slice(0, 120));
  Game.travelTo(0, 3);

  // 3. far targets are still refused, and in-bounds travel still works
  let res = 'unset'; threw = null;
  try { res = Game.travelTo(7, 3); } catch (e) { threw = e; }
  ok('travelTo(7,3) does not throw', !threw, threw && threw.message);
  ok('travelTo(7,3) returns null (not adjacent)', res === null, JSON.stringify(res));
  // The fixture assumed (1,3) was open ground; on this seed's map a creek
  // runs there (travelTo answers a creek blockage: "no crossing without a
  // bridge or a swim"). The sanity check wants a real adjacent move, so it
  // takes the first in-bounds neighbour on the home board with no blockage.
  const t = Game.travelTargets().find(tt => tt.d === 1 && tt.x >= 0 && tt.x <= 8 && tt.y >= 0 && tt.y <= 8 && !Game.travelBlockage(tt.x, tt.y));
  ok('in-bounds target exists', !!t);
  said.length = 0;
  if (t) Game.travelTo(t.x, t.y);
  ok('in-bounds travel still moves', !!t && Game.map.px === t.x && Game.map.py === t.y, `at ${Game.map.px},${Game.map.py} want ${t && t.x},${t && t.y}`);
  ok('arrival said something', said.some(x => /Travel 1 tile/.test(x)));

  console.log(`\nRESULT: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
