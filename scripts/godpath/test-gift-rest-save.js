'use strict';
// A gift that rests for want of food, across a real save and Continue
// (villager-magic.js settleGifts; docs/TIME-SETTLEMENT.md). The day's price is
// asked at bedtime. A save asked for between bedtime and dawn must not leave a
// night half paid: whichever save is loaded, the price is taken once or, for a
// body that went to bed hungry, not at all.
// Usage: node scripts/godpath/test-gift-rest-save.js
const K = require('./lib'), T = K.reporter('gift-rest-save');
(async () => {
  const blobs = new Map();
  globalThis.localStorage = { get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null, getItem: k => blobs.get(k) ?? null, setItem: (k, v) => { blobs.set(k, String(v)); }, removeItem: k => { blobs.delete(k); } };
  const G = await K.load({ seed: 7002 });
  K.newRun(G);
  const price = 150, card = [{ id: 'chitin_skin', name: 'chitin_skin', level: 1, xp: 0 }];
  // two real nights from the same evening: what the gift took is the difference
  for (const [bed, rests] of [[2400, false], [1000, true]]) {
    const S = () => G.state.scholar;
    G.map.px = 4; G.map.py = 4; S().insideHaven = true; G.location = 'haven'; G.tbfight = null;
    S().abilities = JSON.parse(JSON.stringify(card)); S().backgroundAbilities = []; S().giftRest = false; G.recomputeActiveSynergies();
    S().kcal = bed; S().hydration = 100; S().health = 90; G.dayPart = 3;
    const key = G.state.runKey;
    T.ok(`${bed}: the evening is saved`, G.save() === true);
    const evening = blobs.get(key);
    // the night, with a save asked for right after the gift is settled
    let took = null, asked = null, mid = null;
    const night = () => {
      const settle = G.settleGifts, burn = globalThis.Scattering.calories.resolveDay; took = null;
      G.settleGifts = function (who) { const r = settle.apply(this, arguments); if (who === 'player') took = { before: S().kcal }; return r; };
      globalThis.Scattering.calories.resolveDay = function (s) { if (took && took.after === undefined) { took.after = s.kcal; asked = G.save(); mid = blobs.get(key); } return burn.apply(this, arguments); };
      const meal = G.villageMeal; G.villageMeal = () => {};
      G.endDay();
      G.villageMeal = meal; G.settleGifts = settle; globalThis.Scattering.calories.resolveDay = burn;
      return took ? took.before - took.after : null;
    };
    const day = S().day, first = night(), dawn = { day: S().day, kcal: S().kcal, rest: !!S().giftRest };
    T.ok(`${bed}: ${rests ? 'gone to bed hungry, nothing is taken' : 'the price is taken once'}`, first === (rests ? 0 : price) && dawn.rest === rests && dawn.day === day + 1, JSON.stringify({ first, dawn }));
    T.ok(`${bed}: a save asked for between bedtime and dawn writes no half night`, asked !== true && mid === evening, JSON.stringify({ asked }));
    T.ok(`${bed}: the morning is saved`, G.save() === true);
    const morning = blobs.get(key);
    // Continue from the evening's save, as after a crash in the night
    blobs.set(key, evening);
    T.ok(`${bed}: the evening loads`, G.load(key) === true && S().day === day && S().kcal === bed && !S().giftRest);
    const second = night();
    T.ok(`${bed}: slept again from there, the same price and the same answer`, second === first && !!S().giftRest === rests, JSON.stringify({ first, second }));
    // Continue from the morning's save
    G.save(); blobs.set(key, morning);
    T.ok(`${bed}: the morning loads as it was, nothing taken again`, G.load(key) === true && S().kcal === dawn.kcal && !!S().giftRest === rests && S().day === dawn.day);
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
