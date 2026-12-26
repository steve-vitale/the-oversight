#!/usr/bin/env node
// scripts/check.js — the ONE command to run before every commit.
//
//   node scripts/check.js            # full: god-path checks + whole green list
//   node scripts/check.js --quick    # fast loop: god-path checks + `quick` tests
//   node scripts/check.js --only foodpower   # anything whose path contains it
//   node scripts/check.js --jobs 4   # parallelism (default: min(cpus, 8))
//
// What runs, in order:
//   1. scripts/godpath/validate.js   (data contract, <1s)
//   2. scripts/godpath/ladder.js     (runtime contract, ~1s)
//   3. scripts/godpath/test-*.js     (your proof tests for god-path work)
//   4. scripts/green-list.txt        (tests that passed on 2026-10-14 and
//                                     must KEEP passing — regression net)
//   + check-wired on src/js/godpath.js (warning only)
//
// Exit 1 if anything in 1–4 fails. A test "fails" if it exits non-zero or
// times out. Output: a failure is named as it happens; the tail of its log
// comes at the end. A test listed more than once runs once. `--list` names
// what would run and runs nothing.
//
// Green list policy (see AGENTS.md): if a green-list test breaks because the
// DESIGN changed on purpose, update or delete that test in the same commit
// and say so in the message. Never "fix" it by loosening the assertion to
// pass. If it breaks for a reason you can't fix quickly and it's not
// critical, move it to scripts/green-list-quarantine.txt with a one-line
// reason — that's allowed (iteration speed > perfection), silent breakage
// is not.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const val = (f, d) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : d; };
const QUICK = flag('--quick');
const ONLY = val('--only', null);
const JOBS = Number(val('--jobs', Math.min(os.cpus().length, 8)));
const TIMEOUT_MS = Number(val('--timeout', 120)) * 1000;
// `slow` in the green list: a long sim proof gets this long instead, so it
// passes or fails on what it checks. Every other test keeps TIMEOUT_MS.
const SLOW_TIMEOUT_MS = Math.max(TIMEOUT_MS, 900 * 1000);
// `limit:600` in the green list gives one test that many seconds, in quick and in
// full; the time it was measured at stands beside it. It never shortens a limit.
function limitOf(job) {
  const own = job.tags.map(t => /^limit:(\d+)$/.exec(t)).filter(Boolean).map(m => m[1] * 1000);
  return Math.max(job.tags.includes('slow') ? SLOW_TIMEOUT_MS : TIMEOUT_MS, ...own);
}

