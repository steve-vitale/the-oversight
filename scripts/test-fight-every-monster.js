#!/usr/bin/env node
// test-fight-every-monster.js — C11's done-when, as a census: every monster
// the game has (src/data/monsters.json: waves 1-5, the titans and the
// campaign pieces) is played on the place screen's card, never sent to the
// classic grid. Each is met as the fixtures meet it (fight-fixture.js meet;
// meetTitan with its muster for titans and campaign pieces): the fight is in
// place (Game.fightInPlace), its turn comes to you, and the card draws
// choices for it. The bespoke answers themselves are proved per verb by
// test-fight-sig-verbs.js; this proves no monster is left out of the card.
//
//   node scripts/test-fight-every-monster.js
//   node scripts/test-fight-every-monster.js --control   # the card refuses wave 3: must fail
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('fight-every-monster' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 9101 });
  if (CONTROL) { const ip = Game.fightInPlace; Game.fightInPlace = function () { const f = Game.tbfight; return f && f.fighters.some(m => m.kind === 'monster' && (m.mdef || {}).wave === 3) ? false : ip.apply(this, arguments); }; }
  const all = Game.data.monsters || [];
  const big = (md) => !!(md.campaignOnly || (Game.isTitan && Game.isTitan(md.id)));
  const out = [], unmet = [];
  for (let i = 0; i < all.length; i++) {
    const md = all[i];
    let mf = null;
    try { mf = big(md) ? F.meetTitan(Game, md.id, { i, known: (i % 2) === 0 }) : F.meet(Game, md.id, { i, known: (i % 2) === 0 }); }
    catch (e) { unmet.push(md.id + ': ' + e.message); continue; }
    if (!mf || !Game.tbfight || Game.tbfight.over) { unmet.push(md.id + ': no fight'); continue; }
    for (let g = 0; g < 40 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance();
    const inPlace = Game.fightInPlace();
    const v = Game.tbfight && !Game.tbfight.over ? Game.fightChoices() : null;
    out.push({ id: md.id, inPlace, drawn: !!(v && v.mine && v.choices.length), ended: !Game.tbfight || Game.tbfight.over });
  }
  T.ok('every monster in the game is met (' + all.length + ')', unmet.length === 0, unmet.join(' | '));
  const off = out.filter(r => !r.inPlace).map(r => r.id);
  T.ok('every one is played on the place screen\'s card, none on the grid', off.length === 0, off.join(', '));
  const blank = out.filter(r => !r.ended && !r.drawn).map(r => r.id);
  T.ok('on its card, your turn draws choices', blank.length === 0, blank.join(', '));
  T.ok('the census covers waves 1-5, titans and the campaign pieces', [1, 2, 3, 4, 5].every(w => all.some(m => m.wave === w)) && all.some(big));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
