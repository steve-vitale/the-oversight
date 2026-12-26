#!/usr/bin/env node
// PEOPLE LEAVE WARNED GROUND AND DON'T WALK BACK (the lead's order, w14
// 2026-12-25). They stepped out and closed again in the same turn, and never
// looked past one square for the way out.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 7 });
  const { ok: _ok, done } = K.reporter('warned-ground');
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x));
  const C = globalThis.Scattering.combat;
  const foeAt = (mx, my, o) => Object.assign({ key: 'm_0', kind: 'monster', name: 'it', hp: 90, maxHp: 90, alive: true, mx, my, mdef: { size: 1 } }, o);
  const man = o => Object.assign({ key: 'v_a', kind: 'villager', villagerId: 'x_a', name: 'Ann', hp: 40, maxHp: 40, alive: true, ai: 'brave', speed: 3, mx: 4, my: 4 }, o);
  const ring = (cx, cy, r) => { const s = new Set(); for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) s.add(x + ',' + y); return s; };
  const run = (v, others, danger, extra) => {
    const all = [v].concat(others), shut = (extra && extra.shut) || (() => false);
    const d = C.villagerDecide(v, all, (x, y) => shut(x, y) || all.some(o => o !== v && o.alive && o.mx === x && o.my === y), danger, null, 11);
    const end = d.moves.length ? d.moves[d.moves.length - 1] : [v.mx, v.my];
    return { d, end, on: danger.has(end[0] + ',' + end[1]), act: d.action.type };
  };
  const NONE = new Set();

  // Cause one: out, and not back in.
  let r = run(man({ mx: 4, my: 4 }), [foeAt(5, 5)], ring(5, 5, 1));
  ok(!r.on, 'beside it when the ring is marked: they leave, and do not close back in', r);
  ok(r.act === 'harry', 'and throw from clear ground, in range', r);
  r = run(man({ mx: 4, my: 4 }), [foeAt(5, 5)], NONE);
  ok(r.act === 'strike' && !r.d.moves.length, 'control: nothing marked, they stay and strike', r);
  r = run(man({ mx: 1, my: 5 }), [foeAt(5, 5)], ring(5, 5, 1));
  ok(!r.on && r.d.moves.length > 0, 'coming from outside they walk up to the edge and stop', r);
  // One arm marked: the clear side of it reaches this turn.
  r = run(man({ mx: 3, my: 5 }), [foeAt(5, 5)], new Set(['4,4', '4,5', '4,6', '3,5']));
  ok(!r.on && r.act === 'strike', 'a clear square that reaches it: they go round and strike from there', r);

  // Cause two: further than one square.
  r = run(man({ mx: 5, my: 4 }), [foeAt(5, 5)], ring(5, 5, 3));
  ok(!r.on && r.d.moves.length === 3, 'three squares from the edge with three steps: out', r);
  r = run(man({ mx: 5, my: 4, speed: 2 }), [foeAt(5, 5)], ring(5, 5, 3));
  ok(r.act === 'strike' && r.on, 'no way out in time: they do as before', r);
  const slow = ring(5, 5, 3); slow.turns = new Map([...slow].map(k => [k, 2]));
  r = run(man({ mx: 5, my: 4, speed: 2 }), [foeAt(5, 5)], slow);
  const far = Math.max(Math.abs(r.end[0] - 5), Math.abs(r.end[1] - 5));
  ok(far === 3 && r.d.moves.length === 2, 'two turns before it lands: part of the way now, for it gets them out', r);
  r = run(man({ mx: 5, my: 4, speed: 0 }), [foeAt(5, 5)], ring(5, 5, 1));
  ok(!r.d.moves.length && r.act === 'strike', 'held to no steps: they stay and strike', r);

  // Who stays.
  for (const [k, v] of [['rallied', 2], ['holding', true]]) {
    r = run(man({ [k]: v }), [foeAt(5, 5)], ring(5, 5, 1));
    ok(!r.d.moves.length && r.act === 'strike', k + ': they stand their ground', r);
  }
  const friend = hp => ({ key: 'v_b', kind: 'villager', villagerId: 'x_b', name: 'Bo', hp, maxHp: 40, alive: true, mx: 6, my: 4 });
  r = run(man({ ai: 'helpful', mx: 4, my: 4 }), [foeAt(5, 5), friend(8)], ring(5, 5, 1));
  ok(r.act === 'help', 'on the way to somebody badly hurt: they go in for them', r);
  const deep = hp => Object.assign(friend(hp), { mx: 5, my: 5 });
  r = run(man({ ai: 'helpful', mx: 5, my: 2 }), [foeAt(5, 6), deep(8)], ring(5, 5, 2));
  ok(r.act === 'help' && r.on, 'badly hurt in the middle of the marked ground: they walk in to them', r);
  r = run(man({ ai: 'helpful', mx: 5, my: 2 }), [foeAt(5, 6), deep(30)], ring(5, 5, 2));
  ok(!r.on, 'control: hardly hurt, nobody walks in', r);
  r = run(man({ ai: 'helpful', mx: 4, my: 4 }), [foeAt(5, 5), friend(30)], ring(5, 5, 1));
  ok(!r.on && r.act !== 'help', 'control: the same friend hardly hurt, they leave', r);
  const sure = ring(5, 5, 1); sure.sureBlow = (v, t) => t.hp <= 4;
  r = run(man({}), [foeAt(5, 5, { hp: 4 })], sure);
  ok(r.act === 'strike' && !r.d.moves.length, 'a blow that surely ends it: they stay to land it', r);
  r = run(man({}), [foeAt(5, 5, { hp: 5 })], sure);
  ok(!r.on, 'control: one health more and it is not sure, so they leave', r);

  // The fight's own set carries both, and its own damage bears the sure blow out.
  K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled'); G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4;
  G.startCombat('belltoad');
  const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster');
  G.state.codex.monsters = G.state.codex.monsters || {}; G.state.codex.monsters.belltoad = { patterns: { [m.mdef.attack.name]: 'x' } };
  m.telegraph = { cells: [{ cx: 1, cy: 1 }], turnsLeft: 2 };
  const set = G.tbDangerCells();
  ok(set.has('1,1') && set.turns.get('1,1') === 2, 'the marked squares say how many of its turns are left', [...set]);
  const v = man({ wbonus: 6 }); f.fighters.push(v);
  let short = 0;
  for (let i = 0; i < 40; i++) { m.alive = true; m.hp = 7; m.maxHp = 90; f.over = false; if (!set.sureBlow(v, m)) short++; const b = m.hp, d = G.tbDamage(m.key, 7, 'Ann', v.key, { strike: true }); if (d < Math.min(7, b)) short++; if (G.tbfight !== f) break; }
  ok(!short, 'called sure, the least roll ends it', { short });
  m.alive = true; m.hp = 8; ok(!set.sureBlow(v, m), 'control: one more health and it is not called sure');
  m.alive = true;

  // Only a blow our people have learned, whatever the beast's data says: these
  // six carry no threat queue, and were read from their first blow.
  const SIX = ['herald', 'finale_crew', 'finale_opening', 'network_tower', 'network_limb', 'network_heart'];
  const own = m.mdef; let early = [], late = [], beasts = [];
  for (const id of SIX) {
    m.mdef = G.data.monsters.find(x => x.id === id);
    m.telegraph = { cells: [{ cx: 2, cy: 2 }], turnsLeft: 2, attackName: (m.mdef.attacks || [m.mdef.attack])[0].name };
    delete G.state.codex.monsters[id];
    if (G.tbDangerCells().size) early.push(id);
    if (G.tbDangerCells('m_9').size !== 1) beasts.push(id);
    G.tbLearnPattern(m); // the blow has landed and the bearer lives
    if (!G.tbDangerCells().has('2,2')) late.push(id);
  }
  ok(!early.length, 'none of the six is read before its blow has been lived through', early);
  ok(!late.length, 'once it has landed, they read the next one', late);
  ok(!beasts.length, 'control: a beast minding another beast\'s blow is as before', beasts);
  m.mdef = own; m.telegraph = null;

  // The Herald itself, by play: a dozen mustered, nothing known.
  K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled'); G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4;
  delete (G.state.codex.monsters || {}).herald;
  const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
  G.state.scholar.day = 80;
  G.state.titans = { omens: { herald: { stage: 3, day: 78, warned: {} } }, musters: { herald: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
  G.startCombat('herald');
  const h = G.tbfight, T = { before: 0, after: 0 }, Q = C.villagerDecide;
  C.villagerDecide = function (f0, fs, b, dg) { const y = Q.apply(this, arguments); if (dg && dg.has(f0.mx + ',' + f0.my)) T[G.encTelegraphKnown(h.fighters.find(x => x.kind === 'monster')) ? 'after' : 'before']++; return y; };
  for (let i = 0; i < 14 && G.tbfight === h && !h.over; i++) { for (const x of h.fighters) if (x.alive && !x.fled) x.hp = x.maxHp; if (!G.tbIsPlayerTurn()) break; G.tbPlayerWait(); }
  C.villagerDecide = Q;
  ok(!T.before, 'the first blow takes them by surprise: nobody reads the Herald\'s ground', T);
  ok(T.after > 0, 'and from the next one on they do', T);
  done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
