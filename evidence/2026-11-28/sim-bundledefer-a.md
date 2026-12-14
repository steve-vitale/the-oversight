# sim-bundledefer-a — the bundle-deferred sit diagnostic (Loop A, scale-onramp)

- Run: `fleshout-20261128T1136Z`, Loop A, axis scale-onramp (the scale wall)
- Worktree: `~/workspace/worktrees/sim-bundledefer-a`
- Base: master tip `cbdfc740e` (batch ship 9fefda635-20261128-112934;
  sitpolicy NO-GO landed as f4624424d, adoption 1015Z)
- Prereg: `evidence/2026-11-28/sim-bundledefer-a-prereg.md` (frozen
  2026-11-28 ~11:40 UTC, before any judged sim)
- Instruments: policy + driver + analyzer + column compare + proof
  test (proof test 89/89 green; analyzer selftest 41/41 green)
- Panel registration: `scripts/sweep-compare.js`
  (competent-sit-nobundle entry)
- Seeds: **113601–113608 — DELIBERATE SAME-BAND REUSE, NOT FRESH**
  (the paired diagnostic requires the sitpolicy band; see prereg §4)
- Horizon: **150d death-aware**, 8 seeds pilot
- **Verdict: DIAG-NO-GO DELIVERED-TRIBUTE (tribute 0/8, bar ≥1/8)**
  — the frozen verdict, never re-scored. Read §5 before citing it:
  the tribute bar was structurally unreachable for a policy that
  wins on the first ready dawn, and the diagnostic question itself
  is answered YES by the bars that could see it: lesser 8/8 at the
  before-leg days, wave-4 fought 8/8, wins 8/8. **The buy-out
  causes the wave-3 stall.**

## §1. The lever, in plain words

The sitpolicy villages lived safe, fat, quiet lives and climbed
less: only 3/8 ever reached the lesser rung (days 123–149, vs
39–63 on the competent before leg) and four stalled at wave 3.
The divergence started on day 1, when the frozen bundle rule
fired on the first dawn of every seed, spending 8,000 kcal and
banking the feast deed. What was not established was whether the
buy-out itself caused the stall, or whether it was reshuffle
noise. This arm decides it: the SAME sit policy, the SAME 8
seeds, with the feast-bundle buy-out DISABLED and all other sit
verbs identical. One change, one question.

## §2. Before / after on identical seeds

| Seed | Before: lesser | Sit: lesser | No-bundle: lesser | Seated | Path | Won | Delivered |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 113601 | d50 | d149 | d50 | d90 lesser | feared | **d90** | none |
| 113602 | d53 | never | d53 | d90 lesser | feared | **d90** | none |
| 113603 | d54 | d123 | d54 | d90 lesser | feared | **d90** | none |
| 113604 | d50 | never | d50 | d90 lesser | feared | **d90** | none |
| 113605 | d46 | never | d46 | d96 lesser | feared | **d96** | none |
| 113606 | d39 | never | d39 | d90 lesser | feared | **d90** | none |
| 113607 | d63 | never | d63 | d90 lesser | feared | **d90** | none |
| 113608 | d51 | d134 | d51 | d97 lesser | feared | **d97** | none |

The lesser days are **day-identical to the competent before leg
on all 8 seeds** (50, 53, 54, 50, 46, 39, 63, 51). The no-bundle
trajectories track the competent trajectories until the sit verbs
fire — the day-1 bundle spend was the entire divergence. Two
seeds sit late (113605 d96, 113608 d97): the table was announced
on day 90 but the seat preview read not-ready — "Finish the
current encounter before taking your seat" (d90–93, and d94–96
on 113608), then "Finish the current contest before taking your
seat" (d94–95 on 113605) — and the policy retried each dawn and
sat the first ready dawn. The wait leg ran from the lesser day
to the sit (27–51 wait days per seed), the scholar ending each
day at Haven.

Band aggregates:

