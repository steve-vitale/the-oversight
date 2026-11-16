'use strict';
// THE PHOENIX AS AN END-GAME POWER (Steve 2026-11-16: "it should be not
// quite that quick to get voted out ... The phoenix ability is an end game
// god path right? So the idea is that you are so valuable to the village
// that they would give their life for you"). Proven through the live
// runtime:
// - phoenix_clause is not offered (draft or the Static's pact) before wave 5;
// - only the devoted (trust 90+) volunteer; a willing burn is never judged;
// - an unwilling burn dents each villager's real trust in the bearer (what
//   trustInPlayer averages), not a side number;
// - exile needs two unwilling burns AND the village's real trust under 25.
// Failing control: the same two unwilling burns on a village that already
// distrusts the bearer exile them.
const K = require('./lib'), T = K.reporter('phoenix-standing');

(async () => {
  const G = await K.load({ seed: 20261116, narration: true });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const def = G.data.abilities.find(a => a.id === 'phoenix_clause');

  T.section('end game only');
  const _wave = G.unlockedWave;
  G.unlockedWave = () => 4;
  T.ok('not offerable at wave 4', G.abilityUnlockReady(def) === false);
  G.unlockedWave = () => 5;
  // DESIGN CHANGE ON PURPOSE (Steve 2026-11-16, "the path unlocks a final,
  // partly game breaking ability as you ascend to godhood. Phoenix is one
  // of those abilities."): the card is god-final (unlock.type ascension),
  // never offered at any wave; the Unkillable's ascension brings Phoenix.
  // The minWave gate itself still works for an ordinary card.
  T.ok('god-final: not offerable at wave 5 either (arrives with the Unkillable)', G.abilityUnlockReady(def) === false && def.unlock.type === 'ascension');
  T.ok('the minWave gate still opens an ordinary card from wave 5', G.abilityUnlockReady(Object.assign({}, def, { unlock: { type: 'system_offer', minWave: 5 } })) === true);
  G.unlockedWave = _wave;
  T.ok('the end-game gate is data (abilities.json unlock.minWave 5)', (def.unlock || {}).minWave === 5);
  T.ok('the draft pool reads the gate (godpath.js draftPool)', /abilityUnlockReady/.test(K.readSrc('src/js/godpath.js')));

  const others = () => (v.roster || []).filter(id => id !== G.villagerId && !((G.vpOf(id) || {}).dead));
  const setTrust = (n) => { v.trust = v.trust || {}; for (const id of others()) v.trust[id] = n; };
  const quiet = (fn) => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };

  T.section('who volunteers');
  setTrust(80);
  T.ok('trusted (80) is not devotion: nobody volunteers', G.phoenixVolunteer(others(), G.villagerId) == null);
  const devoted = others()[0];
  v.trust[devoted] = 92;
  T.ok('the devoted (92) volunteer', G.phoenixVolunteer(others(), G.villagerId) === devoted);

  T.section('a willing gift is honoured, never judged');
  s.phoenixUnwilling = 0;
  quiet(() => G.phoenixResolveBurn(true, null, devoted, { willing: true }));
  T.ok('a willing burn adds no unwilling count', (s.phoenixUnwilling | 0) === 0);

  T.section('an unwilling burn costs real standing');
  setTrust(80);
  const before = G.trustInPlayer();
  let victim = others()[0];
  quiet(() => G.phoenixResolveBurn(true, null, victim, {}));
  const after = G.trustInPlayer();
  T.ok('the village\'s trust in the bearer falls', after < before, `before ${before.toFixed(1)} after ${after.toFixed(1)}`);
  T.ok('one unwilling burn counted', (s.phoenixUnwilling | 0) === 1);
  victim = others()[0];
  quiet(() => G.phoenixResolveBurn(true, null, victim, {}));
  T.ok('two unwilling burns in a village that loves you: no exile', !s.exiled && (s.phoenixUnwilling | 0) === 2, `standing ${G.trustInPlayer().toFixed(1)}`);

  T.section('failing control: a village that does not trust you');
  K.newRun(G);
  const s2 = G.state.scholar, v2 = G.state.village;
  v2.trust = v2.trust || {};
  for (const id of (v2.roster || []).filter(id => id !== G.villagerId)) v2.trust[id] = 20;
  for (let i = 0; i < 2; i++) {
    const vic = (v2.roster || []).find(id => id !== G.villagerId && !((G.vpOf(id) || {}).dead));
    quiet(() => G.phoenixResolveBurn(true, null, vic, {}));
  }
  T.ok('two unwilling burns with real trust under 25 exile the bearer', !!s2.exiled && s2.exileHow === 'phoenix', `standing ${G.trustInPlayer().toFixed(1)} exiled ${s2.exiled}`);

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
