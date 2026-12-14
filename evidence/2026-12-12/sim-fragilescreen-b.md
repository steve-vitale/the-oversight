# sim-fragilescreen-b — evidence (fragile-verified screen + sustained-thinness floor)

**Verdict: NO-GO killed-at-pilot, class CONCEPT-DEAD under the
frozen prereg — the screen staged the substrate this time
(10/128 control-fragile villages, incidence 7.8%) and the
sustained-thinness floor fired hard on them (434 floor picks,
all 8 pilot seeds, 80 distinct pick days, median pick day 40),
yet the primary bar failed on its first clause: treatment lost
2 villages vs control 1. Subsistence deaths (2v8), people
deaths (40v44) and pantry trajectory (1,069v960, +11%) all
moved the intended way — but a fragile village that would have
lived died, and the national guardrail also missed (6v8, bar
≥7). No confirm spend (pilot miss; only 2 further selected
seeds in hand besides). Gate stays opt-in; no flip.**
Prereg `sim-fragilescreen-b-prereg.md` committed `1c9baf37c`
before any sim; instruments `10258632f`; screen corpus
`2883c9146`/`c6aee7d7a`/`109279c1e` (1930Z worker, cancelled
mid-screen at 97/128 committed + 16 untracked) completed by
the 2130Z adoption-finish worker: missing 15 pool seeds run,
corpus committed `b2c7c61be` + `190f7af66`; lever+proof
`f30be478d`; pilot corpora+panel `0a42d3b23`. Organic shipped
defaults both legs, risk-aware, 150d win/loss-truncated, sole
variable FRAGILEFLOOR unset (screen control) vs =2 (treatment)
vs =0 (equiv). Proof `scripts/test-fragilescreen-b.js`
**45/45** (fragilefloor proof still **28/28**); analyzer
`--selftest` **13/13**; equiv FRAGILEFLOOR=0 vs screen control
**8/8 identical** on outcome fields + deaths + samples.

## Screen census (128 control villages, pool 245101–245228)

Selected (control pc20–50 median <1,000, definition unchanged):
**10** — pilot first 8: 245107 (873), 245150 (900), 245163
(707), 245165 (950), 245171 (925), 245174 (802), 245180 (942),
245212 (916); next 2: 245219 (957), 245224 (845). Incidence
7.8% (pool pc20–50 median 3,251, min 707, max 10,225; next
unselected 1,137 — the fragile tail is real but thin).

Wall numbers, whole screen (ordinary unshaped villages):
national **107/128**, table offered 128, sat **125** (full 15,
lesser 110), wins **125/128**, wave-4 unlock 128, wave-5
unlock 70, wave-5 faced 54, median survival **92d**, lost
**3** (245171 selected; 245179 pc1,512 and 245182 pc2,135 not
selected — their collapses came after the d20–50 window),
people deaths 717, player-flagged 271, total deaths 10,413,
composite 301, filler share 12.2%-class. Validity clean
(`validityBad: []`).

Selected villages' control fates: 9 of 10 still won and sat
lesser, 9 national (245224 regional); only 245171 was lost
(d75, starvation cascade: 5 starvation + 1 thirst of 13 people
deaths). Fragile-by-the-marker mostly means "thin early, then
recovers" under current defaults — exactly one pilot village
was actually dying of it.

## Lever as built (one file: src/js/villager-objectives.js)

