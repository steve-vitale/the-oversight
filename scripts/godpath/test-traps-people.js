#!/usr/bin/env node
// test-traps-people.js (w5 2026-12-27, agent decision, the lead's order): the
// gill net fills by nights and by how thick the water is; whether a neighbour
// has your catch before you, and whether you are seen at theirs, is who is on
// that ground, how hungry, and who they are. Nothing is drawn. Real game
// (sim-harness): checkNets, checkTraps, the place's own rob row.
// PREPARED: the water's fish, one neighbour's fire, wires, stores and people.
// Usage: node scripts/godpath/test-traps-people.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, tiles = G.map.tiles, R = Math.random; let draws = 0;
  for (const id of G.state.village.roster || []) if (id !== G.villagerId) { G.vpOf(id).knowsSnare = false; G.vpOf(id).knowsPit = false; }
  const counted = async fn => { Math.random = () => { draws++; return R(); }; try { return await quietLog(fn); } finally { Math.random = R; } };
  const clear = () => { for (const row of tiles) for (const t of row) { t.traps = []; t.nets = []; t.trapShy = {}; t.wildlife = {}; } s.inventory = []; };
  const ovs = G.state.otherVillages, ov = ovs[0];
  s.day = 20; s.insideHaven = false;

  // ---- 1. The gill net ----
  G.state.otherVillages = []; clear();
  const [fishA, fishB] = G.regionFish(), W = tiles[2][2]; W.type = 'creek';
  const net = stock => { W.wildlife = stock; W.nets = [{ mx: 4, my: 4, setDay: s.day, uses: 16 }]; return W.nets[0]; };
  const left = () => Object.values(W.wildlife).reduce((a, b) => a + b, 0);
  const wet = async () => { s.inventory = []; await counted(() => G.checkNets()); s.day++; };
  net({ [fishA]: 6 }); await wet(); await wet(); const two = left(); await wet();
  ok('a net fills on its third night, and no draw is made', two === 6 && left() === 5 && draws === 0, JSON.stringify({ two, left: left(), draws }));
  const haul = async n => { const q = net({ [fishA]: n }); q.near = 1; await wet(); return n - left(); };
  const h = [await haul(3), await haul(12), await haul(30)];
  ok('thin water sends it one, thick water more, three at most', h.join() === '1,2,3', h.join());
  net({ [fishA]: 2, [fishB || 'x']: fishB ? 9 : 0 }).near = 1; await wet();
  ok('the kind there is most of goes first', !fishB || (W.wildlife[fishB] < 9 && W.wildlife[fishA] === 2), JSON.stringify(W.wildlife));
  const worn = net({ [fishA]: 30 }); worn.near = 1; worn.uses = 1; await wet();
  ok('a net with one use left takes one fish and is done', left() === 29 && !W.nets.length, JSON.stringify([left(), W.nets]));

  // ---- 2. Whose hand is on your catch ----
  G.state.otherVillages = [ov]; clear();
  let P = null; for (let y = 1; y < 8 && !P; y++) for (let x = 1; x < 6 && !P; x++) if ([0, 1, 2, 3].every(k => G.isWildTile(x + k, y))) P = { x, y };
  ok('fixture: a run of wild ground', !!P);
  const at = k => tiles[P.y][P.x + k], hx = G.map.px, hy = G.map.py;
  const person = t => ({ id: 'p1', name: 'Ada Bell', age: 40, alive: true, temperament: t, personality: { temperament: t } });
  // their fire at 0, their wire at 2, your snare at 3: a tile past where they turn back
  const scene = o => {
    clear(); Object.assign(ov, { x: P.x, y: P.y, population: 10, pantryKcal: 0, famine: { day: 1 }, trust: 0, commons: null, roster: [person('hotheaded')] }, o || {});
    at(2).traps = [{ recipeId: 'snare', owner: ov.id, setDay: s.day, uses: 10, mx: 4, my: 4 }];
    at(3).traps = [{ recipeId: 'snare', setDay: s.day - 1, uses: 10, mx: 4, my: 4, near: 1 }]; at(3).wildlife = { cottontail_rabbit: 5 };
    G.map.px = 0; G.map.py = 8; if (P.y === 8) G.map.py = 0;
  };
  const taken = async (o, after) => { scene(o); if (after) after(); draws = 0; const k0 = ov.pantryKcal, n0 = G.snareLedger().stolenFromUs; await counted(() => G.checkTraps()); s.day++; return { gone: G.snareLedger().stolenFromUs - n0 === 1, fed: ov.pantryKcal > k0, draws }; };
  const base = await taken();
  ok('a hungry haven\'s hothead, walking their line past your snare, has the catch', base.gone && base.fed, JSON.stringify(base));
  const fed = await taken({ famine: null, pantryKcal: 200000 });
  ok('control: with food at home they leave it', !fed.gone, JSON.stringify(fed));
  const kind = await taken({ roster: [person('warm')], trust: 10 });
  ok('control: a warm person whose haven trusts yours leaves it, hungry or not', !kind.gone, JSON.stringify(kind));
  const far = await taken({}, () => { at(2).traps = []; at(1).traps = [{ recipeId: 'snare', owner: ov.id, setDay: s.day, uses: 10, mx: 4, my: 4 }]; });
  ok('control: nobody passes near it, nobody has it', !far.gone, JSON.stringify(far));
  const here = await taken({}, () => { G.map.px = P.x + 3; G.map.py = P.y; });
  ok('control: not from the ground you woke on', !here.gone, JSON.stringify(here));
  const ally0 = G.isAllied; G.isAllied = () => true; const ally = await taken(); G.isAllied = ally0;
  ok('control: not from an ally', !ally.gone, JSON.stringify(ally));
  scene({ roster: [person('hotheaded'), Object.assign(person('warm'), { id: 'p2', name: 'Bo Lund' })] });
  const turn = [G.lineWalker(ov, 20).name, G.lineWalker(ov, 21).name, G.lineWalker(ov, 22).name];
  ok('they take turns at the line', turn[0] === turn[2] && turn[0] !== turn[1], turn.join());

  // ---- 3. Who sees you at theirs ----
  const rob = async (k, part, dice) => {
    scene(); at(3).traps = []; at(k).traps = [{ recipeId: 'snare', owner: ov.id, setDay: s.day - 2, uses: 9, mx: 4, my: 4, held: { id: 'cottontail_rabbit', kcal: 800, day: s.day - 1 } }]; if (k !== 2) at(2).traps = [];
    ov.trust = 30; G.map.px = P.x + k; G.map.py = P.y; G.dayPart = part; const row = G.fieldStoreActions().find(a => /^rob:/.test(a.id));
    Math.random = () => dice; try { await quietLog(() => G.fieldStoreDo(row.id)); } finally { Math.random = R; }
    return { sub: row.sub, seen: ov.trust < 30 };
  };
  const all = async dice => [await rob(3, 0, dice), await rob(3, 2, dice), await rob(1, 2, dice), await rob(1, 3, dice)];
  const low = await all(0), high = await all(0.999), [morn, dusk, fire, night] = low;
  ok('while they walk the line you are seen, and the place says so first', morn.seen && /walking it now/.test(morn.sub), JSON.stringify(morn));
  ok('at dusk, away from their fire, nobody is there', !dusk.seen && /Nobody in sight/.test(dusk.sub), JSON.stringify(dusk));
  ok('beside their fire you are seen at dusk', fire.seen && /fire is in sight/.test(fire.sub), JSON.stringify(fire));
  ok('and not in the dark', !night.seen, JSON.stringify(night));
  ok('and it is the same whatever the dice say', JSON.stringify(low) === JSON.stringify(high), JSON.stringify([low, high]));
  G.state.otherVillages = ovs; G.map.px = hx; G.map.py = hy;
  console.log(`traps-people: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
