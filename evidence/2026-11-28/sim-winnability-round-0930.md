# sim-winnability-round-0930 — COORDINATOR RECORD (Loop B run fleshout-loop-b-20261128T0930Z, axis winnability-chain)

**Run:** fleshout-loop-b-20261128T0930Z · **Axis:** winnability-chain ·
**Master at run start:** afae96b8f · **Master at closeout:** fcb776c76 (+
coordinator record, this file) · **Verdict: 1 arm HELD (NO-GO), 1 arm
MERGED (DIAG-GO, lever named).**

## §0. Run record

- **No stale B lock.** No `fleshout-loop-b.lock` at run start (the 0830Z
  run closed out clean). Lock created 10:10Z, run_id
  `fleshout-loop-b-20261128T0930Z`.
- **Loop A live throughout, NOT touched.** At run start A 0815Z held a
  live claim (scale-onramp: secondlink/linkdrive/sitpolicy; linkdrive
  heartbeat 2 min old). A finished 0815Z mid-run, started 1015Z
  (sitpolicy adoption + secondlink + onelink), landed its coordinator
  record as 9fefda635, then started 1136Z (bundledefer + secondlink-diag)
  — all acknowledged in their claims; nothing of A's was touched.
- **Pre-flight:** main tree clean, disk 55%, `worktree-reap.sh` skipped
  (registry lock held by another reaper run, 2nd consecutive skip).
  Registry 15/16 at run start; reap freed nothing (all 15 active,
  several with uncommitted changes), so the two arms ran SEQUENTIALLY
  — arm 1 adopted the held `sim-rejudge-b` tree, arm 2 registered a
  fresh tree after arm 1 finished.
- **Re-point queue disposition (recorded in the claim):** the Nov 3
  queue is fully disposed (arm-2 toggle CLOSED 0630Z; flee-repair port
  is a Steve call; standing accumulation answered). This run took the
  0830Z next blanks (1) and (2) in order.
- **Deviation recorded:** damage was NOT bundled into arm 1. The 0830Z
  blank reads "seat-failure fix + damage", but no damage lever is
  frozen anywhere, and bundling an unscoped lever with the seat fix
  would confound the verdict. Arm 1 isolates the G1 mechanism; the
  damage lever is the next blank, now NAMED by arm 2's decision rule.

## §1. Arm 1 — sim-seatfail-b (BUILD, finding #2788): NO-GO, HELD

Branch `sim-rejudge-b` HEAD `075dd66e6` (rebased 10/10 clean onto
afae96b8f; policy sha unchanged pre-fix `395ce5ab…`; all 4 prior proofs
re-green). Worktree clean, only committed work. **Fix HELD unmerged;
not merged, not pushed, no version bump.**

