# Raiser-seat arm, round 2 — EVIDENCE (arm sim-raiserseat-a)

Run: fleshout-20261128T1315Z (Loop A). Axis: scale-onramp /
winnability chain. sim-findings #2079 (claimed 2026-11-28 by this
arm). Prereg: evidence/2026-11-28/sim-raiserseat-a-prereg.md
(committed BEFORE any judged computation, 066da00be; Correction 1
e0917d0e). Build: f63c512d1 (the Nov 10 +35 signal re-applied
verbatim, answerability-gated; round-2 driver/analyzer/proof,
proof 17/17). Base at prereg time f18990a8b; master did not move
under this run — no rebase was needed.
Corpus: evidence/2026-11-28/perseed-raiserseat-a/ (32 cells: 2
comparisons x 2 legs x 8 seeds 150201–150208, 150d death-aware).
Analyzers: scripts/raiserseat2-analyze-20261128.js; summaries:
evidence/2026-11-28/raiserseat2-summary-raiserseat2-R.json and
raiserseat2-summary-raiserseat2-S.json.

## Verdict: GO CANDIDATE, HELD BY THE COST BAR — both comparisons

Judged strictly against the prereg; no re-scoring.

**Comparison R (replication — the brief's legs, talk + seat vs
talk-only):** primary (a) second links armed **8/8** vs control
**8/8** — armed clears the brief's bar (>= 7/8), but the control
is also 8/8: the seed count is saturated on current master, so
the seat adds no second-link *seeds*; its value shows in depth
(34 total links vs 29, expiries 8 vs 66). Primary (b)
150206-class: **[] on both legs — VACUOUS**, exactly the
contingency the prereg's Correction 1 anticipated: the class
does not reproduce on current master at all, so no elimination
is claimed. 150206 answers >= 1 raise holds on the armed leg
(6 picks). Accept rate 39/39 = 1.0. Cost bar **FAILS**
(starvation 4 vs control 1+2; arm-only 3 > control total 1;
deaths/100d and median pass). A GO candidate with a failing
cost bar is HELD, not landed.

**Comparison S (seat + counter vs counter-only):** primary (a)
second links armed **8/8** >= control **8/8** — passes. Primary
(b) 150206 answers >= 1 raise on armed (6 picks) AND control
expiries 66 >= 20 — passes; the expiry load is reproduced and
the armed leg drains it (7 expired vs 66). Cost bar **FAILS**
on the same starvation clauses. GO candidate, HELD.

No landing claim. No confirm band spent; the confirm band, if
a re-judged run ever earns it, is a FRESH band checked at
confirm time. 150209–150216 stays reserved for tendexact-a.
The +35 signal stays in this branch only (env-gated, default
OFF); the landing shape and any default flip are a
coordinator/Steve call.

## The lever played

