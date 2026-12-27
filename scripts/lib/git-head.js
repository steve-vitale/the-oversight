'use strict';
// headCommit(root): the commit a checkout is on, read from git's own files, so
// that a game load does not start a git process to name it. Knows a plain
// checkout and a worktree (.git is a file naming its folder; branches live in
// the shared one), a branch kept loose or packed, and a detached HEAD.
// Anything else gives null, and the caller asks git (sim-harness.js gitCommit).
const fs = require('fs');
const path = require('path');
const SHA = /^[0-9a-f]{40}([0-9a-f]{24})?$/;

const read = f => {
  try { return fs.readFileSync(f, 'utf8').trim(); }
  catch (e) { if (e.code === 'ENOENT' || e.code === 'ENOTDIR' || e.code === 'EISDIR') return null; throw e; }
};

function headCommit(root) {
  let dir = path.join(root, '.git');
  const link = /^gitdir: (.+)$/.exec(read(dir) || '');
  if (link) dir = path.resolve(root, link[1]);
  const head = read(path.join(dir, 'HEAD'));
  if (!head) return null;
  if (SHA.test(head)) return head;
  const ref = (/^ref: (refs\/.+)$/.exec(head) || [])[1];
  if (!ref) return null;
  const common = read(path.join(dir, 'commondir')), shared = common ? path.resolve(dir, common) : dir;
  const loose = read(path.join(shared, ref));
  if (loose) return SHA.test(loose) ? loose : null;
  for (const line of (read(path.join(shared, 'packed-refs')) || '').split('\n')) {
    const [sha, name] = line.trim().split(' ');
    if (name === ref && SHA.test(sha)) return sha;
  }
  return null;
}
module.exports = { headCommit };
