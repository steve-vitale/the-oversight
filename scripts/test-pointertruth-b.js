// test-pointertruth-b.js — proof for sim-pointertruth-b (prereg
// evidence/2026-12-06/sim-pointertruth-b-prereg.md, bars R1-R4):
// flipconfirm/fliprejudge RETIRED messages no longer point at
// narrowflip as a successor/historical route (narrowflip itself
// was RETIRED by sim-drivertruth-b, exit 2 every env); they name
// that retirement and point only at live successors corpseflip +
// narrowstay with exact legs. Refusal unchanged: exit 2 every
// env, zero corpus. Broken control first: the OLD pointer text
// fails the new assertions.
// Run: node scripts/test-pointertruth-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };
const ROOT = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// Pointer-truth predicate shared by broken control + matrix.
function pointerTruthful(err) {
  return /corpseflip-field-driver-b/.test(err) &&
    /narrowstay-field-driver-b/.test(err) &&
    /narrowflip-field-driver-b\.js is itself RETIRED/.test(err) &&
    /sim-drivertruth-b/.test(err) &&
    /refuses exit 2 in every env/.test(err) &&
    !/historical/.test(err) &&
    /CORPSEGEAR default ON/.test(err) &&
    /FLEESTAY\s+default OFF/.test(err);
}
// Broken control: pre-fix message (narrowflip as historical route).
const OLD = [
  '  scripts/narrowflip-field-driver-b.js (historical',
  '    default-narrow pricing): MODE=before FLEESTAY=0;',
  '    MODE=after FLEESTAY UNSET only on flip build c4237e24c',
  '    (reverted -- unset alone no longer flips).',
  '  scripts/corpseflip-field-driver-b.js scripts/narrowstay-field-driver-b.js',
  'CORPSEGEAR default ON FLEESTAY default OFF'
].join('\n');
ok(!pointerTruthful(OLD),
  'broken control: old narrowflip historical-route pointer fails new assertions');
ok(!pointerTruthful(OLD.replace('historical', 'successor')),
  'broken control: deliberately wrong successor pointer also fails');

// R1: stale-pointer count 0 in header+message source of both drivers.
const DRIVERS = [
  { file: 'scripts/flipconfirm-field-driver-b.js', tag: 'FLIPCONFIRM-B' },
  { file: 'scripts/fliprejudge-field-driver-b.js', tag: 'FLIPREJUDGE-B' }
];
for (const d of DRIVERS) {
  const src = read(d.file);
  const banner = src.slice(0, src.indexOf("'use strict';"));
  ok(!/historical\s*\n?\/\/\s*default-narrow|\(historical/.test(banner),
    d.tag + ' R1: no historical-route narrowflip pointer in banner');
  ok(/narrowflip-field-driver-b\.js, was itself RETIRED/.test(banner) &&
     /sim-drivertruth-b/.test(banner) && /sim-pointertruth-b/.test(banner),
    d.tag + ' R1: header names narrowflip retirement + this correction');
  const retireAt = src.indexOf('RETIRED (2026-12-06');
  const harnessAt = src.indexOf("require(path.join(REPO, 'scripts', 'sim-harness'))");
  ok(retireAt > 0 && harnessAt > retireAt,
    d.tag + ' R4: refusal banner before harness/policy load');
}

// Successor legs verified in successor sources (identifiers exact).
const corpse = read('scripts/corpseflip-field-driver-b.js');
ok(/MODE === 'before' && CORPSEGEAR_ENV !== '0'/.test(corpse) &&
   /MODE === 'after' && CORPSEGEAR_ENV !== null/.test(corpse) &&
   /FLEESTAY_ENV !== '0'/.test(corpse),
  'corpseflip live legs: before CORPSEGEAR=0, after UNSET, FLEESTAY=0');
const narrowstay = read('scripts/narrowstay-field-driver-b.js');
ok(/MODE === 'before' && FLEESTAY_ENV !== '0'/.test(narrowstay) &&
   /MODE === 'after' && FLEESTAY_ENV !== 'narrow'/.test(narrowstay) &&
   /STAYVOICE/.test(narrowstay) && /GRANTVOICE/.test(narrowstay) &&
   /GEARVOICE/.test(narrowstay),
  'narrowstay live legs: before FLEESTAY=0, after =narrow, voice guards');
const narrowflip = read('scripts/narrowflip-field-driver-b.js');
ok(/NARROWFLIP-B RETIRED/.test(narrowflip) && /process\.exit\(2\)/.test(narrowflip),
  'narrowflip itself retired exit 2 (drivertruth) — pointer target is dead');

// R2: refusal matrix 2 drivers x 4 env shapes, zero corpus.
const substrate = { VETREENGAGE: '1', PARTYSIZE4: '1', FLEEREPAIR2: '1',
  FIGHTALLY2: '1', SENSEEXPED: '1', SPEARGATE: '1', BOWOPEN: '1',
  TIERSTRIKE: '1', PARTYSTART: '1', GEARACCESS: '1', HOLDERLAUNCH: '1',
  LEADSHIELD: '0', SEEDS: '166101', DAYS: '120', MODE: 'after',
  OUTDIR: 'perseed-pointertruth-probe' };
const SHAPES = [
  ['empty env', {}],
  ['valid current-default after', substrate],
  ['before both opt-outs',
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
    ok(new RegExp(d.tag + ' RETIRED').test(err) && pointerTruthful(err),
      d.tag + ' ' + label + ': RETIRED + truthful pointers + substrate truth');
    matrix++;
  }
}
ok(matrix === 8, 'R2 refusal matrix complete: 8/8');
ok(!fs.existsSync(path.join(ROOT, 'evidence', '2026-12-05', 'perseed-pointertruth-probe')) &&
   !fs.existsSync(path.join(ROOT, 'evidence', '2026-12-06', 'perseed-pointertruth-probe')),
  'R2 zero corpus files written by any refused invocation');

// R3: inherited suites green at unchanged counts.
for (const [suite, count] of [['test-flipconfirm-b.js', 51],
                              ['test-fliprejudge-b.js', 52],
                              ['test-flipdriver-b.js', 46]]) {
  const out = execFileSync(process.execPath, [path.join(__dirname, suite)],
    { stdio: 'pipe', encoding: 'utf8' });
  const m = out.match(/(\d+) checks PASS/);
  ok(!!m && parseInt(m[1], 10) === count,
    'R3 ' + suite + ' green at ' + count + ' checks (got ' + (m && m[1]) + ')');
}
console.log('test-pointertruth-b: ' + n + ' checks PASS');
