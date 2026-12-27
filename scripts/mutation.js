#!/usr/bin/env node
// mutation.js: proves that tests and evals notice the breakage they claim to
// guard (Steve 2026-12-15: "Tests mean nothing without mutation proof.").
//
// Each mutant in scripts/mutants.json breaks one thing in the loaded game
// (sim-harness SIM_MUTANT; src on disk is never touched) and names the
// checks that must notice:
//   {id, why, file, find, replace,
//    checks: [{cmd: "scripts/test-x.js --flag", expect: "fail" | "pass"}]}
// A mutant that changes several places gives edits: [{file, find, replace}]
// instead of file/find/replace; every edit must apply.
// expect "fail" (the default) is an ordinary mutant: the check must exit
// non-zero once the mutant is in. expect "pass" is a positive control for an
// eval whose goal is not met yet: the mutant makes the goal true, and the
// eval must then pass. Either way the check must give the opposite result
// without the mutant (the baseline), or the mutant proves nothing.
//
// Every process the check starts loads scripts/lib/mutant-fs.js (through
// NODE_OPTIONS), so the mutant reaches tests that eval src without the
// harness, require() it, or load the game in a child process.
//
// Results per mutant and check:
//   killed    the check gave the expected result under the mutant
//   survived  it did not: the check is blind to this breakage
//   invalid   the mutant did not apply (find missing or repeated, or the
//             check never loaded that file through the harness)
//   baseline  the check already gives the mutant's result without it
//
// Usage: node scripts/mutation.js [--only <id|text>[,<id|text>...]] [--par 4] [--json <out>]
//        [--catalog <file>] [--timeout <s>] [--list]
// Exit 0 only when every selected mutant is killed by every named check.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PRELOAD = path.join(__dirname, 'lib', 'mutant-fs.js');
let logSeq = 0;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const catalogPath = path.resolve(ROOT, opt('--catalog', 'scripts/mutants.json'));
const only = opt('--only', null);
const par = Math.max(1, Number(opt('--par', Math.max(1, Math.min(6, os.cpus().length - 1)))));
const timeoutS = Number(opt('--timeout', 900));
const jsonOut = opt('--json', null);

function loadCatalog(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const list = Array.isArray(raw) ? raw : raw.mutants;
  if (!Array.isArray(list) || !list.length) throw Error('catalog has no mutants: ' + file);
  const ids = new Set();
  for (const m of list) {
    for (const k of ['id', 'why']) if (typeof m[k] !== 'string') throw Error(`mutant ${m.id || '?'} needs a string ${k}`);
    const edits = m.edits || [{ file: m.file, find: m.find, replace: m.replace }];
    if (!Array.isArray(edits) || !edits.length) throw Error(`mutant ${m.id} has no edits`);
    for (const e of edits) for (const k of ['file', 'find', 'replace']) if (typeof e[k] !== 'string') throw Error(`mutant ${m.id} needs a string ${k} in every edit`);
    if (ids.has(m.id)) throw Error('duplicate mutant id ' + m.id);
    ids.add(m.id);
    // A suite mutant (scripts/mutation-standard.js) names its area instead:
    // the area's tests are the checks. It may name targeted checks too.
    if (m.area != null && typeof m.area !== 'string') throw Error(`mutant ${m.id}: area must be a string`);
    if (m.checks == null && m.area) m.checks = [];
    if (!Array.isArray(m.checks) || (!m.checks.length && !m.area)) throw Error(`mutant ${m.id} names no checks and no area`);
    for (const c of m.checks) {
      if (typeof c.cmd !== 'string' || !c.cmd.trim()) throw Error(`mutant ${m.id} has a check without cmd`);
      if (c.expect != null && c.expect !== 'fail' && c.expect !== 'pass') throw Error(`mutant ${m.id}: expect must be fail or pass`);
    }
  }
  return list;
}

