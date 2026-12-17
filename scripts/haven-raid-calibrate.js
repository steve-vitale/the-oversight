#!/usr/bin/env node
// haven-raid-calibrate.js: sets difficulty-curve.json havenRaidRare.chanceScale
// by simulation (Steve 2026-12-16: "Haven fights should be rare"; 2026-12-15:
// "Thresholds need to be determined by good simulation").
//
// For each candidate scale it runs the haven-fights panel (both reference
// bots, matched screening seeds, never the goal seeds 5001-5016) and reads
// the bearer's FORCED fights on the Haven node per 30 days (a raider that
// reaches the sleeper, a tent breach, any other pending the bearer cannot
// decline; the feast's drawn scavenger is declinable and a fight the bearer
// walks into is chosen, so neither counts). It keeps the LARGEST scale (the
// least change to the game) at which both bots stay at or under TARGET.
// TARGET is our reading of "rare" (agent decision 2026-12-16): at most about
// one forced fight at Haven in a 90-day run. The census before this change
// measured 5 (play-loop bot) to 9.5 (capable) Haven fights a month.
//
// Usage: node scripts/haven-raid-calibrate.js [--from 61001 --n 8] [--days 90]
//          [--scales 1,0.6,0.4,0.25,0.15] [--par 2] [--out dir] [--write]
//        node scripts/haven-raid-calibrate.js --write-from <dir>/calibration.json --write
// --write puts the chosen scale into src/data/difficulty-curve.json.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TARGET = 0.34; // forced Haven-node fights per 30 days, per bot: about one in a 90-day run (agent decision: our reading of "rare")
const from = opt('--from', '61001'), n = opt('--n', '8'), days = opt('--days', '90'), par = opt('--par', '2');
const scales = opt('--scales', '1,0.6,0.4,0.25,0.15').split(',').map(Number).sort((a, b) => b - a);
const outDir = opt('--out', null);
if (outDir) fs.mkdirSync(outDir, { recursive: true });
// --write-from <calibration.json>: write a finished calibration's choice
// without running the panels again.
const fromFile = opt('--write-from', null);
const rows = [];
let prior = null;
if (fromFile) prior = JSON.parse(fs.readFileSync(fromFile, 'utf8'));
for (const sc of (prior ? [] : scales)) {
  const out = outDir ? path.join(outDir, 'panel-scale-' + sc + '.json') : null;
  const a = [path.join(__dirname, 'haven-fights-measure.js'), '--from', from, '--n', n, '--days', days, '--par', par];
  if (out) a.push('--out', out);
  const r = spawnSync(process.execPath, a, { env: Object.assign({}, process.env, { HAVEN_RAID_SCALE: String(sc) }), encoding: 'utf8', maxBuffer: 64 << 20 });
  let summary = null;
  try { summary = JSON.parse(r.stdout); } catch (e) { console.error('scale ' + sc + ': no summary', r.stderr && r.stderr.slice(-400)); }
  const row = { scale: sc, summary };
  rows.push(row);
  const line = Object.entries(summary || {}).map(([p, S]) => `${p}: ${S.havenFightsPer30Days}/30d (forced ${S.forcedPer30Days}), raids ${S.raidsPer30Days}/30d, routs ${S.routs}, famine ends ${S.famineEnd}/${S.runs}`).join(' | ');
  console.log('scale ' + sc + ' -> ' + line);
}
if (prior) rows.push(...prior.rows);
const ok = rows.filter(r => r.summary && Object.values(r.summary).every(S => S.runs > 0 && S.forcedPer30Days <= TARGET));
const pick = ok.length ? ok[0].scale : scales[scales.length - 1];
console.log('chosen chanceScale ' + pick + (ok.length ? ' (largest at or under ' + TARGET + ' forced Haven fights in 30 days for every bot)' : ' (none met the target: the smallest tried)'));
if (outDir && !prior) fs.writeFileSync(path.join(outDir, 'calibration.json'), JSON.stringify({ target: TARGET, from, n, days, scales, chosen: pick, rows }, null, 1));
if (args.includes('--write')) {
  const f = path.join(__dirname, '..', 'src', 'data', 'difficulty-curve.json');
  const raw = fs.readFileSync(f, 'utf8');
  const eol = /\r\n/.test(raw) ? '\r\n' : '\n';
  const j = JSON.parse(raw);
  j.havenRaidRare = {
    chanceScale: pick,
    _doc: 'HAVEN FIGHTS ARE RARE (Steve 2026-12-16: "Haven fights should be rare, but yes if there\'s a monster or human raid, we should give people a chance to basically scatter"). Multiplies the day\'s raid roll (the curve\'s raidChance plus any overtime step) in havenGrowth.js havenRaidTick. Set by scripts/haven-raid-calibrate.js: the largest scale at which both bots are forced into a fight at Haven at most ' + TARGET + ' times in 30 days (about once in a 90-day run) on screening seeds ' + (prior ? prior.from : from) + '+' + (prior ? prior.n : n) + ', ' + (prior ? prior.days : days) + ' days (our reading of rare, agent decision 2026-12-16). Evidence: evidence/2026-12-16/haven-raids.',
  };
  fs.writeFileSync(f, (JSON.stringify(j, null, 2) + '\n').replace(/\n/g, eol));
  console.log('wrote ' + f);
}
