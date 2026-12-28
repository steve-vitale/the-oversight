#!/usr/bin/env node
'use strict';
// The Reunion's repetition rule (C40, 2026-12-28). Steve's pick: "On, reset
// by switching to a different act." The game says why ("repetition is the
// uniform it dresses you in"): from the third strike in a row each lands 15%
// softer than the last, and any other act starts the count again. Before,
// the rule was written but never reached the bearer's own strike (which
// comes to tbDamage with no key, only as 'you'), and it counted every strike
// of the fight, with nothing to reset it.
// Each turn is noted the way tbPlayerStrike notes it (modNoteVerb), and the
// blow then lands through the real tbDamage.
// The failing control is the game before: every strike lands whole.
// Usage: node scripts/godpath/test-reunion-repetition.js [seed]
const K = require('./lib'), T = K.reporter('reunion-repetition');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 20261228;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const turn = (m, verb, dmg) => {
    const f = G.tbfight; f.round = (f.round || 1) + 1; f.turnIdx = 0;
    G.modNoteVerb(verb);
    if (!dmg) return null;
    m.hp = m.maxHp = 100000;
    G.tbDamage(m.key, dmg, 'you', null);
    return 100000 - m.hp;
  };
  G.state.scholar.kcal = 1000; // under the overcharge line: the blow lands as dealt
  const m = K.fight(G, 'reunion', { px: 3, py: 4, mx: 4, my: 4 });
  T.ok('a Reunion fight is on', !!m && m.mdef && m.mdef.id === 'reunion');
  const landed = [1, 2, 3, 4, 5].map(() => turn(m, 'strike', 1000));
  const want = [1000, 1000, 850, 723, 614];
  T.ok('strikes in a row land whole, whole, then 15% softer each: ' + want.join(', '), landed.every((x, i) => Math.abs(x - want[i]) <= 1), landed.join(', '));
  turn(m, 'move');
  T.ok('a different act starts it again: the next strike lands whole', Math.abs(turn(m, 'strike', 1000) - 1000) <= 1);
  T.ok('...and the next', Math.abs(turn(m, 'strike', 1000) - 1000) <= 1);
  T.ok('...and the third in a row is softer again', Math.abs(turn(m, 'strike', 1000) - 850) <= 1);
  turn(m, 'shout');
  T.ok('a shout resets it too', Math.abs(turn(m, 'strike', 1000) - 1000) <= 1);
  if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }

  T.section('control: another beast');
  const w = K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 4, my: 4 });
  const wl = [1, 2, 3, 4].map(() => turn(w, 'strike', 50));
  T.ok('a hushwolf takes every strike whole', wl.every(x => Math.abs(x - 50) <= 1), wl.join(', '));
  if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
