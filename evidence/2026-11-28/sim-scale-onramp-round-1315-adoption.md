# Scale-onramp round 1315Z — ADOPTION (stale-lock recovery + stranded-arm landing)

Run: fleshout-20261128T1315Z (Loop A), adopted by run
fleshout-20261128T1615Z. Axis: scale-onramp (converging). Loop B
live on winnability-chain throughout (1530Z claim:
sim-partystart-enable-b + sim-gearup-b2, workers running) — NOT
touched.

## Stale-lock recovery (diagnosis, before any touch)

- Lock `fleshout-loop.lock` held run_id `fleshout-20261128T1315Z`,
  created 2026-11-28T13:22:27Z. At the 16:16Z guard check it was
  2h54m old (> 90-min fallback).
- Registry: NO tree registered under run_id 1315Z. The
  sim-talkpair-a tree's heartbeat was 2026-11-28T15:11:07Z
  (65 min stale at check, past the 15-min guard).
- Subagent listing: both 1315Z workers DONE (reports delivered,
  seen); no live agent owned by run b0cbf1e7-b8a3-4e3a-befe-1181cb68e208.
- `ps`: no live fleshout coordinator process. Uptime 5h02m
  (machine up since ~11:14Z — the 1315Z run started after boot,
  so no VM-restart kill; the coordinator died by timeout).
- Arm 1 (sim-raiserseat-a) was ALREADY on master when checked:
  commits 14cad7337 / 1b1258635 / 27455d629, branch deleted —
  the 1315Z coordinator merged it, then died before merging
  arm 2. Arm 2 (sim-talkpair-a) was stranded: branch at
  f7f43d7aa, worktree clean, evidence committed, pending merge.
- Verdict on liveness: DEAD. Lock deleted and claim retired
  only after the stranded arm below was safely merged (see
  closeout). No live work was touched: loop B's trees
  (partystart-enable-b, gearup-b2, heartbeats 15:55Z/15:59Z,
  workers active) were never registered, merged, or reaped
  by this run.

## Arm 1 — sim-raiserseat-a (ALREADY LANDED by the 1315Z coordinator)

Verified on master, not re-merged: `git merge-base
--is-ancestor 14cad7337 master` passes; tip commit
27455d629 "sim-raiserseat-a: round-2 pilot corpus (32 cells,
anchor f63c512d1cb3, 0 instrument errors)"; evidence
evidence/2026-11-28/sim-raiserseat-a.md on master (commit
1b1258635). No action taken by this adoption run beyond
verification.

Verdict (from the arm evidence, unchanged): GO CANDIDATE, HELD
BY THE COST BAR on both comparisons. The +35 pending-raise
signal re-applied verbatim (RAISER_SEAT=1, answerability-gated,
env-gated, default OFF; zero src/js). Comparison R (seat vs
talk-only, seeds 150201–150208, 150d): second links 8/8 vs 8/8
(saturated — value is depth: 34 vs 29 total links, expiries 8
vs 66); 150206-class VACUOUS (0 seeds either leg — the class
does not reproduce on current master, retired for this band).
Comparison S (seat+counter vs counter-only): 8/8 vs 8/8,
expiries 7 vs 66; the one live counter (150208, 1 fresh + 9
blocked re-knocks on R-armed) is answered next day on S-armed
(0 blocked, 4 links). Cost bar FAILS both comparisons:
starvation 4 vs 1 (arm-only 3 > control total 1); deaths/100d
LOWER armed (55.7/55.2 vs 57.4), median 150 vs 150. The
starvation deaths are 3 lone late-run villagers + 1 shared
day-6 substrate death, with no food mechanism linking seating
to starvation — a bar-shape problem (metric review #3 proposes
a per-day starvation form with a floor), NOT re-scored here.
Wall: national 0/8, table 0/8, wins 0/8 on all four legs;
wave-5 7/8; polities 7/8 R-armed, 8/8 S-armed vs 6/8 control.
Finding #2079 stays [open]: the seating mechanism works and
the queue drains, but the landing is held on cost.

## Arm 2 — sim-talkpair-a (ADOPTED + LANDED by this run)

Branch sim-talkpair-a at f7f43d7aa (3 commits: prereg
4c4338bb4, instrument+proof 5d8559a13, pilot results
f7f43d7aa), worktree clean, heartbeat refreshed to
16:22:26Z (read back from the registry after the call).
Rebased 3/3 clean onto current master 7da40d711 (zero file
overlap with the partystart-confirm and journey-r298
landings); proof re-run green on the rebased tip
(`node scripts/test-talkpair-a.js` 11/11 PASS). Merged
--ff-only as 348aa285f; `git merge-base --is-ancestor
348aa285f master` passes. Tree released (`worktree-release.sh
sim-talkpair-a merged`), worktree removed, branch deleted.
Main tree clean after the merge.

