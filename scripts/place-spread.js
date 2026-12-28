#!/usr/bin/env node
// place-spread.js: do places differ in what they give and what they cost,
// per region (ledger C10, sim: "Per-place yield and risk spread across the
// map, per region")? Steve 2026-12-16: "Yes places need variety but again,
// look to what exists in the world and build off of that to deliver unique
// experiences."
// Each seed is one child process (one harness per process) running a policy
// for DAYS on the varied landing. At the end it reads only what people
// learned of places, as the game keeps it: state.placeGains (hauls, catches,
// finds and empty hands, placeLore.js) and state.placeAccounts (survivor
// accounts of fights, monsters met, hurts and bodies, journeys.js). Each
// place is classed by what the world already has there: its tile type, a
// landmark on it, held ground (with its tile: held:ruin). Nothing is read from the world's true stock.
// Output: per region and kind of place, places with accounts, kcal per
// non-empty forage/hunt/fish/search account, the empty share and risk
// accounts per place; and the spread (max/min of the per-kind means) within
// each region. Writes only to --out (never into the repo).
// Usage: node scripts/place-spread.js --seeds 71001,... [--policy playloop]
//        [--days 60] [--par 4] --out <dir>
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { spawn } = require('child_process');

const ACTS = ['forage', 'hunt', 'fish', 'search'];

async function child() {
  const { loadGame, setupGame, quietLog, runDays, landingOf } = require('./sim-harness.js');
  const seed = Number(process.env.SEED), days = Number(process.env.DAYS) || 60, policyName = process.env.POLICY || 'playloop';
  const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pmod[policyName] || pmod;
  const { Game: G, manifest: man } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const start = landingOf(G, man);
  const ctx = {};
  try { if (policy.setup) policy.setup(G, ctx); } catch (e) { console.warn('[place-spread] setup: ' + e.message); }
  await quietLog(() => runDays(G, policy, { days, ctx }));
  const places = {};
  const kindAt = (x, y) => {
    const lm = G.landmarkAt ? G.landmarkAt(x, y) : null;
    if (lm) return 'landmark:' + lm.kind;
    const t = G.tileAt(x, y), type = (t && t.type) || 'unknown';
    // Held ground keeps its tile: a held ruin is the sealed cellar, a held
    // creek the deep pool (early-variety held kinds).
    if (G.heldPlaceAt && G.heldPlaceAt(x, y)) return 'held:' + type;
    return type;
  };
  const at = (k) => { if (!places[k]) { const [x, y] = k.split(',').map(Number); places[k] = { kind: kindAt(x, y), gains: {}, empty: {}, risk: 0 }; } return places[k]; };
  for (const [k, list] of Object.entries(G.state.placeGains || {})) {
    for (const r of list || []) {
      if (!r || !ACTS.includes(r.act)) continue;
      const p = at(k);
      if (r.empty || !(r.kcal > 0)) p.empty[r.act] = (p.empty[r.act] || 0) + 1;
      else (p.gains[r.act] = p.gains[r.act] || []).push(r.kcal);
    }
  }
  for (const [k, list] of Object.entries(G.state.placeAccounts || {})) {
    const n = (list || []).filter(a => a && ['fought', 'met', 'hurt', 'body'].includes(a.kind)).length;
    if (n) at(k).risk += n;
  }
  process.stdout.write(JSON.stringify({ seed, policy: policyName, days, region: start.region, season: start.season, places }));
}

function mean(xs) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }

