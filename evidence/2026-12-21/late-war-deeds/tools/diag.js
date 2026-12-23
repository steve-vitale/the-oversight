// diag: muster episodes (start/end/how) in a goals-probe run
const path = require('path'); const ROOT = process.env.ROOT; const H = require(path.join(ROOT, 'scripts/sim-harness.js'));
const lg = H.loadGame; const ev = [];
H.loadGame = async function () { const r = await lg.apply(this, arguments); const G = r.Game;
  const d = () => G.state.scholar.day;
  const mc = G.shelterMusterCheck; G.shelterMusterCheck = function () { const was = !!(G.state.village||{}).shelterMustered; const inside = was ? G.shelteredVillagers().length : 0; const out = Object.keys((G.state.village||{}).musterOut||{}).length; const res = mc.apply(this, arguments); const now = !!(G.state.village||{}).shelterMustered; if (was !== now) ev.push([d(), now ? 'start' : 'allclear', inside, out, JSON.stringify((G.state.village||{}).shelterMustered||null)]); return res; };
  const sd = G.shelterStandDown; G.shelterStandDown = function () { ev.push([d(), 'standdown']); return sd.apply(this, arguments); };
  const rc = G.resolveAidCrisis; G.resolveAidCrisis = function (how) { const c = G.aidCrisis(); ev.push([d(), 'resolve:' + how, c && c.wave, c && (c.helpAtDoor||[]).length]); return rc.apply(this, arguments); };
  return r; };
const GP = require(path.join(ROOT, 'scripts/goals-probe.js'));
(async () => { const o = await GP.probe({ seed: +process.env.SEED, policyName: process.env.POLICY, days: +process.env.DAYS, arm: 'none' });
  console.log(JSON.stringify(ev)); console.log('over', o.over, o.day); })();
