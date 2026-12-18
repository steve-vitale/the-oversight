// Fight attribution for broken-build #7: who deals and takes the damage in the bearer's fights.
// Usage: ROOT=<tree> SEED= DAYS= PLAN=<json> OUT= node fightattr.js
const ROOT = process.env.ROOT || require('path').join(__dirname, '..', '..', '..');
const H = require(ROOT + '/scripts/sim-harness.js');
const A = { fights: 0, withAllies: 0, pDealt: 0, aDealt: 0, otherDealt: 0, pTaken: 0, aTaken: 0, pStrikes: 0, pStrikeDmg: 0, abil: 0, abilInFight: {}, firstStrike: 0, results: {}, byAllies: {}, monsterTargets: { p: 0, ally: 0 } };
let cur = null;
const lo = H.loadGame;
H.loadGame = async function (o) {
  const r = await lo.apply(this, arguments);
  const G = r.Game;
  const sc = G.startCombat;
  G.startCombat = function (id, opts) {
    const x = sc.apply(this, arguments);
    try { if (this.tbfight && !this.tbfight.over && !cur) { const al = this.tbfight.fighters.filter(f => f.kind === 'villager').length; cur = { al, pD: 0, aD: 0, pT: 0, aT: 0, st: 0, unaware: !!(opts && opts.unaware) }; A.fights++; if (al) A.withAllies++; if (cur.unaware) A.firstStrike++; } } catch (e) { A.errors = (A.errors || 0) + 1; console.warn("[fightattr]", e && e.message); }
    return x;
  };
  const te = G.tbEnd;
  G.tbEnd = function (res) {
    try { if (cur) { A.results[res] = (A.results[res] || 0) + 1; const k = cur.al === 0 ? 'solo' : cur.al <= 2 ? '1-2' : '3+'; const b = A.byAllies[k] = A.byAllies[k] || { n: 0, pD: 0, aD: 0, pT: 0, aT: 0, won: 0 }; b.n++; b.pD += cur.pD; b.aD += cur.aD; b.pT += cur.pT; b.aT += cur.aT; if (res === 'won') b.won++; cur = null; } } catch (e) { A.errors = (A.errors || 0) + 1; console.warn("[fightattr]", e && e.message); }
    return te.apply(this, arguments);
  };
  const td = G.tbDamage;
  G.tbDamage = function (key, dmg, label, src) {
    const t = this.tbFighter ? this.tbFighter(key) : null;
    const b = t ? t.hp || 0 : 0;
    const r = td.apply(this, arguments);
    try {
      const d = t ? Math.max(0, b - Math.max(0, t.hp || 0)) : 0;
      const s = src && this.tbFighter ? this.tbFighter(src) : null;
      const srcP = src === 'p' || src === 'player' || /^your /.test(String(label || '')) || label === 'you';
      if (t && (t.kind === 'monster' || t.kind === 'hostile')) {
        if (srcP) { A.pDealt += d; if (cur) cur.pD += d; }
        else if (s && s.kind === 'villager') { A.aDealt += d; if (cur) cur.aD += d; }
        else A.otherDealt += d;
      } else if (t && (key === 'p' || t.kind === 'player')) { A.pTaken += d; if (cur) cur.pT += d; if (s && (s.kind === 'monster' || s.kind === 'hostile')) A.monsterTargets.p++; }
      else if (t && t.kind === 'villager') { A.aTaken += d; if (cur) cur.aT += d; if (s && (s.kind === 'monster' || s.kind === 'hostile')) A.monsterTargets.ally++; }
    } catch (e) { A.errors = (A.errors || 0) + 1; console.warn("[fightattr]", e && e.message); }
    return r;
  };
  const ps = G.tbPlayerStrike;
  G.tbPlayerStrike = function () { if (cur) A.pStrikes++; return ps.apply(this, arguments); };
  const ua = G.useAbility;
  G.useAbility = function (id, act) { const r = ua.apply(this, arguments); if (r && this.tbfight && !this.tbfight.over) { A.abil++; const k = id + '.' + act; A.abilInFight[k] = (A.abilInFight[k] || 0) + 1; } return r; };
  return r;
};
const { probe } = require(ROOT + '/scripts/buildseek-probe.js');
(async () => {
  const seed = Number(process.env.SEED), days = Number(process.env.DAYS || 45);
  if ((seed >= 5001 && seed <= 5016) || (seed >= 50101 && seed <= 50164)) process.exit(2);
  const plan = process.env.PLAN ? JSON.parse(process.env.PLAN) : null;
  const out = await probe({ seed, days, plan });
  require('fs').writeFileSync(process.env.OUT, JSON.stringify({ seed, plan: out.planId, cls: out.class, abilities: out.abilities, fights: out.fights, A }));
  console.log('ok', seed, out.planId);
})().catch(e => { console.error(e); process.exit(1); });
