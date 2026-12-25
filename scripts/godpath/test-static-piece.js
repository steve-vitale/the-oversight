#!/usr/bin/env node
// What cannot be fought does not hold you (w15 2026-12-24).
//
// Seed 84711, day 115: a Network Limb the show had cast as a headliner stood
// in the only way out of a hollow. Its fight was refused ("static now,
// nothing to fight"), the way out read "No way out from here", no move was
// drawn, and the bearer died of thirst there. Two faults:
//   1. the march's refusals were read by kind, so a mast or limb that walks
//      the map from wave 6 (wildFromWave) could never be fought at all;
//   2. a monster that refuses its fight still held you anywhere but an edge.
// Proves on the real engine:
//   A. a wild limb fights, and its fight is not the march's;
//   B. the march's own pieces refuse exactly as before;
//   C. a headliner limb killed is paid for, as its casting promised;
//   D. the sweep: every kind of monster, seen, from the middle, the edge and
//      a hollow it stands in the mouth of: refused means free to go; and a
//      kind that will fight still holds you under its eye (the control).
// Usage: node scripts/godpath/test-static-piece.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
const seed = Number(process.argv[2]) || 84711;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G));
  const said = [];
  G.say = t => { said.push(String(t)); };
  const at = [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5]].map(([x, y]) => ({ x, y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  // Open ground, or a hollow: walls all round (4,4) but for the square (4,5).
  const real = G.genDetail;
  let ground = 'open';
  G.genDetail = function (x, y) {
    const d = real.apply(this, arguments);
    if (x !== at.x || y !== at.y) return d;
    return d.map((row, cy) => row.map((c, cx) => (ground === 'hollow' && Math.max(Math.abs(cx - 4), Math.abs(cy - 4)) === 1 && !(cx === 4 && cy === 5)) ? 'wall' : 'grass'));
  };
  const put = (id, mx, my, extra) => {
    G.tbfight = null; G.over = false; G.pendingEncounter = null; G.state.strangerNear = null;
    G.map.px = at.x; G.map.py = at.y;
    G.state.scholar.health = 100;
    G.state.worldMonsters = G.worldMonsters().filter(m => !(m.tx === at.x && m.ty === at.y));
    const k = G.data.monsters.find(m => m.id === id);
    const hp = Array.isArray(k.hp) ? k.hp[0] : (k.hp || 50);
    G.state.worldMonsters.push(Object.assign({ id, tx: at.x, ty: at.y, wave: k.wave || 1, mx, my, size: k.size || 1, hp, maxHp: hp, stance: 'hungry', fearTurns: 0, veteran: false, variant: null, lostSight: 0 }, extra || {}));
    G.syncMonsterAlias();
    return G.playerMonster();
  };
  const you = (x, y) => { G.state.scholar.mx = x; G.state.scholar.my = y; };
  const inFight = () => !!(G.tbfight && !G.tbfight.over);

  // ---- A. a wild limb is a monster, not a march node ----
  for (const id of ['network_limb', 'network_tower']) {
    you(4, 4); put(id, 4, 5); said.length = 0;
    const r = G.standoffRead();
    ok(`A: a wild ${id}'s fight is offered`, r && r.fight.ok, JSON.stringify(r && r.fight));
    await quietLog(() => G.standoffStrike());
    ok(`A: striking it starts the fight`, inFight() && G.tbfight.fighters.some(f => f.kind === 'monster' && f.mdef && f.mdef.id === id), said.slice(-2).join(' | '));
    ok(`A: and it is not the march's: no march begun, no coalition on the field`, inFight() && !((((G.state.titans || {}).campaigns || {}).network || {}).started) && !G.tbfight.fighters.some(f => f.kind === 'ally') && !((G.state.titans || {})._fight));
  }

  // ---- C. the show's own promise: a headliner limb killed is paid ----
  {
    G.tbfight = null;
    G.state.worldMonsters = [];
    const limb = G.data.monsters.find(m => m.id === 'network_limb');
    const rec = G._castHeadliner('test', { headliner: { wave: 'top' }, cohort: [] }, [limb]);
    ok('C: the show can cast a limb as its headliner', rec && rec.mid === 'network_limb', JSON.stringify(rec));
    const live = rec && G._hlLive(rec);
    if (live) { G.map.px = live.tx; G.map.py = live.ty; G.state.scholar.mx = live.mx; G.state.scholar.my = Math.max(0, live.my - 1); G.syncMonsterAlias(); }
    ok('C: and its fight is not refused where it stands', live && !G.networkFightRefusal('network_limb'), JSON.stringify(G.networkFightRefusal('network_limb')));
  }

  // ---- B. the march's own pieces hold to the march ----
  {
    G.tbfight = null; G.state.worldMonsters = [];
    await quietLog(() => G.networkSummon());
    const c = G.networkCampaign();
    const piece = G.worldMonsters().find(m => m.networkNode === 'mast_nw');
    G.map.px = piece.tx; G.map.py = piece.ty; G.syncMonsterAlias();
    ok('B: a march mast refuses a lone bearer', /blades/.test((G.networkFightRefusal('network_tower') || {}).why || '') && G.startCombat('network_tower') == null && !inFight());
    const limb = G.worldMonsters().find(m => m.networkNode === 'limb_n');
    G.map.px = limb.tx; G.map.py = limb.ty; G.syncMonsterAlias();
    ok('B: a march limb out of its turn refuses', !!G.networkFightRefusal('network_limb') && G.startCombat('network_limb') == null && !inFight());
    you(4, 4); put('network_limb', 4, 5);
    ok('B: a wild limb met during the march still fights', !G.networkFightRefusal('network_limb'));
    await quietLog(() => G.standoffStrike());
    const idx = c.idx;
    if (inFight()) await quietLog(() => G.tbEnd('won'));
    ok('B: beating it moves no node of the march', c.idx === idx && !c.started && c.cleared.length === 0, JSON.stringify({ idx: c.idx, started: c.started }));
    G.state.titans.campaigns.network = null; delete G.state.titans.campaigns.network; delete G.state.titans.omens.the_network;
    G.state.worldMonsters = [];
  }

  // ---- D. the sweep ----
  const spots = [['the middle', 'open', [4, 4], [4, 6]], ['the edge', 'open', [0, 4], [1, 4]], ['a hollow it blocks', 'hollow', [4, 4], [4, 5]]];
  const held = [], refusedKinds = new Set(), holds = new Set();
  let n = 0;
  for (const k of G.data.monsters) for (const [where, g, me, it] of spots) {
    ground = g; you(me[0], me[1]);
    const m = put(k.id, it[0], it[1], G.isTitan && G.isTitan(k.id) ? { titan: true } : {});
    if (!m) continue;
    n++;
    const r = G.standoffRead();
    const lv = G.standoffLeave();
    if (!lv.ok) holds.add(where);
    await quietLog(() => G.startCombat(k.id));
    if (inFight()) { G.tbfight = null; if (r && !r.fight.ok) held.push(`${k.id} ${where}: read as refused, but it fights`); continue; }
    refusedKinds.add(k.id);
    put(k.id, it[0], it[1], G.isTitan && G.isTitan(k.id) ? { titan: true } : {}); you(me[0], me[1]);
    if (r && r.fight.ok) held.push(`${k.id} ${where}: offered a fight that is refused`);
    const go = G.standoffGoPlan(), t = G.standoffTryLeave();
    if (!go.ok || !t.ok || inFight()) held.push(`${k.id} ${where}: cannot be fought and holds you (${go.kind}: ${go.why})`);
  }
  ground = 'open';
  ok(`D: ${n} meetings: nothing that refuses its fight holds you`, n > 200 && !held.length, held.slice(0, 6).join(' | ') + (held.length > 6 ? ` and ${held.length - 6} more` : ''));
  ok('D: the sweep met kinds that refuse (titans, the heart, the finale pieces)', ['herald', 'finale_crew', 'network_heart'].every(id => refusedKinds.has(id)), [...refusedKinds].join(' '));
  ok('D: control: a monster that will fight still holds you, in the middle, at the edge and in the hollow', spots.every(s => holds.has(s[0])), [...holds].join(', '));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
