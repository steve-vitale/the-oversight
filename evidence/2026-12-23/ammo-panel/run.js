#!/usr/bin/env node
// Ammo panel runner (w11 agent/w11-ammo): goals-probe on ROOT, plus a
// read-only census: days a ranged weapon is owned, days it is dry, the
// pack's ammo, hunt kills, fight shots spent, solo deaths, the bot's ammo
// counters. Env: ROOT SEED POLICY DAYS OUT (SIM_LANDING, ARM pass through).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT;
const H = require(path.join(ROOT, 'scripts/sim-harness.js'));
const SEED = Number(process.env.SEED), DAYS = Number(process.env.DAYS || 90), POLICY = process.env.POLICY || 'capable';
const C = { days: 0, rangedDays: 0, dryDays: 0, dryOnlyDays: 0, ammoSum: { stone: 0, arrow: 0, bolt: 0 }, huntKills: 0, huntKcal: 0, shotsSpent: 0,
  fights: 0, fightsWon: 0, playerDeaths: [], soloDeaths: 0, errors: [] };
const err = (w, e) => { if (C.errors.length < 20) C.errors.push(w + ': ' + (e && e.message || e)); };
let G = null, CTX = null;
const origLoad = H.loadGame;
H.loadGame = async function (opts) {
  const r = await origLoad.apply(this, arguments);
  G = r.Game;
  const fc = G.foodCarcass;
  G.foodCarcass = function (animal, kcal, day, tag) { if (tag === 'hunted' || tag === 'charred') { C.huntKills++; C.huntKcal += kcal || 0; } return fc.apply(this, arguments); };
  const sa = G.spendAmmo;
  G.spendAmmo = function (mat, n) { const before = G.ammoCount(mat); const r2 = sa.apply(this, arguments); C.shotsSpent += Math.max(0, before - G.ammoCount(mat)); return r2; };
  const tele = G.tele;
  G.tele = function (type, d) {
    try {
      if (type === 'combat_end') { C.fights++; if (d && d.result === 'won') C.fightsWon++; }
      if (type === 'death' && d && d.player) {
        const f = G.tbfight && !G.tbfight.over ? G.tbfight : null;
        const allies = f ? (f.fighters || []).filter(x => x && x.key !== 'p' && x.kind !== 'monster' && !x.monsterId && (x.hp || 0) > 0).length : 0;
        const cause = String(d.cause || '?');
        const fightCause = !/starv|thirst|dehydr|exposure|cold|old age|illness|sick|poison|famine/i.test(cause);
        C.playerDeaths.push({ day: (G.state.scholar || {}).day, cause, inFight: !!f, allies });
        if (fightCause && allies === 0) C.soloDeaths++;
      }
    } catch (e) { err('tele', e); }
    return tele.apply(this, arguments);
  };
  return r;
};
const items = () => (G.data && G.data.items) || [];
function census() {
  try {
    const s = G.state.scholar || {};
    const defOf = it => it && items().find(d => d.id === (it.itemId || it.id));
    const ws = [];
    for (const slot of ['melee', 'ranged', 'weapon']) { const d = defOf((s.equipped || {})[slot]); if (d && d.weapon) ws.push(d.weapon); }
    for (const it of s.inventory || []) { const d = defOf(it); if (d && d.weapon && (it.units == null ? 1 : it.units) > 0) ws.push(d.weapon); }
    C.days++;
    const ranged = ws.filter(w => w.ammo);
    if (ranged.length) {
      C.rangedDays++;
      const dry = ranged.filter(w => G.ammoCount(w.ammo) < 1);
      if (dry.length) C.dryDays++;
      if (dry.length === ranged.length && ws.length === ranged.length) C.dryOnlyDays++;
    }
    for (const m of Object.keys(C.ammoSum)) C.ammoSum[m] += G.ammoCount(m);
  } catch (e) { err('census', e); }
}
const pmod = require(path.join(ROOT, 'scripts/policies', POLICY + '.js'));
const pol = pmod[POLICY] || pmod;
const od = pol.daily;
pol.daily = function (Gm, ctx) { CTX = ctx; census(); return od.apply(this, arguments); };
const { probe } = require(path.join(ROOT, 'scripts/goals-probe.js'));
probe({ seed: SEED, policyName: POLICY, days: DAYS, arm: process.env.ARM || 'none' }).then(out => {
  const counters = {};
  for (const [k, v] of Object.entries(CTX || {})) if (/^(ammo|plAmmo|plStashKept|plReadyNoAmmo|ammoCrafts|arrowCraft|dryWeaponDays|unarmedDry)/.test(k) && typeof v === 'number') counters[k] = v;
  out.ammoCensus = C; out.ammoCounters = counters;
  fs.writeFileSync(process.env.OUT, JSON.stringify(out));
}).catch(e => { console.error(e && e.stack || e); process.exit(1); });
