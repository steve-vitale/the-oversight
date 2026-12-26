// w9 scratch: lair-row count hook. Records into OUT + '.lr': days on which the explore
// ways listed a den last seen taken (spotIdle), days on which that changed their order
// (against the same call with the sighting hidden), and every journey the bot started.
'use strict';
const fs = require('fs'), path = require('path');
const H = require(path.join(process.env.TREE, 'scripts', 'sim-harness.js'));
let G = null; const idleDays = new Set(), changedDays = new Set(), starts = []; let inner = false;
const load0 = H.loadGame;
H.loadGame = async function () {
  const r = await load0.apply(this, arguments); G = r.Game;
  const jk = G.journeyKinds;
  G.journeyKinds = function () {
    const ks = jk.apply(this, arguments);
    if (inner) return ks;
    try {
      const ex = (ks || []).find(k => k.id === 'explore');
      if (ex && ex.plans.some(p => p && p.target && p.target.spotIdle)) {
        const day = (G.state.scholar || {}).day; idleDays.add(day);
        const dens = (G.ensureLandmarks ? G.ensureLandmarks() : []).filter(l => l.blockSeen);
        const saved = dens.map(l => l.blockSeen); dens.forEach(l => { delete l.blockSeen; });
        inner = true; let ks2 = null; try { ks2 = jk.apply(this, arguments); } finally { inner = false; dens.forEach((l, i) => { l.blockSeen = saved[i]; }); }
        const ord = k => ((k || []).find(x => x.id === 'explore') || { plans: [] }).plans.map(p => p.target.x + ',' + p.target.y).join(' ');
        if (ord(ks) !== ord(ks2)) changedDays.add(day);
      }
    } catch (e) { console.warn('[lr] kinds', e.message); }
    return ks;
  };
  const js = G.journeyStart;
  G.journeyStart = function (plan) {
    try { const t = (plan && plan.target) || {}; starts.push([(G.state.scholar || {}).day, plan && plan.kind, t.x, t.y]); } catch (e) { console.warn('[lr] start', e.message); }
    return js.apply(this, arguments);
  };
  return r;
};
process.on('exit', () => {
  try { fs.writeFileSync(process.env.OUT + '.lr', JSON.stringify({ seed: +process.env.SEED, policy: process.env.POLICY, arm: process.env.LR_ARM, day: (G && G.state.scholar || {}).day, idleDays: [...idleDays], changedDays: [...changedDays], starts })); } catch (e) { console.warn('[lr] exit', e.message); }
});
