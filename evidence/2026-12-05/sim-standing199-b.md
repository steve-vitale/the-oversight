# sim-standing199-b — evidence (holderlaunch re-judge + standing-199 census)

**Verdict: NO-GO** (frozen prereg §3, `sim-standing199-b-prereg.md`)
on ONE guardrail, **G-LEAD**: lead deaths 1 → 5 (bar ≤ before+1).
**Census verdict: DIAG-GO.** Everything else passes, most by a
wide margin: primaries replicate far beyond arm 1 (any-tier
seeds 6→13, kills 5→34 on 13 kill-seeds, idle stranded 3→1),
and arm 1's genuine cost signal does **not** replicate on the
fresh band — villages lost 7/16 → 5/16 (bar ≤ +2), vp deaths
10.02 → 8.35/100d, communityLost 0.4375 → 0.3125
(no_material_signal, 16/16). Both levers stay env-gated OFF; no
default flip (ENABLE-GO required every bar). Kill taxonomy
(§14a): **guardrail breach, concept alive** — not CONCEPT-DEAD;
the lead-death count scales with expedition exposure (fought
rows 27→89), which the metric review prices for the next prereg
without re-scoring this run.

Band 114201–114216 fresh (prereg §1), competent verbatim, 150d,
substrate pinned both legs; before GEARACCESS+HOLDERLAUNCH
unset, after both =1. Base master `3fceb0f69`, instruments
`45b156ab8`. No pilot gate (preregged confirm-scale replication).

## Frozen bars (§3) — exact numbers

| Bar | Rule | Before | After | Pass |
|---|---|---|---|---|
| P-SPREAD | any-tier seeds ≥ before+2 | 6 | 13 (+7) | pass |
| P-KILLS | kills ≥ before AND kill seeds ≥2 | 5 kills, 3 seeds | 34 kills, 13 seeds | pass |
| P-IDLE | idle stranded ≤ before−2 | 3 (3 seeds) | 1 (114216) | pass |
| G-VP | vp deaths/100d delta ≤ +2.0 | 10.02 (211) | 8.35 (173), −1.67 | pass |
| G-VILLAGES | villages lost ≤ before+2 | 7/16 | 5/16 (−2) | pass |
| G-COMMUNITY | panel 16/16, ≠ regression_signal | 0.4375 | 0.3125, no_material_signal | pass |
| G-LEAD | lead deaths ≤ before+1 | 1 | 5 | **FAIL** |
| W0 | 0 errors; flags; pin coverage ≥95% | 98.3% | 97.7% | pass |
| INSUFFICIENT | fires <3 either | 0/0 | 408 holder / 40 deposit | not hit |
| All-deaths (diagnostic only) | not judged | 75.97/100d | 94.16/100d (+18.19) | — |
| Census | unclassified pin-days 0 | 0/509 | 0/483 | DIAG-GO |

Analyzer selftest 25/25; proof `test-standing199-b.js` 35/35
(encounter-gear staged pin fixtures: cap, defer5-veterans,
one-veteran, release, veteran-death re-pin; pure classifyPin all
kinds); holderlaunch proof re-run 29/29 post-corpus. One
instrument bug found and fixed post-sims, corpus untouched:
analyzer copy-extend rename read `data.standing199On` for the
corpus's `holderlaunchOn` field, failing W0 spuriously; mapping
fixed, selftest green, compare re-run (W0 pass). Disclosed, not
hidden.

## What the pair did on fresh seeds

