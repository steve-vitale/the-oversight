#!/usr/bin/env node
// Dry-shot probe (w11 agent/w11-dry-shot): hunts begun with an empty
// ranged weapon in hand, the player's hunt kcal, shots that would spend
// ammo, pack ammo, hungry shares, famine loss. Read-only observer on the
// tree it loads. Env: ROOT, SEED, POLICY, DAYS, OUT.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT;
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
const SEED = Number(process.env.SEED), DAYS = Number(process.env.DAYS || 75), POLICY = process.env.POLICY || 'capable';
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies', POLICY + '.js'));
  const policy = pmod[POLICY] || pmod;
  const { Game: G } = await loadGame({ seed: SEED });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const R = { seed: SEED, policy: POLICY, hunts: 0, huntsDry: 0, huntsRangedLoaded: 0, strikes: 0, strikesDry: 0, shotsLoaded: 0, kills: 0, huntKcal: 0,
    killsByHand: {}, days: 0, lowFoodDays: 0, npcSamples: 0, npcHungry: 0, ammoDays: 0, ammoSum: { stone: 0, arrow: 0, bolt: 0 }, ammoMax: { stone: 0, arrow: 0, bolt: 0 },
    rangedHeldDays: 0, huntHand: {}, firstRangedDay: null, errors: [] };
  const err = (w, e) => { if (R.errors.length < 20) R.errors.push(w + ': ' + (e && e.message || e)); };
  const hand = () => {
    try {
      const w = G.equippedWeapon();
      if (!w || w.unarmed) return 'hands';
      if (w.ammo) return G.ammoCount(w.ammo) < 1 ? 'dry' : 'loaded';
      return 'melee';
    } catch (e) { err('hand', e); return '?'; }
  };
  const seen = new WeakSet();
  const look = () => {
    try {
      if (G.tbfight && !G.tbfight.over) return;
      const a = (G.state.scholar || {}).animal;
      if (a && typeof a === 'object' && !seen.has(a)) {
        seen.add(a); R.hunts++;
        const h = hand();
        if (h === 'dry') R.huntsDry++; else if (h === 'loaded') R.huntsRangedLoaded++;
        try { const w = G.equippedWeapon(); const k = (w && w.itemId) || 'hands'; R.huntHand[k] = (R.huntHand[k] || 0) + 1; } catch (e) { err('hh', e); }
      }
    } catch (e) { err('look', e); }
  };
  for (const fn of ['fieldChoices', 'fieldDo', 'stalkAnimal', 'microMove', 'animalTurn']) {
    const f = G[fn]; if (typeof f !== 'function') continue;
    G[fn] = function () { look(); const r = f.apply(this, arguments); look(); return r; };
  }
  let inHunt = false, handAtStrike = null;
  const fc = G.foodCarcass;
  G.foodCarcass = function (animal, kcal, day, tag) {
    if (inHunt && (tag === 'hunted' || tag === 'charred')) { R.kills++; R.huntKcal += kcal || 0; R.killsByHand[handAtStrike] = (R.killsByHand[handAtStrike] || 0) + 1; }
    return fc.apply(this, arguments);
  };
  const ha = G.huntAnimal;
  G.huntAnimal = function () {
    look();
    const h = hand(); handAtStrike = h; R.strikes++;
    if (h === 'dry') R.strikesDry++;
    if (h === 'loaded') {
      // a shot that would spend one round if hunting spent ammo: in reach of the sling or bow, past arm's length
      try {
        const s = G.state.scholar, a = s.animal, w = G.equippedWeapon();
        const d = a ? Math.max(Math.abs(a.mx - (s.mx == null ? 4 : s.mx)), Math.abs(a.my - (s.my == null ? 4 : s.my))) : 99;
        if (d <= (w.range || 1)) R.shotsLoaded++;
      } catch (e) { err('shot', e); }
    }
    inHunt = true;
    try { return ha.apply(this, arguments); } finally { inHunt = false; }
  };
  const ed = G.endDay;
  G.endDay = function () {
    try {
      const s = G.state.scholar || {}, v = G.state.village || {};
      R.days++;
      if ((s.kcal || 0) < 500) R.lowFoodDays++;
      const ids = G.npcIds ? G.npcIds() : [];
      for (const id of ids) { const n = (v.needs || {})[id]; if (n && Number.isFinite(n.hunger)) { R.npcSamples++; if (n.hunger >= 80) R.npcHungry++; } }
      R.ammoDays++;
      for (const m of ['stone', 'arrow', 'bolt']) { const c = G.ammoCount(m); R.ammoSum[m] += c; if (c > R.ammoMax[m]) R.ammoMax[m] = c; }
      const h = hand(); if (h === 'dry' || h === 'loaded') { R.rangedHeldDays++; if (R.firstRangedDay == null) R.firstRangedDay = s.day; }
    } catch (e) { err('day', e); }
    return ed.apply(this, arguments);
  };
  const wrapped = Object.assign({}, policy);
  if (policy.setup) wrapped.setup = policy.setup.bind(policy);
  const ctx = {};
  if (wrapped.setup) wrapped.setup(G, ctx);
  await quietLog(async () => { await runDays(G, wrapped, { days: DAYS, ctx }); });
  R.endDay = (G.state.scholar || {}).day || 0; R.villageLost = !!G.villageLost; R.runEnd = G.state.runEnd || null;
  R.famine = !!(R.runEnd && R.runEnd.why === 'scattered');
  fs.writeFileSync(process.env.OUT, JSON.stringify(R));
  console.log(`${POLICY} ${SEED} hunts ${R.hunts} dry ${R.huntsDry} strikes ${R.strikes} kills ${R.kills} kcal ${R.huntKcal} end ${R.endDay} ${R.runEnd ? R.runEnd.why : ''}`);
})().catch(e => { console.error(e.stack || e); process.exit(1); });
