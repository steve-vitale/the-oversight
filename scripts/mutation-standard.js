#!/usr/bin/env node
// mutation-standard.js: does the old suite notice what it claims to guard?
// (Steve 2026-12-15: "Tests mean nothing without mutation proof." and "Use
// our old sims and testing to base our mutation testing standards off of.")
// The standard is written in docs/EVALUATION.md (Mutation standard); its
// numbers and areas live in scripts/mutation-standard.json.
//
// The suite is what check.js runs (godpath validate/ladder, every
// scripts/godpath/test-*.js, scripts/green-list.txt minus quarantine). Each
// mutant in scripts/mutants.json with an `area` runs against that area's
// tests, one process per test, through the mutant fs layer
// (scripts/lib/mutant-fs.js), so tests that eval src without the harness
// are mutated too. Per test:
//   kill      exit non-zero or a timeout, as check.js counts a failure,
//             where the same test passes without the mutant
//   pass      the test still passed: blind to this mutant
//   unloaded  the test never loaded the mutated file
//   invalid   the mutant did not apply or stopped its file parsing
// A mutant is killed when one area test kills it (tests run in order until
// one does, unless --all-tests), survived when tests loaded it and none
// failed, invalid when it never applied anywhere.
//
// Modes:
//   --catalog-check     QUICK (on the green list via test-mutation-catalog.js):
//                       every catalog mutant still applies exactly once, its
//                       mutated file still parses, its area exists, its named
//                       checks exist. No game runs. The catalog cannot rot.
//   --map [--area a]    which suite tests belong to each area
//   --sim [--only id]   sim-level (goals) mutants, judged by the old paired
//                       statistics: killed only outside the noise band
//   (default)           run area mutants; report kill rate by area against
//                       the standard; exit 1 when an area is below
//                       minKillRate or its baseline, a mustKill mutant
//                       survived, a mutant is invalid, or an area has fewer
//                       than minMutantsPerArea valid mutants.
// Options: --area a,b  --only id,...  --par N (default 8)  --all-tests
//          --jsonl <file> (one line per mutant)  --summary <file>  --write-baseline
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { loadCatalog, runCheck, ROOT } = require('./mutation.js');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes(k);
const STD = JSON.parse(fs.readFileSync(path.join(__dirname, 'mutation-standard.json'), 'utf8'));
const CATALOG = opt('--catalog', path.join(__dirname, 'mutants.json')); // --catalog <file>: check another catalog (test-mutation-catalog's controls)
const BASELINE = path.join(__dirname, 'mutation-standard-baseline.json');

