#!/usr/bin/env node
// test-fight-choice-rules.js — the fight's choices tell what you know, and no
// more (ledger C11). On the real engine, through Game.fightChoices():
//   - a known counter is named on the choice that performs it (the choir
//     toad's shout; the first blow on the union rep), and an unknown one is
//     not named at all;
//   - the union rep behind its picket line (WALKOUT) is not offered as a
//     strike (the engine refuses that strike), and the scene says why;
//   - a foe's health is a number only once its attack is survived;
//   - which fights the place scene plays (Game.fightInPlace): a wild fight,
//     a titan with its muster and a titan alone; never a fight at Haven.
//
//   node scripts/test-fight-choice-rules.js
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');

(async () => {
  const T = K.reporter('fight-choice-rules');
  const Game = await K.load({ seed: 9301 });
  const quiet = Game.say;
  Game.say = () => {};
  const choices = () => Game.fightChoices().choices;
  const foeOf = (id) => Game.tbfight.fighters.find(x => x.kind === 'monster' && ((x.mdef || {}).id === id));

  // Counters: known (codex slain) vs unknown.
  F.meet(Game, 'belltoad', { i: 0, known: true, hp: 400 });
  const shout = choices().find(c => c.id === 'act:shout');
  T.ok('known choir toad: the shout says it is what works on it', !!(shout && shout.counter && /What you know works on it/.test(shout.promise)), JSON.stringify(shout));
  F.meet(Game, 'belltoad', { i: 0, known: false, hp: 400 });
  T.ok('unknown choir toad: nothing is named as what works', !choices().some(c => c.counter), JSON.stringify(choices().filter(c => c.counter)));

  F.meet(Game, 'union_rep', { i: 1, known: true, hp: 400, kit: { weapon: 'hunting_spear' } });
  let rep = foeOf('union_rep');
  // Bring it within reach (the strike is what the counter names).
  const p = Game.tbFighter('p');
  rep.mx = p.mx + 1; rep.my = p.my;
  const first = choices().find(c => c.id === 'act:strike:' + rep.key);
  T.ok('known union rep: the first blow on it is named', !!(first && first.counter), JSON.stringify(first));
  // WALKOUT: the engine's own state at half health.
  rep.urWalkout = true;
  const v = Game.fightChoices();
  const row = v.scene.foes.find(f => f.key === rep.key);
  T.ok('the rep behind its picket line is not offered as a strike', !v.choices.some(c => c.id === 'act:strike:' + rep.key) && Game.tbPlayerStrike(rep.key) === false, v.choices.map(c => c.id).join(' '));
  T.ok('the scene says it is out of reach of a blow', !!(row && row.untouchable));

  // Health: words until known.
  F.meet(Game, 'gallowdeer', { i: 2, known: false, hp: 400 });
  const d0 = Game.fightScene().foes[0];
  F.meet(Game, 'gallowdeer', { i: 2, known: true, hp: 400 });
  const d1 = Game.fightScene().foes[0];
  T.ok('unknown: how it looks, no number', d0.hp === null && d0.look === 'unhurt', JSON.stringify(d0));
  T.ok('known: its health bar', typeof d1.hp === 'number' && !!d1.look, JSON.stringify(d1));

  // Where the place scene plays the fight.
  F.meet(Game, 'gallowdeer', { i: 3, known: true, hp: 400 });
  const wild = Game.fightInPlace();
  Game.map.px = Game.state.village.px ?? 4; Game.map.py = Game.state.village.py ?? 4;
  const haven = Game.fightInPlace();
  F.meetTitan(Game, 'herald', { i: 4, known: true });
  const titanMuster = Game.fightInPlace() && Game.tbfight.fighters.filter(x => x.kind === 'ally').length >= 10;
  F.meetTitan(Game, 'nielsen', { i: 5, known: false, alone: true });
  const titanAlone = !!Game.tbfight && !Game.tbfight.over && Game.fightInPlace();
  F.meetTitan(Game, 'finale_crew', { i: 6, known: false });
  const piece = !!Game.tbfight && Game.fightInPlace();
  T.ok('a wild fight is played in the place', wild);
  T.ok('a fight at Haven is not', !haven);
  T.ok('a titan with its muster is played in the place', titanMuster);
  T.ok('a titan alone is played in the place', titanAlone);
  T.ok('a campaign piece is played in the place', piece);
  T.ok('the families played there include titans (6)', (Game.fightFamilies || []).includes(6), JSON.stringify(Game.fightFamilies));
  // The signature's pinned lines are signs on the card (sig_signs): the
  // focus group's ratings, as the grid pins them.
  F.meet(Game, 'focus_group', { i: 7, known: true, hp: 400 });
  let signs = [];
  for (let g = 0; g < 12 && Game.tbfight && !Game.tbfight.over && !signs.length; g++) {
    const v = Game.fightChoices();
    signs = (v.scene && v.scene.signs) || [];
    if (signs.length) break;
    if (v.mine) Game.fightChoose('end:hold'); else Game.tbAdvance();
  }
  T.ok('the focus group\'s ratings are a sign on the card', signs.some(t => /RATINGS/.test(t) && /LOVE/.test(t) && /HATE/.test(t)), JSON.stringify(signs));
  T.ok('a fight without a pinned line has no signs', (() => { F.meet(Game, 'gallowdeer', { i: 8, known: true, hp: 400 }); return (Game.fightChoices().scene.signs || []).length === 0; })());
  if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
  Game.say = quiet;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
