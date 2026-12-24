'use strict';
// One body a square in a fight: a move onto one of our own walks the bearer up
// beside them, or is refused when they are next to you (game.js tbPlayerMove).
//   --control  the rule taken out: must fail
const K = require('./lib'), F = require('../lib/fight-fixture');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('one-square' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  if (CONTROL) G.tbOwnAt = () => null;
  const said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const setup = (people) => {
    F.meet(G, 'bulldozer', { i: 0, known: true, hp: 100 });
    const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) det[y][x] = 'grass';
    f.terraform = {}; m.telegraph = null; m.mx = 4; m.my = 0;
    p.mx = 4; p.my = 7; p.moveLeft = 3; p.acted = false; G.state.scholar.mx = 4; G.state.scholar.my = 7;
    f.fighters = [p, m].concat(people.map(([mx, my, q], i) => Object.assign({ key: 'v_o' + i, kind: 'villager', villagerId: 'o' + i, name: 'P' + i, alive: true, fled: false, hp: 80, maxHp: 80, speed: 3, ai: 'brave', mx, my }, q)));
    said.length = 0;
    return { f, p, det, at: o => o.mx + ',' + o.my, one: () => { const s = f.fighters.filter(o => o.alive && !o.fled).map(o => o.mx + ',' + o.my); return new Set(s).size === s.length; } };
  };
  T.section('one of ours is on the square');
  let S = setup([[4, 4]]), r = G.tbPlayerMove(4, 4);
  T.ok('three steps off: the bearer walks up beside them, and pays for two', r === true && S.at(S.p) === '4,5' && S.p.moveLeft === 1 && S.one(), JSON.stringify([r, S.at(S.p), S.p.moveLeft]));
  S = setup([[4, 6, { holding: true }]]); r = G.tbPlayerMove(4, 6);
  T.ok('next to you and set there: refused, free, and said', r === false && S.at(S.p) === '4,7' && S.p.moveLeft === 3 && S.one() && said.some(t => /^P0 is /.test(t)), JSON.stringify([r, S.at(S.p), said]));
  S = setup([[4, 4], [4, 5]]); r = G.tbPlayerMove(4, 4);
  T.ok('another in the way: the bearer stops short of both', r === true && S.at(S.p) === '4,6' && S.one(), S.at(S.p));
  S = setup([[4, 4], [4, 5], [4, 6]]); r = G.tbPlayerMove(4, 4);
  T.ok('the whole way full: refused and free', r === false && S.p.moveLeft === 3 && S.one());
  S = setup([[4, 5]]); S.det[6][4] = 'door'; r = G.tbPlayerMove(4, 5);
  T.ok('never left standing in a doorway, which would leave the fight', !!G.tbfight && !G.tbfight.over && S.at(S.p) === '4,7', S.at(S.p));
  T.section('what does not change');
  S = setup([[4, 5]]); r = G.tbPlayerMove(4, 4);
  T.ok('walking past one of ours to a free square', r === true && S.at(S.p) === '4,4');
  S = setup([[4, 6, { alive: false, hp: 0 }]]); r = G.tbPlayerMove(4, 6);
  T.ok('stepping over someone who is down', r === true && S.at(S.p) === '4,6');
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
