#!/usr/bin/env node
// probe-harvest-fed-reach-20261116.js — is the Living Garden's deed
// (godpaths.json forager god.deed harvest_fed: every living neighbor eats
// 400+ kcal of YOUR OWN harvest, 7 days running) reachable by play?
//
// Best case, prepared: a forager class named by the game, the village cut to
// N neighbors (default 2), and every evening the bearer's pack refilled with
// 4N units of their own harvest (160 kcal each) so food is never the limit.
// The reference bot's evening round (ambition.js harvestFeed) then feeds every
// PRESENT neighbor; the days run on the game's own clock (wait x3, sleep).
// Prints per day: neighbors away, own-harvest kcal each neighbor ate (the
// game's harvestIntake ledger), the game's streak and deed status.
//
// Read-only design probe (writes nothing). Measured 2026-11-16, seed 7, N=2:
// neighbors leave on their own objectives on most days, the streak never
// passes 2; an away neighbor eats from a pack (or their own work) and cannot
// be handed a meal. See the report for the full-run numbers.
//   N=2 node scripts/probe-harvest-fed-reach-20261116.js
'use strict';
const K = require('./godpath/lib');
global.__policyRandom = K.H.mulberry32(1116);
const A = require('./policies/ambition');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const N = Number(process.env.N || 2), DAYS = Number(process.env.DAYS || 12);
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  G.state.systemArrived = true; s.kcal = 3000;
  s.abilities = ['green_thumb', 'rain_dancer', 'photosynthesis', 'green_whisper'].map(id => ({ id, level: 1 }));
  G.recognizeClass('player');
  v.roster = [me].concat(v.roster.filter(id => id !== me).slice(0, N));
  const ctx = {};
  let best = 0;
  for (let d = 0; d < DAYS && !G.over; d++) {
    for (let p = 0; p < 3; p++) {
      try { G.doAction('wait'); } catch (e) { console.warn('wait', e.message); }
      if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }
      G.state.activeContest = null;
    }
    s.inventory = (s.inventory || []).filter(it => !(it.harvestShares && it.harvestShares[me]));
    s.inventory.unshift({ name: 'Wild onion', kcalEach: 160, units: 4 * Math.max(1, N), safe: true, edible: true, spoilDay: s.day + 3, harvestShares: { [me]: 1 } });
    const away = (v.roster || []).filter(id => id !== me && (v.away || {})[id]).length;
    A.harvestFeed(G, ctx);
    const fed = (v.roster || []).filter(id => id !== me).map(id => Math.round(((((v.harvestIntake || {})[s.day] || {})[id] || {}).harvestKcal || {})[me] || 0));
    const streak = ((v.godpathHarvestFeed || {})[me] || {}).streak || 0;
    best = Math.max(best, streak);
    const st = G.godpathDeedStatus('player', 'living_garden') || {};
    console.log(`day ${s.day} neighbors ${fed.length} away ${away} own-harvest eaten ${fed.join(',')} streak ${streak} deed ${st.complete ? 'complete' : 'open'}`);
    s.kcal = Math.max(s.kcal, 2500); s.hydration = 100;
    try { G.sleep(); } catch (e) { console.warn('sleep', e.message); }
  }
  console.log(`best streak ${best} of 7 needed; deed ${(G.godpathDeedStatus('player', 'living_garden') || {}).complete ? 'complete' : 'never completed'}`);
})().catch(e => { console.error(e); process.exitCode = 1; });
