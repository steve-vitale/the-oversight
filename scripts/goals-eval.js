#!/usr/bin/env node
// goals-eval.js: are the game's goals met, and are any slipping?
// (Steve 2026-12-15: "We need evals on entire game to ensure our goals
// aren't slipping. Do not game evals. Tests mean nothing without mutation
// proof.") Goals, their quotes and thresholds: scripts/goals.json.
// Each run is one child process of scripts/goals-probe.js (one harness per
// process); SIM_MUTANT passes through to the children, so scripts/mutation.js
// can prove each goal's measure.
//
// Usage:
//   node scripts/goals-eval.js [--goal <id>[,<id>]] [--n <seeds>] [--seeds a,b]
//        [--policies capable,playloop] [--par N] [--out <dir>] [--strict]
//        [--baseline <file>] [--write-baseline]
// Exit: with --strict, 0 only when every selected goal is met. Otherwise 0
// unless a goal met in the baseline (scripts/goals-baseline.json, same seeds
// and days) is no longer met: that is a slip, exit 1.
// Rules (docs/EVALUATION.md, Goals): thresholds are never moved to make a
// change pass; goal seeds are never used for tuning; src never reads
// anything about this eval (scripts/test-goals.js checks).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals.json'), 'utf8'));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes(k);

const GENEROUS = ['generous', 'open-handed', 'communal'];
const SELFISH = ['selfish', 'hoarder', 'stingy', 'grudging', 'secretive'];
const WORK_DAY_TICKS = 384; // three of the day's four parts

function sourceHash() {
  const h = crypto.createHash('sha256');
  for (const dir of ['src/js', 'src/data']) {
    const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })
      .sort((a, b) => a.name < b.name ? -1 : 1)
      .forEach(e => { const p = d + '/' + e.name; if (e.isDirectory()) { if (e.name !== '_archive') walk(p); } else if (/\.(js|json)$/.test(e.name)) { h.update(p); h.update(fs.readFileSync(path.join(ROOT, p))); } });
    walk(dir);
  }
  h.update(fs.readFileSync(path.join(ROOT, 'index.html')));
  return h.digest('hex').slice(0, 16);
}

const mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : null;
const sum = a => a.reduce((t, x) => t + x, 0);
function spearman(xs, ys) {
  const rank = a => { const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = new Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  if (xs.length < 3) return null;
  const rx = rank(xs), ry = rank(ys), mx = mean(rx), my = mean(ry);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < rx.length; i++) { num += (rx[i] - mx) * (ry[i] - my); dx += (rx[i] - mx) ** 2; dy += (ry[i] - my) ** 2; }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}
const r3 = x => x == null ? null : Math.round(x * 1000) / 1000;
const lost = r => !r || r.error ? null : (r.alive === 0 || !!r.communityLost);

