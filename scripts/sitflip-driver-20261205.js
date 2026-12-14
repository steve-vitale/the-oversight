// sitflip-driver-20261205.js — default-ON reproduction corpus
// (arm sim-sitflip-a). Re-runs sitverb band seeds with SITVERB
// UNSET (substrate pinned exactly as sitverb-driver setFlags,
// minus the SITVERB pin) and asserts per-seed outcomes match
// the committed sitverb armed leg exactly: won, tableDone,
// gameDays, endReason, villageLost, seat kind/day, path,
// delivered capstone, deaths, call counts, instrument errors.
// Refuses overwrite. Usage:
//   SEEDS=151001,...,151008 DAYS=150 node scripts/sitflip-driver-20261205.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = path.join(__dirname, '..');
const DRV = require(path.join(__dirname, 'sitverb-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',')
  .map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
const DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
if (!SEEDS.length) { console.error('SITFLIP STOP: SEEDS required.'); process.exit(2); }

function setDefaultFlags() {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = '1';
  process.env.COURT_SHAPE = 'host';
  delete process.env.SITVERB; // the flip under test: default ON
}

(async () => {
  const outDir = path.join(REPO, 'evidence', '2026-12-05', 'perseed-sitflip-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'sitflip-default-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('SITFLIP STOP: refusing overwrite ' + f); process.exit(3); }
  }
  let anchor = 'unknown';
  try { anchor = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  let mismatches = 0;
  for (const seed of SEEDS) {
    setDefaultFlags();
    if (process.env.SITVERB !== undefined || !POL.sitVerbOn()) {
      console.error('SITFLIP STOP: SITVERB not unset/default-on'); process.exit(4);
    }
    const t0 = Date.now();
    const out = await DRV.oneRun(seed, 'armed'); // leg label only; env unset
    out.arm = 'sitflip'; out.leg = 'default'; out.anchorCommit = anchor;
    out.flags.sitverb = null; // unset — default ON
    const ref = JSON.parse(fs.readFileSync(path.join(REPO, 'evidence',
      '2026-12-05', 'perseed-sitverb-a', 'sitverb-armed-s' + seed + '.json'), 'utf8'));
    const pick = j => ({ won: j.won, tableDone: j.tableDone,
      gameDays: j.gameDays, endReason: j.endReason,
      villageLost: j.villageLost, maxWave: j.maxWave,
      seatKind: (j.ctx || {}).sitverbSeatKind || null,
      seatDay: (j.ctx || {}).sitverbSeatDay || null,
      path: (j.ctx || {}).sitverbPath || null,
      delivered: (j.ctx || {}).sitverbDelivered || null,
      deaths: j.deaths.length,
      seatCalls: j.calls.tableTakeSeat.length,
      doorCalls: j.calls.chooseTableOption.length,
      errors: j.instrumentErrors.length });
    const got = pick(out), want = pick(ref);
    const match = JSON.stringify(got) === JSON.stringify(want);
    if (!match) mismatches++;
    out.reproduction = { vs: 'sitverb-armed-s' + seed, match, got, want };
    fs.writeFileSync(path.join(outDir, 'sitflip-default-s' + seed + '.json'),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify({ seed, match, won: got.won,
      seatKind: got.seatKind, seatDay: got.seatDay,
      gameDays: got.gameDays, end: got.endReason,
      ms: Date.now() - t0 }));
    if (!match) console.log(JSON.stringify({ seed, got, want }));
  }
  console.log('SITFLIP reproduction: ' + (SEEDS.length - mismatches) +
    '/' + SEEDS.length + ' exact vs sitverb armed');
  if (mismatches) process.exitCode = 1;
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
