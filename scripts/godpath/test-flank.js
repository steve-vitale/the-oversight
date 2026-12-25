'use strict';
// Flank: whoever goes to get behind it walks round there, over as many turns
// as it takes, and hits harder only from behind it. Behind is the far side of
// its whole body, seen from the bearer (combat.sideOfBody, the one reader).
//   --control  everywhere counts as behind, as before: must fail
const K = require('./lib'), F = require('../lib/fight-fixture');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('flank' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) }), C = globalThis.Scattering.combat;
  if (CONTROL) { G.tbIsBehind = () => true; G.tbPackCircle = () => false; }
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const heard = w => said.some(s => s.includes(w));
  let role = null; G.inParty = id => /^b\d/.test(id); G.roleOf = id => (/^b\d/.test(id) ? role : null);
  const setup = (people, mon, me, walls) => {
    F.meet(G, 'bulldozer', { i: 0, known: true, hp: 100 });
    const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) det[y][x] = 'grass';
    f.gridSize = 9; f.terraform = {}; m.telegraph = null; Object.assign(m, { battleSize: 1, hp: 400, maxHp: 400, armor: 0 }, mon);
    [p.mx, p.my] = me; G.state.scholar.mx = p.mx; G.state.scholar.my = p.my;
    const stand = (walls || []).map(([mx, my], i) => ({ key: 'x' + i, kind: 'monster', name: 'post', mdef: { id: 'post' }, alive: true, hp: 99, maxHp: 99, mx, my }));
    f.fighters = [p, m].concat(people.map(([mx, my, q], i) => Object.assign({ key: 'v_b' + i, kind: 'villager', villagerId: 'b' + i, name: 'P' + i, alive: true, fled: false, hp: 80, maxHp: 80, speed: 3, ai: 'brave', mx, my }, q)), stand);
    said.length = 0; f._saidOnce = null; role = null;
    return { f, p, m, v: f.fighters.filter(o => o.kind === 'villager') };
  };
  const at = o => o.mx + ',' + o.my;
  const turn = v => { const hp = G.tbfight.fighters[1].hp; const roll = C.roll; C.roll = () => 10; try { G.tbVillagerTurn(v); } finally { C.roll = roll; } return hp - G.tbfight.fighters[1].hp; };

  T.section('behind is the far side of the whole body');
  const one = { mx: 4, my: 4, battleSize: 1 }, big = { mx: 3, my: 3, battleSize: 3 };
  const side = (b, x, y, fx, fy) => { const l = C.facingFrom(b, fx, fy); return C.sideOfBody(b, x, y, l.x, l.y); };
  T.ok('one square: past it, beside it, before it', side(one, 5, 4, 1, 4) === 'behind' && side(one, 4, 5, 1, 4) === 'side' && side(one, 3, 4, 1, 4) === 'front');
  T.ok('three squares wide: only past the last of them', [3, 4, 5].every(x => side(big, x, 6, 0, 4) === 'side') && [2, 3, 4, 5, 6].every(y => side(big, 6, y, 0, 4) === 'behind'));

  T.section('they walk round to it');
  let S = setup([[2, 4, {}]], { mx: 4, my: 4 }, [1, 4]);
  G.orderMember('b0', 'flank');
  let v = S.v[0], hurt = turn(v);
  T.ok('three steps, and they are behind it', G.tbIsBehind(S.m, v.mx, v.my) && v.mx === 5, at(v));
  T.ok('and are said to be, and strike from there', heard('is behind it now') && heard('strikes from behind'), said.join(' | '));
  const plain = turn(v);
  T.ok('half as hard again, once for the one order', hurt === 15 && plain === 10, hurt + ' ' + plain);

  T.section('a longer way round takes the turns it takes');
  S = setup([[1, 3, {}]], { mx: 4, my: 3, battleSize: 3 }, [2, 4]); G.orderMember('b0', 'flank'); v = S.v[0];
  const seen = []; let blows = 0;
  for (let i = 0; i < 3 && !blows; i++) { said.length = 0; const was = [v.mx, v.my]; blows = turn(v); seen.push([at(v), Math.max(Math.abs(v.mx - was[0]), Math.abs(v.my - was[1])), heard('on the way round'), heard('is behind it now')]); }
  T.ok('first turn: on the way, and it says so', seen[0][1] <= 3 && seen[0][2] && !seen[0][3], JSON.stringify(seen));
  T.ok('second turn: there, and the blow', seen.length === 2 && seen[1][3] && v.mx === 7 && blows === 15, blows + ' ' + JSON.stringify(seen));

  T.section('no bonus without being behind');
  S = setup([[3, 4, { flanking: true }]], { mx: 4, my: 4 }, [1, 4]); v = S.v[0];
  let hp = S.m.hp; G.tbDamage(S.m.key, 10, v.name, v.key, { strike: true });
  T.ok('a blow from the front is a plain blow', hp - S.m.hp === 10, String(hp - S.m.hp));
  S = setup([[4, 6, { flanking: true }]], { mx: 4, my: 3, battleSize: 3 }, [1, 4]); v = S.v[0];
  hp = S.m.hp; G.tbDamage(S.m.key, 10, v.name, v.key, { strike: true });
  T.ok('and so is one from beside a big one', hp - S.m.hp === 10, String(hp - S.m.hp));
  S = setup([[2, 4, {}]], { mx: 4, my: 4 }, [1, 4]); G.orderMember('b0', 'flank'); v = S.v[0]; v.speed = 1; turn(v);
  S.p.mx = 7; S.p.my = 4; said.length = 0; hurt = turn(v);
  T.ok('the bearer crosses over: the far side is where they stand', hurt === 15 && v.mx < 4, at(v) + ' ' + hurt);

  T.section('when there is no way round');
  S = setup([[7, 6, {}]], { mx: 8, my: 7 }, [5, 7]); G.orderMember('b0', 'flank'); v = S.v[0]; hurt = turn(v);
  T.ok('it has its back to the edge: they say so and fight', heard("There isn't one") && hurt > 0 && !heard('strikes from behind'), hurt + ' ' + said.join(' | '));
  S = setup([[2, 4, {}]], { mx: 4, my: 4, telegraph: { cells: [3, 4, 5].flatMap(y => [{ cx: 5, cy: y }]), name: 'x' } }, [1, 4]);
  G.encTelegraphKnown = () => true; G.orderMember('b0', 'flank'); v = S.v[0]; turn(v);
  T.ok('nor onto marked ground', v.mx !== 5, at(v));

  T.section('a point goes by themselves, and strikes');
  S = setup([[2, 4, {}]], { mx: 4, my: 4 }, [1, 4]); role = 'point';
  G.encUsesFifo = () => true; G.encCurrentTarget = () => S.p; v = S.v[0];
  const got = [turn(v), turn(v), turn(v)];
  T.ok('round, and blow after blow from behind', got.join() === '15,15,15', got.join(' '));

  T.section('a pack comes from both sides of you');
  const pack = (cells, hit) => {
    F.meet(G, 'hushwolf', { i: 0, known: true, party: 3 });
    const f = G.tbfight, p = G.tbFighter('p'), near = f.fighters.filter(o => o.kind === 'villager');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) det[y][x] = 'grass';
    f.gridSize = 9; f.terraform = {}; p.mx = 4; p.my = 4; near.forEach((o, i) => { o.mx = 3 + i; o.my = 6; });
    const w0 = f.fighters.find(o => o.kind === 'monster');
    const ws = cells.map(([mx, my], i) => Object.assign({}, w0, { key: 'w' + i, mx, my, hp: 50, maxHp: 50, speed: 5, telegraph: null, threatQueue: null }));
    f.fighters = [p].concat(near, ws); said.length = 0;
    return { f, p, ws };
  };
  let W = pack([[4, 5], [5, 4], [3, 4], [5, 5]]);
  T.ok('packmates level with it or on its own side add nothing', W.ws.length === 4 && G.tbFlankBonus(W.ws[0], W.p) === 0, String(G.tbFlankBonus(W.ws[0], W.p)));
  W = pack([[4, 5], [4, 3], [3, 3], [8, 8]]);
  T.ok('each on the far side adds two', G.tbFlankBonus(W.ws[0], W.p) === 4, String(G.tbFlankBonus(W.ws[0], W.p)));
  G.tbTacticalFoe = () => ({ f: W.p, d: 3 }); G.encCurrentTarget = () => W.p; G.encUsesFifo = () => false;
  const none = () => false;
  W = pack([[7, 4], [5, 4]]);
  T.ok('the second one goes round to the far side', G.tbPackCircle(W.ws[0], W.p, 1, (x, y) => !G.tbCanOccupy(W.ws[0], x, y)) && W.ws[0].mx < 4 && G.tbFlankBonus(W.ws[0], W.p) === 2, at(W.ws[0]));
  W = pack([[7, 4], [5, 4]]); W.ws[0].speed = 2;
  T.ok('not when its legs do not reach that far', G.tbPackCircle(W.ws[0], W.p, 1, none) === false && at(W.ws[0]) === '7,4', at(W.ws[0]));
  W = pack([[8, 4], [5, 4]]);
  for (const w of W.ws) w.mdef = Object.assign({}, w.mdef, { attacks: null, attack: Object.assign({}, w.mdef.attack, { damage: [10, 10] }) });
  const dealt = [], td = G.tbDamage; G.tbDamage = function (k, d) { dealt.push(k + ' ' + d); return td.apply(this, arguments); };
  W.ws[0].speed = 5; G.tbMonsterTurn(W.ws[0]); G.tbDamage = td;
  T.ok('and in a fight it does, and bites harder for it', heard('coming from both sides') && W.ws[0].mx < 4, at(W.ws[0]) + ' ' + dealt.join() + ' ' + said.join(' | ').slice(0, 300));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
