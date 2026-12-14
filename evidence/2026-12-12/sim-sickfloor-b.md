# sim-sickfloor-b — evidence (sickness-aware sustained-thinness floor)

**Verdict: GO at pilot under the frozen prereg — all bars
pass, narrowly and honestly: treatment FRAGILEFLOOR=3 vs
control =2 on the fragilescreen-selected 8, sickness people
deaths 10<13, lost 2=2, national 6=6. The guard engaged hard
(236 exemptions, 76 care picks, 120 sick-present floor
seed-days, 7/8 seeds). But no village was rescued: both
control losses still lost (245171 identical, 245180 lived
d39→d62 with sickness deaths 6→2 and died anyway), people
deaths 41v40, wins/sat/full unchanged. GO earns exactly
what the prereg said it earns — a fresh-screen confirm arm
(~205 pool for 16 selected) — not a flip, not a convergence
claim. Gate stays opt-in.** Prereg
`sim-sickfloor-b-prereg.md` committed `81ca6718d` before any
sim; lever+instruments `f311e7b99`; pilot corpora+panel
`ecd830b9d`. Organic shipped defaults both legs, risk-aware,
150d win/loss-truncated, sole variable FRAGILEFLOOR=2 vs =3
(control re-run fresh on current master — the committed
fragilescreen =2 corpus anchor predated master; the fresh
control in fact reproduced fragilescreen's treatment numbers
exactly: floorPicks 434, lost 2, national 6, people 40,
subsistence 2, traj 1,069). Proof
`scripts/test-sickfloor-b.js` **59/59** (fragilescreen proof
still **45/45**); analyzer `--selftest` **13/13**; equiv =
fixture identity (=3 no-sick candidates/pick/voice/stats
identical to =2; unset/=0/=1/=2 unchanged incl. =2
sick-present with no guard).

## Lever as built (one file: src/js/villager-objectives.js)

Opt-in `FRAGILEFLOOR=3` = sustained floor (=2 exactly:
trigger, weights, bends, history, standdown) PLUS the
sickness-aware guard. Guard evaluated only when the floor
would fire AND belief is fresh (`resBelief.fromLive` — at
Haven, saw the bins, can see the feverish; stale/away fails
closed to plain =2) AND sick present (`v.sick`, the state
the companion/departure gates already read). Labor divides:
feverish villagers and heal-capable villagers (goal 'heal'
or `isMedicDutyEligible` — medical occupation / wound_care /
herbal_medicine / triage / herbal_remedy / field_medicine)
are exempt from the floor (ordinary candidates remain) and
get a HAVEN_CHORE care floor of 3.6 (ordinary chore tag, no
invented tend slot; `villagerCareTick` untouched). The medic
duty holder already stayed home at departure; this extends
the logic to the other hands the sick need. Non-exempt
villagers keep the =2 floor exactly. Voice truthful and
deterministic (zero extra RNG): heal care — "Bins are thin,
but the fever needs hands here. I'll stay." / "Others can
forage. Someone has to sit with the feverish."; sick-self —
"I'm feverish and the bins are thin. I'd only fall out
there — staying by the fire."; non-exempt division — "Bins
thin for days and fever in the hall. I'll bring food in;
others tend." Sick named only when sick present (proof-
asserted; alignment strip extended). Stats written only
when the guard engages: sickExemptions, sickSelfExemptions,
carePicks, sickFloorPicks, sickDays.

## Frozen bars (pilot 8 selected, paired =2 → =3) — exact

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Substrate/mechanism | floorPicks ≥20; ≥4/8 seeds floor; exemptions ≥10; carePicks ≥3; ≥3/8 seeds exemption; ≥10 sick seed-days | **452**; 8/8; **236** (190 heal + 46 self); **76**; 7/8; **120** | pass |
| Primary | lost T≤C; sickness deaths T<C; national T≥C | lost **2=2**; sickness **10<13**; national **6=6** | pass |
| Guardrails | people ≤max(×1.10,+5); subsistence ≤C+2; wins/sat/full/wave5-faced ≥−1; median ≥−5d; traj ≥×0.90; filler ≤+3pp | people 41≤45; subs 1≤4; wins 6=6 sat 6=6 full 1=1 w5faced 1=1; median 93.5≥84.5; traj 1,015≥962; filler 13.33%v13.78% | pass |
| Validity | residual 0, labels exact, proof green | clean, validityBad []; 59/59 + 45/45 + selftest 13/13 | pass |

