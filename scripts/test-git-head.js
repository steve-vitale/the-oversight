#!/usr/bin/env node
// test-git-head.js: the harness names the commit it ran on without starting
// git (scripts/lib/git-head.js), and names the same one git does: in a branch
// kept loose, packed, moved on after packing, detached, and in a worktree.
// PREPARED: a small repository of its own in the temp folder.
// Usage: node scripts/test-git-head.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const { headCommit } = require('./lib/git-head');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' :: ' + d : '')); } };
const env = Object.assign({}, process.env, { GIT_CONFIG_NOSYSTEM: '1' });
for (const k of Object.keys(env)) if (/^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR)$/.test(k)) delete env[k];
const git = (cwd, ...a) => cp.execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=none', ...a], { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'git-head-')), a = path.join(tmp, 'a'), b = path.join(tmp, 'b'), c = path.join(tmp, 'c');
const same = (dir, m) => { const want = git(dir, 'rev-parse', 'HEAD'), got = headCommit(dir); ok(got === want, m, got + ' for ' + want); return want; };
try {
  fs.mkdirSync(a); fs.mkdirSync(c);
  git(a, 'init', '-q'); git(a, 'commit', '-q', '--allow-empty', '-m', 'one');
  const one = same(a, 'a branch');
  git(a, 'pack-refs', '--all');
  same(a, 'a packed branch');
  git(a, 'commit', '-q', '--allow-empty', '-m', 'two');
  ok(same(a, 'a branch that moved on after it was packed') !== one, 'and that is a new commit');
  git(a, 'worktree', 'add', '-q', '-b', 'side/way', b, one);
  ok(same(b, 'a worktree on its own branch') === one, 'which is not the first checkout\'s commit');
  git(a, 'pack-refs', '--all');
  same(b, 'a worktree on a packed branch');
  git(b, 'checkout', '-q', '--detach');
  same(b, 'a worktree on no branch');
  ok(headCommit(c) === null, 'no repository: null, and git is asked', String(headCommit(c)));

  // The harness itself: the right commit, and no git started for it.
  const root = path.join(__dirname, '..');
  const r = cp.spawnSync(process.execPath, ['-e', `
    const cp = require('child_process'), real = cp.execSync; let n = 0;
    cp.execSync = function () { n++; return real.apply(this, arguments); };
    require('./scripts/sim-harness.js').loadGame({ seed: 7 }).then(o => { process.stdout.write('RESULT ' + JSON.stringify([o.manifest.commit, n])); process.exit(0); });`], { cwd: root, encoding: 'utf8' });
  const [commit, started] = JSON.parse(((r.stdout || '').match(/RESULT (.*)/) || [, '["none",-1]'])[1]);
  let want = null;
  try { want = cp.execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch (e) { console.log('  not a git checkout: the harness falls back to git, which has nothing to say'); }
  ok(commit === (want || 'unknown'), 'a loaded game\'s manifest names this checkout\'s commit', commit + ' for ' + want);
  if (want) ok(started === 0, 'without starting git', String(started));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
