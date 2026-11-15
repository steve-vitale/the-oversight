#!/usr/bin/env node
'use strict';
// stage-reach.js: when does each progression stage arrive, and what does it
// bring? (2026-11-15, Steve: "Make sure each progression is more than just a
// banner, it's new objectives, gameplay, and monsters." / "The game should
// last 80-120 days on average.")
//
// One panel run gives two reports from the same runs:
//   - the scorecard (scripts/scorecard.js collect/summarize/render, unchanged)
//   - the stage table: the first game day each stage was observed, per run,
//     plus the stage beats' own record (objectives offered/done, cohort
//     monsters met) when the game exposes Game.stageBeatsReport().
//
//   SEEDS=190423-190438 POLICIES=reference,capable DAYS=150 JOBS=16 \
//     OUT=/outside/the/repo/stage-reach.json node scripts/stage-reach.js
//
// Observer only: every read is a pure getter, wrapped once a day around the
// policy's own daily hook (the same place sweep-compare keeps its history).
// A stage the game cannot report reads null ("unknown"), never "not reached".
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const scorecard = require('./scorecard');

const RANKS = ['village', 'local', 'regional', 'national', 'global'];

// The stages, in ladder order. Each read returns true (reached), false (not
// yet) or null (the game has no such read).
const STAGES = [
  ['wake', G => !!G.state.systemArrived],
  ['wave2', G => typeof G.unlockedWave === 'function' ? G.unlockedWave() >= 2 : null],
  ['wave3', G => typeof G.unlockedWave === 'function' ? G.unlockedWave() >= 3 : null],
  ['ladderVillage', G => typeof G.ladderPeakStage === 'function' ? G.ladderPeakStage() >= 1 : null],
  ['rankLocal', G => typeof G.scaleRank === 'function' ? RANKS.indexOf(G.scaleRank()) >= 1 : null],
  ['rankRegional', G => typeof G.scaleRank === 'function' ? RANKS.indexOf(G.scaleRank()) >= 2 : null],
  ['arc2', G => ((G.progState() || {}).arc || 1) >= 2],
  ['integ2', G => typeof G.integrationStage === 'function' ? G.integrationStage() >= 2 : null],
  ['ladderRegional', G => typeof G.ladderPeakStage === 'function' ? G.ladderPeakStage() >= 2 : null],
  ['wave4', G => typeof G.unlockedWave === 'function' ? G.unlockedWave() >= 4 : null],
  ['seatLesser', G => typeof G.tableSeat === 'function' ? G.tableSeat().seat !== 'none' : null],
  ['arc3', G => ((G.progState() || {}).arc || 1) >= 3],
  ['rankNational', G => typeof G.scaleRank === 'function' ? RANKS.indexOf(G.scaleRank()) >= 3 : null],
  ['ladderNational', G => typeof G.ladderPeakStage === 'function' ? G.ladderPeakStage() >= 3 : null],
  ['heraldOmen', G => !!(((G.state.titans || {}).omens || {}).herald)],
  ['wave5', G => typeof G.unlockedWave === 'function' ? G.unlockedWave() >= 5 : null],
  ['wave5Faced', G => typeof G.waveEngaged === 'function' ? G.waveEngaged(5) > 0 : null],
  ['integ3', G => typeof G.integrationStage === 'function' ? G.integrationStage() >= 3 : null],
  ['rankGlobal', G => typeof G.scaleRank === 'function' ? RANKS.indexOf(G.scaleRank()) >= 4 : null],
  ['arc4', G => ((G.progState() || {}).arc || 1) >= 4],
  ['seatFull', G => typeof G.tableSeat === 'function' ? G.tableSeat().seat === 'full' : null],
  ['titanSlain', G => Object.keys(((G.state.titans || {}).slain) || {}).length > 0],
  ['wave6', G => typeof G.unlockedWave === 'function' ? G.unlockedWave() >= 6 : null],
  ['wave6Faced', G => typeof G.waveEngaged === 'function' ? G.waveEngaged(6) > 0 : null],
  ['tableAnnounced', G => !!(G.progState() || {}).tableWaiting],
  ['tableSat', G => !!(G.progState() || {}).tableDone],
];

const hist = new WeakMap();
function observe(G) {
  let h = hist.get(G);
  if (!h) { h = { first: {}, unknown: {} }; hist.set(G, h); }
  const day = ((G.state || {}).scholar || {}).day || 0;
  for (const [id, read] of STAGES) {
    if (h.first[id] != null) continue;
    let v = null;
    try { v = read(G); } catch (e) { v = null; }
    if (v === null) h.unknown[id] = 1;
    else if (v) { h.first[id] = day; delete h.unknown[id]; }
  }
}

function collect(G) {
  const out = scorecard.collect(G);
  try { observe(G); } catch (e) {}
  const h = hist.get(G) || { first: {}, unknown: {} };
  out.stageFirst = h.first;
  out.stageUnknown = Object.keys(h.unknown);
  // Which monster kinds the village faced blow-by-blow (deedState feed), so a
  // cohort's monsters can be counted as met. Pure read.
  try { out.monstersFaced = Object.keys(((typeof G.deedState === 'function' ? G.deedState() : {}) || {}).wavesFaced || {}); }
  catch (e) { out.monstersFaced = null; }
  try { out.stageBeats = typeof G.stageBeatsReport === 'function' ? G.stageBeatsReport() : null; }
  catch (e) { out.stageBeats = null; out.errors.push('stageBeatsReport: ' + String(e && e.message).slice(0, 80)); }
  return out;
}

