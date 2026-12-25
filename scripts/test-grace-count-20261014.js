#!/usr/bin/env node
// test-grace-count-20261014.js — Battlefield Grace triggers on the heal
// count abilities.json documents: 3 heals (2 at deepening L2).
//
// Bug: the code triggered on the 2nd heal at every level, while the ability
// text says "Heal the same ally 3 times".
// Changed on purpose 2026-12-24: it used to count the bearer's own wounds,
// the only heal that reached it. The card says an ally, so this heals one; what
// the ally does with it is in godpath/test-same-price.js.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('grace-count');

(async () => {
  const Game = await K.load({ seed: 1014 });
  // Wave 1 (2026-10-14): a second playable region shifts the RNG draw order
  // (pickLandingRegion draws only with 2+ playable). This test is about heal
  // counting, not regions — pin the landing to keep the seed's fight order.
  Game.debugRegion = 'na_eastern_woodlands';
  K.newRun(Game);
  K.openSlots(Game, 6);
  K.giveAbility(Game, 'battlefield_grace', { level: 1 });
  const v = Game.state.village;
  const board = () => {
    K.fight(Game, 'hushwolf', { hp: 100, party: true, px: 0, py: 0, mx: 6, my: 6 });
    return Game.tbfight.fighters.find(f => f.kind === 'villager');
  };
  const heal = o => { o.hp = 10; o.alive = true; o.fled = false; globalThis.Scattering.buildarounds.onHeal(Game, o.key, 5, 0); };
  if (!(v.party || []).length) v.party = [v.roster.find(x => x !== Game.villagerId && Game.npcAge(x) >= 18)];
  let o = board();
  const says = K.captureSays(Game);
  const graced = () => says.filter(l => /Battlefield Grace/.test(l)).length;
  for (let i = 0; i < 4; i++) { Game.tbFighter('p').hp = 10; Game.addHealth(5); }
  T.ok('your own wounds are not counted', graced() === 0);
  heal(o); heal(o);
  T.ok('L1: no grace after 2 heals', graced() === 0, says.filter(l => /Grace/.test(l)).join(' | '));
  heal(o);
  T.ok('L1: grace on the 3rd heal', graced() === 1);

  Game.tbFighter('p').hp = 100; Game.state.scholar.health = 100;
  o = board();
  Game.state.scholar.abilities.find(a => a.id === 'battlefield_grace').level = 2;
  const before = graced();
  heal(o); heal(o);
  T.ok('L2 deepening: grace on the 2nd heal', graced() === before + 1, JSON.stringify([graced(), before, o.alive, o.fled, Game.tbfight && Game.tbfight.over, Game.abilityLevel('battlefield_grace')]));
  says.restore();
  T.done();
})().catch(e => { console.error(e); process.exitCode = 2; });
