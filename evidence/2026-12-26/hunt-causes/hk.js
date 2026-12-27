// hunt kill rates by species (agent tool, read-only): strikes, kills and hunted kcal per species, apex predators apart.
const path = require('path'); const ROOT = process.argv[2];
const H = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async () => {
  const seed = +process.env.SEED, pol = process.env.POLICY, days = +(process.env.DAYS || 125);
  const { Game: G } = await H.loadGame({ seed });
  await H.quietLog(() => H.setupGame(G, 'Columbus, Ohio'));
  const C = { strikes: {}, kills: {}, kcal: { apex: 0, prey: 0 }, apexKills: 0, villagerApex: 0 };
  // A kill is a carcass landed (an animal that left also clears s.animal).
  let landed = 0; const lk = G.landKill; G.landKill = function () { landed++; return lk.apply(this, arguments); };
  const ha = G.huntAnimal;
  G.huntAnimal = function () {
    const a = this.state.scholar.animal; const id = a && a.id; const l0 = landed;
    const r = ha.apply(this, arguments);
    if (id && r !== null) {
      C.strikes[id] = (C.strikes[id] || 0) + 1;
      if (landed > l0) {
        const def = (this.data.animals || []).find(x => x.id === id) || {};
        const apex = !!(this.isRegionPredator && this.isRegionPredator(id));
        C.kills[id] = (C.kills[id] || 0) + 1;
        C.kcal[apex ? 'apex' : 'prey'] += def.calories || 0; if (apex) C.apexKills++;
      }
    }
    return r;
  };
  // Every carcass made (player, traps, nets, fishing, villagers on the same path): kcal by apex predator or other prey, and how.
  C.carcass = {};
  const fc = G.foodCarcass;
  G.foodCarcass = function (animal, kcal, day, how) {
    try { const apex = !!(animal && this.isRegionPredator && this.isRegionPredator(animal.id)); const k = (apex ? 'apex:' : 'prey:') + (how || '?'); C.carcass[k] = C.carcass[k] || { n: 0, kcal: 0 }; C.carcass[k].n++; C.carcass[k].kcal += kcal || 0; } catch (e) { console.error('[hk] carcass', e); }
    return fc.apply(this, arguments);
  };
  const pmod = require(path.join(ROOT, 'scripts/policies', pol + '.js'));
  await H.quietLog(() => H.runDays(G, pmod[pol] || pmod, { days }));
  C.day = G.state.scholar.day;
  console.log(JSON.stringify({ seed, pol, C }));
})().catch(e => { console.error(e); process.exit(1); });
