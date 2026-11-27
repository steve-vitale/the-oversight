#!/usr/bin/env node
'use strict';
// scorecard.js: the "definition of finished" table from one panel run.
//
// Runs a policy over a set of seeds (one child process per policy/seed; the
// harness must never run twice in one process) and reports, against the
// targets in docs/ROADMAP.md: how often the run is won, by which doors and
// seats, how many bearers it cost, and what the winning build looked like.
//
//   SEEDS=190391-190406 POLICIES=capable DAYS=150 JOBS=8 node scripts/scorecard.js
//   OUT=/path/outside/the/repo/scorecard.json   (optional; nothing is written
//   into the repo unless OUT points there)
//
// Reads are end-of-run state only and never change the run (the sweep's
// extraMetrics hook). Unknown stays unknown: a field the game did not expose
// is reported as null and counted under `unknown`, never as zero.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, spawn } = require('child_process');

// The village is the survival target (Steve 2026-11-15: "we are tuning for
// village deaths not bearer deaths"; "Village loss is true loss. Player death
// is a sad slap on the wrist"; "The game should last 80-120 days on average").
// The 35-60% band for villages reaching the end is the lead's working
// proposal (2026-11-15), not a Steve ruling. First bearer alive at day 60 is
// kept as a context line only, never a target.
const TARGETS = Object.freeze({
  winRate: { min: 0.35, max: 0.60, label: 'runs won' },
  villagesReachedEnd: { min: 0.35, max: 0.60, label: 'villages reaching the end (working proposal)' },
  runLengthMean: { min: 80, max: 120, label: 'mean run length in days, runs ended in a win or loss' },
  doorsAtFivePercent: { min: 5, label: 'doors each taking 5% or more of wins' },
  darkWins: { min: 1, label: 'dark wins' },
  fullSeatShare: { min: 0.15, label: 'wins from the full seat' },
  godsSeen: { min: 8, label: 'distinct gods ascended' },
  synergiesPerRun: { min: 2, label: 'active synergies per run (mean)' },
  abilitiesHeldPerRun: { min: 6, label: 'abilities held per run (mean)' },
});

function parseSeeds(text) {
  const out = [];
  for (const part of String(text || '').split(',').map(s => s.trim()).filter(Boolean)) {
    const m = /^(\d+)-(\d+)$/.exec(part);
    if (m) { for (let s = +m[1]; s <= +m[2]; s++) out.push(s); }
    else if (/^\d+$/.test(part)) out.push(+part);
    else throw new Error('Bad seed spec: ' + part);
  }
  return out;
}

