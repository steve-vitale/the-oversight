#!/usr/bin/env node
// Titan pin (w6 standoff-streaks, 2026-12-18): a titan whose fight a lone
// bearer cannot start (titans.js no_solo_titans: refused without a muster)
// used to cut them off at a place's edge and never let go. The caught
// leave started nothing, striking was refused, and sometimes no move was
// drawn at all: 99 streaks in 16 runs, some ending in death by thirst.
// The rule now (standoff.js no_pin): a monster whose fight cannot start
// cannot cut you off. It does not hunt one person; at the edge you slip
// out, and the refused fight is not offered. No roll: the same gate reads
// (titanFightRefusal, finaleFightRefusal) the fight itself decides by.
// Proves on the real engine, with only drawn choices pressed:
//   A. the Herald coming at you: back off and the walk out end at an edge
//      that lets you go, the leave goes through, no fight starts;
//   B. the Herald watching at 3 paces with a straining pack (speed 1):
//      the way out reads open and the leave goes through, pack kept;
//   C. the Herald 2 paces off at the edge, no move drawn: Go still leaves;
//   D. the finale crew, march not started: the same;
//   E. the fight is not offered and a pressed strike says it was refused;
//   F. controls: an ordinary monster at the edge still cuts you off and
//      the fight starts; a titan whose gate is open (alone is allowed)
//      still cuts you off and the fight starts.
// Usage: node scripts/test-titan-pin.js [seed]
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const seed = Number(process.argv[2]) || 35007;

async function fresh() {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G));
  const said = [];
  G.say = (t) => { said.push(String(t)); };
  // A place off Haven with an open 9x9: the repro's (4,5) when it is one.
  let at = null;
  for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) {
    if (!G.tileAt(x, y) || (G.isSafeTile && G.isSafeTile(x, y))) continue;
    at = { x, y }; break;
  }
  G.map.px = at.x; G.map.py = at.y;
  G.state.village.positions = {};
  for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m);
  G.syncMonsterAlias && G.syncMonsterAlias();
  return { G, said, at };
}
// The Herald keeps its ground now ("it does not follow. It precedes.", w14
// 2026-12-26), so A and F, which are about a titan that comes for you, make
// it one that follows, as it was when they were written.
const makeChaser = (G, id) => { Object.assign(G.data.monsters.find(d => d.id === id), { follows: true, behavior: '' }); };
const free = (G, x, y) => { const d = G.genDetail(G.map.px, G.map.py); const c = d[y] && d[y][x]; return !!c && !G.cellProps(c).blocks; };
function putTitan(G, id, mx, my) {
  G.worldMonsters().push({ id, tx: G.map.px, ty: G.map.py, wave: 4, mx, my, size: 3, hp: 700, maxHp: 700, stance: null, fearTurns: 0, veteran: false, variant: null, lostSight: 0, titan: true });
  G.syncMonsterAlias && G.syncMonsterAlias();
  return G.playerMonster();
}
// Press only what the screen draws, the way the play loop does: a way out
// that is open is taken; a walk to the edge is walked; else the first
// drawn move. Returns how it ended.
function playOut(G, maxPress) {
  const reads = [];
  for (let i = 0; i < maxPress; i++) {
    const r = G.standoffRead();
    if (!r) return { left: true, presses: i, reads, how: 'gone' };
    reads.push({ dist: r.dist, aware: r.aware, go: r.go.kind, goOk: r.go.ok, moves: r.moves.map(m => m.id), fight: r.fight });
    if (r.go.ok && (r.go.kind === 'edge' || r.go.kind === 'clean')) {
      const tl = G.standoffTryLeave();
      return { left: !!tl.ok, presses: i + 1, reads, how: 'leave', tl };
    }
    if (r.go.ok && r.go.kind === 'walk') { G.standoffWalkOut(); continue; }
    if (r.go.kind === 'caught') {
      const tl = G.standoffTryLeave();
      return { left: !!tl.ok, presses: i + 1, reads, how: 'caught', tl };
    }
    if (!r.moves.length) return { left: false, presses: i, reads, how: 'nothing drawn' };
    G.standoffMove(r.moves[0].id);
  }
  return { left: false, presses: maxPress, reads, how: 'out of presses' };
}

