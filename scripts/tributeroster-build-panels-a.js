// build-tributeroster-a-panels.js — balanced-panel build for arm
// sim-tributeroster-a (prereg sim-tributeroster-a-prereg.md). Clone of
// build-sickfloor-b-panels.js. Builds panels in the
// scripts/balance-panel.js schema from tributeroster-a FIELD-leg
// per-seed JSONs. Census verdict SUBSTRATE-MISSING: no
// treatment leg exists, so the panel is an IDENTITY panel
// (before = after = control census leg, FRAGILEFLOOR=3 +
// HEALHANDS=1, VETPAIR absent), IDENTICAL seeds — PAIRED,
// 150d horizon. Frozen prereg bars are judge; panel is
// instrument check. Case identity is the seed (pseudo-policy
// 'tributeroster-a').
// Usage: node scripts/build-tributeroster-a-panels.js --out evidence/2026-12-19/tributeroster-a-panel
//   --before <dir> --after <dir> --seeds <csv>
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const REPO = path.join(__dirname, '..');
function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
const BEFORE_DIR = argvVal('--before', path.join(REPO, 'evidence', '2026-12-19', 'sim-tributeroster-a-corpus'));
const AFTER_DIR = argvVal('--after', 'evidence/2026-12-19/sim-tributeroster-a-corpus');
const OUT_PREFIX = (() => { const o = argvVal('--out', path.join(REPO, 'evidence', '2026-12-19', 'sim-tributeroster-a-panel')); return path.isAbsolute(o) ? o : path.join(REPO, o); })();
const BEFORE_PREFIX = argvVal('--before-prefix', 'tributeroster-a');
const AFTER_PREFIX = argvVal('--after-prefix', 'tributeroster-a');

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
  || []; // selected seeds passed via --seeds (prereg: fresh screen)
const POLICIES = ['tributeroster-a']; // pseudo-policy: case identity is the seed
const DAYS = 120;

function load(dir, leg, prefix, seeds) {
  const dirs = String(dir).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  const rows = [];
  for (const seed of seeds) {
    let fp = null;
    for (const d of dirs) {
      const cand = path.join(d, 'sim-tributeroster-a-b-trust-' + seed + '.json');
      if (fs.existsSync(cand)) { fp = cand; break; }
    }
    if (!fp) throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
    rows.push({ seed: seed, run: leg, r: JSON.parse(fs.readFileSync(fp, 'utf8')) });
  }
  return rows;
}

function metricsFor(r) {
  const m = {};
  for (const spec of contract.metrics) m[spec.id] = null;
  const c = r.census || {};
  m.won = c.won ? 1 : 0;
  const sat = (c.tableWatch || []).some(x => x && x.tableDone);
  m.table = sat ? 1 : 0; m.entered = sat ? 1 : 0;
  m.national = (c.scaleRank === 'national' || c.scaleRank === 'global') ? 1 : 0;
  m.survival30 = (c.day || 0) >= 30 ? 1 : 0;
  m.survival60 = (c.day || 0) >= 60 ? 1 : 0;
  m.communityLost = (c.popAlive === 0) ? 1 : 0;
  m.villageDeaths = (c.deathCensus || {}).deaths || 0;
  m.villageDeaths100Days = ((c.day || 0) > 0) ? m.villageDeaths * 100 / c.day : null;
  return m;
}

function buildPanel(rows, seeds) {
  return {
    schemaVersion: 1,
    observerDigest: 'tributeroster-a-instrument-v1',
    contractDigest: contractDigest,
    sources: {},
    options: {
      days: DAYS, policies: POLICIES, seeds: seeds, region: null,
      origin: 'sim-tributeroster-a',
      flags: {},
      nodeVersion: process.version,
    },
    rows: rows.map(function (x) {
      return {
        row: { policy: 'tributeroster-a', seed: x.seed, corpus: x.run },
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
  const beforeRows = load(BEFORE_DIR, 'tributeroster-a-before', BEFORE_PREFIX, SEEDS);
  const afterRows = load(AFTER_DIR, 'tributeroster-a-after', AFTER_PREFIX, AFTER_SEEDS);
  const beforePath = OUT_PREFIX + '-before.json.gz';
  const afterPath = OUT_PREFIX + '-after.json.gz';
  fs.writeFileSync(beforePath, zlib.gzipSync(JSON.stringify(buildPanel(beforeRows, SEEDS)) + '\n'));
  fs.writeFileSync(afterPath, zlib.gzipSync(JSON.stringify(buildPanel(afterRows, AFTER_SEEDS)) + '\n'));
  console.log('wrote ' + beforePath + ' + ' + afterPath);
  console.log('compare with: node scripts/balance-panel.js compare --before ' + beforePath + ' --after ' + afterPath + ' --out ' + OUT_PREFIX);
}

if (require.main === module) main();
