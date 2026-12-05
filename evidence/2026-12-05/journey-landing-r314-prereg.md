# Journey landing r314 — prereg (Lane A, leg 0)

Run: playtest-a-20261205T1020Z. Scheduled Sat 2026-12-05 03:45 CST.
Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon d28).
Base master `9a4cb00ab` (sim-fleestay-b evidence; FLEESTAY env-gated
OFF). Rotation read `0`; closeout writes `0→1`.
Worktree `journey-landing`, branch `journey-landing`.
Lock `playtest-loop.lock` created 2026-12-05T10:20:12Z; no prior lock.
Pre-flight: main tree clean at first check (0 files), disk 47%.
Reap skipped (registry lock held by another reaper, consecutive
skips 2). Registration: first attempt killed by my own 300s timeout
mid-checkout (incomplete tree, no registry entry, branch at master
tip) — incomplete own tree removed, re-registered clean (~12.5 min
under load ~10–13). First heartbeat skipped (registry lock held
>120s); registration heartbeat fresh, retry through the run.

## Why this run / what changed since r309 (last landing band)
Landing-relevant landings since r309 (1452–1461, Q1 GO, stage-0
want-menu fix landed): the r309 stage-0 fix itself (first full band
under it), r311 talkReason variety pools, r313 closer arbitration
(NV sittings close with gesture; accepted proposals never defer),
r306 smiling-closer grief gate (landed after r309's base), courtvoice
engine verb whitelist (default ON), courtshape COURT_ANSWER/HOST
default ON (national, not landing). Env-gated OFF, no landing effect
expected: FLEESTAY, LEADSHIELD.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests fire/close,
   no new defect class)?
2. STAGE-0 WANT FIX, first full wild band (r309): grief
   (seek_comfort) / ask_favor / repay sittings — betrayal-case menu
   seizure of page 1, bar 0 (r309 wild pre-fix: 3 seizures + r305
   grief 2/2; fixcheck showed Yuki unestablished → promised).
   Commit-offer residual: r309 metric review expects it to fall from
   13.3% now the case-seizure family is fixed at menu level; bar
   ≤15% binding, direction descriptive. If residual does not fall,
   establishment is the next layer (document, do not re-score).
3. CONFESSION OUTCOME-DERAIL gets its metric (r309 metric review):
   confession sittings split menu-derailed (secret replies not on
   page 1 — bar 0, r304/r309 held) vs outcome-derailed (menu right,
   policy leaves at turn 0 / beast-naming overwrites — descriptive
   count with seed/day; r309: 4/4 outcome). No fix this run unless
   the people check shows a game-side affordance defect with a
   narrow red→green proof; bot-policy choice vs affordance stays
   its own prereg.
4. CLOSER ARBITRATION landing read (r313 + r306): double-goodbye
   sittings bar 0; smiling/warm closer while grief is live bar 0.
5. Carried watches: thin pantry descriptive (r309 hungry 1/10,
   downgraded; two more fat bands closes it — this is band one);
   away-guard share with BOTH denominators (r309: 6/26 picks,
   6/33 sittings, remedy exercised 0/6); party accepts descriptive
   (r309: 2/5); sickness naming (r309: 0/5 named); "Just... talk"
   count + masking split; unestablished sittings (r309: 17/128);
   closing over-claims; winddown-commit buried answers bar 0
   (r309: 0/26).

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r309: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r309: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); scholar deaths <= 2; mantle latency
  <= 2; 0 pocket fights; zero-DMG refused-turns 0; commit-offer
  residual <= 15%; HEED-V 0; plenty-voice present.

## Seeds / policies
- Pilot: seeds 1462–1464 (3 seeds), DAYS=28, competent verbatim. If
  pilot does not play (no System contact, FATALs, early village
  death), stop and document.
- Full panel (only if pilot plays): seeds 1462–1471, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Seed freshness: 1462–1471 is the next landing band after
  1452–1461. Checked: no "1462-1471"/"1462–1471" in evidence/*.md.
- No src/js change planned except a contingent narrow fix under Q2/Q3
  above. Any fix follows a panel finding, proof test red→green
  staged like the encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
stage-0 want sittings (Q2), confession sittings split by mechanism
(Q3), closers (Q4), party refusals/accepts, away-guard refusals and
remedy exercised, "Just... talk", want-mismatch.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r314-20261205.js (r309 driver verbatim
except header, default seeds 1462–1471, OUTDIR landing-r314-after;
WALK_ACCEPT retained, off). Analyzers:
evidence/2026-12-05/journey-landing-r314-analyzers.sh (r309 script,
r309→r314). M-PR1 checker: hidden_files mpr1-check reused if present.
