# Journey landing r323 — prereg (Lane A, leg 0)

Run: playtest-a-20261205T1855Z-r323-landing. Scheduled Sat 2026-12-05
12:45 CST. Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon
d28). Base master `e6563ec8f` (journey-scale r322). Rotation read `0`;
closeout writes `0→1`. Worktree `journey-landing`, branch
`journey-landing`. Lock: no prior lock; created 18:55Z. Pre-flight:
main tree clean (0 files), disk 48%, reap exit 0 (10/16 active; LOUD
uncommitted warnings are sibling trees, not touched).

## Why this run / what changed since r319 (last landing band)
Landing-relevant landings since r319 (1472–1481, Q1 GO, confession
menu-derail 1 fixed same-run, NV double-gesture 9, two-beat goodbye 9):
- r319 confession secret-menu fix (secret: replies rank 1, case
  actions rank 6 while confession unanswered) — first wild band under
  it; r319's Q4 menu bar failure is the thing being retested.
- r321 NV double-gesture goodbye fix (wrapper re-picked nvEndLine;
  reuse spoken gesture, proof 6/6) — first landing band under it;
  r319 counted 9 NV double-gesture sittings, five triple-stacked.
- r322 same-town origin parrot fix ("Me too" acknowledgment) —
  origin-talk watch.
- sim-grantvoice-b grant-moment voice default ON; sim-corpseflip-b
  CORPSEGEAR default ON. Env-gated OFF, no landing effect expected:
  FLEESTAY (STAYVOICE lives inside narrow only), DOORTIE/DOORCHOICE.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests fire/close,
   no new defect class)?
2. CONFESSION MENU RETEST (r319 Q4 bar failure + fix): menu-derailed
   confession sittings bar 0. Outcome-derailed + clean rate
   descriptive (r319: outcome 3/3 remaining, clean 0/4; bot-policy
   prereg still owed, not judged here). Position opener/mid-sitting
   split kept. Template duplication count descriptive.
3. NV DOUBLE-GESTURE RETEST (r321 fix): NV sittings saying goodbye
   twice/thrice in gesture narration — count + denominator,
   descriptive with direction vs r319's 9 (every NV sitting).
   Unambiguous double-goodbye bar 0 carried (r319: 0); two-beat
   verbal total descriptive (r319: 9); smiling/warm closer on live
   grief bar 0 carried (r319: 0 clear + 2 borderline).
4. NV FLUENT SPEECH watch (r319 new defect): no-shared-words villager
   speaking fluent quoted English in staged beats (r319: Wanjiru
   beast-naming ×4). Count; narrow fix only if mechanism is a clear
   missing NV gate with red→green proof.
5. Carried watches: staged-beat seizure of stage-0 want sittings
   descriptive (r319: 1/5) + betrayal-case seizure bar 0; thin pantry
   descriptive (r319 hungry 2/10 PATTERN, R66 NOT-HUNGRY);
   commit-offer residual ≤15% binding (r319: 3.7%); away-guard both
   denominators + remedy exercised (r319: 7/24 picks, 7/30 sittings,
   remedy 0/7 — sixth band of 0; descriptive, diagnostic owed);
   party invite supply + accepts (r319: 1 spoken invite, 1 accept);
   sickness naming (r319: 0/3); "Just talk" + stale "Day one"
   (r319: 2, both stale); unestablished split by depth (r319:
   19/130, 4 deep); closing over-claim count (r319: 59/130);
   winddown-commit buried answers bar 0 (r319: 0); scholar deaths
   split resolved vs unresolved-at-horizon (r319 metric-review
   proposal: bar on resolved ≤2, horizon-edge reported separately).

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r319: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r319: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); resolved scholar deaths <= 2;
  mantle latency <= 2; 0 pocket fights; zero-DMG refused-turns 0;
  commit-offer residual <= 15%; HEED-V 0; plenty-voice present;
  confession menu-derail 0; unambiguous double-goodbye 0;
  smiling closer on live grief 0; betrayal-case seizure 0;
  winddown-commit buried answers 0.

## Seeds / policies
- Pilot: seeds 1482–1484 (3 seeds), DAYS=28, competent verbatim. If
  pilot does not play (no System contact, FATALs, early village
  death), stop and document.
- Full panel (only if pilot plays): seeds 1482–1491, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Seed freshness: 1482–1491 is the next landing band after
  1472–1481. Checked 2026-12-05: no "1482-1491"/"1482–1491" in
  evidence/*/*-prereg.md; bare "1482" hits are damage numbers
  (sim-partyvolley-b, sim-spearxbow-a) and a hash
  (sim-proofrefresh-b8), not seed bands.
- No src/js change planned except a contingent narrow fix under
  Q2/Q3/Q4 above. Any fix follows a panel finding, proof test
  red→green staged like the encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
confession sittings split by mechanism and position (Q2), closers
verbal + NV (Q3), NV staged-beat speech (Q4), stage-0 want sittings,
party invites/accepts, away-guard refusals and remedy, "Just talk",
origin-talk parrot watch, grant-voice lines.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r323-20261205.js (r319 driver verbatim
except header, default seeds 1482–1491, OUTDIR landing-r323-after;
verified by diff; WALK_ACCEPT retained, off). Analyzers:
evidence/2026-12-05/journey-landing-r323-analyzers.sh (r319 script,
r319→r323). M-PR1 checker: hidden_files mpr1-check reused if present.
