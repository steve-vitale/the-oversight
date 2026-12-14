# Raiser-seat re-probe, DIAG — EVIDENCE (arm sim-raisereprobe-a)

Run: fleshout-20261128T1615Z (Loop A). Axis: scale-onramp /
winnability chain. sim-findings #2079 (still [open]). Prereg:
evidence/2026-11-28/sim-raisereprobe-a-prereg.md (committed
BEFORE any judged computation, 17c72b2c2). Build: instrument
only (raisereprobe driver/analyzer + proof, 5a2dd723c;
proof 9/9). Zero src/js, zero policy change — the +35 signal
is already on master, env-gated. Base aec3732de (PARTYSTART
default-ON). Master did not move under this run — no rebase
was needed.
Corpus: evidence/2026-11-28/perseed-raisereprobe-a/ (16
cells: 2 legs x 8 seeds 150201–150208, 150d death-aware).
Analyzer: scripts/raisereprobe-analyze-20261128.js; summary:
evidence/2026-11-28/raisereprobe-summary-raisereprobe-R.json.
Panel: evidence/2026-11-28/raisereprobe-panel-before.json.gz,
raisereprobe-panel-after.json.gz,
raisereprobe-panel-compare.md/.json.

## Verdict: DIAG-NO-GO — the signal still drains, it no longer deepens

Judged strictly against the prereg's frozen bars; no
re-scoring. DIAG-GO required BOTH: armed expiries < control
expiries AND armed total links > control total links.

- Expiries: armed **9** vs control **62** — the drainage
  clause PASSES, and by a wide margin. The seat signal
  still answers the queue: 39 accepts of 48 stagings
  (81% conversion) against the control's 36 of 98 (37%),
  pending-raise days 64 vs 203.
- Total links: armed **36** vs control **38** — the depth
  clause FAILS, and the paired difference is REVERSED
  band-wide (net −2; per-seed: −1, −1, +1, −3, 0, +3, 0,
  −1). The control leg GREW on the new substrate (29 →
  38 links) while the armed leg barely moved (34 → 36).

So the +35 signal on the PARTYSTART substrate is a faster
drain on a queue the substrate now fills faster: the
control leg stages 98 raises (round 2: 90) and answers 36
of them on its own, where round 2's control staged 90 and
answered 24. The seat's depth advantage — the whole of
round 2's +5 links — is gone, absorbed by a substrate that
hands the talk-only leg twice the raises to answer. The
conjunction fails, so the verdict is DIAG-NO-GO: a
re-scoped re-judge of the seat signal on this substrate is
NOT worth doing. The signal is not dead — it still moves
drainage — but there is no depth left for a re-judge to
claim, and the panel (below) adds a cost signal in the same
direction. NO landing claim, NO re-judge verdict, NO
default flip — as preregistered.

## Before / after on identical seeds — comparison R (re-probe)

| Seed | Armed: days / end | Armed links / picks / exp | Control: days / end | Control links / picks / exp |
|------|-------------------|---------------------------|---------------------|-----------------------------|
| 150201 | 123 / village-lost | 7 links, 6 picks, 0 exp | 150 / survived | 8 links, 8 picks, 5 exp |
| 150202 | 150 / survived | 4 links, 3 picks, 1 exp | 150 / survived | 5 links, 4 picks, 22 exp |
| 150203 | 150 / survived | 5 links, 4 picks, 0 exp | 118 / village-lost | 4 links, 4 picks, 4 exp |
| 150204 | 133 / village-lost | 3 links, 3 picks, 0 exp | 138 / village-lost | 6 links, 6 picks, 11 exp |
| 150205 | 150 / survived | 4 links, 3 picks, 2 exp | 150 / survived | 4 links, 3 picks, 4 exp |
| 150206 | 150 / survived | 7 links, 6 picks, 2 exp | 150 / survived | 4 links, 4 picks, 2 exp |
| 150207 | 150 / survived | 4 links, 4 picks, 3 exp | 150 / survived | 4 links, 4 picks, 6 exp |
| 150208 | 150 / survived | 2 links, 10 picks, 1 exp | 150 / survived | 3 links, 3 picks, 8 exp |