// One check run: node <script> <args> from the repo root. Returns
// {code, applied:Set, invalid:string|null, unused:Set, ms, tail}.
function runCheck(cmd, mutantFile, timeoutOverrideS) {
  return new Promise((resolve) => {
    const parts = cmd.trim().split(/\s+/);
    let logFile = null;
    const env = Object.assign({}, process.env);
    delete env.SIM_MUTANT;
    if (mutantFile) {
      env.SIM_MUTANT = mutantFile;
      // Markers from every process, also children whose stderr the test
      // captures and never prints (scripts/lib/mutant-fs.js).
      env.SIM_MUTANT_LOG = logFile = path.join(os.tmpdir(), 'mutant-log-' + process.pid + '-' + (++logSeq) + '.txt');
      // Every node process the check starts loads the mutant fs layer, so a
      // test that evals src itself (no harness) or loads it in a child
      // process sees the mutant too (scripts/lib/mutant-fs.js).
      env.NODE_OPTIONS = ((env.NODE_OPTIONS || '') + ' --require ' + JSON.stringify(PRELOAD)).trim();
    }
    const t0 = Date.now();
    const child = spawn(process.execPath, parts, { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; if (out.length > 200000) out = out.slice(-100000); });
    child.stderr.on('data', d => { err += d; if (err.length > 400000) err = err.slice(-200000); });
    const timer = setTimeout(() => { try { child.kill(); } catch (e) { console.warn('[mutation] kill', e.message); } }, (timeoutOverrideS || timeoutS) * 1000);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      if (logFile) { try { if (fs.existsSync(logFile)) { err += '\n' + fs.readFileSync(logFile, 'utf8'); fs.unlinkSync(logFile); } } catch (e) { console.warn('[mutation] marker log', e.message); } }
      const applied = new Set(), unused = new Set(), edits = {};
      let invalid = null;
      for (const line of err.split(/\r?\n/)) {
        let m = /^\[mutant\] applied (\S+) edit (\d+)\/(\d+)/.exec(line);
        if (m) { (edits[m[1]] = edits[m[1]] || { n: Number(m[3]), seen: new Set() }).seen.add(Number(m[2])); continue; }
        m = /^\[mutant\] applied (\S+)/.exec(line); if (m) applied.add(m[1]);
        m = /^\[mutant\] unused (\S+)/.exec(line); if (m) unused.add(m[1]);
        m = /^\[mutant\] INVALID (.*)$/.exec(line); if (m) invalid = m[1];
      }
      // A mutant ran when every one of its edits was applied in some process
      // (a parent that never read the file may still report it unused).
      const ran = new Set([...applied].filter(id => edits[id] && edits[id].seen.size === edits[id].n));
      const tail = (out + '\n' + err).split(/\r?\n/).filter(Boolean).slice(-6).join('\n');
      resolve({ code: code == null ? (signal ? 124 : 1) : code, timedOut: !!signal, applied, ran, unused, invalid, ms: Date.now() - t0, tail });
    });
  });
}

async function pool(items, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() { while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); } }
  await Promise.all(Array.from({ length: Math.min(par, items.length) }, worker));
  return out;
}