Contact triples: wave-4+ pool 99→222, fought 27→89, any-tier
rows 14→71, tier strikes 74→442, kills 5→34 spread over 13/16
seeds (arm 1: 3 kill-seeds — the one-village-pile worry does
not replicate either). Wave-5 reach 5/16 → 10/16. Villages that
were pinned-and-dying before convert: 114212 lost d98 at 199 →
survived, standing 840, 7 kills; 114213 lost d144 → survived
475, 3 kills; 114215 lost d146 → survived 670, 6 kills; 114210
lost d118 → survived 420. Flips the other way: 114207 survived
at 199 → lost d138 but standing 670 with 6 kills (spent itself
winning); 114211 survived pinned → lost d53 standing 125 (early
collapse, 0 pin days — not a pin story); 114208 lost both legs
(d96→d82, wave-4 reach lost after: 15/16 vs 16/16). Net villages
lost −2, median survival 150 both legs. The cost that remains
is lead mortality: 5 expedition leaders died in wave-4 fights
after (114204 d78 strike, 114212 d134 reunion, 114213 d147
algorithm, 114215 d51 eater, 114216 d43 audit; 4 of 5 in round
1, leads carrying tier 1–4 weapons), vs 1 before — every one of
those villages still survived with high standing. Exposure
tripled; lead deaths per fought row 3.7% → 5.6%.

## Standing-199 census (DIAG-GO)

992 pin-days, **every one defer5** — zero cap pins, zero raw199,
zero unclassified, both legs. The plenty cap never binds on
this substrate (diplomacy 0 on all pin-days; raw at pin median
245 before / 250 after, max 405/600 — villages are points-rich
and readiness-poor; capped = raw at pin in the release rows).
Binding sub-gates on pin-days: **veterans 507/509 before,
483/483 after** (sole binding bar 346 before, 451 after);
armor co-binds 108→28, weapons 163→21, tricks never (29–38
known vs demand 3). The suspect is verified, not assumed: 199
is a living-veteran lock. Veteran deficit at pin: before
415 days at deficit 2 (zero living wave-4 killers), 92 at
deficit 1; after 252/231 — the pair banks the first veteran far
more often, the second still rarely coexists. Pin incidence:
12/16 seeds before (509 days, spells to 104d), 11/16 after
(483 days). Spell endings: before released-up 5 / horizon-end 3
/ village-lost 4; after released-up 9 / horizon-end 2 /
village-lost 1 (one after "horizon-end" is a missing-snapshot
day splitting 114210's spell, which then releases — classified,
gap disclosed). Every release cause is the same shape:
veterans 1→2 on the release day (one 0→2 same-day double
blooding, 114212; one intra-day release where the second
veteran died before the snapshot, 114213), shortBefore
['veterans'] in all 14 releases, raw already 200–600. Distance
to wave-5 unlock at pin is never points — it is one or two
living people.