Policy-side only, zero src/js: a villager with an answerable
pending link raise (commLevel not 'none') gets +35 in
`talkScore` when the scholar picks the two daily conversation
seats. Env gate RAISER_SEAT=1, default OFF. The Nov 10 patch
re-applied verbatim (commit 0561d4d25's competent.js diff) —
same bonus, same gate, same fail-open rule — because the Nov 10
evidence sized it (+21 max needed on 150206, median +6) and
nothing in the mechanism changed; only the substrate around it
moved.

## Before / after on identical seeds — comparison R

| Seed | Armed: days / end | Armed links / picks | Control: days / end | Control links / picks |
|------|-------------------|---------------------|---------------------|-----------------------|
| 150201 | 150 / survived | 7 links, 7 picks | 150 / survived | 5 links, 5 picks |
| 150202 | 150 / survived | 3 links, 3 picks | 150 / survived | 3 links, 2 picks |
| 150203 | 150 / survived | 4 links, 3 picks | 150 / survived | 4 links, 3 picks |
| 150204 | 150 / survived | 5 links, 4 picks | 150 / survived | 5 links, 4 picks |
| 150205 | 150 / survived | 3 links, 2 picks | 150 / survived | 4 links, 3 picks |
| 150206 | 150 / survived | 7 links, 6 picks | 147 / village-lost | 3 links, 3 picks |
| 150207 | 150 / survived | 3 links, 3 picks | 150 / survived | 2 links, 2 picks |
| 150208 | 150 / survived | 2 links, 11 picks | 150 / survived | 3 links, 2 picks |

Second links formed: armed 8/8 (21 via raise), control 8/8 (18
via raise). First-link source: armed raise 8/8; control raise
6/8, ladder 2/8.
Raises answered (tele outcomes, link kind): armed accepted **39**
/ refused 0 / expired **8** / staged 47; control accepted 24 /
refused 0 / expired **66** / staged 90. Second-link raises only:
armed 31 accepted / 5 expired / 36 staged; control 18 / 57 / 75.
Talk mechanism: link picks armed 39 vs control 24; talks with a
raiser pending 62 vs 69 (the armed leg has FEWER raiser-pending
talks because it drains the queue — pending-raise days 63 vs
208); held talks 3,637 vs 3,587; turns 11,688 vs 11,461.
Pending-raise census: armed 63 pending-raise days (54
answerable) vs control 208 (168 answerable).
Propose outcomes: armed 29 formed + 10 counter; control 24
formed + 0 counter. The counter wall on current master is ONE
seed (150208): 1 fresh counter + 9 blocked re-knocks (see below).

## Before / after on identical seeds — comparison S

S-control is byte-identical to R-control on all 8 seeds (same
days, standing, links, picks, deaths) — COUNTER_ANSWER was a
strict no-op there: the talk-only legs stage zero counters (see
below). S-armed matches R-armed on 7/8 seeds and differs only
on 150208.

| Seed | Armed: days / end | Armed links / picks | Control: days / end | Control links / picks |
|------|-------------------|---------------------|---------------------|-----------------------|
| 150201–150207 | (identical to R-armed) | | (identical to R-control) | |
| 150208 | 150 / survived | 4 links, 4 picks | 150 / survived | 3 links, 2 picks |

Second links formed: armed 8/8 (22 via raise), control 8/8 (18
via raise). First-link source: armed raise 8/8; control raise
6/8, ladder 2/8.
Raises answered: armed accepted **32** / refused 0 / expired **7**
/ staged 39; control 24 / 0 / 66 / 90. Second-link raises only:
armed 24 accepted / 4 expired / 28 staged; control 18 / 57 / 75.
Talk mechanism: link picks armed 32 vs control 24; talks with a
raiser pending 46 vs 69; held talks 3,637 vs 3,587.
Pending-raise census: armed 51 pending-raise days (42
answerable) vs control 208 (168 answerable).
Propose outcomes: armed 30 formed + 1 counter + 1
declined-null; control 24 formed + 0 counter. The single armed
counter is the 150208 fresh counter, answered next day — zero
blocked re-knocks on the whole armed leg (vs 9 on R-armed).

## The 150206 story (the class that no longer exists)

The Nov 10 exemplar is gone on current master. The control leg
answers raises on 150206 now: 3 link picks, first link via raise
on day 14 (village_1) — the same day, the same village as the
armed leg's first link, from the same day-14 sitting the proof
probe found identical on both legs. The seed still rewards
seating, just not at the first link: the armed leg ends with 7
links against the control's 3, drains the queue (2 expired vs
13 on the seed; 11 pending-raise days vs 39), and survives to
150 days while its control twin loses the village at 147. The
mechanism the Nov 10 probe measured (a raiser needing +21 max
to make the top-2) is still the shape — the armed leg seats
raisers on 13 raiser-pending talks vs 11 — but the base picker
now seats raisers sometimes on its own, so the failure mode
that named this fix (28 stagings, 0 picks) cannot be observed
anywhere on this band: 0 150206-class seeds on all four legs.
The prereg's contingency governs: no elimination is claimed.
What the seat signal buys on current master is depth and
drainage, not the first seat.

## The counter story (one seed, both comparisons)

The counter wall on current master is a single-seed affair,
and this pilot catches it cleanly in both forms:

