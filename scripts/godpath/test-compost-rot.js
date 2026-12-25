#!/usr/bin/env node
// Compost King buries what has gone bad, never a good meal (2026-12-25). It
// used to bury the first food in the pack. Rot was thrown out at dawn before
// anybody could bury it, so its holder now keeps it. The ground pays from the
// next gather on, which is what the card now says.
// Usage: node scripts/godpath/test-compost-rot.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('compost-rot');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;
(async () => {
  const G = await K.load({ seed }), CK = 'compost_king';
  let s; const said = [];
  const say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  const food = o => Object.assign({ name: 'Venison', kcalEach: 300, units: 2, unit: 'cut', kg: 0.3, spoilDay: 900, edible: true }, o);
  const bad = o => food(Object.assign({ name: 'Old venison', spoilDay: 30 }, o));
  function fresh(held, inv) {
    G.over = false; G.tbfight = null; K.newRun(G); s = G.state.scholar; G.state.systemArrived = true;
    s.day = 60; s.health = 90; s.kcal = 500; s.backgroundAbilities = held ? [{ id: CK, level: 1, xp: 0 }] : []; s.abilities = []; s.inventory = inv;
    delete G.playerTile().compost; said.length = 0;
  }
  const offers = () => [G.activatableAbilities().filter(a => a.id === CK || a.abilityId === CK)].flat();
  const units = n => (s.inventory.find(i => i.name === n) || {}).units || 0;

  T.section('what it buries');
  fresh(true, [food(), bad()]); const rot0 = offers();
  T.ok('it is offered when you carry something spoiled', rot0.length > 0 && rot0.every(a => a.available), JSON.stringify(rot0));
  G._activateAbilityInner(CK);
  T.ok('it takes the spoiled food and leaves the good, though the good comes first', units('Venison') === 2 && units('Old venison') === 1 && G.playerTile().compost === true, JSON.stringify(s.inventory.map(i => i.name + i.units)));
  T.ok('and says the ground gives more from now on', said.some(l => /gives more from now on/.test(l)));
  const again = G._activateAbilityInner(CK);
  T.ok('ground already fed takes no more, and the offer says so', again === false && units('Old venison') === 1 && offers().every(a => !a.available && /already fed/.test(a.why)));
  fresh(true, [food()]);
  T.ok('with nothing spoiled it buries nothing', G._activateAbilityInner(CK) === false && units('Venison') === 2 && !G.playerTile().compost);
  T.ok('and is not offered', offers().every(a => !a.available && /gone bad/.test(a.why)), JSON.stringify(offers()));
  fresh(true, [{ name: 'Rope', kcalEach: 0, units: 1, spoilDay: 1 }, bad({ bonded: true, name: 'Relic' })]);
  T.ok('gear and bonded things are never rot', G.rotToBury() === -1);

  T.section('the rot is there to bury');
  fresh(true, [food(), bad()]); G.sweepSpoiled();
  T.ok('at dawn the holder keeps it, and hears so', units('Old venison') === 2 && said.some(l => /went bad\. You keep it/.test(l)) && !said.some(l => /flies/.test(l)), said.join('|'));
  said.length = 0; G.sweepSpoiled();
  T.ok('told once, not every dawn', !said.some(l => /You keep/.test(l)) && units('Old venison') === 2);
  G.eat();
  T.ok('a meal neither eats it nor throws it out', units('Old venison') === 2 && !s.inventory.some(i => i.name === 'Venison'), said.join('|'));
  said.length = 0; G.eatOne(s.inventory.findIndex(i => i.name === 'Old venison'));
  T.ok('and it can\'t be eaten', units('Old venison') === 2);
  fresh(false, [food(), bad()]); G.sweepSpoiled();
  T.ok('control: anybody else leaves it for the flies', units('Old venison') === 0 && said.some(l => /flies/.test(l)));

  T.section('what the card says');
  const card = G.data.abilities.find(a => a.id === CK).description;
  T.ok('it names spoiled food, when it pays, and that each ground takes it once', /goes bad/.test(card) && /from then on/.test(card) && /Once for each/.test(card) && !/next season/.test(card), card);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
