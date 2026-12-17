#!/usr/bin/env node
// forage-raid-measure.js: runs forage-raid-probe.js on a panel of matched
// seeds (screening seeds, never the goal seeds 5001-5016), one child per
// run (one harness per process), and summarises: foraging per trip-day and
// per run-day, trips, stores and foragers out by fortnight, run ends,
// scatterings and adoptions (with what the adopted haven held and how long
// it lasted).
//
// Usage: node scripts/forage-raid-measure.js --arm <name>[:scale[:mutant.json]] ...
//          [--from 61001 --n 16 --days 90 --par 2 --policy capable] --raw <dir> [--out summary.json]
// An arm names a raid scale (HAVEN_RAID_SCALE) and optionally a SIM_MUTANT
// file (an experiment, never a change to the checkout). Raw per-run output
// goes to --raw (keep it off the repo, evidence rule 2026-12-16).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const arms = [];
args.forEach((a, i) => { if (a === '--arm') { const [name, scale, mutant] = args[i + 1].split(':'); arms.push({ name, scale: scale || null, mutant: mutant || null }); } });
const from = Number(opt('--from', 61001)), n = Number(opt('--n', 16)), days = Number(opt('--days', 90)), par = Math.min(2, Number(opt('--par', 2)));
const policy = opt('--policy', 'capable');
const raw = opt('--raw', null), outFile = opt('--out', null);
if (!raw || !arms.length) { console.error('need --raw <dir> and at least one --arm'); process.exit(2); }
if (from >= 5001 && from <= 5016) { console.error('goal seeds are not for this'); process.exit(2); }
fs.mkdirSync(raw, { recursive: true });

function runOne(arm, seed) {
  const f = path.join(raw, `s${arm.name}-${seed}.json`);
  if (fs.existsSync(f) && fs.statSync(f).size > 0) return Promise.resolve(f);
  const env = Object.assign({}, process.env, { SEED: String(seed), DAYS: String(days), POLICY: policy, OUT: f });
  if (arm.scale != null) env.HAVEN_RAID_SCALE = arm.scale;
  if (arm.mutant) env.SIM_MUTANT = arm.mutant; else delete env.SIM_MUTANT;
  return new Promise(res => {
    const err = fs.openSync(path.join(raw, `e${arm.name}-${seed}.txt`), 'w');
    const c = spawn(process.execPath, [path.join(__dirname, 'forage-raid-probe.js')], { env, stdio: ['ignore', 'ignore', err] });
    c.on('exit', code => { fs.closeSync(err); if (code) console.warn(`[forage-measure] ${arm.name} ${seed} exit ${code}`); res(f); });
  });
}

function summarise(arm) {
  const A = { runs: 0, end: 0, alive: 0, raids: 0, trips: 0, kcal: 0, tdays: 0, runDays: 0, ends: {}, scat: 0, adopt: 0, byDay: {} };
  const adoptions = [];
  for (let seed = from; seed < from + n; seed++) {
    const f = path.join(raw, `s${arm.name}-${seed}.json`);
    if (!fs.existsSync(f)) continue;
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    A.runs++; A.end += r.day; A.raids += r.raids; A.runDays += r.day;
    if (!r.over) A.alive++;
    const e = r.runEnd || 'alive'; A.ends[e] = (A.ends[e] || 0) + 1;
    for (const t of r.trips) { A.trips++; A.kcal += t.kcal; A.tdays += Math.max(1, t.duration) / 4; }
    for (const d of r.days) {
      const b = Math.floor(d.day / 15) * 15;
      const x = A.byDay[b] = A.byDay[b] || { n: 0, pantry: 0, foraging: 0, living: 0 };
      x.n++; x.pantry += d.pantry; x.foraging += d.foraging; x.living += d.living;
    }
    if (r.scatter) { A.scat++; if (r.scatter.adoptedDay != null) A.adopt++; }
    for (const ad of (r.adoptions || [])) {
      const after = r.days.filter(d => d.day >= ad.day);
      const firstHungry = after.find(d => d.hungryStreak >= 3);
      adoptions.push({ seed, day: ad.day, theirKcal: ad.ovPantryKcal, theirPopulation: ad.ovPopulation, newPantry: ad.newPantry, mouths: ad.roster, daysOfFood: +(ad.newPantry / (Math.max(1, ad.roster) * 2000)).toFixed(2), runEnd: r.runEnd, livedAfter: r.day - ad.day, firstHungryStreakDay: firstHungry ? firstHungry.day : null, tripsAfter: r.trips.filter(t => t.day >= ad.day).length });
    }
  }
  return {
    runs: A.runs, meanEndDay: +(A.end / Math.max(1, A.runs)).toFixed(1), aliveAtEnd: A.alive, ends: A.ends, raids: A.raids, scatters: A.scat, adopted: A.adopt,
    trips: A.trips, tripsPerRunDay: +(A.trips / Math.max(1, A.runDays)).toFixed(3), kcalPerTripDay: Math.round(A.kcal / Math.max(1, A.tdays)), tripKcalPerRunDay: Math.round(A.kcal / Math.max(1, A.runDays)),
    byFortnight: Object.fromEntries(Object.entries(A.byDay).map(([k, x]) => [k, { samples: x.n, pantry: Math.round(x.pantry / x.n), outForaging: +(x.foraging / x.n).toFixed(2), living: +(x.living / x.n).toFixed(1) }])),
    adoptions,
  };
}

(async () => {
  const jobs = [];
  for (const arm of arms) for (let s = from; s < from + n; s++) jobs.push([arm, s]);
  let i = 0;
  const worker = async () => { while (i < jobs.length) { const [arm, s] = jobs[i++]; await runOne(arm, s); } };
  await Promise.all(Array.from({ length: par }, worker));
  const out = { from, n, days, policy, arms: {} };
  for (const arm of arms) out.arms[arm.name] = Object.assign({ scale: arm.scale, mutant: arm.mutant ? path.basename(arm.mutant) : null }, summarise(arm));
  const s = JSON.stringify(out, null, 1);
  if (outFile) fs.writeFileSync(outFile, s); else process.stdout.write(s + '\n');
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
