#!/usr/bin/env node
// test-partystart-enable-b.js — proof test, arm sim-partystart-enable-b
// (PARTYSTART ENABLEMENT: the lever is now ON by default unless
// PARTYSTART=0. This test proves the enablement, on the frozen
// confirm corpora — it does NOT re-judge the confirm's verdict.)
//
//   §1. The flag read: the _partyStart statement extracted from
//       src/js/villager-agency.js and evaluated in a sandbox under
//       four envs — no env (and no process at all, the browser case)
//       reads ON; PARTYSTART=0 reads OFF; PARTYSTART=1 reads ON.
//       Plus static wiring: exactly one process.env.PARTYSTART read
//       in src/, it is the '0' opt-out, the old '1' opt-in is gone,
//       and the single expedition call site still passes
//       allyFromStart: (_pinDoor || _partyStart).
//   §2. Default-on equivalence: the 9 spot-check files in
//       evidence/2026-11-28/perseed-partystart-enable-b-on/
//       (seeds 112702-112710, run with NO env, position-matched to
//       the confirm after leg) match the confirm after-leg corpus
//       file-for-file, excluding only the four labeled fields:
//       anchorCommit + agencySha (the enablement commit changes both
//       by construction), policySha (competent.js gained the
//       default-off RAISER_SEAT block after the confirm anchor —
//       verified by git diff at enablement time; the gate is
//       default-off, see the check below), partystartOn (an ENV
//       label — PARTYSTART==='1' — which reads false on the
//       default-on leg by design; the EFFECTIVE flag is what is
//       compared, via the fought rows' allyFromStart and the
//       enableSpotcheck stamp), and run (leg label).
//       Worktree-path strings inside v4seeds[].caller are normalized
//       (confirm-b vs enable-b worktree dirs) before comparing.
//       Fought expedition wave-4+ rows are ALSO compared field by
//       field, and the 112710 kill (day 69, congregation, 12 rounds,
//       1020 dealt) must be present in the re-run.
//   §3. Off-mode determinism: the spot-check file in
//       evidence/2026-11-28/perseed-partystart-enable-b-off/
//       (seed 112701, PARTYSTART=0, first in its process — the
//       confirm's before leg ran 112701 alone as its smoke) matches
//       the confirm before-leg corpus under the same exclusions,
//       and both files record partystartOn false.
//   §4. Effective-flag readback: every on-leg file with fought
//       expedition rows with allies stamps partystartEffective true
//       (the run's own rows say the flag was on); the off-leg file
//       fought no expedition wave-4+ fight with allies on 112701,
//       so its effective readback is null and its proof is the §3
//       whole-file match, not a row.
//
// The spot-check corpora are produced by
// scripts/partystart-enable-spotcheck-b.js (OFF leg first, then the
// ON leg — see its header). If they are absent this test FAILS with
// the command to produce them; it never runs sims itself.
// Usage: node scripts/test-partystart-enable-b.js
// Exit 0 = all checks pass. Exit 1 = a failure (listed).
// Writes NOTHING into the repo; prints PASS/FAIL lines to stdout.
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');

let passed = 0, failed = 0;
const fails = [];
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; fails.push(name); console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}

// Deep compare with string normalization: both worktree roots map to
// '<WORKTREE>' so a corpus recorded under sim-partystart-confirm-b
// compares clean against a re-run under sim-partystart-enable-b.
// `exclude` is a set of top-level keys skipped outright.
function deepEqualNorm(a, b, exclude, trail) {
  const t = trail || '';
  if (typeof a === 'string' && typeof b === 'string') {
    const na = a.replace(/sim-partystart-confirm-b/g, '<WT>').replace(/sim-partystart-enable-b/g, '<WT>');
    const nb = b.replace(/sim-partystart-confirm-b/g, '<WT>').replace(/sim-partystart-enable-b/g, '<WT>');
    if (na !== nb) return t + ': ' + JSON.stringify(a).slice(0, 120) + ' vs ' + JSON.stringify(b).slice(0, 120);
    return null;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return t + ': array vs non-array';
    if (a.length !== b.length) return t + ': length ' + a.length + ' vs ' + b.length;
    for (let i = 0; i < a.length; i++) {
      const d = deepEqualNorm(a[i], b[i], exclude, t + '[' + i + ']');
      if (d) return d;
    }
    return null;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a).filter(function (k) { return !exclude.has(k); });
    const kb = Object.keys(b).filter(function (k) { return !exclude.has(k); });
    if (ka.length !== kb.length) return t + ': keys ' + JSON.stringify(ka) + ' vs ' + JSON.stringify(kb);
    for (const k of ka) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) return t + ': missing key ' + k;
      const d = deepEqualNorm(a[k], b[k], exclude, t + '.' + k);
      if (d) return d;
    }
    return null;
  }
  if (a !== b) return t + ': ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b);
  return null;
}

