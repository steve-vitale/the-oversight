#!/usr/bin/env node
// garden-calibrate.js: sets gardening.json yieldScale by simulation
// (Steve 2026-12-15: "Thresholds need to be determined by good simulation"
// and "Gardens need to be worth it if they're going to take that long and
// require so much care"; 2026-10-20: "Gardens are only a little effective
// without a character who has invested in gardening abilities etc.").
//
// It runs the ordinary garden (probe arm ordinarygarden: nobody can cast) on
// the SCREENING seeds, never the goal seeds, for each candidate scale, and
// measures what goals-eval measures: food the garden delivered per day of
// work put into it, against food a foraging trip brought home per day away.
// The chosen scale is the smallest whose ordinary garden is worth its work
// (ratio >= target, both policies): a little better than foraging, never
// tuned up to the magic garden. Magic then multiplies from there.
//
// Runs land varied, as goals-eval's do (Steve 2026-12-18: "Sims should
// vary."); SIM_LANDING=fixed for the old landing.
//
// Usage: node scripts/garden-calibrate.js [--scales 1,2,3,4,6] [--days 90]
//        [--target 1.0] [--par 10] [--out <dir>] [--write] [--settled]
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { MEASURE } = require('./goals-eval.js');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SCREEN = [7, 42, 99, 1234, 555, 777, 2026, 31337, 3, 5, 11, 13, 21, 64, 128, 256];
const GOAL_SEEDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals.json'), 'utf8')).seeds;
if (SCREEN.some(s => GOAL_SEEDS.includes(s))) throw Error('screening seeds overlap the goal seeds');
const scales = opt('--scales', '1,2,3,4,6,8').split(',').map(Number);
const days = Number(opt('--days', 90));
const target = Number(opt('--target', 1.0));
const par = Number(opt('--par', Math.max(1, Math.min(10, os.cpus().length - 2))));
const policies = opt('--policies', 'capable,playloop').split(',');
// --settled: neighbours hold split deals, so raids never stage (what the
// garden gives once they are handled). Never written to the game: a scale
// chosen under it would price the garden for a world without raids.
const settled = args.includes('--settled');
if (settled && args.includes('--write')) throw Error('--settled measures a world without raids; it never writes yieldScale');

function probe(job, tmp) {
  return new Promise(resolve => {
    const out = path.join(tmp, `${job.policy}-${job.scale}-${job.seed}.json`);
    const env = Object.assign({}, process.env, { SEED: String(job.seed), POLICY: job.policy, DAYS: String(days), ARM: 'ordinarygarden', GARDEN_YIELD_SCALE: String(job.scale), OUT: out, SIM_LANDING: process.env.SIM_LANDING || 'varied' }, settled ? { NEIGHBOURS_SETTLED: '1' } : {});
    delete env.SIM_MUTANT;
    const c = spawn(process.execPath, [path.join(__dirname, 'goals-probe.js')], { cwd: ROOT, env, stdio: 'ignore' });
    c.on('close', code => resolve(code === 0 && fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { error: code, job }));
  });
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gcal-'));
  const jobs = [];
  for (const scale of scales) for (const policy of policies) for (const seed of SCREEN) jobs.push({ scale, policy, seed });
  console.log(`garden-calibrate: ${jobs.length} runs (${scales.length} scales x ${policies.length} policies x ${SCREEN.length} screening seeds, ${days} days), par ${par}`);
  const res = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: par }, async () => { while (next < jobs.length) { const i = next++; res[i] = await probe(jobs[i], tmp); } }));
  fs.rmSync(tmp, { recursive: true, force: true });
  const goal = { threshold: { ratioMin: target, laborDaysMin: 20 } };
  const table = [];
  for (const scale of scales) {
    const row = { scale };
    for (const policy of policies) {
      const runs = res.filter((r, i) => jobs[i].scale === scale && jobs[i].policy === policy);
      const bad = runs.filter(r => r.error).length;
      const m = bad ? { met: false, metrics: { error: bad + ' runs failed' } } : MEASURE['gardens-worth-it']({ none: runs }, goal);
      row[policy] = Object.assign({ met: m.met }, m.metrics);
      row[policy].alive = bad ? null : Math.round(runs.reduce((t, r) => t + r.alive, 0) / runs.length * 100) / 100;
    }
    row.met = policies.every(p => row[p].met);
    table.push(row);
    console.log(`scale ${String(scale).padEnd(4)} ${policies.map(p => `${p}: ratio ${row[p].ratio} (${row[p].gardenKcalPerDay}/${row[p].forageKcalPerDay} kcal/day, ${row[p].gardenWorkDays} work-days, ${row[p].harvests} harvests, alive ${row[p].alive})`).join('  ')}${row.met ? '  <- worth it' : ''}`);
  }
  const chosen = table.find(r => r.met);
  console.log(chosen ? `\nchosen yieldScale ${chosen.scale}: the smallest scale whose ordinary garden is worth its work for every policy` : '\nno candidate scale makes the ordinary garden worth its work; widen --scales');
  const outDir = opt('--out', null);
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'garden-calibrate.json'), JSON.stringify({ screeningSeeds: SCREEN, days, target, policies, scales, table, chosen: chosen ? chosen.scale : null, node: process.version }, null, 1));
  }
  if (args.includes('--write')) {
    if (!chosen) process.exit(1);
    const p = path.join(ROOT, 'src/data/gardening.json');
    const s = fs.readFileSync(p, 'utf8');
    const n = s.replace(/"yieldScale": [0-9.]+/, `"yieldScale": ${chosen.scale}`);
    if (n === s && !s.includes(`"yieldScale": ${chosen.scale}`)) throw Error('yieldScale not found in gardening.json');
    fs.writeFileSync(p, n);
    console.log('wrote yieldScale ' + chosen.scale + ' to src/data/gardening.json');
  }
})().catch(e => { console.error(e); process.exit(2); });
