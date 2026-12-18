# sim-sickconfirm-b — evidence (sickfloor fresh-screen confirm)

**Verdict: NO-GO GUARDRAIL under the frozen prereg — and the
miss is exactly one clause. Treatment FRAGILEFLOOR=3 vs
control =2 on 16 fresh-screen fragile villages, competent,
150d: primary PASS with room (lost 1<3, sickness people
deaths 5<8 strict, national 15>11), people-trade PASS
(83 ≤ 97), substrate/mechanism PASS hard (516 exemptions,
147 care picks, 253 sick-present floor seed-days, 15/16
seeds), validity clean. Guardrails FAIL on wave5-faced
alone: 3 vs control 5, bar ≥ control−1 = 4. Every other
guardrail clause passes (subsistence 7≤14, wins 15≥12,
sat 15≥12, full 1≥−1, median 93≥85.5d, traj 1,143≥1,077,
filler 11.48%≤12.29%). Bars bind (§14): no flip, not
flip-eligible, fragile-floor family parks pending a new
mechanism or a new prereg — the wave5-faced clause is
named in metric review as the candidate revision for a
NEXT run, never a re-score of this one.** Prereg
`sim-sickconfirm-b-prereg.md` committed before any sim
(`3d7d01815` post-rebase; originally `8b71d30b1`);
instruments `3725b145d`; screen final `514c20464`; paired
corpus+panel `dc5ecd1ad`. No src/js change, no flip,
gate stays opt-in, Loop A files untouched.

Adoption note: this arm was finished by adoption worker
for run fleshout-loop-b-20261213T0230Z after the 0030Z
worker timed out in screen phase. Screen was still
running detached on adoption; monitored, never
duplicated. A VM restart at ~03:18Z killed the detached
screen mid-wave 253361–392 (9 seeds done, log lost);
heartbeat re-established first, only the 23 missing seeds
re-run under identical screen conditions. Paired legs ran
fresh after selection, exactly per prereg.

Anchor disclosure: screen and paired legs ran on the
prereg substrate (base master `dfb0c37fb` era; per-corpus
anchorCommit recorded, paired anchor `9b7ccd02b`
pre-rebase). Master advanced during the long screen
(competent.js, conversation.js, table.js,
villager-agency.js, win-plan.js changed). Paired legs were
kept on the screened substrate so selection, policy, and
sole variable (FRAGILEFLOOR) stayed identical across
screen→paired; the branch was rebased onto master
`7d22341e2` after the corpus commit for landing, and
proof re-ran green post-rebase (64/64, analyzer selftest
17/17). The verdict is therefore a confirm on the
screened substrate, not a measurement of today's
competent policy.

## Screen (frozen design, executed verbatim)

Shipped defaults (FRAGILEFLOOR unset), competent, 60d,
pool order, waves of 32. Pool 253101–253328 yielded
14 fragile (<16), so the declared extension block
253329–253456 screened in waves until the 16th fragile
was in hand: **324 screened total, 17 fragile
(pc20–50 < 1,000), selected = first 16 in pool order**
(253410 is census, not selected). Incidence 17/324 =
5.2% (pool 14/228 = 6.1%, extension 3/96; two extension
waves yielded zero). Validity clean throughout
(validityBad []). Selected, with screen pc20–50:
253107 (952), 253109 (622), 253124 (988), 253172 (568),
253175 (760), 253187 (799), 253192 (669), 253193 (664),
253231 (885), 253240 (974), 253248 (716), 253256 (884),
253278 (900), 253298 (855), 253407 (665), 253409 (686).
Screen summary JSON committed for all 324; per-seed
screen JSONs committed for the selected 16 only, the
other 308 pruned per prereg (reproducible from
seeds+anchor). Selection recomputed by the analyzer from
the screen corpus, not hand-copied.

## Frozen bars (paired n=16, =2 → =3) — exact

| Bar | Rule | Result | Pass |
|---|---|---|---|
| 1 Substrate/mechanism | 16/16 both legs; floorPicks ≥40; ≥8/16 seeds floor; exemptions ≥20; carePicks ≥6; ≥6/16 seeds exemption; ≥20 sick seed-days | 16/16; **944**; 16/16; **516** (417 heal + 99 self); **147**; 15/16; **253** | pass |
| 2 Primary | lost T≤C; sickness deaths T<C strict; national T≥C | lost **1<3**; sickness **5<8**; national **15>11** | pass |
| 3 People-trade | people T ≤ max(C×1.05, C+5) = 97 | **83** (C 92) | pass |
| 4 Guardrails | subsistence ≤C+2; wins/sat/full/wave5-faced ≥C−1; median ≥C−5d; traj ≥C×0.90; filler ≤C+3pp | subs 7≤14; wins 15≥12; sat 15≥12; full 1≥−1; **wave5-faced 3<4 FAIL**; median 93≥85.5; traj 1,143≥1,077; filler 11.48%≤12.29% | **fail (wave5-faced only)** |
| 5 Validity | labels exact (screen unset, C '2', T '3'), competent all legs, 0 instrument errors, proof+selftest green, selection analyzer-recomputed | validityBad []; proof 64/64 pre- and post-rebase; selftest 17/17 | pass |

