#!/usr/bin/env node
// A party raises the threat as well as the strength (review 2026-12-17,
// evidence/2026-12-17/sense-review #20; Steve 2026-12-17: "threat an sale
// with paarty but dont make it a guarantee. more party makes more noise and
// leaves more of a trail." and "ver few things in this should be 'dice3
// driven"). Proves on the real engine (party.js NOISE AND TRAIL, game.js
// monsterTurn/wanderWorldMonsters/villagerMonsterTick, standoff.js):
//   a group is noticed from farther: the grazing notice and the territorial
//   warning reach grow with the people with you, thick ground takes one
//   back, and a sharp hunter hears a crowd one further;
//   a territorial monster five squares off warns a party of five, not you
//   alone; the standoff reads the same;
//   travelling with a party lays a trail on the place you left and the one
//   you reached; alone you leave none;
//   a monster that follows by ear or nose walks the trail to you (no roll),
//   arrives on the side it came from and says so; a dull one does not; the
//   trail fades as the world moves;
//   villagers on a monster's ground: one person alone in thick woods slips
//   by a monster that does not hunt by ear or nose, two are heard, its own
//   ground is always known, a hunter goes for the weakest, and someone who
//   got away from it today is lost to it; the tick draws no dice for it.
// Usage: node scripts/test-party-noise.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { captureSays } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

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
  const md = id => (G.data.monsters || []).find(m => m.id === id);
  const hx = G.map.px, hy = G.map.py;

  // ---- the numbers ----
  ok('reach: alone or a pair adds nothing', G.groupNoiseReach(1, 0, 0) === 0 && G.groupNoiseReach(2, 0, 3) === 0);
  ok('reach: three or four add one, five or six add two', G.groupNoiseReach(3, 0, 0) === 1 && G.groupNoiseReach(4, 0, 0) === 1 && G.groupNoiseReach(5, 0, 0) === 2 && G.groupNoiseReach(6, 0, 1) === 2);
  ok('reach: thick ground takes one back; a sharp hunter hears a crowd one further', G.groupNoiseReach(5, 1, 0) === 1 && G.groupNoiseReach(3, 1, 0) === 0 && G.groupNoiseReach(5, 0, 2) === 3 && G.groupNoiseReach(3, 1, 2) === 1);
  ok('senses: nose, ears, hunger', G.monsterSenses(md('hushwolf')) === 4 && G.monsterSenses(md('belltoad')) === 2 && G.monsterSenses(md('lockpick_raccoon')) === 1 && G.monsterSenses(md('memory_projector')) === 0);

  // ---- a wild place, open ground ----
  const tiles = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!G.isSafeTile(x, y)) tiles.push({ x, y, cover: G.placeCover(x, y) });
  const openT = tiles.filter(t => t.cover === 0), thickT = tiles.filter(t => t.cover === 1);
  ok('the map has open and thick ground', openT.length > 0 && thickT.length > 0, JSON.stringify({ open: openT.length, thick: thickT.length }));
  const clearAll = () => { for (const m of G.worldMonsters().slice()) G.removeWorldMonster(m); s.monster = null; };
  clearAll();
  const ids = (v.roster || []).filter(id => id !== G.villagerId);
  // an open place with clear sight across its middle row
  let P = null;
  for (const t of openT) {
    const d = G.genDetail(t.x, t.y);
    const fine = [0, 1, 2, 3, 4, 5, 6, 7, 8].every(x => d[4] && d[4][x] && !G.cellProps(d[4][x]).blocks && !['tree', 'bigtree', 'wall', 'tent'].includes(d[4][x]));
    if (fine) { P = t; break; }
  }
  ok('prepared scene: an open place with a clear row', !!P);
  G.map.px = P.x; G.map.py = P.y; G.state.journey = null; s.insideHaven = false;
  s.mx = 0; s.my = 4;
  const deer = md('algorithm');
  v.party = []; v.followers = [];
  const alone = G.monsterNoticeAt({}, deer), aloneWarn = G.monsterWarnAt({}, deer);
  v.party = ids.slice(0, 4); // five of you
  const withP = G.monsterNoticeAt({}, deer), withWarn = G.monsterWarnAt({}, deer);
  ok('a party of five is noticed two squares farther off, in the open', withP === alone + 2 && withWarn === aloneWarn + 2 && aloneWarn === 4, JSON.stringify({ alone, withP, aloneWarn, withWarn }));

  // A territorial monster five squares off: warns the party, not you alone.
  function warnsAt5(party) {
    clearAll();
    v.party = party; v.positions = {};
    G.ensureVillagerPositions = G.ensureVillagerPositions || (() => {});
    const m = G.spawnWorldMonster(deer, P.x, P.y, { mx: 5, my: 4 });
    m.stance = 'territorial'; m.warned = false;
    // party members stand behind you, out of its reach
    for (const id of party) v.positions[id] = { mx: 0, my: 4 };
    const sd = G.standoffRead ? G.standoffRead() : null;
    hush(() => G.monsterTurn());
    return { warned: !!m.warned, aware: sd && sd.aware };
  }
  const a1 = warnsAt5([]), a5 = warnsAt5(ids.slice(0, 4));
  ok('alone, five squares from its ground: no warning', !a1.warned && a1.aware !== 'warning', JSON.stringify(a1));
  ok('a party of five, five squares off: it hears you and warns; the standoff says so first', a5.warned && a5.aware === 'warning', JSON.stringify(a5));
  clearAll(); v.party = []; v.positions = {};
  if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled'));
  G.tbfight = null;

  // ---- the trail ----
  // Travel from Haven to a wild neighbour, alone and then with a party.
  let nb = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = hx + dx, y = hy + dy;
    if (x >= 0 && x <= 8 && y >= 0 && y <= 8 && !G.isSafeTile(x, y)) { nb = { x, y }; break; }
  }
  const goTo = (party) => {
    clearAll(); G.state.trail = {};
    v.party = party; v.followers = [];
    G.map.px = hx; G.map.py = hy; s.insideHaven = false; G.state.journey = null; s.animal = null;
    hush(() => G.travelTo(nb.x, nb.y));
    if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled'));
    G.tbfight = null;
    return G.map.px === nb.x && G.map.py === nb.y;
  };
  ok('alone: no trail', goTo([]) && !Object.keys(G.state.trail || {}).length);
  const there = goTo(ids.slice(0, 4));
  ok('with a party of five: a trail where you left and where you are', there && G.trailScent(hx, hy) === 8 && G.trailScent(nb.x, nb.y) === 8, JSON.stringify(G.state.trail));

  // A trail across open wild places, laid by hand: A -> B -> C (you at C).
  // A follower beside A walks it to you.
  let line = null;
  for (const t of tiles) {
    const B = { x: t.x + 1, y: t.y }, C = { x: t.x + 2, y: t.y }, side = { x: t.x, y: t.y + 1 };
    const wild = q => q.x >= 0 && q.x <= 8 && q.y >= 0 && q.y <= 8 && !G.isSafeTile(q.x, q.y);
    if (wild(B) && wild(C) && wild(side)) { line = { A: { x: t.x, y: t.y }, B, C, side }; break; }
  }
  ok('prepared scene: three wild places in a row', !!line);
  const layLine = (n) => {
    clearAll(); G.state.trail = {}; G.state.trailClock = 10;
    G.map.px = line.C.x; G.map.py = line.C.y; s.monster = null;
    G.trailLay(line.A.x, line.A.y, n); G.state.trailClock++;
    G.trailLay(line.B.x, line.B.y, n); G.state.trailClock++;
    G.trailLay(line.C.x, line.C.y, n);
  };
  const walk = (id, n, ticks) => {
    layLine(n);
    const m = G.spawnWorldMonster(md(id), line.side.x, line.side.y, {});
    const said = captureSays(G);
    const path = [];
    draws = 0;
    Math.random = function () { draws++; return rnd0(); };
    try {
      for (let k = 0; k < ticks; k++) { G.state.trailClock++; hush(() => G.wanderWorldMonsters()); path.push(m.tx + ',' + m.ty); if (m.tx === line.C.x && m.ty === line.C.y) break; }
    } finally { Math.random = rnd0; }
    said.restore();
    return { m, path, said };
  };
  const rnd0 = Math.random;
  let draws = 0;
  const w1 = walk('belltoad', 5, 4);
  ok('a hunter walks the trail to you: A, B, then your place', w1.path.slice(0, 3).join(' ') === [line.A, line.B, line.C].map(q => q.x + ',' + q.y).join(' '), w1.path.join(' '));
  ok('it comes in on the side it followed you from, and says so', w1.m.mx === 0 && w1.m.my === 4 && w1.said.some(l => /on your trail/.test(l)), JSON.stringify({ mx: w1.m.mx, my: w1.m.my, said: w1.said }));
  ok('no dice moved it', draws === 0, 'draws ' + draws);
  const w2 = walk('memory_projector', 5, 1);
  ok('a monster that does not hunt by ear or nose does not follow', G.trailPull(w2.m) === null);
  // A pair's trail is faint: a follower by ear alone (senses 1) misses it.
  layLine(2);
  const rac = G.spawnWorldMonster(md('lockpick_raccoon'), line.side.x, line.side.y, {});
  G.state.trailClock++;
  ok('a pair leaves a faint trail an ear-follower misses', G.trailPull(rac) === null);
  // Fades: a party of five's trail is gone for a hunter (senses 2) after it
  // has aged past 8 - 4 = ... no pull once scent + senses < 4.
  layLine(5);
  const toad = G.spawnWorldMonster(md('belltoad'), line.side.x, line.side.y, {});
  G.state.trailClock += 7; // A laid at 10, now 19: scent 8 - 9 < 0
  ok('the trail fades as the world moves', G.trailPull(toad) === null && G.trailScent(line.A.x, line.A.y) === 0);
  clearAll(); G.state.trail = {};

  // ---- villagers on a monster's ground ----
  const th = thickT[0], op = openT[0];
  const proj = md('memory_projector'), toadDef = md('belltoad'), terr = md('algorithm');
  const mAt = (def, t) => { clearAll(); const m = G.spawnWorldMonster(def, t.x, t.y, {}); m.stance = null; return m; };
  let m = mAt(proj, th);
  ok('one person alone in thick woods slips by a monster that does not hunt by ear or nose', !G.villagersHeard(m, proj, ids.slice(0, 1)).heard);
  ok('two in the same woods are heard', G.villagersHeard(m, proj, ids.slice(0, 2)).heard);
  m = mAt(proj, op);
  ok('one person alone in the open is heard', G.villagersHeard(m, proj, ids.slice(0, 1)).heard);
  m = mAt(terr, th);
  ok('its own ground is always known', G.villagersHeard(m, terr, ids.slice(0, 1)).heard);
  m = mAt(toadDef, th);
  v.health = v.health || {};
  const h0 = Object.assign({}, v.health);
  v.health[ids[0]] = 90; v.health[ids[1]] = 35; v.health[ids[2]] = 70;
  const pick = G.villagersHeard(m, toadDef, ids.slice(0, 3));
  ok('a hunter goes for the weakest of them', pick.heard && pick.vid === ids[1], JSON.stringify(pick));
  m.lostVids = { [ids[1]]: s.day || 0 };
  const pick2 = G.villagersHeard(m, toadDef, ids.slice(0, 3));
  ok('someone who got away from it today is lost to it', pick2.heard && pick2.vid === ids[2], JSON.stringify(pick2));
  v.health = h0;

  // The tick itself: a lone villager in thick woods beside a dull monster is
  // never fought, however many times the world moves; no dice decide it.
  m = mAt(proj, th);
  const lone = ids[0];
  const nodes = {};
  for (const id of ids) { nodes[id] = Object.assign({}, G.npcNode(id)); G.npcSetNode(id, hx, hy); }
  G.npcSetNode(lone, th.x, th.y);
  G.map.px = hx; G.map.py = hy;
  let fought = 0;
  const rw = G.resolveWildMonsterEncounter;
  G.resolveWildMonsterEncounter = function () { fought++; return null; };
  draws = 0;
  Math.random = function () { draws++; return rnd0(); };
  for (let k = 0; k < 20; k++) G.villagerMonsterTick();
  Math.random = rnd0;
  ok('the tick: twenty times, the lone quiet villager is never fought, and no dice are drawn', fought === 0 && draws === 0, JSON.stringify({ fought, draws }));
  G.npcSetNode(ids[1], th.x, th.y);
  fought = 0;
  for (let k = 0; k < 3; k++) G.villagerMonsterTick();
  ok('the tick: two of them there, it falls on them every time', fought === 3, 'fought ' + fought);
  G.resolveWildMonsterEncounter = rw;
  for (const id of ids) G.npcSetNode(id, nodes[id].nx, nodes[id].ny);

  // A real wild fight the villager runs from: the monster has lost them today.
  m = mAt(toadDef, op);
  const ff = G.fieldFight;
  G.fieldFight = function () { return { outcome: 'vFlee', vTaken: 5, log: [], rounds: 1 }; };
  try { hush(() => G.resolveWildMonsterEncounter(ids[3], m)); } finally { G.fieldFight = ff; }
  ok('a villager who runs from a wild fight is lost to it for the day', m.lostVids && m.lostVids[ids[3]] === (s.day || 0) && !G.villagersHeard(m, toadDef, [ids[3]]).heard, JSON.stringify(m.lostVids));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
