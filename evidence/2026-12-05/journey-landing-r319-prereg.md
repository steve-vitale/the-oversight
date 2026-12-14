# Journey landing r319 — prereg (Lane A, leg 0)

Run: playtest-a-20261205T1443Z-r319-landing. Scheduled Sat 2026-12-05
08:45 CST. Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon
d28). Base master `2c234becb` (journey-scale r317 run note).
Rotation read `0`; closeout writes `0→1`.
Worktree `journey-landing`, branch `journey-landing`.
Lock: stale-lock recovery — prior lock `playtest-20261205T1243Z-scale`
(12:43Z) belonged to the r317 scale run, registry status done-merged
14:37Z, no live process; deleted same-call after verifying run_id,
new lock created 14:46Z. Pre-flight: main tree clean (0 files), disk
47%, reap exit 0 (9/16 active; LOUD uncommitted warnings are sibling
trees, not touched). Registration ~15 min under sibling registry-lock
contention. Heartbeat loop (setsid, 8-min cadence) running.

## Why this run / what changed since r314 (last landing band)
Landing-relevant landings since r314 (1462–1471, Q1 GO, stage-0
case-seizure 0 wild, double-goodbye NO-GO 2 clear):
- r316 same-want coherence double-goodbye fix (conversation.js,
  proof 9/9) — first landing band under it; r314's Q4 NO-GO is the
  thing being retested.
- r317 NV invite outcomes gesture-narrated (no fluent quoted English
  from no-shared-words villagers).
- sim-gearvoice-b gear social-life voice default ON (villagerGearDay
  lines may appear in streams).
Env-gated OFF, no landing effect expected: CORPSEGEAR, FLEESTAY=narrow,
WAITFULL. SITVERB default ON already in r314's base.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests fire/close,
   no new defect class)?
2. DOUBLE-GOODBYE RETEST (r314 Q4 NO-GO, r316 fix): unambiguous
   double-goodbye sittings bar 0 (tiered count kept: unambiguous /
   winddown+closer two-beat / nonverbal double-gesture, descriptive).
   Smiling/warm closer while grief is live bar 0 (r314: 1 clear).
3. STAGED-BEAT SEIZURE (r314 Q2 next layer): stage-0 want sittings
   (seek_comfort / ask_favor / repay) whose page 1 is taken by a
   staged beat (link pitch et al.) instead of the want's replies —
   count + denominator, descriptive (r314: 5/13). Betrayal-case
   seizure bar 0 carried (r314: 0). No fix this run unless a narrow
   red→green affordance defect shows; staged-beat arbitration needs
   its own prereg.
4. CONFESSION SPLIT with position (r314 metric review): confession
   sittings split menu-derailed (bar 0) vs outcome-derailed
   (descriptive), and opener vs mid-sitting position counted
   separately (r314: menu 0, outcome 1/2, Pavel mid-sitting watch).
5. Carried watches: thin pantry descriptive (r314 hungry 3/10
   PATTERN, R66 NOT-HUNGRY; downgrade does not close — this is the
   next band); commit-offer residual ≤15% binding (r314: 10.5%);
   away-guard both denominators + remedy exercised (r314: 5/17
   picks, 5/20 sittings, remedy 0/5 — five bands of 0); party
   accepts + accept-voice duplication (r314: 5/7, voices duplicated);
   sickness naming (r314: 0/3 named); "Just talk" count + masking
   split + stale "Day one" openers; unestablished split by depth
   (r314: 22/126, 7 deep); closing over-claim "Good talk…" count
   (r314: 59/126); winddown-commit buried answers bar 0.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r314: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r314: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); scholar deaths <= 2; mantle latency
  <= 2; 0 pocket fights; zero-DMG refused-turns 0; commit-offer
  residual <= 15%; HEED-V 0; plenty-voice present.

## Seeds / policies
- Pilot: seeds 1472–1474 (3 seeds), DAYS=28, competent verbatim. If
  pilot does not play (no System contact, FATALs, early village
  death), stop and document.
- Full panel (only if pilot plays): seeds 1472–1481, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Seed freshness: 1472–1481 is the next landing band after
  1462–1471. Checked: no "1472-1481"/"1472–1481" in evidence/*.md.
- No src/js change planned except a contingent narrow fix under
  Q2/Q3/Q4 above. Any fix follows a panel finding, proof test
  red→green staged like the encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
closers (Q2), stage-0 want sittings (Q3), confession sittings split
by mechanism and position (Q4), party refusals/accepts, away-guard
refusals and remedy exercised, "Just talk", want-mismatch.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r319-20261205.js (r314 driver verbatim
except header, default seeds 1472–1481, OUTDIR landing-r319-after;
verified by diff; WALK_ACCEPT retained, off). Analyzers:
evidence/2026-12-05/journey-landing-r319-analyzers.sh (r314 script,
r314→r319). M-PR1 checker: hidden_files mpr1-check reused if present.
