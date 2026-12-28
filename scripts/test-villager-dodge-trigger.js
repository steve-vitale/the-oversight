#!/usr/bin/env node
// test-villager-dodge-trigger.js: a villager who slips a blow raises onDodge,
// once, as the bearer's dodge does (2026-12-28, C15; evidence/2026-12-28/
// c15-offers section 3). Before this, godpath.js absorbVillagerHit returned 0
// on a villager's dodge and raised nothing, so slipstream (an onDodge
// synergy) could never fire for a villager who held it.
// Real fight (fight-fixture meet with one of Haven beside the bearer): the
// villager fighter holds adrenaline_surge (dodge chance) and slipstream; the
// dodge roll and Prophecy's are forced by a stubbed Math.random for that one
// call only. Checks: the blow is slipped (0 lands), onDodge is raised exactly
// once per dodge on each of the two dodge exits, slipstream fires once for
// the villager, and a blow that lands raises no onDodge.
// The failing control is the old code (mutant villager-dodge-no-trigger):
// onDodge 0 times, slipstream never fires.
// Usage: node scripts/test-villager-dodge-trigger.js
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' -- ' + d : '')); } };

(async () => {
  const G = await K.load({ seed: 77031 });
  K.newRun(G);
  const S = globalThis.Scattering, T = S.triggers, GP = S.Godpath;
  const mon = F.meet(G, 'gallowdeer', { party: 1, hp: 200 });
  ok(!!(G.tbfight && mon), 'a fight with one of Haven beside the bearer', String(mon && mon.key));
  const vf = G.tbfight && G.tbfight.fighters.find(x => x.kind === 'villager' && x.villagerId && x.alive);
  ok(!!vf, 'a villager fighter is in it');
  if (!vf || !mon) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const v = G.state.village, vid = vf.villagerId;
  v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[vid] = ['adrenaline_surge', 'prophecy'];
  v.npcSynergies = v.npcSynergies || {}; v.npcSynergies[vid] = ['slipstream'];
  let dodges = 0;
  T.on('onDodge', (g, ctx) => { if (ctx.actorId === vid) dodges++; });
  const fired = () => (T.stats.fired || {}).slipstream || 0;
  const withRandom = (val, fn) => { const r = Math.random; Math.random = () => val; try { return fn(); } finally { Math.random = r; } };

  // 1. The dodge roll (adrenaline_surge's chance): forced to slip.
  let f0 = fired(); dodges = 0;
  const got = withRandom(0, () => GP.absorbVillagerHit(G, vf, 12, mon.key));
  ok(got === 0, 'the blow is slipped: nothing lands', String(got));
  ok(dodges === 1, 'onDodge raised exactly once for the dodge', String(dodges));
  ok(fired() - f0 === 1, 'slipstream fires for the villager who holds it', String(fired() - f0));

  // 2. Prophecy's dodge while Foresight runs: the other exit, once.
  vf._foresightUntil = (G.tbfight.round || 1) + 1;
  dodges = 0; f0 = fired();
  const got2 = withRandom(0, () => GP.absorbVillagerHit(G, vf, 12, mon.key));
  ok(got2 === 0 && dodges === 1, 'Prophecy\'s dodge raises onDodge exactly once', `landed ${got2}, raised ${dodges}`);
  ok(fired() - f0 <= 1, 'never twice for one dodge', String(fired() - f0));
  delete vf._foresightUntil;

  // 3. A blow that lands raises no onDodge.
  dodges = 0;
  const got3 = withRandom(0.99, () => GP.absorbVillagerHit(G, vf, 12, mon.key));
  ok(got3 > 0 && dodges === 0, 'a blow that lands raises no onDodge', `landed ${got3}, raised ${dodges}`);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