- **R-armed 150208 (seat, no counter answer):** 11 picks, 1
  fresh counter (day 10, Thornfield) + **9 blocked re-knocks**,
  1 formed, 2 links total. The village keeps staging the ask
  and every accept re-knocks on the blocked table — the Nov 10
  shape, alive on one seed.
- **S-armed 150208 (seat + counter answer):** 4 picks, 1 fresh
  counter (day 10) + **0 blocked**, 2 formed, 4 links total.
  The counter was answered the next morning and the pipeline
  drained (4 stagings vs 12 on R-armed).
- **Control legs (both comparisons):** 0 fresh, 0 blocked, 24
  formed. No counter ever appears on a talk-only trajectory:
  the raises that would counter expire unanswered first (66
  expiries). The counter wall only exists once raises get
  answered at volume — the seat signal creates the counter
  load, and the counter answer closes it. That is the pairing
  logic, demonstrated on one seed in both directions.

## Cost bar: FAILS on the starvation clauses (both comparisons)

- Deaths per 100 village-days: R-armed **55.67** (668 / 1,200)
  vs control **57.39** (687 / 1,197); S-armed **55.17** (662 /
  1,200) vs the same control. Cap control + 10% = 63.13. PASS.
- Starvation deaths: armed **4** vs control **1** (cap +2 = 3).
  FAIL.
- Arm-only starvation (armed starvation on seeds where control
  starvation = 0): **3** vs cap = control total 1. FAIL.
- Median survival: armed **150d** vs control 150d (floor 0.8x
  = 120). PASS.

