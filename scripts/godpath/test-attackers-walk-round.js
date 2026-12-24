#!/usr/bin/env node
'use strict';
// People who come at you walk round each other (party.js tbHostileTurn), as
// beasts and your friends do. They used to stop behind whoever was in front.
//   --control  only the straight line: must fail
const K = require('./lib');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('attackers-walk-round' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G, 'Columbus, Ohio');
  const C = globalThis.Scattering.combat, route = C.stepToward;
  if (CONTROL) C.stepToward = (x, y, tx, ty, blocked) => { const nx = x + Math.sign(tx - x), ny = y + Math.sign(ty - y); return nx >= 0 && ny >= 0 && nx < 9 && ny < 9 && !blocked(nx, ny) ? { x: nx, y: ny } : null; };
  G.state.scholar.day = 30; G.state.systemArrived = true; G.state.village.party = []; G.say = () => {};
  const ids = G.state.village.roster.filter(id => id !== G.villagerId && G.npcAge(id) >= 18).slice(0, 4);
  let ground = {}; G.genDetail = () => Array.from({ length: 9 }, (_, y) => Array.from({ length: 9 }, (_, x) => ground[x + ',' + y] || 'grass'));
  const blows = []; G.tbDamage = (k, d, n, by) => { blows.push(by); return 0; };
  const set = (...at) => {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 0, acted: true };
    const hs = at.map(([mx, my], i) => Object.assign(G.tbHumanFighter(ids[i], 'hostile', { mx, my }), { mx, my, hp: 100, maxHp: 100, speed: 3, _begged: true, _talked: true }));
    G.tbfight = { id: 'round', betrayal: true, betrayer: ids[0], fighters: [p, ...hs], order: ['p', ...hs.map(h => h.key)], turnIdx: 1, round: 2, over: false, result: null, terraform: {} };
    blows.length = 0; return hs;
  };
  const free = Math.random; Math.random = () => 0.99; // no talk, no freeze: the walk alone

  ground = {};
  let [a, b] = set([4, 5], [4, 7]);
  G.tbHostileTurn(b);
  T.ok('one behind another goes round, and strikes', blows.includes(b.key), JSON.stringify([b.mx, b.my]));
  T.ok('nobody stands on anybody', !(b.mx === a.mx && b.my === a.my) && !(b.mx === 4 && b.my === 4));

  let hs = set([4, 6], [4, 7], [4, 8], [3, 8]);
  for (let r = 0; r < 2; r++) for (const h of hs) G.tbHostileTurn(h);
  T.ok('all four of a mob are on you by their second turn', new Set(blows).size === 4, JSON.stringify(hs.map(h => [h.mx, h.my])));
  T.ok('each on a square of their own', new Set(hs.map(h => h.mx + ',' + h.my)).size === 4);

  ground = { '3,6': 'tree', '4,6': 'tree', '5,6': 'tree' };
  [a] = set([4, 7]); G.tbHostileTurn(a); G.tbHostileTurn(a);
  T.ok('trees are walked round too', blows.includes(a.key), JSON.stringify([a.mx, a.my]));

  ground = {}; for (const c of ['3,3', '4,3', '5,3', '3,4', '5,4', '3,5', '4,5', '5,5']) ground[c] = 'tree';
  [a] = set([4, 7]); for (let i = 0; i < 4; i++) G.tbHostileTurn(a);
  T.ok('with no way in, nobody comes through a wall', !blows.length && !ground[a.mx + ',' + a.my], JSON.stringify([a.mx, a.my]));

  ground = {}; [a] = set([4, 8]); a._bound = 9; G.tbHostileTurn(a);
  T.ok('held feet still go nowhere', a.mx === 4 && a.my === 8);
  Math.random = free; C.stepToward = route; G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