Butterfly caveat, named in prereg and still true: the
sickness margin is one village (245180: 6→2; 245165 went
2→3 the other way; the rest unchanged). The bars bind
anyway (§14) — and they were sized to earn a confirm, not
to declare victory. Forage+traps objective-days census (not
a bar): 867v515 — treatment villages lived longer (245212
d90→122, 245180 d39→62) and foraged more; HAVEN_CHORE
census 449v469 despite 76 care picks (pick events vs daily
snapshot are different reads; named, not hidden).

## Per-seed (control =2 → treatment =3)

| Seed | days C→T | people C→T | sickness C→T | subs C→T | traj C→T | floor C→T | exempt/care/sickDays T | scale/table C→T |
|---|---|---|---|---|---|---|---|---|
| 245107 | 90→93 | 6→2 | 0→0 | 0→0 | 899→911 | 80→69 | 54/12/17 | national/full→national/lesser |
| 245150 | 89→95 | 6→2 | 0→0 | 0→0 | 1,108→881 | 82→117 | 74/32/16 | national/lesser→national/full |
| 245163 | 94→94 | 4→4 | 0→0 | 0→0 | 1,798= | 33→32 | 9/2/2 | national/lesser = |
| 245165 | 89→90 | 5→7 | 2→3 | 0→0 | 2,955→1,001 | 15→33 | 26/7/30 | national/lesser = |
| 245171 | 47=47 | 5=5 | 5=5 | 0=0 | 1,029= | 24=24 | 0/0/11 | regional/lost = |
| 245174 | 90→95 | 2→3 | 0→0 | 0→0 | 1,353= | 70→73 | 24/4/5 | national/lesser = |
| 245180 | 39→62 | 9→14 | 6→2 | 2→1 | 805→975 | 16→18 | 12/6/23 | regional/lost = |
| 245212 | 90→122 | 3→4 | 0→0 | 0→0 | 909→1,283 | 114→86 | 37/13/16 | national/lesser = |

245171 is the honest hole: 11 sick-present floor days, zero
exemptions — when its floor fired, the pickers were neither
feverish nor heal-capable (or the feverish/healers never
reached the lottery), so the guard never divided its labor
and the village died byte-identically (5 sickness/bad-belly
deaths, d47). A village with no heal-capable hands at the
lottery gets nothing from this mechanism. 245180 is the
mechanism working as designed and still not enough: tenders
stayed, sickness deaths fell by four, the village bought 23
days and a table offer — then died of wounds/monsters/
starvation with more total people deaths (14v9) because it
lived long enough to bury more people.

## Wall numbers (pilot 8 selected)

| | Control =2 | Treatment =3 |
|---|---|---|
| National / sat (full/lesser) / wins | 6 / 6 (1/5) / 6 | 6 / 6 (1/5) / 6 |
| Table offered | 7 | 8 |
| Wave-4 / wave-5 unlock / wave-5 faced | 6 / 2 / 1 | 7 / 3 / 1 |
| Composite | 14 | 14 |
| Lost / median survival | 2/8, 89.5d | 2/8, 93.5d |
| People deaths (sickness / subsistence) | 40 (13 / 2) | 41 (10 / 1) |
| Total / player-flagged deaths | 414 / 12 | 465 / 12 |
| Filler share | 13.78% | 13.33% |

Convergence readout: ordinary-play convergence unchanged by
this lever (opt-in, no flip; these are fragile-selected
villages, not the organic pool). What moved is the named
killer in the named substrate, by one village's margin.

## Sense-testing

Proof-fixture voice quoted above; variants rotate (≥2
distinct care lines in rotation fixture, 3 sampled in proof
output); sick named only on sick-present picks, thin-for-
days only sustained, stale belief speaks plain sustained
(proof-asserted). In-corpus departure lines are not captured
by the driver's sysSays recorder (0 floor/care voice hits
either leg — same recorder limit fragilescreen named), so
in-sim voice is verified by proof + stats, not quoted from
corpus. Labor division reads as people in shape: exemptions
cluster where sickness and thin bins coincide (245150: 74
exemptions, 32 care picks, people deaths 6→2, lesser→full;
245107 likewise 6→2), objective census stays varied (WATER,
EXPLORE, GUARD, LEAVE, VISIT, EAT all present alongside
FORAGE/HAVEN_CHORE) — nobody became a chore automaton. What
does not read as rescue: the two dying villages still die.