async function child(seeds, policies, days, outFile) {
  const sweep = require('./sweep-compare');
  for (const pid of policies) {
    const base = sweep.POLICY_REGISTRY[pid];
    if (!base) continue;
    const orig = base.daily;
    sweep.POLICY_REGISTRY[pid] = Object.assign({}, base, {
      daily(G, ctx) {
        try { observe(G); } catch (e) {}
        if (orig) return orig.call(this, G, ctx);
      },
    });
  }
  const rep = await sweep.runComparison({ label: 'stage-reach', seeds, policies, days, extraMetrics: (G) => collect(G) });
  fs.writeFileSync(outFile, JSON.stringify(rep.runs));
}

function median(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

function stageTable(rows) {
  const lines = [];
  const n = rows.length;
  lines.push(`  stage            reached   median day  (min-max)`);
  for (const [id] of STAGES) {
    const days = rows.map(r => ((r.extra || {}).stageFirst || {})[id]).filter(d => d != null);
    const unk = rows.filter(r => (((r.extra || {}).stageUnknown) || []).includes(id)).length;
    const mn = days.length ? Math.min(...days) : null, mx = days.length ? Math.max(...days) : null;
    lines.push(`  ${id.padEnd(16)} ${String(days.length).padStart(3)}/${n}   ${String(median(days) == null ? '-' : median(days)).padStart(6)}      ${days.length ? `(${mn}-${mx})` : ''}${unk ? `  unknown ${unk}` : ''}`);
  }
  const ends = rows.map(r => r.days).filter(Number.isFinite);
  lines.push(`  run length: median ${median(ends)} days, mean ${(ends.reduce((t, x) => t + x, 0) / Math.max(1, ends.length)).toFixed(1)}; in 80-120: ${ends.filter(d => d >= 80 && d <= 120).length}/${n}`);
  // Stage beats (objectives / cohort monsters), when the game reports them.
  const sb = rows.map(r => (r.extra || {}).stageBeats).filter(Boolean);
  if (sb.length) {
    const agg = {};
    for (const rep of sb) for (const [sid, e] of Object.entries(rep.stages || {})) {
      const a = agg[sid] = agg[sid] || { runs: 0, offered: 0, done: 0, failed: 0, cohortMet: 0, cohortKilled: 0, opened: 0 };
      a.runs++; a.offered += e.offered ? 1 : 0; a.done += e.done ? 1 : 0; a.failed += e.failed ? 1 : 0;
      a.cohortMet += e.cohortMet ? 1 : 0; a.cohortKilled += e.cohortKilled ? 1 : 0; a.opened += e.opened ? 1 : 0;
    }
    lines.push(`  stage beats (runs reaching / objective offered / done / failed / gameplay used / cohort met / cohort killed):`);
    for (const [sid, a] of Object.entries(agg)) lines.push(`    ${sid.padEnd(16)} ${a.runs} / ${a.offered} / ${a.done} / ${a.failed} / ${a.opened} / ${a.cohortMet} / ${a.cohortKilled}`);
  } else lines.push('  stage beats: not reported by this game (unknown)');
  const faced = {};
  for (const r of rows) for (const id of (((r.extra || {}).monstersFaced) || [])) faced[id] = (faced[id] || 0) + 1;
  lines.push('  monsters faced (runs): ' + Object.entries(faced).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
  return lines.join('\n');
}

async function main() {
  if (process.env.STAGE_CHILD) {
    return child(scorecard.parseSeeds(process.env.SEEDS), process.env.POLICIES.split(','), +process.env.DAYS, process.env.STAGE_CHILD);
  }
  const seeds = scorecard.parseSeeds(process.env.SEEDS || '190423-190438');
  const policies = (process.env.POLICIES || 'reference').split(',').map(s => s.trim()).filter(Boolean);
  const days = parseInt(process.env.DAYS || '150', 10);
  const jobs = Math.max(1, Math.min(seeds.length, parseInt(process.env.JOBS || String(Math.max(1, os.cpus().length - 2)), 10)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oversight-stage-'));
  const chunks = Array.from({ length: jobs }, () => []);
  seeds.forEach((s, i) => chunks[i % jobs].push(s));
  console.log(`stage-reach: ${policies.join(',')} x ${seeds.length} seeds x ${days} days, ${jobs} processes`);
  const failures = [];
  await Promise.all(chunks.map((chunk, i) => new Promise(resolve => {
    const outFile = path.join(tmp, `part-${i}.json`);
    const p = spawn(process.execPath, [__filename], {
      cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'pipe'],
      env: Object.assign({}, process.env, { STAGE_CHILD: outFile, SEEDS: chunk.join(','), POLICIES: policies.join(','), DAYS: String(days) }),
    });
    let err = '';
    p.stderr.on('data', d => { err += d; });
    p.on('close', code => { if (code !== 0 || !fs.existsSync(outFile)) failures.push({ seeds: chunk, code, err: err.slice(-400) }); resolve(); });
  })));
  const rows = [];
  for (const f of fs.readdirSync(tmp)) rows.push(...JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8')));
  fs.rmSync(tmp, { recursive: true, force: true });
  const report = { generated: new Date().toISOString(), seeds, policies, days, failures, byPolicy: {}, rows };
  for (const pid of policies) {
    const rs = rows.filter(r => r.policy === pid);
    report.byPolicy[pid] = scorecard.summarize(rs);
    console.log(scorecard.render(pid, report.byPolicy[pid]));
    console.log(stageTable(rs));
  }
  if (failures.length) console.log(`\n${failures.length} chunk(s) FAILED: ${JSON.stringify(failures).slice(0, 600)}`);
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify(report)); console.log('\nwrote ' + process.env.OUT); }
  process.exitCode = failures.length ? 1 : 0;
}

module.exports = { STAGES, stageTable, collect };
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
