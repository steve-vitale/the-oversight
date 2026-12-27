'use strict'; // node -r hookspear.js scripts/goals-probe.js : watches only. What Haven's people have in hand, day by day, and what they strike with on the board. JSONL to DOUT.
const path = require('path'), fs = require('fs'), H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame, L = []; let done = false;
H.loadGame = async function () {
  const r = await load.apply(this, arguments), G = r.Game; if (done) return r; done = true;
  const E = globalThis.Scattering.equipment, day = () => ((G.state || {}).scholar || {}).day || 0, def = id => (G.data.items || []).find(i => i.id === id);
  const spearOnly = p => { const e = (p && p.equipped) || {}; if (e.melee || e.weapon || !e.ranged) return false; const d = def(e.ranged.itemId); return !!(d && d.weapon && d.weapon.type === 'melee'); };
  const blows = { spear: 0, other: 0 }, hurt = { spear: 0, other: 0 }; let last = 0, people = 0, spears = 0;
  const hit = G.tbDamage; G.tbDamage = function (k, d, who, src) {
    const m = src && this.tbFighter(src), t = this.tbFighter(k), was = t && t.hp, o = hit.apply(this, arguments);
    if (m && m.kind === 'villager' && m.villagerId && t) { const w = spearOnly(this.vpOf(m.villagerId)) ? 'spear' : 'other'; blows[w]++; hurt[w] += Math.max(0, was - Math.max(0, t.hp)); }
    return o; };
  const end = G.endDay; G.endDay = function () { const o = end.apply(this, arguments); const d = day(); if (d !== last) { last = d; for (const id of ((this.state.village || {}).roster || [])) { if (id === this.villagerId) continue; people++; if (spearOnly(this.vpOf(id))) spears++; } } return o; };
  process.on('exit', () => { try { fs.writeFileSync(process.env.DOUT, JSON.stringify({ blows, hurt, personDays: people, spearDays: spears }) + '\n'); } catch (e) { console.error('hook ' + e.message); } });
  return r;
};
