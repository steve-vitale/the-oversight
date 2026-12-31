#!/usr/bin/env node
// test-mutation-harness.js: the mutation tool itself tells killed from
// survived from invalid (Steve 2026-12-15: "Tests mean nothing without
// mutation proof."). Runs scripts/mutation.js on a made-up catalog against
// scripts/fixtures/mutation-check.js, which asserts gardening.json's first
// bed capacity and that gardenCapacity exists.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mut-test-'));
const check = 'scripts/fixtures/mutation-check.js';
const catalog = [
  { id: 'data-cap', why: 'first Haven tier gets 3 beds', file: 'src/data/gardening.json', find: '"capacityByTier": [2,', replace: '"capacityByTier": [3,', checks: [{ cmd: check }] },
  { id: 'js-gone', why: 'gardenCapacity is renamed away', file: 'src/js/gardenCultivation.js', find: '    gardenCapacity() {', replace: '    gardenCapacityX() {', checks: [{ cmd: check }] },
  { id: 'blind', why: 'a comment the check cannot see', file: 'src/js/gardenCultivation.js', find: "  'use strict';", replace: "  'use strict'; /* blind */", checks: [{ cmd: check }] },
  { id: 'nowhere', why: 'find text that does not exist', file: 'src/js/gardenCultivation.js', find: 'NO SUCH TEXT', replace: 'x', checks: [{ cmd: check }] },
  { id: 'twice', why: 'find text that occurs more than once', file: 'src/js/gardenCultivation.js', find: 'this.say(', replace: 'this.say2(', checks: [{ cmd: check }] },
  { id: 'unloaded', why: 'a file the harness never loads', file: 'src/js/app.js', find: "'use strict';", replace: "'use strict';", checks: [{ cmd: check }] },
  { id: 'multiline', why: 'a find of two lines, written with \\n, on a checkout of either line ending', file: 'src/js/gardenCultivation.js', find: '    gardenCapacity() {\n      // a foreign fire has no Haven buildings', replace: '    gardenCapacityX() {\n      // a foreign fire has no Haven buildings', checks: [{ cmd: check }] },
  { id: 'syntax', why: 'a mutant that stops its file loading', file: 'src/js/gardenCultivation.js', find: '    gardenCapacity() {', replace: '    gardenCapacity() {{{', checks: [{ cmd: check }] },
  { id: 'half', why: 'two edits, the second in a file never loaded', edits: [{ file: 'src/data/gardening.json', find: '"capacityByTier": [2,', replace: '"capacityByTier": [3,' }, { file: 'src/js/app.js', find: "'use strict';", replace: "'use strict';" }], checks: [{ cmd: check }] },
  { id: 'eval-data', why: 'a test that reads src/data with its own fs call, no harness', file: 'src/data/gardening.json', find: '"capacityByTier": [2,', replace: '"capacityByTier": [3,', checks: [{ cmd: 'scripts/fixtures/mutation-check-eval.js' }] },
  { id: 'eval-js-buffer', why: 'a test that reads src/js as a Buffer, no harness', file: 'src/js/gardenCultivation.js', find: '    gardenCapacity() {', replace: '    gardenCapacityX() {', checks: [{ cmd: 'scripts/fixtures/mutation-check-eval.js' }] },
  { id: 'child', why: 'a test that loads the game in a child node process', file: 'src/data/gardening.json', find: '"capacityByTier": [2,', replace: '"capacityByTier": [3,', checks: [{ cmd: 'scripts/fixtures/mutation-check-child.js' }] },
  { id: 'eval-syntax', why: 'a no-harness test, mutant breaks its file parsing', file: 'src/js/gardenCultivation.js', find: '    gardenCapacity() {', replace: '    gardenCapacity() {{{', checks: [{ cmd: 'scripts/fixtures/mutation-check-eval.js' }] },
  { id: 'positive', why: 'expect pass: the check already passes without the mutant, so it proves nothing', file: 'src/data/gardening.json', find: '"capacityByTier": [2,', replace: '"capacityByTier": [2,', checks: [{ cmd: check, expect: 'pass' }] },
];
const cat = path.join(tmp, 'catalog.json'), out = path.join(tmp, 'out.json');
fs.writeFileSync(cat, JSON.stringify(catalog));
let code = 0;
try { execFileSync(process.execPath, ['scripts/mutation.js', '--catalog', cat, '--json', out, '--par', '4'], { cwd: ROOT, stdio: 'pipe' }); }
catch (e) { code = e.status; }
const res = JSON.parse(fs.readFileSync(out, 'utf8')).results;
const v = id => (res.find(r => r.id === id) || {}).verdict;
ok(fs.readFileSync(path.join(ROOT, 'src/data/gardening.json'), 'utf8').includes('"capacityByTier": [2,'), 'src on disk is untouched');
ok(v('data-cap') === 'killed', 'a data-file mutant the check sees is killed');
ok(v('js-gone') === 'killed', 'a source mutant the check sees is killed');
ok(v('blind') === 'survived', 'a mutant the check cannot see survives');
ok(v('nowhere') === 'invalid', 'a mutant whose text is missing is invalid, not killed');
ok(v('twice') === 'invalid', 'a mutant whose text is ambiguous is invalid, not killed');
ok(v('unloaded') === 'invalid', 'a mutant in a file the check never loads is invalid, not killed');
ok(v('multiline') === 'killed', 'a multi-line mutant applies whatever the file\'s line endings');
ok(v('syntax') === 'invalid', 'a mutant that breaks its file\'s syntax is invalid, not killed');
ok(v('half') === 'invalid', 'a two-edit mutant with one edit never applied is invalid, though the other edit alone is seen');
ok(v('eval-data') === 'killed', 'a data mutant reaches a test that reads src itself, without the harness');
ok(v('eval-js-buffer') === 'killed', 'a source mutant reaches a test that reads src as a Buffer');
ok(v('child') === 'killed', 'a mutant reaches a game loaded in a child process; the parent\'s unused marker does not void it');
ok(v('eval-syntax') === 'invalid', 'outside the harness too, a mutant that stops its file parsing is invalid, not killed');
ok(v('positive') === 'baseline', 'a positive control the check already satisfies proves nothing');
ok(code === 1, 'the run fails while anything survived or was invalid');
// A catalog of only killed mutants passes.
fs.writeFileSync(cat, JSON.stringify(catalog.slice(0, 2)));
let code2 = 0;
try { execFileSync(process.execPath, ['scripts/mutation.js', '--catalog', cat, '--par', '2'], { cwd: ROOT, stdio: 'pipe' }); } catch (e) { code2 = e.status; }
ok(code2 === 0, 'the run passes when every mutant is killed');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