Class ordering (substrate → primary → people-trade/
guardrails → validity): **NO-GO GUARDRAIL**.

Zero-exemption hole census (not a bar): exactly one
zero-exemption seed, 253192, kind **no-occasion**
(0 sick-present floor days; identical both legs:
national/sat-lesser, people 3=3, traj 6,209=6,209).
Hole-(a) sick-present count = **0/16** — the 245171
pattern did not recur; every seed where fever and thin
bins coincided got labor division. Forage+traps
objective-days census (not a bar): 1,913 T vs 1,466 C.

## Per-seed (control =2 → treatment =3)

| Seed | days C→T | people C→T | sickness C→T | subs C→T | traj C→T | floor C→T | exempt/care/sickDays T | scale/table C→T |
|---|---|---|---|---|---|---|---|---|
| 253107 | 92→95 | 14→4 | 0→0 | 0→0 | 4,348→2,787 | 28→7 | 7/2/6 | regional/lesser→national/lesser |
| 253109 | 102→92 | 4→4 | 0→0 | 0→0 | 3,006→1,434 | 78→53 | 38/10/14 | regional/lesser→national/lesser |
| 253124 | 112→90 | 3→1 | 0→0 | 0→0 | 4,740→935 | 67→104 | 68/18/25 | national/lesser = |
| 253172 | 90→100 | 5→5 | 0→0 | 0→0 | 1,153→690 | 87→105 | 22/6/7 | regional/lesser = |
| 253175 | 96→91 | 13→14 | 3→2 | 5→1 | 846→1,667 | 60→25 | 12/6/13 | national/lesser→national/full |
| 253187 | 54→78 | 8→16 | 3→1 | 3→5 | 1,397→780 | 20→46 | 3/1/18 | regional/lost→national/lost |
| 253192 | 91→91 | 3→3 | 0→0 | 0→0 | 6,209= | 48=48 | 0/0/0 | national/lesser = |
| 253193 | 94→94 | 4→5 | 0→1 | 0→0 | 1,022→914 | 76→75 | 75/24/45 | national/lesser = |
| 253231 | 95→97 | 1→5 | 0→0 | 0→0 | 876→3,321 | 77→21 | 16/4/7 | national/lesser = |
| 253240 | 86→90 | 9→8 | 0→0 | 2→1 | 1,022→816 | 37→44 | 8/3/7 | national/lost→national/lesser |
| 253248 | 40→98 | 6→2 | 2→1 | 2→0 | 702→617 | 20→102 | 26/5/53 | regional/lost→national/lesser |
| 253256 | 89→93 | 2→3 | 0→0 | 0→0 | 1,240→2,373 | 69→42 | 9/3/2 | national/lesser = |
| 253278 | 89→90 | 6→1 | 0→0 | 0→0 | 2,978→769 | 46→95 | 131/38/28 | national/lesser = |
| 253298 | 97→99 | 1→2 | 0→0 | 0→0 | 748→1,146 | 116→69 | 15/4/4 | national/lesser = |
| 253407 | 90→96 | 13→6 | 0→0 | 0→0 | 1,842→6,258 | 63→29 | 21/9/6 | national/lesser = |
| 253409 | 90→93 | 0→4 | 0→0 | 0→0 | 609→1,140 | 139→79 | 65/14/18 | national/lesser = |

Wave5-faced autopsy (the failing clause): control faced
wave 5 on 253175, 253231, 253240, 253278, 253407;
treatment on 253175, 253240, 253278. The two lost
facings — 253231 and 253407 — **won both legs**; under
treatment their maxWave stopped at 4 (won before wave 5
unlocked/faced), days 95→97 and 90→96, national both
legs. No village was harmed into not facing wave 5; two
villages finished before it. Wave5 unlock likewise
4 T vs 6 C (census, not a bar); wave4 unlock 16 T vs
15 C.

