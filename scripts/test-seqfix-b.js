// test-seqfix-b.js — staged proof for sim-seqfix-b (prereg
// evidence/2026-12-06/sim-seqfix-b-prereg.md §6).
// Instrument proof: real game via the seqfix driver oneRun
// (full src/js list in index.html order minus DOM-only files
// via sim-harness, Math.random seeded before eval by the
// harness, Game.save never stubbed; risk-aware policy, full
// village with party — no staged solo fixture; the recorder
// is the surface, not a fight). 12d horizon, substrate pins
// set in-process exactly as the field legs.
// Proves: source pins (six live drivers carry the reset,
// historical sample does not); unit broken control
// (ROWSEQ_RESET=0 reset is a no-op, seq keeps climbing);
// staged order-invariance (seed B -> A -> B in one process,
// default: both B outputs byte-identical INCLUDING seq);
// staged broken control (ROWSEQ_RESET=0: A -> B shifts B's
// seq-min by exactly A's unique count, strip-seq identical).
// Run: node scripts/test-seqfix-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// Substrate pins (riskfall §3) before the driver/game load.
for (const k of ['VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2', 'FIGHTALLY2',
  'SENSEEXPED', 'SPEARGATE', 'BOWOPEN', 'TIERSTRIKE', 'PARTYSTART',
  'GEARACCESS', 'HOLDERLAUNCH']) process.env[k] = '1';
process.env.LEADSHIELD = '0';
process.env.FLEESTAY = 'narrow';
for (const k of ['STAYVOICE', 'STAYSEVERITY', 'STAYREPEAT', 'CORPSEGEAR',
  'GRANTVOICE', 'PRIZEORDER', 'GEARVOICE', 'SITVERB', 'COURT_ANSWER',
  'COUNTER_ANSWER', 'RISK_BLOCKED_FALLTHROUGH', 'ROWSEQ_RESET'])
  delete process.env[k];
process.env.DAYS = '12';
process.env.MODE = 'after';

const REPO = path.join(__dirname, '..');
const LIVE = ['riskfall', 'harnessfall', 'retryspam', 'narrowstay', 'corpseflip', 'seqfix'];

// (a) Source pins: live lineage carries reset + opt-out + call.
for (const name of LIVE) {
  const src = fs.readFileSync(path.join(REPO, 'scripts', name + '-field-driver-b.js'), 'utf8');
  ok(/function resetRowSeq\(\) \{ if \(process\.env\.ROWSEQ_RESET !== '0'\) rowSeq = 0; \}/.test(src),
    name + ' driver carries resetRowSeq with ROWSEQ_RESET=0 opt-out');
  ok(/async function oneRun\(seed\) \{\n  resetRowSeq\(\);/.test(src),
    name + ' driver resets at oneRun start');
}
// Scope pin: a historical frozen driver carries neither.
{
  const src = fs.readFileSync(path.join(REPO, 'scripts', 'stayrepeat-field-driver-b.js'), 'utf8');
  ok(!/ROWSEQ_RESET/.test(src) && !/resetRowSeq/.test(src),
    'historical stayrepeat driver untouched (frozen corpus scope)');
}

const driver = require('./seqfix-field-driver-b');
const { seqStats, identityInclSeq, trajectoryIdentity } = require('./analyze-seqfix-b');

// (b) Unit broken control + default, on the exported counter.
{
  delete process.env.ROWSEQ_RESET;
  driver.resetRowSeq();
  eq(driver.nextSeq(), 1, 'default: first seq after reset is 1');
  eq(driver.nextSeq(), 2, 'default: seq climbs within a seed');
  driver.resetRowSeq();
  eq(driver.nextSeq(), 1, 'default: reset restarts at 1 (per-seed determinism)');
  process.env.ROWSEQ_RESET = '0';
  driver.resetRowSeq();
  eq(driver.getRowSeq(), 1, 'broken control: ROWSEQ_RESET=0 reset is a no-op');
  eq(driver.nextSeq(), 2, 'broken control: seq keeps climbing across the seed boundary (pollution)');
  driver.resetRowSeq();
  eq(driver.nextSeq(), 3, 'broken control: second boundary still no reset');
  delete process.env.ROWSEQ_RESET;
  driver.resetRowSeq();
  eq(driver.getRowSeq(), 0, 'default restored: reset zeroes the counter');
}

(async function () {
  // (c) Staged order-invariance, default (reset ON): B -> A -> B
  // in ONE process. Both B outputs byte-identical including seq.
  delete process.env.ROWSEQ_RESET;
  const b1 = await driver.oneRun(8);
  const a1 = await driver.oneRun(7);
  const b2 = await driver.oneRun(8);
  const sb1 = seqStats(b1), sa1 = seqStats(a1), sb2 = seqStats(b2);
  ok(sb1.unique > 0 && sa1.unique > 0, 'staged seeds record seq rows (exposure)');
  eq(sb1.min, 1, 'default: seed B first in process seq-min 1');
  eq(sa1.min, 1, 'default: seed A second in process seq-min 1 (no pollution from B)');
  eq(sb2.min, 1, 'default: seed B third in process seq-min 1 (no pollution from A)');
  ok(sb1.fromOne && sa1.fromOne && sb2.fromOne, 'default: every seed seq union is 1..N contiguous');
  eq(sb1.unique, sb2.unique, 'default: seed B unique seq count stable across positions');
  ok(identityInclSeq(b1, b2),
    'default: seed B byte-identical INCLUDING seq, first vs third in process');
  eq((b1.instrumentErrors || []).length, 0, 'default: no instrument errors (B first)');
  eq((b2.instrumentErrors || []).length, 0, 'default: no instrument errors (B third)');
  console.log('  staged default: B uniq=' + sb1.unique + ' A uniq=' + sa1.unique +
    ' B-again uniq=' + sb2.unique + ' identity-incl-seq=' + identityInclSeq(b1, b2));

  // Staged broken control, ROWSEQ_RESET=0 (exact old): A -> B in
  // one process shifts B's seq-min by exactly A's unique count.
  process.env.ROWSEQ_RESET = '0';
  driver.resetRowSeq(); // no-op under opt-out; counter continues...
  // ...so zero it the only honest way: fresh expectation is
  // relative — record the counter, run A, then B must start at
  // counter + A.unique + 1.
  const counterBefore = driver.getRowSeq();
  const aOld = await driver.oneRun(7);
  const bOld = await driver.oneRun(8);
  const saOld = seqStats(aOld), sbOld = seqStats(bOld);
  eq(saOld.min, counterBefore + 1, 'broken control: A starts where the counter left off');
  eq(sbOld.min, counterBefore + saOld.unique + 1,
    'broken control: B seq-min shifted by exactly A unique count (pollution)');
  ok(sbOld.min > 1, 'broken control: B determinism FAILS under exact-old (min > 1)');
  ok(!sbOld.fromOne, 'broken control: B seq union is not 1..N under exact-old');
  ok(trajectoryIdentity(b1, bOld),
    'broken control: B trajectory strip-seq identical to default B (only numbering moved)');
  ok(!identityInclSeq(b1, bOld),
    'broken control: B byte-identity incl seq FAILS under exact-old (the riskfall defect)');
  delete process.env.ROWSEQ_RESET;
  console.log('  staged broken: counterBefore=' + counterBefore + ' A uniq=' + saOld.unique +
    ' B seq-min=' + sbOld.min + ' (expected ' + (counterBefore + saOld.unique + 1) + ')');

  console.log('test-seqfix-b ' + n + '/' + n);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
