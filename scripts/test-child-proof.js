'use strict';
const assert = require('assert/strict');
const childProof = require('./lib/child-proof');
const good = { status: 0, signal: null, stdout: 'PASS actual effect\ntest-example: 33 passed, 0 failed\n' };
assert(childProof(good, 'test-example'));
assert(childProof({ ...good, stdout: 'test-example: 35 passed, 0 failed\n' }, 'test-example'));
for (const bad of [
  { status: 1 }, { status: null }, { signal: 'SIGTERM' }, { error: Error('timeout') },
  { stdout: '' }, { stdout: 'test-other: 33 passed, 0 failed' },
  { stdout: 'test-example: 0 passed, 0 failed' },
  { stdout: 'test-example: 33 passed, 1 failed' },
  { stdout: good.stdout + 'FATAL after summary' }
]) assert.equal(childProof({ ...good, ...bad }, 'test-example'), false, JSON.stringify(bad));
console.log('child-proof: accepts changed coverage; rejects failed, interrupted, empty, wrong and incomplete child results');