function readList(rel) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').split(/\r?\n/).map(l => l.replace(/#.*/, '').trim()).filter(Boolean).map(l => l.split(/\s+/)[0]);
}
// The suite exactly as check.js assembles it (full mode).
function suite() {
  const gp = fs.existsSync(path.join(ROOT, 'scripts/godpath'))
    ? fs.readdirSync(path.join(ROOT, 'scripts/godpath')).filter(f => /^test-.*\.js$/.test(f)).sort().map(f => 'scripts/godpath/' + f) : [];
  const q = new Set(readList('scripts/green-list-quarantine.txt'));
  const all = ['scripts/godpath/validate.js', 'scripts/godpath/ladder.js', ...gp, ...readList('scripts/green-list.txt').filter(f => !q.has(f))];
  return [...new Set(all)].filter(f => fs.existsSync(path.join(ROOT, f)));
}
function areaTests(area, tests) {
  const a = STD.areas[area];
  if (!a) throw Error('unknown area ' + area);
  if (a.sim) return [];
  const nameRe = new RegExp(a.name, 'i'), contentRe = new RegExp(a.content);
  return tests.filter(f => nameRe.test(path.basename(f)) || contentRe.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
}
const editsOf = m => m.edits || [{ file: m.file, find: m.find, replace: m.replace }];

// ---- quick: the catalog still applies ----
function parseError(file, src) {
  try {
    if (/\.json$/.test(file)) JSON.parse(src.replace(/^\uFEFF/, ''));
    else if (/\.css$/.test(file)) return require('./lib/mutant-fs.js').cssParseError(src);
    else new vm.Script(src.replace(/^#!.*/, ''), { filename: file });
    return null;
  } catch (e) { return e.message; }
}
// The error a mutant caused: null when its file parses, or when the file was
// already broken without it. The untouched file is compiled only when the
// mutated one fails, which is the only time the answer matters: compiling both
// for every mutant was most of this check's time.
function mutantParseError(file, mutated, readOriginal) {
  const bad = parseError(file, mutated);
  return bad && !parseError(file, readOriginal()) ? bad : null;
}
function catalogCheck() {
  const problems = [];
  let list;
  try { list = loadCatalog(CATALOG); } catch (e) { console.log('FAIL catalog: ' + e.message); return 1; }
  // Each file is read once: nothing writes to the checkout while this runs.
  const texts = new Map();
  const textOf = file => { if (!texts.has(file)) texts.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8')); return texts.get(file); };
  for (const m of list) {
    if (!m.area) problems.push(`${m.id}: no area (every mutant belongs to an area of the standard)`);
    else if (!STD.areas[m.area]) problems.push(`${m.id}: unknown area ${m.area}`);
    if (m.mustKill != null && (typeof m.mustKill !== 'string' || !m.mustKill.trim())) problems.push(`${m.id}: mustKill must quote the rule it guards`);
    const byFile = {};
    for (const e of editsOf(m)) {
      const p = path.join(ROOT, e.file);
      const own = m.area && STD.areas[m.area] && STD.areas[m.area].files ? new RegExp(STD.areas[m.area].files) : null;
      if (!/^src\/(js|data|css)\//.test(e.file) && !(own && own.test(e.file))) problems.push(`${m.id}: ${e.file} is not game source (src/js, src/data or src/css)${own ? '' : ', and its area names no instrument files'}`);
      if (!fs.existsSync(p)) { problems.push(`${m.id}: ${e.file} does not exist`); continue; }
      let src = byFile[e.file] != null ? byFile[e.file] : textOf(e.file);
      const eol = src.includes('\r\n') ? '\r\n' : '\n';
      const find = e.find.replace(/\r?\n/g, eol), rep = e.replace.replace(/\r?\n/g, eol);
      const at = src.indexOf(find);
      if (at < 0) { problems.push(`${m.id}: find no longer occurs in ${e.file} (the code moved: rewrite the mutant at the real call site)`); continue; }
      if (src.indexOf(find, at + 1) >= 0) { problems.push(`${m.id}: find occurs more than once in ${e.file}`); continue; }
      if (find === rep) problems.push(`${m.id}: replace equals find (a mutant must change something)`);
      byFile[e.file] = src.slice(0, at) + rep + src.slice(at + find.length);
    }
    for (const [file, src] of Object.entries(byFile)) {
      const bad = mutantParseError(file, src, () => textOf(file));
      if (bad) problems.push(`${m.id}: ${file} no longer parses under the mutant: ${bad}`);
    }
    for (const c of m.checks || []) {
      const script = c.cmd.trim().split(/\s+/)[0];
      if (!fs.existsSync(path.join(ROOT, script))) problems.push(`${m.id}: check ${script} does not exist`);
    }
  }
  const areas = {};
  for (const m of list) if (m.area) areas[m.area] = (areas[m.area] || 0) + 1;
  for (const a of Object.keys(STD.areas)) if (!areas[a]) problems.push(`area ${a} has no mutants`);
  for (const p of problems) console.log('FAIL ' + p);
  console.log(`catalog: ${list.length} mutants in ${Object.keys(areas).length} areas, ${problems.length} problems`);
  return problems.length ? 1 : 0;
}

// A byte change with no behaviour: a comment after the last line of a .js,
// a space after the opening brace of a .json.
function blindEdit(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
  if (/\.json$/.test(file)) {
    const i = src.indexOf('{');
    const find = src.slice(i, i + 80);
    return { id: 'blind-control', file, find, replace: '{ ' + find.slice(1) };
  }
  let n = 120, find = src.trimEnd().slice(-n);
  while (src.indexOf(find) !== src.lastIndexOf(find) && n < src.length) find = src.trimEnd().slice(-(n *= 2));
  return { id: 'blind-control', file, find, replace: find + '\n// mutation-standard blind control' };
}

function verdictOf(r, id) {
  if (r.invalid) return 'invalid';
  if (!r.ran.has(id)) return 'unloaded';
  if (r.timedOut || r.code !== 0) return 'kill';
  return 'pass';
}

async function pool(items, par, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(par, items.length) }, async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); } }));
  return out;
}

