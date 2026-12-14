# Journey landing r309 — prereg (Lane A, leg 0)

Run: playtest-a-20261205T0515Z. Scheduled Fri 2026-12-04 22:45 CST.
Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon d28).
Base master `f5ca4af6e` (sim-courtbuttons-a evidence over r308 tip
`ec55ab36b`; courtbuttons landed while this run registered).
Rotation read `0`; closeout writes `0→1`.
Worktree `journey-landing`, branch `journey-landing`.
Lock `playtest-loop.lock` created 2026-12-05T05:15:41Z; no prior lock.
Pre-flight: main tree clean at first check (0 files), disk 48%.
Reap: active 10/16, dirty trees belong to other loops (never
auto-removed). Registration: first attempt killed by a VM restart
(~05:34Z, uptime 1 min) mid `git reset --hard` — incomplete tree
removed (own tree, no work in it), re-registered clean (~19 min
under load 13–18). Heartbeat + 10-min hbloop (setsid) after.

## Why this run / what changed since r305 (last landing band)
Landing-relevant landings since r305 (1442–1451, Q1 binding GO,
people FAIL on grief case-seizure): the r305 winddown-commit fix
itself (commit answer owns its beat before the goodbye), r308
one-goodbye arbitration (mood farewell only when none spoken),
COUNTER_ANSWER default ON (counterflip), courtbuttons (national
court, not landing). This is the first landing band under
winddown-commit + one-goodbye.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests fire/close,
   no new defect class)?
2. GRIEF-DERAIL SPLIT BY MECHANISM (r305 metric review): grief /
   seek_comfort sittings derailed, split (a) staged-beat seizure —
   bar 0 (r300/r304 fixes); (b) betrayal-case menu seizure —
   descriptive count with seed/day (known defect documented r305:
   seek_comfort is stage 0, want-owns branch never fires, case
   actions rank 0). Contingent fix: if (b) recurs, this run attempts
   the narrow want-owns fix for seek_comfort stage 0 with a red→green
   proof + conversation regression sweep; if proof or sweep fails,
   document only and leave for the conversation build arm.
3. WINDDOWN-COMMIT wild read: 0 buried commit answers (favor commit
   answered, goodbye returned instead of the answer — the r305
   defect shape) and 0 functional favor orphans.
4. THIN-PANTRY watch (r305: horizon hungry 5/10, R66 HUNGRY second
   band): horizon pantry/person distribution + R66 slide, descriptive;
   a third worsening band is a finding, not a shrug.
5. Carried watches: away-guard share with BOTH denominators (r305:
   6/23 picked, 6/27 spoken); party accepts descriptive (r305: 5/10,
   watch closed); sickness naming; "Just... talk" count;
   unestablished sittings (r305: 21/128); closing over-claims.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r305: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r305: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); scholar deaths <= 2; mantle latency
  <= 2; 0 pocket fights; zero-DMG refused-turns 0; commit-offer
  residual <= 15%; HEED-V 0; plenty-voice present.

## Seeds / policies
- Pilot: seeds 1452–1454 (3 seeds), DAYS=28, competent verbatim. If
  pilot does not play (no System contact, FATALs, early village death),
  stop and document.
- Full panel (only if pilot plays): seeds 1452–1461, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Seed freshness: 1452–1461 is the next landing band after 1442–1451.
  Checked: no "1452-1461"/"1452–1461" in evidence/*.md.
- No src/js change planned except the contingent Q2 fix above. Any
  fix follows a panel finding, proof test red→green staged like the
  encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
grief/confession openers split by mechanism (Q2), winddown commit
answers (Q3), party refusals/accepts, away-guard refusals and remedy
exercised, "Just... talk", want-mismatch.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r309-20261204.js (r305 driver verbatim
except header, default seeds 1452–1461, OUTDIR landing-r309-after;
WALK_ACCEPT retained, off). Analyzers:
evidence/2026-12-04/journey-landing-r309-analyzers.sh (r305 script,
r305→r309). M-PR1 checker: hidden_files mpr1-check reused if present.
