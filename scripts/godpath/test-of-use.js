'use strict';
// What use am I from where I'm willing to stand? (ofUse.js, w14 2026-12-24.)
// The staged state is the one that stood 120 rounds: a mast ten squares wide
// with no square to step to that brings it nearer, five people watching it.
// Three came by muster at 53 of 100, under their own line; two careful friends
// from Haven at 72 and 75, just over theirs. Nothing but the state of the
// fight sends anybody back, and they say so a turn before they go.
//   --control   what they said does not stand (they are asked afresh every round): must fail
const K = require('./lib'), CONTROL = process.argv.includes('--control'), T = K.reporter('of-use' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  if (CONTROL) G.ofUseGo = v => { v.leaving = null; return false; };
  const SC = globalThis.Scattering, def = G.data.monsters.find(m => m.id === 'network_tower');
  const [ann, ben, cat, dan, eve] = G.state.village.roster.filter(x => x !== G.villagerId);
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  // Their temper and their line are given here; who they are is not on trial.
  const FS = G.applyFighterState; G.applyFighterState = function (f) { return f && f.given ? null : FS.apply(this, arguments); };
  const max = 18;
  // One great tree at its foot: a body ten squares wide has no step past it.
  const ground = Array.from({ length: max + 1 }, () => Array(max + 1).fill('grass')); ground[8][9] = 'bigtree';
  G.genDetail = () => ground;
  G.tbGridMax = () => max;
  const who = (id, o) => Object.assign({ key: 'v_' + id, kind: 'villager', villagerId: id, name: G.displayName(id), alive: true, fled: false, given: true, hp: 100, maxHp: 100, speed: 3, ai: 'helpful', fleeLine: 0.7, helped: false, mx: 0, my: 0, wbonus: 0, varmor: 0 }, o);
  const mast = o => Object.assign({ key: 'm_0', kind: 'monster', monsterId: def.id, mdef: def, name: 'Network Mast', alive: true, fled: false, hp: 2340, maxHp: 2400, speed: 2, battleSize: 10, mx: 0, my: 9 }, o);
  const stage = (people, o) => {
    o = o || {}; said.length = 0;
    G.state.village.bonds = {}; G.state.village.trust = {};
    for (const x of [ann, ben, cat, dan, eve]) G.state.village.trust[x] = 20;
    const p = Object.assign({ key: 'p', kind: 'player', name: 'You', alive: true, fled: false, hp: 91, maxHp: 100, speed: 3, moveLeft: 3, mx: 9, my: 0 }, o.p);
    G.tbfight = { id: 't', round: 30, over: false, fighters: [p, ...people, mast(o.m)], order: [], idx: 0 };
    return G.tbfight;
  };
  const five = () => [
    who('far_1', { key: 'a_1', kind: 'ally', villageId: 'village_0', name: 'Kira', hp: 53, mustered: true, mx: 0, my: 3 }),
    who('far_2', { key: 'a_2', kind: 'ally', villageId: 'village_0', name: 'Xinran', hp: 53, mustered: true, mx: 1, my: 2 }),
    who('far_3', { key: 'a_3', kind: 'ally', villageId: 'village_2', name: 'Rafael', hp: 53, mustered: true, mx: 2, my: 3 }),
    who(ann, { hp: 72, ai: 'cautious', mx: 2, my: 0 }), who(ben, { hp: 75, ai: 'cautious', fleeLine: 0.71, mx: 5, my: 0 }),
  ];
  // One round of people; the mast's own turn is not run, it has nowhere to go.
  const round = f => { for (const v of f.fighters.filter(x => x.kind !== 'player' && x.kind !== 'monster')) if (v.alive && !v.fled) G.tbVillagerTurn(v); f.round++; };
  const here = f => f.fighters.filter(x => x.alive && !x.fled && x.kind !== 'player' && x.kind !== 'monster');
  const cut = (names, fn) => { const keep = names.map(n => G[n]); for (const n of names) G[n] = () => false; try { return fn(); } finally { names.forEach((n, i) => { G[n] = keep[i]; }); } };
  const bond = (a, b, v) => { G.state.village.bonds[G.bondKey(a, b)] = { v, depth: v >= 25 ? 1 : 0, day: 0, dayGain: 0 }; };

  T.section('the state that stood 120 rounds');
  let f = stage(five());
  T.ok('fixture: the mast can neither hit nor come at any of them', here(f).concat(f.fighters[0]).every(o => !G.ofUseCanHit(G.tbFighter('m_0'), o) && !G.ofUseCanCome(G.tbFighter('m_0'), o)));
  cut(['ofUseFirst', 'ofUseNext'], () => { for (let i = 0; i < 90; i++) round(f); });
  T.ok('control: as it was, all five still stand there 90 rounds on, and it has not a scratch more', here(f).length === 5 && G.tbFighter('m_0').hp === 2340);
  f = stage(five());
  for (let i = 0; i < 3 && !G.ofUseLeaving().length; i++) round(f);
  T.ok('now they say they are going, and why', G.ofUseLeaving().length === 5 && said.some(t => /Kira is too hurt to go in close/.test(t)) && said.some(t => /can do nothing to it from here/.test(t)), JSON.stringify(said.slice(-6)));
  T.ok('nobody has gone yet: you see it first', here(f).length === 5);
  const words = G.fightChoices.call(G) && said.length;
  round(f);
  T.ok('then they go back, by their own feet', here(f).length === 0 && f.fighters.filter(x => x.wentBack && x.alive && x.hp > 0).length === 5);
  T.ok('those who came by muster go to the camp', said.some(t => t === 'Kira goes back to the camp.') && words > 0);
  T.ok('each said why once', said.filter(t => /^Kira is too hurt/.test(t)).length === 1);

  T.section('your word comes first');
  f = stage(five());
  for (let i = 0; i < 3 && !G.ofUseLeaving().length; i++) round(f);
  T.ok('asked to stay, they stay', G.ofUseStay() && !G.ofUseLeaving().length);
  const before = said.length;
  for (let i = 0; i < 10; i++) round(f);
  T.ok('and for the rest of the fight, with no more talk of going', here(f).length === 5 && !G.ofUseLeaving().length && !said.slice(before).some(t => /going back/.test(t)));
  f = stage(five()); G.state.village.party = [ann]; f.fighters.find(x => x.villagerId === ann).order = null;
  for (let i = 0; i < 3 && !G.ofUseLeaving().length; i++) round(f);
  G.orderMember(ann, 'hold'); for (let i = 0; i < 4; i++) round(f);
  T.ok('an order keeps the one it was given to, and nobody else', here(f).length === 1 && here(f)[0].villagerId === ann, here(f).map(x => x.name).join());
  G.state.village.party = [];
  f = stage(five()); f.noFlee = true; for (let i = 0; i < 6; i++) round(f);
  T.ok('with no way out, nobody says they are going', here(f).length === 5 && !said.some(t => /going back/.test(t)));

  T.section('only the state of the fight sends them');
  f = stage([who(ann, { mx: 5, my: 7 }), who(ben, { ai: 'cautious', mx: 5, my: 0 })]); f.round = 200;
  const deep = G.tbFighter('v_' + ann), other = G.tbFighter('v_' + ben);
  T.ok('fixture: one of them is under it, the one asked is not', G.ofUseCanHit(G.tbFighter('m_0'), deep) && !G.ofUseCanHit(G.tbFighter('m_0'), other) && !G.ofUseCanCome(G.tbFighter('m_0'), other));
  bond(ben, ann, 40); G.ofUseNext(other, 9); G.ofUseNext(other, 9);
  T.ok('someone they care about under it: they do not leave, however late it is', !other.leaving && !other.fled);
  G.state.village.bonds = {}; G.ofUseNext(other, 9);
  T.ok('somebody they hardly know under it keeps nobody', !!other.leaving, said.join(' / '));
  f = stage([who(ann, { ai: 'cautious', mx: 2, my: 0 })], { m: { battleSize: undefined, mx: 4, my: 12 } });
  T.ok('fixture: one that can walk can come', G.ofUseCanCome(G.tbFighter('m_0'), here(f)[0]));
  for (let i = 0; i < 6; i++) round(f);
  T.ok('one that can still come at you: they wait with you', here(f).length === 1 && !said.some(t => /going back/.test(t)));

  // Hemmed in on every side, by people or by trees.
  const hemmed = (by, o) => {
    const ring = [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 3]];
    const g = stage([who(ann, Object.assign({ ai: 'brave', fleeLine: 0.4, mx: 2, my: 2 }, o)), ...(by === 'people' ? ring.map(([x, y], i) => who('ring_' + i, { key: 'r_' + i, kind: 'ally', villageId: 'village_0', name: 'R' + i, mx: x, my: y, stunned: 99 })) : [])]);
    if (by === 'trees') for (const [x, y] of ring) ground[y][x] = 'tree';
    const a = G.tbFighter('v_' + ann); for (let i = 0; i < 3; i++) { G.tbVillagerTurn(a); g.round++; }
    for (const [x, y] of ring) ground[y][x] = 'grass';
    return a;
  };
  T.ok('fit, willing, and only waiting for room at the front: they are not going anywhere', !hemmed('people').leaving && !G.tbFighter('v_' + ann).fled && !said.some(t => /going back/.test(t)), said.join(' / '));
  T.ok('control: no way in over the ground at all, they go', hemmed('trees').wentBack === true, said.join(' / '));
  T.ok('control: too hurt to go in, they do not wait for room', hemmed('people', { hp: 30 }).wentBack === true, said.join(' / '));

  T.section('said, it stands, unless something changes for them');
  // Ann has said it; Ben is there with her, tied to her or not.
  const saidIt = (tie, o) => {
    const g = stage([who(ben, Object.assign({ hp: 100, mx: 4, my: 0, stunned: 99, ai: 'brave', fleeLine: 0.4 }, o)), who(ann, { hp: 60, mx: 2, my: 0 })]);
    if (tie) bond(ann, ben, 40);
    G.tbVillagerTurn(G.tbFighter('v_' + ann)); if (!G.ofUseLeaving().length) G.tbVillagerTurn(G.tbFighter('v_' + ann));
    g.round++; g.ann = G.tbFighter('v_' + ann); g.ben = G.tbFighter('v_' + ben); return g;
  };
  const turn = g => { const card = G.ofUseLeaving().includes(g.ann); G.tbVillagerTurn(g.ann); return { card, went: !!g.ann.wentBack }; };
  f = saidIt(false); let o = turn(f);
  T.ok('control: nothing happened, the card says going and they go', o.card && o.went);
  f = saidIt(true); f.ben.mx = 5; f.ben.my = 7; o = turn(f);
  T.ok('one of their own walks in under it afterwards: still they go', G.ofUseCanHit(G.tbFighter('m_0'), f.ben) && o.card && o.went, said.join(' / '));
  f = saidIt(false); f.round += 40; f.ann.my = 1; o = turn(f);
  T.ok('neither time nor a step makes them think again', o.card && o.went);
  f = saidIt(false); G.tbDamage(f.ann.key, 3, 'Network Mast', 'm_0', {}); o = turn(f);
  T.ok('attacked: the card no longer says going, and they stay', !o.card && !o.went && f.ann.hp < 60, JSON.stringify(o));
  f = saidIt(false); G.tbFighter('m_0').telegraph = { targetKey: f.ann.key, cells: [] }; o = turn(f);
  T.ok('a blow on its way to them is an attack too', !o.card && !o.went);
  f = saidIt(false); G.tbDamage(f.ben.key, 3, 'Network Mast', 'm_0', {}); o = turn(f);
  T.ok('a blow on somebody else is not', o.card && o.went);
  const fall = g => { g.ben.hp = 0; g.ben.alive = false; };
  f = saidIt(true); fall(f); o = turn(f);
  T.ok('one of their own goes down within their reach: they stay', !o.card && !o.went);
  f = saidIt(true, { mx: 14 }); fall(f); o = turn(f);
  T.ok('too far off to get to: they go', o.card && o.went);
  f = saidIt(false); fall(f); o = turn(f);
  T.ok('somebody they hardly know: they go', o.card && o.went);
  f = saidIt(false); f.ann.rallied = 2; o = turn(f);
  T.ok('called: they stay', !o.card && !o.went);
  f = saidIt(false); f.ann.heldFeet = 1; turn(f); const stuck = !f.ann.wentBack && !!f.ann.leaving; f.ann.heldFeet = 0; o = turn(f);
  T.ok('held feet go nowhere; it still stands, and they go when they can', stuck && o.went);

  T.section('one going does not send the rest');
  f = stage([who(ann, { hp: 60, mx: 2, my: 0 }), who(ben, { hp: 100, mx: 5, my: 0 }), who(cat, { hp: 100, mx: 7, my: 0 })]);
  for (const x of [ben, cat]) G.tbFighter('v_' + x).bid = true;
  for (let i = 0; i < 5; i++) round(f);
  T.ok('the hurt one goes, the two with a reason to be there stay', here(f).length === 2 && G.tbFighter('v_' + ann).wentBack === true);

  // Someone they were watching over runs, in the middle of the round. Each of
  // the others has one thought, on their own turn, and nobody goes on it.
  f = stage([who(ben, { hp: 100, mx: 0, my: 6, stunned: 99 }), who(ann, { hp: 60, mx: 2, my: 0 }), who(cat, { hp: 60, mx: 5, my: 0 }), who(dan, { hp: 60, mx: 7, my: 0 })]);
  for (const x of [ann, cat, dan]) bond(x, ben, 40);
  for (let i = 0; i < 5; i++) round(f);
  T.ok('while one of their own is under it, the others stay', here(f).length === 4 && !said.some(t => /going back/.test(t)), said.join(' / '));
  G.tbFighter('v_' + ben).fled = true;
  round(f);
  T.ok('the round that one is gone, the rest at most say so: nobody follows them out', here(f).length === 3 && G.ofUseLeaving().length === 3, here(f).length + ' ' + G.ofUseLeaving().length);
  G.tbFighter('v_' + cat).hp = 100; G.tbFighter('v_' + cat).bid = true;
  round(f);
  T.ok('next round each goes or stays on their own account', here(f).length === 1 && here(f)[0].villagerId === cat);

  T.section('leaving you alone with it');
  const pair = (hpA, hpB) => { const g = stage([who(ann, { hp: hpA, mx: 7, my: 0 }), who(ben, { hp: hpB, mx: 5, my: 0 })]); G.state.village.trust[ann] = G.state.village.trust[ben] = 60; return g; };
  f = pair(90, 90); for (let i = 0; i < 6; i++) round(f);
  T.ok('of two who care for you, one goes and the last stays by you', here(f).length === 1 && said.some(t => /not leaving you alone with it/.test(t)), said.join(' / '));
  f = pair(90, 90); G.state.village.trust[ann] = G.state.village.trust[ben] = 20; for (let i = 0; i < 6; i++) round(f);
  T.ok('control: two who hardly know you both go', here(f).length === 0);
  f = pair(50, 50); for (let i = 0; i < 6; i++) round(f);
  T.ok('hurt past their own line they go even so, and it costs them to say it', here(f).length === 0 && said.some(t => /I hate to leave you with it/.test(t)), said.join(' / '));

  T.section('first: someone they care about, about to die within reach');
  const saves = (o) => {
    const g = stage([who(ann, Object.assign({ mx: 5, my: 5, ai: 'brave', fleeLine: 0.4 }, o)), who(ben, { mx: 5, my: 7, hp: 20, stunned: 9 })], { p: { mx: 12, my: 0 } });
    return g;
  };
  f = saves(); bond(ann, ben, 40);
  let b = G.tbFighter('v_' + ben), d0 = G.fighterDistTo(G.tbFighter('m_0'), b.mx, b.my);
  T.ok('fixture: it can hit them where they lie', G.ofUseCanHit(G.tbFighter('m_0'), b));
  G.tbVillagerTurn(G.tbFighter('v_' + ann));
  T.ok('a friend gets them out from under it instead of swinging', G.fighterDistTo(G.tbFighter('m_0'), b.mx, b.my) > d0 && said.some(t => /drags them clear/.test(t)) && G.tbFighter('m_0').hp === 2340, said.join(' / '));
  f = saves(); b = G.tbFighter('v_' + ben); G.tbVillagerTurn(G.tbFighter('v_' + ann));
  T.ok('control: someone who does not care for them swings, as ever', !said.some(t => /drags/.test(t)) && G.fighterDistTo(G.tbFighter('m_0'), b.mx, b.my) === d0);
  f = saves({ ai: 'cautious' }); bond(ann, ben, 40);
  T.ok('a careful nature does not go in under it', G.ofUseFirst(G.tbFighter('v_' + ann)) === false);
  f = saves(); bond(ann, ben, 40); G.tbFighter('v_' + ben).hp = 60;
  T.ok('nor is it done for a scratch', G.ofUseFirst(G.tbFighter('v_' + ann)) === false);

  T.section('second: they shoot from where they stand');
  const bow = G.data.items.find(i => i.weapon && i.weapon.ammo && i.id === 'crossbow');
  const archer = (arrows) => {
    const g = stage([who(ann, { hp: 60, ai: 'cautious', fleeLine: 0.7, mx: 0, my: 3 })]), p = G.vpOf(ann);
    p.equipped = Object.assign({}, p.equipped, { ranged: { itemId: bow.id, id: bow.id } }); p.items = arrows ? [{ itemId: bow.weapon.ammo, units: arrows }] : [];
    return g;
  };
  f = archer(2); let a = G.tbFighter('v_' + ann);
  G.ofUseNext(a, 6); const hp1 = G.tbFighter('m_0').hp; G.ofUseNext(a, 6); G.ofUseNext(a, 6);
  T.ok('two arrows, two shots, and it feels them', G.tbFighter('m_0').hp < hp1 && said.filter(t => /looses the/.test(t)).length === 2 && !G.vpOf(ann).items.length, said.join(' / '));
  T.ok('the last arrow gone, they say they are going', !!a.leaving);
  f = archer(0); a = G.tbFighter('v_' + ann); G.ofUseNext(a, 6);
  T.ok('control: a bow with no arrows shoots nothing', !said.some(t => /looses/.test(t)) && G.tbFighter('m_0').hp === 2340);
  f = stage([who(ann, { ai: 'cautious', mx: 0, my: 6 })]); G.ofUseNext(G.tbFighter('v_' + ann), 3);
  T.ok('near enough for a stone, they throw one', said.some(t => /throws what comes to hand/.test(t)) && G.tbFighter('m_0').hp < 2340);
  delete G.vpOf(ann).equipped.ranged;

  T.section('third: someone near them is hurt');
  f = stage([who(ann, { ai: 'cautious', mx: 2, my: 0 }), who(ben, { hp: 30, ai: 'cautious', mx: 4, my: 0 })]); a = G.tbFighter('v_' + ann);
  round(f);
  T.ok('they bind it before they think of going', G.tbFighter('v_' + ben).hp === 42 && a.helped && !a.leaving, said.join(' / '));
  f = stage([who(ann, { ai: 'cautious', mx: 2, my: 0 }), who(ben, { hp: 95, ai: 'cautious', mx: 4, my: 0 })]);
  round(f);
  T.ok('control: nobody hurt, nobody to bind', !G.tbFighter('v_' + ann).helped);

  T.section('on the phone');
  f = stage([who(ann, { hp: 60, mx: 7, my: 0 })]); f.order = ['p']; G.tbIsPlayerTurn = () => true;
  T.ok('control: nobody going, nothing to ask', !G.fightChoices().choices.some(c => c.id === 'free:stay'));
  round(f); if (!G.ofUseLeaving().length) round(f);
  const c = G.fightChoices().choices.find(x => x.id === 'free:stay');
  T.ok('the choice names them and gives their reason', c && c.label.toLowerCase().includes(G.displayName(ann).toLowerCase()) && /too hurt to go in close/.test(c.promise) && /Free/.test(c.promise), JSON.stringify(c));
  T.ok('pressed, it keeps them and costs you nothing', G.fightChoose('free:stay').ok && G.tbFighter('v_' + ann).bid && !G.tbFighter('p').acted && G.tbFighter('p').moveLeft === 3);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
