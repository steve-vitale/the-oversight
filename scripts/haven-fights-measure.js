#!/usr/bin/env node
// haven-fights-measure.js: the panel for haven-fights-probe.js. One child per
// (policy, seed), at most --par at once (shared machine: 2).
// Usage: node scripts/haven-fights-measure.js [--seeds a,b|--from N --n K]
//        [--policies capable,playloop] [--days 90] [--par 2] [--out file.json]
// Prints, per policy: Haven fights per run by cause (contests counted apart:
// the System's arena comes wherever the bearer stands), raids, routs,
// scatterings and adoptions.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const from = Number(opt('--from', 61001)), n = Number(opt('--n', 8));
const seeds = opt('--seeds', null) ? opt('--seeds').split(',').map(Number) : Array.from({ length: n }, (_, i) => from + i);
const policies = opt('--policies', 'capable,playloop').split(',');
const days = Number(opt('--days', 90)), par = Math.max(1, Math.min(4, Number(opt('--par', 2))));
const out = opt('--out', null);
if (seeds.some(s => s >= 5001 && s <= 5016)) { console.error('goal seeds 5001-5016 are a holdout'); process.exit(2); }

// Fights that came for the bearer (a raider at the bedroll, a beast in the
// tent, a pending encounter the bearer did not call); the rest the bearer
// chose (a sortie at the treeline, facing a feast's draw, a strike). A
// raider still standing on Haven's tile ambushes from there (monsterTurn),
// so its fights count as forced too.
const FORCED = { 'raid-night': 1, tent: 1, 'pending-other': 1, raider: 1 };
const jobs = [];
for (const p of policies) for (const s of seeds) jobs.push({ p, s });
const results = [];
function run1(j) {
  return new Promise(res => {
    const env = Object.assign({}, process.env, { SEED: String(j.s), POLICY: j.p, DAYS: String(days) });
    delete env.OUT;
    const ch = spawn(process.execPath, [path.join(__dirname, 'haven-fights-probe.js')], { env, stdio: ['ignore', 'pipe', 'ignore'] });
    let buf = '';
    const t = setTimeout(() => ch.kill(), 15 * 60 * 1000);
    ch.stdout.on('data', d => { buf += d; });
    ch.on('close', () => { clearTimeout(t); try { results.push(JSON.parse(buf.trim().split('\n').pop())); } catch (e) { results.push({ seed: j.s, policy: j.p, error: 'no output' }); } res(); });
  });
}
(async () => {
  let i = 0;
  await Promise.all(Array.from({ length: par }, async () => { while (i < jobs.length) await run1(jobs[i++]); }));
  const summary = {};
  for (const p of policies) {
    const rs = results.filter(r => r.policy === p && !r.error);
    const S = { forced: 0, runs: rs.length, errors: results.filter(r => r.policy === p && r.error).length, havenFights: 0, nearFights: 0, contestFights: 0, byCause: {}, raids: 0, routs: 0, scatters: 0, adopted: 0, scatterDied: 0, famineEnd: 0, runsWithHavenFight: 0, runDays: 0, refused: 0 };
    for (const r of rs) {
      const nonContest = r.fights.filter(f => f.cause !== 'contest');
      S.havenFights += nonContest.length; S.contestFights += r.fights.length - nonContest.length;
      if (nonContest.length) S.runsWithHavenFight++;
      for (const f of nonContest) { S.byCause[f.cause] = (S.byCause[f.cause] || 0) + 1; if (FORCED[f.cause]) S.forced++; }
      for (const k in (r.refused || {})) S.refused += r.refused[k];
      S.nearFights += r.nearFights || 0; S.raids += r.raids; S.routs += r.routs; S.runDays += r.day || 0;
      if (r.scatter) { S.scatters++; if (r.scatter.adopted) S.adopted++; if (r.scatter.ended) S.scatterDied++; }
      if (r.runEnd === 'village-lost:scattered') S.famineEnd++;
    }
    S.forcedPer30Days = S.runDays ? +(30 * S.forced / S.runDays).toFixed(2) : null;
    S.raidsPer30Days = S.runDays ? +(30 * S.raids / S.runDays).toFixed(2) : null;
    S.havenFightsPerRun = rs.length ? +(S.havenFights / rs.length).toFixed(2) : null;
    S.havenFightsPer30Days = S.runDays ? +(30 * S.havenFights / S.runDays).toFixed(2) : null;
    summary[p] = S;
  }
  const rep = { seeds, policies, days, summary, results };
  if (out) fs.writeFileSync(out, JSON.stringify(rep));
  console.log(JSON.stringify(summary, null, 1));
})();
