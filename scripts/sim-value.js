#!/usr/bin/env node
'use strict';
// sim-value.js: what the sims can tell us that we were not reading
// (Steve 2026-12-16: "is there value in the sims we aren't getting?").
// One panel of whole runs, five standing reads (docs/EVALUATION.md):
//   coverage  every content and system item: how often runs reach it, per
//             policy; items no run reached (dead content or a bot gap)
//   pickwin   pick rate against outcome for abilities, synergies, god paths,
//             gods and build types; broken-strong and traps flagged
//   seed      how much of the outcome the seed explains against the policy
//   enders    what ends runs, by phase, and risk/reward per wave
//   naive     how long a first-run player lasts and what ends it
//   arcs      landing, endings and run length: the win rate against the band,
//             the ending mix, ended-run length, lean days, by start season
//             and region (2026-12-17 review)
//
// Each run lands where and when its seed says (LANDING=varied, the default
// since Steve 2026-12-18: "Sims should vary."; sim-harness SIM_LANDING).
// LANDING=fixed lands every run on the one woodland-fall landing (A/B and
// older panels); LANDING=both runs each seed both ways.
// SV_ARM=<label> names an arm (e.g. bot switches such as TABLE_LATE_SIT=0
// PL_TABLE_STRICT=1, recorded per run). --analyze takes several directories
// (comma-separated); a run with a varied landing or an arm is
// read as its own policy, <policy>@<variant>, so no read mixes them.
//
//   SEEDS=27001-27016 POLICIES=reference,capable,playloop,naive DAYS=150 JOBS=12 \
//   OUT=D:/somewhere/fresh-dir node scripts/sim-value.js [--report all|coverage|pickwin|seed|enders|naive]
//   node scripts/sim-value.js --analyze <dir> [--report ...]   (re-read a finished panel)
//
// One run per (policy, seed), each in its own process (one harness per
// process), written to <OUT>/raw/<policy>-<seed>.json; a run already on disk
// is reused, so an interrupted panel resumes. <OUT>/summary.json holds every
// read; <OUT>/report.txt the plain report. Raw output stays outside the repo.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const L = require('./lib/sim-value-lib');
const { parseSeeds } = require('./scorecard');
const ROOT = path.resolve(__dirname, '..');

// The raw file of one run: <policy>-<seed>[@varied][#arm].json.
const runFile = (raw, policy, seed, landing, arm) => path.join(raw, policy + '-' + seed + (landing === 'varied' ? '@varied' : '') + (arm ? '#' + arm : '') + '.json');
function runPanel({ seeds, policies, days, jobs, out, timeout, landings = ['varied'], arm = null }) {
  const raw = path.join(out, 'raw');
  fs.mkdirSync(raw, { recursive: true });
  const queue = [];
  for (const landing of landings) for (const seed of seeds) for (const policy of policies) {
    const file = runFile(raw, policy, seed, landing, arm);
    if (!fs.existsSync(file)) queue.push({ seed, policy, file, landing });
  }
  let running = 0, done = 0, failed = 0;
  const total = queue.length;
  return new Promise((resolve) => {
    if (!total) return resolve({ total, failed });
    const next = () => {
      while (running < jobs && queue.length) {
        const job = queue.shift();
        running++;
        const env = Object.assign({}, process.env, { SEED: String(job.seed), POLICY: job.policy, DAYS: String(days), OUT: job.file + '.part', SIM_LANDING: job.landing });
        if (arm) env.SV_ARM = arm; else delete env.SV_ARM;
        const child = cp.spawn(process.execPath, [path.join(__dirname, 'sim-value-probe.js')], { env, stdio: ['ignore', 'ignore', 'pipe'] });
        let err = '';
        child.stderr.on('data', d => { err = (err + d).slice(-2000); });
        const timer = setTimeout(() => { child.kill(); }, timeout * 1000);
        child.on('exit', (code) => {
          clearTimeout(timer);
          running--; done++;
          if (code === 0 && fs.existsSync(job.file + '.part')) fs.renameSync(job.file + '.part', job.file);
          else { failed++; fs.writeFileSync(path.join(raw, job.policy + '-' + job.seed + '.error.txt'), 'exit ' + code + '\n' + err); }
          process.stderr.write(`[sim-value] ${done}/${total} ${job.policy} ${job.seed} ${code === 0 ? 'ok' : 'FAILED'}\n`);
          if (!queue.length && !running) resolve({ total, failed }); else next();
        });
      }
    };
    next();
  });
}

