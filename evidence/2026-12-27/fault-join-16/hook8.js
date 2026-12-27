'use strict';
// node -r hook8.js scripts/goals-probe.js: watches only. The day each crisis the Table counts is
// first met, and every fight with the four beasts the join changes. JSON to DOUT.
const path = require('path'), fs = require('fs'), H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame; let done = false;
const FOUR = ['timeslot', 'influencer', 'audit', 'strike'];
H.loadGame = async function () {
  const r = await load.apply(this, arguments), G = r.Game; if (done) return r; done = true;
  const L = [], day = () => ((G.state || {}).scholar || {}).day || 0;
  const fc = G.fireCrisis; G.fireCrisis = function (k) { const was = !!((this.progState().crises || {})[k]), o = fc.apply(this, arguments); if (!was && (this.progState().crises || {})[k]) L.push({ crisis: k, day: day() }); return o; };
  const te = G.tbEnd; G.tbEnd = function (res) {
    const f = this.tbfight, m = f && f.fighters.find(x => x.mdef && FOUR.includes(x.mdef.id)); let e = null;
    if (m && !f.__w) { f.__w = 1; const fans = f.fighters.filter(x => x.fanOf); e = { fight: m.mdef.id, day: day(), end: res, rounds: f.round, you: Math.round((f.fighters[0] || {}).hp), it: m.alive ? (m.fled ? 'left' : 'up') : 'dead', itHp: Math.round(100 * Math.max(0, m.hp) / m.maxHp), friendsDead: f.fighters.filter(x => x.kind === 'villager' && !x.alive).length, friends: f.fighters.filter(x => x.kind === 'villager').length, fans: fans.length, fansDead: fans.filter(x => !x.alive).length, moved: m.tsBumps || 0 }; L.push(e); }
    return te.apply(this, arguments); };
  const spend = G.playerPackSpend; G.playerPackSpend = function (n) { const o = spend.apply(this, arguments), f = this.tbfight; const m = f && !f.over && f.fighters.find(x => x.mdef && FOUR.includes(x.mdef.id)); if (m) L.push({ bill: m.mdef.id, day: day(), kcal: o }); return o; };
  process.on('exit', () => fs.writeFileSync(process.env.DOUT, JSON.stringify({ L, crises: Object.keys((G.progState() || {}).crises || {}), end: day() })));
  return r;
};
