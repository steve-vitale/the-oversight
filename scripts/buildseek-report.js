#!/usr/bin/env node
// buildseek-report.js: the gzipped summary of a broken-build search (w14,
// 2026-12-17) for evidence/: every plan the search played (recipe, power,
// flags, a compact row per seed), the archive's elites, the detector's flag
// census across runs, and the mechanism labs. Never the raw per-run JSON
// (AGENTS.md: a README plus a gzipped summary).
//
// Usage: node scripts/buildseek-report.js --search <dir>[,<dir>] [--labs <file.json>[,..]]
//          --base <commit> --out evidence/<date>/broken-builds/summary.json.gz
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const BS = require('./lib/build-space');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dirs = String(opt('--search', '')).split(',').filter(Boolean);
const labs = String(opt('--labs', '')).split(',').filter(Boolean);
const out = opt('--out', null);
if (!dirs.length || !out) { console.error('usage: --search <dir> --out <file.json.gz> [--labs f] [--base sha]'); process.exit(2); }

const evals = [];
for (const d of dirs) {
  const f = path.join(d, 'evals.jsonl');
  if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).filter(Boolean)) { const e = JSON.parse(l); e.search = path.basename(d); e.dir = d; evals.push(e); }
}
const census = {};
for (const e of evals) for (const p of e.perSeed || []) for (const f of p.flags || []) {
  const k = f.kind + ':' + f.key;
  const c = census[k] || (census[k] = { kind: f.kind, key: f.key, runs: 0, plans: new Set(), seeds: new Set(), example: null });
  c.runs++; c.plans.add(e.planId); c.seeds.add(p.seed);
  if (!c.example) c.example = Object.assign({ planId: e.planId, seed: p.seed, days: e.days, search: e.search }, f);
}
// The pantry's ledger by source (stock) and the roster's peak live in the
// raw run (runs/<plan>-<seed>-<days>.json), not in evals.jsonl: read them
// when the run is still there.
const rawRun = (d, e, p) => {
  const f = path.join(d, 'runs', `${e.planId}-${p.seed}-${e.days}.json`);
  if (!fs.existsSync(f)) return {};
  try { const r = JSON.parse(fs.readFileSync(f, 'utf8')); return { stock: r.stock || null, rosterMax: r.rosterMax, pantryMin: r.pantryMin }; }
  catch (err) { console.warn('[report] raw run', f, err.message); return {}; }
};
const compact = (p, raw) => Object.assign({ seed: p.seed, day: p.day, over: p.over, runEnd: p.runEnd, playerDead: p.playerDead, deathCauses: p.deathCauses, class: p.class, classDay: p.classDay, gods: p.gods, godDay: p.godDay,
  abilities: p.abilities, synergies: p.synergies, fights: p.fights, fightN: p.fightN, noLoss: p.noLoss, food: p.food, lowBellyDays: p.lowBellyDays,
  roster: p.roster, roster0: p.roster0, villageLost: p.villageLost, pantry0: p.pantry0, pantryEnd: p.pantryEnd, landing: p.landing,
  flags: (p.flags || []).map(f => f.kind + ':' + f.key), topActions: (p.topActions || []).slice(0, 4) }, raw || {});
const summary = {
  schemaVersion: 1, what: 'broken-build search (scripts/buildseek-search.js)', base: opt('--base', null), at: new Date().toISOString(),
  space: BS.size(),
  evals: evals.map(e => ({ search: e.search, planId: e.planId, tag: e.tag, cell: e.cell, recipe: e.recipe, plan: e.plan, days: e.days, seeds: e.seeds, power: e.power, errors: e.errors, perSeed: (e.perSeed || []).map(p => compact(p, rawRun(e.dir, e, p))) })),
  census: Object.values(census).map(c => Object.assign({}, c, { plans: c.plans.size, seeds: [...c.seeds] })).sort((a, b) => b.runs - a.runs),
  labs: labs.flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))),
};
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, zlib.gzipSync(JSON.stringify(summary)));
console.log(`${evals.length} evals, ${summary.census.length} flag kinds, ${summary.labs.length} lab rows -> ${out} (${fs.statSync(out).size} bytes)`);
