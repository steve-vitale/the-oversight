// Fight-hurt probe: one seeded playloop (or capable) run, varied landing,
// per player fight: kind, how it began, who stood with you, what the
// monsters hit, HP the player lost. ROOT=<tree> node fprobe.js <policy> <seed> <days> <out>
'use strict';
const fs = require('fs');
const R = (process.env.ROOT || 'C:/ow/w7') + '/scripts/';
const { loadGame, setupGame, quietLog, runDays } = require(R + 'sim-harness.js');
const [pol, seedS, daysS, out] = process.argv.slice(2);
const seed = Number(seedS), days = Number(daysS || 45);
const warn = (w, e) => console.warn('[fprobe] ' + w + ': ' + (e && e.message || e));
(async () => {
  const { Game: G, manifest } = await loadGame({ seed, landing: 'varied', fullTelemetry: false });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const S = () => G.state.scholar || {};
  const F = []; let cur = null; let ctxRef = null; let lastCtx = {};
  const offFight = []; // player HP lost outside a turn-based fight
  const day = () => S().day || 0;
  const callers = () => String(new Error().stack).split('\n').slice(3, 12).map(l => { const m = l.match(/at (?:Object\.|Game\.)?([\w$.<>]+)/); return m ? m[1] : '?'; }).filter(n => !/^(apply|call|Promise|new|\?|<anonymous>|wrapped|o)$/.test(n)).slice(0, 5).join('<');
  const numCtx = () => { const o = {}; if (ctxRef) for (const [k, v] of Object.entries(ctxRef)) if (typeof v === 'number') o[k] = v; return o; };
  const wrap = (name, fn) => { const o = G[name]; if (typeof o !== 'function') return; G[name] = function (...a) { return fn.call(this, o, a); }; };
  wrap('startCombat', function (o, a) {
    const pre = { hp: S().health || 0, atHaven: (() => { try { return !!this.playerAtHaven(); } catch (e) { return null; } })(), pending: !!this.pendingEncounter, pendingId: this.pendingMonsterId || null, raidDef: !!this.state.pendingRaidDefense, arena: !!this.state.arenaContest, safe: (() => { try { return !!this.isSafeTile(this.map.px, this.map.py); } catch (e) { return null; } })(), by: callers() };
    const before = this.tbfight;
    const r = o.apply(this, a);
    const f = this.tbfight;
    if (f && f !== before) {
      const now = numCtx(); const dc = {}; for (const [k, v] of Object.entries(now)) if (v !== (lastCtx[k] || 0) && /strike|standoff|ambush|raid|face|fight|caught|engage|hunt|chase|flee|run|escape|avoid|leave/i.test(k)) dc[k] = v - (lastCtx[k] || 0);
      const mons = f.fighters.filter(x => (x.kind === 'monster' || x.kind === 'hostile') && x.alive);
      const allies = f.fighters.filter(x => x.key !== 'p' && x.kind !== 'monster' && x.kind !== 'hostile' && x.alive);
      const mid = String(a[0] && (a[0].id || a[0]) || this.pendingMonsterId || '?');
      const md = (this.data.monsters || []).find(m => m.id === (mons[0] && mons[0].mid || mid)) || {};
      cur = { d: day(), mid: (mons[0] && (mons[0].mid || mons[0].id)) || mid, wave: md.wave || null, pack: mons.length, mhp: mons.reduce((t, m) => t + (m.hp || 0), 0), mdmg: md.damage || md.dmg || null, allies: allies.length, allyKinds: allies.map(x => x.kind).join(','), php: pre.hp, pmax: S().maxHealth || null, ...pre, dctx: dc, opener: f.firstStrike || f.opener || f.ambush || null,
        toP: 0, hitsP: 0, zeroHitsP: 0, toAllies: 0, hitsAllies: 0, dealtP: 0, dealtAllies: 0, mTurns: 0, loomSkips: 0, abil: {}, rounds: 0 };
      F.push(cur);
    }
    return r;
  });
  wrap('tbDamage', function (o, a) {
    const t = this.tbFighter ? this.tbFighter(a[0]) : null; const before = t ? (t.hp || 0) : 0;
    const r = o.apply(this, a);
    try {
      if (cur && t) {
        const d = Math.max(0, before - Math.max(0, t.hp || 0));
        const src = a[3]; const sf = src ? this.tbFighter(src) : null;
        const fromMon = sf ? (sf.kind === 'monster' || sf.kind === 'hostile') : !(src === 'p' || /^your |^you$/.test(String(a[2] || '')));
        if (t.key === 'p' || t.kind === 'player') { if (fromMon) { cur.toP += d; cur.hitsP++; if (d === 0) cur.zeroHitsP++; } }
        else if (t.kind === 'monster' || t.kind === 'hostile') { if (src === 'p' || (sf && sf.key === 'p')) cur.dealtP += d; else cur.dealtAllies += d; }
        else if (fromMon) { cur.toAllies += d; cur.hitsAllies++; }
      }
    } catch (e) { warn('tbDamage', e); }
    return r;
  });
  wrap('tbMonsterTurn', function (o, a) { if (cur) { cur.mTurns++; if (a[0] && a[0].loomHesitate) cur.loomSkips++; } return o.apply(this, a); });
  wrap('useAbility', function (o, a) { if (cur && this.tbfight && !this.tbfight.over) { const k = String(a[0] && (a[0].id || a[0]) || '?') + (a[1] && typeof a[1] === 'string' ? '.' + a[1] : ''); cur.abil[k] = (cur.abil[k] || 0) + 1; } return o.apply(this, a); });
  wrap('addHealth', function (o, a) {
    const b = S().health || 0; const r = o.apply(this, a);
    try { const lost = b - (S().health || 0); if (lost > 0 && !(this.tbfight && !this.tbfight.over)) offFight.push([day(), Math.round(lost), (a[1] && a[1].scene) || null, callers().split('<').slice(0, 3).join('<')]); } catch (e) { warn('addHealth', e); }
    return r;
  });
  const tele = G.tele;
  G.tele = function (type, data) {
    const r = tele.apply(this, arguments);
    try { if (type === 'combat_end' && cur) { cur.result = data && data.result; cur.hpEnd = S().health || 0; cur.lost = Math.max(0, cur.php - cur.hpEnd); cur.rounds = (this.tbfight && this.tbfight.round) || null; cur = null; lastCtx = numCtx(); } } catch (e) { warn('tele', e); }
    return r;
  };
  const m = require(R + 'policies/' + pol + '.js'); const base = m[pol] || m;
  const policy = Object.assign({}, base, { setup(Gm, c) { ctxRef = c; const r = base.setup ? base.setup.call(base, Gm, c) : undefined; lastCtx = numCtx(); return r; } });
  const t0 = Date.now();
  await quietLog(() => runDays(G, policy, { days, manifest }));
  const ctxNums = numCtx();
  const outObj = { root: process.env.ROOT, pol, seed, days, day: day(), region: G.state.region, over: !!G.over, playerDead: !!(G.over && !G.state.won && (S().health || 0) <= 0), fights: F, offFight, ctx: Object.fromEntries(Object.entries(ctxNums).filter(([k]) => /strike|standoff|ambush|raid|face|fight|caught|engage|hunt|chase|flee|run|escape|avoid|leave|kind/i.test(k))), ms: Date.now() - t0 };
  fs.writeFileSync(out, JSON.stringify(outObj));
  console.log('ok', pol, seed, outObj.day, F.length, 'fights', F.reduce((t, f) => t + (f.lost || 0), 0), 'hp lost');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
