// test-flipdriver-b.js — proof for arm sim-flipdriver-b (retire the
// stale combined-flip drivers; prereg
// evidence/2026-12-06/sim-flipdriver-b-prereg.md, bars R1-R4).
// Broken control first: the dead FLEESTAY === '0' gate term the old
// drivers' FLEESTAY_PRESENT regex demands is absent from current
// src/js/fieldFights.js (substrate moved: CORPSEGEAR default ON
// opt-out =0, FLEESTAY default OFF opt-in =narrow/=1), so the old
// drivers refused even valid current-default env. Post-retirement:
// both drivers refuse immediately in every env shape (exit 2,
// RETIRED message naming the single-lever successors with exact
// legs), write nothing, and the repaired suites stay green at
// their flipproof counts (51/52).
// Run: node scripts/test-flipdriver-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const ok = (c, m) => { assert(c, m); n++; };
const ROOT = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// --- Broken control + substrate truth -------------------------------
const ff = read('src/js/fieldFights.js');
const vb = read('src/js/villager-build.js');
ok(!/process\.env\.FLEESTAY === '0'/.test(ff),
  'broken control: dead FLEESTAY === \'0\' gate term absent from fieldFights.js');
ok(/process\.env\.FLEESTAY === 'narrow'/.test(ff) &&
   /process\.env\.FLEESTAY === '1'/.test(ff),
  'substrate: FLEESTAY opt-in =narrow/=1 (default OFF settled)');
ok(/process\.env\.CORPSEGEAR === '0'/.test(vb) &&
   !/process\.env\.CORPSEGEAR === '1'/.test(vb),
  'substrate: CORPSEGEAR opt-out =0 only (default ON stands)');

const DRIVERS = [
  { file: 'scripts/flipconfirm-field-driver-b.js', tag: 'FLIPCONFIRM-B' },
  { file: 'scripts/fliprejudge-field-driver-b.js', tag: 'FLIPREJUDGE-B' }
];
for (const d of DRIVERS) {
  const src = read(d.file);
  ok(/process\\\.env\\\.FLEESTAY === '0'/.test(src),
    d.tag + ' broken control: historical FLEESTAY_PRESENT still demands dead term');
  const retireAt = src.indexOf('RETIRED (2026-12-06');
  const harnessAt = src.indexOf("require(path.join(REPO, 'scripts', 'sim-harness'))");
  ok(retireAt > 0 && harnessAt > retireAt,
    d.tag + ' retirement refusal sits before harness/policy load');
}

// --- Refusal matrix (R1: 2 drivers x 4 env shapes) ------------------
const substrate = { VETREENGAGE: '1', PARTYSIZE4: '1', FLEEREPAIR2: '1',
  FIGHTALLY2: '1', SENSEEXPED: '1', SPEARGATE: '1', BOWOPEN: '1',
  TIERSTRIKE: '1', PARTYSTART: '1', GEARACCESS: '1', HOLDERLAUNCH: '1',
  LEADSHIELD: '0', GRANTVOICE: '0', SEEDS: '123101', DAYS: '120',
  MODE: 'after', OUTDIR: 'perseed-flipdriver-probe' };
const SHAPES = [
  ['empty env', {}],
  ['valid current-default after env', substrate],
  ['before leg both opt-outs',
    Object.assign({}, substrate, { MODE: 'before', CORPSEGEAR: '0', FLEESTAY: '0' })],
  ['garbage MODE', Object.assign({}, substrate, { MODE: 'sideways' })]
];
let matrix = 0;
for (const d of DRIVERS) {
  for (const [label, env] of SHAPES) {
    let status = 0, err = '';
    try {
      execFileSync(process.execPath, [path.join(ROOT, d.file)],
        { stdio: 'pipe', env: Object.assign({ PATH: process.env.PATH }, env) });
    } catch (e) { status = e.status; err = String(e.stderr); }
    ok(status === 2, d.tag + ' ' + label + ': exit 2');
    ok(new RegExp(d.tag + ' RETIRED').test(err) && /concept-dead/.test(err),
      d.tag + ' ' + label + ': RETIRED + concept-dead reason');
    ok(/corpseflip-field-driver-b/.test(err) &&
       /narrowstay-field-driver-b/.test(err) &&
       /narrowflip-field-driver-b\.js is itself RETIRED/.test(err) &&
       !/historical/.test(err),
      d.tag + ' ' + label + ': live successors named, narrowflip retired (pointertruth re-pin)');
    ok(/CORPSEGEAR default ON/.test(err) && /FLEESTAY\s+default OFF/.test(err) &&
       /sim-drivertruth-b/.test(err),
      d.tag + ' ' + label + ': substrate truth + narrowflip retirement stated');
    matrix++;
  }
}
ok(matrix === 8, 'refusal matrix complete: 8/8 shapes');
ok(!fs.existsSync(path.join(ROOT, 'evidence', '2026-12-05', 'perseed-flipdriver-probe')),
  'no corpus dir written by any refused invocation');

// --- Successor leg pins (the pointers are truthful) -----------------
const corpse = read('scripts/corpseflip-field-driver-b.js');
ok(/MODE === 'before' && CORPSEGEAR_ENV !== '0'/.test(corpse) &&
   /MODE === 'after' && CORPSEGEAR_ENV !== null/.test(corpse) &&
   /FLEESTAY_ENV !== '0'/.test(corpse),
  'corpseflip successor legs: before CORPSEGEAR=0, after UNSET, FLEESTAY=0 pinned');
const narrowstay = read('scripts/narrowstay-field-driver-b.js');
ok(/MODE === 'before' && FLEESTAY_ENV !== '0'/.test(narrowstay) &&
   /MODE === 'after' && FLEESTAY_ENV !== 'narrow'/.test(narrowstay),
  'narrowstay successor legs: before FLEESTAY=0, after FLEESTAY=narrow');
const narrowflip = read('scripts/narrowflip-field-driver-b.js');
ok(/NARROWFLIP-B RETIRED/.test(narrowflip) &&
   /sim-drivertruth-b/.test(narrowflip) &&
   /c4237e24c/.test(narrowflip),
  'narrowflip itself RETIRED (drivertruth), not a successor (pointertruth re-pin)');

// --- Inherited suites green at flipproof counts (R2) ----------------
for (const [suite, count] of [['test-flipconfirm-b.js', 51],
                              ['test-fliprejudge-b.js', 52]]) {
  const out = execFileSync(process.execPath, [path.join(__dirname, suite)],
    { stdio: 'pipe', encoding: 'utf8' });
  const m = out.match(/(\d+) checks PASS/);
  ok(!!m && parseInt(m[1], 10) === count,
    suite + ' green at ' + count + ' checks (got ' + (m && m[1]) + ')');
}

console.log('test-flipdriver-b: ' + n + ' checks PASS');
