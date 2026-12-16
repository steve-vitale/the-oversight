#!/usr/bin/env node
// Fixture for scripts/test-mutation-harness.js: a check that loads game data
// the old way, with its own fs.readFileSync and no harness (half the green
// list does this). The mutant fs layer must still reach it.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/gardening.json'), 'utf8'));
const src = fs.readFileSync(path.join(ROOT, 'src/js/gardenCultivation.js'));
const ok = data.capacityByTier[0] === 2 && /\n\s+gardenCapacity\(\) \{/.test(src.toString('utf8'));
console.log(ok ? 'fixture ok' : 'fixture FAIL');
process.exit(ok ? 0 : 1);
