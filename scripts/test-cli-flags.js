#!/usr/bin/env node
// test-cli-flags.js (w9 2026-12-24): `node scripts/mutation.js --help` read
// --help as nothing and started the whole mutant catalog; goals-eval.js had
// the same trap. Now --help prints usage and exits 0, and an unknown flag or
// a value flag with no value prints usage and exits 2, before any run.
// Safe by construction: every call also names a catalog that does not exist
// or a goal that does not exist, so a broken flag check fails at once (with
// that error) instead of starting real runs.
// Usage: node scripts/test-cli-flags.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const run = (tool, args) => {
  const r = spawnSync(process.execPath, [path.join(__dirname, tool), ...args], { encoding: 'utf8', timeout: 60000 });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
};
const NOCAT = ['--catalog', path.join(__dirname, 'no-such-catalog-for-cli-test.json')];
const NOGOAL = ['--goal', 'no-such-goal-for-cli-test'];

let r = run('mutation.js', ['--help', ...NOCAT]);
ok('mutation.js --help prints usage and exits 0', r.code === 0 && /^Usage: node scripts\/mutation\.js/.test(r.out), JSON.stringify(r).slice(0, 300));
r = run('mutation.js', ['--bogus', ...NOCAT]);
ok('mutation.js with an unknown flag says so, prints usage, exits 2', r.code === 2 && /unknown option --bogus/.test(r.err) && /Usage:/.test(r.err), JSON.stringify(r).slice(0, 300));
r = run('mutation.js', ['--only', ...NOCAT]);
ok('mutation.js with a value flag and no value exits 2', r.code === 2 && /--only needs a value/.test(r.err), JSON.stringify(r).slice(0, 300));
r = run('mutation.js', [...NOCAT]);
ok('control: known flags go on to the run (here: the missing catalog)', r.code !== 0 && /no-such-catalog-for-cli-test/.test(r.err + r.out), JSON.stringify(r).slice(0, 300));
r = run('mutation.js', ['--list', '--only', 'playloop-fall-hunt-ignored']);
ok('control: --list --only still lists the mutant', r.code === 0 && /playloop-fall-hunt-ignored/.test(r.out), JSON.stringify(r).slice(0, 300));

r = run('goals-eval.js', ['--help', ...NOGOAL]);
ok('goals-eval.js --help prints usage and exits 0', r.code === 0 && /^Usage:\s+node scripts\/goals-eval\.js/.test(r.out), JSON.stringify(r).slice(0, 300));
r = run('goals-eval.js', ['--nope', ...NOGOAL]);
ok('goals-eval.js with an unknown flag says so, prints usage, exits 2', r.code === 2 && /unknown option --nope/.test(r.err) && /Usage:/.test(r.err), JSON.stringify(r).slice(0, 300));
r = run('goals-eval.js', [...NOGOAL, '--n']);
ok('goals-eval.js with a value flag and no value exits 2', r.code === 2 && /--n needs a value/.test(r.err), JSON.stringify(r).slice(0, 300));
r = run('goals-eval.js', [...NOGOAL, '--strict', '--n', '2']);
ok('control: known flags go on to the run (here: the missing goal)', r.code === 2 && /no goal no-such-goal-for-cli-test/.test(r.err), JSON.stringify(r).slice(0, 300));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