Mechanism check on the 4 armed starvation deaths (judged as
written — the bar fails — but the cause matters for the next
run's bar): one is substrate, not lever — 150205 day 6, the
same villager (gen_5t1b2ko) starves on the same day on both
legs. The other three are lone generated villagers late in
the run (150203 d84 jorge_silva; 150206 d129 gen_ziurehy;
150208 d76 gen_er6m5ht — the same villager, d142 on the S leg,
a trajectory divergence, not a second death). No food
mechanism connects seating to starvation: held turns are
nearly identical (R: 10,753 vs 10,738 deep turns; talks 3,637
vs 3,587), the armed leg dies at a LOWER daily rate on both
comparisons, and total deaths are lower armed (668/662 vs
687). The failure is 3 lone late-run deaths against a cap of
1 — the arm-only clause's zero-tolerance shape the Nov 10
prereg itself flagged. The bar as written fails; see metric
review for the revision owed.

Death causes (both legs combat-dominated, no alarming move):
R-armed — villager combat 260, expedition 181, combat 159,
the wild 24, monster 12, starvation 4; R-control — villager
combat 259, expedition 183, combat 174, the wild 15, monster
19, starvation 1. S-armed — villager combat 242, expedition
202, combat 166, the wild 12, monster 10, starvation 4.

## Reachability verdict

- Second links: 8/8 on all four legs — reachable, and saturated
  on this band under talk-only alone. The seat signal adds
  links per seed (34/36 vs 29 total), not seeds.
- Polities (one primary + ≥3 seasoned subordinates, SCALE.md):
  R-armed polityEver 7/8, S-armed 8/8, control 6/8; seasoned
  links max armed 5, control 4.
- National / table / wins: **0/8 on all four legs**. Wave-4
  unlocks 8/8 all legs; wave-5 unlocks 7/8 all legs. The scale
  wall stands above this fix: the seat signal moves the polity
  layer, the seat itself is still unreached.
- Standing: armed 199–682 (S-armed max 682 on 150208),
  control 199–687. Note 150208 control stands HIGHER than its
  armed twin (687 vs 595 R / 682 S): answering every raise is
  not the same as standing tallest; reported, not chased.

## Village assessment (plain words)

Picture the eight villages as eight small fires trying to grow
into a region. On current master they do not need the seat
signal to catch the first spark: left to talk on their own,
all eight grow a second friendship, most grow three or four.
What the seating does is finish the job the conversation
starts. Where the scholar sits with the person carrying the
ask, the ask gets answered the same week instead of expiring
— 39 yeses against 8 expiries, where the twin villages let 66
asks die unanswered — and the villages end the season with
more fires joined (34 against 29), more first friendships
asked for by a villager's own voice (8 of 8, against 6 of 8),
and one village in eight kept alive an extra three days by
the links it grew. On one seed the same story curdles exactly
as it did in November: the villager asks, the scholar says
yes, the other village answers with a price, and nobody goes
back to the table — eleven yeses, one link, nine knocks on a
blocked door. And on that seed's twin, where the counter gets
answered the next morning, the price is paid in food, the
terms stay Haven's, and the village grows two more fires.
Four villagers starved across the armed villages against one
on the control — three of them lone strangers late in the
season, one of them the same newborn both twins lost in the
first week — and the villages that talked more still died
more slowly per day than the ones that talked less. The road
past regional is paved on all eight seeds now, but nobody has
walked it to the national seat, let alone the table.

## Sense-test (SENSE-TESTING LAW)

The answered raise on 150206 reads like people — and the
counterconfirm say-wrap fix means the counter's own words are
captured this time. Day 14, R-armed and S-armed alike:

> "⛓️ Monica brings it home: Stonebridge bows to Haven — one
> organization, us primary. Tribute: 4,000 kcal/week. The
> relationship starts at trust 30. Everything from here is
> earned."
> "📓 Codex: First link formed with Stonebridge. The gesture
> goes out now; the Dawn waits for seasons."

The wrinkle Nov 10 flagged is still there: the formation line
credits Monica while the raiser who staged the ask was
gen_zwr9wzo — the asker is never named in the moment their
idea lands. And the counter negotiation on 150208 now reads
in full, both halves. Day 10 (both armed legs):

> "⛓️ Thornfield doesn't say no. They say: \"They won't bow
> to Haven. But they'll TAKE Haven — 5,000 kcal/week, them
> primary. That's the offer.\" The table is set — accept their
> terms, sweeten the offer, or walk away."

Day 11, S-armed only (the counter answered):

> "⛓️ Amina brings it home: Thornfield bows to Haven — one
> organization, us primary. Tribute: 4,000 kcal/week."

R-armed has no day-11 line — the table sat, and nine blocked
re-knocks followed. The negotiation reads like people on both
sides of the wall: a price, a pause, a paid gift, Haven's
terms kept.

Two wrinkles, both disclosed: (1) the formation line still
repeats verbatim per link (same sentence, same tribute, same
trust 30) — the template repetition talkturn-a flagged, now
at 34–36 formations; (2) refusals still never happen (0
refusals on all four legs — 39/39, 32/32 accepts): `link:decline`
is never reached as the fallback pick, so the scholar is still
constitutionally incapable of saying no to a link ask. The
early-game say capture is noisy ("You haven't earned that yet"
trust refusals dominate the first 200 captured lines) — the
formation/counter lines above were pulled by filtering, not
from the head of the log.

## Metric review (for the NEXT run, §14 — no in-run re-scoring)

1. The primary bars held up as judges but saturated: second
   links 8/8 on all four legs means the seed-count bar cannot
   separate the seat signal from talk-only on this band
   anymore — the Nov 10 substrate moved under it (talk-only
   now forms second links 8/8 where talkturn-a's armed leg
   got 7/8). The next run's bar for a seating lever should
   judge DEPTH (total links, expiries, or links-per-seed)
   alongside the seed count, or move to a band where the
   control does not saturate. The expiry count (armed 8/7 vs
   control 66) separated cleanly where the seed count could
   not.
2. The 150206-class definition (≥10 stagings, 0 picks) is now
   measuring a failure that does not occur on current master:
   0 class seeds on all four legs. Retire the class for this
   band; the counter-stalled class (fresh counter staged,
   `pending.counter` true at end) is the live failure, and it
   fired exactly once (R-armed 150208). Future arms should
   report fresh vs blocked counters separately — this pilot's
   instrument does not split them in the analyzer (the split
   above was reconstructed from proposeCalls + daily pending
   snapshots in a scratch script); the counterclose analyzer's
   split should be ported into the next round's analyzer.
3. The cost bar's starvation clauses failed on small-n noise,
   and the arm-only clause is the sharper problem: with control
   starvation total = 1, the cap is 1, so 3 lone late-run deaths
   fail it. The per-day death-rate clause behaved as designed
   (armed LOWER both comparisons). Proposed revision for the
   next run: judge starvation per 100 village-days like the
   death rate (armed 0.33 vs control 0.08 — still a miss at
   +10%, so the revision must also carry a floor: e.g. starvation
   per 100d armed <= control + 0.5, or arm-only cap = control
   total + 2 like the starvation clause). Do NOT re-score this
   run under any revision: the verdict recorded here stays
   HELD under the bar that bound this run.
4. The S-control == R-control byte-identity is a finding, not
   an accident: COUNTER_ANSWER is a strict no-op on talk-only
   trajectories on this band because no counter is ever
   staged there. A counter lever can only be measured on legs
   that answer raises at volume — the pairing measurement
   (talkpair-a, this run) must be read with that in mind: its
   control leg (talk-only) stages no counters either, so any
   counter effect it finds lives entirely on its armed leg.
5. Instrument notes, both disclosed, neither affecting the
   verdict: (a) the per-seed `ms` timing in the driver log is
   meaningless under the harness frozen clock (negative and
   wild values) — a log-line field only, never in the JSON;
   (b) the talk recorder caps `talkEvents`/`turnEvents` at 200
   per seed — headline counters are uncapped and exact; (c)
   the analyzer's `wallOf` `survivors` field counts
   `endReason === 'horizon'`, but the driver records the end
   as `'survived'` — it reads 0 on all four legs while 7–8
   seeds actually reached the 150d horizon; the median and day
   counts are the honest read (talkturn-confirm-b's note, still
   unfixed); (d) the analyzer does not record answerCounter
   calls — the 150208 sweeten is inferred from the next-day
   formation on Haven's terms (4,000 kcal/week, us primary),
   not from a recorded answer call; the counterclose
   instrument's answer recording should be carried next time.

## Infrastructure notes

- safe-commit.sh index clobber struck on all three commits
  this run (prereg, correction, build — committed files
  staged-as-deleted in the main index, worktree files
  byte-identical to HEAD). Repaired each time with the
  documented pipe (`git ls-tree HEAD -- <paths> | git
  update-index --add --index-info`), verified `git status`
  empty + `git diff HEAD` empty each time. All three commits
  are correct.
- No runtime restart, no flap, no EPERM observed this run.
  Four driver processes ran in parallel (~30 min wall, ~270s
  CPU each); all four exited 0 with 8/8 cells each.
- Heartbeat calls: two, both succeeded (~50s wall each).
- Master did not move under this run; no rebase was needed.
- Proof re-run green after the build commit (17/17, 42s).
  RED->GREEN recorded: the live-pin test fails on the reverted
  policy (`raiserSeatOn is not a function`, verified by a
  stash dance before the build commit) and passes 17/17 with
  the signal live.

## What remains

- This arm: GO candidate, HELD by the cost bar — no landing,
  no confirm spend. The +35 signal stays env-gated in this
  branch only. The next step is a re-judge under a revised
  starvation bar (metric review #3), on a fresh band, before
  any landing claim — or a coordinator/Steve call that the
  HELD verdict stands as the final word on the seat signal.
- The seat signal's value on current master is depth and
  drainage (34/36 vs 29 links, expiries 8/7 vs 66), not seeds.
  If the loop wants the signal landed, the landing shape is
  the talk+counter+seat pairing (comparison S: 8/8, 36 links,
  0 blocked re-knocks, 8/8 polities) — a coordinator/Steve
  call, as a policy decision, not a src/js change.
- The 150206-class is retired for this band (0 occurrences on
  all four legs). #2079 stays [open] with this round recorded:
  the seating mechanism works and the queue drains, but the
  landing is held on cost — the finding is not fixed until a
  landing exists.
- The counter-stalled class (1 fresh + 9 blocked on R-armed
  150208) is the live failure on this band, and it is closed
  by COUNTER_ANSWER (0 blocked on S-armed) — the pairing, not
  the seat alone.

## Proof and landing

- Prereg: `evidence/2026-11-28/sim-raiserseat-a-prereg.md`
  (066da00be; Correction 1 e0917d0e).
- Build: `scripts/policies/competent.js` (+35 signal
  re-applied), `scripts/raiserseat2-driver-20261128.js`,
  `scripts/raiserseat2-analyze-20261128.js`,
  `scripts/test-raiserseat-a.js` — proof 17/17 PASS (commit
  f63c512d1). RED verified by stash dance (live-pin test fails
  on reverted policy).
- Corpus: `evidence/2026-11-28/perseed-raiserseat-a/` (32
  files, all anchor f63c512d1cb3, 0 instrument errors, 0
  reconcile-bad), summaries
  `evidence/2026-11-28/raiserseat2-summary-raiserseat2-R.json`
  and `raiserseat2-summary-raiserseat2-S.json`.
- Logs: `/tmp/raiserseat2-R-armed.log`,
  `/tmp/raiserseat2-R-control.log`,
  `/tmp/raiserseat2-S-armed.log`,
  `/tmp/raiserseat2-S-control.log`,
  `/tmp/raiserseat2-analyze-R.log`,
  `/tmp/raiserseat2-analyze-S.log` (worktree-external scratch
  — not committed). Probe logs `/tmp/probe-on.json`,
  `/tmp/probe-off.json` (the 30d 150206 fixture sizing).
- Telemetry deviation check (body step 10):
  `node scripts/telemetry-check.js --baseline
  ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
  --current 'evidence/2026-11-28/perseed-raiserseat-a/*.json'
  --metrics national,table,wins,exiled` REFUSED the corpus —
  all 32 per-seed rows carry top-level anchorCommit, so they
  are sweep recorder rows, not runs. The baseline was NOT
  re-seeded (that would corrupt a run baseline with recorder
  rows). Same outcome as talkturn-confirm-b and
  counterconfirm-a. No LOUD lines exist to report.
- Zero src/js changed. No push, no bump, no live verification
  — coordinator merges via --ff-only; report 'committed in
  worktree, pending coordinator merge'.

## Findings for the coordinator

- **RAISER-SEAT ROUND 2 — GO CANDIDATE, HELD BY THE COST BAR
  (both comparisons).** R: second links 8/8 vs 8/8 (bar >= 7/8
  passes but saturated), 150206-class vacuous (0 seeds either
  leg), accept rate 1.0. S: second links 8/8 >= 8/8, 150206
  answers 6, control expiries 66 >= 20. Cost bar fails both:
  starvation 4 vs 1 (arm-only 3 > 1); deaths/100d lower armed
  (55.7/55.2 vs 57.4), median 150 vs 150. (This arm.)
- **THE 150206-CLASS DOES NOT EXIST ON CURRENT MASTER.** 0
  class seeds on all four legs; the control leg answers raises
  on 150206 (3 picks, first link via raise day 14). The seat
  signal's value now is depth/drainage (34/36 vs 29 links,
  expiries 8/7 vs 66), not the first seat. Retire the class
  for this band. (This arm.)
- **THE COUNTER WALL IS ONE SEED, AND THE PAIRING CLOSES IT.**
  R-armed 150208: 1 fresh counter + 9 blocked re-knocks, 2
  links. S-armed 150208: same fresh counter, 0 blocked, 4
  links (sweeten-formed next day on Haven's terms). Control
  legs stage zero counters — the wall only exists once raises
  get answered at volume. (This arm.)
- **WALL: NATIONAL/TABLE/WINS STILL 0.** All four legs 0/8;
  wave-5 7/8; median survival 150d; polities 7/8 (R-armed),
  8/8 (S-armed) vs 6/8 control. (This arm.)
- **COST-BAR REVISION OWED.** The arm-only starvation clause
  (cap = control total = 1) fails on 3 lone late-run deaths
  with no food mechanism and a lower daily death rate armed.
  Metric review proposes a per-day starvation form with a
  floor. No re-score of this run. (This arm.)