async function run() {
  const par = Math.max(1, Number(opt('--par', Math.min(8, os.cpus().length - 1))));
  const pickAreas = opt('--area', null) ? opt('--area').split(',') : null;
  const only = opt('--only', null) ? opt('--only').split(',') : null;
  const all = loadCatalog(CATALOG).filter(m => m.area && !STD.areas[m.area].sim);
  const sel = all.filter(m => (!pickAreas || pickAreas.includes(m.area)) && (!only || only.some(o => m.id === o || m.id.includes(o))));
  if (!sel.length) { console.error('no mutant selected'); return 2; }
  const tests = suite();
  const byArea = {};
  for (const a of new Set(sel.map(m => m.area))) byArea[a] = areaTests(a, tests);
  const need = [...new Set(Object.values(byArea).flat())];
  const timeoutS = STD.standard.timeoutSeconds;
  process.env.MUTATION_TIMEOUT_S = String(timeoutS);
  console.log(`mutation-standard: ${sel.length} mutants in ${Object.keys(byArea).length} areas, ${need.length} suite tests, par ${par}`);
  const t0 = Date.now();
  // Baselines: a test that fails without the mutant cannot kill it.
  const base = {};
  await pool(need, par, async f => { base[f] = await runCheck(f, null, timeoutS); });
  const baseFail = need.filter(f => base[f].code !== 0 || base[f].timedOut);
  console.log(`  baselines: ${need.length - baseFail.length} pass, ${baseFail.length} fail without any mutant (excluded)${baseFail.length ? ': ' + baseFail.join(', ') : ''}  ${Math.round((Date.now() - t0) / 1000)}s`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutstd-'));
  // Blind control (the `blind` fixture of test-mutation-harness.js, applied
  // to the suite): one mutant that changes the bytes of every mutated file
  // and nothing else (a trailing comment; a space in JSON). A test that fails
  // under it checks source identity (a hash, a byte count), not behaviour:
  // its failures are no kill, for any mutant of those files.
  const files = [...new Set(sel.flatMap(m => editsOf(m).map(e => e.file)))];
  const blindFile = path.join(tmp, 'blind-control.json');
  fs.writeFileSync(blindFile, JSON.stringify(files.map(f => blindEdit(f))));
  const live = need.filter(f => !baseFail.includes(f));
  const blind = {};
  await pool(live, par, async f => { blind[f] = await runCheck(f, blindFile, timeoutS); });
  const identity = live.filter(f => !blind[f].invalid && (blind[f].code !== 0 || blind[f].timedOut));
  console.log(`  blind control: ${identity.length} tests fail when only bytes change (source-identity checks, no kill credit)${identity.length ? ': ' + identity.join(', ') : ''}`);
  // Order area tests fastest first so a kill is found soon.
  for (const a of Object.keys(byArea)) byArea[a] = byArea[a].filter(f => !baseFail.includes(f) && !identity.includes(f)).sort((x, y) => base[x].ms - base[y].ms);
  const results = await pool(sel, par, async m => {
    const f = path.join(tmp, m.id.replace(/[^a-z0-9_.-]/gi, '_') + '.json');
    fs.writeFileSync(f, JSON.stringify(editsOf(m).map(e => ({ id: m.id, file: e.file, find: e.find, replace: e.replace }))));
    const per = [];
    let killedBy = null, invalid = null;
    for (const t of byArea[m.area]) {
      const r = await runCheck(t, f, timeoutS);
      const v = verdictOf(r, m.id);
      per.push({ test: t, v, ms: r.ms, timedOut: r.timedOut || undefined });
      if (v === 'invalid') { invalid = r.invalid; break; }
      if (v === 'kill' && !killedBy) { killedBy = t; if (!has('--all-tests')) break; }
    }
    const loaded = per.filter(p => p.v === 'kill' || p.v === 'pass').length;
    const verdict = invalid ? 'invalid' : killedBy ? 'killed' : loaded ? 'survived' : 'invalid';
    const rec = { id: m.id, area: m.area, mustKill: m.mustKill || null, why: m.why, verdict, killedBy,
      detail: invalid || (verdict === 'invalid' ? 'no area test loaded ' + editsOf(m).map(e => e.file).join(', ') : undefined),
      testsRun: per.length, testsLoaded: loaded, tests: per };
    console.log(`  ${verdict.padEnd(8)} ${m.area.padEnd(10)} ${m.id}${killedBy ? '  <- ' + killedBy : verdict === 'survived' ? `  (${loaded} tests loaded it, none failed)` : '  ' + rec.detail}`);
    return rec;
  });
  fs.rmSync(tmp, { recursive: true, force: true });
  // ---- judge against the standard ----
  const baseline = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : { areas: {} };
  const report = {};
  const failures = [];
  for (const a of Object.keys(byArea)) {
    const rs = results.filter(r => r.area === a), valid = rs.filter(r => r.verdict !== 'invalid');
    const killed = valid.filter(r => r.verdict === 'killed').length;
    const rate = valid.length ? killed / valid.length : null;
    const was = (baseline.areas[a] || {}).rate;
    report[a] = { tests: byArea[a].length, mutants: rs.length, valid: valid.length, killed, survived: valid.length - killed, invalid: rs.length - valid.length, rate, baselineRate: was ?? null };
    if (valid.length < STD.standard.minMutantsPerArea && !pickAreas && !only) failures.push(`${a}: ${valid.length} valid mutants, the standard asks ${STD.standard.minMutantsPerArea}`);
    if (rate != null && rate < STD.standard.minKillRate) failures.push(`${a}: kill rate ${(rate * 100).toFixed(0)}% below the standard's ${(STD.standard.minKillRate * 100).toFixed(0)}%`);
    if (rate != null && was != null && rate < was - 1e-9 && !only) failures.push(`${a}: kill rate ${(rate * 100).toFixed(0)}% slipped below its baseline ${(was * 100).toFixed(0)}%`);
  }
  for (const r of results) {
    if (r.verdict === 'invalid') failures.push(`${r.id}: invalid (${r.detail})`);
    if (r.mustKill && r.verdict === 'survived') failures.push(`${r.id}: mustKill survived — ${r.mustKill}`);
  }
  console.log(`\n${'area'.padEnd(12)} tests  mutants  killed  survived  invalid  rate   baseline`);
  for (const [a, x] of Object.entries(report)) console.log(`${a.padEnd(12)} ${String(x.tests).padStart(5)}  ${String(x.mutants).padStart(7)}  ${String(x.killed).padStart(6)}  ${String(x.survived).padStart(8)}  ${String(x.invalid).padStart(7)}  ${x.rate == null ? '  -  ' : (x.rate * 100).toFixed(0).padStart(4) + '%'}  ${x.baselineRate == null ? '-' : (x.baselineRate * 100).toFixed(0) + '%'}`);
  const tot = results.filter(r => r.verdict !== 'invalid'), k = tot.filter(r => r.verdict === 'killed').length;
  console.log(`all          ${String(results.length).padStart(13)}  ${String(k).padStart(6)}  ${String(tot.length - k).padStart(8)}  ${String(results.length - tot.length).padStart(7)}  ${tot.length ? (k / tot.length * 100).toFixed(0).padStart(4) + '%' : '-'}`);
  console.log(`\n${Math.round((Date.now() - t0) / 1000)}s`);
  if (failures.length) console.log('\nBELOW THE STANDARD:\n  ' + failures.join('\n  '));
  const jsonl = opt('--jsonl', null);
  if (jsonl) fs.writeFileSync(path.resolve(jsonl), results.map(r => JSON.stringify(r)).join('\n') + '\n');
  const summary = opt('--summary', null);
  if (summary) fs.writeFileSync(path.resolve(summary), JSON.stringify({ at: new Date().toISOString(), node: process.version, standard: STD.standard,
    areas: report, failures, baselineFailing: baseFail, identityChecks: identity,
    areaTests: byArea, seconds: Math.round((Date.now() - t0) / 1000) }, null, 1) + '\n');
  if (has('--write-baseline')) {
    if (pickAreas || only) { console.error('refusing to write a baseline from a partial run'); return 2; }
    if (results.some(r => r.verdict === 'invalid')) { console.error('refusing to write a baseline with invalid mutants'); return 2; }
    fs.writeFileSync(BASELINE, JSON.stringify({ schemaVersion: 1, at: new Date().toISOString(), node: process.version,
      _doc: 'Kill rate by area of the suite at this commit (scripts/mutation-standard.js --write-baseline). A later run below these rates has slipped. Raise it by strengthening tests; never lower it to make a run pass.',
      areas: Object.fromEntries(Object.entries(report).map(([a, x]) => [a, { rate: x.rate, killed: x.killed, valid: x.valid }])) }, null, 1) + '\n');
    console.log('baseline written: ' + path.relative(ROOT, BASELINE));
  }
  return failures.length ? 1 : 0;
}

function map() {
  const tests = suite();
  const pick = opt('--area', null);
  for (const a of Object.keys(STD.areas)) {
    if (pick && !pick.split(',').includes(a)) continue;
    const t = areaTests(a, tests);
    console.log(`${a.padEnd(12)} ${String(t.length).padStart(4)}${pick ? '\n  ' + t.join('\n  ') : ''}`);
  }
  console.log(`suite: ${tests.length} tests`);
  return 0;
}

// ---- sim-level mutants: the old statistics, never noise ----
// A goal check (scripts/goals-eval.js) is judged the way the balance
// contract judges a Game change (scripts/lib/balance-scorecard.js): the same
// seeds with and without the mutant, paired; a deterministic bootstrap of
// those pairs (here: resampling matched seeds and re-measuring the goal on
// both arms, since a goal's measure is not a per-seed mean); a 95% interval.
// Killed only when the goal's verdict flips the expected way AND the paired
// interval of its measure excludes zero ('signal'). Interval across zero is
// a 'watch': not a kill. Fewer than minimumPairs seeds: 'insufficient'.
function seededRandom(key) {
  let seed = require('crypto').createHash('sha256').update(key).digest().readUInt32LE(0);
  return () => { seed += 0x6D2B79F5; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const quantile = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) * p)] : null; };