## Wall numbers (paired 16 selected, fragile substrate)

| | Control =2 | Treatment =3 |
|---|---|---|
| National / sat (full/lesser) / wins | 11 / 13 (0/13) / 13 | 15 / 15 (1/14) / 15 |
| Table offered | 16 | 16 |
| Wave-4 / wave-5 unlock / wave-5 faced | 15 / 6 / 5 | 16 / 4 / 3 |
| Composite | 29 | 34 |
| Lost / median survival | 3/16, 90.5d | 1/16, 93d |
| People deaths (sickness / subsistence) | 92 (8 / 12) | 83 (5 / 7) |
| Total / player-flagged deaths | 970 / 27 | 965 / 35 |
| Filler share | 9.29% | 11.48% |

Convergence readout: ordinary-play convergence is NOT
claimed — these are fragile-selected villages on the
prereg substrate, gate opt-in, no flip. Within that
substrate the guard did everything the primary asked
(two villages rescued from loss: 253240, 253248; one
lesser→full upgrade: 253175) and the run still NO-GOs
on the frozen guardrail. Convergence state: **parked**
(fragile-floor family, per prereg miss rule).

## Sense-testing

Labor division reads as people in shape and scale:
exemptions on 15/16 seeds, care picks 147, objective
census stays varied both legs (treatment objective-days:
WATER 3,346, FORAGE 1,905, EXPLORE 1,576, GUARD 1,414,
LEAVE 1,299, HAVEN_CHORE 1,181, VISIT 801, EAT 679 —
nobody a chore automaton; HAVEN_CHORE did not balloon
despite care picks, same pick-event vs daily-snapshot
distinction sickfloor named). Idle objective-days are
large both legs (4,153 C / 4,082 T) — a pre-existing
substrate shape, not a treatment effect, named here.
Voice truthful by proof (care sample: "Bins are thin,
but the fever needs hands here. I'll stay." / "Stores
low and sickness in the hall — my place is with the sick
today." / "Others can forage. Someone has to sit with
the feverish."; sick named only when sick present,
proof-asserted 64/64). In-corpus dialogue sampled
(253248 treatment): memory callbacks ("We never finished
talking about wanting to prove they're useful — we got
cut off, 3 days back"), wound help-seeking ("This wound
— I can't clean it properly one-handed. Could you take
a look?"), kindest-thing and before-hands questions —
villagers read as people with histories, not quest
terminals. Departure floor/care lines are not captured
by the sysSays recorder (same recorder limit as
sickfloor), so in-sim floor voice rests on proof+stats.

## Panel + telemetry

Balanced panel (§15) attached (`sickconfirm-b-panel.md`):
decision `review_required` (compare exit 2 as expected);
table win rate 0.8125→0.9375 (`change_watch`), national
0.6875→0.9375, community loss 0.1875→0.0625, village
deaths/run 60.625→60.3125, deaths/100d 72.72→65.46 —
all other observed metrics `no_material_signal`, rest
`not_observed` (pseudo-policy builder scope, as
sickfloor). Panel is instrument; prereg bars are judge,
and the panel contains no wave5-faced metric — it cannot
see the clause that failed. Telemetry vs scale-wall
baseline, verbatim refusal: "telemetry-check: refusing
recorder-corpus input: all 16 --current rows carry
top-level anchorCommit, so they are sweep recorder rows,
not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here.
Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." Baseline not
rolled; no LOUD lines beyond the refusal.

## Metric review (§14)

No re-score; the miss stands. Observations for the NEXT
prereg, never this one: (1) **wave5-faced as a ≥C−1
guardrail penalizes winning early** — both lost facings
were villages that won both legs and finished before
wave 5 under treatment, while wins/sat/full/national all
rose. A future bar should count "wave5 faced OR won
before wave5" (or unlock-or-win) so finishing faster is
not scored as reachability loss; reachability intent is
preserved because a village that neither faces wave 5
nor wins still counts against. (2) Sickness margin is
again concentrated (253175 3→2, 253187 3→1, 253248 2→1,
253193 0→1 the other way; 11/16 seeds zero sickness both
legs) — the guard's pooled effect rides on villages
where fever actually kills, while its national/lost
effect is broader than the sickness channel alone.
(3) Player-flagged deaths rose 27→35 while people deaths
fell 92→83 — succession churn in longer/winning runs;
worth a census line in any successor prereg, not a bar
invented after the fact. (4) Filler share rose
9.29%→11.48% (within bar) alongside more convo turns —
watch if a successor tightens it. Convergence:
**parked** — mechanism confirmed at scale, frozen
guardrail missed; family needs a new mechanism or a
Steve-approved re-prereg with the wave5 clause revised,
not another run of the same bars hoping for a different
wave5 draw.

## Village assessment

Who thrived: 253248 is the rescue the pilot never
produced — control died d40 regional/lost (sickness 2,
subsistence 2); treatment, with 53 sick-present floor
days and 26 exemptions, lived to d98, national, sat
lesser, won, people deaths 6→2. 253240 likewise
lost→won (national both legs, sat under treatment).
253175 upgraded lesser→full with subsistence deaths
5→1. 253278 buried 1 instead of 6 under the heaviest
guard engagement (131 exemptions, 38 care picks).
Who died and why: 253187 is the remaining loss — guard
barely engaged (3 exemptions, 1 care pick despite 18
sick-present days; heal-capable hands rarely at the
lottery), sickness fell 3→1 and the village bought
d54→78 and reached national, then died anyway with
people deaths 8→16 (wounds, wild, contest, starvation)
— living longer without winning, the sickfloor 245180
shape at confirm scale. Blank filled: the zero-exemption
hole did not recur (0 sick-present holes in 16), and
labor division rescues fragile villages when it engages.
Blank remaining: villages where heal-capable hands
almost never reach the floor lottery (253187 shape) get
almost nothing; and the family is parked by a guardrail
that counts early wins as lost wave-5 reach.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — scale wall / fragile villages —
  sim-sickconfirm-b fresh-screen confirm (324 screened,
  17 fragile, 16 selected, paired FRAGILEFLOOR=2 vs =3
  competent 150d) = **NO-GO GUARDRAIL, sole clause
  wave5-faced 3<4**; primary pass (lost 1<3, sickness
  5<8, national 15>11), people 83v92, wins/sat/full
  15/15/1 vs 13/13/0, median 93v90.5d, guard engaged
  516 exemptions / 147 care / 253 sick seed-days / 15-16
  seeds, zero sick-present exemption holes, panel
  review_required. Both lost wave5 facings won both legs
  and finished before wave 5 under treatment — metric
  review proposes faced-or-won-early for a NEXT prereg.
  No flip; family parked per prereg miss rule.
- [open] 2026-12-12 — villager objectives — idle
  objective-days ~4.1k pooled both legs in sickconfirm
  corpus (largest single kind); pre-existing substrate
  shape, not treatment-caused (4,153 C / 4,082 T).

## Files

Prereg `sim-sickconfirm-b-prereg.md` (`3d7d01815`);
instruments `scripts/sickconfirm-field-driver-b.js`,
`scripts/analyze-sickconfirm-b.js` (selftest 17/17),
`scripts/build-sickconfirm-b-panels.js`,
`scripts/test-sickconfirm-b.js` 64/64 (`3725b145d`);
screen wave summaries + final `sickconfirm-b-screen.json`
+ selected screen corpus `perseed-sickconfirm-b-screen/`
(16 files) (`514c20464`); paired corpora
`perseed-sickconfirm-b-{before,after}/` (32 files),
`sickconfirm-b-paired-analysis.json`, panel
`sickconfirm-b-panel.md` + `.json` + `-{before,after}.json.gz`
(`dc5ecd1ad`). Rebased onto master `7d22341e2`, proof
64/64 + selftest 17/17 post-rebase. No push/bump/merge/
release/live — coordinator lands. Findings in evidence
only per prereg (coordinator appends sim-findings.md).

## Adoption note — 2026-12-18 (Loop B run fleshout-loop-b-20261218T1930Z)

Merged by adoption: the original Dec 13 run finished this
branch (`sim-sickconfirm-b`, evidence commit `400450d86`,
base `7d22341e2`) but it was never merged; lock/claim sat
5 days. On 2026-12-18 the 10 commits were cherry-picked
(rebase-equivalent, messages preserved) onto current
master `5fb9d2f24` as branch `sim-sickadopt-b` — clean,
no conflicts, scripts+evidence only, no `src/` changes.
Proofs re-run on the rebased tree: `test-sickconfirm-b.js`
64/64 passed, analyzer `--selftest` 17/17 — green despite
master drift since Dec 13 (seekflip defaults ON,
conversation fix); no instrument changes were needed.
Corpus numbers, frozen bars, and verdict are unchanged
from the Dec 12–13 substrate: **NO-GO GUARDRAIL,
wave5-faced 3<4 sole miss; primary pass; family parked;
no flip.** Findings section above left intact for the
coordinator to append to sim-findings.md.
