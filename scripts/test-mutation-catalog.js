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