// ---- each goal's measure: (runs by arm for one policy, goal) -> {met, metrics, note}
const MEASURE = {
  'food-limits'(R, g) {
    const t = g.threshold, none = R.none, fed = R.fed;
    const hungryShare = sum(none.map(r => r.hungry)) / Math.max(1, sum(none.map(r => r.residentDays)));
    const gain = mean(none.map((r, i) => fed[i].alive - r.alive));
    const rdGain = sum(fed.map(r => r.residentDays)) / Math.max(1, sum(none.map(r => r.residentDays))) - 1;
    const saved = none.filter((r, i) => lost(r) && !lost(fed[i])).length - none.filter((r, i) => !lost(r) && lost(fed[i])).length;
    return { met: hungryShare >= t.hungryShareMin && (rdGain >= t.residentDaysGainMin || saved >= t.lostSavedMin), metrics: { hungryShare: r3(hungryShare), residentDaysGain: r3(rdGain), lostSaved: saved, aliveGain: r3(gain) } };
  },
  'food-solution-power'(R, g) {
    const xs = [], ys = [];
    for (const r of R.none) {
      const intake = sum(Object.entries(r.stock || {}).filter(([k]) => !/fed-arm/.test(k)).map(([, n]) => n)) / Math.max(1, r.residentDays);
      const vs = r.villagers || [];
      xs.push(intake); ys.push(vs.length ? sum(vs.map(v => v.levelsGained + v.abilitiesGained)) / vs.length : 0);
    }
    const rho = spearman(xs, ys);
    return { met: rho != null && rho >= g.threshold.spearmanMin, metrics: { spearman: r3(rho), meanIntakePerResidentDay: r3(mean(xs)), meanPowerPerResident: r3(mean(ys)) } };
  },
  'skills-make-or-break'(R, g) { return strip(R, g, 'skills'); },
  'abilities-make-or-break'(R, g) { return strip(R, g, 'abilities'); },
  'abilities-used'(R, g) {
    const t = g.threshold, defs = {};
    for (const r of R.none) Object.assign(defs, r.abilityDefs || {});
    const hasAction = id => (defs[id] || {}).actions > 0;
    const pHeld = new Set(), pUsed = new Set(), nHeld = new Set(), nUsed = new Set();
    for (const r of R.none) {
      for (const [id, d] of Object.entries(r.heldDays || {})) if (d >= t.heldDaysMin && hasAction(id)) pHeld.add(id);
      for (const [k, n] of Object.entries(r.playerUse || {})) if (n > 0) pUsed.add(k.split('.')[0]);
      for (const [id, d] of Object.entries(r.npcHeldDays || {})) if (d >= t.heldDaysMin && hasAction(id)) nHeld.add(id);
      for (const [id, n] of Object.entries(r.npcUse || {})) if (n > 0) nUsed.add(id);
    }
    const share = (held, used) => held.size ? [...held].filter(id => used.has(id)).length / held.size : null;
    const ps = share(pHeld, pUsed), ns = share(nHeld, nUsed);
    return { met: ps != null && ns != null && ps >= t.usedShareMin && ns >= t.usedShareMin,
      metrics: { playerUsedShare: r3(ps), playerHeld: pHeld.size, villagerUsedShare: r3(ns), villagerHeld: nHeld.size,
        playerNeverUsed: [...pHeld].filter(id => !pUsed.has(id)).sort(), villagerNeverUsed: [...nHeld].filter(id => !nUsed.has(id)).sort() } };
  },
  'builds-gained'(R, g) {
    const defs = {}, held = new Set();
    for (const r of R.none) {
      Object.assign(defs, r.abilityDefs || {});
      for (const id of Object.keys(r.heldDays || {})) held.add(id);
      for (const id of Object.keys(r.npcHeldDays || {})) held.add(id);
    }
    const paths = [...new Set(Object.values(defs).map(d => d.path).filter(Boolean))].sort();
    const got = new Set([...held].map(id => (defs[id] || {}).path).filter(Boolean));
    const share = paths.length ? paths.filter(p => got.has(p)).length / paths.length : null;
    return { met: share != null && share >= g.threshold.pathShareMin, metrics: { pathShare: r3(share), paths: paths.length, missing: paths.filter(p => !got.has(p)) } };
  },
  'villagers-own-paths'(R, g) {
    const vs = R.none.flatMap(r => (r.villagers || []).filter(v => v.days >= 30));
    const grew = vs.length ? vs.filter(v => v.levelsGained > 0 || v.abilitiesGained > 0).length / vs.length : null;
    const goals = {}; for (const v of vs) goals[v.goal || 'none'] = (goals[v.goal || 'none'] || 0) + 1;
    const top = Object.entries(goals).sort((a, b) => b[1] - a[1])[0] || ['none', 0];
    const topShare = vs.length ? top[1] / vs.length : null;
    return { met: grew != null && grew >= g.threshold.grewShareMin && topShare <= g.threshold.topGoalShareMax,
      metrics: { villagers: vs.length, grewShare: r3(grew), topGoal: top[0], topGoalShare: r3(topShare) } };
  },
  'selfishness-by-personality'(R, g) {
    const vs = R.none.flatMap(r => (r.villagers || []).filter(v => v.days >= 10));
    const rate = list => mean(list.map(v => v.work / v.days));
    const gen = vs.filter(v => GENEROUS.includes(v.sharing)), sel = vs.filter(v => SELFISH.includes(v.sharing));
    const ratio = gen.length && sel.length && rate(sel) > 0 ? rate(gen) / rate(sel) : null;
    const t = g.threshold;
    return { met: ratio != null && gen.length >= t.minVillagersPerGroup && sel.length >= t.minVillagersPerGroup && ratio >= t.generousOverSelfishMin,
      metrics: { generous: gen.length, selfish: sel.length, generousWorkPerDay: r3(rate(gen)), selfishWorkPerDay: r3(rate(sel)), ratio: r3(ratio) } };
  },
  'gardens-worth-it'(R, g) {
    const gk = sum(R.none.map(r => (r.garden.playerKcal || 0) + (r.garden.villagerKcal || 0)));
    const gd = sum(R.none.map(r => (r.garden.keeperDays || 0) + (r.garden.playerTicks || 0) / WORK_DAY_TICKS));
    const fk = sum(R.none.map(r => r.forage.kcal)), fd = sum(R.none.map(r => r.forage.days));
    const gpd = gd ? gk / gd : null, fpd = fd ? fk / fd : null;
    const ratio = gpd != null && fpd ? gpd / fpd : null;
    return { met: ratio != null && gd >= g.threshold.laborDaysMin && ratio >= g.threshold.ratioMin,
      metrics: { gardenKcal: Math.round(gk), gardenWorkDays: r3(gd), gardenKcalPerDay: r3(gpd), forageKcalPerDay: r3(fpd), ratio: r3(ratio),
        harvests: sum(R.none.map(r => r.garden.harvestEvents || 0)), bedsDiedToWeeds: sum(R.none.map(r => (r.garden.bedDeaths || {}).weeds || 0)),
        casts: R.none.reduce((c, r) => { for (const [k, n] of Object.entries(r.garden.casts || {})) c[k] = (c[k] || 0) + n; return c; }, {}) } };
  },
  'info-both-ways'(R, g) {
    const t = g.threshold;
    const ok = R.none.filter(r => r.heard / (r.days / 10) >= t.perTenDaysMin && r.told / (r.days / 10) >= t.perTenDaysMin).length;
    const share = R.none.length ? ok / R.none.length : null;
    return { met: share != null && share >= t.runShareMin, metrics: { runShare: r3(share), heardPer10: r3(mean(R.none.map(r => r.heard / (r.days / 10)))), toldPer10: r3(mean(R.none.map(r => r.told / (r.days / 10)))) } };
  },
  'run-length'(R, g) {
    const ends = R.none.map(r => r.over ? r.day : r.days);
    const m = mean(ends);
    return { met: m != null && m >= g.threshold.meanMin && m <= g.threshold.meanMax, metrics: { meanEndDay: r3(m), ended: R.none.filter(r => r.over).length, runs: R.none.length, capped: R.none.filter(r => !r.over).length } };
  },
};
function strip(R, g, arm) {
  const t = g.threshold, none = R.none, cut = R[arm];
  const loss = mean(none.map((r, i) => r.alive - cut[i].alive));
  const rdLoss = 1 - sum(cut.map(r => r.residentDays)) / Math.max(1, sum(none.map(r => r.residentDays)));
  const more = none.filter((r, i) => !lost(r) && lost(cut[i])).length - none.filter((r, i) => lost(r) && !lost(cut[i])).length;
  return { met: rdLoss >= t.residentDaysLossMin || more >= t.lostMoreMin, metrics: { residentDaysLoss: r3(rdLoss), lostMore: more, aliveLoss: r3(loss), lostNone: none.filter(lost).length, lostCut: cut.filter(lost).length } };
}

