// test-drivertruth-b.js — proof for sim-drivertruth-b (prereg
// evidence/2026-12-06/sim-drivertruth-b-prereg.md): narrowflip
// driver retired (concept-dead default flip), narrowstay header/
// guards truthful on current substrate. Broken control first,
// refusal/accept matrices, successor pins read from successor
// source, inherited suites at unchanged counts.
// Run: node scripts/test-drivertruth-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const ok = (c, m) => { assert(c, m); n++; };
const REPO = path.join(__dirname, '..');

// Broken control: on current substrate the historical narrowflip
// after leg cannot flip — gate arms narrow only on ==='narrow'
// (broad ==='1'), no unset/default term; CORPSEGEAR gate is
// opt-out shaped (=== '0' disables) = default ON.
const fights = fs.readFileSync(path.join(REPO, 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/process\.env\.FLEESTAY === 'narrow'/.test(fights) && /process\.env\.FLEESTAY === '1'/.test(fights),
  'broken control: narrow/broad opt-in terms present');
ok(!/_fsEnv === undefined/.test(fights) && !/FLEESTAY === undefined/.test(fights),
  'broken control: no unset-flips term (after leg dead)');
const vbuild = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-build.js'), 'utf8');
ok(/process\.env\.CORPSEGEAR === '0'/.test(vbuild),
  'broken control: CORPSEGEAR opt-out shape = default ON');

const nf = fs.readFileSync(path.join(__dirname, 'narrowflip-field-driver-b.js'), 'utf8');
const ns = fs.readFileSync(path.join(__dirname, 'narrowstay-field-driver-b.js'), 'utf8');

// Successor pins read from narrowstay source (not memory): its
// guards define the legs the RETIRED message must name.
ok(/MODE === 'before' && FLEESTAY_ENV !== '0'/.test(ns), 'successor pin: before FLEESTAY=0');
ok(/MODE === 'after' && FLEESTAY_ENV !== 'narrow'/.test(ns), 'successor pin: after FLEESTAY=narrow');
ok(/CORPSEGEAR must be UNSET both legs \(default ON/.test(ns), 'successor pin: CORPSEGEAR unset default ON');
ok(/STAYVOICE must be UNSET both legs/.test(ns) && /GRANTVOICE must be UNSET both legs/.test(ns) &&
  /GEARVOICE must be UNSET both legs/.test(ns), 'successor pin: voice unset guards');

// R1: narrowflip refusal matrix, 4 env shapes.
const substrate = { PATH: process.env.PATH, TIERSTRIKE: '1', GEARACCESS: '1',
  HOLDERLAUNCH: '1', LEADSHIELD: '0', PARTYSTART: '1', SENSEEXPED: '1',
  SPEARGATE: '1', BOWOPEN: '1', VETREENGAGE: '1', PARTYSIZE4: '1',
  FLEEREPAIR2: '1', FIGHTALLY2: '1', SEEDS: '124301', DAYS: '120',
  OUTDIR: 'perseed-drivertruth-probe' };
const probeDir = path.join(REPO, 'evidence', '2026-12-05', 'perseed-drivertruth-probe');
ok(!fs.existsSync(probeDir), 'probe OUTDIR absent before matrix');
function runDriver(file, env) {
  try {
    const out = execFileSync(process.execPath, [path.join(__dirname, file)],
      { stdio: 'pipe', env });
    return { status: 0, stderr: '', stdout: String(out) };
  } catch (e) {
    return { status: e.status, stderr: String(e.stderr || ''), stdout: String(e.stdout || '') };
  }
}
const shapes = [
  [{ PATH: process.env.PATH }, 'empty env'],
  [Object.assign({}, substrate, { MODE: 'after' }), 'valid after-leg trap env (FLEESTAY unset)'],
  [Object.assign({}, substrate, { MODE: 'before', FLEESTAY: '0' }), 'valid before-leg env'],
  [Object.assign({}, substrate, { MODE: 'garbage' }), 'garbage MODE'],
];
for (const [env, label] of shapes) {
  const r = runDriver('narrowflip-field-driver-b.js', env);
  ok(r.status === 2 && /NARROWFLIP-B RETIRED/.test(r.stderr) && /concept-dead/.test(r.stderr) &&
    /Δ\+1/.test(r.stderr) && /c4237e24c/.test(r.stderr) &&
    /CORPSEGEAR default ON/.test(r.stderr) && /FLEESTAY default OFF/.test(r.stderr) &&
    /narrowstay-field-driver-b\.js/.test(r.stderr) &&
    /MODE=before FLEESTAY=0/.test(r.stderr) && /MODE=after FLEESTAY=narrow/.test(r.stderr) &&
    /CORPSEGEAR unset both legs/.test(r.stderr),
    'R1 narrowflip refuses: ' + label);
}
ok(!fs.existsSync(probeDir), 'R1 zero corpus files written (probe OUTDIR still absent)');
ok(nf.indexOf('NARROWFLIP-B RETIRED') < nf.indexOf("require(path.join(REPO, 'scripts', 'sim-harness'))"),
  'R1 banner before harness load (source order)');

// R2: narrowstay header truth + guard matrix.
for (const stale of ['CORPSEGEAR unset (OFF)', '(default OFF, prereg)',
  'fleestay-field-driver-b.js', 'fleestay2-field-driver-b.js']) {
  ok(ns.indexOf(stale) === -1, 'R2 stale string absent: ' + stale);
}
const header = ns.slice(0, ns.indexOf("'use strict'"));
ok(/CORPSEGEAR unset both legs = default ON/.test(header) &&
  /FLEESTAY default OFF, opt-in narrow/.test(header) &&
  /STAYVOICE\/GRANTVOICE\/GEARVOICE unset both/.test(header),
  'R2 header states substrate truth');
const nsAfter = Object.assign({}, substrate, { MODE: 'after', FLEESTAY: 'narrow' });
delete nsAfter.SEEDS;
for (const [extra, label, re] of [
  [{ CORPSEGEAR: '0' }, 'CORPSEGEAR=0', /CORPSEGEAR must be UNSET both legs \(default ON/],
  [{ STAYVOICE: '0' }, 'STAYVOICE=0', /STAYVOICE must be UNSET both legs/],
  [{ GRANTVOICE: '0' }, 'GRANTVOICE=0', /GRANTVOICE must be UNSET both legs/],
  [{ GEARVOICE: '0' }, 'GEARVOICE=0', /GEARVOICE must be UNSET both legs/],
]) {
  const r = runDriver('narrowstay-field-driver-b.js', Object.assign({}, nsAfter, extra));
  ok(r.status === 2 && re.test(r.stderr), 'R2 narrowstay refuses ' + label);
}
for (const [env, label] of [
  [Object.assign({}, nsAfter, { MODE: 'before', FLEESTAY: '0' }), 'valid before leg'],
  [nsAfter, 'valid after leg'],
]) {
  const r = runDriver('narrowstay-field-driver-b.js', env);
  ok(r.status === 2 && /SEEDS required/.test(r.stderr),
    'R2 narrowstay ' + label + ' passes all guards, stops only at SEEDS');
}
ok(!fs.existsSync(probeDir), 'R2 zero corpus files written');

// R3: inherited suites at unchanged counts.
for (const [file, re, label] of [
  ['test-narrowflip-b.js', /test-narrowflip-b: 43 checks PASS \(\+ analyzer selftest 15\)/, 'narrowflip 43'],
  ['test-narrowstay-b.js', /test-narrowstay-b: 759 checks PASS \(\+ analyzer selftest 23, inherited 667\)/, 'narrowstay 759'],
]) {
  const out = execFileSync(process.execPath, [path.join(__dirname, file)],
    { stdio: 'pipe', env: { PATH: process.env.PATH } }).toString();
  ok(re.test(out), 'R3 inherited suite unchanged: ' + label);
}

console.log('test-drivertruth-b: ' + n + ' checks PASS');