Second links formed: armed 8/8 (22 via raise), control 8/8
(26 via raise) — saturated on both legs, and the control
now forms MORE second links via raise than the armed leg
(round 2: armed 21 vs control 18). First-link source:
armed raise 8/8; control raise 7/8, ladder 1/8 (150204).
Raises answered (tele outcomes): armed accepted **39** /
refused 0 / expired **9** / staged 48; control accepted
36 / refused 0 / expired **62** / staged 98. Second-link
raises only: armed 31 accepted / 7 expired / 38 staged;
control 28 / 53 / 81. Accept rate 1.0 on both legs (39/39,
36/36).
Talk mechanism: link picks armed 39 vs control 36; talks
with a raiser pending 63 vs 82; held talks 3,488 vs 3,488
(identical — the signal changes WHOM the scholar sits
with, not how much they talk); turns 11,372 vs 11,076.
Pending-raise census: armed 64 pending-raise days (58
answerable) vs control 203 (185 answerable).
Propose outcomes: armed 30 formed + 1 fresh counter + 8
blocked re-knocks + 0 declined; control 33 formed + 0
fresh + 0 blocked + 3 declined.

## The counter story, now split (not reconstructed)

The ported split measures what round 2 had to reconstruct
from proposeCalls + daily snapshots:

- **Armed 150208:** 1 fresh counter (day 10, Thornfield)
  + **8 blocked re-knocks**, 1 formed, 2 links total,
  stalled at end (pending counter, 141 pending-counter
  days band-wide, all on this seed). Round 2's R-armed
  150208 was 1 fresh + 9 blocked — the same wall, one
  knock lighter, on the new substrate.
- **Control legs:** 0 fresh, 0 blocked, 33 formed. No
  counter ever appears on a talk-only trajectory — the
  raises that would counter expire unanswered first
  (62 expiries). The counter wall only exists once raises
  get answered at volume, same as round 2.
- **Answers:** 0 on both legs (COUNTER_ANSWER off both
  legs by design — no answers are expected; the split
  records the absence rather than inferring it).

## The 150206 story (the class that no longer exists, again)

0 150206-class seeds on either leg (round 2: also 0).
150206 answers raises on both legs now: armed 6 picks / 7
links, control 4 picks / 4 links, first link via raise on
day 15 (armed) vs day 14 (control) — the same day-14
sitting the proof probe found identical on both legs. This
is the ONE seed where the seat still buys big depth (+3
links), but it is outweighed band-wide by 150204 (−3) and
the two −1 seeds. The live proof leg 17's fixture (30d
paired raiser-pending talks 5 vs 5) is the small-scale
version of the same finding: on this substrate the control
leg seats raisers on its own about as often as the armed
leg does.

## Cost bar: FAILS on the arm-only clause (reported, not a gate)

- Deaths per 100 village-days: armed **68.34** (790 /
  1,156) vs control **65.40** (756 / 1,156); cap control +
  10% = 71.94. PASS.
- Starvation deaths: armed **3** vs control **1** (cap +2
  = 3). PASS.
- Arm-only starvation (armed starvation on seeds where
  control starvation = 0): **2** vs cap = control total 1.
  FAIL.
- Median survival: armed **150d** vs control 150d (floor
  0.8x = 120). PASS.

Mechanism check on the 3 armed starvation deaths: one is
substrate, not lever — 150205 day 6, the same villager
(gen_5t1b2ko) starves on the same day on both legs (the
same shared death round 2 recorded). The other two are
arm-only late-run deaths: 150201 day 99 (lucas_brown) and
150207 day 122 (gen_ulfhtpm), both player-flagged. No food
mechanism connects seating to starvation (held turns
nearly identical: 10,426 vs 10,400 deep turns; talks
identical at 3,488), but the armed leg dies at a HIGHER
daily rate this time (68.34 vs 65.40 — round 2 had it
LOWER, 55.67 vs 57.39), and two armed villages are lost
(150201 d123, 150204 d133) against two control losses
(150203 d118, 150204 d138). The cost picture moved with
the substrate too, and not in the arm's favor.

Death causes (both legs combat-dominated): armed —
villager combat 273, expedition 265, combat 154, monster
34, the wild 23, starvation 3; control — villager combat
253, expedition 263, combat 173, monster 8, the wild 28,
starvation 1. Monster deaths armed 34 vs control 8 is the
largest single-cause move — the armed leg's villagers die
to monsters more often; see the panel's regression signals
below. No alarming new cause appears.

## Reachability verdict

- Second links: 8/8 on both legs — reachable, and
  saturated under talk-only alone.
- Polities (one primary + ≥3 seasoned subordinates,
  SCALE.md): armed polityEver 6/8, control 7/8; seasoned
  links max armed 6, control 7. Round 2 had these the
  other way round (7/8 vs 6/8) — reversed with the depth.
- National / table / wins: **0/8 on both legs**. Wave-4
  unlocks 8/8 both legs; wave-5 unlocks **8/8 both legs**
  (round 2: 7/8 — the substrate moved wave-5 reach up a
  notch on this band, on both legs). The scale wall stands
  above this fix.
