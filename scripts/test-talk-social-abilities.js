#!/usr/bin/env node
// test-talk-social-abilities.js — a character's social abilities reach the
// play loop's conversation (ledger C15 "Every action context (explore, camp,
// social, field) is reachable from the play loop"; abilityActions). The
// classic ability bar listed a holder's social actions (fear_aura's menace,
// intimidating_presence's end-it-before, mediate, make friends, the dare)
// and aimed them at whom you were talking with. The play loop's talk lists
// them with the replies (havenLife havenTalkState via socialAbilityChoices)
// and presses them through useAbility at that person.
//
//   node scripts/test-talk-social-abilities.js
//   node scripts/test-talk-social-abilities.js --control   # the talk drops them: must fail
'use strict';
const K = require('./godpath/lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('talk-social-abilities' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 9104 });
  if (CONTROL) Game.socialAbilityChoices = function () { return []; };
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  s.abilities = (s.abilities || []).concat(['fear_aura', 'intimidating_presence']);
  s.kcal = 3000;
  const vid = (v.roster || []).find(id => id !== Game.villagerId);
  v.trust = v.trust || {}; v.trust[vid] = 60;
  T.ok('nothing is offered with nobody to talk to', Game.socialAbilityChoices(vid).length === 0);
  const t = Game.havenTalk(vid);
  T.ok('a talk is open in the play loop', t.ok && Game.havenTalkState(vid).active);
  const bar = (Game.activatableAbilities() || []).filter(a => a.context === 'social' && a.available).map(a => 'ability:' + a.id).sort();
  const talk = (Game.havenTalkState(vid).choices || []).filter(c => /^ability:/.test(c.id)).map(c => c.id).sort();
  T.ok('every social action the classic bar offers now is in the talk', bar.length >= 2 && JSON.stringify(bar) === JSON.stringify(talk), { bar, talk });
  const ids = (Game.havenTalkState(vid).choices || []).map(c => c.id);
  const lv = ids.indexOf('leave');
  T.ok('they come before leaving', lv < 0 || ids.findIndex(i => /^ability:/.test(i)) < lv, ids);
  const lines = K.captureSays(Game), kc0 = s.kcal;
  const r = Game.havenTalkReply(vid, 'ability:fear_aura.menace');
  lines.restore();
  T.ok('pressed, it runs through useAbility: the game says so and the food is paid', r.ok && lines.some(l => /Menace/.test(l)) && s.kcal < kc0, { r, lines, kc0, kcal: s.kcal });
  const r2 = Game.havenTalkReply(vid, 'ability:not_held.thing');
  T.ok('an ability not offered is refused', !r2.ok);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
