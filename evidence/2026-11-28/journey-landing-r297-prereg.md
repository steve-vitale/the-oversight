# Journey landing r297 — prereg (Lane A, leg 0)

Run: playtest-loop-20261128T1245Z. Leg 0 landing, horizon DAYS=28 (days 1–14
judged, horizon d28). Base master `9d0eff29c` (r291 base `ab3c2637a` plus
evidence-only landings since: sim-scale-onramp-round-1136 coordinator record,
sim-secondlink-diag-a evidence + instruments; no src/js change since r291).
Rotation read `0`; closeout writes `0→1`. Worktree `journey-landing`,
branch `journey-landing`.

Registration note: worktree registration took ~15 min this run (registry-lock
contention with a concurrent flesh-out registration + slow `git worktree add`
under load avg 8–12; the add's `git reset --hard` child ran ~12 min). The
worktree's index read mid-checkout showed mass staged deletions — a
mid-checkout artifact, NOT a clobber: post-registration `git status` is clean
(0 files). Heartbeat landed via hbloop (setsid, 10-min ticks, first beat
13:40:35Z); the immediate post-registration heartbeat failed once on the
registry lock ("held > 120s") and the hbloop beat succeeded minutes later.

## Questions
1. Q1 GO re-check on a fresh band with the current master: does the landing
   leg still play end to end (alive, System contact, contests fire and close,
   no new defect class)?
2. WALK-ACCEPT PROBE (new this run; the r291 metric-review owed probe): the
   r291 band proved the walk's take-up IS on the menu (`[betrayal:accept]`,
   74 offers, 0 picks) and no landing corpus has ever taken it, so nobody
   knows whether accepting leads to a real outing, an ambush, or nothing.
   This run accepts the walk once per seed on seeds 1422–1423 (driver-only,
   env-gated `WALK_ACCEPT=1`, separate OUTDIR `landing-r297-walkprobe`) and
   records the outcome. Bar: the probe completes with a recorded outcome for
   each accept; the verdict names which of outing / ambush / nothing the
   walk is. The probe does NOT touch the main panel (WALK_ACCEPT off there).
3. Mantle-latency watch, written in (r289 metric review): bar max latency ≤ 2.
4. Scholar-death watch re-read (bar ≤ 2): bands so far 1 (r158), 5 (r284),
   2 (r289), 2 (r291).
5. Strict favor-orphan rate (r291: 1/27, 4%) and lure-accept watch (r291:
   0/74 offers accepted). Sickness-naming watch (r291: 1415's three sickness
   deaths carry cause "sickness" only — one outbreak vs three illnesses
   cannot be told apart).

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): on the panel band, TERMINATED contests left open in
  the ledger (open entry + a participant death joined to it). Bar 0.
  r291 baseline: 0.
- M-PR2 (re-scoped, r289 metric-review adoption): every contest death
  autopsy with context LEDGER has a non-null contestOutcome, scoped to
  autopsies where the deceased is a contest participant OR the contest
  has ended. Bar 0 nulls (r291: 0).
- Stay-green watches (carried from r62/r158/r284/r289/r291): System contact
  <= d10; 0 starvation deaths; villages alive at d28 unless killed by a
  contest/monster (death-aware horizon, +10d tail max); scholar deaths
  <= 2; mantle latency <= 2; 0 pocket fights; zero-DMG refused-turns 0;
  commit-offer <= 15%; HEED-V 0; plenty-voice present.

## Seeds / policies
- Pilot: seeds 1422–1424 (3 seeds), DAYS=28, competent verbatim. If the
  pilot does not play (no System contact, FATALs, villages dead early),
  stop and document — do not burn the full band.
- Full panel (only if pilot plays): seeds 1422–1431, policy competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Walk-accept probe (separate invocation, after the pilot gate): SEEDS=1422,1423
  WALK_ACCEPT=1 DAYS=28 OUTDIR landing-r297-walkprobe. Same seeds as the main
  panel but a separate corpus (r83 water739 precedent: a targeted repro on
  panel seeds, outside the fresh panel). Accepts at most once per seed, the
  first offered betrayal:accept.
- Seed band freshness: 1422–1431. Searched all preregs under evidence/
  (`grep -rln "1422" evidence/ --include="*prereg*"`) and all *.md under
  evidence/ for the band strings ("1422–1431", "1422-1431", "seeds 1422").
  Every hit is a false positive: backlog item 1422 (sim-woodcarry-b),
  5-digit ranges 51411–51422 (dipslide2/3, falsefire, shelling), commit hash
  48ed1ffd753a1422… (steeple, strikefall), a win-plan.js line number
  (spearlead), and r289's prereg naming "unrelated seed ranges (11390,
  51401–51422)". No .md names the band 1422–1431. Landing bands used:
  1362–1371 (r155, re-run by r158), 1372–1381 (r156), 1382–1391 (r157),
  1392–1401 (r284), 1402–1411 (r289), 1412–1421 (r291). 1422–1431 is the
  next fresh band.
- No src/js change planned. Any fix follows a panel finding, with a proof
  test (red → green).
- Staged contest-heavy probe (r284 metric-review proposal for a live
  refusal/arena-loss terminal read): NOT in this run. It needs its own
  prereg as a dedicated driver arm; the panel + walk probe + people check +
  gate fill this run.

## People check
Read full transcripts for at least one seed: do villagers act like people
in the first fortnight (sense-testing law)? Note any contest-death grief
lines after a ledger-closed death, and count orphaned invite lines (strict
favor-orphan + lure-accept). Watch: the warn_you line shared verbatim across
seeds, the wry closing "Well. That was almost a conversation. We're
improving." (r291: 1419-d19, 1421-d7), and the seek_taken script verbatim
across NPCs/seeds — voice duplication watches, not defects unless they spread.

## Verdicts
Reachable / fun / winnable for the landing leg, in plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r297-20261128.js (r291 driver verbatim
except header, default seeds 1422–1431, OUTDIR landing-r297-after, plus the
WALK_ACCEPT probe block — driver-only, zero src/js). Analyzers:
evidence/2026-11-28/journey-landing-r297-analyzers.sh (r291 script verbatim
except header/worktree path). M-PR1 checker:
hidden_files/evidence/2026-11-28/mpr1-check-r291.py (reused verbatim — the
checker takes the corpus dir as an argument; no r297 copy needed unless the
corpus layout changes).
