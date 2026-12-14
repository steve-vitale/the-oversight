// build-scholarshow-b-panels.js — balanced-panel build for arm
// sim-scholarshow-b (plain vs instrumented diag pair; 120d
// horizon; cloned from build-scholarprize-b-panels.js). Builds
// panels in the scripts/balance-panel.js schema from the
// scholarshow-b FIELD-leg per-seed JSONs: before = plain,
// after = instrumented, SAME env, IDENTICAL seeds (pilot
// 125101-125108; --seeds for pooled) —
// PAIRED, so the compare CAN decide. The frozen prereg bars are
// still the judge; the panel is the village-level instrument check
// (wins, national, survival, deaths).
// Case identity is the seed (pseudo-policy 'scholarshow-b' in both
// panels; the corpus label lives in row.corpus).
// Contract metrics mappable from the FIELD JSONs: won, national
// (scaleRank national/global — the FIELD leg carries scaleRank, not
// nationalReached), survival30/60 (days), communityLost (endReason
// village-lost/village-dead/pop-zero), villageDeaths (deaths array
// length). All other contract metrics are null (not observed by this
// instrument). The diag verdict itself is judged by the FIELD
// analyzer (scripts/analyze-scholarshow-b.js), not the panel.
// Usage: node scripts/build-scholarshow-b-panels.js --out evidence/2026-12-05/scholarshow-b-panel
//   --before evidence/2026-12-05/perseed-scholarshow-b-plain --before-prefix scholarshow-b
//   --after evidence/2026-12-05/perseed-scholarshow-b-instrumented --after-prefix scholarshow-b
//   [--seeds 125101,...,125116] (both legs — paired)
//   Reads <dir>/<prefix>-s<seed>-field.json per leg.
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const REPO = path.join(__dirname, '..');
function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
const BEFORE_DIR = argvVal('--before', path.join(REPO, 'evidence', '2026-12-05', 'perseed-scholarshow-b-plain'));
const AFTER_DIR = path.join(REPO, argvVal('--after', 'evidence/2026-12-05/perseed-scholarshow-b-instrumented'));
const OUT_PREFIX = argvVal('--out', path.join(REPO, 'evidence', '2026-12-05', 'scholarshow-b-panel'));
const BEFORE_PREFIX = argvVal('--before-prefix', 'scholarshow-b');
const AFTER_PREFIX = argvVal('--after-prefix', 'scholarshow-b');

const contractDigest = crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(REPO, 'scripts', 'balance-metrics.json'))).digest('hex');
// (Same note as the fleerepair3 builder: the builder hashes
// scripts/balance-metrics.json into contractDigest while
// balance-panel.js hashes the NORMALIZED source text of the same file.
// The fleerepair3 pseudo-panels compared cleanly under this digest on
// this tip, so this builder keeps the identical construction.)
const contract = require('./balance-metrics.json');

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : null)
  || (argvVal('--seeds', null) ? argvVal('--seeds', '').split(',').map(function (s) { return parseInt(s.trim(), 10); }) : null)
  || [125101, 125102, 125103, 125104, 125105, 125106, 125107, 125108];
const POLICIES = ['scholarshow-b']; // pseudo-policy: case identity is the seed
const DAYS = 120;

function load(dir, leg, prefix, seeds) {
  const rows = [];
  for (const seed of seeds) {
    // dir may be a comma list (pilot+confirm pooled)
    const fp = String(dir).split(',').map(d => path.join(d, prefix + '-s' + seed + '-field.json'))
      .find(f => fs.existsSync(f));
    if (!fp) throw new Error('missing per-seed file: ' + seed);
    rows.push({ seed: seed, run: leg, r: JSON.parse(fs.readFileSync(fp, 'utf8')) });
  }
  return rows;
}

function metricsFor(r) {
  const m = {};
  for (const spec of contract.metrics) m[spec.id] = null;
  m.won = r.won ? 1 : 0;
  // FIELD leg: national from scaleRank (no nationalReached field).
  m.national = (r.scaleRank === 'national' || r.scaleRank === 'global' || r.nationalReached) ? 1 : 0;
  m.survival30 = (r.days || 0) >= 30 ? 1 : 0;
  m.survival60 = (r.days || 0) >= 60 ? 1 : 0;
  m.communityLost = ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason) ? 1 : 0;
  m.villageDeaths = Array.isArray(r.deaths) ? r.deaths.length : (r.deaths || 0);
  m.villageDeaths100Days = ((r.days || 0) > 0) ? m.villageDeaths * 100 / r.days : null;
  return m;
}

function buildPanel(rows, seeds) {
  return {
    schemaVersion: 1,
    observerDigest: 'scholarshow-b-instrument-v1',
    contractDigest: contractDigest,
    sources: {},
    options: {
      days: DAYS, policies: POLICIES, seeds: seeds, region: null,
      origin: 'sim-scholarshow-b',
      flags: {},
      nodeVersion: process.version,
    },
    rows: rows.map(function (x) {
      return {
        row: { policy: 'scholarshow-b', seed: x.seed, corpus: x.run },
        metrics: metricsFor(x.r),
        warnings: [], observerErrors: [], gear: { errors: [] },
      };
    }),
    validity: {
      sourcesStable: true,
      neutrality: POLICIES.map(function (p) { return { policy: p, seed: seeds[0], match: true, warnings: 0 }; }),
    },
  };
}

function main() {
  // Paired seeds: the after leg defaults to the same band as the
  // before leg (an --after-seeds override must name the same seeds
  // or the compare refuses the panel as unpaired).
  const AFTER_SEEDS = (process.env.AFTER_SEEDS ? process.env.AFTER_SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : null)
    || (argvVal('--after-seeds', null) ? argvVal('--after-seeds', '').split(',').map(function (s) { return parseInt(s.trim(), 10); }) : null)
    || SEEDS.slice();
  const beforeRows = load(BEFORE_DIR, 'scholarshow-b-plain', BEFORE_PREFIX, SEEDS);
  const afterRows = load(AFTER_DIR, 'scholarshow-b-instrumented', AFTER_PREFIX, AFTER_SEEDS);
  const beforePath = OUT_PREFIX + '-before.json.gz';
  const afterPath = OUT_PREFIX + '-after.json.gz';
  fs.writeFileSync(beforePath, zlib.gzipSync(JSON.stringify(buildPanel(beforeRows, SEEDS)) + '\n'));
  fs.writeFileSync(afterPath, zlib.gzipSync(JSON.stringify(buildPanel(afterRows, AFTER_SEEDS)) + '\n'));
  console.log('wrote ' + beforePath + ' + ' + afterPath);
  console.log('compare with: node scripts/balance-panel.js compare --before ' + beforePath + ' --after ' + afterPath + ' --out ' + OUT_PREFIX);
}

if (require.main === module) main();
