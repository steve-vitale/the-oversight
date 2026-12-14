// build-organicconfirm-b-panels.js — balanced-panel build for arm
// sim-organicconfirm-b (organic defaults-only stack pair, fresh
// band 221101-221116; 120d horizon; clone of
// build-stackflip-b-panels.js). Builds panels in the
// scripts/balance-panel.js schema from the organicconfirm-b
// FIELD-leg per-seed JSONs: before = ROLEFIT=0 ROLEVACANCY=0,
// after = both UNSET (shipped default-ON); NO substrate pins
// either leg (organic), census+capture recorders both legs,
// IDENTICAL seeds — PAIRED. Frozen prereg bars are judge; panel
// is instrument check. Case identity is the seed (pseudo-policy
// 'organicconfirm-b'). Metrics mappable: won, table/entered,
// national, survival30/60, communityLost, villageDeaths.
// Usage: node scripts/build-organicconfirm-b-panels.js --out evidence/2026-12-12/organicconfirm-b-panel
//   --before <dir>[:<dir2>] --after <dir>[:<dir2>] --seeds <csv>
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const REPO = path.join(__dirname, '..');
function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
const BEFORE_DIR = argvVal('--before', path.join(REPO, 'evidence', '2026-12-12', 'perseed-organicconfirm-b-before'));
const AFTER_DIR = argvVal('--after', 'evidence/2026-12-12/perseed-organicconfirm-b-after');
const OUT_PREFIX = (() => { const o = argvVal('--out', path.join(REPO, 'evidence', '2026-12-12', 'organicconfirm-b-panel')); return path.isAbsolute(o) ? o : path.join(REPO, o); })();
const BEFORE_PREFIX = argvVal('--before-prefix', 'organicconfirm-b');
const AFTER_PREFIX = argvVal('--after-prefix', 'organicconfirm-b');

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
  || Array.from({ length: 8 }, (_, i) => 221101 + i);
const POLICIES = ['organicconfirm-b']; // pseudo-policy: case identity is the seed
const DAYS = 120;

function load(dir, leg, prefix, seeds) {
  const dirs = String(dir).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  const rows = [];
  for (const seed of seeds) {
    let fp = null;
    for (const d of dirs) {
      const cand = path.join(d, prefix + '-s' + seed + '-field.json');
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
  // TALKFLIP: table/entered observed (sitting, ruling 665).
  const sat = ((r.sitSummary || {}).sitverbSat || 0) > 0 ||
    (r.secondlinkDaily || []).some(x => x && x.table && x.table.done);
  m.table = sat ? 1 : 0; m.entered = sat ? 1 : 0;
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
    observerDigest: 'organicconfirm-b-instrument-v1',
    contractDigest: contractDigest,
    sources: {},
    options: {
      days: DAYS, policies: POLICIES, seeds: seeds, region: null,
      origin: 'sim-organicconfirm-b',
      flags: {},
      nodeVersion: process.version,
    },
    rows: rows.map(function (x) {
      return {
        row: { policy: 'organicconfirm-b', seed: x.seed, corpus: x.run },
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
  const beforeRows = load(BEFORE_DIR, 'organicconfirm-b-before', BEFORE_PREFIX, SEEDS);
  const afterRows = load(AFTER_DIR, 'organicconfirm-b-after', AFTER_PREFIX, AFTER_SEEDS);
  const beforePath = OUT_PREFIX + '-before.json.gz';
  const afterPath = OUT_PREFIX + '-after.json.gz';
  fs.writeFileSync(beforePath, zlib.gzipSync(JSON.stringify(buildPanel(beforeRows, SEEDS)) + '\n'));
  fs.writeFileSync(afterPath, zlib.gzipSync(JSON.stringify(buildPanel(afterRows, AFTER_SEEDS)) + '\n'));
  console.log('wrote ' + beforePath + ' + ' + afterPath);
  console.log('compare with: node scripts/balance-panel.js compare --before ' + beforePath + ' --after ' + afterPath + ' --out ' + OUT_PREFIX);
}

if (require.main === module) main();
