#!/usr/bin/env node
// Third Eye weeps when you lie (2026-12-25). The bearer has one lie in the
// game, told to somebody who has come to throw them out: "The System is
// watching." With the eye open that person sees it weep, so the lie does
// nothing even to somebody frightened enough to believe it, and the answer says
// so before the press.
// Usage: node scripts/godpath/test-eye-weeps.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('eye-weeps');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const rnd = Math.random, said = K.captureSays(G);
  // Face an uprising; the first of them is told the lie on roll `z`.
  function lie(z, o) {
    o = o || {};
    G.over = false; G.won = false; G.tbfight = null;
    K.newRun(G);
    const s = G.state.scholar; s.day = 20; s.health = 100; s.kcal = 4000; s.abilities = [];
    G.state.systemArrived = true;
    if (o.eye) { K.openSlots(G, 6); K.giveAbility(G, 'third_eye', { force: true }); }
    if (o.rest) s.giftRest = 1;
    const v = G.state.village; v.trust = Object.assign({}, v.trust);
    G.justiceState().stage = 4; G.startVillageUprising('test');
    const f = G.tbfight, h = f.fighters.find(x => x.kind === 'hostile');
    if (h.villagerId) G.npcNeeds(h.villagerId).fear = o.calm ? 0 : 80; // a lie reaches the frightened (tbTalkRead), and no roll is left in it
    f.turnIdx = f.order.indexOf('p'); G.tbFighter('p').acted = false;
    const label = (G.tbTalkTactics().find(t => t.id === 'lie') || {}).label || '';
    const after = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => {};
    said.length = 0; Math.random = () => z;
    let ok; try { ok = G.tbPlayerTalk(h.key, o.tactic || 'lie'); } finally { Math.random = rnd; G.tbAfterPlayerAction = after; }
    return { ok, stun: h.talkStun || 0, wept: said.some(l => /eye in your forehead is crying/.test(l)), label, acted: G.tbFighter('p').acted };
  }
  const plain = lie(0.01);
  T.ok('control: without the eye the lie can land', plain.ok && plain.stun === 1 && !plain.wept, JSON.stringify(plain));
  T.ok('control: and its answer says nothing of an eye', !/weep/.test(plain.label));
  T.ok('control: somebody unafraid is not moved by it, eye or no eye', lie(0.01, { calm: true }).stun === 0);
  const eye = lie(0.01, { eye: true });
  T.ok('with it the same lie is seen through', eye.ok && eye.stun === 0 && eye.wept, JSON.stringify(eye));
  T.ok('it still cost the turn', eye.acted);
  T.ok('the answer said so beforehand', /weep/.test(eye.label), eye.label);
  T.ok('no roll in it: the unluckiest and the luckiest draw end alike', lie(0.99, { eye: true }).stun === 0 && lie(0, { eye: true }).stun === 0);
  T.ok('begging is no lie: the eye stays dry', !lie(0.01, { eye: true, tactic: 'beg' }).wept);
  const r = lie(0.01, { eye: true, rest: true });
  T.ok('on a hungry day the eye is shut, and dry', r.stun === 1 && !r.wept && !/weep/.test(r.label), JSON.stringify(r));
  T.done();
})();
