# Journey crisis r318 — PREREGISTRATION (Lane B, leg 6) — frozen before play

**Run:** `playtest-loop2-20261205T1500Z-crisis`, scheduled 09:00 CST Sat 2026-12-05.
**Base:** master `2c234becb` (journey-scale r317 run note).
**Rotation-b:** read 6 (crisis); this run writes 7 on completion.
**Number:** r318 — reserved by the dead 12:57Z crisis occurrence (register logs
`journey2-crisis-register-r318*.log`); this is its retry, same leg, same number.

## Infra record (stale-lock recovery ×2, sparse recovery)

- Lock `playtest-loop2-20261205T1257Z` (12:57:50Z) was 2h old at claim, no
  registry tree/heartbeat for that run, no live coordinator in `ps` — dead.
  The Dec 5 memory log records why: registration timed out and a VM restart
  killed the 1.8G evidence checkout; rotation stayed 6. Stale-lock recovery,
  lock claimed same-call after verifying run_id.
- This run's own `worktree-register.sh journey2-crisis` then ran 28 min
  (reap + flock queue behind lane A's landing registration, then checkout of
  116,547 files / ~15GB written) and a VM restart at ~15:26Z killed it
  mid-checkout — the identical failure, second occurrence in a row on this leg.
- Recovery (r317 lesson): registry entry written under flock in script format
  (active 10/16, heartbeat 15:28:07Z), stale `index.lock` removed, then
  SPARSE checkout in-tree (`git sparse-checkout set src scripts docs assets
  evidence/2026-12-05`, 13,973 files) + `git reset --hard HEAD` exit 0.
  Heartbeat loop setsid, first beat verified 15:31:27Z. Full-tree
  `git status` hit its 300s timeout empty — INCONCLUSIVE, not claimed clean;
  cleanliness judged by pathspec-limited diffs on the sparse paths.
- Canon read: CANON.md manifest + DISEASES.md head; r298 run note + prereg in
  full. r298's detached after-panel + fresh band DID complete after its
  closeout (analyzer logs in hidden_files crisis-r298-closeout): after-panel
  FIGHT-STALL SPLIT GO 0/0, DOWNEDTWICE GO, M12 GO. The stall line is done
  (r298 metric review item 10); this run's question moves on.

## Leg question (binding)

Crisis leg: famine, disease, siege, succession — how the village bends or
breaks, played as a competent player on a FRESH band, with the carried crisis
bars as regression guards and r298's filed people-defects as the named blank
candidates:

1. **GRIEF-RESUME (r298 defect 1, worst):** "About grief — yeah, we never did
   get back to that" verbatim ×4 with no grief content after; worst line
   attributed a famine line to an unfinished grief talk (fabricated shared
   history). Does it recur on a fresh band? Count generic thread-resume lines
   ("never did get back to that") in transcripts and adjudicate each: honest
   resume-with-content vs empty/fabricated.
2. **Carried bars** (below) on current master — a week of flips since r298
   (SITVERB/COUNTER_ANSWER/COURT_ANSWER default ON, corpsegear/narrowstay
   held OFF) must not have reopened stall/C3b/DRY/WRAP/M12.
3. Village census + people check in full (sense-testing law): crisis sittings
   (defender/sheltered), wound/famine/water talk, who bends, who breaks.

Interesting iff: any carried bar misses (name mechanism, fix if fixable), OR
grief-resume recurs empty/fabricated (fix + proof + same-seed confirm), OR any
new fixable crisis-band defect. If pilot is clean on all, document and close —
do not burn a full panel (§9 pilot-first).

## Pre-registered metrics (binding, §14)

- **FIGHT-STALL-FIGHT / TRAVEL**: 0 stall-days (≥10 failed calls/day, R264
  split) on pilot seeds 14621–14624.
- **DOWNEDTWICE**: 0 duplicate "goes down" groups.
- **C3b-TRANSCRIPT**: 0 false settlements (adjudicate TRUE hits per r298 rule:
  broken favor, need live or handled-without-you = false; thanked/fulfilled =
  honest).
- **DRY** 0, **WRAP** 0, **M12** 0 same-reason circle repeats.
- **GRIEF-RESUME**: generic resume lines counted + adjudicated in full;
  bar for the FIX decision (not a pass/fail of the game): ≥1 empty or
  fabricated grief resume in pilot → build the fix this run.
- **People check**: all pilot transcripts read in full; fabricHits 0.

## Policy (frozen)

- Pilot: seeds 14621–14624, DAYCAP=150, death-aware stop (+10d tail),
  competent policy (r298 driver cloned verbatim except r318 naming, EVID
  2026-12-05, ORIGINS extended: 14621 Kansas City, 14622 Columbus,
  14623 Raleigh, 14624 Boise).
- Freshness: exact-token grep over ALL `evidence/*/journey-*-prereg.md` +
  `evidence/*/sim-*-prereg.md` finds no 14621–14624 reservation (only hit for
  the 1462x stem is a commit hash containing 146225 in
  sim-proofrefresh-b5-prereg — not a seed token).
- If a fix lands: proof test red→green (old code fails), relevant regressions,
  same-seed confirm re-run of pilot seeds, bars re-judged on confirm corpus.
- Gating freeze stands; no win price / deed gate / toughness tuning.
  Perception law stands. No telemetry swap.

## Metric review (carried)

1. Stall bar counts failed calls, not unresolved fights (r298 item 1) — kept;
   stall line declared done, this is a regression guard now.
2. C3b TRUE bucket needs adjudication every run (r298 item 2) — kept; a
   state-aware analyzer bucket remains proposed, not built mid-run.
3. Analyzer skip-empty guard (r278 item 6) still owed — if the analyzer
   crashes on a partial dir this run, that becomes the blank.
4. Sparse-tree caveat: check.js --quick may reference evidence paths outside
   the sparse set; if it fails on missing files, that is an instrument limit
   of this recovery, recorded as such, not a game regression.