async function parent() {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const seeds = String(arg('--seeds', '')).split(',').filter(Boolean).map(Number);
  const out = arg('--out', null), policy = arg('--policy', 'playloop'), days = Number(arg('--days', 60)), par = Number(arg('--par', 4));
  if (!seeds.length || !out) { console.error('usage: node scripts/place-spread.js --seeds a,b,... --out <dir> [--policy playloop] [--days 60] [--par 4]'); process.exit(2); }
  const ROOT = path.resolve(__dirname, '..');
  if (path.resolve(out).startsWith(ROOT + path.sep)) { console.error('--out must be outside the repository'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const runs = [], failed = [];
  let next = 0;
  const one = (seed) => new Promise((res) => {
    const env = Object.assign({}, process.env, { PLACE_SPREAD_CHILD: '1', SEED: String(seed), DAYS: String(days), POLICY: policy, SIM_LANDING: process.env.SIM_LANDING || 'varied' });
    const c = spawn(process.execPath, [__filename], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let o = '', e = '';
    c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { e += d; });
    c.on('close', code => {
      try { if (code !== 0) throw Error('exit ' + code); runs.push(JSON.parse(o.slice(o.indexOf('{"seed"')))); } catch (err) { failed.push({ seed, err: err.message, tail: e.slice(-400) }); }
      res();
    });
  });
  await Promise.all(Array.from({ length: Math.min(par, seeds.length) }, async () => { while (next < seeds.length) await one(seeds[next++]); }));
  // Aggregate per region x kind.
  const agg = {};
  for (const r of runs) {
    const reg = r.region || 'unknown';
    for (const p of Object.values(r.places)) {
      const a = ((agg[reg] = agg[reg] || {})[p.kind] = agg[reg][p.kind] || { places: 0, risk: 0, kcal: {}, empty: {} });
      a.places++; a.risk += p.risk;
      for (const act of ACTS) { if (p.gains[act]) (a.kcal[act] = a.kcal[act] || []).push(...p.gains[act]); if (p.empty[act]) a.empty[act] = (a.empty[act] || 0) + p.empty[act]; }
    }
  }
  const table = [], spread = {};
  for (const [reg, kinds] of Object.entries(agg)) {
    const means = { forage: [], risk: [] };
    for (const [kind, a] of Object.entries(kinds)) {
      const row = { region: reg, kind, places: a.places, riskPerPlace: +(a.risk / a.places).toFixed(2) };
      for (const act of ACTS) {
        const g = a.kcal[act] || [], em = a.empty[act] || 0;
        if (g.length + em) { row[act + 'Kcal'] = g.length ? Math.round(mean(g)) : 0; row[act + 'Empty'] = +(em / (g.length + em)).toFixed(2); row[act + 'N'] = g.length + em; }
      }
      table.push(row);
      if (a.places >= 3) { if (row.forageN >= 5) means.forage.push(row.forageKcal); means.risk.push(row.riskPerPlace); }
    }
    const sp = xs => xs.length >= 2 ? { kinds: xs.length, min: Math.min(...xs), max: Math.max(...xs), ratio: Math.min(...xs) > 0 ? +(Math.max(...xs) / Math.min(...xs)).toFixed(2) : null } : null;
    spread[reg] = { forageKcal: sp(means.forage), riskPerPlace: sp(means.risk) };
  }
  table.sort((a, b) => (a.region + a.kind).localeCompare(b.region + b.kind));
  const summary = { policy, days, seeds, runs: runs.length, failed, regions: Object.fromEntries(Object.keys(agg).map(r => [r, runs.filter(x => (x.region || 'unknown') === r).length])), spread, table };
  fs.writeFileSync(path.join(out, 'place-spread.json.gz'), zlib.gzipSync(JSON.stringify(summary)));
  console.log(`place-spread: ${runs.length} runs, ${failed.length} failed, policy ${policy}, ${days} days`);
  for (const [reg, s] of Object.entries(spread)) console.log(`  ${reg} (${summary.regions[reg]} runs): forage kcal per haul across kinds ${s.forageKcal ? `${s.forageKcal.min}-${s.forageKcal.max} (x${s.forageKcal.ratio}, ${s.forageKcal.kinds} kinds)` : 'too few kinds'}; risk accounts per place ${s.riskPerPlace ? `${s.riskPerPlace.min}-${s.riskPerPlace.max} (${s.riskPerPlace.kinds} kinds)` : 'too few kinds'}`);
  for (const f of failed) console.log('  failed seed ' + f.seed + ': ' + f.err);
  process.exit(failed.length ? 1 : 0);
}

if (process.env.PLACE_SPREAD_CHILD) child().catch(e => { console.error(e && e.stack || e); process.exit(1); });
else parent();
