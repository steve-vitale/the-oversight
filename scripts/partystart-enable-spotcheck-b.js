#!/usr/bin/env node
// partystart-enable-spotcheck-b.js — spot-check runner, arm sim-partystart-enable-b
// (PARTYSTART ENABLEMENT: the lever is now ON by default in
// src/js/villager-agency.js unless PARTYSTART=0. This runner re-runs
// confirm-band seeds through the CONFIRM driver's own oneRun —
// requiring the module in-process so the CLI's MODE=after =>
// PARTYSTART=1 assertion never fires — and writes per-seed files in
// the confirm corpus format, so the proof test can compare them
// against the frozen confirm corpora.
//
// Two runs, each in its OWN process (the confirm's §7 W2 note: the
// process-global `seq` counter makes position-in-process part of
// the output, so a re-run must match process position, not just
// seed order):
//   OFF leg (run FIRST, seed first in its process — the confirm's
//   before leg ran 112701 alone as its smoke):
//     PARTYSTART=0 MODE=before SEEDS=112701
//     OUTDIR=perseed-partystart-enable-b-off
//   ON leg (default-on, NO env — the confirm's after leg ran
//   112702-112716 in one process, so 112706/112710 sit at the same
//   positions when this run covers 112702-112710 in order):
//     MODE=after SEEDS=112702,112703,112704,112705,112706,112707,112708,112709,112710
//     OUTDIR=perseed-partystart-enable-b-on
//     (PARTYSTART deliberately UNSET — the whole point is the
//     default. Do NOT set PARTYSTART=1 here; that would test the
//     env, not the default.)
// Substrate on both legs (identical to the confirm prereg §4):
//   VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
//   SPEARGATE=1 BOWOPEN=1; FLEEGUARD / FLEEREPAIR3 / DOORFLEE2 /
//   FIELDCAPDMG / RAGEFREE / FREESTRIKE / PINQUAD / ALLYSLOT3 /
//   DMGPIN unset. A substrate mismatch is a loud stop.
//
// The driver's `partystartOn` field is an ENV label (PARTYSTART==='1'),
// NOT the effective flag — with the default on and no env it reads
// false while the game behaves as on. This runner therefore stamps
// each file with `enableSpotcheck`: the env as seen, and
// `partystartEffective`, computed from the run's OWN expedition
// fought rows (allyFromStart true on every row with alliesN > 0).
// The proof test compares files excluding anchorCommit/agencySha
// (the enablement commit changes both by construction) and
// partystartOn (env label — the effective flag is what is compared).
//
// Usage (from the repo root; run the OFF leg first, in its own process):
//   PARTYSTART=0 VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 MODE=before OUTDIR=perseed-partystart-enable-b-off SEEDS=112701 RUN=partystart-enable-b node scripts/partystart-enable-spotcheck-b.js
//   VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 MODE=after OUTDIR=perseed-partystart-enable-b-on SEEDS=112702,112703,112704,112705,112706,112707,112708,112709,112710 RUN=partystart-enable-b node scripts/partystart-enable-spotcheck-b.js
// Exit 0 = all seeds saved. Exit 2 = substrate/usage stop. Exit 4 = a seed was lost (write flap).
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = process.env.REPO || path.join(__dirname, '..');
const driver = require(path.join(REPO, 'scripts', 'partystart-confirm-field-driver-b'));

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : []).filter(Number.isFinite);
const MODE = process.env.MODE || '';
const OUTDIR = process.env.OUTDIR || '';
const RUN = process.env.RUN || 'partystart-enable-b';

function stop(msg) { console.error('PARTYSTART-ENABLE SPOTCHECK STOP: ' + msg); process.exit(2); }

// Substrate guards — the confirm's guards, minus the PARTYSTART ones
// (this runner's whole point is running WITHOUT the env set).
if (MODE !== 'before' && MODE !== 'after') stop('MODE must be before or after, got ' + JSON.stringify(MODE));
if (MODE === 'before' && process.env.PARTYSTART !== '0') stop('MODE=before (off leg) requires PARTYSTART=0, got ' + JSON.stringify(process.env.PARTYSTART));
if (MODE === 'after' && process.env.PARTYSTART != null) stop('MODE=after (default-on leg) requires PARTYSTART UNSET — set env would test the env, not the default. Got ' + JSON.stringify(process.env.PARTYSTART));
if (process.env.PINQUAD === '1') stop('PINQUAD must be UNSET (confirm prereg §5).');
if (process.env.ALLYSLOT3 === '1') stop('ALLYSLOT3 must be UNSET (confirm prereg §5).');
if (process.env.DMGPIN === '1') stop('DMGPIN must be UNSET (confirm prereg §5).');
if (process.env.SENSEEXPED !== '1') stop('SENSEEXPED=1 required (substrate).');
if (process.env.SPEARGATE !== '1') stop('SPEARGATE=1 required (substrate).');
if (process.env.BOWOPEN !== '1') stop('BOWOPEN=1 required (substrate).');
if (process.env.VETREENGAGE !== '1') stop('VETREENGAGE=1 required (substrate).');
if (process.env.PARTYSIZE4 !== '1') stop('PARTYSIZE4=1 required (substrate).');
if (process.env.FLEEREPAIR2 !== '1') stop('FLEEREPAIR2=1 required (substrate).');
if (process.env.FIGHTALLY2 !== '1') stop('FIGHTALLY2=1 required (substrate).');
if (process.env.FLEEGUARD === '1') stop('FLEEGUARD must be UNSET (confirm prereg §5).');
if (process.env.FLEEREPAIR3 === '1') stop('FLEEREPAIR3 must be UNSET (confirm prereg §5).');
if (process.env.DOORFLEE2 === '1') stop('DOORFLEE2 must be UNSET (confirm prereg §5).');
if (process.env.FIELDCAPDMG === '1' || process.env.RAGEFREE === '1' || process.env.FREESTRIKE === '1') stop('carriers FIELDCAPDMG/RAGEFREE/FREESTRIKE must be OFF (confirm prereg §5).');
if (!SEEDS.length) stop('SEEDS required.');
if (!OUTDIR) stop('OUTDIR required.');