function readList(rel) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').split('\n')
    .map(l => l.replace(/#.*/, '').trim()).filter(Boolean)
    .map(l => { const [file, ...tags] = l.split(/\s+/); return { file, tags }; });
}

const godpathTests = fs.existsSync(path.join(ROOT, 'scripts/godpath'))
  ? fs.readdirSync(path.join(ROOT, 'scripts/godpath')).filter(f => /^test-.*\.js$/.test(f)).sort()
    .map(f => ({ file: 'scripts/godpath/' + f, tags: ['quick'] }))
  : [];
const quarantined = new Set(readList('scripts/green-list-quarantine.txt').map(t => t.file));
let jobs = [
  { file: 'scripts/godpath/validate.js', tags: ['quick'] },
  { file: 'scripts/godpath/ladder.js', tags: ['quick'] },
  ...godpathTests,
  ...readList('scripts/green-list.txt').filter(t => !quarantined.has(t.file)),
];
// One run each (w16 2026-12-24). Every scripts/godpath test is in quick without
// being listed, and 92 of them were listed as well, so quick ran them twice.
// A file named more than once runs once, with all its tags. A line that says
// `slow` and not `quick` takes a godpath test out of quick, into the full run.
const byFile = new Map();
for (const j of jobs) {
  const had = byFile.get(j.file);
  if (!had) byFile.set(j.file, { file: j.file, tags: j.tags.slice() });
  else if (j.tags.includes('slow') && !j.tags.includes('quick')) had.tags = had.tags.filter(t => t !== 'quick').concat(j.tags);
  else had.tags = [...new Set(had.tags.concat(j.tags))];
}
const named = jobs.filter(j => (!QUICK || j.tags.includes('quick')) && (!ONLY || j.file.includes(ONLY))).map(j => j.file);
const dropped = named.length - new Set(named).size;
jobs = [...byFile.values()];
if (QUICK) jobs = jobs.filter(j => j.tags.includes('quick'));
if (ONLY) jobs = jobs.filter(j => j.file.includes(ONLY));
const missing = jobs.filter(j => !fs.existsSync(path.join(ROOT, j.file)));
jobs = jobs.filter(j => fs.existsSync(path.join(ROOT, j.file)));

function run(job) {
  return new Promise(resolve => {
    const t0 = Date.now();
    let out = '';
    const limit = limitOf(job);
    const child = spawn(process.execPath, [job.file], { cwd: ROOT, env: process.env });
    child.stdout.on('data', d => { out += d; if (out.length > 200000) out = out.slice(-100000); });
    child.stderr.on('data', d => { out += d; if (out.length > 200000) out = out.slice(-100000); });
    const timer = setTimeout(() => { out += `\n[check.js] TIMEOUT after ${limit / 1000}s`; child.kill('SIGKILL'); }, limit);
    child.on('close', code => {
      clearTimeout(timer);
      resolve({ job, code, ms: Date.now() - t0, out });
    });
  });
}

// A test stopped at its time limit has no exit code: say that it ran out of time.
const how = (r) => r.code === null ? 'exit null: stopped, out of time' : 'exit ' + r.code;

(async () => {
  const t0 = Date.now();
  // --list: name what would run, run nothing.
  if (flag('--list')) { for (const j of jobs) console.log(j.file + (j.tags.length ? ' ' + j.tags.join(' ') : '')); return; }
  console.log(`check.js: ${jobs.length} scripts, ${JOBS} parallel${QUICK ? ' (quick)' : ''}${ONLY ? ` (only "${ONLY}")` : ''}`);
  if (dropped) console.log(`  ${dropped} listed twice, run once`);
  for (const m of missing) console.log(`  WARN listed but missing: ${m.file}`);
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, JOBS) }, async () => {
    while (next < jobs.length) {
      const j = jobs[next++];
      const r = await run(j);
      results.push(r);
      // A failure is named as it happens; what it printed comes at the end.
      process.stdout.write(r.code === 0 ? '.' : `F\n  failed: ${j.file} (${how(r)}, ${(r.ms / 1000).toFixed(1)}s), ${results.length} of ${jobs.length} done\n`);
    }
  }));
  process.stdout.write('\n');

  const failed = results.filter(r => r.code !== 0);
  for (const r of failed) {
    const tail = r.out.trim().split('\n').slice(-12).map(l => '      ' + l.slice(0, 200)).join('\n');
    console.log(`\n  FAIL ${r.job.file} (${how(r)}, ${(r.ms / 1000).toFixed(1)}s)\n${tail}`);
  }
  const slow = results.filter(r => r.ms > 30000).sort((a, b) => b.ms - a.ms).slice(0, 3);
  if (slow.length) console.log('\n  slowest: ' + slow.map(r => `${r.job.file} ${(r.ms / 1000).toFixed(0)}s`).join(', '));

  // Wiring warning for the god-path module (never fails the run).
  const gp = path.join(ROOT, 'src/js/godpath.js');
  if (fs.existsSync(gp) && !ONLY) {
    const w = spawnSync(process.execPath, ['scripts/check-wired.js', 'src/js/godpath.js'], { cwd: ROOT, encoding: 'utf8' });
    const lines = (w.stdout || '').split('\n').filter(l => /UNWIRED/.test(l));
    if (lines.length) console.log('\n  WARN functions in src/js/godpath.js with no caller (wire them or mark `// wired-exempt: why`):\n' + lines.join('\n'));
  }

  console.log(`\ncheck.js: ${results.length - failed.length} passed, ${failed.length} failed in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  process.exitCode = failed.length ? 1 : 0;
})();