| Metric | Before (competent) | Sit (competent-sit) | No-bundle (this arm) | Frozen bar |
| --- | --- | --- | --- | --- |
| Lesser reached | 8/8 (d39–63) | 3/8 (d123–149) | **8/8 (d39–63)** | ≥6/8 — **pass** |
| Median lesser day | 51 | 134 | **51** | — |
| Seated given lesser | — (no sit verb) | 3/3 | **8/8** | ≥3/4 — **pass** |
| Seated | 0/8 | 3/8 | **8/8** | — |
| Wins | 0/8 | 3/8 | **8/8** (d90–97) | headline, not a bar |
| Tribute delivered | — (no delivery verb) | 0/8 | **0/8** | ≥1/8 — **MISS** |
| Feast delivered | — | 8/8 | **0/8** | 0 expected — pass |
| Charter delivered | — | 0/8 | **0/8** | 0 expected — pass |
| National reached | 0/8 | 0/8 | 0/8 | — |
| Regional reached | 8/8 | 8/8 | 8/8 | — |
| Wave-4 fought | 8/8 | 1/8 | **8/8** | — |
| Wave-4 unlocked (panel) | 8/8 | 3/8 | **8/8** | — |
| Wave-5 fought | 0/8 | 0/8 | 0/8 | — |
| Wave-5 unlocked (panel) | 2/8 | 0/8 | 1/8 | — |
| Median days simulated | 144d | 150d | **90d** (wins end runs) | — |
| Village-lost | 4/8 | 0/8 | 0/8 | — |
| Feast bundle bought | — | 8/8, all day 1 | **0/8** | 0 — pass |
| Court beats answered | — | 0 (none staged) | 0 (none staged) | — |
| Instrument errors | 0 | 0 | **0** | 0 — pass |
| Snapshot coverage | — | 1.00 | **1.00** (740/740) | ≥0.95 — pass |
| Reconciliation mismatches | — | 0 | **0** | 0 — pass |
| Determinism | — | byte-identical rerun | **byte-identical rerun** (113601, full 150d) | pass |

## §3. Reachability verdict

- **National: 0/8 on all three legs.** The scale wall stands. No
  polity ever qualifies, no court beat ever stages (0 answers, 0
  unknown shapes on this leg), so the full seat is unreachable on
  this band from any policy. The scalerank-a finding is unchanged.
- **Table: 8/8 seated, 8/8 won.** The lesser seat is reachable and,
  once sat, winnable on every seed: all eight sittings walked the
  feared path and won on the sit day (d90–97). The table is not
  the wall on this band — reaching the lesser seat was, and the
  buy-out was what blocked it.
- **Wins: 0/8 → 3/8 → 8/8.** The first full-band competent win
  rate via sitting. All eight are lesser-seat wins through the
  feared path; none needed the full seat, national standing, or a
  delivered capstone.
- **Wave reach:** every village fought wave 4 (1–7 wave-4 kills
  faced per the table audits) before sitting. Wave 5 was never
  fought on any leg — on this leg the wins end the runs at
  days 90–97, before wave 5 can be faced; the before leg's two
  wave-5 unlocks came from runs that played to 150 days. Wave-5
  0/8 here is a horizon artifact of winning early, not a stall.
- **Median days simulated:** 90d — the runs end at the win, not
  at a loss. Nobody is lost on this leg (before: 4 lost). End
  populations: 5, 10, 9, 10, 6, 4, 10, 9; end pantries 12,183 /
  19,035 / 9,889 / 66,009 / 3,883 / 24,510 / 14,139 / 9,680 kcal.
  The villages are leaner than the sitpolicy-after leg (8–11 pop,
  fat pantries) — they climb and fight.
- **Capstone deliveries:** 0/8 of every kind. The tribute never
  read ready on any seed (0 ready days in the pooled readiness
  table); the feast never read ready (bundle false throughout,
  as designed); the charter never read ready (national scale).
- **Deaths (deathcensus module, this leg):** 48 total, 48 named,
  classification completeness 1.00. Largest causes: monster 18,
  the wild 13, Gavel 2, the night 2, contest 2, a wound that
  wouldn't close 2, the rest singles (ambush, Big Ugly,
  starvation, Hushpuppy, thirst, lockjaw, a stranger,
  dehydration). Bloodier than the sitpolicy-after leg (28
  deaths) — the price of climbing: the panel's village
  deaths/run reads 73.75 here vs 42.6 after-leg and 86.9
  before-leg.

## §4. What the villages looked like, and what sitting feels like