(async () => {
  // ---- A. the Herald coming at you, no muster ----
  {
    const { G } = await fresh();
    makeChaser(G, 'herald');
    putTitan(G, 'herald', 3, 1);
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    ok('A: the muster is not ready (a lone bearer)', !G.titanMusterReady('herald'));
    for (let i = 0; i < 80 && !(G.standoffRead().aware === 'coming' && G.standoffRead().dist <= 1); i++) G.monsterTurn();
    const r0 = G.standoffRead();
    ok('A: the Herald is coming for you, close', r0 && r0.aware === 'coming' && r0.dist <= 2, JSON.stringify(r0 && { a: r0.aware, d: r0.dist }));
    ok('A: the fight is not offered (refused without a muster)', r0 && r0.fight && r0.fight.ok === false && /muster|blades/i.test(r0.fight.why), JSON.stringify(r0 && r0.fight));
    const out = playOut(G, 12);
    ok('A: pressing only drawn choices, the bearer gets away', out.left && !G.inCombat(), JSON.stringify(out));
    ok('A: no read ever says it cuts you off', out.reads.every(x => x.go !== 'caught'), JSON.stringify(out.reads));
    ok('A: every read draws a way on (a move, or an open way out)', out.reads.every(x => x.moves.length || x.goOk), JSON.stringify(out.reads));
  }
  // ---- B. watching at 3 paces, straining pack ----
  {
    const { G } = await fresh();
    putTitan(G, 'herald', 3, 1);
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    const inv = G.state.scholar.inventory;
    while (G.packWeight() < G.packCapacity() - 1) inv.push({ material: 'branch', units: 1, name: 'Branch', kcalEach: 0, spoilDay: 9999, kg: 0.5 });
    const r = G.standoffRead();
    const n0 = inv.length;
    ok('B: watching at 3 paces with the pack straining (speed 1)', r && r.dist === 3 && G.playerSpeed() === 1, JSON.stringify(r && { a: r.aware, d: r.dist, sp: G.playerSpeed() }));
    ok('B: the way out reads open at the edge', r && r.go.ok && r.go.kind === 'edge', JSON.stringify(r && r.go));
    const tl = G.standoffTryLeave();
    ok('B: the leave goes through, no fight, nothing dropped', tl.ok && !G.inCombat() && inv.length === n0, JSON.stringify(tl));
  }
  // ---- C. two paces off at the edge, no move drawn ----
  {
    const { G } = await fresh();
    let spot = null;
    for (let y = 0; y <= 8 && !spot; y++) for (const x of [0]) {
      if (!free(G, x, y)) continue;
      for (const [mx, my] of [[2, y], [2, y - 2], [2, y + 2]]) if (mx >= 0 && my >= 0 && my <= 8 && free(G, mx, my)) { spot = { x, y, mx, my }; break; }
    }
    putTitan(G, 'herald', spot.mx, spot.my);
    G.state.scholar.mx = spot.x; G.state.scholar.my = spot.y;
    G.playerMonster().stance = 'curious';
    const r = G.standoffRead();
    ok('C: the Herald two paces off, you at the edge', r && r.dist === 2, JSON.stringify(r && { d: r.dist, a: r.aware, moves: r.moves.map(m => m.id) }));
    ok('C: Go is drawn and open', r && r.go.ok && r.go.kind === 'edge', JSON.stringify(r && r.go));
    const tl = G.standoffTryLeave();
    ok('C: the leave goes through, no fight', tl.ok && !G.inCombat(), JSON.stringify(tl));
  }
  // ---- D. the finale crew, march not started ----
  {
    const { G } = await fresh();
    const has = (G.data.monsters || []).some(d => d.id === 'finale_crew');
    ok('D: the finale crew is in the data', has);
    putTitan(G, 'finale_crew', 1, 2);
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    const r = G.standoffRead();
    ok('D: the crew cannot be fought by a lone bearer (finaleFightRefusal)', r && r.fight && r.fight.ok === false && !!G.finaleFightRefusal('finale_crew'), JSON.stringify(r && r.fight));
    ok('D: the crew is beside you, inside its reach', r && r.dist === 1, JSON.stringify(r && { d: r.dist, a: r.aware }));
    ok('D: the way out reads open, not cut off', r && r.go.ok && r.go.kind === 'edge', JSON.stringify(r && r.go));
    const tl = G.standoffTryLeave();
    ok('D: the leave goes through, no fight', tl.ok && !G.inCombat(), JSON.stringify(tl));
  }
  // ---- E. a pressed strike on a refused fight ----
  {
    const { G, said } = await fresh();
    putTitan(G, 'herald', 3, 1);
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    said.length = 0;
    const sk = G.standoffStrike();
    ok('E: a strike that cannot start says so (refused, not ok)', sk.ok === false && sk.refused === true && !G.inCombat(), JSON.stringify(sk));
    ok('E: the refusal is said aloud', said.some(t => /cannot face this alone|muster/i.test(t)), JSON.stringify(said));
    ok('E: the gate the fight decides by is the read (titanFightRefusal)', !!G.titanFightRefusal('herald') && G.titanFightRefusal('herald').gate === 'muster');
    const src = fs.readFileSync(path.join(ROOT, 'src', 'js', 'playloop.js'), 'utf8');
    ok('E: the play loop draws no Fight when the read refuses it', /enc\.fight && enc\.fight\.ok === false\) \? \{\} :/.test(src));
  }
  // ---- F. controls: an open fight still cuts you off ----
  {
    const { G } = await fresh();
    const plain = (G.data.monsters || []).find(d => d.follows && !(G.isTitan && G.isTitan(d.id)) && (d.speed || 4) >= 4 && !/finale|network/.test(d.id));
    G.spawnWorldMonster({ id: plain.id }, G.map.px, G.map.py, { mx: 2, my: 2 });
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    G.playerMonster().stance = 'aggressive';
    const r = G.standoffRead();
    ok('F: an ordinary follower 2 paces off at the edge still cuts you off', r && r.go.kind === 'caught' && r.fight.ok, JSON.stringify(r && { go: r.go, fight: r.fight, id: plain.id }));
    const tl = G.standoffTryLeave();
    ok('F: and the fight starts', !tl.ok && tl.caught && G.inCombat(), JSON.stringify(tl));
  }
  {
    const { G } = await fresh();
    G.titanAlone = () => true; // a bled-out region: alone is allowed (Steve 2026-12-16)
    makeChaser(G, 'herald');
    putTitan(G, 'herald', 2, 2);
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    G.playerMonster().stance = 'aggressive';
    const r = G.standoffRead();
    ok('F: a titan whose gate is open (alone) is offered and cuts you off', r && r.fight.ok && r.go.kind === 'caught', JSON.stringify(r && { go: r.go, fight: r.fight }));
    const tl = G.standoffTryLeave();
    ok('F: and its fight starts', !tl.ok && G.inCombat(), JSON.stringify(tl));
  }
  {
    const { G } = await fresh();
    G.titanAlone = () => true;
    putTitan(G, 'herald', 2, 2);
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    G.playerMonster().stance = 'aggressive';
    const r = G.standoffRead(), tl = G.standoffTryLeave();
    ok('F: the Herald as it is keeps its ground: the fight is offered, and leaving is open', r && r.fight.ok && r.go.kind !== 'caught' && tl.ok && !G.inCombat(), JSON.stringify(r && { go: r.go, tl }));
  }
  // ---- G. never a pin: a caught leave whose fight is refused anyway ----
  {
    const { G } = await fresh();
    const plain = (G.data.monsters || []).find(d => d.follows && !(G.isTitan && G.isTitan(d.id)) && (d.speed || 4) >= 4 && !/finale|network/.test(d.id));
    G.spawnWorldMonster({ id: plain.id }, G.map.px, G.map.py, { mx: 2, my: 2 });
    G.state.scholar.mx = 0; G.state.scholar.my = 2;
    G.playerMonster().stance = 'aggressive';
    const sc = G.startCombat;
    G.startCombat = function (mid) { if (mid === plain.id) return null; return sc.apply(this, arguments); }; // a gate the read does not know
    const r = G.standoffRead();
    const tl = G.standoffTryLeave();
    G.startCombat = sc;
    ok('G: read says caught, the fight is refused, and the leave still lets you go', r.go.kind === 'caught' && tl.ok && tl.uncaught && !G.inCombat(), JSON.stringify({ go: r.go.kind, tl }));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
