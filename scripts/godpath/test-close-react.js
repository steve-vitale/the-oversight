#!/usr/bin/env node
'use strict';
// A close animal hurts you from causes you can see, not a roll (w13
// 2026-12-26; Steve 2026-12-17: "Very few things dice-driven.").
// encounters.js encReactRead. Proves on the real engine:
//   - the same animal in the same state does the same thing, whatever the dice;
//   - cornered: it lashes out when you stand in its one way out, or it has
//     none; with a way out past you it breaks for the edge and never lashes;
//   - a snapping turtle that has hissed snaps only when you stay beside it
//     through its turn;
//   - a rattlesnake that has rattled strikes only when you step closer;
//   - a close grab: a biter that is watching you bites, a calm one does not;
//     an animal answers only with the defense its data names (a deer's
//     antlers, never teeth), and one with none (a rabbit) has no close strike;
//     a non-biter answers only when it knows you are there; bitten barehanded
//     you lose your grip, with a weapon you hold on; a spent animal never bites;
//   - a boar within its charge of you comes at a miss; far off or spent, never;
//   - venom only where the animal's data names it: a porcupine, javelina or
//     badger standing its ground strikes with its own weapon and poisons no
//     one; the rattlesnake (venom in its data) still does; its warning is its
//     own tell, not a rattlesnake's tail;
//   - the chip says each cause in words, before you act, with no numbers.
// Usage: node scripts/godpath/test-close-react.js [seed]
const K = require('./lib'), T = K.reporter('close-react');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar;
  let ground = null;
  G.genDetail = () => ground || Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const said = [];
  for (const fn of ['say', 'feedback']) { const o = G[fn]; G[fn] = function (m) { said.push(String(m)); return o.apply(this, arguments); }; }
  const poisons = [];
  { const o = G.applyStatus; G.applyStatus = function (who, id, opt) { if (id === 'poison') poisons.push((opt && opt.name) || '?'); return o.apply(this, arguments); }; }
  // Put an animal and the bearer on the board; last = where you stood at its last turn.
  const put = (id, at, you, o, last) => {
    s.health = 100; s.mx = you[0]; s.my = you[1];
    s.animal = Object.assign({ id, mx: at[0], my: at[1], aware: 0, stamina: 1, pstate: 'graze', edgeTurns: 0, hunger: 40, turns: 3 }, o || {});
    if (last) { s.animal.lastPX = last[0]; s.animal.lastPY = last[1]; }
    said.length = 0; poisons.length = 0;
    return s.animal;
  };
  const withDice = (d, f) => { const mr = Math.random; Math.random = () => d; try { return f(); } finally { Math.random = mr; } };
  // One animal turn; what it did to you.
  const turn = (id, at, you, o, last, dice) => {
    put(id, at, you, o, last);
    const run = () => G.animalTurn();
    if (dice == null) run(); else withDice(dice, run);
    return { hurt: s.health < 100, text: said.join(' '), a: s.animal };
  };

  T.section('cornered');
  // A deer at (1,4) breaks for (0,3): its nearest edge.
  const inWay = turn('white_tailed_deer', [1, 4], [0, 3], { pstate: 'cornered', aware: 1 });
  T.ok('you stand in its way out: it lashes out at you', inWay.hurt && /lashes out/.test(inWay.text), inWay.text.slice(0, 120));
  const past = turn('white_tailed_deer', [1, 4], [2, 4], { pstate: 'cornered', aware: 1 });
  T.ok('a way out past you: it breaks for the edge, no blow', !past.hurt && !/lashes out/.test(past.text), past.text.slice(0, 120));
  ground = Array.from({ length: 9 }, () => Array(9).fill('grass')); ground[3][0] = 'wall';
  const walled = turn('white_tailed_deer', [1, 4], [2, 4], { pstate: 'cornered', aware: 1 });
  T.ok('its way out walled off: it lashes out at what traps it', walled.hurt && /lashes out/.test(walled.text), walled.text.slice(0, 120));
  ground = null;
  const lashSame = [0, 0.999].map(d => turn('white_tailed_deer', [1, 4], [2, 4], { pstate: 'cornered', aware: 1 }, null, d).hurt);
  T.ok('cornered with a way out, no dice make it lash', lashSame.every(h => !h), JSON.stringify(lashSame));

  T.section('snapping turtle');
  const stayed = turn('snapping_turtle', [4, 4], [5, 4], { hissed: true, aware: 1 }, [5, 4]);
  T.ok('stayed beside it through its turn: it snaps', stayed.hurt && /It snaps!/.test(stayed.text), stayed.text.slice(0, 100));
  const arrived = turn('snapping_turtle', [4, 4], [5, 4], { hissed: true, aware: 1 }, [7, 4]);
  T.ok('just stepped in beside it: no snap yet', !arrived.hurt, arrived.text.slice(0, 100));
  const snapDice = [0, 0.999].map(d => turn('snapping_turtle', [4, 4], [5, 4], { hissed: true, aware: 1 }, [7, 4], d).hurt);
  T.ok('just arrived, no dice make it snap', snapDice.every(h => !h), JSON.stringify(snapDice));

  T.section('rattlesnake');
  const stepped = turn('timber_rattlesnake', [4, 4], [5, 4], { rattled: true, aware: 1 }, [6, 4]);
  T.ok('rattled, you step closer: it strikes', stepped.hurt && /It strikes/.test(stepped.text), stepped.text.slice(0, 100));
  const held = turn('timber_rattlesnake', [4, 4], [5, 4], { rattled: true, aware: 1 }, [5, 4]);
  T.ok('rattled, you hold where you were: no strike', !held.hurt, held.text.slice(0, 100));
  const heldDice = [0, 0.999].map(d => turn('timber_rattlesnake', [4, 4], [5, 4], { rattled: true, aware: 1 }, [5, 4], d).hurt);
  T.ok('holding still, no dice make it strike', heldDice.every(h => !h), JSON.stringify(heldDice));

  T.section('a close grab');
  // The strike's earlier hooks (bolt, flop) are other reactions; set them aside here.
  const sr = G.encStrikeReact; G.encStrikeReact = () => false;
  const grab = (id, o, weapon, dice) => {
    put(id, [5, 4], [4, 4], o);
    const hw = G.encHuntWeapon;
    if (weapon) G.encHuntWeapon = () => ({ name: 'spear', range: 1 });
    try { withDice(dice == null ? 0.5 : dice, () => G.huntAnimal()); } finally { G.encHuntWeapon = hw; }
    const text = said.join(' ');
    return { bit: /bites|Fangs|tusk/.test(text), hurt: s.health < 100, teeth: /bites|teeth|Teeth|Fangs/.test(text), fumbled: /You fumble/.test(text), fangs: /Fangs|venom/.test(text), poisoned: poisons.slice(), text };
  };
  const watched = grab('gray_rat_snake', { aware: 0.6 });
  T.ok('a biter watching you bites the hand that grabs it', watched.bit, watched.text.slice(0, 140));
  T.ok('bitten barehanded, you lose your grip', watched.fumbled, watched.text.slice(0, 140));
  const calm = grab('gray_rat_snake', { aware: 0.1 });
  T.ok('a calm biter, taken unaware, does not bite', !calm.bit, calm.text.slice(0, 140));
  const calmDice = [0, 0.999].map(d => grab('gray_rat_snake', { aware: 0.1 }, false, d).bit);
  T.ok('unaware, no dice make it bite', calmDice.every(b => !b), JSON.stringify(calmDice));
  const armed = grab('gray_rat_snake', { aware: 0.6 }, true);
  T.ok('bitten with a weapon in hand, you hold on', armed.bit && !armed.fumbled, armed.text.slice(0, 140));
  const rabbitWatch = grab('cottontail_rabbit', { aware: 0.6 });
  T.ok('a rabbit that is only watching does not bite', !rabbitWatch.bit, rabbitWatch.text.slice(0, 120));
  const rabbitKnows = grab('cottontail_rabbit', { aware: 0.95 });
  T.ok('a rabbit, even one that knows you are there, has no close strike', !rabbitKnows.hurt && !rabbitKnows.teeth, rabbitKnows.text.slice(0, 120));
  const possum = grab('opossum', { aware: 0.95 });
  T.ok('control: an opossum (teeth in its data) that knows you are there bites', possum.bit && possum.hurt, possum.text.slice(0, 120));
  const possumWatch = grab('opossum', { aware: 0.6 });
  T.ok('an opossum that is only watching does not bite', !possumWatch.hurt, possumWatch.text.slice(0, 120));
  const deer = grab('white_tailed_deer', { aware: 0.95 }, true);
  T.ok('a deer that knows you are there answers with an antler, not teeth', deer.hurt && /antler/i.test(deer.text) && !deer.teeth, deer.text.slice(0, 160));
  const deerCalm = grab('white_tailed_deer', { aware: 0.1 }, true);
  T.ok('a calm deer does not strike', !deerCalm.hurt, deerCalm.text.slice(0, 120));
  const spentSnake = grab('gray_rat_snake', { aware: 0.6, pstate: 'winded' });
  T.ok('a spent biter, sides heaving, does not bite', !spentSnake.bit, spentSnake.text.slice(0, 120));
  T.section('venom only where its data names it');
  const quills = grab('indian_crested_porcupine', { aware: 0.95 }, true);
  T.ok('a porcupine grabbed answers with its quills, no fangs, no venom', quills.hurt && /Quills/.test(quills.text) && !quills.fangs && !quills.poisoned.length, quills.text.slice(0, 160) + ' ' + quills.poisoned);
  for (const id of ['javelina', 'eurasian_badger']) {
    const g = grab(id, { aware: 0.95 }, true);
    T.ok(id + ' grabbed bites, with no fangs and no venom', g.hurt && !g.fangs && !g.poisoned.length, g.text.slice(0, 160) + ' ' + g.poisoned);
  }
  const rattler = grab('timber_rattlesnake', { aware: 0.95 }, true);
  T.ok('control: a rattlesnake grabbed strikes with fangs and its venom goes in', rattler.hurt && /Fangs/.test(rattler.text) && rattler.poisoned.join() === 'rattlesnake venom', rattler.text.slice(0, 160) + ' ' + rattler.poisoned);
  const gila = grab('gila_monster', { aware: 0.95 }, true);
  T.ok('a gila monster (venom in its data) bites with its teeth and poisons', gila.hurt && !/Fangs/.test(gila.text) && gila.poisoned.join() === 'gila monster venom', gila.text.slice(0, 160) + ' ' + gila.poisoned);
  G.encStrikeReact = sr;
  for (const id of ['javelina', 'indian_crested_porcupine']) {
    const warned = turn(id, [4, 4], [5, 4], { aware: 1 }, [5, 4]);
    T.ok(id + ' standing its ground warns in its own tell, not a rattlesnake tail', /It stands its ground/.test(warned.text) && !/tail/.test(warned.text), warned.text.slice(0, 160));
    const hit = turn(id, [4, 4], [5, 4], { rattled: true, aware: 1 }, [6, 4]);
    T.ok(id + ' pressed: it strikes with no venom', hit.hurt && !/venom/.test(hit.text) && !poisons.length, hit.text.slice(0, 160) + ' ' + poisons);
  }
  const snakeHit = turn('timber_rattlesnake', [4, 4], [5, 4], { rattled: true, aware: 1 }, [6, 4]);
  T.ok('control: a pressed rattlesnake poisons with its own venom', snakeHit.hurt && poisons.join() === 'rattlesnake venom', snakeHit.text.slice(0, 160) + ' ' + poisons);

  T.section('charger');
  const miss = (you, o, dice) => {
    const a = put('wild_boar', [5, 4], you, Object.assign({ aware: 0.6 }, o));
    const def = G.encAnimalDef('wild_boar');
    withDice(dice == null ? 0.5 : dice, () => G.encMissReact(a, def));
    return { charged: s.animal && s.animal.pstate === 'charging', text: said.join(' ') };
  };
  const near = miss([3, 4]);
  T.ok('within its charge of you, a miss brings it', near.charged, near.text.slice(0, 100));
  const far = miss([0, 0]);
  T.ok('far off, a miss does not bring it', !far.charged, far.text.slice(0, 100));
  const spent = miss([3, 4], { pstate: 'winded' });
  T.ok('spent, a miss does not bring it', !spent.charged, spent.text.slice(0, 100));
  const farDice = [0, 0.999].map(d => miss([0, 0], {}, d).charged);
  T.ok('far off, no dice bring it', farDice.every(c => !c), JSON.stringify(farDice));

  T.section('the chip says it first');
  const word = (id, at, you, o) => { put(id, at, you, o); const r = G.fieldRead(); return (r.animal && r.animal.react) || ''; };
  const w1 = word('white_tailed_deer', [1, 4], [0, 3], { pstate: 'cornered', aware: 1 });
  const w2 = word('snapping_turtle', [4, 4], [5, 4], { hissed: true, aware: 1 });
  const w3 = word('timber_rattlesnake', [4, 4], [6, 4], { rattled: true, aware: 1 });
  const w4 = word('gray_rat_snake', [5, 4], [4, 4], { aware: 0.6 });
  const w5 = word('wild_boar', [5, 4], [3, 4], { aware: 0.6 });
  const w6 = word('gray_rat_snake', [5, 4], [4, 4], { aware: 0.1 });
  const w7 = word('white_tailed_deer', [5, 4], [4, 4], { aware: 1 });
  const w8 = word('cottontail_rabbit', [5, 4], [4, 4], { aware: 1 });
  const w9 = word('opossum', [5, 4], [4, 4], { aware: 1 });
  T.ok('cornered in its way: the chip says so', /stand in its way out/.test(w1), w1);
  T.ok('a hissing turtle: the chip says staying brings the snap', /stay beside it and it snaps/.test(w2), w2);
  T.ok('a rattling snake: the chip says a step closer brings the strike', /step closer and it strikes/.test(w3), w3);
  T.ok('a watching biter: teeth bared', /teeth bared/.test(w4), w4);
  T.ok('a near boar: a miss brings it', /miss and it comes/.test(w5), w5);
  T.ok('a calm biter shows no warning', w6 === '', w6);
  T.ok('a wide-awake deer shows its antlers, not teeth', /antlers lowered/.test(w7) && !/teeth/.test(w7), w7);
  T.ok('a wide-awake rabbit shows no close strike', w8 === '', w8);
  T.ok('control: a wide-awake opossum bares its teeth', /teeth bared/.test(w9), w9);
  T.ok('no numbers in any of it', [w1, w2, w3, w4, w5].every(w => !/\d/.test(w)), [w1, w2, w3, w4, w5].join(' | '));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
