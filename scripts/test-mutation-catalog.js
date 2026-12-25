#!/usr/bin/env node
// test-mutation-catalog.js (quick): the mutation catalog cannot rot, and the
// sim judge kills effects, not noise (docs/EVALUATION.md, Mutation standard;
// Steve 2026-12-15: "Tests mean nothing without mutation proof.").
// No game runs: every mutant in scripts/mutants.json must still apply
// exactly once at its call site, leave its file parseable, belong to a known
// area and name checks that exist. Then scripts/mutation-standard.js's paired
// goal judge is fed made-up matched runs: a clear effect is killed; a verdict
// flip inside the noise band survives; too few pairs never kill.
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m); } };

let out = '', code = 0;
try { out = execFileSync(process.execPath, ['scripts/mutation-standard.js', '--catalog-check'], { cwd: ROOT, encoding: 'utf8' }); }
catch (e) { code = e.status; out = String(e.stdout || '') + String(e.stderr || ''); }
if (code) console.log(out.trim());
ok(code === 0, 'every catalog mutant applies once, parses, has a known area and existing checks');

// Stylesheets are game source (src/css). A CSS mutant must still leave the
// stylesheet readable: the catalog refuses one that breaks a brace, and the
// in-memory loader stops it as INVALID (exit 97), never a kill.
const os = require('os'), fs = require('fs');
const { cssParseError } = require('./lib/mutant-fs.js');
ok(cssParseError('a { b: c; } /* { */ d { e: "}" }') === null && /unbalanced/.test(cssParseError('a { b: c; } }')) && /unclosed/.test(cssParseError('a { b: c;')) && /empty/.test(cssParseError('/* only */ ')),
  'a stylesheet parses with balanced braces (comments and strings aside); an extra }, an unclosed { or an empty sheet does not');
const css = 'src/css/playloop.css', cssSrc = fs.readFileSync(path.join(ROOT, css), 'utf8');
const firstRule = /\}\s*\n/.exec(cssSrc);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mutcat-'));
const bad = { id: 'css-brace-broken', area: 'conversation', why: 'control', file: css, find: cssSrc.slice(firstRule.index - 40, firstRule.index + 1), replace: cssSrc.slice(firstRule.index - 40, firstRule.index), checks: [{ cmd: 'scripts/test-mutation-catalog.js' }] };
const good = Object.assign({}, bad, { id: 'css-brace-kept', replace: bad.find.replace('}', ' }') });
const cat = path.join(tmpDir, 'mutants.json');
// The same for scripts and data: a .js mutant that breaks its file is refused.
const js = 'src/js/lifeseed.js', jsSrc = fs.readFileSync(path.join(ROOT, js), 'utf8'), jsTail = jsSrc.trimEnd().slice(-120);
const badJs = Object.assign({}, bad, { id: 'js-broken', file: js, find: jsTail, replace: jsTail + ' }' });
const goodJs = Object.assign({}, badJs, { id: 'js-kept', replace: jsTail + ' ;' });
fs.writeFileSync(cat, JSON.stringify({ mutants: [bad, good, badJs, goodJs] }));
let cOut = '';
try { cOut = execFileSync(process.execPath, ['scripts/mutation-standard.js', '--catalog-check', '--catalog', cat], { cwd: ROOT, encoding: 'utf8' }); }
catch (e) { cOut = String(e.stdout || '') + String(e.stderr || ''); }
ok(/css-brace-broken: src\/css\/playloop\.css no longer parses under the mutant/.test(cOut) && !/css-brace-kept: .*(no longer parses|not game source)/.test(cOut) && !/css-brace-broken: .*not game source/.test(cOut),
  'control: a CSS mutant that breaks a brace is refused by the catalog; one that keeps the braces is game source and accepted');
ok(/js-broken: src\/js\/lifeseed\.js no longer parses under the mutant/.test(cOut) && !/js-kept: .*(no longer parses|find )/.test(cOut) && !/js-broken: .*find /.test(cOut),
  'control: a JS mutant that breaks its file is refused by the catalog; one that keeps it whole is not');