function loadRows(dirs) {
  const rows = [];
  for (const dir of String(dirs).split(',').filter(Boolean)) {
    const raw = path.join(dir, 'raw');
    for (const f of fs.readdirSync(raw).filter(f => /\.json$/.test(f))) {
      const r = JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8'));
      // A varied landing or an arm is its own policy for every read.
      const v = L.variantOf(r);
      if (v !== 'fixed') { r.basePolicy = r.policy; r.policy = r.policy + '@' + v; }
      rows.push(r);
    }
  }
  return rows.sort((a, b) => (a.policy < b.policy ? -1 : a.policy > b.policy ? 1 : a.seed - b.seed));
}

const COHORTS = { reference: ['reference', 'reference-chaos', 'reference-dark', 'reference-league'], livelihood: ['capable', 'maker', 'merchant', 'caregiver'] };
function analyze(rows, opts = {}) {
  const cat = L.catalog(ROOT);
  const main = opts.seedPolicies || [...new Set(rows.map(r => r.policy))];
  return {
    runs: rows.length, policies: [...new Set(rows.map(r => r.policy))].sort(), days: [...new Set(rows.map(r => r.days))],
    coverage: L.coverage(rows, cat),
    pickwin: L.pickWin(rows, { seed: 20261216 }),
    seed: L.seedPolicy(rows, { policies: main }),
    // The same read inside families of like-minded policies: how much the
    // seed matters once the strategy is roughly fixed.
    seedCohorts: Object.fromEntries(Object.entries(COHORTS).map(([k, ps]) => [k, ps.filter(x => rows.some(r => r.policy === x))]).filter(([, ps]) => ps.length >= 2).map(([k, ps]) => [k, L.seedPolicy(rows.filter(r => ps.includes(r.policy)), { policies: ps }).outcomes])),
    enders: L.runEnders(rows),
    fightContext: L.fightContext(rows, 3),
    naive: L.naive(rows),
    arcs: L.arcs(rows),
  };
}

