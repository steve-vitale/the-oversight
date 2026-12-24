#!/usr/bin/env node
// test-join-food-words.js: a request to join says what feeding one more
// means from the real stores (the lead 2026-12-24: the card said "Another
// mouth the pantry can't feed" without looking at the stores). On the real
// engine (membership.js foodSupports, applicationFoodWords, judgeApplication):
// 1. Out of a hard season, stores that hold everyone, the newcomer too, for
//    the winter put-by (tracks feed.leanReserveDays) feed one more even when
//    the day's food falls short; the card says so with the nights.
// 2. Empty stores and a short day: "can't feed", and "there are no stores"
//    (no nights it does not have).
// 3. A hard season ahead: stores short of the put-by cannot carry one more,
//    and the card names the season and the nights it takes.
// 4. A day's food that carries them: said, with the nights.
// 5. The phrase "can't feed" is on every no and on no yes (the play-loop bot
//    reads it).
// Failing control (same game): the same short day with the stores emptied
// reads "can't feed".
// Mutant: join-food-ignores-stores (scripts/mutants.json).
// Usage: node scripts/godpath/test-join-food-words.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('join-food-words');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const reserve = Number(K.readJSON('src/data/tracks.json').feed.leanReserveDays) || 20;
  const v = G.state.village;
  const living = (v.roster || []).filter(id => { const p = G.getPerson(id); return p && !p.dead; }).length;
  const setStores = kcal => { v.pantry = kcal > 0 ? [{ id: 'grain', name: 'Grain', kcalEach: kcal, units: 1, foodState: 'preserved' }] : []; };
  const short = () => { G.workFoodOn = () => false; G.villagerExpectedDaily = () => 0; };   // nobody brings food in: the day falls short
  const fed = () => { G.workFoodOn = () => false; G.villagerExpectedDaily = (p) => 20000; }; // everyone brings plenty
  let hard = false; G.hardSeasonAhead = () => hard;
  const words = () => { const fs = G.foodSupports(1); return { fs, w: G.applicationFoodWords(fs) }; };
  T.ok('fixture: Haven has people (' + living + ')', living > 0);

  // 1. stores for the put-by, a short day, no hard season
  short(); setStores((living + 1) * 2000 * (reserve + 5));
  const a = words();
  T.ok('a short day with stores for ' + (reserve + 5) + ' nights: one more is fed', a.fs.ok === true && a.fs.dailyOk === false && a.fs.storeNights === reserve + 5, JSON.stringify(a.fs));
  T.ok('the card says the day falls short, but the stores hold the nights; never "can\'t feed"', /falls short, but the stores hold \d+ nights with them in/.test(a.w) && !/can't feed/.test(a.w), a.w);
  // control: the same day, stores emptied
  setStores(0);
  const c = words();
  T.ok('control: the same short day with no stores cannot feed one more', c.fs.ok === false && /can't feed/.test(c.w) && /there are no stores/.test(c.w) && !/\d+ nights?/.test(c.w), c.w);
  // just short of the put-by
  setStores((living + 1) * 2000 * (reserve - 1));
  const d = words();
  T.ok('stores one night short of the put-by: not fed, and the card gives the nights', d.fs.ok === false && /can't feed/.test(d.w) && new RegExp((reserve - 1) + ' nights').test(d.w), d.w);

  // 3. hard season: the day carries them, the stores fall short of the put-by
  fed(); G.workFoodOn = () => true; G.foodLately = () => 20000; hard = true;
  setStores((living + 1) * 2000 * 3);
  const h = words();
  T.ok('a hard season ahead with 3 nights of stores: not fed, the card names the season and what it takes', h.fs.ok === false && h.fs.hardSeason === true && /can't feed through the hard season ahead/.test(h.w) && /3 nights/.test(h.w) && new RegExp('the ' + reserve + ' it takes').test(h.w), h.w);
  hard = false;

  // 4. a day that carries them
  fed();
  setStores((living + 1) * 2000 * 2);
  const f = words();
  T.ok('a day that carries one more says so, with the nights', f.fs.ok === true && /The day's food carries one more; the stores hold 2 nights with them in\./.test(f.w), f.w);
  setStores(0);
  T.ok('with no stores it says there are none, not "0 nights"', /there are no stores/.test(words().w), words().w);

  // judgeApplication carries the words
  short(); setStores((living + 1) * 2000 * (reserve + 5));
  const j = G.judgeApplication({ name: 'A', formerOccupation: 'cook', reputation: 'unknown' });
  T.ok('the card\'s reasons carry the food words', j.reasons.some(r => /stores hold/.test(r)), JSON.stringify(j.reasons));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
