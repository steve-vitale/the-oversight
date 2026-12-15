#!/usr/bin/env node
// place-lore-calibrate.js: set placeLore's yield thresholds from simulation
// (Steve 2026-12-15: "Thresholds need to be determined by good simulation.
// Have you ported over all our simulation work? Don't let that go to waste.").
//
// Runs the standard sweep (scripts/sweep-compare.js runComparison: same
// seeds, same policies, same harness as every balance panel) and reads the
// place accounts placeLore filed during those runs (state.placeGains: what
// actually came in around the real verbs). The level boundaries are
// quantiles of what was actually got, per kind of account:
//   forage, hunt, fish : your own, kcal per try (food you can name)
//   units   : your own forage of food you can't name yet, handfuls per try
//   kg      : your own hunt or fish that brought a carcass, kg per try (a
//             carcass's kcal stay hidden until it is cleaned)
//   trip    : a villager's forage trip, kcal
// Boundaries for poor | fair | good | rich sit at the QUANTILES below. The
// quantiles are the design lever; the numbers are the world's.
//
// Usage (8 standard seeds, capable + reference, 60 days; minutes):
//   node scripts/place-lore-calibrate.js                 report only
//   node scripts/place-lore-calibrate.js --write         also write src/data/place-lore.json
//   SEEDS=7,42 POLICIES=capable DAYS=30 node scripts/place-lore-calibrate.js
//   node scripts/place-lore-calibrate.js --from <raw.json> [--write]
//        recompute (and write) from a saved raw sample without re-simulating;
//        the seeds/policies/days recorded are the saved run's
// Writes the raw sample and report to OUT (default: scratch under the OS temp
// dir, never the repo). Put a dated copy in evidence/ on purpose when the
// result is used.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { runComparison } = require('./sweep-compare');

const ROOT = path.join(__dirname, '..');
const QUANTILES = [0.25, 0.5, 0.8];
const SEEDS = (process.env.SEEDS || '7,42,99,1234,555,777,2026,31337').split(',').map(Number).filter(Number.isFinite);
const POLICIES = (process.env.POLICIES || 'capable,reference').split(',').map(s => s.trim()).filter(Boolean);
const DAYS = parseInt(process.env.DAYS || '60', 10);
const OUT = process.env.OUT || path.join(os.tmpdir(), 'place-lore-calibration.json');

function quantile(sorted, q) {
  if (!sorted.length) return null;
  const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

const KINDS = ['forage', 'hunt', 'fish', 'units', 'kg', 'trip'];
// Carcass weight is a few kilos: whole numbers would merge the levels.
const roundFor = k => k === 'kg' ? (x => Math.round(x * 10) / 10) : Math.round;

async function simulate() {
  const samples = { forage: [], hunt: [], fish: [], units: [], kg: [], trip: [], empty: { forage: 0, hunt: 0, fish: 0, trip: 0 }, tries: { forage: 0, hunt: 0, fish: 0 }, runs: 0, accounts: 0 };
  const rep = await runComparison({
    label: 'place-lore calibration', seeds: SEEDS, policies: POLICIES, days: DAYS,
    extraMetrics: (Game) => {
      const all = (Game.state && Game.state.placeGains) || {};
      let n = 0;
      samples.runs++;
      for (const list of Object.values(all)) for (const a of list) {
        if (!['forage', 'hunt', 'fish'].includes(a.act)) continue;
        n++; samples.accounts++;
        if (a.trip) { if (a.empty) samples.empty.trip++; else if (a.kcal > 0) samples.trip.push(a.kcal); continue; }
        if (a.who !== 'you') continue;
        const tries = Math.max(1, a.tries || 1);
        samples.tries[a.act] += tries;
        if (a.empty) { samples.empty[a.act] += tries; continue; }
        if (a.kcal > 0) samples[a.act].push(a.kcal / tries);
        else if (a.kg > 0) samples.kg.push(a.kg / tries);
        else if (a.units > 0 && a.act === 'forage') samples.units.push(a.units / tries);
      }
      return { placeAccounts: n };
    },
  });
  return { samples, config: { seeds: SEEDS, policies: POLICIES, days: DAYS }, sweepRows: (rep && rep.rows ? rep.rows.length : null) };
}

async function main() {
  const fromAt = process.argv.indexOf('--from');
  let samples, config, sweepRows = null;
  if (fromAt > 0) {
    const saved = JSON.parse(fs.readFileSync(process.argv[fromAt + 1], 'utf8'));
    samples = saved.samples;
    config = { seeds: saved.report.seeds, policies: saved.report.policies, days: saved.report.days };
  } else ({ samples, config, sweepRows } = await simulate());
  const out = {};
  for (const k of KINDS) {
    const s = samples[k].slice().sort((a, b) => a - b), r = roundFor(k);
    out[k] = { n: s.length, thresholds: QUANTILES.map(q => s.length ? r(quantile(s, q)) : null),
      min: s.length ? r(s[0]) : null, max: s.length ? r(s[s.length - 1]) : null };
  }
  const report = {
    method: 'quantiles of what actually came in, per account kind, from the standard sweep',
    quantiles: QUANTILES, seeds: config.seeds, policies: config.policies, days: config.days, runs: samples.runs,
    accounts: samples.accounts, emptyTries: samples.empty, tries: samples.tries, result: out, sweepRows,
  };
  if (fromAt < 0) fs.writeFileSync(OUT, JSON.stringify({ report, samples }, null, 1));
  console.log(JSON.stringify(report, null, 1));
  if (fromAt < 0) console.log('raw sample: ' + OUT);
  // 30+ accounts, and three distinct boundaries (else two levels would be one).
  const enough = k => { const t = out[k].thresholds; return out[k].n >= 30 && t[0] < t[1] && t[1] < t[2]; };
  if (process.argv.includes('--write')) {
    if (!enough('forage') || !enough('trip')) { console.error('not enough accounts to calibrate (need 30+ forage and 30+ trip); nothing written'); process.exit(1); }
    // A kind with too few accounts keeps no thresholds (placeLore then falls
    // back to the forage ones for it); the sample count says why.
    const levels = {};
    for (const k of KINDS) levels[k] = enough(k) ? out[k].thresholds : null;
    const data = {
      _about: 'placeLore yield thresholds (poor | fair | good | rich boundaries). Written by scripts/place-lore-calibrate.js --write from simulation; do not hand-edit numbers. Change QUANTILES in that script to move the design lever, then rerun.',
      calibrated: { date: new Date().toISOString().slice(0, 10), quantiles: QUANTILES, seeds: config.seeds, policies: config.policies, days: config.days, samples: Object.fromEntries(KINDS.map(k => [k, out[k].n])) },
      levels,
    };
    const p = path.join(ROOT, 'src', 'data', 'place-lore.json');
    fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
    console.log('wrote ' + path.relative(ROOT, p));
  }
}

main().catch(e => { console.error(e); process.exit(1); });