- Standing: armed 250–776, control 350–638. 150206
  control stands HIGHER than its armed twin (522 vs 250)
  despite fewer links — answering every raise is not the
  same as standing tallest; reported, not chased (same
  note as round 2, now on a different seed).

## Village assessment (plain words)

Picture the eight villages as eight small fires trying to
grow into a region. On the new substrate they do not need
the seat signal to catch the spark OR to finish the job:
left to talk on their own, all eight grow a second
friendship, and they grow more fires joined (38) than the
villages where the scholar is steered to every asker (36).
What seating still does is answer faster — the ask gets
answered the same week instead of expiring, 39 yeses
against 9 expiries where the twin villages let 62 asks die
unanswered — but the twins answer 36 asks anyway, because
the season now brings them twice as many asks to answer.
On one seed the same story curdles exactly as it did in
November: the villager asks, the scholar says yes, the
other village answers with a price, and nobody goes back
to the table — ten yeses, one link, eight knocks on a
blocked door, the counter still sitting there at season's
end. And the villages that talked more this season also
buried more of their own: 790 dead against 756, two fires
gone out early on each side, and the first bearer of the
armed villages less likely to see day 30. The road past
regional is paved on all eight seeds now, wave 5 opens on
every one, but nobody has walked it to the national seat,
let alone the table.

## Sense-test (SENSE-TESTING LAW)

The answered raise on 150206 reads like people — the same
day-14 sitting as round 2, same village, same name:

> "⛓️ Monica brings it home: Stonebridge bows to Haven — one
> organization, us primary. Tribute: 4,000 kcal/week. The
> relationship starts at trust 30. Everything from here is
> earned."
> "📓 Codex: First link formed with Stonebridge. The gesture
> goes out now; the Dawn waits for seasons."

And the counter negotiation on 150208 reads in full again,
day 10, armed leg only:

> "⛓️ Thornfield doesn't say no. They say: \"They won't bow
> to Haven. But they'll TAKE Haven — 5,000 kcal/week, them
> primary. That's the offer.\" The table is set — accept their
> terms, sweeten the offer, or walk away."

There is no day-11 answer line — COUNTER_ANSWER is off on
both legs by design — and eight blocked re-knocks follow.
The negotiation reads like people on both sides of the
wall: a price, a pause, and then silence where the answer
should be.

