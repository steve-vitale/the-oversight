'use strict';
// Asking one of the party in a fight: offered on the choices list only when it
// would do something on their coming turn, at most two, saying who and what;
// free to say; and what it said is what then happens.
//   --control       every order offered to everybody, whether or not it does anything: must fail
//   --control-held  an order gives held feet their steps back: must fail
//   --control-blow  nobody asks where the coming blow lands: must fail
const K = require('./lib'), F = require('../lib/fight-fixture');
const CONTROL = process.argv.includes('--control'), HELD = process.argv.includes('--control-held'), BLIND = process.argv.includes('--control-blow');
const T = K.reporter('party-orders' + (CONTROL ? ' (control)' : HELD ? ' (control: held)' : BLIND ? ' (control: blow)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) }), C = globalThis.Scattering.combat;
  if (CONTROL) G.orderOffers = function () { return this.tbfight.fighters.filter(o => o.kind === 'villager').flatMap(o => ['carry', 'distract', 'hold', 'flank'].map(order => ({ order, vid: o.villagerId, name: o.name, label: order, promise: '' }))); };
  if (HELD) G.orderSteps = v => v.speed || 3;
  if (BLIND) { G.orderBlowLandsAt = () => null; const was = G.orderOffers; G.orderOffers = function () { const b = this.orderBlowComing; let r; const seen = was.apply(this, arguments); this.orderBlowComing = () => false; try { r = was.apply(this, arguments); } finally { this.orderBlowComing = b; } return r.length > 1 ? r : seen; }; }
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  G.applyFighterState = () => null; // their nature as each case sets it
  const roles = {}; G.roleOf = id => roles[id] || null;
  G.encTelegraphKnown = () => true; let target = null; G.encUsesFifo = () => true; G.encCurrentTarget = () => target;
  // people: [x, y, hp%, extra]
  const setup = (people, mon, me, meHp) => {
    F.meet(G, 'bulldozer', { i: 0, known: true, party: people.length });
    const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster'), v = f.fighters.filter(o => o.kind === 'villager');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) det[y][x] = 'grass';
    f.gridSize = 9; f.terraform = {}; m.telegraph = null; Object.assign(m, { battleSize: 1, hp: 400, maxHp: 400, armor: 0 }, mon);
    [p.mx, p.my] = me; G.state.scholar.mx = p.mx; G.state.scholar.my = p.my; p.hp = p.maxHp * (meHp || 1); G.state.scholar.health = p.hp;
    people.forEach(([mx, my, hp, q], i) => Object.assign(v[i], { mx, my, maxHp: 80, hp: 80 * (hp || 1), speed: 3, ai: 'brave', order: null, flankKey: null, statuses: [], fighterFear: 0, _dealt: 0, _taken: 0, wbonus: 0 }, q));
    for (const k of Object.keys(roles)) delete roles[k];
    f.order = ['p'].concat(v.map(o => o.key), m.key); f.turnIdx = 0; p.acted = false; p.moveLeft = 3;
    G.inParty = id => v.some(o => o.villagerId === id); target = p; said.length = 0;
    return { f, p, m, v };
  };
  const offers = () => G.fightChoices().choices.filter(c => /^free:order:/.test(c.id));
  const kinds = () => offers().map(c => c.id.split(':')[2]).join();
  const at = o => o.mx + ',' + o.my, turn = v => { const r = C.roll; C.roll = () => 10; try { G.tbVillagerTurn(v); } finally { C.roll = r; } };

  T.section('nothing to ask, nothing offered');
  let S = setup([[1, 7]], { mx: 7, my: 1 }, [1, 6]);
  T.ok('all well and the enemy far off', kinds() === '', kinds());
  S = setup([[2, 4]], { mx: 4, my: 4 }, [1, 4]); G.inParty = () => false;
  T.ok('nor of people who are not in your party', kinds() === '', kinds());

  T.section('get somebody clear');
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 4]);
  let c = offers().find(x => /:carry:/.test(x.id));
  T.ok('offered when somebody is badly hurt and can be reached, naming both', !!c && c.id.endsWith(S.v[0].villagerId) && /^Ask .+ to get .+ clear$/.test(c.label) && /6 health/.test(c.promise), JSON.stringify(offers().map(x => x.label + ' / ' + x.promise)));
  const state = () => [S.p.moveLeft, S.p.acted, S.f.round, S.f.turnIdx, G.state.scholar.kcal, S.p.hp].join();
  let was = state(), hp = S.v[1].hp, far = G.fighterDistTo(S.m, S.v[1].mx, S.v[1].my);
  T.ok('asking costs the bearer nothing', c && G.fightChoose(c.id).ok && state() === was, state());
  T.ok('and the same person is not asked twice', !offers().some(x => x.id.endsWith(S.v[0].villagerId)), kinds());
  turn(S.v[0]);
  T.ok('they do it: further off, and six better', S.v[1].hp === hp + 6 && G.fighterDistTo(S.m, S.v[1].mx, S.v[1].my) > far, at(S.v[1]) + ' ' + S.v[1].hp);
  S = setup([[7, 1], [8, 0, 0.3]], { mx: 6, my: 2 }, [1, 7]); c = offers().find(x => /:carry:/.test(x.id));
  T.ok('with no room to pull them, it says only what it does', !!c && /see to/.test(c.label) && !/further/.test(c.promise), c && c.label + ' / ' + c.promise);
  S = setup([[8, 8], [1, 1, 0.3]], { mx: 4, my: 4 }, [1, 2]);
  T.ok('not when they cannot get there this turn', !/carry/.test(kinds()), kinds());
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 4]); roles[S.v[0].villagerId] = 'healer';
  T.ok('nor what a healer would do unasked', !/carry/.test(kinds()), kinds());

  T.section('draw it off');
  S = setup([[2, 6], [3, 4, 0.3], [7, 8]], { mx: 4, my: 4 }, [1, 4]); target = S.v[1];
  T.ok('offered while it is after somebody badly hurt', /distract/.test(kinds()) && kinds().split(',').length === 2, kinds());
  c = offers().find(x => /:distract:/.test(x.id)); if (c) G.fightChoose(c.id); const loud = S.v.find(o => c && c.id.endsWith(o.villagerId)); S.m.threatQueue = [S.v[1].key]; if (loud) turn(loud);
  T.ok('and it has them first on its list after', !!loud && S.m.threatQueue[0] === loud.key, String(S.m.threatQueue));
  target = S.v[0]; T.ok('not when it is after the one you would ask, or somebody hale', !/distract/.test(kinds()), kinds());

  T.section('stand fast');
  S = setup([[3, 4]], { mx: 4, my: 4 }, [1, 4]); S.m.telegraph = { kind: 'direct', targetKey: S.v[0].key, dmg: [10, 10], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Bite' };
  c = offers().find(x => /:hold:/.test(x.id)); T.ok('offered when a blow is coming at them', !!c && /two fifths/.test(c.promise), kinds());
  if (c) G.fightChoose(c.id); turn(S.v[0]);
  const blows = [0, 1].map(() => { S.v[0].hp = S.v[0].maxHp = 1000; G.tbDamage(S.v[0].key, 100, 'it', S.m.key); return 1000 - S.v[0].hp; });
  T.ok('and the first lands about two fifths lighter than the next', blows[0] < blows[1] && Math.abs(blows[0] / blows[1] - 0.6) <= 0.04, blows.join());
  S.m.telegraph = null; S.v[0].holding = false; T.ok('not when none is', !/hold/.test(kinds()), kinds());

  // One of the two is an answer to a blow on its way (w14 2026-12-26): their own
  // standing fast, or a carry that really takes them out of its way.
  T.section('a blow is on its way to somebody');
  const bites = (m, who) => { m.telegraph = { kind: 'direct', targetKey: who.key, dmg: [10, 10], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Bite' }; };
  const line = (m, cells) => { m.telegraph = { kind: 'line', cells: cells.map(([cx, cy]) => ({ cx, cy })), dmg: [10, 10], turnsLeft: 1, pattern: { type: 'line' }, attackName: 'Rush' }; };
  const has = (order, v) => offers().find(x => x.id === `free:order:${order}:${v.villagerId}`), ask = x => { if (x) G.fightChoose(x.id); return !!x; };
  const lands = () => { S.f.turnIdx = S.f.order.indexOf(S.m.key); G.tbMonsterTurn(S.m); };
  // 1. Two others could carry and draw it off: both places were theirs.
  const three = () => { S = setup([[3, 4], [2, 3, 0.3], [2, 5], [1, 5]], { mx: 4, my: 4 }, [1, 6]); target = S.v[1]; bites(S.m, S.v[0]); };
  three(); T.ok('with a carry and a distract open too, their standing fast is one of the two', offers().length === 2 && !!has('hold', S.v[0]) && /carry/.test(kinds()), kinds());
  ask(has('hold', S.v[0])); T.ok('asked, the one that did not fit comes up', offers().length === 2 && /carry/.test(kinds()) && /distract/.test(kinds()), kinds());
  three(); ask(offers().find(x => /:carry:/.test(x.id))); T.ok('and it comes up too when the carry is asked first, the answer still there', !!has('hold', S.v[0]) && /distract/.test(kinds()), kinds());
  // 2. They are the only one who could carry: that took their one place.
  S = setup([[3, 4], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 6]); bites(S.m, S.v[0]);
  T.ok('the only one who could carry can still be asked to stand, and to carry', !!has('hold', S.v[0]) && !!has('carry', S.v[0]), kinds());
  ask(has('carry', S.v[0])); T.ok('one or the other: it is one turn', !offers().some(x => x.id.endsWith(S.v[0].villagerId)), kinds());
  // 3. The carry is the answer: off the ground the blow lands on.
  S = setup([[2, 5], [2, 3, 0.3], [1, 5]], { mx: 4, my: 4 }, [1, 7]); target = S.v[1]; line(S.m, [[3, 3], [2, 3]]);
  c = offers().find(x => /:carry:/.test(x.id));
  T.ok('a carry off the marked ground says so, and nothing is pushed out for it', !!c && /^Out of the blow's way\./.test(c.promise) && kinds() === 'carry,distract', kinds() + ' / ' + (c && c.promise));
  let carrier = S.v.find(v => c && c.id.endsWith(v.villagerId)); ask(c); if (carrier) turn(carrier); hp = S.v[1].hp; lands();
  T.ok('and the blow misses them', !!carrier && S.v[1].hp === hp, hp + ' to ' + S.v[1].hp);
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); bites(S.m, S.v[1]); c = has('carry', S.v[0]);
  T.ok('one that finds them wherever they are: the carry says it still lands', !!c && /^The blow still lands\./.test(c.promise) && !/Out of/.test(c.promise), c && c.promise);
  T.ok('and is no answer to it: their own standing fast is there', !!has('hold', S.v[1]), kinds());
  ask(c); turn(S.v[0]); hp = S.v[1].hp; lands(); T.ok('and it does land', S.v[1].hp < hp, hp + ' to ' + S.v[1].hp);
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); line(S.m, [[3, 3], [2, 3]]); S.f.order = ['p', S.m.key, ...S.v.map(o => o.key)]; c = has('carry', S.v[0]);
  T.ok('nor when it lands before the helper gets there', !!c && /still lands\./.test(c.promise), c && c.promise);
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); S.m.mdef = G.data.monsters.find(q => q.id === 'belltoad'); S.m.telegraph = { kind: 'squares', cells: [{ cx: 2, cy: 3 }], dmg: [10, 10], turnsLeft: 1, pattern: { type: 'burst', radius: 2 }, attackName: 'Slam' }; c = has('carry', S.v[0]);
  T.ok('one that aims again as it lands: nothing is promised either way', !!c && /health\.$/.test(c.promise), c && c.promise);
  G.encTelegraphKnown = () => false; bites(S.m, S.v[1]); c = has('carry', S.v[0]); T.ok('nor said of a blow nobody knows', !!c && /health\.$/.test(c.promise), c && c.promise); G.encTelegraphKnown = () => true;
  // Two blows at once: the worse hurt first, then the other.
  S = setup([[3, 4, 0.9], [4, 3, 0.6], [2, 5], [2, 3, 0.3]], { mx: 5, my: 5 }, [1, 6]); target = S.v[3];
  const other = Object.assign({}, S.m, { key: 'm_two', mx: 6, my: 2, telegraph: null }); S.f.fighters.push(other); S.f.order.push(other.key); bites(S.m, S.v[0]); bites(other, S.v[1]);
  T.ok('two blows coming: the worse hurt is asked first', !!has('hold', S.v[1]) && offers().length === 2, kinds());
  ask(has('hold', S.v[1])); T.ok('then the other', !!has('hold', S.v[0]), kinds());

  T.section('get behind it');
  S = setup([[3, 3]], { mx: 4, my: 4 }, [1, 4]); c = offers().find(x => /:flank:/.test(x.id));
  T.ok('offered when there is a way round this turn, saying how far', !!c && /^\w.* \d steps? round/.test(c.promise.replace('Free to you. ', 'x ')), JSON.stringify(offers()));
  if (c) G.fightChoose(c.id); hp = S.m.hp; turn(S.v[0]);
  T.ok('and it is what they do', G.tbIsBehind(S.m, S.v[0].mx, S.v[0].my) && hp > S.m.hp && said.some(s => s.includes('strikes from behind')), at(S.v[0]) + ' ' + (hp - S.m.hp));
  S = setup([[3, 3, 1, { ai: 'cautious' }]], { mx: 4, my: 4 }, [1, 4]); S.v[0].speciesFought = false;
  T.ok('not to someone whose nature is to keep away from it', !/flank/.test(kinds()), kinds());
  S = setup([[7, 7]], { mx: 8, my: 8 }, [5, 5]); T.ok('nor with its back to the corner', !/flank/.test(kinds()), kinds());

  T.section('told once, they know');
  S = setup([[3, 4]], { mx: 4, my: 4 }, [5, 4]); const bite = (lo = 20, hi = 30) => { S.v[0].holding = false; S.m.telegraph = { kind: 'direct', targetKey: S.v[0].key, dmg: [lo, hi], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Bite' }; };
  bite(); turn(S.v[0]); T.ok('untold, they do not stand fast', !S.v[0].holding);
  bite(); G.fightChoose(offers().find(x => /:hold:/.test(x.id)).id); turn(S.v[0]);
  bite(); T.ok('the next blow at them is not asked about again', !/hold/.test(kinds()), kinds());
  turn(S.v[0]); T.ok('they stand fast for it unasked', S.v[0].holding === true);
  S.m.telegraph = null; S.v[0].holding = false; hp = S.m.hp; turn(S.v[0]); T.ok('and only when there is one: else they fight', !S.v[0].holding && S.m.hp < hp, String(hp - S.m.hp));
  S = setup([[3, 3]], { mx: 4, my: 4 }, [1, 4]); G.orderMember(S.v[0].villagerId, 'flank'); turn(S.v[0]);
  [S.v[0].mx, S.v[0].my] = [3, 3]; T.ok('nor is the way round, once they have been shown it', !/flank/.test(kinds()), kinds());
  turn(S.v[0]); T.ok('they go round unasked', G.tbIsBehind(S.m, S.v[0].mx, S.v[0].my), at(S.v[0]));

  T.section('told once, they still judge each blow');
  const told = q => { S = setup([[3, 4]], { mx: 4, my: 4, ...q }, [5, 4]); G.orderMember(S.v[0].villagerId, 'hold'); S.v[0].order = null; said.length = 0; };
  const fights = () => { const was = S.m.hp; turn(S.v[0]); return !S.v[0].holding && S.m.hp < was; }, why = () => said.filter(x => /doesn't set for this one/.test(x));
  told({ hp: 2000, maxHp: 2000 }); bite(1, 3); T.ok('a nip does not cost them their strike', fights()); T.ok('they say so', why().length === 1, said.join(' | '));
  for (let i = 0; i < 30; i++) { bite(1, 3); turn(S.v[0]); }
  T.ok('once, and thirty nips later they have struck it thirty-one times', why().length === 1 && S.m.hp <= 2000 - 31 * 4, `${why().length} said, foe at ${S.m.hp}`);
  bite(1, 3); c = offers().find(x => /:hold:/.test(x.id)); T.ok('they can be asked again for this one, told they would sooner fight', !!c && c.again === true && /sooner fight on/.test(c.promise), c && c.promise);
  if (c) G.fightChoose(c.id); hp = S.m.hp; turn(S.v[0]); T.ok('and the word stands, for that blow', S.v[0].holding && S.m.hp === hp);
  bite(1, 3); T.ok('and for that one only', fights());
  told(); bite(20, 30); T.ok('a blow worth a quarter of what they have left is stood', !fights() && S.v[0].holding);
  told(); S.v[0].hp = 12; bite(1, 3); T.ok('and it is what they have left that counts', !fights() && S.v[0].holding);
  told({ hp: 4 }); bite(20, 30); T.ok('not when their own strike would finish it', fights(), String(S.m.hp));
  told(); S.p.mx = 0; S.p.my = 0; bite(20, 30); T.ok('nor when nobody else is hitting it and they would live', fights(), why()[0]);
  told(); S.p.mx = 0; S.p.my = 0; bite(80, 90); T.ok('but a blow that would kill them is stood', !fights() && S.v[0].holding);
  told(); const shareWas = G.data.partyOrders; T.ok('the share is data', shareWas && shareWas.standFastShare === 0.25); G.data.partyOrders = { standFastShare: 0.01 }; bite(1, 3); T.ok('and it is read', !fights()); G.data.partyOrders = shareWas;

  T.section('the others do not cost a fight either');
  S = setup([[3, 4, 1, { speed: 1 }]], { mx: 4, my: 4 }, [1, 4]); G.orderMember(S.v[0].villagerId, 'flank'); let struck = 0; const ring = [[1, 4], [4, 1], [7, 4], [4, 7]];
  for (let i = 0; i < 12; i++) { const was = S.m.hp; [S.p.mx, S.p.my] = ring[i % 4]; turn(S.v[0]); if (S.m.hp < was) struck++; }
  T.ok('getting behind one that keeps turning is not a chase', struck >= 9, `${struck} strikes in 12 turns`);
  S = setup([[8, 8, 1], [0, 0, 0.3]], { mx: 7, my: 7 }, [1, 7]); roles[S.v[0].villagerId] = 'carrier'; hp = S.m.hp;
  turn(S.v[0]); T.ok('a carrier who cannot reach the hurt one fights', S.m.hp < hp, said.join(' | '));

  // The ground of a blow they know, and what they are asked, together.
  T.section('asked while ground they know is about to be hit');
  const mark = (cells, by = S.m) => { by.telegraph = { kind: 'cells', cells: cells.map(([cx, cy]) => ({ cx, cy })), dmg: [10, 10], turnsLeft: 1, pattern: { type: 'line' }, attackName: 'Rush' }; };
  const marked = o => G.tbDangerCells().has(at(o)), knows = G.encTelegraphKnown;
  S = setup([[4, 2]], { mx: 4, my: 4 }, [1, 4]); const way0 = G.flankPath(S.v[0], S.m);
  mark(way0.slice(0, 1)); const way1 = G.flankPath(S.v[0], S.m);
  T.ok('the way behind goes round marked ground', !!way1 && !way1.some(([x, y]) => G.tbDangerCells().has(x + ',' + y)), JSON.stringify([way0, way1]));
  G.encTelegraphKnown = () => false; T.ok('but not round a blow nobody knows', JSON.stringify(G.flankPath(S.v[0], S.m)) === JSON.stringify(way0)); G.encTelegraphKnown = knows;
  const hold = known => { S = setup([[3, 4]], { mx: 4, my: 4 }, [1, 6]); mark([[3, 4], [2, 4], [1, 4]]); if (!known) G.encTelegraphKnown = () => false; G.orderMember(S.v[0].villagerId, 'hold'); turn(S.v[0]); G.encTelegraphKnown = knows; };
  hold(true); T.ok('told to stand fast, they step off it and brace there', !marked(S.v[0]) && S.v[0].holding, at(S.v[0]));
  hold(false); T.ok('where they stand, if they do not know the blow', at(S.v[0]) === '3,4' && S.v[0].holding, at(S.v[0]));
  hold(true); [S.v[0].mx, S.v[0].my] = [3, 4]; turn(S.v[0]);
  T.ok('once braced and never hit, they still leave marked ground on their next turn', !marked(S.v[0]) && !S.v[0].holding, at(S.v[0]));
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); let plain = G.orderHaul(S.v[0], S.v[1], S.f);
  mark([plain.to, plain.at]); hp = S.v[1].hp; G.orderMember(S.v[0].villagerId, 'carry'); turn(S.v[0]);
  T.ok('nobody hurt is pulled onto it, nor does the helper end there', S.v[1].hp === hp + 6 && !marked(S.v[1]) && !marked(S.v[0]), at(S.v[1]) + ' ' + at(S.v[0]) + ' marked ' + plain.to + ' ' + plain.at);
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); mark([[2, 3], [2, 5]]); G.orderMember(S.v[0].villagerId, 'carry'); turn(S.v[0]);
  T.ok('and one lying on it is got off it', !marked(S.v[1]) && !marked(S.v[0]), at(S.v[1]) + ' ' + at(S.v[0]));
  S = setup([[2, 6], [3, 4, 0.3]], { mx: 4, my: 4 }, [1, 7]); target = S.v[1]; mark([[2, 6], [3, 5]]); S.m.threatQueue = [S.v[1].key]; G.orderMember(S.v[0].villagerId, 'distract'); turn(S.v[0]);
  T.ok('they draw it off from clear ground', !marked(S.v[0]) && S.m.threatQueue[0] === S.v[0].key, at(S.v[0]));

  S = setup([[2, 6], [2, 7]], { mx: 4, my: 4 }, [1, 7]); mark([[2, 6], [2, 7]]); S.m.telegraph.only = S.v[0].key; S.v.forEach(v => G.orderMember(v.villagerId, 'hold')); was = at(S.v[1]); turn(S.v[0]); turn(S.v[1]);
  T.ok('a blow meant for one by name moves that one, and nobody else', at(S.v[0]) !== '2,6' && at(S.v[1]) === was && G.tbDangerCells(null, S.v[1]).turns.size === 0 && G.tbDangerCells(null, S.v[0]).turns.size === 2, at(S.v[0]) + ' ' + at(S.v[1]));

  T.section('who would run runs');
  S = setup([[2, 5], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 4]); G.orderMember(S.v[0].villagerId, 'carry'); const wr = G.tbVillagerWouldRun; G.tbVillagerWouldRun = v => v === S.v[0];
  T.ok('and is not asked', !offers().some(x => x.id.endsWith(S.v[0].villagerId)));
  hp = S.v[1].hp; S.v[0]._warCried = true; turn(S.v[0]); G.tbVillagerWouldRun = wr;
  T.ok('nor held by a word already given', S.v[0].fled && S.v[1].hp === hp, String(S.v[0].fled));
  S = setup([[2, 5, 1, { stunned: 1 }], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 4]); T.ok('nor is somebody stunned asked', !offers().some(x => x.id.endsWith(S.v[0].villagerId)));
  G.orderMember(S.v[0].villagerId, 'carry'); hp = S.v[1].hp; turn(S.v[0]); T.ok('and they lose the turn, word or no word', S.v[1].hp === hp && S.v[0].stunned === 0);

  // Held feet (a net, a cuff): no step whatever they are asked, and the hands free.
  T.section('asked while their feet are held');
  const heldTurn = order => { S.v[0].heldFeet = 1; G.orderMember(S.v[0].villagerId, order); said.length = 0; was = at(S.v[0]); turn(S.v[0]); return at(S.v[0]) === was; };
  S = setup([[1, 7], [3, 4, 0.3]], { mx: 4, my: 4 }, [1, 5]); target = S.v[1]; S.m.threatQueue = [S.v[1].key];
  T.ok('drawing it off is a shout from where they stand', heldTurn('distract') && S.m.threatQueue[0] === S.v[0].key, at(S.v[0]) + ' ' + S.m.threatQueue);
  S = setup([[2, 6]], { mx: 4, my: 4 }, [1, 7]); mark([[2, 6]]); S.m.threatQueue = [];
  T.ok('marked ground or not', heldTurn('distract') && S.m.threatQueue[0] === S.v[0].key, at(S.v[0]));
  G.orderMember(S.v[0].villagerId, 'distract'); turn(S.v[0]); T.ok('and free again next turn, they step off it', !marked(S.v[0]), at(S.v[0]));
  S = setup([[3, 3]], { mx: 4, my: 4 }, [1, 4]); hp = S.m.hp;
  T.ok('nobody walks round behind: they strike from where they are', heldTurn('flank') && S.m.hp < hp && !said.some(x => /behind it|circling/.test(x)), at(S.v[0]) + ' ' + said.join(' | '));
  turn(S.v[0]); T.ok('and go round when they can', G.tbIsBehind(S.m, S.v[0].mx, S.v[0].my), at(S.v[0]));
  S = setup([[2, 6], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); hp = S.v[1].hp;
  T.ok('nobody out of reach is got to', heldTurn('carry') && S.v[1].hp === hp && at(S.v[1]) === '2,3', at(S.v[0]) + ' ' + at(S.v[1]) + ' ' + S.v[1].hp);
  S = setup([[2, 4], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); hp = S.v[1].hp; plain = G.orderHaul(S.v[0], S.v[1], S.f);
  T.ok('one beside them is seen to, and pulled nowhere', plain.gain > 0 && heldTurn('carry') && S.v[1].hp === hp + 6 && at(S.v[1]) === '2,3', at(S.v[0]) + ' ' + at(S.v[1]) + ' ' + S.v[1].hp);
  S = setup([[2, 4], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); S.v[0].heldFeet = 1; c = offers().find(x => /:carry:/.test(x.id) && x.id.endsWith(S.v[0].villagerId));
  T.ok('and that is all that is offered', !!c && /see to/.test(c.label) && !/further/.test(c.promise), JSON.stringify(offers().map(x => x.label)));
  S = setup([[3, 3]], { mx: 4, my: 4 }, [1, 4]); S.v[0].heldFeet = 1; T.ok('nor is a way round offered', !/flank/.test(kinds()), kinds());
  S = setup([[2, 5, 0.1]], { mx: 4, my: 4 }, [1, 4]); const hopeless = G.tbVillagerHopeless; G.tbVillagerHopeless = () => true;
  const runs = G.tbVillagerWouldRun(S.v[0]); S.v[0].heldFeet = 1;
  T.ok('who would run cannot, and is not said to', runs && !G.tbVillagerWouldRun(S.v[0])); turn(S.v[0]);
  T.ok('nor do they that turn', !S.v[0].fled && S.v[0].heldFeet === 0); S.v[0]._warCried = true; turn(S.v[0]); T.ok('and do the next', S.v[0].fled); G.tbVillagerHopeless = hopeless;

  T.section('a long way round, at a slow walk');
  S = setup([[2, 4, 1, { speed: 1 }]], { mx: 4, my: 4 }, [1, 4]); const long = G.flankPath(S.v[0], S.m).length; G.orderMember(S.v[0].villagerId, 'flank');
  for (let i = 0; i < long; i++) turn(S.v[0]);
  T.ok('is walked to its end while the beast stands still', long >= 3 && G.tbIsBehind(S.m, S.v[0].mx, S.v[0].my), `${long} steps, ends ${at(S.v[0])}: ${said.join(' | ')}`);

  T.section('asked while they bleed');
  for (const [order, did] of [['distract', () => S.m.threatQueue[0] === S.v[0].key], ['flank', () => G.tbIsBehind(S.m, S.v[0].mx, S.v[0].my)], ['carry', () => S.v[1].hp > hp]]) {
    S = setup([[3, 3], [2, 3, 0.3]], { mx: 4, my: 4 }, [1, 7]); target = S.v[1]; S.m.threatQueue = [S.v[1].key]; hp = S.v[1].hp;
    G.applyStatus(S.v[0], 'bleed', { source: 'a test', by: 'x', silent: true }); const mine = S.v[0].hp, tick = G.seDef('bleed').tick.hp; G.orderMember(S.v[0].villagerId, order); turn(S.v[0]);
    T.ok(order + ': the wound costs its one tick, and it is done', S.v[0].hp === mine - tick && did(), `${mine} to ${S.v[0].hp}, tick ${tick}`);
  }

  T.section('asked while somebody beside them is bleeding out');
  S = setup([[2, 4], [2, 3, 0.05]], { mx: 4, my: 4 }, [1, 7]); target = S.v[1]; S.m.threatQueue = [S.v[1].key];
  for (let i = 0; i < 4; i++) G.applyStatus(S.v[1], 'bleed', { source: 'a test', by: 'x', silent: true });
  const ends = (G.bleedOf(S.v[1]) || {}).ends; G.orderMember(S.v[0].villagerId, 'distract'); said.length = 0; turn(S.v[0]);
  T.ok('the wound comes first, and the word waits', !!ends && S.v[0].order === 'distract' && S.m.threatQueue[0] === S.v[1].key && !(G.bleedOf(S.v[1]) || {}).ends, S.v[0].order + ' | ' + said.join(' | '));
  S.v[1].statuses = []; turn(S.v[0]);
  T.ok('and is done on the turn after', S.v[0].order === null && S.m.threatQueue[0] === S.v[0].key, String(S.m.threatQueue));

  T.section('called together with their feet held, or slowed');
  const rally = q => { S = setup([[7, 7, 1, q]], { mx: 0, my: 0 }, [2, 7]); S.f.turnIdx = 0; const mine = G.tbIsPlayerTurn, after = G.tbAfterPlayerAction; G.tbIsPlayerTurn = () => true; G.tbAfterPlayerAction = () => {}; try { G.tbPlayerRally(); } finally { G.tbIsPlayerTurn = mine; G.tbAfterPlayerAction = after; } return 7 - S.v[0].mx; };
  const came = [rally({}), rally({ speed: 1 }), rally({ heldFeet: 1 })];
  T.ok('they come as far as their legs carry them, held feet not at all', came.join() === '3,1,0' && S.v[0].rallied === 3, came.join());

  T.section('at most two, for different people');
  S = setup([[2, 5], [3, 3], [3, 4, 0.3]], { mx: 4, my: 4 }, [1, 4], 0.4); target = S.p;
  const two = offers(); T.ok('never more than two', two.length === 2 && new Set(two.map(x => x.id.split(':').slice(3).join(':'))).size === 2, kinds());

  T.section('the choice bot asks too, and still has its turn');
  const FB = require('../lib/fight-choice-bot'), play = () => {
    S = setup([[2, 5], [2, 3, 0.3]], { mx: 3, my: 4 }, [2, 4]); const st = FB.state({}); let n = 0;
    G.tbVillagerTurn = () => {}; G.tbMonsterTurn = () => {};
    while (S.f.round === 1 && G.tbIsPlayerTurn() && n++ < 9) FB.turn({ fightChoices: () => G.fightChoices(), fightChoose: id => G.fightChoose(id) }, st);
    return st.log;
  };
  const vt = G.tbVillagerTurn, mt = G.tbMonsterTurn; let log = play();
  T.ok('it asks, then strikes in the same turn', /^free:order:carry/.test(log[0]) && log.some(x => /^act:/.test(x)), log.join(' '));
  process.env.FB_NOASK = '1'; log = play(); delete process.env.FB_NOASK; G.tbVillagerTurn = vt; G.tbMonsterTurn = mt;
  T.ok('FB_NOASK=1: it never asks', !log.some(x => /^free:order/.test(x)), log.join(' '));

  T.section('one is enough');
  S = setup([[2, 5], [2, 3, 0.3], [1, 5]], { mx: 4, my: 4 }, [1, 4]); c = offers().find(x => /:carry:/.test(x.id)); if (c) G.fightChoose(c.id);
  T.ok('with one on the way to them, nobody else is asked to go', !!c && !/carry/.test(kinds()), kinds());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