// ---------- the plain report ----------
const pct = (x) => (x == null ? '-' : Math.round(x * 100) + '%');
const sgn = (x, d = 2) => (x == null ? '-' : (x > 0 ? '+' : '') + (Math.round(x * 10 ** d) / 10 ** d));
function report(S, which = 'all') {
  const out = [];
  const say = (s) => out.push(s);
  const want = (k) => which === 'all' || which === k;
  say(`sim-value: ${S.runs} runs, policies ${S.policies.join(', ')}, ${S.days.join('/')} days`);
  if (want('coverage')) {
    say('\n== 1. Coverage: how often runs reach each item (primary measure; runs reaching / items) ==');
    for (const [g, G] of Object.entries(S.coverage.groups)) {
      const m = G.measures[G.primary];
      const others = Object.entries(G.measures).filter(([k]) => k !== G.primary).map(([k, v]) => `${k} ${v.reached}`).join(', ');
      say(`${g.padEnd(11)} ${String(m.reached).padStart(4)}/${String(G.items).padEnd(4)} ${G.primary}${others ? ' (' + others + ')' : ''}`);
    }
    say('\nNever reached by any policy (dead content, or a gap every bot shares):');
    for (const [g, G] of Object.entries(S.coverage.groups)) if (G.zero.length) say(`  ${g} (${G.zero.length}): ${G.zero.join(', ')}`);
    say('\nReached by some policies only (a bot gap for the others):');
    for (const [g, G] of Object.entries(S.coverage.groups)) if (G.partial.length) say(`  ${g} (${G.partial.length}): ` + G.partial.slice(0, 25).map(p => `${p.id} [not ${p.notBy.join('/')}]`).join(', ') + (G.partial.length > 25 ? ' ...' : ''));
    if ((S.coverage.unobservableSystems || []).length) say(`\nSystems the call census cannot see (no provided function on Game: DOM, engine helpers, data): ${S.coverage.unobservableSystems.join(', ')}`);
    const hn = (S.coverage.groups.abilities || {}).heldNeverUsed || [];
    if (hn.length) say(`\nAbilities with actions or a legacy press, held in some run but never used by anyone (${hn.length}): ${hn.join(', ')}`);
    const hp = (S.coverage.groups.abilities || {}).passiveHeldNeverTriggered || [];
    if (hp.length) say(`Passive abilities held but never seen to trigger or apply (${hp.length}; a summary from before 2026-12-27 has no applied signal): ${hp.join(', ')}`);
    say('\nReached ids the catalog does not list:');
    for (const [g, G] of Object.entries(S.coverage.groups)) if (G.uncatalogued.length) say(`  ${g} (${G.uncatalogued.length}): ${G.uncatalogued.slice(0, 30).join(', ')}${G.uncatalogued.length > 30 ? ' ...' : ''}`);
  }
  if (want('pickwin')) {
    const P = S.pickwin;
    say('\n== 2. Pick rate against outcome (' + P.method + ') ==');
    say(`Flagged (permutation p < 0.01 within policy; broken-strong: better on won or Haven kept, or 5+ days longer; trap: worse; mixed: both): ${P.chance.flagged} of ${P.chance.tested} tested items; about ${P.chance.expectedByChance} would be flagged by chance alone`);
    for (const [k, list] of Object.entries(P.flags)) for (const f of list) say(`  ${f.flag.padEnd(13)} ${k} ${f.id}: won ${sgn(f.won)}, Haven kept ${sgn(f.havenKept)}, days ${sgn(f.days, 1)} (n ${f.n[0]} with / ${f.n[1]} without)`);
    const ab = Object.entries(P.abilities).sort((a, b) => b[1].offeredRuns - a[1].offeredRuns);
    say(`\nOffered abilities (${ab.length}), most offered first: id, offered runs, pick rate, Haven kept picked-vs-passed [95%], days [95%], flag`);
    for (const [id, v] of ab.slice(0, 60)) say(`  ${id.padEnd(22)} ${String(v.offeredRuns).padStart(3)} ${pct(v.pickRate).padStart(4)}  kept ${sgn(v.havenKept.diff)} [${sgn(v.havenKept.ci[0])},${sgn(v.havenKept.ci[1])}]  days ${sgn(v.days.diff, 1)} [${sgn(v.days.ci[0], 1)},${sgn(v.days.ci[1], 1)}]  ${v.flag}`);
    for (const kind of ['build', 'path', 'subclass', 'god', 'synergy']) {
      const box = Object.entries(P.gained[kind] || {}).sort((a, b) => b[1].runsWith - a[1].runsWith);
      if (!box.length) { say(`\n${kind}: none gained by the bearer in any run`); continue; }
      say(`\n${kind} (bearer, landmark at the median first day): id, runs, day, won/kept/days with-vs-without, flag`);
      for (const [id, v] of box.slice(0, 30)) say(`  ${id.padEnd(24)} ${String(v.runsWith).padStart(3)} d${v.landmark}  won ${sgn(v.won.diff)} kept ${sgn(v.havenKept.diff)} [${sgn(v.havenKept.ci[0])},${sgn(v.havenKept.ci[1])}] days ${sgn(v.days.diff, 1)}  ${v.flag}`);
    }
  }
  if (want('seed')) {
    const D = S.seed;
    say('\n== 3. Seed against choice (two-way decomposition, matched seeds) ==');
    for (const [k, v] of Object.entries(D.outcomes)) say(`  ${k.padEnd(9)} seeds ${v.seeds} x policies ${v.policies}: seed ${pct(v.seed)}, policy ${pct(v.policy)}, seed-by-policy and noise ${pct(v.interaction)} (mean ${v.grandMean})`);
    say('  Same policy across seeds:');
    for (const [p, w] of Object.entries(D.withinPolicy)) say(`    ${p.padEnd(18)} runs ${w.runs}, days median ${w.daysMedian} (p10 ${w.daysP10}, p90 ${w.daysP90}), won ${w.won}, Haven kept ${w.havenKept}`);
    for (const [c, oc] of Object.entries(S.seedCohorts || {})) say(`  Within the ${c} family: ` + Object.entries(oc).map(([k, v]) => `${k} seed ${pct(v.seed)} / policy ${pct(v.policy)} / rest ${pct(v.interaction)}`).join('; '));
    say(`  Landing site: ${D.byLanding.landings} landings over ${D.byLanding.seeds} seeds explain ${pct(D.byLanding.shareOfSeedVariance)} of the seed means' variance in days survived`);
  }
  if (want('enders')) {
    const E = S.enders;
    say('\n== 4. What ends runs ==');
    say('  ends: ' + Object.entries(E.ends).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
    for (const [ph, v] of Object.entries(E.phases)) {
      say(`  ${ph}: ${v.runsEnded} runs ended (${Object.entries(v.ends).map(([k, n]) => k + ' ' + n).join(', ') || 'none'}); Havens lost ${v.havenLost} (${Object.entries(v.havenLostWhy).map(([k, n]) => k + ' ' + n).join(', ') || '-'})`);
      say(`     human deaths ${v.humanDeaths}: ${v.topCauses.map(c => c.cause + ' ' + c.n).join(', ')}`);
      say(`     bearer deaths ${v.bearerDeaths}: ${v.topBearerCauses.map(c => c.cause + ' ' + c.n).join(', ')}`);
      if (v.topLastDeaths.length) say(`     deaths in the 14 days before a lost Haven: ${v.topLastDeaths.map(c => c.cause + ' ' + c.n).join(', ')}`);
    }
    say('  Per wave, the bearer\'s fights. Results: won (all dead), drove off (routed: no meat, no trophy), calmed, fled, lost. Risk: lost, fled, deaths per fight, bearer death rate, HP lost / reward: won, kills, loot tier per fight');
    for (const [w, v] of Object.entries(E.waves).sort((a, b) => a[0] - b[0])) say(`    wave ${w}: ${v.fights} fights in ${v.runs} runs; won ${pct(v.results.won)}, drove off ${pct(v.results.routed)}, calmed ${pct(v.results.calmed)}, fled ${pct(v.results.fled)}, lost ${pct(v.results.lost)} [${pct(v.risk.lossCI[0])}-${pct(v.risk.lossCI[1])}]; deaths/fight ${v.risk.deathsPerFight}, bearer death ${pct(v.risk.bearerDeathRate)}, HP lost ${v.risk.meanHpLost} / won ${pct(v.reward.winRate)}, kills ${v.reward.killsPerFight}, loot tier ${v.reward.lootTierPerFight}: ${v.verdict}`);
    const FC = S.fightContext;
    if (FC) {
      say(`  The bearer's fights from wave ${FC.minWave} on, by what they brought (${FC.withContext} of ${FC.fights} fights carry the context):`);
      for (const [cut, cells] of Object.entries(FC.cuts)) {
        say(`    by ${cut}:`);
        for (const [k, c] of Object.entries(cells).sort((a, b) => b[1].fights - a[1].fights)) say(`      ${k}: ${c.fights} fights in ${c.runs} runs; won ${pct(c.results.won)} [${pct(c.wonCI[0])}-${pct(c.wonCI[1])}], drove off ${pct(c.results.routed)}, calmed ${pct(c.results.calmed)}, fled ${pct(c.results.fled)}, lost ${pct(c.results.lost)} [${pct(c.lostCI[0])}-${pct(c.lostCI[1])}]; bearer death ${pct(c.bearerDeathRate)}, loot tier ${c.lootTierPerFight}, HP lost ${c.meanHpLost}`);
      }
    }
    say('  Villagers\' field fights per wave (won, villager down):');
    for (const [w, v] of Object.entries(E.fieldWaves || {}).sort((a, b) => a[0] - b[0])) say(`    wave ${w}: ${v.fights} fights, won ${pct(v.winRate)}, villager down ${pct(v.downRate)}`);
  }
  if (want('naive') && S.naive) {
    const N = S.naive;
    say('\n== 5. The first-run player (naive) ==');
    say(`  ${N.runs} runs: days median ${N.daysMedian} (p10 ${N.daysP10}, p90 ${N.daysP90}), Haven kept ${N.havenKept}, won ${N.won}, fights per run ${Math.round(N.fights * 10) / 10}`);
    say('  ends: ' + Object.entries(N.ends).map(([k, n]) => k + ' ' + n).join(', '));
    say('  what killed its bearers: ' + N.bearerKillers.map(c => c.cause + ' ' + c.n).join(', '));
    say('  first bearer death: ' + Object.entries(N.firstBearerDeath).map(([k, n]) => k + ' ' + n).join(', '));
  }
  if (want('arcs') && S.arcs) {
    const A = S.arcs;
    say('\n== 6. Landing, endings and run length (by policy and variant: landing mode, arm) ==');
    say(`  Win band for the strong reference bot: ${pct(A.band[0])}-${pct(A.band[1])} of runs won (STEVE-ANSWERS 2026-11-16)`);
    for (const g of Object.values(A.groups)) {
      say(`  ${g.policy} [${g.variant}]: ${g.runs} runs; won ${g.won} (${pct(g.winRate)} [${pct(g.winCI[0])}-${pct(g.winCI[1])}], ${g.band === 'within or unclear' ? 'in or overlapping' : g.band} the band); Haven kept ${g.havenKept}, lost ${g.havenLost}; alive at the cap ${g.alive}`);
      say(`     ended runs ${g.endedRuns}: end day median ${g.endDayMedian} (p10 ${g.endDayP10}, p90 ${g.endDayP90}), mean ${g.endDayMean}; ended on days 124-128: ${g.endedDays124to128}; Table taken as a last chance: ${g.lastChanceRuns}`);
      say('     ends: ' + Object.entries(g.ends).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', '));
      say(`     lean days: ${g.leanRuns} runs saw one (mean ${g.leanDaysMean} a run)`);
      say('     by start season: ' + Object.entries(g.bySeason).map(([k, c]) => `${k} ${c.runs} (won ${c.won}, lost ${c.havenLost}, median ${c.endDayMedian}d, lean in ${c.leanRuns})`).join('; '));
      say('     by start region: ' + Object.entries(g.byRegion).map(([k, c]) => `${k} ${c.runs} (won ${c.won}, lost ${c.havenLost}, median ${c.endDayMedian}d, lean in ${c.leanRuns})`).join('; '));
    }
  }
  return out.join('\n');
}