// collect(Game): end-of-run facts for one run. Every read is guarded and
// reported: a failed read becomes null plus an entry in `errors`.
function collect(Game) {
  const out = { errors: [] };
  const read = (name, fn) => {
    try { const v = fn(); out[name] = v === undefined ? null : v; }
    catch (e) { out[name] = null; out.errors.push(name + ': ' + String(e && e.message).slice(0, 80)); }
  };
  const s = (Game.state && Game.state.scholar) || {};
  read('tablePath', () => { const T = Game.tableState(); return T.path || T.pathId || null; });
  read('tableBranch', () => { const T = Game.tableState(); return T.branch || null; });
  read('seatKind', () => { const T = Game.tableState(); return T.seat || T.seatKind || null; });
  // 'won' (the chosen door walked to its end), 'downgraded' or 'rockbottom'
  // (a door was lost at the Table: a complete ending that is not a win).
  read('tableResult', () => Game.tableState().result || null);
  read('gods', () => ((s.godhood || {}).active || []).map(g => (g && g.id) || g).filter(Boolean));
  read('classes', () => Object.keys((s.godhood || {}).recognized || {}));
  read('abilities', () => (s.abilities || []).map(a => (a && a.id) || a).filter(Boolean));
  read('synergies', () => (s.activeSynergies || []).length);
  read('keepsakesWorn', () => (Game.wornKeepsakes ? Game.wornKeepsakes() : []).length);
  // What the bearer's word was worth, and how far worn keepsakes grew
  // (context lines on the card, not targets).
  read('promises', () => (Game.tablePromiseTally ? Game.tablePromiseTally() : null));
  read('keepsakeLevels', () => (Game.wornKeepsakes && Game.keepsakeLevel ? Game.wornKeepsakes().map(k => Game.keepsakeLevel(k) || 0) : null));
  read('day', () => s.day || 0);
  // The village at the end (context for the village-survival rows).
  read('lossKind', () => { const v = (Game.state || {}).village || {}; return Game.villageLost ? (v.scattered ? 'scattered' : v.extinct ? 'extinct' : 'no-successor') : null; });
  read('runEnd', () => (Game.runEndReason ? Game.runEndReason() : null));
  read('runEndDetail', () => (Game.state && Game.state.runEnd) ? Object.assign({}, Game.state.runEnd) : null);
  read('exileHow', () => ((Game.state || {}).scholar || {}).exileHow || null);
  read('region', () => Game.state.region || null);
  read('startSeason', () => (Game.season ? Game.season(1).id : null));
  read('winTier', () => ((Game.tableState ? Game.tableState() : {}) || {}).winTier || null);
  read('tableCloses', () => (Game.tableState().closes || []).slice());
  read('villagersAlive',() => (Game.npcIds ? Game.npcIds().length : null));
  read('havenTier', () => (Game.havenTier ? Game.havenTier() : null));
  read('raidStats', () => { const r = ((Game.state || {}).village || {}).raidStats; return r ? Object.assign({}, r) : null; });
  // THE ROADS (Steve 2026-11-19: "What aren't we measuring that we should
  // be?"): which road the run took, the rung it reached, and when.
  read('road', () => (Game.havenRoads ? Game.havenRoads().lead : null));
  read('scaleRank', () => (Game.scaleRank ? Game.scaleRank() : null));
  read('regionalBy', () => (Game.roadsState ? (Game.roadsState().regionalBy || (Game.state.networkLive ? 'bond' : null)) : null));
  read('nationalBy', () => (Game.roadsState ? (Game.roadsState().nationalBy || (Game.state.nationalLive ? 'realm' : null)) : null));
  read('regionalDay', () => (Game.state.networkLive ? (Game.state.networkLiveDay || 0) : null));
  read('nationalDay', () => (Game.state.nationalFirstDay != null ? Game.state.nationalFirstDay : null));
  read('titansSlain', () => Object.keys(((Game.state.titans || {}).slain) || {}).filter(k => Game.state.titans.slain[k]));
  // Played, not held: the observer counts (scorecard child, observeRun).
  read('observed', () => { const o = OBSERVED.get(Game); return o ? JSON.parse(JSON.stringify(o)) : null; });
  return out;
}

// observeRun(Game): counts what the player DID, without changing it: every
// ability use (Game.useAbility) and every choice-beat pick (tele
// 'challenge_beat': was it a build-reading option?). Calls straight through;
// keeps its counts outside the game state (no save, no RNG).
const OBSERVED = new WeakMap();
function observeRun(Game) {
  if (!Game || OBSERVED.has(Game)) return;
  const o = { abilityUses: 0, abilitiesUsed: {}, beats: 0, beatsGated: 0, beatKinds: {} };
  OBSERVED.set(Game, o);
  const ua = Game.useAbility;
  if (typeof ua === 'function') Game.useAbility = function (id) {
    const r = ua.apply(this, arguments);
    if (r && r.ok !== false) { o.abilityUses++; o.abilitiesUsed[id] = (o.abilitiesUsed[id] || 0) + 1; }
    return r;
  };
  const tl = Game.tele;
  if (typeof tl === 'function') Game.tele = function (type, data) {
    if (type === 'challenge_beat') {
      o.beats++; if (data && data.gated) o.beatsGated++;
      const k = (data && data.kind) || '?'; o.beatKinds[k] = (o.beatKinds[k] || 0) + 1;
    }
    return tl.apply(this, arguments);
  };
}