const USAGE = `Usage: node scripts/mutation.js [--only <id|text>[,<id|text>...]] [--par 4] [--json <out>]
       [--catalog <file>] [--timeout <s>] [--list]
Exit 0 only when every selected mutant is killed by every named check.`;
async function main() {
  const flagStop = require('./lib/cli-flags').checkFlags(args, { values: ['--only', '--par', '--json', '--catalog', '--timeout'], switches: ['--list'] }, USAGE);
  if (flagStop != null) return flagStop;
  const all = loadCatalog(catalogPath);
  const picks = only ? only.split(',').filter(Boolean) : null;
  const picked = picks ? all.filter(m => picks.some(o => m.id === o || m.id.includes(o))) : all;
  // Suite mutants without targeted checks are measured by mutation-standard.js.
  const sel = picked.filter(m => m.checks.length);
  if (picked.length > sel.length) console.log(`(${picked.length - sel.length} area-only mutants skipped: node scripts/mutation-standard.js measures them against their area's tests)`);
  if (args.includes('--list')) { for (const m of sel) console.log(m.id.padEnd(34), m.checks.map(c => (c.expect || 'fail') + ':' + c.cmd).join(' | ')); return 0; }
  if (!sel.length) { console.error('no mutant matches ' + only); return 2; }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutants-'));
  // Baselines: each distinct check once, without any mutant.
  const cmds = [...new Set(sel.flatMap(m => m.checks.map(c => c.cmd.trim())))];
  console.log(`mutation: ${sel.length} mutants, ${cmds.length} distinct checks, par ${par}`);
  const base = {};
  await pool(cmds, async (cmd) => { base[cmd] = await runCheck(cmd, null); console.log(`  baseline ${base[cmd].code === 0 ? 'pass' : 'FAIL(' + base[cmd].code + ')'}  ${cmd}  ${(base[cmd].ms / 1000).toFixed(0)}s`); });
  const jobs = [];
  for (const m of sel) {
    const f = path.join(tmp, m.id.replace(/[^a-z0-9_.-]/gi, '_') + '.json');
    fs.writeFileSync(f, JSON.stringify((m.edits || [{ file: m.file, find: m.find, replace: m.replace }]).map(e => ({ id: m.id, file: e.file, find: e.find, replace: e.replace }))));
    for (const c of m.checks) jobs.push({ m, c, f, cmd: c.cmd.trim(), expect: c.expect || 'fail' });
  }
  const results = await pool(jobs, async (j) => {
    const b = base[j.cmd];
    const baselineGives = b.code === 0 ? 'pass' : 'fail';
    if (baselineGives === j.expect) return { ...j, verdict: 'baseline', detail: `without the mutant the check already gives ${baselineGives}` };
    const r = await runCheck(j.cmd, j.f);
    let verdict, detail = '';
    if (r.invalid) { verdict = 'invalid'; detail = r.invalid; }
    else if (!r.ran.has(j.m.id)) { verdict = 'invalid'; detail = 'the check never loaded ' + (j.m.file || j.m.edits.map(e => e.file).join(', ')) + ' through the harness'; }
    else if (r.timedOut) { verdict = 'survived'; detail = 'timed out (no verdict)'; }
    else {
      const gives = r.code === 0 ? 'pass' : 'fail';
      verdict = gives === j.expect ? 'killed' : 'survived';
      detail = `exit ${r.code}`;
    }
    console.log(`  ${verdict.padEnd(8)} ${j.m.id}  <- ${j.expect}:${j.cmd}  ${(r.ms / 1000).toFixed(0)}s${verdict === 'killed' ? '' : '  ' + detail}`);
    return { ...j, verdict, detail, tail: verdict === 'killed' ? undefined : r.tail, ms: r.ms };
  });
  const byVerdict = {};
  for (const r of results) byVerdict[r.verdict] = (byVerdict[r.verdict] || 0) + 1;
  console.log('\nmutation summary:', JSON.stringify(byVerdict));
  for (const r of results.filter(x => x.verdict !== 'killed')) console.log(`  ${r.verdict}: ${r.m.id} <- ${r.cmd}: ${r.detail}${r.tail ? '\n    ' + r.tail.replace(/\n/g, '\n    ') : ''}`);
  if (jsonOut) {
    fs.writeFileSync(path.resolve(jsonOut), JSON.stringify({
      catalog: path.relative(ROOT, catalogPath).replace(/\\/g, '/'), node: process.version,
      baselines: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, { code: v.code, ms: v.ms }])),
      results: results.map(r => ({ id: r.m.id, check: r.cmd, expect: r.expect, verdict: r.verdict, detail: r.detail, ms: r.ms })),
    }, null, 1));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return results.every(r => r.verdict === 'killed') ? 0 : 1;
}

if (require.main === module) main().then(code => process.exit(code), e => { console.error(e); process.exit(2); });
module.exports = { loadCatalog, runCheck, pool, ROOT, PRELOAD };
