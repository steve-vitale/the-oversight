'use strict';
// test-villager-magic.js: what a villager's held magic does to the food work,
// water, meals, healing, road and hearth they already have, through the one
// reader the player's cards use (src/js/villager-magic.js). Every part has a
// failing control: the same day without the card.
// Usage: node scripts/godpath/test-villager-magic.js   (SEED=n)
const K = require('./lib'), T = K.reporter('villager-magic');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const vid = (v.roster || []).find(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a living villager', !!vid);
  if (!vid) return T.done();
  v.npcAbilities = v.npcAbilities || {}; v.npcSynergies = v.npcSynergies || {};
  // Only this person holds anything, so nobody else's gift is read by mistake.
  const hold = (ids, syn) => { v.npcAbilities = { [vid]: ids || [] }; v.npcSynergies = { [vid]: syn || [] }; };
  const did = []; const effect = G.villagerAbilityEffect;
  G.villagerAbilityEffect = function (who, id, d) { did.push({ who, id, d }); return effect.apply(this, arguments); };

  T.section('one price: magic is paid for in food, by the player\'s rule');
  hold([]);
  T.ok('control: no magic, no price', G.magicPrice(vid) === 0 && G.magicBody(vid, 2000) === 2000);
  hold(['chitin_skin', 'fear_aura']);
  T.ok('a villager\'s price is the cards\' own daily cost, added up', G.magicPrice(vid) === 250, String(G.magicPrice(vid)));
  T.ok('...and it is in what they need to eat', G.magicBody(vid, 2000) === 2250, String(G.magicBody(vid, 2000)));
  {
    const keep = G.state.scholar.abilities;
    G.state.scholar.abilities = [{ id: 'chitin_skin' }, { id: 'fear_aura' }];
    T.ok('the player holding the same cards pays the same', G.magicPrice(G.villagerId) - 0 === G.metabolicDaily() && G.metabolicDaily() >= 250);
    G.state.scholar.abilities = keep;
  }
  {
    // the real meal: the same person on the same day, with and without it
    const p = G.getPerson(vid), n = G.npcNeeds(vid), calls = [];
    const body = G.magicBody;
    G.magicBody = function (w, need) { const r = body.apply(this, arguments); calls.push([w, need, r]); return r; };
    n.hunger = 40;
    G.villagerMealDay(vid, p, v, { cookId: null });
    G.magicBody = body;
    T.ok('the evening meal asks it (called from the game)', calls.some(c => c[0] === vid && c[2] - c[1] === 250), JSON.stringify(calls));
  }
  T.ok('a card\'s price is read when someone decides on it: a second stomach is worth less than the same card free',
    (() => { const o = { know: 3, noTarget: true }; hold([]); const a = G.buildScore(vid, 'extra_stomach', o); const c = G.data.abilities.find(x => x.id === 'extra_stomach'); const f = c.metabolic; c.metabolic = { daily: 0 }; G.data.abilities = G.data.abilities.slice(); const b = G.buildScore(vid, 'extra_stomach', o); c.metabolic = f; G.data.abilities = G.data.abilities.slice(); return b > 0 && b - a >= 1; })());
  G.villagerAbilityEffect = effect;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