function readJson(p) {
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

// Fought expedition wave-4+ rows, the confirm's population
// (prereg §2): origin expedition, wave >= 4, rounds >= 1.
function foughtRows(out) {
  return ((out && out.v4encounters) || []).filter(function (r) {
    return r && r.origin === 'expedition' && ((r.wave | 0) >= 4) && ((r.rounds | 0) >= 1);
  });
}
function foughtSig(r) {
  return [r.day, r.mid, r.rounds, r.outcome, r.mDealt, r.mHpLeft, !!r.vKill, !!r.allyFromStart, r.alliesN].join('|');
}

async function main() {
  // ---- §1. The flag read ----
  const agencySrc = fs.readFileSync(path.join(REPO, 'src', 'js', 'villager-agency.js'), 'utf8');
  const envReads = agencySrc.match(/process\.env\.PARTYSTART/g) || [];
  check('exactly one process.env.PARTYSTART read in villager-agency.js', envReads.length === 1, 'found ' + envReads.length);
  check("the one read is the '0' opt-out (no stale '1' opt-in)", agencySrc.indexOf("process.env.PARTYSTART === '0'") !== -1 && agencySrc.indexOf("process.env.PARTYSTART === '1'") === -1);
  check('call site still allyFromStart: (_pinDoor || _partyStart)', agencySrc.indexOf('allyFromStart: (_pinDoor || _partyStart)') !== -1);
  const m = agencySrc.match(/var _partyStart = (true|false);\s*\n\s*try \{([^}]*)\} catch \(e\) \{ _partyStart = (true|false); \}/);
  check('flag statement found in the expected shape (default + try/catch)', !!m, 'regex did not match — inspect the flag block by hand');
  let evalPartyStart = null;
  if (m) {
    try {
      evalPartyStart = new Function('process', 'var _partyStart = ' + m[1] + ';\ntry {' + m[2] + '} catch (e) { _partyStart = ' + m[3] + '; }\nreturn _partyStart;');
    } catch (e) { evalPartyStart = null; }
  }
  check('flag statement evaluates (sandbox build)', typeof evalPartyStart === 'function');
  if (evalPartyStart) {
    check('(a) no env -> ON', evalPartyStart({ env: {} }) === true);
    check('(a) no process at all (browser) -> ON', evalPartyStart(undefined) === true);
    check('(b) PARTYSTART=0 -> OFF', evalPartyStart({ env: { PARTYSTART: '0' } }) === false);
    check('PARTYSTART=1 -> ON (override still works)', evalPartyStart({ env: { PARTYSTART: '1' } }) === true);
    check('PARTYSTART empty -> ON (only an explicit 0 opts out)', evalPartyStart({ env: { PARTYSTART: '' } }) === true);
  }
  // The policySha exclusion (§2) is only honest if the policy change
  // after the confirm anchor is default-off. The RAISER_SEAT block
  // is env-gated; with the env unset the policy behaves as before.
  const policySrc = fs.readFileSync(path.join(REPO, 'scripts', 'policies', 'competent.js'), 'utf8');
  check('policy RAISER_SEAT gate is env-gated default-off (policySha exclusion is behavior-neutral)',
    /function raiserSeatOn\(\) \{ return process\.env\.RAISER_SEAT === '1'; \}/.test(policySrc) && process.env.RAISER_SEAT !== '1');

  // ---- §2 + §3. Corpus equivalence ----
  const EXCLUDE = new Set(['anchorCommit', 'agencySha', 'policySha', 'partystartOn', 'run', 'enableSpotcheck']);
  const CONFIRM_BEFORE = path.join(REPO, 'evidence', '2026-11-28', 'perseed-partystart-confirm-b-before');
  const CONFIRM_AFTER = path.join(REPO, 'evidence', '2026-11-28', 'perseed-partystart-confirm-b-after');
  const ON_DIR = path.join(REPO, 'evidence', '2026-11-28', 'perseed-partystart-enable-b-on');
  const OFF_DIR = path.join(REPO, 'evidence', '2026-11-28', 'perseed-partystart-enable-b-off');
  const ON_SEEDS = [112702, 112703, 112704, 112705, 112706, 112707, 112708, 112709, 112710];
  let onMissing = ON_SEEDS.filter(function (s) { return !fs.existsSync(path.join(ON_DIR, 'partystart-enable-b-s' + s + '-field.json')); });
  check('on-leg spot-check files present (9 seeds 112702-112710)', onMissing.length === 0,
    onMissing.length ? 'missing ' + onMissing.join(',') + ' — run scripts/partystart-enable-spotcheck-b.js (ON leg, see its header)' : '');
  let offMissing = !fs.existsSync(path.join(OFF_DIR, 'partystart-enable-b-s112701-field.json'));
  check('off-leg spot-check file present (seed 112701)', !offMissing,
    offMissing ? 'missing — run scripts/partystart-enable-spotcheck-b.js (OFF leg FIRST, see its header)' : '');

  let onFoughtTotal = 0, onFoughtMatch = 0, onKillFound = false;
  for (const seed of ON_SEEDS) {
    const corpus = readJson(path.join(CONFIRM_AFTER, 'partystart-confirm-b-s' + seed + '-field.json'));
    const rerun = readJson(path.join(ON_DIR, 'partystart-enable-b-s' + seed + '-field.json'));
    if (!corpus || !rerun) { check('seed ' + seed + ' on-leg files readable', false, 'corpus or re-run missing'); continue; }
    const d = deepEqualNorm(corpus, rerun, EXCLUDE, 's' + seed);
    check('seed ' + seed + ' default-on file matches confirm after corpus (excl anchor/agencySha/policySha/partystartOn/run)', d === null, d);
    // Fought-row comparison, field by field.
    const cf = foughtRows(corpus), rf = foughtRows(rerun);
    check('seed ' + seed + ' fought-row count matches (' + cf.length + ')', cf.length === rf.length,
      'corpus ' + cf.length + ' vs re-run ' + rf.length);
    let rowsOk = cf.length === rf.length;
    for (let i = 0; i < Math.min(cf.length, rf.length); i++) {
      if (foughtSig(cf[i]) !== foughtSig(rf[i])) {
        rowsOk = false;
        console.log('    row ' + i + ' corpus: ' + foughtSig(cf[i]) + ' | re-run: ' + foughtSig(rf[i]));
      }
    }
    check('seed ' + seed + ' fought rows match (day/mid/rounds/outcome/dealt/hp/kill/allyFromStart)', rowsOk);
    onFoughtTotal += cf.length;
    if (rowsOk) onFoughtMatch += cf.length;
    // Effective-flag readback on this file.
    const es = rerun.enableSpotcheck || {};
    if (rf.length) {
      check('seed ' + seed + ' effective flag reads ON (fought ' + rf.length + ' with allies)', es.partystartEffective === true,
        'enableSpotcheck: ' + JSON.stringify(es));
      check('seed ' + seed + ' env was unset (default, not env-on)', es.partyStartEnv === 'unset', 'env: ' + es.partyStartEnv);
    }
    // The kill.
    const kill = rf.filter(function (r) { return r.outcome === 'vKill'; });
    if (seed === 112710) {
      check('seed 112710 kill reproduced (day 69 congregation, 12 rounds, 1020 dealt)',
        kill.length === 1 && kill[0].day === 69 && kill[0].mid === 'congregation' && kill[0].rounds === 12 && kill[0].mDealt === 1020,
        kill.length ? JSON.stringify({ day: kill[0].day, mid: kill[0].mid, rounds: kill[0].rounds, mDealt: kill[0].mDealt }) : 'no kill row in re-run');
      if (kill.length === 1) onKillFound = true;
    }
  }
  check('on-leg fought rows total ' + onFoughtTotal + ' (9-seed subset of the after leg: 12)', onFoughtTotal === 12, 'got ' + onFoughtTotal);
  check('on-leg kill (112710) present in re-run', onKillFound);

  // ---- §3. Off-mode determinism ----
  const beforeCorpus = readJson(path.join(CONFIRM_BEFORE, 'partystart-confirm-b-s112701-field.json'));
  const offRerun = readJson(path.join(OFF_DIR, 'partystart-enable-b-s112701-field.json'));
  if (beforeCorpus && offRerun) {
    const d = deepEqualNorm(beforeCorpus, offRerun, EXCLUDE, 's112701-off');
    check('seed 112701 PARTYSTART=0 file matches confirm before corpus (excl anchor/agencySha/policySha/partystartOn/run)', d === null, d);
    check('off-mode partystartOn false in both files', beforeCorpus.partystartOn === false && offRerun.partystartOn === false);
    const cf = foughtRows(beforeCorpus), rf = foughtRows(offRerun);
    check('seed 112701 off-mode fought rows match (' + cf.length + ')', cf.length === rf.length && cf.every(function (r, i) { return foughtSig(r) === foughtSig(rf[i]); }));
    const es = offRerun.enableSpotcheck || {};
    check('off-leg env was PARTYSTART=0', es.partyStartEnv === '0', 'env: ' + es.partyStartEnv);
    check('off-leg effective readback null (112701 fought no expedition wave-4+ fight with allies — proof is the whole-file match)',
      es.partystartEffective === null && es.foughtWithAllies === 0, JSON.stringify(es));
  } else {
    check('seed 112701 off-mode files readable', false, 'corpus or re-run missing');
  }

  console.log('\n' + passed + ' passed, ' + failed + ' failed' + (failed ? ' — ' + fails.join('; ') : ''));
  process.exitCode = failed ? 1 : 0;
}

main().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