// summarize(rows): pure. rows are sweep rows carrying row.extra from collect.
function summarize(rows) {
  const n = rows.length;
  const wins = rows.filter(r => r.won);
  const share = (k, of) => (of ? k / of : null);
  const count = (list, key) => {
    const c = {};
    for (const r of list) { const v = (r.extra || {})[key]; const id = v == null ? 'unknown' : String(v); c[id] = (c[id] || 0) + 1; }
    return c;
  };
  const doors = count(wins, 'tablePath');
  const branches = count(wins, 'tableBranch');
  const seats = count(wins, 'seatKind');
  const gods = new Set();
  for (const r of rows) for (const g of ((r.extra || {}).gods || [])) gods.add(g);
  const mean = key => {
    const vals = rows.map(r => (r.extra || {})[key]).map(v => Array.isArray(v) ? v.length : v).filter(v => typeof v === 'number');
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  // A bearer death is a 'player:<cause>' entry in the sweep's death ledger.
  // First bearer alive at day 60: the run reached game day 60 and the bearer
  // it started with had neither died nor been replaced by then. Known only
  // for rows that carry the sweep's firstBearer record; a run that ended
  // before day 60 did not get there, whoever was alive.
  const fbKnown = rows.filter(r => r.firstBearer && typeof r.firstBearer === 'object');
  const fbAlive = fbKnown.filter(r => {
    const fb = r.firstBearer, gone = [fb.deathDay, fb.changeDay].filter(d => d != null);
    return (r.gameDays || 0) >= 60 && !gone.some(d => d <= 60);
  });
  const sumOf = (key, field) => rows.reduce((t, r) => t + ((((r.extra || {})[key]) || {})[field] || 0), 0);
  const ksLevels = [].concat(...rows.map(r => ((r.extra || {}).keepsakeLevels) || []));
  const bearerDeaths = r => Object.entries(r.deaths || {}).filter(([k]) => k.indexOf('player:') === 0).reduce((t, [, v]) => t + v, 0);
  const knownDoors = Object.entries(doors).filter(([id]) => id !== 'unknown');
  // A village reaches the end when the run ends on an ending, not a loss:
  // the door walked to its end, or the seat taken and the door lost (a
  // complete ending). Runs that hit the sim's day cap survived: neither an
  // ending nor a loss, so they stay out of the run-length rows.
  const reachedEnd = rows.filter(r => r.won || /^(downgraded|rockbottom)$/.test(String((r.extra || {}).tableResult)));
  const lost = rows.filter(r => r.endReason === 'village-lost');
  const ended = rows.filter(r => r.endReason && r.endReason !== 'survived');
  const endedDays = ended.map(r => r.gameDays || r.days || 0).sort((a, b) => a - b);
  const pctl = (arr, p) => arr.length ? arr[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))] : null;
  const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  const metrics = {
    runs: n,
    wins: wins.length,
    winRate: share(wins.length, n),
    villagesLost: lost.length,
    villageLossRate: n ? lost.length / n : null,
    lossDayMean: avg(lost.map(r => r.gameDays || 0)),
    villagesReachedEnd: n ? reachedEnd.length / n : null,
    villagesReachedEndCount: reachedEnd.length,
    survivedToCap: rows.filter(r => r.endReason === 'survived').length,
    endedRuns: ended.length,
    runLengthMean: avg(endedDays),
    runLengthMedian: pctl(endedDays, 0.5),
    runLengthP10: pctl(endedDays, 0.1),
    runLengthP90: pctl(endedDays, 0.9),
    doorsLostAtTable: rows.filter(r => /^(downgraded|rockbottom)$/.test(String((r.extra || {}).tableResult))).length,
    medianDays: n ? rows.map(r => r.gameDays || r.days || 0).sort((a, b) => a - b)[Math.floor((n - 1) / 2)] : null,
    bearerDeathsPerRun: n ? rows.reduce((t, r) => t + bearerDeaths(r), 0) / n : null,
    firstBearerDay60: fbKnown.length ? fbAlive.length / fbKnown.length : null,
    firstBearerKnown: fbKnown.length,
    promisesKeptPerRun: n ? sumOf('promises', 'kept') / n : null,
    promisesBrokenPerRun: n ? sumOf('promises', 'broken') / n : null,
    keepsakeLevelMean: ksLevels.length ? ksLevels.reduce((a, b) => a + b, 0) / ksLevels.length : null,
    doors, branches, seats,
    doorsAtFivePercent: wins.length ? knownDoors.filter(([, c]) => c / wins.length >= 0.05).length : 0,
    darkWins: branches.dark || 0,
    fullSeatShare: wins.length ? share(seats.full || 0, wins.length) : null,
    godsSeen: gods.size,
    gods: [...gods].sort(),
    synergiesPerRun: mean('synergies'),
    abilitiesHeldPerRun: mean('abilities'),
    wave5Reached: rows.filter(r => (r.waveReach || 0) >= 5).length,
    readErrors: rows.reduce((t, r) => t + (((r.extra || {}).errors) || []).length, 0),
    // Context rows (not targets): the roads, and what was played, not held.
    roads: count(rows, 'road'),
    roadWins: count(wins, 'road'),
    ranks: count(rows, 'scaleRank'),
    regionalBy: count(rows, 'regionalBy'),
    nationalBy: count(rows, 'nationalBy'),
    regionalDayMedian: pctl(rows.map(r => (r.extra || {}).regionalDay).filter(v => typeof v === 'number').sort((a, b) => a - b), 0.5),
    nationalDayMedian: pctl(rows.map(r => (r.extra || {}).nationalDay).filter(v => typeof v === 'number').sort((a, b) => a - b), 0.5),
    titanKills: rows.reduce((t, r) => t + (((r.extra || {}).titansSlain) || []).length, 0),
    abilityUsesPerRun: avg(rows.map(r => ((r.extra || {}).observed || {}).abilityUses).filter(v => typeof v === 'number')),
    abilitiesUsedPerRun: avg(rows.map(r => ((r.extra || {}).observed || {}).abilitiesUsed).filter(Boolean).map(m => Object.keys(m).length)),
    beatsPerRun: avg(rows.map(r => ((r.extra || {}).observed || {}).beats).filter(v => typeof v === 'number')),
    beatsGatedShare: (() => { const b = rows.reduce((t, r) => t + ((((r.extra || {}).observed) || {}).beats || 0), 0); const g = rows.reduce((t, r) => t + ((((r.extra || {}).observed) || {}).beatsGated || 0), 0); return b ? g / b : null; })(),
  };
  const verdicts = {};
  for (const [id, t] of Object.entries(TARGETS)) {
    const v = metrics[id];
    verdicts[id] = v == null ? 'unknown'
      : (t.min != null && v < t.min) ? 'below'
      : (t.max != null && v > t.max) ? 'above'
      : 'met';
  }
  return { metrics, verdicts };
}

