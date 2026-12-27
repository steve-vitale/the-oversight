#!/usr/bin/env node
// test-petition-food-words.js: the petition card says what taking the
// petitioners in means for Haven's stores (the lead 2026-12-24: whole
// villages asked at the fire under far days and the card never said it).
// On the real engine (villageAgency.js petitionFoodWords, havenLife.js
// havenAsks 'pet'):
// 1. The card states the nights the stores last as things stand and with
//    all of them in, each eating a full day's food, by the join card's own
//    count (membership.js havenNightsWithOneMore), so the header, the join
//    card and the petition card agree.
// 2. When Haven has beds for only some of them (_vaAdmitPetitioners takes
//    havenRoom() of them), the card says so and counts those; a merging
//    village brings its own roofs and is counted whole.
// 3. No stores: said, with no nights it does not have.
// 4. Advice only: every choice the card had stays open, and the card's
//    words change no answer.
// Failing control (same game): the card's "with them in" nights differ from
// the nights as things stand (a count that ignored them would not).
// Mutants: petition-card-without-them, petition-card-beds-unsaid.
// Usage: node scripts/godpath/test-petition-food-words.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('petition-food-words');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const v = G.state.village;
  const setStores = kcal => { v.pantry = kcal > 0 ? [{ id: 'grain', name: 'Grain', kcalEach: kcal, units: 1, foodState: 'preserved' }] : []; };
  const ov = (G.state.otherVillages || []).find(o => o && o.id !== 'haven');
  const people = n => Array.from({ length: n }, (_, i) => ({ name: 'Petitioner ' + 'ABCDEFGH'[i] + ' Road', age: 30 + i, temperament: 'steady', occupation: 'survivor' }));
  const open = (n, merge) => { G.state.pendingPetition = null; G.state.petitionQueue = []; G.openPetition({ petitioners: people(n), cause: merge ? 'collapse' : 'famine-flight', originVillage: ov.id, originName: ov.name, mergeVillage: !!merge }); return G.state.pendingPetition; };
  const card = () => (G.havenAsks() || []).find(a => a.kind === 'pet');
  const realRoom = G.havenRoom;
  T.ok('fixture: a neighbour to come from', !!ov);

  // 1. stores against a measured draw, room for everyone
  v.burnHistory = [9000, 9000, 9000];
  const burn = G.pantryNetBurn();
  setStores(90000);
  G.havenRoom = () => 10;
  const pet = open(5, false);
  const c = card();
  const now = Math.floor(90000 / burn), withThem = Math.floor(90000 / (burn + 5 * 2000));
  T.ok('fixture: the draw is measured (' + burn + ')', burn > 0);
  T.ok('the card states the nights now and with all 5 in, full need each', c && c.text.indexOf('The stores hold ' + now + ' nights as things stand, ' + withThem + ' nights with all 5 of them in, each eating a full day\'s food.') >= 0, c && c.text);
  T.ok('the nights now are the evening header\'s', G.pantryDaysEstimate() === now, G.pantryDaysEstimate() + ' vs ' + now);
  T.ok('the nights with them in are the join card\'s count for 5 more', G.havenNightsWithOneMore(5) === withThem);
  T.ok('control: with them in is fewer nights than as things stand', withThem < now);
  T.ok('the card fits the talk card (420 characters or less)', c && c.text.length <= 420, c && c.text.length);
  // 4. advice only: the same choices as with nothing said
  const ids = c.choices.map(x => x.id + ':' + (x.ok !== false)).join(',');
  const pf = G.petitionFoodWords; G.petitionFoodWords = undefined;
  const c0 = card(); G.petitionFoodWords = pf;
  T.ok('advice only: every choice stays the same and open', ids === c0.choices.map(x => x.id + ':' + (x.ok !== false)).join(',') && c.choices.every(x => x.ok !== false) && /moot/.test(ids) && /vote:reject/.test(ids), ids);
  T.ok('control: without the words the card says no nights', !/nights/.test(c0.text), c0.text);
  setStores(1000);
  const thin = card();
  T.ok('advice only: thin stores change no choice either', thin.choices.map(x => x.id + ':' + (x.ok !== false)).join(',') === ids, thin.text);

  // 2. beds for some of them
  setStores(90000);
  G.havenRoom = () => 2;
  const b = card();
  const with2 = Math.floor(90000 / (burn + 2 * 2000));
  T.ok('beds for 2 of 5: said, and those 2 counted', b.text.indexOf('Haven has beds for 2 of the 5. The stores hold ' + now + ' nights as things stand, ' + with2 + ' nights with those 2 in') >= 0, b.text);
  G.havenRoom = () => 0;
  T.ok('no beds: said, nights as they stand', card().text.indexOf('Every bed in Haven is taken. The stores hold ' + now + ' nights as things stand.') >= 0, card().text);
  open(6, true);
  const m = card();
  T.ok('a merging village is counted whole (it brings its roofs)', m.text.indexOf('with all 6 of them in') >= 0 && !/beds for/.test(m.text), m.text);

  // 3. no stores
  G.havenRoom = () => 10;
  open(3, false);
  setStores(0);
  const e = card();
  T.ok('no stores: said, with no nights', /Haven has no stores put by, and all 3 of them would eat a full day's food each\./.test(e.text) && !/\d+ nights?/.test(e.text), e.text);

  // the moot and a vote still run whole on the same petition
  setStores(90000);
  G.havenRoom = realRoom;
  T.ok('the card is the pending petition', G.state.pendingPetition && card().id === 'pet');
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
