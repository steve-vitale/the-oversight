#!/usr/bin/env node
// A monster you got clean away from has lost you (review 2026-12-17,
// evidence/2026-12-17/sense-review #7: the Algorithm was fought 34 times in
// 10 seeds, up to 7 in one day, each a fresh charge right after a clean
// escape, because its held place put it back on its ground and the
// territorial stance warned and charged again on the next ticks).
// Proves on the real engine (game.js monsterTurn/tbEnd/travelTo,
// standoff.js, party.js, encounters.js):
//   after a fled (or routed) fight the restored monster neither warns nor
//   charges on its turns while you stay; the standoff reads it as lost and
//   leaving is clean; a lost fight is no escape (it is not marked);
//   leaving its place and coming back is meeting it again: it warns and
//   charges as before;
//   a fight with your party says who is with you and never "You're on your
//   own."; alone, it still says so; a stranger's fight brings the party too.
// Usage: node scripts/test-monster-lost-you.js [seed]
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
  const s = G.state.scholar;
  const hx = G.map.px, hy = G.map.py;
  // Prepared scene: a wild neighbour of Haven with open ground in its middle.
  let at = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.map.px = hx; G.map.py = hy; G.state.journey = null;
    hush(() => G.travelTo(hx + dx, hy + dy));
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    if (G.map.px !== hx + dx || G.map.py !== hy + dy || (G.isSafeTile && G.isSafeTile(G.map.px, G.map.py))) continue;
    const d = G.genDetail(G.map.px, G.map.py);
    const open = (x, y) => d[y] && d[y][x] && !G.cellProps(d[y][x]).blocks;
    if (open(2, 4) && open(5, 4) && G.canSee(5, 4, 2, 4)) { at = { x: G.map.px, y: G.map.py, back: [hx, hy] }; break; }
  }
  ok('prepared scene: a wild place with open ground', !!at);
  const clear = () => { for (const m of G.worldMonsters().filter(m => m.tx === G.map.px && m.ty === G.map.py)) G.removeWorldMonster(m); s.monster = null; };
  const mdef = (G.data.monsters || []).find(m => m.id === 'algorithm');
  // A territorial holder of its ground: put back by tbEnd (worldOrigin), as
  // held places and titans are.
  function meetAndEnd(result) {
    clear();
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    s.mx = 2; s.my = 4; s.health = 100;
    const m = G.spawnWorldMonster(mdef, G.map.px, G.map.py, { mx: 5, my: 4 });
    m.stance = 'territorial';
    hush(() => G.startCombat(m.id));
    if (G.tbfight) G.tbfight.worldOrigin = m;
    hush(() => G.tbEnd(result));
    G.tbfight = null;
    return m;
  }
  const turns = (n) => { let k = 0; for (; k < n && !G.inCombat(); k++) hush(() => G.monsterTurn()); return G.inCombat(); };

  {
    const m = meetAndEnd('fled');
    const back = G.worldMonsters().indexOf(m) >= 0;
    ok('fled: the monster is put back on its ground', back && m.tx === G.map.px);
    s.mx = 3; s.my = 4; m.mx = 5; m.my = 4; // in its sight, within its ground
    const fought = turns(10);
    ok('fled: ten of its turns beside you, no warning, no charge', !fought && !m.warned, JSON.stringify({ fought, warned: m.warned }));
    const sd = G.standoffRead();
    ok('fled: the place reads it as lost, and leaving is clean', sd && sd.aware === 'lost' && sd.go && sd.go.kind === 'clean', JSON.stringify(sd && { aware: sd.aware, go: sd.go && sd.go.kind }));
    // Leave its place and come back.
    hush(() => G.travelTo(at.back[0], at.back[1]));
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    ok('leaving its place ends it', !m.lostYou);
    G.map.px = at.x; G.map.py = at.y; s.mx = 3; s.my = 4; m.mx = 5; m.my = 4;
    if (G.worldMonsters().indexOf(m) < 0) G.worldMonsters().push(m);
    // Prepared: it is on its ground when you come back (its own wander may
    // have taken it a step off while you were away; that depends on the
    // random stream, not on the rule under test).
    m.tx = at.x; m.ty = at.y;
    const again = turns(10);
    ok('back on its ground, it warns and charges again', again, String(again));
    if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled'));
    G.tbfight = null;
  }
  {
    const m = meetAndEnd('routed');
    ok('routed (it broke and ran): it has lost you too', !!m.lostYou);
  }
  {
    const m = meetAndEnd('lost');
    ok('a lost fight is no escape: not marked', !m.lostYou);
    G.over = false; s.health = 100;
  }

  // ---- who is with you ----
  {
    clear();
    const v = G.state.village;
    const ids = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 2);
    v.party = ids.slice();
    s.mx = 2; s.my = 4;
    // Party members out of the four-square reach: the party wrap attaches
    // them after the opening line (the review's "on your own" case).
    // Nobody has a square on this node yet (the review's travelling party):
    // no one joins on the opening line, the party wrap attaches them after.
    const vpos0 = v.positions || (v.positions = {});
    for (const k of Object.keys(vpos0)) delete vpos0[k];
    const ensure0 = G.ensureVillagerPositions;
    G.ensureVillagerPositions = function () {};
    const said = captureSays(G);
    G.spawnWorldMonster(mdef, G.map.px, G.map.py, { mx: 6, my: 4 });
    try { hush(() => G.startCombat('algorithm')); } finally { G.ensureVillagerPositions = ensure0; }
    said.restore();
    const allies = (G.tbfight ? G.tbfight.fighters : []).filter(f => f.kind === 'villager').length;
    if (process.env.DBG) console.log(JSON.stringify(said.filter(l => /⚔|with you|on your own/.test(l))));
    ok('with your party: never "on your own", and it says who is with you', allies >= 1 && !said.some(l => /on your own/i.test(l)) && said.some(l => /with you\.$/.test(l) || / joins? you!/.test(l)), JSON.stringify({ allies, said: said.filter(l => /⚔|with you|on your own/.test(l)) }));
    if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled'));
    G.tbfight = null;
    clear();
    v.party = [];
    const vpos = v.positions || {};
    for (const k of Object.keys(vpos)) delete vpos[k];
    G.ensureVillagerPositions = function () {};
    const said2 = captureSays(G);
    G.spawnWorldMonster(mdef, G.map.px, G.map.py, { mx: 6, my: 4 });
    try { hush(() => G.startCombat('algorithm')); } finally { G.ensureVillagerPositions = ensure0; }
    said2.restore();
    ok('alone: "You\'re on your own." is still said', said2.some(l => /on your own/i.test(l)));
    if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled'));
    G.tbfight = null;
    clear();
    // A stranger's fight: the party is with you there too.
    v.party = ids.slice();
    G.state.waveKills = { 1: 10 };
    const said3 = captureSays(G);
    hush(() => G.apStartEncounter('sarge', { at: { mx: 6, my: 4 }, met: true }));
    said3.restore();
    const inIt = (G.tbfight ? G.tbfight.fighters : []).filter(f => f.villagerId && ids.includes(f.villagerId)).length;
    ok('a stranger\'s fight: your party is in it, and named', inIt === ids.length && !said3.some(l => /on your own/i.test(l)), JSON.stringify({ inIt, n: ids.length }));
    if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled'));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