// The landings a panel runs: LANDING=varied (the default), fixed or both.
function landingsOf(env) {
  const landing = env.LANDING || 'varied';
  if (!/^(fixed|varied|both)$/.test(landing)) throw Error('LANDING must be fixed, varied or both');
  return landing === 'both' ? ['fixed', 'varied'] : [landing];
}

async function main(argv = process.argv.slice(2)) {
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  const which = opt('--report') || 'all';
  let dir = opt('--analyze');
  if (!dir) {
    dir = process.env.OUT;
    if (!dir || /^</.test(dir)) throw Error('OUT=<fresh directory outside the repo> is required');
    const seeds = parseSeeds(process.env.SEEDS || '27001-27016');
    const policies = (process.env.POLICIES || 'reference,capable,playloop,naive').split(',').map(s => s.trim()).filter(Boolean);
    const days = Number(process.env.DAYS || 150), jobs = Number(process.env.JOBS || 8), timeout = Number(process.env.CASE_TIMEOUT_SECONDS || 900);
    const landings = landingsOf(process.env);
    const arm = process.env.SV_ARM || null;
    if (arm && !/^[\w.=-]+$/.test(arm)) throw Error('SV_ARM: letters, digits, . = - only');
    const knobs = Object.fromEntries(['TABLE_LATE_SIT', 'PL_TABLE_STRICT', 'TABLE_JUDGE'].filter(k => process.env[k] != null).map(k => [k, process.env[k]]));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ seeds, policies, days, jobs, landings, arm, knobs, root: ROOT, at: new Date().toISOString() }, null, 1));
    const r = await runPanel({ seeds, policies, days, jobs, out: dir, timeout, landings, arm });
    if (r.failed) console.error(`[sim-value] ${r.failed} of ${r.total} runs failed; see ${path.join(dir, 'raw')}/*.error.txt`);
  }
  const rows = loadRows(dir);
  const first = String(dir).split(',')[0];
  const cfg = fs.existsSync(path.join(first, 'config.json')) ? JSON.parse(fs.readFileSync(path.join(first, 'config.json'), 'utf8')) : {};
  const S = analyze(rows, { seedPolicies: process.env.SEED_POLICIES ? process.env.SEED_POLICIES.split(',') : cfg.seedPolicies });
  // Several directories write their joint reads to the first, or to --to.
  const to = opt('--to') || first;
  fs.mkdirSync(to, { recursive: true });
  fs.writeFileSync(path.join(to, 'summary.json'), JSON.stringify(S));
  const text = report(S, which);
  fs.writeFileSync(path.join(to, which === 'all' ? 'report.txt' : 'report-' + which + '.txt'), text + '\n');
  console.log(text);
}

module.exports = { analyze, report, loadRows, runPanel, runFile, landingsOf };
if (require.main === module) main().catch(e => { console.error(e && e.stack || e); process.exitCode = 1; });