function pairedGoal(goalId, baseRuns, mutRuns, expect, key) {
  const { MEASURE } = require('./goals-eval.js');
  const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals.json'), 'utf8'));
  const g = SPEC.goals.find(x => x.id === goalId);
  const metric = (STD.sim.metrics || {})[goalId];
  if (!g || !metric) return { verdict: 'invalid', detail: 'no goal or no sim metric for ' + goalId };
  const seedsOf = runs => [...new Set(runs.filter(r => !r.error).map(r => r.job ? r.job.seed : r.seed))].sort((a, b) => a - b);
  const seeds = seedsOf(baseRuns).filter(s => seedsOf(mutRuns).includes(s));
  const pols = [...new Set(baseRuns.filter(r => r.job).map(r => r.job.policy))];
  const pick = (runs, pol, arm, ss) => ss.map(s => runs.find(r => r.job && r.job.policy === pol && r.job.arm === arm && r.job.seed === s && !r.error) || null);
  const measure = (runs, pol, ss) => { const R = {}; for (const a of g.arms) R[a] = pick(runs, pol, a, ss); if (g.arms.some(a => R[a].some(x => !x))) return null; try { return MEASURE[goalId](R, g); } catch (e) { return null; } };
  const val = m => m && m.metrics ? Math.min(...[].concat(metric).map(k => Number(m.metrics[k]))) : NaN;
  const perPolicy = {};
  let killed = false;
  for (const pol of pols) {
    const b = measure(baseRuns, pol, seeds), m = measure(mutRuns, pol, seeds);
    if (!b || !m) { perPolicy[pol] = { status: 'not_observed' }; continue; }
    const flip = expect === 'fail' ? (b.met && !m.met) : (!b.met && m.met);
    const delta = val(m) - val(b);
    let status;
    if (seeds.length < STD.sim.minimumPairs) status = 'insufficient';
    else {
      const rnd = seededRandom(key + '|' + pol), ds = [];
      for (let i = 0; i < STD.sim.bootstrapSamples; i++) {
        const ss = seeds.map(() => seeds[Math.floor(rnd() * seeds.length)]);
        const d = val(measure(mutRuns, pol, ss)) - val(measure(baseRuns, pol, ss));
        if (Number.isFinite(d)) ds.push(d);
      }
      const ci = [quantile(ds, 0.025), quantile(ds, 0.975)];
      status = ci[0] > 0 || ci[1] < 0 ? 'signal' : 'watch';
      perPolicy[pol] = { baseMet: b.met, mutMet: m.met, flip, metric, base: val(b), mutant: val(m), delta, interval95: ci, status };
      if (flip && status === 'signal') killed = true;
      continue;
    }
    perPolicy[pol] = { baseMet: b.met, mutMet: m.met, flip, metric, base: val(b), mutant: val(m), delta, status };
  }
  const anyFlip = Object.values(perPolicy).some(p => p.flip);
  return { verdict: killed ? 'killed' : 'survived', pairs: seeds.length, detail: killed ? 'verdict flipped outside the noise band' : anyFlip ? 'verdict flipped but the paired interval crosses zero (noise, not a kill)' : 'verdict did not flip', perPolicy };
}

