#!/usr/bin/env node
// scripts/godpath/sim-real-draft.js — the real-draft before/after runner
// (2026-11-14). ONE seed per process (sim-harness rule: never two harnesses
// in one node process). Observer only: it wraps Game.trackStat and Game.tele
// to count, and reads end state; it never calls a draft function itself.
//
//   SEED=7 DAYS=150 POLICY=capable OUT=/path/outside/repo/s7.json \
//     node scripts/godpath/sim-real-draft.js
//
// Row: sheets offered over the whole run (every bearer), picks / replaces /
// keeps / rerolls / banishes, distinct magic abilities held at the end and
// ever granted to the player, active synergies (end and run maximum), class,
// win, days. Written to OUT (outside the repo) and printed as one JSON line.
'use strict';
const fs = require('fs');
const { loadGame, setupGame, runDays } = require('../sim-harness');
const { POLICY_REGISTRY } = require('../sweep-compare');

(async () => {
  const seed = parseInt(process.env.SEED || '7', 10);
  const days = parseInt(process.env.DAYS || '150', 10);
  const pid = process.env.POLICY || 'capable';
  const base = POLICY_REGISTRY[pid];
  if (!base) throw new Error('unknown policy: ' + pid);
  const { Game, manifest } = await loadGame({ seed, mode: 'real-draft-' + pid, fullTelemetry: false });
  await setupGame(Game);
  const stats = {}, granted = new Set();
  const sheetsByDay = [];
  const origStat = Game.trackStat;
  Game.trackStat = function (k) {
    stats[k] = (stats[k] || 0) + 1;
    if (k === 'offered') sheetsByDay.push(((this.state || {}).scholar || {}).day || 0);
    return origStat.apply(this, arguments);
  };
  const origTele = Game.tele;
  Game.tele = function (type, data) {
    if (type === 'ability_granted' && data && data.who === 'player' && data.id) granted.add(data.id);
    return origTele.apply(this, arguments);
  };
  let maxSyn = 0, maxHeld = 0, everClass = null;
  const policy = Object.assign({}, base);
  const origDaily = base.daily;
  policy.daily = (G, ctx) => {
    const s = (G.state || {}).scholar || {};
    maxSyn = Math.max(maxSyn, (s.activeSynergies || []).length);
    maxHeld = Math.max(maxHeld, (s.abilities || []).length);
    if (s.godpath && s.godpath.path) everClass = s.godpath.path + '/' + (s.godpath.subclass || '');
    if (origDaily) return origDaily(G, ctx);
  };
  const result = await runDays(Game, policy, { days, manifest, sampleEvery: 10 });
  const s = Game.state.scholar || {};
  const held = (s.abilities || []).map(e => (e && (e.evolvedFrom || e.id)) || e);
  const row = {
    seed, policy: pid, days: result.days, endReason: result.endReason, won: Game.won ? 1 : 0,
    sheets: stats.offered || 0, picked: stats.picked || 0, replaced: stats.replaced || 0, kept: stats.kept || 0,
    rerolled: stats.rerolled || 0, banished: stats.banished || 0, leaned: stats.leaned || 0, jobLeaned: stats.jobLeaned || 0,
    sheetDays: sheetsByDay,
    heldEnd: held.length, held, maxHeld, everGranted: granted.size,
    synergiesEnd: (s.activeSynergies || []).length, synergies: (s.activeSynergies || []).slice(), maxSynergies: maxSyn,
    klass: everClass, slots: Game.abilitySlots ? Game.abilitySlots() : null,
    trackXp: Object.fromEntries(Object.entries(s.tracks || {}).map(([k, v]) => [k, (v && v.xp) || 0])),
    draft: s.draft || null, kcalEnd: Math.round(s.kcal || 0),
    playerDeaths: ((result.samples || {}).deaths || []).filter(d => d.player).length,
  };
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(row, null, 1));
  console.log('ROW ' + JSON.stringify(row));
})().catch(e => { console.error('FATAL', e); process.exit(1); });
