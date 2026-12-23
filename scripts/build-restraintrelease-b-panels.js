// build-restraintrelease-b-panels.js — balanced-panel build for
// arm sim-restraintrelease-b from the paired per-seed corpus
// (before = control, after = --after-leg variant, substrate
// TRADEPEER/CHARTERCOURT/COURTWARM/OPINIONWARM=1 all legs,
// pilot seeds 278101-278108, 150d). Frozen
// prereg bars are the judge; panel is the §15 instrument
// check. Metrics mappable: won, table/entered (sit ok),
// national (daily nationalLive), survival30/60,
// communityLost, villageDeaths. Others null.
// Usage: node scripts/build-restraintrelease-b-panels.js
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const REPO = path.join(__dirname, '..');
function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
const BEFORE_DIR = argvVal('--before', path.join(REPO, 'evidence', '2026-12-19', 'perseed-restraintrelease-b'));
const AFTER_DIR = argvVal('--after', 'evidence/2026-12-19/perseed-restraintrelease-b');
const OUT_PREFIX = (() => { const o = argvVal('--out', path.join(REPO, 'evidence', '2026-12-19', 'restraintrelease-b-panel')); return path.isAbsolute(o) ? o : path.join(REPO, o); })();
const BEFORE_PREFIX = argvVal('--before-prefix', 'restraintrelease-b');
const AFTER_PREFIX = argvVal('--after-prefix', 'restraintrelease-b');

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
  || Array.from({ length: 8 }, (_, i) => 278101 + i);
const POLICIES = ['restraintrelease-b'];
const AFTER_LEG = argvVal('--after-leg', 'target'); // pseudo-policy: case identity is the seed
const DAYS = 150;

function load(dir, leg, prefix, seeds) {
  const dirs = String(dir).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  const rows = [];
  for (const seed of seeds) {
    let fp = null;
    for (const d of dirs) {
      const cand = path.join(d, prefix + '-' + leg + '-s' + seed + '.json');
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
  m.won = r.won ? 1 : 0;
  const sat = (r.sitAttempts || []).some(a => a.ret && a.ret.ok);
  m.table = sat ? 1 : 0; m.entered = sat ? 1 : 0;
  m.national = (r.daily || []).some(d => d.nationalLive) ? 1 : 0;
  m.survival30 = (r.gameDays || 0) >= 30 ? 1 : 0;
  m.survival60 = (r.gameDays || 0) >= 60 ? 1 : 0;
  m.communityLost = r.villageLost ? 1 : 0;
  m.villageDeaths = Array.isArray(r.deaths) ? r.deaths.length : (r.deaths || 0);
  m.villageDeaths100Days = ((r.gameDays || 0) > 0) ? m.villageDeaths * 100 / r.gameDays : null;
  return m;
}

function buildPanel(rows, seeds) {
  return {
    schemaVersion: 1,
    observerDigest: 'restraintrelease-b-instrument-v1',
    contractDigest: contractDigest,
    sources: {},
    options: {
      days: DAYS, policies: POLICIES, seeds: seeds, region: null,
      origin: 'sim-restraintrelease-b',
      flags: {},
      nodeVersion: process.version,
    },
    rows: rows.map(function (x) {
      return {
        row: { policy: 'restraintrelease-b', seed: x.seed, corpus: x.run },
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
  const beforeRows = load(BEFORE_DIR, 'control', BEFORE_PREFIX, SEEDS);
  const afterRows = load(AFTER_DIR, AFTER_LEG, AFTER_PREFIX, AFTER_SEEDS);
  const beforePath = OUT_PREFIX + '-before.json.gz';
  const afterPath = OUT_PREFIX + '-after.json.gz';
  fs.writeFileSync(beforePath, zlib.gzipSync(JSON.stringify(buildPanel(beforeRows, SEEDS)) + '\n'));
  fs.writeFileSync(afterPath, zlib.gzipSync(JSON.stringify(buildPanel(afterRows, AFTER_SEEDS)) + '\n'));
  console.log('wrote ' + beforePath + ' + ' + afterPath);
  console.log('compare with: node scripts/balance-panel.js compare --before ' + beforePath + ' --after ' + afterPath + ' --out ' + OUT_PREFIX);
}

if (require.main === module) main();
