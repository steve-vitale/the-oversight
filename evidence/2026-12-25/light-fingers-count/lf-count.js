// Light Fingers before/after count (prepared scene, the bots never use the gift).
// Usage: node lf-count.js <tree> <seed> [liftsPerDay=3] [alone]  -> one JSON line.
// alone: the bearer stands at the hall's spot farthest from everyone placed there.
// 14 days. Each day the bearer stands inside Haven's hall, at the spot where one
// resident really stands (ensureVillagerPositions, the game's own placing; a
// different resident each day, in roster order), a
// cooked ham is put in the pantry, and the gift lifts from it three times (a lift
// is at most 2 units, 3,000 kcal). The day then turns by its counter only, so the
// day's share resets; no sim day is played (the first version played endDay and
// the bearer, unfed, was dead by day 6, and nobody was ever in the hall).
'use strict';
const path = require('path');
const tree = process.argv[2], seed = +process.argv[3], PER = +(process.argv[4] || 3), ALONE = process.argv[5] === 'alone';
const K = require(path.join(tree, 'scripts', 'godpath', 'lib.js'));
(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  K.giveAbility(G, 'thief');
  const s = G.state.scholar, v = G.state.village;
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const out = { tree: path.basename(tree), seed, perDay: PER, alone: ALONE, lifts: 0, caught: 0, unseen: 0, within: 0, other: 0, trustLost: 0, withEyes: 0, caughtAlone: 0 };
  const hav = G.havenNodeXY();
  G.havenStoresAccess = () => 'inside';
  for (let d = 0; d < 14 && !G.over; d++) {
    G.map.px = hav.x; G.map.py = hav.y;
    try { G.ensureVillagerPositions(); } catch (e) { console.warn('positions', e.message); }
    const ros = (v.roster || []).filter(id => id !== s.villagerId && v.positions && v.positions[id]);
    if (ALONE) { const ps = Object.values(v.positions || {}); let best = null; for (let my = 0; my < 40; my++) for (let mx = 0; mx < 40; mx++) { const dmin = ps.reduce((m, p) => Math.min(m, Math.max(Math.abs(p.mx - mx), Math.abs(p.my - my))), 99); if (!best || dmin > best.d) best = { mx, my, d: dmin }; } if (best) { s.mx = best.mx; s.my = best.my; } }
    else if (ros.length) { const p = v.positions[ros[d % ros.length]]; s.mx = p.mx; s.my = p.my; }
    v.pantry.push({ name: 'Cured Ham', kcalEach: 1500, units: 6, kg: 0.5, foodState: 'cooked', edible: true });
    for (let i = 0; i < PER; i++) {
      const n0 = said.length;
      v.trust = v.trust || {}; v.trust[s.villagerId] = 50; // the same standing before every lift
      s.kcal = Math.max(s.kcal || 0, 2000); // the bearer has eaten (the gift costs food)
      s.inventory = []; // what was lifted is put away (a full pack refuses a lift)
      let eyes = []; try { eyes = G.lightFingersEyes ? G.lightFingersEyes() : (G.witnesses ? (G.witnesses(6) || []) : []); } catch (e) { console.warn('eyes', e.message); }
      if (eyes.length) out.withEyes++;
      try { G.useAbility('thief', 'steal_pantry'); } catch (e) { console.warn('lift', e.message); }
      out.lifts++;
      const t = said.slice(n0).join(' | ');
      const caught = /Caught red-handed|A hand closes/.test(t);
      if (caught) { out.caught++; if (!eyes.length) out.caughtAlone++; }
      else if (/No one sees|Nobody saw/.test(t)) out.unseen++;
      else if (/Within your share/.test(t)) out.within++;
      else { out.other++; if (out.other <= 3) console.error('OTHER', JSON.stringify(t).slice(0, 300)); }
      out.trustLost += Math.max(0, 50 - (v.trust[s.villagerId] == null ? 50 : v.trust[s.villagerId]));
    }
    s.day = (s.day || 0) + 1;
  }
  process.stdout.write(JSON.stringify(out) + '\n');
})();