function render(policy, sum) {
  const m = sum.metrics, lines = [];
  const pct = v => v == null ? 'unknown' : Math.round(v * 100) + '%';
  const num = v => v == null ? 'unknown' : (Math.round(v * 100) / 100);
  lines.push(`\n=== scorecard: ${policy}, ${m.runs} runs ===`);
  lines.push(`won ${m.wins}/${m.runs}, villages lost ${m.villagesLost}, sat and lost the door ${m.doorsLostAtTable}, median day ${m.medianDays}, bearer deaths per run ${num(m.bearerDeathsPerRun)}, wave 5 reached ${m.wave5Reached}`);
  lines.push(`doors ${JSON.stringify(m.doors)}  branches ${JSON.stringify(m.branches)}  seats ${JSON.stringify(m.seats)}`);
  lines.push(`gods ${JSON.stringify(m.gods)}`);
  lines.push(`promises kept ${num(m.promisesKeptPerRun)} / broken ${num(m.promisesBrokenPerRun)} per run, worn keepsake level (mean) ${num(m.keepsakeLevelMean)}`);
  lines.push(`village: reached the end ${m.villagesReachedEndCount}/${m.runs}, lost ${m.villagesLost} (${pct(m.villageLossRate)}; mean loss day ${num(m.lossDayMean)}), survived to the day cap ${m.survivedToCap}`);
  lines.push(`run length (${m.endedRuns} ended runs): mean ${num(m.runLengthMean)}, median ${m.runLengthMedian}, p10 ${m.runLengthP10}, p90 ${m.runLengthP90}`);
  lines.push(`  CONTEXT first bearer alive at day 60: ${pct(m.firstBearerDay60)} (retired as a target 2026-11-15: bearer death is "a sad slap on the wrist")`);
  if (m.firstBearerKnown != null && m.firstBearerKnown < m.runs) lines.push(`  first-bearer record present on ${m.firstBearerKnown}/${m.runs} runs`);
  for (const [id, t] of Object.entries(TARGETS)) {
    const v = m[id];
    const isPct = (id === 'winRate' || id === 'villagesReachedEnd' || id === 'fullSeatShare');
    const shown = isPct ? pct(v) : num(v);
    const want = (t.min != null && t.max != null) ? `${isPct ? pct(t.min) + '–' + pct(t.max) : t.min + '–' + t.max}`
      : isPct ? '≥ ' + pct(t.min) : '≥ ' + t.min;
    lines.push(`  ${sum.verdicts[id].toUpperCase().padEnd(7)} ${t.label}: ${shown} (target ${want})`);
  }
  lines.push(`  CONTEXT roads ${JSON.stringify(m.roads)}, wins by road ${JSON.stringify(m.roadWins)}; rank reached ${JSON.stringify(m.ranks)}; regional by ${JSON.stringify(m.regionalBy)} (median day ${m.regionalDayMedian}), national by ${JSON.stringify(m.nationalBy)} (median day ${m.nationalDayMedian}); titans slain ${m.titanKills}`);
  lines.push(`  CONTEXT played, not held: ability uses per run ${num(m.abilityUsesPerRun)}, distinct abilities used ${num(m.abilitiesUsedPerRun)} (held ${num(m.abilitiesHeldPerRun)}); choice beats per run ${num(m.beatsPerRun)}, build-reading picks ${pct(m.beatsGatedShare)}`);
  if (m.readErrors) lines.push(`  ${m.readErrors} end-state reads failed; see rows[].extra.errors`);
  return lines.join('\n');
}