function runProbe(job, tmp) {
  return new Promise(resolve => {
    const out = path.join(tmp, `${job.policy}-${job.arm}-${job.seed}-${job.days}.json`);
    const env = Object.assign({}, process.env, { SEED: String(job.seed), POLICY: job.policy, DAYS: String(job.days), ARM: job.arm, OUT: out });
    const child = spawn(process.execPath, [path.join(__dirname, 'goals-probe.js')], { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', d => { err += d; if (err.length > 100000) err = err.slice(-50000); });
    child.on('close', code => {
      // A mutant that never loaded proves nothing; pass the marker up for mutation.js.
      for (const line of err.split(/\r?\n/)) if (/^\[mutant\] (applied|INVALID)/.test(line) && !seenMarker.has(line)) { seenMarker.add(line); process.stderr.write(line + '\n'); }
      if (code === 97) { process.exit(97); }
      if (code !== 0 || !fs.existsSync(out)) return resolve({ ...job, error: 'probe exit ' + code + ': ' + err.split(/\r?\n/).filter(Boolean).slice(-2).join(' | ') });
      resolve(Object.assign(JSON.parse(fs.readFileSync(out, 'utf8')), { job }));
    });
  });
}
const seenMarker = new Set();

async function main() {
  const pick = opt('--goal', null);
  const goals = pick ? SPEC.goals.filter(g => pick.split(',').includes(g.id)) : SPEC.goals;
  if (!goals.length) { console.error('no goal ' + pick); return 2; }
  const seeds = opt('--seeds', null) ? opt('--seeds').split(',').map(Number) : SPEC.seeds.slice(0, Number(opt('--n', SPEC.seeds.length)));
  const policies = opt('--policies', null) ? opt('--policies').split(',') : SPEC.policies;
  const par = Math.max(1, Number(opt('--par', Math.max(1, Math.min(8, os.cpus().length - 1)))));
  const days = Number(opt('--days', SPEC.days));
  const longSeeds = SPEC.seeds.slice(0, Math.min(SPEC.long.seeds, seeds.length));
  const jobs = new Map();
  for (const g of goals) {
    if (g.panel === 'long') { for (const s of longSeeds) jobs.set(`${SPEC.long.policy}|none|${s}|${SPEC.long.days}`, { policy: SPEC.long.policy, arm: 'none', seed: s, days: SPEC.long.days }); continue; }
    for (const pol of (g.policies || policies).filter(p => policies.includes(p))) for (const arm of g.arms) for (const s of seeds) jobs.set(`${pol}|${arm}|${s}|${days}`, { policy: pol, arm, seed: s, days });
  }
  const list = [...jobs.values()];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goals-'));
  const t0 = Date.now();
  console.log(`goals: ${goals.length} goals, ${list.length} runs, par ${par}${process.env.SIM_MUTANT ? ', mutant ' + process.env.SIM_MUTANT : ''}`);
  // --from <runs.jsonl>: measure saved runs again (a measure change) instead
  // of running them. Never with a mutant, never to write a baseline unless
  // every run the goals need is there.
  const from = opt('--from', null);
  if (from && process.env.SIM_MUTANT) { console.error('--from measures saved runs; it cannot apply a mutant'); return 2; }
  const saved = from ? fs.readFileSync(path.resolve(from), 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : null;
  const results = saved ? list.map(j => saved.find(r => r.policy === j.policy && r.arm === j.arm && r.seed === j.seed && r.days === j.days) || Object.assign({}, j, { error: 'not in ' + from })) : new Array(list.length);
  let next = saved ? list.length : 0, done = 0;
  await Promise.all(Array.from({ length: Math.min(par, list.length) }, async () => {
    while (next < list.length) { const i = next++; results[i] = await runProbe(list[i], tmp); if (++done % 20 === 0) console.log(`  ${done}/${list.length} runs, ${Math.round((Date.now() - t0) / 1000)}s`); }
  }));
  fs.rmSync(tmp, { recursive: true, force: true });
  const errors = results.filter(r => r.error);
  const get = (pol, arm, d) => seeds.map(s => results.find(r => !r.error && r.policy === pol && r.arm === arm && r.seed === s && r.days === d) || null);
  const report = { schemaVersion: 1, source: from ? 'runs from ' + path.basename(path.dirname(path.resolve(from))) : sourceHash(), mutant: process.env.SIM_MUTANT ? path.basename(process.env.SIM_MUTANT) : null,
    seeds, days, policies, node: process.version, at: new Date().toISOString(), errors: errors.map(e => `${e.policy}/${e.arm}/${e.seed}: ${e.error}`), goals: [] };
  for (const g of goals) {
    const entry = { id: g.id, steve: g.steve, thresholdBy: g.thresholdBy, ledger: g.ledger, perPolicy: {} };
    const pols = g.panel === 'long' ? [SPEC.long.policy] : (g.policies || policies).filter(p => policies.includes(p));
    for (const pol of pols) {
      const R = {};
      let missing = 0;
      for (const arm of g.arms) {
        R[arm] = g.panel === 'long' ? longSeeds.map(s => results.find(r => !r.error && r.policy === pol && r.arm === arm && r.seed === s && r.days === SPEC.long.days) || null) : get(pol, arm, days);
        missing += R[arm].filter(x => !x).length;
      }
      if (missing) { entry.perPolicy[pol] = { met: false, unknown: true, note: `${missing} runs missing (errors)` }; continue; }
      try { entry.perPolicy[pol] = MEASURE[g.id](R, g); }
      catch (e) { entry.perPolicy[pol] = { met: false, unknown: true, note: 'measure failed: ' + e.message }; }
    }
    entry.met = Object.values(entry.perPolicy).length > 0 && Object.values(entry.perPolicy).every(p => p.met);
    report.goals.push(entry);
  }
  // ---- print
  console.log(`\n${'goal'.padEnd(28)} ${'met'.padEnd(5)} by policy`);
  for (const e of report.goals) console.log(`${e.id.padEnd(28)} ${(e.met ? 'yes' : 'NO').padEnd(5)} ${Object.entries(e.perPolicy).map(([p, m]) => `${p}:${m.met ? 'yes' : 'no'} ${JSON.stringify(m.metrics || m.note)}`).join('  ')}`);
  if (errors.length) console.log(`\n${errors.length} runs failed:\n  ` + report.errors.slice(0, 10).join('\n  '));
  // ---- baseline comparison
  const basePath = path.resolve(ROOT, opt('--baseline', 'scripts/goals-baseline.json'));
  let slipped = [];
  if (fs.existsSync(basePath) && !has('--write-baseline')) {
    const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
    const comparable = JSON.stringify(base.seeds) === JSON.stringify(seeds) && base.days === days;
    if (!comparable) console.log('\nbaseline not comparable (different seeds or days): no slip check');
    else for (const e of report.goals) {
      const b = (base.goals || []).find(x => x.id === e.id);
      if (!b) continue;
      for (const [pol, m] of Object.entries(b.perPolicy || {})) if (m.met && e.perPolicy[pol] && !e.perPolicy[pol].met) slipped.push(`${e.id} (${pol})`);
    }
    report.slipped = slipped;
    if (slipped.length) console.log('\nSLIPPED since the baseline: ' + slipped.join(', '));
  }
  const outDir = opt('--out', null);
  if (outDir) {
    fs.mkdirSync(path.resolve(outDir), { recursive: true });
    fs.writeFileSync(path.join(path.resolve(outDir), 'goals-report.json'), JSON.stringify(report, null, 1));
    fs.writeFileSync(path.join(path.resolve(outDir), 'goals-report.md'), markdown(report));
    // The raw runs, for audits that ask more than the goals do.
    fs.writeFileSync(path.join(path.resolve(outDir), 'runs.jsonl'), results.map(r => JSON.stringify(r)).join('\n') + '\n');
  }
  if (has('--write-baseline')) {
    if (process.env.SIM_MUTANT) { console.error('refusing to write a baseline under a mutant'); return 2; }
    if (errors.length) { console.error('refusing to write a baseline with failed runs'); return 2; }
    fs.writeFileSync(basePath, JSON.stringify(report, null, 1) + '\n');
    console.log('baseline written: ' + path.relative(ROOT, basePath));
  }
  console.log(`\n${Math.round((Date.now() - t0) / 1000)}s`);
  if (has('--strict')) return report.goals.every(e => e.met) ? 0 : 1;
  return slipped.length ? 1 : 0;
}

function markdown(r) {
  const rows = r.goals.map(e => `| ${e.id} | ${e.met ? 'met' : '**not met**'} | ${e.thresholdBy} | ${e.ledger || ''} | ${Object.entries(e.perPolicy).map(([p, m]) => `${p}: ${m.met ? 'met' : 'not met'} ${'`'}${JSON.stringify(m.metrics || m.note)}${'`'}`).join('<br>')} |`);
  return `# Goals eval\n\nSource ${r.source}, seeds ${r.seeds.join(', ')}, ${r.days} days, ${r.at}.\n\n| goal | verdict | threshold by | ledger | measures |\n|---|---|---|---|---|\n${rows.join('\n')}\n` + (r.errors.length ? `\nFailed runs:\n\n${r.errors.map(x => '- ' + x).join('\n')}\n` : '') + (r.slipped && r.slipped.length ? `\nSlipped since baseline: ${r.slipped.join(', ')}\n` : '');
}

if (require.main === module) main().then(c => process.exit(c), e => { console.error(e && e.stack || e); process.exit(2); });
module.exports = { MEASURE, spearman, sourceHash };
