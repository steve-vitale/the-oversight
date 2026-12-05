# Journey landing r305 — prereg (Lane A, leg 0)

Run: playtest-20261205T0021Z. Scheduled Fri 2026-12-04 17:45 CST.
Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon d28).
Base master `78e4f23e7` (batch-ship version bump over r304 tip
`861054007`). Rotation read `0`; closeout writes `0→1`.
Worktree `journey-landing`, branch `journey-landing`.
Lock `playtest-loop.lock` created 2026-12-05T00:21:22Z; no prior lock.
Pre-flight: main tree clean at first check (0 files, ~00:20Z), disk 48%.
A second main-tree `git status` after the ship bump restatted >10 min
under sibling load and was killed by me (inconclusive, not clean-claimed);
HEAD verified by log. Reap: active 10/16, dirty trees belong to other
loops (never auto-removed).

## Why this run / what changed since r301 (last landing band)
Landing-relevant landings since r301 (1432–1441, Q1 GO): the r301
winddown-favor fix itself (stated favor no longer buried by the spurn
goodbye), r304 confession-opener-owns-reply (staged invite/bond/link
beats held when a confession opens, same family as the r300 grief fix),
sweetenvoice counter-answer voice, crisis L3 mechanisms (not landing).
This is the first landing band under winddown-favor + confession-opener.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests fire/close,
   no new defect class)?
2. PARTY-ACCEPT watch (r301 metric-review proposal, now with stated
   expectation): r297 accepted 4/8, r301 accepted 0/8. Expectation:
   accepts ≥1 this band if r301 was band variation. A second 0 (with
   offers ≥4) is a FINDING: the invite trust bar in the landing window
   is the question, not a shrug. Descriptive, no GO bar.
3. OPENER-OWNS-REPLY read: confession and grief sittings open on the
   confession/grief and offer a reply to it, with no staged
   invite/bond/link beat spoken as a second opener. Bar: 0 derailed
   confession/grief openers in the people-check read. Plus winddown
   favor: 0 functional favor orphans (favor stated, commit never
   offered, resolution stated) — the r301 defect shape.
4. Carried watches: away-guard share reported with BOTH denominators
   (picked-favor share and spoken-favor share; r301: 10/20 picked,
   50%); thin pantry (r301: 3/10 under 2,000/person at horizon);
   R66 scholar slide (r301: HUNGRY on 1 seed); sickness naming
   (cause-only "sickness", r301 n=1); "Just... talk" opener (r301: 9);
   want-mismatch / unestablished sittings (r301: 14 curious);
   burial opener with no comfort choice (r301 documented).

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r301: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r301: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); scholar deaths <= 2; mantle latency
  <= 2; 0 pocket fights; zero-DMG refused-turns 0; commit-offer
  residual <= 15%; HEED-V 0; plenty-voice present.

## Seeds / policies
- Pilot: seeds 1442–1444 (3 seeds), DAYS=28, competent verbatim. If
  pilot does not play (no System contact, FATALs, early village death),
  stop and document.
- Full panel (only if pilot plays): seeds 1442–1451, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Seed freshness: 1442–1451 is the next landing band after 1432–1441.
  Checked: no "1442-1451"/"1442–1451"/"seeds 1442" in evidence/*.md;
  "1442" prereg hits are 1442x five-digit seeds / line numbers.
- No src/js change planned. Any fix follows a panel finding, proof
  test red→green staged like the encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
confession/grief openers (Q3), party refusals/accepts (Q2), away-guard
refusals and remedy exercised, winddown favors, "Just... talk",
want-mismatch.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r305-20261204.js (r301 driver verbatim
except header, default seeds 1442–1451, OUTDIR landing-r305-after;
WALK_ACCEPT retained, off). Analyzers:
evidence/2026-12-04/journey-landing-r305-analyzers.sh (r301 script
verbatim except header/paths). M-PR1 checker: hidden_files mpr1-check
reused verbatim if present.