- **The fix works.** `ensureStrikeWeapon` tries every usable candidate
  in bonus order and falls through to unequip when none seats (policy
  `scripts/policies/competent.js`, sha now `baacde83…`). Root cause read
  in code: the chef's knife (class `'tool'`, no explicit slot →
  `slotForItem` null → `equip` refuses every slot) was the pack's best
  weapon in s112402 and could never seat. No `src/js` duplication found
  — policy-only fix. Proof `scripts/test-seatfail-b.js` **41/41**
  (stub + integration + live staged fight; the live engine provably
  refuses the chef's knife in both slots). Prior proofs still green.
- **Judged numbers (identical seeds, frozen 0830Z baseline 0.3093,
  band 112401–112412, 150d):** PRIMARY **0.3474 (33/95) vs bar 0.4639
  → 1.123× — MISS** (kills 33 ≥ 12 passes). G1 failed-strike **0**
  (was 12) ✓ · G2 0.695 ✓ · G3 per-exposure median **0** ✓ · G4 150d,
  wave 5 6/12 ✓ · G5 0 errors, D3 byte-identical ✓ · G6 6 switches + 2
  unequips ✓ · Panel `review_required`; wall unmoved (national/table/
  wins 0/12). **Coordinator verification (independent of the worker):**
  proof re-run green 41/41 on the branch tip; kills/exposure recomputed
  from the committed analysis (33/95 = 0.3474, ratio 1.123×); G1/G2/G6
  and the wall numbers confirmed from the same file.
- **The hole cost one scholar's life, not the 1.5× lift.** s112402 seq
  11 now reads "You can't wear that there." ×2, "Unequipped Bow.", and
  ends a **pyrrhic kill** (Influencer dies, scholar dies). Kills fell
  vs the rejudge armed leg (37 → 33; only 112407 and 112412 moved, both
  down 2 and both villages now die early). The 119-round Influencer
  standoff recurs turn-for-turn on the same seed (standoff signal, not
  a guardrail).
- **G3 re-based as per-exposure medians (≤ 2).** The turn-start
  exclusion form from the rejudge §6 was tested against the frozen
  corpus and proved **unimplementable** — the turn-start snapshot is
  stale (normal strike turns also show moveLeft 0 / acted true). Frozen
  in the prereg before any judged sim.
- **Anchor split, recorded:** pilot TB seeds carry `11c86ba47`,
  remainder + field carry `cee209ab5` (panel-clone commit landed
  between legs). Policy byte-identical (`baacde83…`) in both; D3
  byte-identical after the standard strip. Single-policy judging holds.
- **Infrastructure:** VM restart ~11:13Z killed the legs chain mid-TB-
  remainder; resumed with no seed re-run, no overwrite. Safe-commit
  index clobber struck on all 4 commits; repaired each time with the
  `ls-tree -r HEAD | update-index --add --index-info` pipe, verified
  (`git status` empty, `git diff HEAD` empty, hashes match HEAD).
- **Findings:** #2788 judged, stays open, fix held. 5 new open items
  (pyrrhic-vs-primary definition; trick-or-ability reversal 67→103;
  112407/112412 early deaths; standoff recurrence;
  standing-370-without-wave-5).
- Evidence: `evidence/2026-11-28/sim-seatfail-b.md` (on branch
  `sim-rejudge-b`); prereg `sim-seatfail-b-prereg.md`; panel
  `seatfail-b-panel.md`; proof `scripts/test-seatfail-b.js`.

## §2. Arm 2 — sim-cousinevade2-b (DIAG, #2504 follow-up): DIAG-GO, MERGED

Branch `sim-cousinevade2-b` rebased 2/2 clean onto master tip
`14e5d3c3a` (journey-scale r294 + ship bump; zero overlap with the
arm's files), proof re-green 26/26, merged **--ff-only as fcb776c76**
(local master; origin/master cbdfc740e verified an ancestor of local
before merging). Tree released done-merged, branch deleted, main tree
clean at closeout. **Merged locally, pending ship.**

- **Population 21 launched evades** on fresh band 112501–112508
  (verified fresh; 150d; competent verbatim). Evade share 21/42 (50%).
  Instrument errors 0; proof `scripts/test-cousinevade2-b.js` **26/26**
  green before the evidence was written, re-run green on the rebased
  branch AND on merged master. Analyzer selftest 17/17.
- **Constants (this band's own fought record only):** D_BEST2
  (second-max, primary) **845**, D_BESTmax (diagnostic) **884**, D_TYP
  **171** (fought n=21, nz 19; 16 vFlee, 5 vDie, **0 kills**). Lowest
  evaded HP 963 clears even the plain max by 79; median evaded HP 1106.
  Diagnostic agrees on all 21 verdicts (0 disagreements).
- **Wise share 21/21 = 100% ≥ X=60 → lever A (DAMAGE).** Wasted 0/21.
  The evade is exonerated on this band; the damage gap is the work.
  Across both bands the program now reads 36 WISE / 0 WASTED / 27
  UNDECIDED on 63 evades.
- **Middle band empty (0/21 in (171, 845])** — the frozen rounds race
  never fired and is proven by fixtures only, untested on live rows.
  The middle shrank vs 27/42 in number but not by mechanism: no evaded
  HP fell in it, and second-max vs max differ by only 39 (4.4%).
  Sturdiness question answered "moot here", stated in the metric review.
- **Launch-join 21/21** (63/63 across the program); targetMatch
  **1/21** (Stephen vs Audit, s112506 d95 — WISE by HP anyway). Trick
  known **0/21**. Meeting party 3 on all 21; no Suburb evades
  (leave-counter override never fires). Sense-test quotes included
  (Stephen evades 4× on s112506; Louie 3× on s112504).
- **Wall (measured fresh):** national 0/8, wins 0/8, wave 4 7/8, wave 5
  3/8, median survival 150d, standing 199 modal (4/8); seed 112503
  reached standing 560.
- **Findings:** 3 new open items (#2710 biggest damage meeting poured
  into the unkillable Suburb; #2711 wave 5 unlocked but never met;
  #2712 damage standard is one seed's record). **#2504 CLOSED by the
  coordinator:** the follow-up classification named lever A (DAMAGE),
  completing the program — pooled 36 WISE / 0 WASTED / 27 UNDECIDED on
  63 evades; the evade is exonerated as the failure point, the work is
  damage.
- Evidence: `evidence/2026-11-28/sim-cousinevade2-b.md` (on master);
  prereg `sim-cousinevade2-b-prereg.md`; analysis
  `cousinevade2-b-analysis.json`; proof `scripts/test-cousinevade2-b.js`.

## §3. Wall numbers (this run's judged corpora, 40 configs)

| | Seatfail armed (12) | Cousinevade2 (8) | Frozen rejudge baseline (12) |
|---|---|---|---|
| National | 0/12 | 0/8 | 0/12 |
| Table entered | 0/12 (11/12 waiting) | 0/8 | 0/12 (12/12 waiting) |
| Wins | 0/12 | 0/12 | 0/12 |
| Wave 4 unlocked | 12/12 | 7/8 | 12/12 |
| Wave 5 unlocked | 6/12 | 3/8 | 8/12 |
| Median survival | 150d | 150d | 150d |

The wall did not move: no village reached national, the table, or a
win on either arm. The binding wall remains the deed gate / standing
climb and now, named twice over, **damage** — parties deal 20–90 a
round against beasts with ~1000 HP left (winflee's ~111/round kill
line), and the seat fix closed the turn hole without lifting kills.

## §4. Telemetry deviation check (coordinator re-run, both corpora)

`telemetry-check.js` against
`hidden_files/telemetry-baselines/scale-wall.json`, once per leg dir
with `--allow-recorder-corpus`: identical 3 LOUD lines on both corpora
(national 12→0, table 16→0, wins 16→0) — the documented WINSEAT-regime
artifact (this run's own baselines are 0 on every wall metric);
baseline NOT rolled. The seatfail check was re-run by the coordinator
(exit 1 from the LOUD lines, as expected); the cousinevade2 check was
also re-run by the coordinator with its exit code captured (exit 1,
same 3 lines).

## §5. Infrastructure

- Registry lock heavily contended all run (Loop A registering in
  parallel; one heartbeat took 63s, one registration 230s, one reap
  ~180s). Heartbeats landed after retries; no lock file was touched
  by a worker.
- `worktree-reap.sh` skipped twice at run start (lock held) and ran
  clean at closeout (active 15/16 — Loop A's bundledefer +
  secondlink-diag trees registered by then).
- Safe-commit index clobber: seatfail ×4, cousinevade2 ×2 — repaired
  each time with the ls-tree pipe, commits verified hash-identical to
  HEAD. No EPERM flap this run. Two VM restarts (~09:16Z during the
  0830Z run's tail is prior-run history; ~11:13Z mid-seatfail-legs,
  recovered with no seed re-run).
- `check.js --quick` NOT re-run (zero `src/js` changed in either arm;
  arm proofs green on merged master for arm 2 and on the branch tip
  for arm 1) — same standing as the cousinevade-b precedent.

## §6. Village assessment (plain words)

Twelve villages lived the same 150 days twice and came out different
in the details but identical at the wall. With the seat fix, fighters
stop dying to an empty bow — the dry-bow death that haunted the last
run is gone, replaced by a fight where the scholar drops the useless
bow and dies killing the thing anyway — but the villages still don't
win, because the fights themselves are unwinnable at the damage the
parties deal. The cousin-evade villages tell the same story from the
other side: parties walk out, meet a wave-4 beast, look at a thousand
health, and give it room — and on this band every single one of those
walk-aways was the right call, because no launched party on the band
killed anything at all. The villages feel alive — people sense danger
and give it room, the same people meet the same monsters again — but
they are villages that have learned to survive and not learned to win.
The next work is damage, named by the measurement itself.

## §7. Metric review (for the NEXT run)

1. **G3's re-base worked, but by luck of the band.** Per-exposure
   medians (≤ 2) pass with median 0 — but the 119-turn standoff still
   sits inside one seed's 12 exposures, invisible to a median. The
   standoff-as-its-own-signal half of the rejudge §6 proposal is still
   unbuilt; the next arm should record it, not re-bar it.
2. **The primary held up as a bar.** 1.5× on a frozen 0.3093 baseline
   demanded 0.4639; the seat fix delivered 1.123×. The miss is honest
   and the mechanism is closed — the primary now cleanly isolates
   damage as the remaining lift.
3. **D_BEST2 (second-max) is a sturdier standard, but untested where
   it matters.** On this band it agreed with the max on 21/21 and the
   middle band was empty, so its sturdiness is asserted, not
   demonstrated. The next classification needs a band where evaded HP
   actually falls in the middle band.
4. **Pyrrhic kills need a definition.** The seatfix's signature fight
   ends kill + fighter-died; the primary counts it as a kill. Whether
   pyrrhic kills should count toward the winnability rate is a
   metric question for the next arm (finding, §1).

winnability-chain stays converging (NOT converged): the seat-failure
hole is closed and the cousin evade is exonerated with its lever named
(DAMAGE), but kills per exposure still sit at 0.35 against a 0.46 bar,
no village reaches national, the table, or a win, and no damage lever
has been built yet. Next blanks, in order: (1) a DAMAGE arm — the
named lever; scope it from winflee (parties deal 20–90/round vs the
~111 kill line) before freezing any bar; (2) the three new findings
(#2710 biggest damage into the Suburb, #2711 wave-5-unlocked-never-met,
#2712 damage-standard-is-one-seed) + standing-199 stall (#2773) +
arena pre-turn flee #2292 (still undiagnosed); (3) pyrrhic-vs-primary
definition; trick-or-ability reversal (67→103); 112407/112412 early
deaths; standoff recurrence; standing-370-without-wave-5.
scale-onramp stays converging (untouched; sibling loop A). Claim
deleted; lock deleted. Evidence: this file (coordinator record).
