// test-fleestay2-b.js — proof for arm sim-fleestay2-b (prereg
// evidence/2026-12-05/sim-fleestay2-b-prereg.md §6).
// Conversion definition on staged fixtures (eligible-row
// classification + exclusions, share/count arithmetic, bar fixtures
// via analyzer selftest), driver refusal spot check, and the landed
// staged proof test-fleestay-b.js run unmodified beside it
// (encounter-gear geared party fires/voiced/counters; un-geared,
// wave-3, non-expedition, solo inert; FLEESTAY OFF/unset/off-after-on
// byte-identical — the scope audit + OFF identity for this arm,
// whose lever code is unchanged).
// Run: node scripts/test-fleestay2-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const { extraDir, judge, judgePilot, shareDeltaPp } = require('./analyze-fleestay2-b');

// ---- staged conversion fixtures via extraDir on synthetic corpus ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fleestay2-proof-'));
const row = (wave, origin, outcome, eligibleRow, fires) => ({
  wave, origin, outcome, rounds: 5, day: 60, vid: 'v1', mid: 'audit',
  fleeStay: { on: fires > 0, checks: 3, shapeChecks: 2, hopelessShapeChecks: 1,
    eligibleChecks: eligibleRow ? 1 : 0, fires: fires || 0, eligibleRow: !!eligibleRow,
    firstEligible: null },
  stayLines: fires > 0 ? ['x (Stay decision)'] : [],
});
function seedFile(seed, rows) {
  fs.writeFileSync(path.join(tmp, 'fleestay2-b-s' + seed + '-field.json'),
    JSON.stringify({ seed, allFights: rows, w4dmgFights: [], v4encounters: [] }));
}
seedFile(119001, [
  row(4, 'expedition', 'vKill', true, 2),   // eligible kill
  row(5, 'expedition', 'vFlee', true, 1),   // eligible flee
  row(4, 'expedition', 'vKill', false, 0),  // not eligible: excluded
  row(3, 'expedition', 'vKill', true, 0),   // wave<4: excluded
  row(4, 'wild', 'vKill', true, 0),         // non-expedition: excluded
]);
seedFile(119002, [
  row(4, 'expedition', 'vDie', true, 1),    // eligible death
  row(4, 'expedition', 'vKill', true, 3),   // eligible kill, 2nd seed
]);
const extra = extraDir(tmp, [119001, 119002]);
eq(extra.conversion.eligibleRows, 4, 'eligible rows: only exp w4+ eligibleRow');
eq(extra.conversion.vKill, 2, 'eligible vKill count');
eq(extra.conversion.vFlee, 1, 'eligible vFlee count');
eq(extra.conversion.vDie, 1, 'eligible vDie count');
eq(extra.conversion.other, 0, 'eligible other count');
eq(extra.conversion.share, 0.5, 'conversion share = vKill/eligibleRows');
eq(extra.conversion.killSeeds.length, 2, 'eligible kill seeds spread');
eq(extra.scopes.expW4.eligibleRows, 4, 'scope eligibleRows agrees with conversion');
eq(extra.scopes.waveLt4.eligibleRows, 1, 'wave<4 denominator counted, not priced');
eq(extra.scopes.nonExpW4.eligibleRows, 1, 'non-expedition denominator counted, not priced');
eq(extra.eligibleRowList.length, 4, 'eligible row list length');
ok(extra.eligibleRowList.every(r => r.wave >= 4), 'eligible list wave>=4 only');
fs.rmSync(tmp, { recursive: true, force: true });

// share arithmetic incl. null pool
eq(shareDeltaPp({ conversion: { share: 0.25 } }, { conversion: { share: 0.5625 } }), 31.25,
  'share delta pp arithmetic (fleestay pooled shape)');
eq(shareDeltaPp({ conversion: { share: null } }, { conversion: { share: 0.5 } }), null,
  'share delta null when pool empty');

// analyzer bar fixtures (each bar pass/fail in isolation)
execFileSync(process.execPath, [path.join(__dirname, 'analyze-fleestay2-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++; // selftest exit 0 (23 checks inside, reported separately)

// ---- driver refusal spot check: no substrate env => loud STOP, no corpus ----
let refused = false;
try {
  execFileSync(process.execPath, [path.join(__dirname, 'fleestay2-field-driver-b.js')],
    { stdio: 'pipe', env: { PATH: process.env.PATH } });
} catch (e) {
  refused = e.status === 2 && /FLEESTAY2-B STOP/.test(String(e.stderr));
}
ok(refused, 'driver refuses without substrate env (exit 2, FLEESTAY2-B STOP)');

// ---- inherited staged proof: scope audit + OFF byte-identical ----
const out = execFileSync(process.execPath, [path.join(__dirname, 'test-fleestay-b.js')],
  { stdio: 'pipe', timeout: 600000 }).toString();
const m = /test-fleestay-b: (\d+) checks PASS/.exec(out);
ok(!!m, 'inherited test-fleestay-b.js PASS line present');
console.log('  (inherited staged proof: ' + (m ? m[1] : '?') + ' checks PASS — ' +
  'geared-party fires/voiced/counters, inert legs, OFF byte-identical)');
console.log('test-fleestay2-b: ' + n + ' checks PASS (+ analyzer selftest 23, inherited ' +
  (m ? m[1] : '?') + ')');