## Panel + telemetry

Balanced panel (§15) pilot attached (`sickfloor-b-panel.md`):
decision `review_required` (compare exit 2 as expected);
table/national/community-loss deltas 0 (`no_material_signal`),
village deaths/run 51.75→58.125 and deaths/100d
69.76→70.71 (`regression_signal` — longer-lived treatment
villages accumulate more monster deaths; people deaths, the
prereg read, were 41v40). Panel is instrument; prereg bars
are judge, and the deaths/run signal is named here as the
cost side of villages living longer without winning more.
Telemetry vs scale-wall baseline, verbatim refusal:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." Baseline not rolled; no LOUD lines beyond the refusal.

## Metric review (§14)

Metrics held; no re-score. The primary judged the failure
mode it named (sickness deaths strictly down, lost/national
not worse) and the mechanism read was clean (exemptions/
care/sick-days all far above their floors — the guard is not
rare, it is routine whenever fever and thin bins coincide).
Two observations for the NEXT run, never this one: (1) the
sickness margin rests on 245180 alone, and total people
deaths rose — a confirm should keep sickness strict AND
watch people deaths as more than a loose guardrail, or the
family risks trading fever deaths for wound deaths in
longer-lived villages. (2) 245171 shows the guard's blind
spot: no heal-capable lottery picker, no division, identical
death — confirm analysis should report exemptions per seed
against sickness deaths per seed, so a GO carried by
already-surviving villages (245107/245150 people 6→2 each)
is not mistaken for rescue of the dying ones. Convergence:
**converging** (pilot GO, confirm owed), fragile-floor
family not parked, no flip.

## Village assessment

Who thrived: 245150 upgraded lesser→full with people deaths
halved under heavy guard engagement; 245107 likewise buried
2 instead of 6; 245212 lived to d122. Who died and why:
245171 died exactly as before — sickness, no healer at the
lottery, guard silent; 245180's fever was tended down
(6→2 sickness deaths, +23 days, table offered) and the
village still collapsed under wounds, monsters, and one
starvation. Blank filled: thin-bins labor now divides
around sickness like people — healers and feverish stay,
others forage, voiced truthfully, perception-gated,
equiv-clean. Blank remaining: whether that division rescues
villages at confirm scale, and what helps a fragile village
with no heal-capable hands (245171 shape).

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — scale wall / fragile villages —
  sim-sickfloor-b: FRAGILEFLOOR=3 sickness-aware sustained
  floor vs =2 paired on fragilescreen-selected 8 = **GO at
  pilot, all frozen bars** (sickness people deaths 10v13,
  lost 2=2, national 6=6, wins/sat/full 6/6/1 both legs,
  median 93.5v89.5d, people 41v40, subsistence 1v2, traj
  1,015v1,069; guard engaged 236 exemptions / 76 care picks /
  120 sick seed-days / 7-8 seeds; panel review_required,
  deaths/run regression_signal on longer-lived villages).
  Margin is one village (245180 sickness 6→2, lived d39→62,
  still lost; 245171 zero exemptions, died identically).
  No flip; GO earns fresh-screen confirm (~205 pool for 16
  selected, paired =2 vs =3) as next arm.

## Files

Prereg `sim-sickfloor-b-prereg.md` (`81ca6718d`);
lever `src/js/villager-objectives.js` + instruments
`scripts/sickfloor-field-driver-b.js`,
`scripts/analyze-sickfloor-b.js` (selftest 13/13),
`scripts/build-sickfloor-b-panels.js`,
`scripts/test-sickfloor-b.js` 59/59 (`f311e7b99`);
pilot corpora `perseed-sickfloor-b-{before,after}/` (16
files), `sickfloor-b-pilot-analysis.json`, panel
`sickfloor-b-panel.md` + `.json` + `-{before,after}.json.gz`
(`ecd830b9d`). Confirm unspent by prereg design (fresh
screen next run). Registry heartbeat was lock-jammed at
first attempts (noted, retry at closeout); no bare
registration. No push/bump/merge/live — coordinator lands.