**Voice: the pin is villager-silent.** Across 992 pin-days the
only gate-voice line captured is one villager shortfall line
(before, 114211 d149: "Ethan and Ariana blooded the fourth
draft's beasts… only 2 of us carry a weapon…") — and it fires
only in the rare veterans-held/armed-short shape, by
construction (`_standingShortfallVoice` requires veterans ≥2).
For the dominant veterans-bind, no villager ever says why the
village is stuck. The System hold beat (`_standingHoldBeat`)
exists in code and names the short bars, but is **unobservable
in this corpus**: the sim harness stubs `Game.sysSay` to a
no-op (sim-harness.js:243, unless captureSysSay), so its firing
can neither be confirmed nor denied here — instrument gap,
filed to sim-findings, not claimed as game silence. Holder-launch
voice, by contrast, is now in-corpus: 408 lines after, three
shapes rotating (hefts 143 / checks 134 / ask-at-the-fire 131),
named holder + weapon, e.g. "Meera hefts the Trailblazer
Machete. 'This thing didn't come to me to hang on a wall. I'm
walking with you.'" Read as people volunteering/being asked —
but the same names recur for weeks (Meera d8/13/17/21/25…):
champion over-use is audible in the transcript shape even where
villages no longer collapse. Champion launches (expFights
appearances): after-leg tops run 125–173 per person (Fritz 173
on 114212, Emma 163 on 114215, Pavel 152) vs before tops
similarly high on untouched seeds — over-use predates the lever;
the lever aims it at tier>1 holders.

## Wall numbers

Before: national 0/16, table — (not observed), wins 0/16,
wave-4 16/16, wave-5 5/16, median survival 150d, villages lost
7/16, final standing 199 on 7 seeds. After: national 0/16,
table —, wins 0/16, wave-4 15/16, wave-5 10/16, median 150d,
villages lost 5/16, final standing 199 on 2 seeds (max 900).
Scale wall unmoved at national — standing piles to 670–900 on
converted seeds and still reads regional; the second-link wall
binds scale, not kills or launch selection. Standing-day
distribution shifts up (≥200 days 353→535; 199 days 509→483
despite far more releases, because villages reach the pin
earlier and sit at deficit 1).

## Balanced panel (§15) + telemetry

`standing199-b-panel.md` attached (16 paired, review_required
screen). Community loss 0.4375→0.3125 no_material_signal
(G-COMMUNITY pass); village deaths/100d 78.30→96.59
regression_signal (all-deaths definition, monster deaths —
diagnostic, per prereg); national 0→0. Telemetry vs scale-wall
baseline: **recorder-refusal as expected** ("refusing
recorder-corpus input: all 16 --current rows carry top-level
anchorCommit…"), reported as-is, baseline not rolled.

## Village assessment

Who thrived: 114216 after (900, released d83 after 48 pin-days,
idle holder stranded there is the leg's only P-IDLE residue),
114212/114215 (840/670, converted from pinned death), 114209
both legs (475→730, never pinned after). Who died and why:
114211 after collapses d53 before any pin (early-game failure,
lever-irrelevant shape); 114207 after spends itself to 670 and
dies d138 — the champion-economy cost in its purest form;
114206 pinned 44–49d and lost both legs at 199, trajectory
near-identical (0 any-tier rows after — lever never got contact
there). Knowledge/capability missing: not tricks (30+ known),
not armor/weapons after the pair (co-bind days collapse), only
the second living veteran — and nobody in the village says so.

## Metric review (§14)

G-LEAD as frozen is an absolute count against a lever whose
primary effect is tripling expedition contact; it failed
(1→5) while every village-level cost measure improved. NO-GO
stands — bars bind, no re-score. For the NEXT prereg, propose
lead deaths per 100 fought rows (3.7→5.6 here, still worse —
the signal is real, just mis-scaled) or per kill, with an
allowance set from these two bands (arm 1 lead 0→1 on fought
31→51). Named next lever, either way: **champion-restraint /
lead-protection variant** — holder bonus only when plan
needWave ≥4, or ask-first with rest/cooldown, or lead-specific
protection when the holder is ally not lead (4 of 5 lead deaths
were round-1 leader deaths in parties whose ally carried the
tier weapon). Census metrics held; DIAG-GO criteria were met
exactly as frozen. Convergence: **converging** — funnel drains,
cost now localized to lead mortality, pin cause classified to
one bar.

## Incidents

VM restart mid-before-leg killed 4 parallel chunk processes;
6/16 seed files were saved, remaining 10 re-run (per-seed
deterministic, driver refuses overwrite). Serial pace under
sibling load forced 4-way seed-parallel chunks both legs.
Analyzer field-name bug above. Heartbeat lock contention once
(timed out, retried). Master did not move (3fceb0f69
throughout); no rebase needed.

## Files

Prereg `sim-standing199-b-prereg.md` (48cd4d030); instruments
`45b156ab8` (driver/analyzer/panel-builder/proof); corpora
`perseed-standing199-b-{before,after}/` (16+16); analyses
`standing199-b-{before,after}-analysis.json`,
`standing199-b-compare.json`; panel `standing199-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Findings appended to
hidden_files/sim-findings.md (sysSay-deaf corpus; veterans-bind
has no villager voice). No push/bump/merge/flip by worker —
coordinator merges --ff-only, merged locally pending ship.