// A file already broken without the mutant is not the mutant's doing, and the
// untouched file is compiled only when the mutated one fails.
const { mutantParseError } = require('./mutation-standard.js');
let reads = 0;
const orig = s => () => { reads++; return s; };
ok(/Unexpected/.test(mutantParseError('a.js', 'let a = 1; }', orig('let a = 1;')) || '') && reads === 1, 'a mutant that breaks a sound file is reported as the cause');
ok(mutantParseError('a.js', 'let a = 2; }', orig('let a = 1; }')) === null && reads === 2, 'a file already broken without the mutant is told apart: the mutant is not blamed');
ok(mutantParseError('a.json', '{"a":1', orig('{"a":1}')) !== null && mutantParseError('a.json', '{"a":1', orig('{"a":')) === null && reads === 4, 'the same holds for data files');
ok(mutantParseError('a.js', 'let a = 2;', orig('let a = 1;')) === null && reads === 4, 'a mutant that parses never needs the untouched file');
const mf = path.join(tmpDir, 'm.json');
fs.writeFileSync(mf, JSON.stringify(bad));
let invalid = 0;
try { execFileSync(process.execPath, ['-e', "require('fs').readFileSync(" + JSON.stringify(path.join(ROOT, css)) + ", 'utf8')"], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe', env: Object.assign({}, process.env, { SIM_MUTANT: mf, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(ROOT, 'scripts/lib/mutant-fs.js')) }) }); }
catch (e) { invalid = e.status; }
ok(invalid === 97, 'control: the loader stops a brace-breaking CSS mutant as INVALID (exit 97), never a kill');
fs.rmSync(tmpDir, { recursive: true, force: true });

const { pairedGoal } = require('./mutation-standard.js');
// run-length: met when the mean end day is within [80, 120].
const runs = (ends, seeds) => ends.map((d, i) => ({ job: { policy: 'capable', arm: 'none', seed: seeds[i], days: 200 }, over: true, day: d, days: 200 }));
const seeds = Array.from({ length: 16 }, (_, i) => 5001 + i);
const base = [100, 95, 110, 90, 105, 98, 102, 97, 101, 99, 108, 92, 96, 104, 100, 103];
// A clear effect: every Haven scatters about 50 days early.
const clear = pairedGoal('run-length', runs(base, seeds), runs(base.map(d => d - 50), seeds), 'fail', 'clear');
ok(clear.verdict === 'killed' && clear.perPolicy.capable.status === 'signal', 'a mutant that moves the measure far outside the noise band is killed');
// Noise: a borderline baseline (mean ~80.4) tips to ~79.9 when one seed moves.
const edge = [60, 100, 75, 95, 70, 90, 65, 85, 80, 100, 75, 95, 70, 90, 65, 72];
const noisy = edge.slice(); noisy[0] -= 8;
const n = pairedGoal('run-length', runs(edge, seeds), runs(noisy, seeds), 'fail', 'noise');
ok(n.perPolicy.capable.flip === true, 'the noise fixture does flip the verdict (met to not met)');
ok(n.verdict === 'survived' && n.perPolicy.capable.status === 'watch', 'a flip inside the noise band is not a kill');
// Too few matched pairs: never a kill, however large the change.
const few = pairedGoal('run-length', runs(base.slice(0, 6), seeds.slice(0, 6)), runs(base.slice(0, 6).map(d => d - 50), seeds.slice(0, 6)), 'fail', 'few');
ok(few.verdict === 'survived' && few.perPolicy.capable.status === 'insufficient', 'fewer than minimumPairs matched seeds is insufficient, not a kill');
// No flip: a real but harmless shift that keeps the goal met.
const kept = pairedGoal('run-length', runs(base, seeds), runs(base.map(d => d + 5), seeds), 'fail', 'kept');
ok(kept.verdict === 'survived', 'a mutant that leaves the verdict unchanged is not killed, even with a real shift');
// Positive control: a goal not met becomes met, outside the band.
const low = base.map(d => d - 50);
const pos = pairedGoal('run-length', runs(low, seeds), runs(base, seeds), 'pass', 'pos');
ok(pos.verdict === 'killed', 'a positive control that makes an unmet goal met, outside the band, is killed');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