// The enablement must be present in the source: default-on unless
// PARTYSTART=0, and the call site still reads (_pinDoor || _partyStart).
let agencySrc = '';
try { agencySrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-agency.js'), 'utf8'); } catch (e) { stop('cannot read src/js/villager-agency.js'); }
if (agencySrc.indexOf("process.env.PARTYSTART === '0'") === -1) stop('enablement not present: no PARTYSTART===\'0\' opt-out read in villager-agency.js');
if (agencySrc.indexOf("process.env.PARTYSTART === '1'") !== -1) stop('stale enablement: old PARTYSTART===\'1\' opt-in read still present in villager-agency.js');
if (agencySrc.indexOf('allyFromStart: (_pinDoor || _partyStart)') === -1) stop('call site changed: allyFromStart: (_pinDoor || _partyStart) not found');

// partystartEffectiveOf(out): the effective flag as the run itself
// behaved — true iff every expedition fought row with allies shows
// allyFromStart true (on-leg), false iff every such row shows false
// (off-leg). null when the seed fought no expedition wave-4+ fight
// with allies (no evidence either way — the caller must say so).
function partystartEffectiveOf(out) {
  const rows = ((out && out.v4encounters) || []).filter(function (r) {
    return r && r.origin === 'expedition' && (r.rounds | 0) >= 1 && ((r.alliesN | 0) > 0);
  });
  if (!rows.length) return { effective: null, foughtWithAllies: 0, allTrue: false, allFalse: false };
  const allTrue = rows.every(function (r) { return r.allyFromStart === true; });
  const allFalse = rows.every(function (r) { return r.allyFromStart === false; });
  return { effective: allTrue ? true : (allFalse ? false : null), foughtWithAllies: rows.length, allTrue: allTrue, allFalse: allFalse };
}

function sleepMs(ms) {
  try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
  catch (e) {
    const t0 = process.hrtime.bigint();
    while (process.hrtime.bigint() - t0 < BigInt(ms) * 1000000n) {}
  }
}
process.stdout.on('error', function () {});
process.stderr.on('error', function () {});
function writeRobust(filePath, data) {
  const tmp = filePath + '.tmp-' + process.pid;
  for (let i = 0; i < 2400; i++) {
    try {
      if (fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, data);
        const back = fs.readFileSync(filePath, 'utf8');
        if (back.length !== data.length) throw new Error('readback length mismatch');
        return true;
      }
      fs.writeFileSync(tmp, data);
      const back = fs.readFileSync(tmp, 'utf8');
      if (back.length !== data.length) throw new Error('readback length mismatch');
      fs.renameSync(tmp, filePath);
      return true;
    } catch (e) { sleepMs(250); }
  }
  return false;
}

(async function () {
  const outDir = path.join(REPO, 'evidence', '2026-11-28', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'partystart-enable-b-s' + seed + '-field.json');
    if (fs.existsSync(file)) stop('refusing to overwrite ' + file);
  }
  const partyStartEnv = (process.env.PARTYSTART == null ? 'unset' : process.env.PARTYSTART);
  let lostSeeds = [];
  for (const seed of SEEDS) {
    const out = await driver.oneRun(seed);
    const eff = partystartEffectiveOf(out);
    out.enableSpotcheck = {
      run: RUN, leg: MODE, partyStartEnv: partyStartEnv,
      partyStartDefaultOn: true,
      partystartEffective: eff.effective,
      foughtWithAllies: eff.foughtWithAllies,
      allTrue: eff.allTrue, allFalse: eff.allFalse,
    };
    const file = path.join(outDir, 'partystart-enable-b-s' + seed + '-field.json');
    const saved = writeRobust(file, JSON.stringify(out, null, 2) + '\n');
    if (!saved) {
      lostSeeds.push(seed);
      console.error('PARTYSTART-ENABLE SPOTCHECK STOP: could not write ' + path.relative(REPO, file) + ' after 10 min of retries — seed ' + seed + ' NOT saved; re-run after the flap clears.');
    }
    console.log(JSON.stringify({
      seed: out.seed, mode: out.mode, anchor: (out.anchorCommit || '').slice(0, 12),
      partyStartEnv: partyStartEnv, partystartOnEnvLabel: out.partystartOn,
      partystartEffective: eff.effective, foughtWithAllies: eff.foughtWithAllies,
      days: out.days, endReason: out.endReason, won: out.won,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      deaths: out.deaths.length, v4encounters: out.v4encounters.length,
      w4dmgFights: out.w4dmgFights.length,
      errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
  if (lostSeeds.length) {
    console.error('PARTYSTART-ENABLE SPOTCHECK STOP: ' + lostSeeds.length + ' seed(s) NOT saved (' + lostSeeds.join(',') + ') — re-run them after the flap clears. Exit 4.');
    process.exitCode = 4;
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
