#!/usr/bin/env node
// Cards say what they charge before you choose (2026-12-25). Chitin Skin and
// Dread took trust their cards didn't mention, Grave Robber's price was vague,
// and a quiet first week offered cards in words that weren't the cards'.
// Each price here is measured in play and then looked for on the card.
// Usage: node scripts/godpath/test-card-words.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('card-words');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;
(async () => {
  const G = await K.load({ seed }), card = id => G.data.abilities.find(a => a.id === id).description;
  const fresh = () => { K.newRun(G); const v = G.state.village; for (const id of v.roster) (v.trust = v.trust || {})[id] = 50; return v; };

  T.section('what taking it costs');
  for (const id of ['chitin_skin', 'fear_aura', 'hive_mind']) {
    const v = fresh(), who = v.roster.find(x => x !== G.villagerId);
    G.abilityOnAcquire(id); const cost = v.trust[who] - 50;
    T.ok(`${id}: the trust it takes the day you take it is on the card`, cost < 0 && new RegExp(`${cost} trust|\\(${cost} trust`).test(card(id)), cost + ' | ' + card(id));
    const slow = (G.data.abilities.find(a => a.id === id).modifiers || []).find(m => m.target === 'trust.gain_mult' && m.value < 1);
    if (slow) T.ok(`${id}: and that people warm to you more slowly after`, /more slowly|less trust/.test(card(id)));
  }
  T.ok('Grave Robber says who has to be watching, and what each of them thinks', /travelling with you/.test(card('grave_robber')) && /15 less/.test(card('grave_robber')));
  T.ok('Loud Chewer no longer says it matters who sits beside you', !/beside you/.test(card('loud_chewer')) && /10% faster/.test(card('loud_chewer')));

  T.section('what isn\'t in the game isn\'t on the card');
  T.ok('neither Fusion Reactor nor Eyes in the Back speaks of morale', !/morale/.test(card('fusion_reactor')) && !/morale/.test(card('eyes_in_back')) && /feasts give you no comfort/.test(card('fusion_reactor')));

  T.section('a quiet first week');
  fresh(); G.state.scholar.week1 = {}; G.state.scholar.poisons = [];
  const got = G.firstAbilityChoices(), three = got.filter(c => ['survivor', 'cold_blooded', 'lucky_rock'].includes(c.id));
  T.ok('the three improvised gifts are offered', three.length === 3, JSON.stringify(got.map(c => c.id)));
  T.ok('each in its own card\'s name and words', three.every(c => c.description === card(c.id) && c.name === G.data.abilities.find(a => a.id === c.id).name), JSON.stringify(three.map(c => c.description)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
