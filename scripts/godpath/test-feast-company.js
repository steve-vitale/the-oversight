#!/usr/bin/env node
// test-feast-company.js (2026-12-30). Steve, on the feast: "Give it a social
// purpose too." Everyone who ate at the feast has had company: their social
// need eases by the shared meal's own rule (game.js sharedMealEase, the r13
// value two at the fire already use), so a lonely guest is no longer lonely.
// A reactor feels nothing at the table and is not eased. The feast's bonds
// and trust are as they were, and its one-fight effect is untouched.
//   1. a lonely guest (social 90, npcMood 'lonely') is eased by the shared
//      meal's rule and no longer reads lonely
//   2. the ease is the same rule as two at the fire (sharedMealEase)
//   3. a guest with an online fusion reactor is not eased
//   4. the guests still bond with each other and with the host
// CONTROL: the old feast rule (+10 to the social need) leaves the lonely
// guest lonelier (check 1 fails).
// Prepared pantry and guests, a real hostFeast call.
// Usage: node scripts/godpath/test-feast-company.js
'use strict';
const K = require('./lib');
const T = K.reporter('feast-company');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  let s, v, me, guests;
  function fresh() {
    K.newRun(G); s = G.state.scholar; v = G.state.village;
    s.day = 85; s.kcal = 1000; s.insideHaven = true;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    me = G.villagerId; guests = v.roster.filter(id => id !== me);
    v.pantry = [{ name: 'Harvest', units: 40, kcalEach: 500, spoilDay: 9999, kg: 0.1, safe: true }];
    v.sick = {}; v.health = {}; v.away = {};
    for (const id of guests) { v.trust[id] = 80; const n = G.npcNeeds(id); n.hunger = 60; n.social = 90; }
  }
  const rule = (x) => { const n = { social: x }; G.sharedMealEase(n); return n.social; };
  const feast = () => {
    fresh();
    const three = guests.slice(0, 3);
    const moodBefore = G.npcMood(three[0]);
    const bondBefore = ((G.bondGet(three[0], three[1]) || {}).v || 0), hostBefore = ((G.bondGet(me, three[0]) || {}).v || 0);
    const r = G.hostFeast({ guests: three });
    return { r, three, moodBefore, social: three.map(id => G.npcNeeds(id).social), mood: G.npcMood(three[0]),
      bondAfter: ((G.bondGet(three[0], three[1]) || {}).v || 0), bondBefore,
      hostBond: ((G.bondGet(me, three[0]) || {}).v || 0), hostBefore };
  };

  const a = feast();
  T.ok('the feast is held', a.r && a.r.ok, JSON.stringify(a.r && a.r.why));
  T.ok('a lonely guest had company: eased by the shared meal\'s rule, no longer lonely', a.moodBefore === 'lonely' && a.social.every(x => x === rule(90)) && a.mood !== 'lonely', JSON.stringify(a));
  T.ok('the shared meal\'s rule eases a need by 32 and never below 0', rule(90) === 58 && rule(10) === 0);
  T.ok('the guests still bond with each other and with the host', a.bondAfter > a.bondBefore && a.hostBond > a.hostBefore, JSON.stringify([a.bondBefore, a.bondAfter, a.hostBefore, a.hostBond]));

  // 3. a reactor at the table feels nothing
  fresh();
  const rx = guests[0];
  const npcHas = G.npcHasAbility;
  G.npcHasAbility = function (id, ab) { return (id === rx && ab === 'fusion_reactor') || npcHas.apply(this, arguments); };
  G.hostFeast({ guests: guests.slice(0, 2) });
  G.npcHasAbility = npcHas;
  T.ok('a guest with a reactor is not eased; the other guest is', G.npcNeeds(rx).social === 90 && G.npcNeeds(guests[1]).social === rule(90), JSON.stringify([G.npcNeeds(rx).social, G.npcNeeds(guests[1]).social]));

  // CONTROL: the old feast rule, +10 to the social need
  const ease = G.sharedMealEase;
  G.sharedMealEase = function (n) { if (n) n.social = Math.min(100, (n.social || 0) + 10); };
  const c = feast();
  G.sharedMealEase = ease;
  T.ok('control: with the old +10 the lonely guest stays lonely, lonelier', c.mood === 'lonely' && c.social.every(x => x === 100), JSON.stringify(c.social));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
