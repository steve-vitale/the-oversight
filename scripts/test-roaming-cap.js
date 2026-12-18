#!/usr/bin/env node
// The roaming cap holds (review 2026-12-17, evidence/2026-12-17/sense-review
// world notes: worldMonsterCap only held back maintainWorldMonsters, so the
// roaming wild peaked at 13-30 against a cap of 8-11). Proves on the real
// engine (game.js thinRoaming, worldTick, endDay):
//   every monster but titan pieces counts; over the cap, the plain
//   wanderers that have roamed longest move on, oldest first, until the
//   wild is at its cap; titans do not count and never move on; lair
//   guardians, holders, lingerers, raiders and headliners count but never
//   move on; a wanderer on your place or a villager's never moves on; one on
//   a group's fresh trail never moves on; the world's own steps (worldTick,
//   the dawn) bring the wild back to its cap; no dice decide it.
// Usage: node scripts/test-roaming-cap.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
function hush(fn) { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } }
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const hx = G.map.px, hy = G.map.py;
  const def = (G.data.monsters || []).find(m => m.id === 'algorithm');
  const clearAll = () => { for (const m of G.worldMonsters().slice()) G.removeWorldMonster(m); s.monster = null; };
  // Villagers all at Haven; you at Haven.
  for (const id of (v.roster || [])) if (id !== G.villagerId) G.npcSetNode(id, hx, hy);
  const wild = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!G.isSafeTile(x, y) && !(x === hx && y === hy)) wild.push({ x, y });
  const fill = (n) => { const out = []; for (let i = 0; i < n; i++) out.push(G.spawnWorldMonster(def, wild[i].x, wild[i].y, {})); return out; };
  const cap = G.worldMonsterCap();
  ok('a cap to hold', cap >= 3 && wild.length > cap + 10, 'cap ' + cap);

  clearAll(); G.state.trail = {};
  const ms = fill(cap + 5);
  const rnd0 = Math.random; let draws = 0;
  Math.random = function () { draws++; return rnd0(); };
  let gone;
  try { gone = G.thinRoaming(); } finally { Math.random = rnd0; }
  ok('over the cap: the wild comes back to it', G.worldMonsters().length === cap, G.worldMonsters().length + ' vs ' + cap);
  ok('the ones that roamed longest move on, oldest first', gone.length === 5 && gone.every((m, i) => m === ms[i]));
  ok('no dice decide it', draws === 0, 'draws ' + draws);
  ok('at the cap, nothing moves on', G.thinRoaming().length === 0);

  // Titans do not count; those with their own story count but stay.
  clearAll();
  const t = G.spawnWorldMonster(def, wild[0].x, wild[0].y, { titan: true });
  const keep = [];
  const flags = [{ lairOf: 'den' }, { holds: 'p1' }, { lingering: true }, { raidBorn: true }, { headliner: 'hl1' }, { broodOf: 'claim:hl1' }, { claimsGround: { x: 0, y: 0, day: 0, key: 'hl2' } }];
  for (let i = 0; i < flags.length; i++) { const m = G.spawnWorldMonster(def, wild[1 + i].x, wild[1 + i].y, {}); Object.assign(m, flags[i]); keep.push(m); }
  const plain = [];
  for (let i = 0; i < cap + 3; i++) plain.push(G.spawnWorldMonster(def, wild[10 + i].x, wild[10 + i].y, {}));
  G.thinRoaming();
  const left = G.worldMonsters();
  ok('a titan piece neither counts nor moves on', left.includes(t) && left.filter(m => !m.titan).length === Math.max(cap, keep.length));
  ok('lair guardians, holders, lingerers, raiders, headliners and a den\'s head and brood count but stay', keep.every(m => left.includes(m)) && plain.filter(m => left.includes(m)).length === Math.max(0, cap - keep.length), JSON.stringify({ plainLeft: plain.filter(m => left.includes(m)).length, cap }));

  // Busy places: yours and a villager's.
  clearAll();
  const mine = G.spawnWorldMonster(def, hx, hy, {});
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  G.npcSetNode(vid, wild[0].x, wild[0].y);
  const theirs = G.spawnWorldMonster(def, wild[0].x, wild[0].y, {});
  // A group's fresh trail beside an old wanderer.
  G.state.trail = {}; G.state.trailClock = 5;
  const hunter = (G.data.monsters || []).find(m => m.id === 'belltoad');
  let trailMon = null;
  for (const w of wild.slice(1)) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = w.x + dx, ny = w.y + dy;
      if (nx < 0 || nx > 8 || ny < 0 || ny > 8 || G.isSafeTile(nx, ny) || G.monsterAt(nx, ny) || G.monsterAt(w.x, w.y)) continue;
      G.trailLay(nx, ny, 5);
      trailMon = G.spawnWorldMonster(hunter, w.x, w.y, {});
      break;
    }
    if (trailMon) break;
  }
  const rest = [];
  for (const w of wild.slice(20, 20 + cap + 4)) if (!G.monsterAt(w.x, w.y) && !(G.state.trail[w.x + ',' + w.y])) rest.push(G.spawnWorldMonster(def, w.x, w.y, {}));
  G.thinRoaming();
  const left2 = G.worldMonsters();
  ok('never one on your place or a villager\'s', left2.includes(mine) && left2.includes(theirs));
  ok('never one on a group\'s fresh trail', trailMon && left2.includes(trailMon));
  ok('and still back to the cap', left2.length === cap, left2.length + ' vs ' + cap);
  G.npcSetNode(vid, hx, hy);

  // The world's own steps.
  clearAll(); G.state.trail = {};
  fill(cap + 6);
  hush(() => G.worldTick());
  ok('worldTick brings the wild back to its cap', G.worldMonsters().length <= G.worldMonsterCap(), G.worldMonsters().length + ' vs ' + G.worldMonsterCap());
  clearAll();
  fill(cap + 6);
  hush(() => G.endDay());
  const plainLeft = G.worldMonsters().filter(m => !m.titan && !m.networkNode && !m.raidBorn && !m.headliner && !m.lingering && !m.lairOf && !m.holds).length;
  // (The cap is one higher at night, when the dawn thins it.)
  ok('so does the dawn', G.worldMonsters().filter(m => !m.titan && !m.networkNode).length <= G.worldMonsterCap() + 1, JSON.stringify({ n: G.worldMonsters().length, plainLeft, cap: G.worldMonsterCap() }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
