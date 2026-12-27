'use strict'; // -r hook7.js -r hookown.js : watches only. What both sides had at each raid answered, and who brought or took what. JSONL to DOWN.
const path = require('path'), fs = require('fs'), H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame, L = []; let done = false;
H.loadGame = async function () {
  const r = await load.apply(this, arguments), G = r.Game; if (done) return r; done = true;
  const E = globalThis.Scattering.equipment, day = () => ((G.state || {}).scholar || {}).day || 0, mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0), stop = a => mean(a.map(x => G.armorReduction(x, 0)));
  const ours = ids => { const p = ids.map(id => G.vpOf(id)).filter(Boolean); return { n: p.length, bonus: +mean(p.map(x => E.weaponBonusOf(x, G.data.items))).toFixed(2), bare: p.filter(x => !E.weaponBonusOf(x, G.data.items)).length, stops: +stop(p.map(x => E.armorOf(x, G.data.items))).toFixed(3) }; };
  const settle = G._raidSettle; let at = null;
  G._raidSettle = function (pr, v, foes, t) { const o = settle.apply(this, arguments); if (at) { L.push(Object.assign(at, { said: o, dead: t.dead.length, wounded: t.wounded.length, fled: t.fled.length, theirDead: t.theirDead })); at = null; } return o; };
  const an = G.answerRaidDefense;
  G.answerRaidDefense = function (how) {
    const pr = this.state.pendingRaidDefense; if (!pr) return an.apply(this, arguments);
    const v = this._otherVillage(pr.villageId), foes = this._raidFoes(pr, v), th = foes.map(x => (this.raiderGear ? this.raiderGear(v, x) : { bonus: 0, armor: 0 })), ids = [...new Set(this._musterAway(4, 'defense').concat(this.travelingWith()))];
    const before = ours(ids), wood = (this.state.village || {}).wood || 0; at = { day: day(), theirs: foes.length, them: { bonus: +mean(th.map(x => x.bonus)).toFixed(2), bare: th.filter(x => !x.bonus).length, stops: +stop(th.map(x => x.armor)).toFixed(3) }, before };
    const o = an.apply(this, arguments); const rec = at || L[L.length - 1]; if (rec && rec.before === before) { rec.out = ours(ids.filter(id => this.vpOf(id) && !this.vpOf(id).dead)); rec.wood = wood - ((this.state.village || {}).wood || 0); }
    if (at && !(this.tbfight && !this.tbfight.over && this.tbfight.raid)) at = null; // no fight came of it
    return o; };
  for (const k of ['bringTheirThings', 'raidDeadThings']) { const f = G[k]; if (f) G[k] = function () { const o = f.apply(this, arguments); if (o) L.push({ day: day(), [k]: Number(o) }); return o; }; }
  process.on('exit', () => { try { fs.writeFileSync(process.env.DOWN, L.map(x => JSON.stringify(x)).join('\n') + '\n'); } catch (e) { console.error('hook ' + e.message); } });
  return r;
};
