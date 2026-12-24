// capdampscreen-screen-20261218.js — control-only screen
// summary (arm sim-capdampscreen-a). Reads screen corpus,
// applies FROZEN selection (control lag>=3 AND empty>=1,
// seed order), writes screen summary JSON. Selection is
// disclosed; paired terms still judged on screened seeds.
// Usage: node scripts/capdampscreen-screen-20261218.js [poolCsv] [outJson]
'use strict';
const path = require('path');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const fs = require('fs');
const FD = require(path.join(__dirname, 'fulldeed-analyze-20261212'));
const AN = require(path.join(__dirname, 'capdampscreen-analyze-20261218'));
const pool = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
if (!pool.length) { console.error('poolCsv required'); process.exit(2); }
const dir = process.env.SCREEN_DIR || path.join(__dirname, '..',
  'evidence', '2026-12-18', 'perseed-capdampscreen-a', 'screen');
const rows = pool.map(seed => {
  const j = JSON.parse(MG.readText(path.join(dir,
    'capdampscreen-control-s' + seed + '.json')));
  const r = FD.classifySeed(j);
  const sp = AN.spendOf(j);
  return { seed, cls: r.cls, sitDay: r.sitDay, seat: r.seatAtSit,
    national: r.national, won: r.won, fullEver: r.fullEver,
    wave5: r.wave5, lost: r.lost, gameDays: r.gameDays,
    people: r.personDeaths, errors: r.errors,
    utterances: sp.utts.length, lagDays: sp.lagDays,
    emptyLagDays: sp.emptyLagDays, capZoneLagDays: sp.capZoneLagDays,
    lesserDays: sp.lesserDays, capStateDays: sp.capStateDays,
    lastGateDawnDay: sp.lastGateReachedDay,
    lastGateCensusDay: sp.lastGateCensusDay,
    lastGateVoiced: sp.lastGateVoiced, lagEvents: sp.lagEvents };
});
const selected = AN.selectSeeds(rows);
const lagPos = rows.filter(r => r.lagDays > 0);
const out = { pool, n: rows.length, selected,
  incidence: selected.length + '/' + rows.length,
  lagPositive: lagPos.length,
  poolLagDays: rows.reduce((t, r) => t + r.lagDays, 0),
  poolEmptyLagDays: rows.reduce((t, r) => t + r.emptyLagDays, 0),
  errors: rows.reduce((t, r) => t + r.errors, 0), rows };
if (process.argv[3]) fs.writeFileSync(process.argv[3],
  JSON.stringify(out, null, 2) + '\n');
for (const r of rows) console.log(JSON.stringify(r));
console.log(JSON.stringify({ n: out.n, selected, incidence: out.incidence,
  lagPositive: out.lagPositive, poolLagDays: out.poolLagDays,
  poolEmptyLagDays: out.poolEmptyLagDays, errors: out.errors }));
