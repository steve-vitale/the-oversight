# sim-traderetain-b — evidence (TRADECOOL=2 retention-metric successor)

Loop B arm sim-traderetain-b, run fleshout-loop-b-20261212T1330Z,
axis winnability-chain. Prereg `sim-traderetain-b-prereg.md`
committed `704471704` BEFORE corpus; instruments `eb1e6a61f`.
Base `23ba3c23e`. No src change (affordability-aware re-ask
inspected in conversation.js, not a clean lever — no decline
reason recorded, pending cleared on answer, unanswered terms
carry no affordability signal; prereg §2). No canon doc covers
trade pricing; conversation canon governed. win-plan.js /
villager-agency.js / competent.js role-staffing untouched.
Band 234101–234116 verified unused before corpus (zero hits
except this run's own claim).

## Verdict: NO-GO, killed-at-pilot — deal flow does NOT retain at 80%, max declines 22 > 2

Pilot 8 paired seeds 234101–234108, risk-aware, 120d
death-aware win-truncated, predecessor substrate exactly
(`TRADEPRICE=1` + `TRADESTAGE=1` both legs, all other gates
UNSET, census ON, cap 250,000, `env -i`). Sole variable
TRADECOOL unset vs `=2`. Confirm 234109–234116 NOT run:
pilot extension missed on accepted, successful, and max
declines. **TRADECOOL stays opt-in (`'1'`/`'2'`), TRADESTAGE
stays opt-in, no flip** (frozen rule). Convergence:
**killed-at-pilot**. Taxonomy (§14a): **CONCEPT-DEAD as
staged** — prereg froze that a METRIC-BROKEN claim is not
available to this arm; the corrected metric was the
hypothesis under test, and it discriminated against the
lever. §14 binds, confirm unspent, never re-scored.

| Frozen bar (pilot extension) | Bar | Control | Treatment | |
|---|---|---|---|---|
| Control accepted / successful (pool) | ≥5 / ≥5 | 11 / 10 | — | pass |
| Accepted deals | ≥80% control, ≥8 | 11 | **5 (45.5%)** | **MISS** |
| Successful deals | ≥80% control, ≥8 | 10 | **5 (50%)** | **MISS** |
| Terms laid out (absolute floor) | ≥20 | 107 (trade 64, hawker 43) | 59 (trade 21, hawker 38) | pass |
| Within-window repeat terms (gap <2d) | = 0 | 76/107 (71%) | **0/59** | pass |
| Max declines / person+verb | ≤2 | 35 | **22** | **MISS** |
| Filler share (recap+silence+menu:more) | ≤ control +1pp | 16.35% | 16.28% (−0.07pp) | pass |
| Initiation offered trade / hawker | census | 200 / 121 | 66 / 129 | |
| Initiation taken trade / hawker | census | 64 / 43 | 21 / 38 | |
| Yes / no by kind | census | trade 8/0, hawker 3/38 | trade 3/0, hawker 2/36 | |
| Knowledge levels / kcal / wares | secondary | 13 / 1400 / 2 | 5 / 1000 / 2 | |
| Hawker yes, no ware acquired | census | 1 | 0 | |
| Guardrails | prereg §5 | — | all hold (people 48 ≤ cap 60.5) | pass |
| Validity / residual / coverage | clean / 0 | clean | clean | pass |

Secondary metrics (reported, NEVER judged): old
terms-retention ratio **59/107 = 55.1%** — which would have
PASSED both predecessor ratio bars (40% pilot / 50% pooled);
repeat-excluded-denominator retention **59/(107−76) =
190.3%**; accepted retention 45.5%, successful 50.0%. The
irony is the finding: on this band the old "broken" metric
flatters the lever and the corrected primary convicts it.
The predecessor kill was not purely a denominator artifact —
or, at minimum, deal-flow retention under 2-day cooldown is
band-fragile (predecessor accepted 17/25 = 68% on a 25-deal
pool; here 5/11 = 45% on an 11-deal pool; neither reaches
the 80% this prereg froze). Analyzer:
`traderetain-b-pilot-analysis.json`; selftest 50/50 with
broken controls (absolute-floor miss at 100% ratios, 80%
ratio miss, within-window >0, max-declines spam, filler,
people-deaths, insufficient pool, validity labels,
equivalence divergence). Equiv leg TRADECOOL=0 vs unset
deep-equal **8/8** (`traderetain-b-equiv.json`).

Where deal flow went: trade terms collapsed 64→21 and trade
yes 8→3 (knowledge levels 13→5) — cooldown spaces the
unanswered-terms cadence and the picker returns later or
not at all within the horizon (234104 gen_rtm7kwh: control
yeses d39/d48/d59 amid daily terms; treatment terms
d40,42,…,62 every other day, yes only d62). Hawker barely
moved (terms 43→38, yes 3→2, no 38→36): the hawker pool is
one stubborn seller per seed declining-spammed at ~3-day
spacing (decline re-stamps), so filler payback nearly
vanished (−0.07pp vs predecessor −1.28pp; menu:more 856→862,
recap+silence 3=3). Max declines is that same seller:
234103 jovan_milic hawker 39 terms / 35 declines control →
22/22 treatment, "Toxin Library @700" d60–119, finished
food often under the 700 price but sometimes well over —
the picker keeps saying no, the seller never gives up, and
a 2-day window only sets the metronome period. A spacing
lever cannot cap a lifetime decline count; that needs a
give-up/escalation mechanism, which is a new design arm,
not a re-score of this one.

Guardrail decomposition: national 8=8, second-link 8=8,
wins 7 ≥ 8−1, lost 0=0, median 94.5 ≥ 91.5−5, raise
accepted 23=23, people deaths 48 ≤ max(55×1.10, 60) — all
hold. Monster deaths 759→716 (census only).

## Wall (shaped substrate — NO organic-convergence claim)

Pilot 8: control **national 8/8, table offered 8, sat 8
(full 4, lesser 4), wins 8/8, wave-4 8/8, wave-5 6/8,
median 91.5d, lost 0, people deaths 55, monster deaths 759,
second-link 8/8, raise accepted 23**; treatment **national
8/8, table offered 8, sat 7 (full 4, lesser 3), wins 7/8,
wave-4 8/8, wave-5 6/8, median 94.5d, lost 0, people
deaths 48, monster deaths 716, second-link 8/8, raise
accepted 23**. Shaped risk-aware villages on the
stackflip-default substrate; ordinary play convergence is
not measured here and national did not move.

Panel (§15, attached `traderetain-b-panel.md`): 8 paired
cases, national delta 0, table/wins −0.125 (one seed,
234103, treatment sat/won 7/8 vs 8/8 — the jovan_milic
hawker seed ran to d120 unwon), village deaths/run −6.25
`no_material_signal`; compare status `review_required` is
the 8-case screen label with win/table `change_watch` /
`regression_watch` on that single seed — investigated
above, it is trajectory variance on the decline-spam seed,
not a mechanism that touches the table. Telemetry vs
scale-wall baseline attempted; recorder refusal verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are compared
with sweep-compare tables, never against a run baseline
here. Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." Baseline NOT rolled.

## Village assessment + sense

Villages thrived on the shaped substrate both legs (8/8 and
7/8 wins, national 8/8 both, median ~92–95d, no village
lost). Trade transacted both legs but thinly (successful
10 vs 5 pooled; three of eight seeds staged no trade terms
at all either leg). The blank filled: none in src — this
arm's product is the verdict. The blank documented: 2-day
cooldown restrains spacing exactly as built (within-window
76→0) but deal flow halves and decline-spam persists at
metronome cadence, so staging+cooldown still cannot ship
as staged, now under the corrected metric too.

Sense (recorder captures choice/terms contexts, not convo
transcript lines; handler dialogue unchanged, verified in
inherited proof): cadence is **metronomic, not human**,
wherever terms go unanswered or declined. Treatment 234104
gen_rtm7kwh trade terms d40,42,44,…,62 every other day with
no answer until the d62 yes; 234103 jovan_milic hawker
terms/declines d60,63,66,69,71,74,… every ~3 days for 60
days, same ware, same price — a person would stop pitching
or change the offer; the cooldown only slows the robot.
What reads human: success clearing (234101 ivy_wang terms
d52→yes same day, terms again d53 — a done deal reopens
trade immediately, then unanswered terms space to
d55,57,59,61 vs control daily d53–61), and declines honored
next day (no within-window re-pitch anywhere, 0/59).
Hawker yes-no-ware census: control 1 (234103 d89, finished
560 < 700 price), treatment 0. Refusal spam within bar
(senseRefusal pass both legs).

## Metric review (§14)

The corrected primary discriminated — that is its job, and
it convicted where the old ratio (55.1%) would have
acquitted. Accepted/successful retention is the right
deal-flow question; whether 80% is the right level is now
an empirical question with two observations (68% on a
25-deal pool, 45% on an 11-deal pool) — both below 80%, so
no successor should freeze 80% again without a mechanism
that plausibly retains more deals (give-up after repeated
declines, price/affordability-aware re-ask as its own
design arm, or success-weighted spacing). The max-declines
≤2 bar, carried from the brief, measures lifetime count
while the lever controls spacing: on a hawker-spam band it
is unpassable by any window length (22 at 2-day spacing
over 60 days), whereas predecessor bands with rare declines
passed it trivially (treatment max 1). A successor should
bar decline *spacing/density* or pair the count with a
give-up mechanism — proposed for the next prereg, not a
re-score; this arm's prereg explicitly denied itself the
METRIC-BROKEN escape and the verdict stands as
CONCEPT-DEAD as staged. Filler (menu:more kept) again
tracked mechanism honestly: near-zero payback when hawker
terms barely fall. Absolute terms floor (59 ≥ 20) did its
job without importing the burst denominator. Convergence:
**killed-at-pilot**. Next arm options: (a) give-up
escalation — after N declines same person+verb, verb rests
for a long window / seller changes ware or price (new
mechanism, conversation.js, own prereg); (b) park
staging+cooldown enablement — three pilot kills across
tradestage/tradecool/tradecool2/traderetain now, gates stay
opt-in.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — TRADECOOL=2
  under the corrected retention primary (accepted/successful
  ≥80% + absolute terms floor, fresh band 234101–234108):
  accepted 5/11 (45%), successful 5/10 (50%), max declines
  22 > 2 — killed-at-pilot NO-GO, CONCEPT-DEAD as staged;
  within-window repeats 76→0, terms 59 ≥ floor, filler
  −0.07pp, guardrails hold, equiv 8/8. Old terms ratio
  55.1% would have passed predecessor bars — predecessor
  kill was not purely a denominator artifact; gates stay
  opt-in (sim-traderetain-b).
- [open] 2026-12-12 — conversation/trade — hawker
  decline-spam is a give-up problem, not a spacing problem:
  234103 jovan_milic 22 terms/22 declines d60–119 same ware
  @700 under 2-day cooldown (control 39/35); seller never
  stops pitching or changes offer. Successor mechanism:
  give-up escalation after N declines (sim-traderetain-b
  sense/metric review).
- [open] 2026-12-12 — measurement/retention — max-declines
  lifetime-count bar vs spacing lever: unpassable on
  hawker-spam bands at any window (22), trivial on
  decline-rare bands (predecessor treatment max 1); bar
  decline spacing/density or pair with give-up mechanism in
  successor preregs (sim-traderetain-b metric review).

## Proofs

- Analyzer `--selftest` 50/50 (incl. absolute-floor,
  80%-ratio, within-window>0 broken controls).
- Inherited: `test-tradecool2-b.js` 66/66,
  `test-tradecool-b.js` 46/46, `test-tradestage-b.js` 38/38,
  `test-tradeprice-b.js` 59/59 — all green pre-corpus on
  base `23ba3c23e` + instruments.
- Equiv leg TRADECOOL=0 vs unset deep-equal 8/8 pilot seeds.
- Corpus: `perseed-traderetain-b-{before,after,equiv}/`
  pilot 8+8+8; confirm band 234109–234116 unspent.
- Panel: `traderetain-b-panel{.md,.json,-before.json.gz,
  -after.json.gz}` (8 paired, review_required screen label).