async function runSim() {
  const only = opt('--only', null) ? opt('--only').split(',') : null;
  const par = Math.max(1, Number(opt('--par', 2)));
  const sel = loadCatalog(CATALOG).filter(m => m.area && STD.areas[m.area].sim && (!only || only.some(o => m.id === o || m.id.includes(o))));
  if (!sel.length) { console.error('no sim mutant selected'); return 2; }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutsim-'));
  const results = [];
  const baseCache = {};
  for (const m of sel) {
    for (const c of m.checks.filter(c => /^scripts\/goals-eval\.js\b/.test(c.cmd.trim()))) {
      const words = c.cmd.trim().split(/\s+/).filter(w => w !== '--strict');
      const gi = words.indexOf('--goal'), goalId = words[gi + 1];
      const cmdBase = words.join(' ');
      if (!baseCache[cmdBase]) {
        const dir = path.join(tmp, 'base-' + Object.keys(baseCache).length);
        const r = await runCheck(cmdBase + ' --out ' + dir, null, 7200);
        baseCache[cmdBase] = { dir, code: r.code };
      }
      const mf = path.join(tmp, m.id + '.json');
      fs.writeFileSync(mf, JSON.stringify(editsOf(m).map(e => ({ id: m.id, file: e.file, find: e.find, replace: e.replace }))));
      const dir = path.join(tmp, 'mut-' + m.id);
      const r = await runCheck(cmdBase + ' --out ' + dir, mf, 7200);
      const readRuns = d => { const f = path.join(d, 'runs.jsonl'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : null; };
      let rec;
      if (r.invalid || !r.ran.has(m.id)) rec = { verdict: 'invalid', detail: r.invalid || 'the mutant never applied' };
      else {
        const b = readRuns(baseCache[cmdBase].dir), mu = readRuns(dir);
        rec = b && mu ? pairedGoal(goalId, b, mu, c.expect || 'fail', m.id) : { verdict: 'invalid', detail: 'runs missing' };
      }
      rec = Object.assign({ id: m.id, area: m.area, check: c.cmd, expect: c.expect || 'fail' }, rec);
      console.log(`  ${rec.verdict.padEnd(8)} ${m.id}  ${rec.detail}`);
      results.push(rec);
    }
  }
  void par;
  fs.rmSync(tmp, { recursive: true, force: true });
  const jsonl = opt('--jsonl', null);
  if (jsonl) fs.writeFileSync(path.resolve(jsonl), results.map(r => JSON.stringify(r)).join('\n') + '\n');
  return results.every(r => r.verdict === 'killed') ? 0 : 1;
}

if (require.main === module) {
  const go = has('--catalog-check') ? Promise.resolve(catalogCheck()) : has('--map') ? Promise.resolve(map()) : has('--sim') ? runSim() : run();
  go.then(code => process.exit(code), e => { console.error(e); process.exit(2); });
}
module.exports = { suite, areaTests, catalogCheck, mutantParseError, pairedGoal };
