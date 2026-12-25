// Light Fingers before/after count (prepared scene, the bots never use the gift).
// Usage: node lf-count.js <tree> <seed>  -> one JSON line.
// Each of 14 days: the bearer is in Haven's hall with whoever is really there
// (the game's own witnesses), a cooked ham is put in the pantry, and the gift
// lifts from it three times (a lift is at most 2 units). Then endDay.
'use strict';
const path = require('path');
const tree = process.argv[2], seed = +process.argv[3];
const K = require(path.join(tree, 'scripts', 'godpath', 'lib.js'));
(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  K.giveAbility(G, 'thief');
  const s = G.state.scholar, v = G.state.village;
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const out = { tree: path.basename(tree), seed, lifts: 0, caught: 0, unseen: 0, within: 0, other: 0, trustLost: 0, withWitness: 0 };
  const hav = G.havenNodeXY();
  for (let d = 0; d < 14 && !G.over; d++) {
    G.map.px = hav.x; G.map.py = hav.y;
    v.pantry.push({ name: 'Cured Ham', kcalEach: 1500, units: 6, kg: 0.5, foodState: 'cooked', edible: true });
    for (let i = 0; i < 3; i++) {
      const n0 = said.length, t0 = (v.trust || {})[s.villagerId];
      let w = []; try { w = G.witnesses ? G.witnesses() : []; } catch (e) { console.warn('witnesses', e.message); }
      if (w.length) out.withWitness++;
      try { G.useAbility('thief', 'steal_pantry'); } catch (e) { console.warn('lift', e.message); }
      out.lifts++;
      const t = said.slice(n0).join(' | ');
      if (/Caught red-handed|A hand closes/.test(t)) out.caught++;
      else if (/No one sees|Nobody saw/.test(t)) out.unseen++;
      else if (/Within your share/.test(t)) out.within++;
      else out.other++;
      const t1 = (v.trust || {})[s.villagerId];
      if (t0 != null && t1 != null && t1 < t0) out.trustLost += t0 - t1;
    }
    try { G.endDay(); } catch (e) { console.warn('endDay', e.message); }
  }
  process.stdout.write(JSON.stringify(out) + '\n');
})();
