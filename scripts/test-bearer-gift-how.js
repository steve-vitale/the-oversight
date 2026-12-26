#!/usr/bin/env node
// test-bearer-gift-how.js: the bearer's gift keeps what it was used for, as
// a villager's record does (villager-magic.js noteGiftHow, practiceGift's
// rec.how; lead 2026-12-26: villagers and players are treated the same).
//   - a lesson's kind lands on the bearer's gift and on a villager's alike
//   - a pressed use is a strike, or a guard when one of ours is down to half,
//     for the bearer as for a villager
'use strict';
const K = require('./godpath/lib.js');

(async () => {
  const T = K.reporter('bearer-gift-how');
  const G = await K.load({ seed: 77661 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const GIFT = 'beast_calm', PRESS = 'rage';
  K.giveAbility(G, GIFT, { force: true }); K.giveAbility(G, PRESS, { force: true });
  const mine = id => s.abilities.find(a => a && a.id === id);
  const vid = v.roster.find(i => i !== G.villagerId);
  v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[vid] = [GIFT, PRESS];
  const theirs = id => (((v.npcGifts || {})[vid] || {})[id]) || {};

  T.section('a lesson');
  G.giftLesson('player', GIFT, 'herd', 'food');
  G.giftLesson(vid, GIFT, 'herd', 'food');
  T.ok('the bearer\'s gift keeps the lesson\'s kind', (mine(GIFT).how || {}).food === 1, JSON.stringify(mine(GIFT).how));
  T.ok('...the same tally a villager\'s record keeps', JSON.stringify(mine(GIFT).how) === JSON.stringify(theirs(GIFT).how), `${JSON.stringify(mine(GIFT).how)} / ${JSON.stringify(theirs(GIFT).how)}`);

  T.section('a pressed use');
  G.tbfight = null;
  G.gainAbilityXP(PRESS, 1); G.practiceGift(vid, PRESS, 1);
  T.ok('out of a fight a use is a strike, the bearer\'s and a villager\'s', (mine(PRESS).how || {}).strike === 1 && (theirs(PRESS).how || {}).strike === 1, `${JSON.stringify(mine(PRESS).how)} / ${JSON.stringify(theirs(PRESS).how)}`);
  // a fight where one of ours is down to half
  G.tbfight = { over: false, fighters: [
    { key: 'p', kind: 'player', hp: 80, maxHp: 100, alive: true },
    { key: 'v_0', kind: 'villager', villagerId: vid, hp: 30, maxHp: 100, alive: true },
    { key: 'm_0', kind: 'monster', hp: 40, maxHp: 40, alive: true },
  ] };
  T.ok('in that fight the bearer\'s use is a guard, as a villager\'s is', G.giftUseKind('player', PRESS) === 'guard' && G.giftUseKind(vid, PRESS) === 'guard', `${G.giftUseKind('player', PRESS)} / ${G.giftUseKind(vid, PRESS)}`);
  G.gainAbilityXP(PRESS, 1); G.practiceGift(vid, PRESS, 1);
  T.ok('...and the gift keeps it, the same for both', (mine(PRESS).how || {}).guard === 1 && (theirs(PRESS).how || {}).guard === 1);
  G.tbfight.fighters[1].hp = 90;
  T.ok('control: nobody of ours at half, a strike', G.giftUseKind('player', PRESS) === 'strike' && G.giftUseKind(vid, PRESS) === 'strike');
  G.tbfight = null;
  T.ok('control: a gift the bearer does not hold keeps nothing', (() => { G.gainAbilityXP('no_such_gift', 1); return !s.abilities.some(a => a && a.id === 'no_such_gift'); })());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