Three wrinkles, all carried from round 2, none fixed by
this diag (it changes nothing): (1) the formation line
still repeats verbatim per link (same sentence, same
tribute, same trust 30) — the template repetition
talkturn-a flagged, now at 36 formations; (2) the
formation line still credits the bringer ("Monica brings
it home", "Blanca brings it home") while the raiser who
staged the ask is never named in the moment their idea
lands; (3) refusals still never happen (0 refusals on
both legs — 39/39, 36/36 accepts): `link:decline` is
never reached as the fallback pick, so the scholar is
still constitutionally incapable of saying no to a link
ask. The early-game say capture is noisy ("You haven't
earned that yet" trust refusals dominate the first 200
captured lines) — the formation/counter lines above were
pulled by filtering, not from the head of the log.

## Balanced panel (§15)

Built from this checkout with the harness live on both
panels (competent policy, the 8 pilot seeds 150201–
150208, 150d; before = COMPETENT_TALK=1 only, after =
COMPETENT_TALK=1 + RAISER_SEAT=1, declared as the
intervention flag (`--intervention-flags RAISER_SEAT`).
Compare: `evidence/2026-11-28/raisereprobe-panel-compare.md`
— decision **review_required**; panels:
`evidence/2026-11-28/raisereprobe-panel-before.json.gz`
and `raisereprobe-panel-after.json.gz` (8 paired cases
each, 0 errors). The compare header confirms the flags
really differed (before RAISER_SEAT null; after "1").
Unlike talkpair-a's all-zero compare, this one moves:

- First bearer <redacted> through day 30: 0.875 → 0.625
  (−0.25, regression_watch); day 60: 0.5 → 0.375
  (−0.125, regression_watch).
- Village deaths per run: 94.5 → 98.75 (+4.25,
  regression_watch); per 100 calendar days: 65.65 →
  67.75 (+2.10, regression_watch). These match the corpus
  exactly (756/8, 790/8) — the panel cross-validates the
  corpus.
- Mean sampled living NPCs: 8.41 → 7.81 (−0.60,
  regression_signal; interval −1.24 to −0.10, entirely
  negative).
- Accepted player ability events: 90.25 → 70.75 (−19.5,
  descriptive).
- Table win/entry/sitting, national: 0 → 0 on every
  metric (no_material_signal). Table reach (raw, display
  only): invitations 8/8 → 8/8, sittings 0/8 → 0/8.

Per §15 the panel is evidence, not the judge: it does not
override the pre-registered DIAG verdict (DIAG-NO-GO on
the frozen bars), but it points the same way — the seat
signal costs lives on this substrate while buying no
depth. The `cases/` caches were built in /tmp and NOT
committed, per §15.

## Telemetry deviation check (body step 10)

`node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current 'evidence/2026-11-28/perseed-raisereprobe-a/*.json'
--metrics national,table,wins,exiled` REFUSED the corpus —
all 16 per-seed rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs. The baseline was NOT
re-seeded (that would corrupt a run baseline with recorder
rows). Same outcome as round 2, talkpair-a and
counterconfirm-a. No LOUD lines exist to report.

## Metric review (for the NEXT run, §14 — no in-run re-scoring)

1. The DIAG bars did their job: the conjunction (drainage
   AND depth) separated a signal that still moves one axis
   from a signal that has lost the other. A depth-only or
   drainage-only bar would have misread this run either
   way. Keep the conjunction shape for seating levers.
2. "Total links" (hierarchyState length) and "formed"
   (propose formed count) agree in direction here (36 vs
   38; 30 vs 33), but they are different quantities — the
   next run should name which one its bar judges. The
   prereg's "total links" meant the hierarchyState sum, as
   round 2 used it.
3. The counter split port worked: fresh vs blocked is now
   measured, not reconstructed. The round-2 reconstruction
   (1 fresh + 9 blocked) is confirmed within one knock
   (1 + 8). Keep the split in the analyzer for any future
   raise/counter arm.
4. The cost bar's arm-only starvation clause failed again
   (2 > 1) on two late-run player-flagged deaths with no
   food mechanism — the same zero-tolerance shape round 2
   flagged. The per-day death-rate clause moved WITH the
   substrate this time (armed higher, 68.34 vs 65.40),
   so the "no mechanism" defense is weaker than round 2's;
   the panel's regression signals agree. Any future
   re-judge bar should keep the arm-only clause AND the
   per-day clause — both fired or nearly fired here.
5. The substrate moved under the measurement in three
   places at once (control links 29 → 38, control stagings
   90 → 98, wave-5 7/8 → 8/8). A re-probe that reuses a
   band must always report the CONTROL leg's movement
   against its own history, not just the armed-vs-control
   gap — the gap can close because the control rose, not
   because the arm fell.
6. Instrument notes, disclosed: (a) the per-seed `ms`
   timing in the driver log is meaningless under the
   harness frozen clock (negative and wild values) — a
   log-line field only, never in the JSON; (b) the talk
   recorder caps `talkEvents`/`turnEvents` at 200 per seed
   — headline counters are uncapped and exact; (c) the
   analyzer's `wallOf` `survivors` field counts
   `endReason === 'horizon'`, but the driver records the
   end as `'survived'` — it reads 0 on both legs while 6
   seeds actually reached the 150d horizon on each leg;
   the median and day counts are the honest read
   (talkturn-confirm-b's note, still unfixed).

## Infrastructure notes

- safe-commit.sh index clobber struck on both commits
  this run (prereg, instrument — committed files
  staged-as-deleted in the main index, worktree files
  byte-identical to HEAD). Repaired each time with the
  documented pipe (`git ls-tree HEAD -- <paths> | git
  update-index --add --index-info`), verified `git status`
  empty + `git diff HEAD` empty each time. Both commits
  are correct.
- Heartbeat: the first heartbeat landed (registry
  heartbeat_at 17:03:13Z). Two later attempts failed with
  "registry lock held > 120s" — Loop B's
  `worktree-register.sh sim-round1530-b` (live since
  17:16Z) holds the lock, apparently stalled on its
  reap-first step under load. Not forced, not mine to
  clear. The tree stayed dirty with the fresh corpus
  throughout, so it was reaper-safe.
- No runtime restart, no flap, no EPERM observed this run.
  Two driver processes ran in parallel (~9 min wall each);
  both exited 0 with 8/8 cells each. Two panel processes
  ran sequentially (~9 min and ~12 min wall); both exited
  0 with 8 cases each, 0 cached jobs.
- Master did not move under this run; no rebase was needed.

## What remains

- This arm: DIAG-NO-GO. No landing claim, no re-judge
  verdict, no default flip. The +35 signal stays
  env-gated, default OFF, in the branch only (it is on
  master already — the gate is the only thing standing
  between it and play; nothing in this diag argues for
  opening it).
- #2079 stays [open] with this round recorded: the seating
  mechanism still drains the queue (9 vs 62 expiries) but
  no longer buys depth on the PARTYSTART substrate (36 vs
  38 links), and the panel adds a cost signal (fewer
  living NPCs, more village deaths, weaker first-bearer
  survival). The next step, if the loop wants the seat
  signal at all, is a NEW question on a fresh band — not a
  re-judge of this one — and it should be scoped to the
  drainage value (queue responsiveness) rather than depth,
  with the counter-stalled class (150208: 1 fresh + 8
  blocked, stalled at end) as the pairing question, since
  the counter answer is what closes the one live failure
  this band still shows.
- The 150206-class is retired for this band (0 occurrences
  on all legs, both rounds). The counter-stalled class is
  the live failure: it fired on the armed leg in both
  rounds (round 2: 1 + 9; this diag: 1 + 8).

## Proof and landing

- Prereg: `evidence/2026-11-28/sim-raisereprobe-a-prereg.md`
  (17c72b2c2).
- Build: `scripts/raisereprobe-driver-20261128.js`,
  `scripts/raisereprobe-analyze-20261128.js`,
  `scripts/test-raisereprobe-a.js` — proof 9/9 PASS
  (commit 5a2dd723c). Zero src/js, zero policy change.
- Existing proof re-run UNCHANGED:
  `scripts/test-raiserseat-a.js` 16/17 — leg 17 (live
  150206 30d paired observable effect) FAILS with
  seat-on 5 vs seat-off 5 raiser-pending talks, exactly
  as the stopped re-judge arm recorded. NOT a gate for
  this diag; NOT edited; recorded here as a diag finding.
  The 16 passing unit legs still pass.
- Corpus: `evidence/2026-11-28/perseed-raisereprobe-a/`
  (16 files, all anchor aec3732de, 0 instrument errors, 0
  reconcile-bad), summary
  `evidence/2026-11-28/raisereprobe-summary-raisereprobe-R.json`.
- Panel: `evidence/2026-11-28/raisereprobe-panel-before.json.gz`,
  `raisereprobe-panel-after.json.gz`,
  `raisereprobe-panel-compare.md` +
  `raisereprobe-panel-compare.json` (decision
  review_required).
- Logs: `/tmp/raisereprobe-R-armed.log`,
  `/tmp/raisereprobe-R-control.log`,
  `/tmp/raisereprobe-analyze-R.log`,
  `/tmp/raisereprobe-panel-before.log`,
  `/tmp/raisereprobe-panel-after.log` (worktree-external
  scratch — not committed).
- Zero src/js changed. No push, no bump, no live
  verification — coordinator merges via --ff-only; report
  'committed in worktree, pending coordinator merge'.

## Findings for the coordinator

- **RAISER-SEAT RE-PROBE — DIAG-NO-GO.** Drainage still
  moves (expiries 9 vs 62, pending-raise days 64 vs 203)
  but depth is REVERSED band-wide (total links 36 vs 38;
  second links via raise 22 vs 26; polities 6/8 vs 7/8).
  The control leg rose on the PARTYSTART substrate (29 →
  38 links, 90 → 98 stagings); the armed leg barely moved
  (34 → 36). A re-scoped re-judge is NOT worth doing. No
  landing, no flip. (This arm.)
- **PANEL ADDS A COST SIGNAL.** Balanced-panel compare
  (review_required): mean living NPCs 8.41 → 7.81
  (regression_signal), first-bearer day-30 survival 0.875
  → 0.625 (regression_watch), village deaths/run 94.5 →
  98.75 (regression_watch). Table/national 0 → 0. (This
  arm.)
- **COUNTER WALL PERSISTS ON ONE SEED, SPLIT NOW MEASURED.**
  Armed 150208: 1 fresh counter + 8 blocked re-knocks,
  stalled at end (round 2: 1 + 9). Control legs stage zero
  counters. The split is ported into the analyzer for
  future arms. (This arm.)
- **WALL: NATIONAL/TABLE/WINS STILL 0.** Both legs 0/8;
  wave-5 now 8/8 both legs (round 2: 7/8); median survival
  150d; two villages lost per leg. (This arm.)
- **PROOF LEG 17 STILL FAILS, UNEDITED.** 150206 30d paired
  seat-on 5 vs seat-off 5 raiser-pending talks. The 16
  unit legs pass. (This arm.)
- **HEARTBEAT LOCK HELD BY LOOP B.** Two heartbeat
  attempts failed on the registry lock held by Loop B's
  live `worktree-register.sh sim-round1530-b` (since
  17:16Z). Tree stayed dirty/reaper-safe; no action taken.
  (This arm.)
