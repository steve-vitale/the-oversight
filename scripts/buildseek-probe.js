#!/usr/bin/env node
// buildseek-probe.js: one seeded run of a build plan (policies/buildseek.js),
// one harness in one process (AGENTS.md sim harness rules), with the exploit
// detector (lib/exploit-detector.js) attached. It records what happened in
// the world: the win, the class and godhood, fights (damage dealt and HP
// lost), the food the build needed against the food it made ("does this let
// you skip dinner?"), Haven kept, and the detector's flags.
//
// Env: SEED, DAYS, PLAN (JSON, build-space plan; default REFERENCE), OUT,
// POLICY (playloop | capable: that reference bot instead of a plan)
// (a file outside the repo; stdout when unset). The landing is always the
// varied one (sim-harness: region and start date from the seed); a plan's
// region replaces the seed's region when it is a playable landing.
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
const { runOutcome } = require('./goals-probe.js'); // won is Game.won (state.won is never written)
const BS = require('./lib/build-space');
const XD = require('./lib/exploit-detector');

async function probe({ seed, days, plan }) {
  plan = plan || JSON.parse(JSON.stringify(BS.REFERENCE));
  const { Game: G, manifest } = await loadGame({ seed, landing: 'varied', fullTelemetry: false });
  const warn = (w, e) => console.warn('[buildseek-probe] ' + w + ': ' + (e && e.message || e));
  let regionSet = null;
  if (plan.region) {
    try {
      const pool = (G.playableRegions ? G.playableRegions() : []).filter(r => (r.landingVariants || []).length).map(r => r.id);
      if (pool.includes(plan.region)) { G.debugRegion = plan.region; regionSet = plan.region; }
    } catch (e) { warn('region', e); }
  }
  let occ = null;
  if (plan.occupation) {
    try { occ = await quietLog(() => setupGame(G, 'Columbus, Ohio', null, { occupation: plan.occupation })); }
    catch (e) { warn('occupation', e); occ = { status: 'error' }; }
    if (!occ || occ.status !== 'played') { await quietLog(() => setupGame(G, 'Columbus, Ohio')); }
  } else await quietLog(() => setupGame(G, 'Columbus, Ohio'));

  const S = () => G.state.scholar || {};
  const det = XD.attach(G);
  const M = { dealt: 0, taken: 0, eaten: 0, abilityKcal: 0, made: 0, classDay: null, godDay: null, hpMinDay: null, roster0: 0, rosterMax: 0, pantryMin: Infinity, pantry0: 0 };
  // Damage the player dealt and took, at the fight's own damage call.
  const tbd = G.tbDamage;
  G.tbDamage = function (key, dmg) {
    const t = this.tbFighter ? this.tbFighter(key) : null;
    const before = t ? (t.hp || 0) : 0;
    const r = tbd.apply(this, arguments);
    try {
      const after = t ? (t.hp || 0) : 0, d = Math.max(0, before - Math.max(0, after)); // no overkill (a narrated ending hits for 9999)
      const lab = String(arguments[2] || ''), src = arguments[3];
      if (t && (key === 'p' || t.kind === 'player')) M.taken += d;
      else if (t && t.kind !== 'villager' && (src === 'p' || src === 'player' || lab === 'you' || /^your /.test(lab))) M.dealt += d;
    } catch (e) { warn('tbDamage', e); }
    return r;
  };
  // Where the pantry's food came from, by the name it was stocked under
  // (goals-probe's attribution): a build's engine shows up here.
  M.stock = {};
  const stockP = G.stockPantry;
  G.stockPantry = function (kcal, name) {
    const b = this.pantryKcal ? this.pantryKcal() : 0;
    const r = stockP.apply(this, arguments);
    const got = Math.max(0, (this.pantryKcal ? this.pantryKcal() : 0) - b);
    const k = String(name || '?').replace(/\d+/g, '#').slice(0, 40);
    M.stock[k] = (M.stock[k] || 0) + got;
    return r;
  };
  const eat = G.eat;
  G.eat = function () { const b = S().kcal || 0; const r = eat.apply(this, arguments); M.eaten += Math.max(0, (S().kcal || 0) - b); return r; };
  const ua = G.useAbility;
  G.useAbility = function () { const b = S().kcal || 0; const r = ua.apply(this, arguments); if (r) M.abilityKcal += Math.max(0, b - (S().kcal || 0)); return r; };
  // Food the build made: what its own gathering, hunting and finds put in
  // the pack or the pantry.
  const packFood = () => { let t = 0; for (const i of (S().inventory || [])) if (i && (i.kcalEach || 0) > 0 && i.edible !== false) t += (i.kcalEach || 0) * (i.units == null ? 1 : i.units); return t; };
  for (const fn of ['areaDo', 'fieldDo', 'heldAct', 'landmarkAct', 'placeSkillDo', 'fieldStoreDo', 'gardenDo']) {
    const o = G[fn];
    if (typeof o !== 'function') continue;
    G[fn] = function () { const b = packFood() + (G.pantryKcal ? G.pantryKcal() : 0); const r = o.apply(this, arguments); M.made += Math.max(0, packFood() + (G.pantryKcal ? G.pantryKcal() : 0) - b); return r; };
  }
  const { buildseek: bs0, buildseekSummary } = require('./policies/buildseek');
  // A reference policy in the plan's place (POLICY=playloop | capable): the
  // same landing, detector and measures, so a build reads against it.
  const refName = process.env.POLICY && process.env.POLICY !== 'buildseek' ? process.env.POLICY : null;
  const buildseek = refName ? (() => { const m = require('./policies/' + refName); const p = m[refName] || m; return Object.assign({}, p, { setup(Gm, c) { if (p.setup) p.setup.call(p, Gm, c); p.lastCtx = c; bs0.lastCtx = c; } }); })() : bs0;
  const residents = () => ((G.state.village || {}).roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return p && !p.dead; }).length;
  M.roster0 = residents(); M.pantry0 = G.pantryKcal ? G.pantryKcal() : 0;
  // The belly's whole intake and burn, from every source (meals, the
  // village's dawn meal, feasts, abilities, the day's metabolism): the
  // change in kcal between every look the policy gets.
  let lastK = null;
  const look = () => { const k = S().kcal || 0; if (lastK != null) { if (k > lastK) M.bellyIn += k - lastK; else M.bellyOut += lastK - k; } lastK = k; };
  M.bellyIn = 0; M.bellyOut = 0;
  const policy = Object.assign({}, buildseek, {
    upkeep(Gm, ctx) { look(); const r = buildseek.upkeep(Gm, ctx); look(); return r; },
    daily(Gm, ctx) {
      look();
      const r = buildseek.daily(Gm, ctx);
      look();
      try {
        det.onDaily();
        const d = S().day || 0;
        if (M.classDay == null && G.godpathClass && G.godpathClass('player')) M.classDay = d;
        if (M.godDay == null && ((S().godhood || {}).active || []).length) M.godDay = d;
        const n = residents(); if (n > M.rosterMax) M.rosterMax = n;
        const p = G.pantryKcal ? G.pantryKcal() : 0; if (p < M.pantryMin) M.pantryMin = p;
      } catch (e) { warn('daily', e); }
      return r;
    },
  });
  // The harness makes the policy's context (runDays); the plan reaches it
  // through BUILD_PLAN, read at setup.
  process.env.BUILD_PLAN = JSON.stringify(plan);
  const t0 = process.hrtime.bigint();
  const res = await quietLog(() => runDays(G, policy, { days, manifest }));
  const ctx = buildseek.lastCtx || {};
  const tel = G.state.telemetry || [];
  const runEnd = G.state.runEnd || null;
  const villageLost = !!G.villageLost || !!(runEnd && runEnd.reason === 'village-lost') || !!(G.state.scatter && G.state.scatter.day != null);
  const cls = (() => { try { return G.godpathClass('player'); } catch (e) { return null; } })();
  let season = null; try { season = G.season().id; } catch (e) { warn('season', e); }
  const deaths = (res && res.deaths) || tel.filter(e => e.type === 'death');
  const pc = buildseekSummary(ctx);
  return {
    seed, days, plan: refName ? null : plan, planId: refName ? 'policy-' + refName : BS.planId(plan), cell: refName ? 'reference/' + refName : BS.cell(plan), policyName: refName || 'buildseek',
    landing: { region: G.state.region, regionSet, season, occupation: (G.getPerson && (G.getPerson(G.villagerId) || {}).occupationId) || null, occupationPlayed: !!(occ && occ.status === 'played') },
    day: S().day, over: runOutcome(G).over, won: runOutcome(G).won, runEnd: runEnd ? (runEnd.reason + (runEnd.why ? ':' + runEnd.why : '')) : null,
    playerDead: !!(G.over && !runOutcome(G).won && (S().health || 0) <= 0),
    villageLost, roster: villageLost ? 0 : residents(), roster0: M.roster0, rosterMax: M.rosterMax,
    pantry0: Math.round(M.pantry0), pantryEnd: Math.round(G.pantryKcal ? G.pantryKcal() : 0), pantryMin: M.pantryMin === Infinity ? null : Math.round(M.pantryMin),
    class: cls ? { path: cls.path, subclass: cls.subclass } : null, classDay: M.classDay, godDay: M.godDay, gods: ((S().godhood || {}).active || []).slice(),
    abilities: (S().abilities || []).map(a => ({ id: a.id || a, level: a.level || 1 })), synergies: (S().activeSynergies || []).map(x => x && (x.id || x)),
    fights: { dealt: Math.round(M.dealt), taken: Math.round(M.taken) },
    food: { eaten: Math.round(M.eaten), abilityKcal: Math.round(M.abilityKcal), made: Math.round(M.made), bellyIn: Math.round(M.bellyIn), bellyOut: Math.round(M.bellyOut) },
    stock: Object.fromEntries(Object.entries(M.stock).map(([k, v]) => [k, Math.round(v)]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 15)),
    policy: pc, errors: (ctx.bsErrors || []).concat(ctx.plErrors || []).slice(-10),
    deathCauses: deaths.filter(e => e.player).map(e => e.cause).slice(0, 5),
    detector: det.report(),
    ms: Number((process.hrtime.bigint() - t0) / 1000000n),
  };
}

if (require.main === module) {
  const seed = Number(process.env.SEED || 9401), days = Number(process.env.DAYS || 60);
  if ((seed >= 5001 && seed <= 5016) || (seed >= 50101 && seed <= 50164)) { console.error('goal and confirmation seeds are never used here'); process.exit(2); }
  const plan = process.env.PLAN ? JSON.parse(process.env.PLAN) : null;
  probe({ seed, days, plan })
    .then(out => { const s = JSON.stringify(out); if (process.env.OUT) fs.writeFileSync(process.env.OUT, s); else process.stdout.write(s + '\n'); })
    .catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { probe };
