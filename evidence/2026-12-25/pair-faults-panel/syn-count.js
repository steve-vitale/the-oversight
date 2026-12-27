// How often a pair's payoff changes a result (agent measurement tool, read-only; v2 adds X K B G R Y L below).
// With/without at the moment of use: every number a pair touches is worked out
// again without that pair, from the same inputs, and the two are compared.
// Nothing here draws from Math.random or the game's streams, sets state that
// outlives the call, or says anything. Paths:
//   M  bearer modifiers (Scattering.modifiers.resolve, source 'synergy:<id>')
//   V  held magic through magicTarget (residents and the bearer), the pair's card removed for the call
//   T  pair triggers fired in a fight (engine/triggers.js tele 'trigger', kind 'synergy')
//   H  code branches that ask hasSynergy(id) and got yes (reached; the branch decides what it changes)
module.exports = function (G) {
  const S = globalThis.Scattering;
  const D = { M: {}, V: {}, T: {}, H: {}, days: { p: {}, v: {} }, errs: 0 };
  const isP = w => w === 'player' || (!!w && w === G.villagerId);
  const chancy = t => /chance|success|catch|find_mult|poison/.test(t);
  const rec = (b, sid, target, r1, r0) => {
    const k = sid + '|' + target, r = b[k] = b[k] || { reach: 0, moved: 0, movedRound: 0, sumAbs: 0, flip: 0 };
    r.reach++; const d = Math.abs(r1 - r0);
    if (d > 1e-9) { r.moved++; r.sumAbs += d; if (Math.round(r1) !== Math.round(r0)) r.movedRound++; if (chancy(target)) r.flip += Math.min(1, d); }
  };
  let inner = 0;
  // M: bearer modifiers.
  const M = S.modifiers, res = M.resolve;
  M.resolve = function (base, target, mods, ctx) {
    const r1 = res.apply(this, arguments);
    if (inner) return r1;
    try {
      const ids = new Set();
      for (const m of mods || []) if (m && typeof m.source === 'string' && m.source.startsWith('synergy:') && (m.target === target || m.target === 'all') && !(m.condition && ctx && !M.checkCondition(m.condition, ctx))) ids.add(m.source.slice(8));
      for (const sid of ids) { inner++; let r0; try { r0 = res.call(this, base, target, mods.filter(m => m.source !== 'synergy:' + sid), ctx); } finally { inner--; } rec(D.M, sid, target, r1, r0); }
    } catch (e) { D.errs++; }
    return r1;
  };
  // V: held magic, for anyone. The person's pair list is swapped for the call and put back.
  const mt = G.magicTarget;
  if (mt) G.magicTarget = function (who, target, base) {
    const r1 = mt.apply(this, arguments);
    if (inner || !who) return r1;
    try {
      const v = G.state.village || {}, own = isP(who) ? G.state.scholar : null;
      const list = own ? (own.activeSynergies || []) : (((v.npcSynergies || {})[who]) || []);
      for (const sid of list.slice()) {
        const without = list.filter(x => x !== sid); let r0;
        inner++;
        try { if (own) own.activeSynergies = without; else v.npcSynergies[who] = without; r0 = mt.apply(this, arguments); }
        finally { if (own) own.activeSynergies = list; else v.npcSynergies[who] = list; inner--; }
        rec(D.V, (own ? 'P:' : 'R:') + sid, target, r1, r0);
      }
    } catch (e) { D.errs++; }
    return r1;
  };
  // T: pair triggers.
  const tele = G.tele;
  G.tele = function (t, d) {
    try { if (t === 'trigger' && d && d.kind === 'synergy') { const k = (isP(d.who) ? 'P:' : 'R:') + d.id + '|' + d.on; D.T[k] = (D.T[k] || 0) + 1; } } catch (e) { D.errs++; }
    return tele ? tele.apply(this, arguments) : undefined;
  };
  // H: branches that asked and got yes, by calling line.
  const hs = G.hasSynergy;
  G.hasSynergy = function (sid) {
    const r = hs.apply(this, arguments);
    if (r && !inner) { try { const st = String(new Error().stack).split('\n')[2] || ''; const m = /([\w.-]+\.js):(\d+)/.exec(st); const k = sid + '|' + (m ? m[1] + ':' + m[2] : '?'); D.H[k] = (D.H[k] || 0) + 1; } catch (e) { D.errs++; } }
    return r;
  };
  // ---- v2 (pair faults, w13 2026-12-25): read-only additions ----
  // X  every trigger fire by kind and id, and the most one id fired in a single fight (a loop shows here)
  // K  monster kills by a status tick, by who the tick credits (bearer / resident / monster / nobody)
  // B  bird strike damage and kills, by who it credits
  // G  deeds credited, bearer and residents apart; growth read at the end
  // R  death refusals a pair made possible: a second in a day (Refuses Death) and a whole return mid-rage (Undying Fury), read from the game's own record in either arm
  // Y  the candidate's own pair_payoff record
  // L  days each leg of every pair was held: bearer, and residents (person-days)
  const X = D.X = { fires: {}, maxPerFight: {} }, KX = D.K = {}, B = D.B = { dmg: {}, kills: {} }, GD = D.G = { deeds: { p: {}, v: {} } }, R = D.R = {}, Y = D.Y = {}, L = D.L = { p: {}, v: {} };
  const cls = k => k == null ? 'none' : (k === 'p' ? 'p' : (() => { try { const f = G.tbfight && (G.tbfight.fighters || []).find(x => x.key === k); return f ? (f.kind === 'villager' ? 'v' : f.kind === 'player' ? 'p' : 'm') : (String(k).startsWith('m_') ? 'm' : 'v'); } catch (e) { return '?'; } })());
  let perFight = new WeakMap();
  const bump = (o, k, n) => { o[k] = (o[k] || 0) + (n == null ? 1 : n); };
  const tele2 = G.tele;
  const sw = {};
  G.tele = function (t, d) {
    try {
      if (t === 'trigger' && d) {
        const k = d.kind + ':' + d.id; bump(X.fires, k);
        const f = G.tbfight || G; let m = perFight.get(f); if (!m) { m = {}; perFight.set(f, m); }
        m[k] = (m[k] || 0) + 1; if (m[k] > (X.maxPerFight[k] || 0)) X.maxPerFight[k] = m[k];
      } else if (t === 'pair_payoff' && d) bump(Y, (isP(d.who) ? 'P:' : 'R:') + d.id + '|' + d.what);
      else if (t === 'godpath_verb' && d && d.ability === 'second_wind' && d.who) {
        const k = d.who + '|' + ((G.state.scholar || {}).day || 0); sw[k] = (sw[k] || 0) + 1;
        if (sw[k] >= 2) { const syn = (((G.state.village || {}).npcSynergies || {})[d.who] || []).includes('refuses_death'); bump(R, 'R:second_wind_again|' + (syn ? 'pair' : 'nopair')); }
      } else if (t === 'godpath_verb' && d && d.ability === 'molt' && d.who) bump(R, 'R:molt');
    } catch (e) { D.errs++; }
    return tele2 ? tele2.apply(this, arguments) : undefined;
  };
  const mcd = G.maybeCheatDeath;
  if (mcd) G.maybeCheatDeath = function () {
    const s = G.state.scholar, before = { d: s.secondWindDay, u: s.secondWindUses, h: s.health, rage: !!(s.rageActive && s.rageActive.rounds > 0), mw: s.moltWeek, mu: s.moltUses };
    const r = mcd.apply(this, arguments);
    try {
      if (r && s.secondWindDay === before.d && (s.secondWindUses || 0) === (before.u || 1) + 1 && before.d === s.day) bump(R, 'P:second_wind_again');
      if (r && s.secondWindDay === s.day && before.rage && s.health > 1 && s.health >= G.maxHealth() && (s.activeSynergies || []).includes('undying_fury')) bump(R, 'P:whole_mid_rage');
      if (r && s.moltWeek === before.mw && (s.moltUses || 0) === (before.mu || 1) + 1) bump(R, 'P:molt_again');
    } catch (e) { D.errs++; }
    return r;
  };
  let inTick = 0;
  const ts = G.tickStatuses;
  if (ts) G.tickStatuses = function (f, scope) { const fo = f && typeof f === 'object'; if (fo) inTick++; try { return ts.apply(this, arguments); } finally { if (fo) inTick--; } };
  const tbd = G.tbDamage;
  if (tbd) G.tbDamage = function (targetKey, dmg, label, sourceKey) {
    let tgt = null, alive = false;
    try { tgt = G.tbfight && (G.tbfight.fighters || []).find(x => x.key === targetKey); alive = !!(tgt && tgt.alive && (tgt.hp || 0) > 0); } catch (e) { D.errs++; }
    const hp0 = tgt ? (tgt.hp || 0) : 0;
    const r = tbd.apply(this, arguments);
    try {
      if (tgt && tgt.kind === 'monster') {
        const died = alive && (!tgt.alive || (tgt.hp || 0) <= 0), c = cls(sourceKey);
        if (inTick && died) bump(KX, c);
        if (label === 'bird strike') { bump(B.dmg, c, Math.max(0, hp0 - (tgt.hp || 0))); if (died) bump(B.kills, c); }
      }
    } catch (e) { D.errs++; }
    return r;
  };
  // W  Walk In: tries and fights ended, bearer and residents apart (read off the game's own lines)
  const W = D.W = { pTry: 0, pEnd: 0, vTry: 0, vEnd: 0 };
  const say0 = G.say;
  G.say = function (m) {
    try {
      const t = String(m);
      if (/^You walk in open-handed/.test(t)) { W.pTry++; if (/They stand down/.test(t)) W.pEnd++; }
      else if (/ walks in open-handed/.test(t)) { W.vTry++; if (/\(Walk In: the fight ends\.\)/.test(t)) W.vEnd++; }
    } catch (e) { D.errs++; }
    return say0.apply(this, arguments);
  };
  const cd = G.creditDeed;
  if (cd) G.creditDeed = function (who, deed) {
    try { bump(GD.deeds[isP(who) ? 'p' : 'v'], String(deed)); } catch (e) { D.errs++; }
    return cd.apply(this, arguments);
  };
  const legsOf = () => { const out = new Set(); for (const y of (G.data.synergies || [])) for (const set of (y.requires_any || [y.requires || []])) for (const l of set) out.add(l); return [...out]; };
  let LEGS = null;
  const holdsP = l => {
    const [kind, k] = String(l).includes(':') ? l.split(':') : ['', l], cx = G.state.codex || {}, s = G.state.scholar;
    if (kind === 'tech') return !!(cx.techniques || {})[k];
    if (kind === 'skill') return !!(cx.skills || {})[k];
    if (kind === 'item') return [...(s.inventory || []), ...Object.values(s.equipped || {})].some(i => i && (i.itemId === k || i.id === k || i === k));
    return (G.ownedAbilityIds ? G.ownedAbilityIds() : []).includes(l);
  };
  const holdsV = (vid, l) => {
    const [kind, k] = String(l).includes(':') ? l.split(':') : ['', l];
    if (kind === 'skill') return !!(G.npcKnowsSkill && G.npcKnowsSkill(vid, k));
    if (kind) return false;
    return !!(G.npcHasAbility && G.npcHasAbility(vid, l));
  };
  const growth = () => {
    const s = G.state.scholar, v = G.state.village || {}, cx = G.state.codex || {};
    const lv = a => (a && a.level) || 1;
    const out = { p: { abilities: (s.abilities || []).length, abilityLevels: (s.abilities || []).reduce((n, a) => n + lv(a), 0), skillLevels: Object.values(cx.skills || {}).reduce((n, k) => n + ((k && k.level) || 0), 0), integration: s.integration || 0 }, v: { people: 0, gifts: 0, giftLevels: 0 } };
    for (const id of v.roster || []) { if (id === G.villagerId) continue; const p = G.getPerson && G.getPerson(id); if (!p || p.dead) continue; out.v.people++; for (const a of (v.npcAbilities || {})[id] || []) { out.v.gifts++; out.v.giftLevels += (G.npcAbilityLevel ? G.npcAbilityLevel(id, (a && a.id) || a) : 1) || 1; } }
    return out;
  };
  return {
    dayEnd() {
      try {
        LEGS = LEGS || legsOf();
        for (const l of LEGS) if (holdsP(l)) bump(L.p, l);
        const v = G.state.village || {};
        for (const id of v.roster || []) { if (id === G.villagerId) continue; const p = G.getPerson && G.getPerson(id); if (!p || p.dead) continue; for (const l of LEGS) if (holdsV(id, l)) bump(L.v, l); }
        GD.end = growth();
      } catch (e) { D.errs++; }
      try {
        for (const s of G.state.scholar.activeSynergies || []) D.days.p[s] = (D.days.p[s] || 0) + 1;
        const v = G.state.village || {};
        for (const id of v.roster || []) { if (id === G.villagerId) continue; const p = G.getPerson && G.getPerson(id); if (!p || p.dead) continue; for (const s of (v.npcSynergies || {})[id] || []) D.days.v[s] = (D.days.v[s] || 0) + 1; }
      } catch (e) { D.errs++; }
    },
    out() { return D; },
  };
};