async function child(seeds, policies, days, outFile) {
  if (seeds.length !== 1 || policies.length !== 1) throw Error('Scorecard children require exactly one seed and one policy (one harness per process)');
  const { runComparison, POLICY_REGISTRY } = require('./sweep-compare');
  for (const pid of policies) {
    const P = POLICY_REGISTRY[pid];
    if (!P || P._scorecardObserved) continue;
    const setup0 = P.setup;
    P.setup = function (Game) { observeRun(Game); return setup0 ? setup0.apply(this, arguments) : undefined; };
    P._scorecardObserved = true;
  }
  const rep = await runComparison({ label: 'scorecard', seeds, policies, days, extraMetrics: (Game) => collect(Game) });
  fs.writeFileSync(outFile, JSON.stringify(rep.runs));
}

async function main() {
  if (process.env.SCORECARD_CHILD) {
    return child(parseSeeds(process.env.SEEDS), process.env.POLICIES.split(','), +process.env.DAYS, process.env.SCORECARD_CHILD);
  }
  const seeds = parseSeeds(process.env.SEEDS || '190391-190406');
  const policies = (process.env.POLICIES || 'capable').split(',').map(s => s.trim()).filter(Boolean);
  const days = parseInt(process.env.DAYS || '150', 10);
  const { POLICY_REGISTRY } = require('./sweep-compare');
  for (const pid of policies) if (!POLICY_REGISTRY[pid]) throw Error('Unknown scorecard policy: ' + pid);
  const cases = policies.flatMap(policy => seeds.map(seed => ({ policy, seed })));
  const jobs = Math.max(1, Math.min(cases.length, parseInt(process.env.JOBS || String(Math.max(1, os.cpus().length - 2)), 10)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oversight-scorecard-'));
  console.log(`scorecard: ${policies.join(',')} x ${seeds.length} seeds x ${days} days, ${jobs} processes`);
  const failures = []; let next = 0;
  async function worker() { while (next < cases.length) {
    const i=next++, current=cases[i];
    await new Promise(resolve => {
    const outFile = path.join(tmp, `part-${i}.json`);
    const p = spawn(process.execPath, [__filename], {
      cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'pipe'],
      env: Object.assign({}, process.env, { SCORECARD_CHILD: outFile, SEEDS: String(current.seed), POLICIES: current.policy, DAYS: String(days) }),
    });
    let err = '';
    p.stderr.on('data', d => { err += d; });
    p.on('error', error => { failures.push({ ...current, code: null, err: error.message }); resolve(); });
    p.on('close', code => { if (code !== 0 || !fs.existsSync(outFile)) failures.push({ ...current, code, err: err.slice(-2000) }); process.stdout.write('.'); resolve(); });
    });
  } }
  await Promise.all(Array.from({length: jobs}, worker));
  console.log();
  const rows = [];
  for (const f of fs.readdirSync(tmp)) rows.push(...JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8')));
  rows.sort((a,b)=>policies.indexOf(a.policy)-policies.indexOf(b.policy)||seeds.indexOf(a.seed)-seeds.indexOf(b.seed));
  fs.rmSync(tmp, { recursive: true, force: true });
  const report = { generated: new Date().toISOString(), seeds, policies, days, failures, byPolicy: {}, rows };
  for (const pid of policies) {
    report.byPolicy[pid] = summarize(rows.filter(r => r.policy === pid));
    console.log(render(pid, report.byPolicy[pid]));
  }
  if (failures.length) console.log(`\n${failures.length} case(s) FAILED and are missing from the table: ${JSON.stringify(failures).slice(0, 2000)}`);
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify(report)); console.log('\nwrote ' + process.env.OUT); }
  process.exitCode = failures.length ? 1 : 0;
}

module.exports = { TARGETS, parseSeeds, collect, summarize, render, observeRun };
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
