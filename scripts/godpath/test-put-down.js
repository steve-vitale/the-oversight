'use strict';
// One body a square, for whoever is set down rather than walking: dragged clear,
// landing, called in, cut and returned, rewound (game.js tbStand).
//   --control  set down on the square named whoever is there: must fail
const K = require('./lib'), F = require('../lib/fight-fixture');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('put-down' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  if (CONTROL) G.tbStand = (f, x, y) => { f.mx = x; f.my = y; return true; };
  const said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const setup = (people, mon) => {
    F.meet(G, 'bulldozer', { i: 0, known: true, hp: 100 });
    const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) det[y][x] = 'grass';
    f.terraform = {}; m.telegraph = null; Object.assign(m, { mx: 4, my: 0, battleSize: 1, hp: 200, maxHp: 200 }, mon);
    p.mx = 4; p.my = 7; p.moveLeft = 3; p.acted = false; G.state.scholar.mx = 4; G.state.scholar.my = 7;
    f.fighters = [p, m].concat(people.map(([mx, my, q], i) => Object.assign({ key: 'v_o' + i, kind: 'villager', villagerId: 'o' + i, name: 'P' + i, alive: true, fled: false, hp: 80, maxHp: 80, speed: 3, ai: 'brave', mx, my }, q)));
    f.order = f.fighters.map(o => o.key); said.length = 0;
    return { f, p, m, v: f.fighters.slice(2), det, at: o => o.mx + ',' + o.my };
  };
  const one = S => { const s = S.f.fighters.filter(o => o.alive && !o.fled).flatMap(o => G.fighterTiles(o).map(String)); return new Set(s).size === s.length; };
  const where = S => S.f.fighters.map(o => `${o.key}@${o.mx},${o.my}`).join(' ');

  T.section('somebody dragged clear');
  let S = setup([[4, 2, { order: 'carry' }], [3, 2, { hp: 10 }]], { mx: 4, my: 1 });
  G.execOrder(S.v[0], S.f);
  T.ok('the hurt one comes along behind the carrier, not under them', one(S) && S.v[0].my > 2 && Math.max(Math.abs(S.v[0].mx - S.v[1].mx), Math.abs(S.v[0].my - S.v[1].my)) <= 1, where(S));
  S = setup([[3, 6, { order: 'carry' }]], { mx: 3, my: 7 }); S.p.hp = 10;
  G.execOrder(S.v[0], S.f);
  T.ok('the bearer too, and the world knows where the bearer is', one(S) && G.state.scholar.mx === S.p.mx && G.state.scholar.my === S.p.my && S.at(S.p) !== '4,7', where(S));

  T.section('called in');
  S = setup([], { name: 'Rep' }); G.tbMonsterTactic(S.m, { f: S.p }, { tactic: 'summon' }, () => false);
  T.ok('a picket comes in beside the one who called it', S.f.fighters.length === 3 && one(S), where(S));
  S = setup([], { mx: 1, my: 1 });
  for (let i = 0; i < 6; i++) G.campaignInjectMonster('network_note');
  T.ok('each of the crew that comes finds a square', S.f.fighters.length === 8 && one(S), where(S));

  T.section('cut and returned');
  const E = globalThis.MonsterBehaviorHooks;
  S = setup([[2, 2, { edCut: true, fled: true, edCutRounds: 1 }]]); S.f.edFloor = { x: 4, y: 7 }; S.f.edFloorItems = [];
  Object.assign(S.m, { edInit: true, edCycle: 0, edCutIdx: 0 }); E.edCut(G, S.m);
  T.ok('the friend who walks back in does not walk in on top of the bearer', S.v[0].fled === false && one(S), where(S));
  S = setup([[5, 5]]); S.f.rrBase = { php: 100, pmaxhp: 100, px: 5, py: 5, mons: { [S.m.key]: { hp: 200, maxHp: 200, mx: 4, my: 7 } } }; S.m.rrN = 4;
  S.v[0].mx = 5; S.v[0].my = 5; E.rrTake(G, S.m);
  T.ok('a rewind puts nobody back onto somebody who has moved there since', S.f.rrTakes === 1 && one(S), where(S));

  // THE CUT ITSELF. It puts the bearer on a square drawn at random, and it is
  // two squares wide: its corner is one of the four it stands on. The draws
  // here name its other three first, then open ground.
  S = setup([], { battleSize: 2, mx: 4, my: 2 });
  Object.assign(S.m, { edInit: true, edCycle: 2, edCutIdx: 1, edPrevSnap: null }); S.f.edFloor = { x: 1, y: 7 }; S.f.edFloorItems = [];
  const inner = G.tbGridMax() - 1, named = [[5, 2], [4, 3], [5, 3], [2, 4]], draws = named.flatMap(([x, y]) => [(x - 0.5) / inner, (y - 0.5) / inner]);
  const under = new Set(G.fighterTiles(S.m).map(String)), dice = Math.random; let drawn = 0;
  Math.random = () => drawn < draws.length ? draws[drawn++] : dice();
  try { E.edCut(G, S.m); } finally { Math.random = dice; }
  T.ok('the cut was offered the three squares under it that are not its corner', named.slice(0, 3).every(q => under.has(String(q))) && drawn === draws.length, JSON.stringify({ under: [...under], drawn }));
  T.ok('the bearer lands clear of the whole of it', one(S) && S.at(S.p) === '2,4' && G.state.scholar.mx === 2 && G.state.scholar.my === 4, where(S));

  T.section('steps that never looked');
  S = setup([[3, 0], [5, 0], [3, 1], [4, 1]], { mx: 4, my: 0 });
  for (let i = 0; i < 20; i++) { S.m.mx = 4; S.m.my = 0; G.tbHeronDrift(S.m); if (!one(S)) break; }
  T.ok('the heron drifts to an open square, never onto a person', one(S) && S.at(S.m) === '5,1', where(S));

  T.section('the rule itself');
  S = setup([[4, 4]], { battleSize: 2, mx: 0, my: 0 });
  T.ok('a free square is taken as named', G.tbStand(S.p, 6, 6) === true && S.at(S.p) === '6,6');
  T.ok('a big body fits its whole self in', G.tbStand(S.m, 3, 3) === false && one(S), where(S));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