Verdict (from the arm evidence, unchanged): GO under the
header, VACUOUS on the counter half. Talk+counter pairing
(COMPETENT_TALK=1 + COUNTER_ANSWER=1 vs talk-only) on fresh
band 150249–150256, 8 seeds, 150d: primary (a) paired second
links 8/8 PASSES; (b) zero stalled PASSES vacuously — 0
counters staged on all 16 cells, 0 answer calls, 0 kcal
spent; (c) no counter pending > 30d PASSES vacuously; (d)
paired 8 >= talk-only 8 PASSES as equality. Cost bar passes
by identity (deaths/100d 79.19 vs 79.19, starvation 5 vs 5,
median 150 vs 150 — the legs are byte-identical). Panel
review_required, every paired delta exactly 0. DO NOT flip
any default on this pilot alone: the flip's purpose is closing
the counter wall and this band never showed the wall. The
talk effect is confirmed a third time (8/8 here, 15/16
confirm, 7/8 pilot, all vs 0 on no-talk controls). Wall:
wins 0/8, national 0/8, table 0/8 both legs; wave-5 7/8;
polities 8/8; median 150d. Findings appended by the worker:
#2809 (say-wrap bare-'counter' floods the 200-line cap — 694
non-negotiation lines, 0 raise-ask lines captured) and #2810
(62/62 proposes formed — no decline, no counter on the pair
band; a blind fresh-band confirm would likely repeat the
vacuity).

## Wall (this run's judged corpora, 48 configs)

- raiserseat (32 cells): national 0, table 0, wins 0, wave-5
  7/8, median 150d.
- talkpair (16 cells): national 0, table 0, wins 0, wave-5
  7/8, median 150d.
- Combined: national 0/48, table 0/48, wins 0/48. The polity
  layer moves (7–8/8 polities, second links 8/8 everywhere)
  but the seat itself is still unreached on every leg.

## Telemetry deviation check (coordinator re-run)

`node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current 'evidence/2026-11-28/perseed-talkpair-a/*.json'
--metrics national,table,wins,exiled` REFUSED the corpus —
all 16 per-seed rows carry top-level anchorCommit (sweep
recorder rows, not runs); the tool compares recorder corpora
with sweep-compare tables, never against a run baseline.
Baseline NOT re-seeded (same outcome as talkturn-confirm-b,
counterconfirm-a, raiserseat-a). No LOUD lines exist to
report. The balanced-panel compare is the §15 instrument for
this arm.

## Infrastructure

- No EPERM flap, no VM restart during the adoption. Rebase
  3/3 clean; proof 11/11 re-green on the rebased tip and
  (worker-verified) on the pre-rebase tip. Safe-commit index
  clobber did NOT strike the coordinator evidence commit
  (verified clean status after commit — see below).
- Master moved twice under the adoption window before the
  rebase (partystart-confirm 0584d3243, journey r298
  7da40d711); zero overlap with the adopted files, no second
  rebase needed. Loop B workers still running at closeout;
  master may move again — the next run re-verifies its base.
- Registry lock contention was NOT observed this run (one
  heartbeat call, ~instant; the 1136Z run's ~4-min
  registrations did not recur).

## Convergence state

scale-onramp stays converging (NOT converged): the talk half
is converged (three bands agree), the seat signal is a GO
candidate held on a cost bar whose shape the next run must
revise, the counter half is untested in the wild, and
national/table/wins are 0 everywhere. The directive stands
until the tracker records this axis converged on measured
evidence. Next blanks, in order: (1) counter-enriched confirm
of the pair — known-stall seeds 150245/150247 (deliberate
reuse) + fresh seeds, counter occurrence as a GATE not a
clause; (2) raiserseat re-judge under the revised per-day
starvation bar on a fresh band (depth bars alongside seed
count); (3) tribute-bar revision (readiness, not delivery) +
the national road (0/8 everywhere); (4) the seat-clause /
ladder-peak-≥3 Steve-call (seatvoice §7); (5) a picker that
can say no (127/127 accepts across pilot + confirm + pair);
(6) the ladder/counter bypass design question. winnability-chain
stays converging (untouched; sibling loop B). Claim retired
to .DEAD; lock deleted after the merge. Evidence: this file.
