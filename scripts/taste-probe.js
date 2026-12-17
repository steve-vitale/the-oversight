#!/usr/bin/env node
// taste-probe.js: do villagers' tastes and cook credit come up in real play?
// (evidence/2026-12-15/mutation-standard/MERGE-NOTES.md, "Did the pot cost
// villagers their tastes in real play?"). Counted at `remember`: meals a
// villager loved, meals they complained about, cooks credited; plus every
// villager meal-day and those eaten from the shared pot. Also counts the
// kinds of food Haven's pantry took in (foodKind on stocked items).
//
// Usage: node scripts/taste-probe.js [--root DIR] [--seeds 31001-31004]
//        [--days 40] [--policy capable] [--json]
// --root loads another checkout's game (a frozen baseline) with this probe.
// Each seed runs in its own node process (one harness per process). Writes
// nothing; prints a table (or JSON with --json).
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');

function arg(name, dflt) {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : dflt;
}
const ROOT = path.resolve(arg('root', path.join(__dirname, '..')));
const DAYS = Number(arg('days', 40));
const POLICY = arg('policy', 'capable');

async function one(seed) {
  const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
  const pmod = require(path.join(ROOT, 'scripts', 'policies', POLICY + '.js'));
  const policy = pmod[POLICY] || pmod;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const C = { loved: 0, complained: 0, cookCredited: 0, meals: 0, potMeals: 0, stockedKinds: {} };
  const rem = G.remember;
  G.remember = function (rid, type, note) {
    const n = String(note || '');
    if (type === 'meal' && n.startsWith('loved the ')) C.loved++;
    if (type === 'meal' && n.startsWith('complained about the ')) C.complained++;
    if (type === 'cooked') C.cookCredited++;
    return rem.apply(this, arguments);
  };
  const meal = G.villagerMealDay;
  G.villagerMealDay = function () {
    const r = meal.apply(this, arguments);
    C.meals++;
    if (r && r.pot) C.potMeals++;
    return r;
  };
  const stock = G.stockPantry;
  G.stockPantry = function (kcal, name, opts) {
    const k = (opts && opts.foodKind) || 'none';
    C.stockedKinds[k] = (C.stockedKinds[k] || 0) + Math.round(Number(kcal) || 0);
    return stock.apply(this, arguments);
  };
  const ctx = {};
  if (policy.setup) policy.setup(G, ctx);
  await quietLog(() => runDays(G, policy, { days: DAYS, ctx }));
  return C;
}

async function main() {
  const one1 = arg('one', null);
  if (one1 !== null) {
    const r = await one(Number(one1));
    process.stdout.write(JSON.stringify(r) + '\n');
    return;
  }
  const sp = String(arg('seeds', '31001-31004')).split('-').map(Number);
  const seeds = [];
  for (let s = sp[0]; s <= (sp[1] || sp[0]); s++) seeds.push(s);
  const rows = [];
  for (const seed of seeds) {
    const out = spawnSync(process.execPath, [__filename, '--one', String(seed), '--root', ROOT, '--days', String(DAYS), '--policy', POLICY], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const line = String(out.stdout || '').trim().split('\n').pop();
    let r = null;
    try { r = JSON.parse(line); } catch (e) { console.error('[taste-probe] seed ' + seed + ' failed: ' + String(out.stderr || '').slice(-400)); process.exitCode = 1; continue; }
    rows.push(Object.assign({ seed }, r));
  }
  const tot = { loved: 0, complained: 0, cookCredited: 0, meals: 0, potMeals: 0, stockedKinds: {} };
  for (const r of rows) {
    for (const k of ['loved', 'complained', 'cookCredited', 'meals', 'potMeals']) tot[k] += r[k];
    for (const [k, n] of Object.entries(r.stockedKinds)) tot.stockedKinds[k] = (tot.stockedKinds[k] || 0) + n;
  }
  if (process.argv.includes('--json')) { process.stdout.write(JSON.stringify({ root: path.basename(ROOT), days: DAYS, policy: POLICY, rows, tot }, null, 1) + '\n'); return; }
  console.log(`taste probe: ${POLICY}, ${DAYS} days, seeds ${seeds.join(',')}, root ${path.basename(ROOT)}`);
  console.log('| seed | loved | complained | cook credited | meals | pot meals | stocked kcal by kind |');
  console.log('|---|---|---|---|---|---|---|');
  const kinds = r => Object.entries(r.stockedKinds).sort().map(([k, n]) => k + ' ' + n).join(', ');
  for (const r of rows) console.log(`| ${r.seed} | ${r.loved} | ${r.complained} | ${r.cookCredited} | ${r.meals} | ${r.potMeals} | ${kinds(r)} |`);
  console.log(`| all | ${tot.loved} | ${tot.complained} | ${tot.cookCredited} | ${tot.meals} | ${tot.potMeals} | ${kinds(tot)} |`);
}
main().catch(e => { console.error(e); process.exit(1); });