Opt-in `FRAGILEFLOOR=2` sustained mode exactly as frozen;
unset/=0 exact old behavior (no history/stats/voice/RNG), =1
fragilefloor one-day trigger unchanged with no history write.
Perception-only inputs (`objResourceBelief` believed pantry +
headcount; unknown fails closed, no sample). Each villager
keeps believed samples on their objective record
(`o.ffThinDays`, one per calendar day at the first lottery
pick with known belief; early-return picks record nothing).
Floor fires iff today believed <1,500 kcal/capita AND window
[today−6, today] holds ≥3 thin sample-days incl. today, or ≥2
empty-ish (<500) incl. today. Effect identical to =1 (FORAGE
floor 2.8/3.8/4.6 character-bent, min 1.2, max-merge; TRAPS
2.4 for snare/pit knowers). Sustained truthful voice on
floor-carried picks only ("The bins have been thin for days
now. I'm going out." / "Day after day the stores stay low…" /
"I've watched the bins stay thin all week…" / "Thin stores
again this morning — that's too many mornings…"), deterministic
vid+day, zero extra RNG. Stats gain `sustainedPicks` (=2 floor
picks). Proof covers every prereg case: unset/=0 identity,
=1 one-day fire + no history, =2 transient 1st/2nd thin
morning no fire/no voice/no stats, 3rd-morning fire, empty-ish
two-morning fire, recovery standdown + recovered sample
recorded, unknown belief closed (live pantry ignored, no
sample), stale believed thin trusted, traps gate, voice
rotation.

## Frozen bars (pilot 8 selected, paired) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Substrate | 8 selected; floorPicks ≥20; ≥4/8 seeds w/ pick; ≥5 distinct pick days | 8/8; **434**; **8/8**; **80** days (min 13, median 40, max 94, 89.9% ≤d80) | pass |
| Primary | lost T≤C; subsistence T≤C; traj ≥C×1.10 or people T<C | lost **2>1**; subsistence 2≤8; traj 1,069≥1,056 and people 40<44 | **FAIL (lost)** |
| Guardrails | people ≤max(×1.10,+5); lost ≤+1; national/wins/sat/full/wave5-faced ≥−1; median ≥−5d; filler ≤+3pp | people 40≤49; lost 2≤2; national **6<7**; wins 6≥6; sat 6≥6; full 1≥−1; wave5-faced 1≥0; median 89.5≥85; filler 13.78%v13.64% | **FAIL (national)** |
| Validity/equiv | residual 0, labels exact, equiv 8/8, proof green | clean; equiv 8/8 identical; 45/45 | pass |

Class is CONCEPT-DEAD by the frozen ordering (substrate and
mechanism staged, primary failed on the merits); the national
guardrail miss is named alongside, not re-scored. Forage+traps
objective-days census (not a bar): 515v429.

## Per-seed (control → treatment)

| Seed | pc20–50 C | traj C→T | people C→T | subs C→T | forage-days C→T | floor (desp) | scale/table C→T | days C→T |
|---|---|---|---|---|---|---|---|---|
| 245107 | 873 | 963→899 | 1→6 | 0→0 | 59→72 | 80 (59) | national/lesser→national/full | 99→90 |
| 245150 | 900 | 957→1,108 | 6→6 | 0→0 | 55→131 | 82 (52) | national/lesser = | 89=89 |
| 245163 | 707 | 812→1,798 | 3→4 | 1→0 | 27→53 | 33 (16) | national/lesser = | 90→94 |
| 245165 | 950 | 950→2,955 | 9→5 | 0→0 | 53→31 | 15 (6) | national/lesser = | 97→89 |
| 245171 | 925 | 688→1,029 | 13→5 | 6→0 | 103→36 | 24 (19) | national→regional, lost= | 75→47 |
| 245174 | 802 | 1,063→1,353 | 3→2 | 0→0 | 31→68 | 70 (39) | national/lesser = | 91→90 |
| 245180 | 942 | 1,221→805 | 7→9 | 1→2 | 55→35 | 16 (11) | national/lesser→regional/lost | 90→39 |
| 245212 | 916 | 1,154→909 | 2→3 | 0→0 | 46→89 | 114 (79) | national/lesser = | 90=90 |

The two lost treatment villages die of sickness, not empty
bins: 245180 treatment buried 6 sickness + 2 starvation by
d39 (control: won d90, 1 starvation) and 245171 treatment
lost at d47 with 5 people deaths, all sickness/bad belly, zero
subsistence (control starved slowly to d75). The floor
demonstrably fed people — subsistence deaths fell 8→2, the
starvation cascade in 245171 never happened — but the labor
shift perturbed who was where when sickness moved, and two
villages collapsed earlier/for other reasons. That is the
concept failing as staged: more food labor in thin villages
does not convert into villages surviving, because the binding
killer in these villages is sickness interacting with
disrupted routines, not calories alone. (Butterfly caveat
named honestly: n=8, two village fates flip the primary; the
frozen bar is the bar.)

## Wall numbers (pilot 8 selected)

| | Control | Treatment |
|---|---|---|
| National / sat (full) / wins | 8 / 7 (0) / 7 | 6 / 6 (1) / 6 |
| Wave-4 / wave-5 unlock / wave-5 faced | 8 / 1 / 1 | 6 / 2 / 1 |
| Composite | 16 | 14 |
| Lost / median survival | 1/8, 90d | 2/8, 89.5d |
| People / total / player-flagged deaths | 44 / 429 / 14 | 40 / 414 / 12 |
| Filler share | 13.64% | 13.78% |

Convergence readout: ordinary villages in the full screen won
125/128 and reached national 107/128; this arm says the
fragile tail is not rescued by sustained food-labor pressure.
Organic convergence unchanged by this lever (opt-in, no flip).

## Sense-testing

Proof-fixture sustained voice quoted above; variants rotate
(3 distinct lines in the rotation fixture), fire only on
sustained floor picks, never on a first dip (proof-asserted),
stand down on recovery. In-corpus departure lines are not
captured by the driver's sysSays recorder (0 sustained-voice
hits either leg — same recorder limit fragilefloor named), so
in-sim voice is verified by proof + stats, not quoted from
corpus. Labor shift reads as people, not thermostat, in shape:
floor picks start d13–29 per seed (after mornings of thin
bins, never day-one), cluster through the thin stretch
(median d40, 89.9% ≤d80), and stop when villages recover or
die; objective census still shows varied lives (WATER, GUARD,
HAVEN_CHORE, VISIT, EXPLORE all present alongside FORAGE) —
nobody became a forage automaton. What does NOT read well is
the outcome story: villagers who watched the bins and went out
fed their village and buried it anyway, of sickness.

