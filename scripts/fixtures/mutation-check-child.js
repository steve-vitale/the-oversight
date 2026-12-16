#!/usr/bin/env node
// Fixture for scripts/test-mutation-harness.js: a check that never reads src
// itself and runs the real check in a child node process whose output it
// captures and never prints (as test-time-save-failures.js does). The parent
// reports the mutant unused; the child applies it; its marker reaches
// mutation.js through SIM_MUTANT_LOG, so the mutant still counts as run.
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, 'mutation-check-eval.js')], { encoding: 'utf8' });
process.exit(r.status == null ? 1 : r.status);
