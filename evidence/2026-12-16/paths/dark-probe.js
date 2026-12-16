#!/usr/bin/env node
// dark-probe.js: why does the dark road lose its doors? (gap 4, 2026-12-16)
// One run of reference-dark (ROAD_HOLD=1, as paths-win road:dark) per process;
// at the end it reads, without changing anything, the Table's close records
// (table.js tableClose: path, branch, main read, have, bar, day), the failed
// doors, the door chosen, the dark counters and the run end.
// Run from the repo root (one seed per process, the harness never runs twice):
//   ROAD_HOLD=1 SEED=27008 DAYS=250 node evidence/2026-12-16/paths/dark-probe.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { runComparison } = require(path.join(ROOT, 'scripts', 'sweep-compare'));
const { collect } = require(path.join(ROOT, 'scripts', 'scorecard'));

(async () => {
  const seed = Number(process.env.SEED || 27008), days = Number(process.env.DAYS || 250);
  const policy = process.env.POLICY || 'reference-dark';
  let table = null;
  const rep = await runComparison({
    label: 'dark-probe', seeds: [seed], policies: [policy], days,
    extraMetrics: (Game) => {
      const prog = ((Game.state || {}).scholar || {}).prog || {};
      const T = prog.table || {};
      table = { path: T.path || null, branch: T.branch || null, seat: T.seat || null, result: T.result || null, closes: T.closes || [], failedDoors: T.failedDoors || [], opening: T.opening ? { path: T.opening.path, open: T.opening.open } : null };
      return collect(Game);
    },
  });
  const row = rep.runs[0] || {};
  const x = row.extra || {};
  const diag = (row.policyDiagnostics || {});
  const dark = {};
  for (const [k, v] of Object.entries(diag)) if (/^dark|^cap(Greedy|Trial|TablePath|Lean)/.test(k)) dark[k] = v;
  process.stdout.write(JSON.stringify({ seed, policy, won: !!row.won, day: row.gameDays || row.days, runEnd: x.runEnd || row.endReason, tablePath: x.tablePath, tableBranch: x.tableBranch, seatKind: x.seatKind, table, dark }) + '\n');
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