## Panel + telemetry

Balanced panel (§15) pilot attached
(`fragilescreen-b-panel.md`): decision `review_required`
(compare exit 2 as expected); table win/entry/sitting
0.875→0.75 (`regression_watch`), national 1→0.75
(`regression_watch`), community loss 0.125→0.25
(`regression_watch`), village deaths/run 53.6→51.8
(`no_material_signal`), deaths/100d 59.5→69.8
(`regression_watch`). Panel and prereg bars agree in direction.
Telemetry vs scale-wall baseline, verbatim refusal:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." Baseline not rolled; no LOUD lines beyond the refusal.

## Metric review (§14)

Metrics held; no re-score. The screen design worked as
ordered by fragilefloor's metric review: fragile-verified
selection staged 10 real fragile villages from a 128 pool
(7.8% incidence — a successor screen wanting 16 selected
should budget ~205+ pool seeds), sustained trigger fired only
on watched-thin bins (434 picks, median d40 vs fragilefloor's
late/transient dips), mechanism read (floorPicks + pick-day
distribution) was clean. Two observations for the NEXT run,
never this one: (1) pc20–50<1,000 selects mostly
recover-anyway villages (9/10 won control) — the marker finds
thin-early, not dying; a rescue question may need a harsher
cut (e.g. pc<800, or thin + subsistence deaths in control)
declared in prereg, accepting a bigger screen. (2) The two
non-selected lost villages (pc 1,512 / 2,135) collapsed after
d50 — early-window thinness is not the only collapse shape.
Convergence: **killed-at-pilot** (concept), fragile-rescue via
food-labor floor **parked** — do not re-roll without a new
mechanism (e.g. sickness-aware labor, medic pairing), per
§14a CONCEPT-DEAD discipline.

## Village assessment

Who thrived: six of eight pilot villages won under treatment
(one, 245107, upgraded lesser→full seat); 245163 and 245165
tripled-ish their pantry trajectory (812→1,798; 950→2,955)
with fewer or equal deaths. Who died and why: 245171's people
stopped starving (6 subsistence→0) but sickness took the
village by d47; 245180, a control winner, collapsed d39 under
a sickness run (6 of 9 people deaths) the labor shift did
nothing to prevent and plausibly perturbed. Blank filled:
fragile villages can now be found on purpose (screen recipe +
incidence), and the sustained floor mechanism exists,
perception-gated, voiced, equiv-clean. Blank remaining:
fragile-village rescue itself — calories were not the binding
constraint once staged; sickness/routine disruption is the
named suspect for any successor.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — scale wall / fragile villages —
  sim-fragilescreen-b: screen 245101–245228 found **10/128
  control-fragile** (pc20–50<1,000, incidence 7.8%; wins/sat
  125/128, national 107/128, lost 3, median 92d); pilot
  FRAGILEFLOOR=2 sustained floor on first 8 selected =
  **NO-GO CONCEPT-DEAD killed-at-pilot**: floorPicks 434
  (8/8 seeds, median pick d40), subsistence 2v8, people 40v44,
  traj 1,069v960, but lost **2v1** and national 6v8 — both
  treatment losses were sickness collapses, not starvation.
  Confirm unspent (pilot miss + only 2 further selected).
  Gate stays opt-in, no flip; do not re-roll food-labor floor
  without a new (sickness-aware) mechanism. Screen recipe is
  reusable: ~205 pool seeds for 16 selected at this incidence.

## Files

Prereg `sim-fragilescreen-b-prereg.md` (`1c9baf37c`);
instruments `scripts/fragilescreen-field-driver-b.js`,
`scripts/analyze-fragilescreen-b.js` (selftest 13/13),
`scripts/build-fragilescreen-b-panels.js` (`10258632f`);
screen corpus `perseed-fragilescreen-b-screen/` (128 files) +
`fragilescreen-b-screen.json` (`2883c9146`…`190f7af66`);
lever `src/js/villager-objectives.js` +
`scripts/test-fragilescreen-b.js` 45/45 (`f30be478d`);
pilot corpora `perseed-fragilescreen-b-{after,equiv}/` (16
files), `fragilescreen-b-pilot-analysis.json`, panel
`fragilescreen-b-panel.md` + `.json` + `-{before,after}.json.gz`
(`0a42d3b23`). Confirm seeds 245219/245224 unspent (only 2 of
the 8 a confirm needs, and pilot missed). No
push/bump/merge/live — coordinator lands.