The no-bundle villages live the competent life and then sit.
They fight wave 4, lose people to monsters and the wild (18 +
13 of 48 deaths), host raids from the splinter Red Tables, turn
away hungry travelers they cannot feed, and reach the lesser
rung on the same days their verbatim twins did — then, on the
first ready dawn, they sit and win. The eight wins read as one
story told eight times: the table is announced on day 90, the
scholar sits the first dawn the seat is priced, the audit reads
the run back with real numbers ("waves 1–3 faced (19/11/6),
with 6 wave-4 fought, 9 contests survived, 3 crises
weathered"), and the feared path plays its five first-option
beats to "You won. Say it plainly: you won."

Three sense-test findings, stated plainly:

1. **The wait is honest and the seat-blockers are voiced.**
   On the two late seeds the preview says why the seat is not
   ready — an unfinished encounter, then an unfinished contest
   — and the policy waits at Haven and retries. This is the
   sitpolicy §4 waiting-talk finding answered in miniature: the
   wait is no longer silent, it names the blocker. (The
   multi-day wait VOICE — what the village says to itself
   while waiting 27–51 days — is still the open census §7
   item: the fireside pool never mentions the wait beyond "The
   table's set. The ring of pale light — it's just sitting
   there. Waiting on them." twice on 113608.)
2. **The pellet and the reactor play as ruled.** On 113605 the
   pellet passes mid-run ("Catalina never got hungry while the
   village did, so the pellet moved to hungrier hands:
   Gerhard..."). On 113601 the scholar gains the Fusion Reactor
   on day 61, the reactor passes to Carmen, and Carmen dies in
   the wild on day 67 — "The reactor went with Carmen's body —
   it does not come out, and it does not pass on. Hunger is back
   on the table. (One reactor per world, and the world already
   spent its one.)" The chain is coherent; one wording quibble:
   "The warm hum behind your ribs is gone" reads as if the
   reactor were still in the scholar when it had already passed
   to Carmen.
3. **Two repeat-spam lines recur, both already filed.** On
   113608 the "Daughter's Drawing" keepsake paragraph repeats
   verbatim 20 times across days 37–97 — a daily keepsake line
   with no cooldown. On 113605 the show's "Thumbnails" trailer
   lines repeat 10 times on day 78. Both are new instances of
   already-open findings (#1970/#1971 in sim-findings.md), not
   new items — noted here as corroboration, not re-filed. Sam of
   The Red Table begs twice on 113601 (d33, d82) and is answered
   with silence both times, "They'll remember the silence" —
   also already filed (#1964); the competent policy still has no
   verb for answering a hungry traveler.

## §5. Why the tribute bar missed — and what the diagnostic actually decided

The miss is not the sitting and not the ladder. The tribute
never read ready on any seed (0 ready days, 0 deliverable days
in the pooled readiness table), so no delivery was possible —
the policy did not fail to deliver; there was nothing to
deliver. The reason is structural, and it is in the before-leg
numbers: on the competent before leg the tribute first read
ready on days 105, 129, and 120 (three seeds) — all AFTER the
win window. A policy that sits promptly wins on days 90–97 and
the run ends before tribute readiness can appear. Bar (c)
conflicts with bar (b): the better the sitting, the less
reachable the tribute. The bar measured a deed the win itself
makes unreachable, on a band where the win comes first.

Per §14 the verdict stands at DIAG-NO-GO DELIVERED-TRIBUTE —
a miss is a NO-GO, never re-scored against a friendlier metric
mid-run, and the 8/8 wins are a headline secondary, not a
rescue of bar (c). But the diagnostic question — the thing this
arm was frozen to decide — is answered by the bars that could
see it, and the answer is unambiguous: lesser 3/8 → 8/8 at the
before-leg days, day-identical on all 8 seeds; wave-4 fought
1/8 → 8/8; wins 3/8 → 8/8. **The buy-out causes the wave-3
stall.** It is not reshuffle: reshuffle does not reproduce the
before-leg lesser days exactly on 8/8 seeds. The mechanism is
the day-1 state change itself — the 8,000-kcal spend and the
banked deed reshuffle the trajectory from the first dawn, and
without it the villages climb exactly as their competent twins
did.

## §6. Balanced panel (column compare)

`balance-panel.js` panel mode for competent-sit-nobundle (8
seeds, 150d, 8 cases, 0 cached jobs; sourcesStable true,
neutrality proof matches with zero warnings; observer and
contract digests identical to the sitpolicy-after panel).
`comparePanels` refuses cross-policy panels by design, so the
comparison is the column compare
(`scripts/compare-bundledefer-panels.js`): competent-sit column
vs competent-sit-nobundle column, paired by seed through the
scorecard's own `compareMetric` over the same 23-metric
contract. Full table: `bundledefer-panel-compare.md`.

- **Decision: review_required** (screen only, 8 pairs — not
  confirmation-sized).
- Table win rate 0.375 → 1 (+0.625, 95% exploratory interval
  0.25 to 0.875) — **change_signal**.
- Table entry / sitting 0.375 → 1, no_material_signal
  (direction higher, improvement).
- National scale access 0 → 0, no_material_signal.
- Village deaths/run 42.6 → 73.75 (+31.1) —
  **regression_signal**; player deaths/100d 1.41 → 2.87 —
  **regression_signal**. The no-bundle villages fight more and
  die more — the cost of climbing, and the before leg was
  bloodier still (86.9 village deaths/run). The regression
  flags name the price, not a defect: the same villages that
  win 8/8 are the ones dying 73.75/run.
- First bearer alive through day 60: 0.5 → 0.25 —
  **regression_watch**. Eligible NPC named-class access
  0.338 → 0.254 — **regression_signal**. Mean living NPCs
  9.22 → 8.85 — **regression_watch**. Same story: the climb
  costs the first bearer and the NPC class spread.
- Player named-class access 0.75 → 1, first bearer alive
  through day 30: 0.75 → 1 — both improvements, no material
  signal.
- Table reach (raw, display only): invitations observed 3/8 →
  8/8; sittings 3/8 → 8/8.
- Panel wave reach (unlocked, display): before-leg panel
  4,4,4,5,4,4,4,5; after-leg panel 4,5,4,3,3,3,3,3; this leg
  4,4,4,4,5,4,4,4.
- The panel is the instrument, not the judge (§15). Its
  review_required (three regression signals + three watches)
  is an investigation note, not a re-score: the frozen verdict
  stands at DIAG-NO-GO DELIVERED-TRIBUTE.

**Wave-measure correction (for the next run's citations):**
the sitpolicy evidence §3 "wave-4 3/8" for the after leg is the
panel's UNLOCKED count (maxWaveUnlocked). The deed gate's
FOUGHT count (waves actually faced, w4 > 0 in the snapshots)
reads 1/8 for that leg (only 113602 ever faced a wave-4
monster). The analyzer in this arm computes the fought count
for all three legs consistently — before 8/8, after 1/8, this
leg 8/8 — so the recovery is 1/8 → 8/8 fought, stronger than
the unlocked comparison suggests. Cite the fought count going
forward; the unlocked count is a different measure (waves the
escalation reached, not monsters faced).

## §7. Telemetry deviation check

`node scripts/telemetry-check.js --baseline .../telemetry-baselines/scale-wall.json --current 'evidence/2026-11-28/perseed-bundledefer-a-arm/s*.json' --metrics national,table,wins,exiled --sweep-rows`
(the `--sweep-rows` flag matters: without it the checker reads a
literal `wins` field, finds none, and reports a spurious "wins
disappeared → current 0"; with it the alias `wins → won` applies):

- Wall: `table=8/8 entered=8/8 won=8/8` (8 seeds).
- LOUD: national disappeared: baseline 12 → current 0.
- No table/wins swing lines fired: baseline 16 → current 8
  (−50%) stays inside the checker's swing threshold, unlike the
  sitpolicy leg's −81% (16 → 3).

**Verdict: regime artifact, not a bug.** The baseline's own
`_regime` note labels it "winseat — full win-side win stack"
and forbids comparing pre-seat substrates against it. The
sitting policy moved wins 0/8 → 8/8 on its own band — above the
structural ~0 the note expects, and the first full-band win
rate on a competent substrate. No baseline roll-forward —
coordinator say-so required, not requested.

## §8. Metric review (§14)

- The frozen bars measured what they claimed, except bar (c).
  Lesser ≥6/8 and seated-given-lesser ≥3/4 split the ladder from
  the sitting exactly as sitpolicy §8 prescribed, and both passed
  decisively (8/8 and 8/8). The bundle check (0 attempts) held.
  The instrument bars (coverage 1.00, reconciliation 0, errors
  0, determinism byte-identical) held.
- Bar (c) — tribute ≥1/8 — was mis-designed for a sit arm: it
  conflicts with prompt sitting, because the win ends the run
  before tribute readiness appears (before-leg first-ready days
  105/120/129 vs win days 90–97). A tribute bar on a sit arm
  should be judged on readiness rather than delivery, or
  restricted to seeds that do not win before day 105, or
  dropped as a GO bar and kept descriptive. Proposing the
  revision for the NEXT run, per §14 — not applied here.
- The miss is DIAG-NO-GO, never re-scored. The 8/8 wins do not
  overturn bar (c); they are the headline secondary. The
  diagnostic answer (buy-out causes the stall) rests on bars
  (a), (b), and the wave-4 fought count, which all passed.
- The panel's three regression signals (village deaths, player
  deaths/100d, NPC named-class access) are the price of the
  climb, quantified: the before leg paid more (86.9 deaths/run)
  for 0 wins; this leg pays 73.75 for 8 wins. A future arm that
  tries to keep the climb while cutting the death price has its
  baseline here.
- Confirm 12–16 seeds: **not warranted on the frozen bars**
  (the pilot missed bar (c)), but the diagnostic question is
  settled — a confirm would re-prove a recovery that is already
  day-identical on 8/8 seeds. The next spend on this axis is
  the national road, not a re-confirm of the bundle question.
  If a future run re-bars the tribute, a confirm of the
  no-bundle variant on 12–16 seeds is the shape to use.

## §9. What remains open

1. **National road:** 0/8 on all three legs; the scalerank-a wall
   stands. The sitting policy cannot help a village that never
   reaches national, and the full seat stays unreachable on this
   band. The next arm on the axis is the national road, not the
   bundle.
2. **Tribute bar revision (metric review, §8):** the tribute
   delivery bar conflicts with prompt sitting. Next run should
   re-bar it (readiness, not delivery — or delivery only on
   seeds that survive past day 105) before judging any sit arm
   on it again.
3. **Waiting-talk variety (census §7, still open):** the wait
   is now voiced through its blockers (encounter/contest), but
   the fireside pool still never talks about the climb or the
   wait beyond one line. Untested on a village that earns the
   seat early and waits long — this band waits 27–51 days and
   the fire stays quiet about it.
4. **Court beats:** 0 staged on this band, so the answer mapping
   is proven only in the fake-Game unit legs, not live. Same for
   the drain carve-outs (trial refusal, conscript refusal,
   own-character seat pick) — unit-proven, not live-proven.
5. **Feast-bundle stage question (filed in sim-findings.md):**
   a bundle bought at stage 0/1 satisfies the stage-3 feast deed
   (`_ladderFeastBundleDone` accepts any bundle flag regardless
   of stage). Steve-call whether the deed should require a bundle
   banked at stage 3. This arm's evidence strengthens the
   question: the day-1 buy-out does not merely bank a deed, it
   reshuffles the whole climb — the deed's stage-agnosticism is
   load-bearing, not incidental.
6. **Death price of the climb:** village deaths/run 73.75 for
   8 wins vs 42.6 for 3 wins on the sit leg. Whether the climb
   can be kept while cutting the death price is the next
   balance question on this axis — the lever would be combat
   survivability, not the bundle.

## Attachments

- Prereg (frozen + §6 metric-review fill):
  `evidence/2026-11-28/sim-bundledefer-a-prereg.md`
- Corpus (competent-sit-nobundle):
  `evidence/2026-11-28/perseed-bundledefer-a-arm/` (8 rows +
  summary.json)
- Analyzer verdict: DIAG-NO-GO DELIVERED-TRIBUTE (lesser 8/8,
  seated-given-lesser 8/8, tribute 0/8, pool 8/8, coverage 1.00,
  reconciliation 0, instrument errors 0, bundle attempts 0)
- This-leg panel:
  `evidence/2026-11-28/bundledefer-panel-after/panel.json.gz`
- Column compare: `evidence/2026-11-28/bundledefer-panel-compare.json` /
  `.md` (decision review_required)
- Proof test: `scripts/test-bundledefer-a.js` — 89/89 green,
  including the bundle no-op (zero engine calls where the
  buy-out would fire), the 30d determinism pair, and the
  two-phase live sit that won on day 96 via the feared path.
- Analyzer selftest: `node scripts/analyze-bundledefer-a.js
  --selftest` — 41/41 green.
