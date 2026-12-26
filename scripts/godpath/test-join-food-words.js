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
// 5. One kind of night, the evening header's (pantryDaysEstimate: the
//    stores over the measured draw), with the newcomer's own need added; the
//    put-by count behind the yes or no is never printed. DESIGN CHANGE ON
//    PURPOSE (the lead's joining c, 2026-12-24: "the card should also state
//    the reserve it wants"): a no says the reserve Haven keeps, in the same
//    header nights (the put-by over the header's draw), beside what it holds.
// 6. The yes or no is the card's answer field (judgeApplication fed), which
//    the play-loop bot reads instead of the words (the lead 2026-12-24).
// 7. The newcomer's own work counts (the lead's joining c): the card judges
//    them by the residents' expected-work reader (villagerExpectedDaily) at
//    their trade and age, knowing none of Haven's plants, at the stranger's
//    first-day settling (strangerFactor(0)); a day one flat mouth breaks, a
//    farmer carries. Nothing is created to ask (no person record).
// Failing control (same game): the same short day with the stores emptied
// reads "can't feed".
// Failing control for 7: the same day with nobody named (each extra mouth
// eats 2000, brings nothing) does not carry one more.
// Mutants: join-food-ignores-stores, join-newcomer-no-work (scripts/mutants.json).
// Usage: node scripts/godpath/test-join-food-words.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('join-food-words');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const realExpected = G.villagerExpectedDaily;
  const reserve = Number(K.readJSON('src/data/tracks.json').feed.leanReserveDays) || 20;
  const v = G.state.village;
  const living = (v.roster || []).filter(id => { const p = G.getPerson(id); return p && !p.dead; }).length;
  const setStores = kcal => { v.pantry = kcal > 0 ? [{ id: 'grain', name: 'Grain', kcalEach: kcal, units: 1, foodState: 'preserved' }] : []; };
  const short = () => { G.workFoodOn = () => false; G.villagerExpectedDaily = () => 0; };   // nobody brings food in: the day falls short
  const fed = () => { G.workFoodOn = () => false; G.villagerExpectedDaily = (p) => 20000; }; // everyone brings plenty
  let hard = false; G.hardSeasonAhead = () => hard;
  const words = () => { const fs = G.foodSupports(1); return { fs, w: G.applicationFoodWords(fs) }; };
  T.ok('fixture: Haven has people (' + living + ')', living > 0);
  T.ok('before any draw is measured, the header and the card divide by the same heads x 2000', (() => { v.burnHistory = []; setStores(60000); return G.pantryDaysEstimate() === Math.floor(60000 / G.havenDrawWithMore(0)); })());

  // 1. stores for the put-by, a short day, no hard season
  short(); setStores((living + 1) * 2000 * (reserve + 5));
  const a = words();
  T.ok('a short day with stores for ' + (reserve + 5) + ' nights: one more is fed', a.fs.ok === true && a.fs.dailyOk === false && a.fs.storeNights === reserve + 5, JSON.stringify(a.fs));
  T.ok('the card says the day falls short, but the stores hold the nights; no "cannot"', /falls short, but the stores hold \d+ nights with them in\.$/.test(a.w) && !/cannot|can't/.test(a.w), a.w);
  // control: the same day, stores emptied
  setStores(0);
  const c = words();
  T.ok('control: the same short day with no stores cannot feed one more, says there are none and the reserve it keeps', c.fs.ok === false && /falls short of one more/.test(c.w) && /there are no stores/.test(c.w) && !/hold \d+ nights?/.test(c.w) && new RegExp('would want ' + reserve + ' nights put by').test(c.w) && (c.w.match(/\d+ nights?/g) || []).length === 1, c.w);
  // just short of the put-by
  setStores((living + 1) * 2000 * (reserve - 1));
  const d = words();
  T.ok('stores one night short of the put-by: not fed, and the card gives the nights', d.fs.ok === false && /falls short of one more/.test(d.w) && new RegExp((reserve - 1) + ' nights').test(d.w), d.w);
  // 5. the header's count, once the draw is measured
  v.burnHistory = [9000, 9000, 9000];
  setStores(9000 * 30);
  const e5 = words(), burn = G.pantryNetBurn();
  T.ok('with a measured draw the nights are the header\'s, with their need added: stores / (draw + 2000)', e5.fs.nightsShown === Math.floor(9000 * 30 / (burn + 2000)) && G.pantryDaysEstimate() === Math.floor(9000 * 30 / burn) && new RegExp('hold ' + e5.fs.nightsShown + ' nights').test(e5.w), JSON.stringify({ shown: e5.fs.nightsShown, header: G.pantryDaysEstimate(), w: e5.w }));
  const wantN = Math.ceil((living + 1) * 2000 * reserve / (burn + 2000));
  T.ok('one kind of night on the card: what it holds and the reserve it keeps, both over the header\'s draw; the put-by count (' + e5.fs.storeNights + ') is not printed', (e5.w.match(/\d+ nights?/g) || []).length === 2 && e5.fs.reserveShown === wantN && new RegExp('would want ' + wantN + ' nights put by').test(e5.w) && (e5.fs.storeNights === e5.fs.nightsShown || e5.fs.storeNights === wantN || e5.w.indexOf(e5.fs.storeNights + ' night') < 0), JSON.stringify({ wantN, w: e5.w }));
  T.ok('the card and the header agree on the stores: the header is the stores over the same draw the card adds the newcomer to', G.pantryDaysEstimate() === Math.floor(9000 * 30 / G.havenDrawWithMore(0)) && e5.fs.nightsShown === Math.floor(9000 * 30 / G.havenDrawWithMore(1)), JSON.stringify({ head: G.pantryDaysEstimate(), d0: G.havenDrawWithMore(0) }));
  T.ok('a no reads as advice, never as a bar (no "cannot")', !/cannot|can\'t/.test(e5.w) && !/cannot|can\'t/.test(c.w), e5.w);
  T.ok('the two counts compare: refused, it holds fewer nights than it keeps', e5.fs.ok === false && e5.fs.nightsShown < e5.fs.reserveShown, JSON.stringify(e5.fs));
  v.burnHistory = [];

  // 3. hard season: the day carries them, the stores fall short of the put-by
  fed(); G.workFoodOn = () => true; G.foodLately = () => 20000; hard = true;
  setStores((living + 1) * 2000 * 3);
  const h = words();
  T.ok('a hard season ahead with 3 nights of stores: not fed, the card names the season and the nights, no second count', h.fs.ok === false && h.fs.hardSeason === true && /hard season is ahead/.test(h.w) && /hold 3 nights/.test(h.w) && new RegExp('would want ' + reserve + ' nights put by').test(h.w) && (h.w.match(/\d+/g) || []).length === 2, h.w);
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
  T.ok('the card\'s answer field says whether Haven can carry them (fed)', j.fed === true && G.judgeApplication({ name: 'B', reputation: 'unknown' }).fed === G.foodSupports(1, [{ name: 'B', reputation: 'unknown' }]).ok);
  setStores(0);
  const m6 = G.mshipState(); m6.applications.push({ id: 'mig_t', name: 'C', reputation: 'unknown', reason: 'x' });
  const ask = (G.havenAsks() || []).find(x => x.id === 'app:mig_t');
  T.ok('the ask carries it, false when Haven cannot carry them', ask && ask.fed === false, JSON.stringify(ask && { fed: ask.fed }));
  T.ok('and Accept stays plainly there on a no', ask && ask.choices.some(x => x.id === 'accept' && x.ok !== false), JSON.stringify(ask && ask.choices));
  m6.applications.length = 0;

  // 7. the newcomer's own work
  G.villagerExpectedDaily = realExpected; G.workFoodOn = () => true; hard = false;
  const needOf = id => { const p = G.getPerson(id); const hp = (v.health && v.health[id] !== undefined) ? v.health[id] : 100; return (p.kcalPerDay || 2000) * (0.7 + 0.3 * hp / 100); };
  G.foodLately = id => needOf(id) - 3000 / living; // the day falls 3000 short with nobody new
  setStores(0);
  const farmer = { name: 'F', formerOccupation: 'farmer', age: 30, reputation: 'unknown' };
  const wF = G.newcomerExpectedDaily(farmer);
  T.ok('a farmer of 30 is judged by the residents\' reader at the first-day settling', Math.abs(wF - realExpected.call(G, { formerOccupation: 'farmer', age: 30 }, null, v, 0)) < 1e-9 && Math.abs(wF - G.villagerFoodBase({ formerOccupation: 'farmer', age: 30 }) * G.strangerFactor(0)) < 1e-9 && G.strangerFactor(0) < G.strangerFactor(7), String(wF));
  const before = (G.state.village.roster || []).length, persons = JSON.stringify(Object.keys(v.rosterChars || {}));
  const flat = G.foodSupports(1), withF = G.foodSupports(1, [farmer]);
  T.ok('control: a flat mouth (2000, nothing brought in) breaks the day', flat.dailyOk === false && flat.ok === false, JSON.stringify(flat));
  T.ok('the same day carries a farmer, by their own work (' + withF.newcomerWork + ' kcal)', withF.dailyOk === true && withF.ok === true && withF.newcomerWork === Math.round(wF), JSON.stringify(withF));
  T.ok('the card\'s answer for the farmer is fed, and says the day carries one more', G.judgeApplication(farmer).fed === true && G.judgeApplication(farmer).reasons.some(r => /The day's food carries one more/.test(r)));
  T.ok('asking created nobody', (G.state.village.roster || []).length === before && JSON.stringify(Object.keys(v.rosterChars || {})) === persons);
  // DESIGN CHANGE ON PURPOSE (the lead's joining d): the bot takes the card's
  // answer alone, without its own pantry rule.
  // The bot takes the card's answer: its field when the card has one, and
  // only then; the words only on a card with no field (an older game's
  // card, the package holdout's base), never its own pantry rule. (Changed
  // 2026-12-25 on purpose: the base arm's game has no field, and the same
  // bot must play both arms.)
  {
    const pl = require(K.ROOT + '/scripts/policies/playloop.js');
    const pick = (card, days) => { const pressed = []; const P = { over: () => false, inCombat: () => false,
      havenAsks: () => pressed.length ? [] : [Object.assign({ id: 'app:x', kind: 'app', choices: [{ id: 'accept' }, { id: 'refuse' }] }, card)],
      status: () => ({ pantryDays: days }), view: { pantryKcal: () => 1000 }, st: () => ({ scholar: {} }),
      havenAnswer: (a, c) => { pressed.push(c); return { ok: true }; } }; pl.table.eveningAsks(P, {}); return pressed.join(); };
    T.ok('the bot takes a fed card on 0 pantry days (no rule of its own)', pick({ fed: true, text: 'x' }, 0) === 'accept');
    T.ok('the bot turns away a card whose field says not, whatever the words', pick({ fed: false, text: 'The pantry can carry one more.' }, 30) === 'refuse');
    T.ok('the field wins over words that say otherwise', pick({ fed: true, text: "Another mouth the pantry can't feed." }, 30) === 'accept');
    T.ok('a card with no field: its words decide, no', pick({ text: "Nobody knows them. Another mouth the pantry can't feed." }, 30) === 'refuse');
    T.ok('a card with no field: its words decide, yes', pick({ text: 'Nobody knows them. The pantry can carry one more.' }, 0) === 'accept');
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
