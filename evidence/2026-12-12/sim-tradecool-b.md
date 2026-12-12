# sim-tradecool-b — evidence (trade cooldown / decline-memory staging)

Loop B arm sim-tradecool-b, run fleshout-loop-b-20261212T1030Z,
axis winnability-chain. Prereg `sim-tradecool-b-prereg.md`
committed `7316a02f0` BEFORE corpus; lever+instruments
`6f172f2de` `[needs-eyes]` (conversation.js ships to phone).
Base `ea1eb8566`. No canon doc covers trade pricing
(predecessors stated); conversation canon governed menu
ownership/no-repeats. Win-plan.js and TRADEPRICE score
untouched.

## Verdict: NO-GO, killed-at-pilot — mechanism works, people-deaths guardrail breached by 1

Pilot 8 paired seeds 227101–227108, risk-aware, 120d
death-aware win-truncated, predecessor substrate exactly
(all conversation/role gates UNSET both legs, labels
`null`, `env -i`, census ON, capture cap 250,000) plus
`TRADEPRICE=1` + `TRADESTAGE=1` BOTH legs. Sole variable
TRADECOOL unset (control = TRADESTAGE as killed at pilot)
vs `=1` (treatment). Confirm 227109–227116 NOT run: pilot
extension missed on the guardrails. **TRADECOOL stays
opt-in `=== '1'`, TRADESTAGE stays opt-in, no flip**
(frozen enablement rule — no flip this arm regardless).
Convergence: **killed-at-pilot**. Taxonomy (§14a):
**CONCEPT-DEAD as staged** — prereg froze guardrail breach
under concept-dead. The cooldown mechanism itself did
everything it claimed (below); the breach is one people
death over the cap on seed-flip noise, and terms retention
sat exactly at the pilot floor, below the pooled GO rate —
either way §14 binds, confirm unspent, never re-scored.

| Frozen bar (pilot extension) | Bar | Control | Treatment | |
|---|---|---|---|---|
| Control terms (pool exists) | ≥6 | 65 | — | pass |
| Terms laid out | ≥40% control, ≥6 | 65 (trade 50, hawker 15) | **26 (40.0%)** | pass, at floor |
| Accepted deals | ≥50% control, ≥3 | 10 | **6 (60%)** | pass |
| Successful deals | ≥2 | 10 | **6** | pass |
| Filler share (recap+silence+menu:more) | ≤ control +1pp | 13.96% | **13.09% (−0.87pp)** | pass |
| Max declines / person+verb | ≤ max(4, ⌈8/2⌉)=4 | 8 | **4** | pass |
| Within-window repeat terms | ≤10% of terms | 48/65 (74%) | **0/26** | pass |
| Initiation offered trade / hawker | census | 185 / 72 | 86 / 18 | restraint |
| Initiation taken trade / hawker | census | 50 / 16 | 20 / 6 | |
| Yes / no by kind | census | trade 9/0, hawker 1/12 | trade 6/0, hawker 0/6 | |
| Knowledge levels / kcal spent / wares | secondary | 15 / 1700 / 1 | 10 / 600 / 0 | |
| Hawker yes, no ware acquired | census | 0 | 0 | no divergence |
| Guardrails | prereg §5 | — | **people deaths 56 > cap 55** | **MISS** |
| Validity / residual / coverage | clean / 0 | clean | clean | pass |

Filler definition KEPT from predecessor (recap + silence +
menu:more, menu:more included — see prereg §5 for why not
redefining): filler 609/4,651 (13.09%) vs 647/4,634
(13.96%), −0.87pp; menu:more 593 vs 626, recap+silence
16 vs 21 (0.34% vs 0.45%). The cooldown pays back part of
the staging paging cost on this band — note control filler
here (13.96%) is already below the predecessor treatment's
19.44% on its band, so band variance in filler is large
and the paired delta is the only honest read.
Analyzer: `tradecool-b-pilot-analysis.json`; selftest
46/46 with broken controls (terms-retention miss, accepted
miss, success miss, filler, repeat-cap breach, people-
deaths breach, monster-surge census-only, validity labels,
equivalence divergence).

Guardrail decomposition: national 5=5, second-link 8=8,
wins 7=7, lost 1=1, median 91 ≥ 90.5−5, raise accepted
21 ≥ 23−3 — all hold. People deaths 56 vs control 50,
cap max(50×1.10, 55) = 55: breach by exactly 1. Per-seed
it is seed flips both ways, not a uniform cost: 227108
treatment village lost d82 (12 people deaths, no win)
where control won d91 (5 deaths); 227105 the mirror —
control lost d82 (11 deaths), treatment won d98 (4);
227103 treatment 16 vs control 10 people deaths, both
won. Monster deaths fell 732→636 (census only). None of
that re-scores the run: the bar was frozen, it missed.

Terms retention honesty: 26/65 = 40.0% is the pilot floor
exactly and below the pooled GO rate (≥50%). Accepted
retained better (60%), successful 60%, knowledge levels
10 vs 15 — as prereg arithmetic predicted, cooldown cuts
repeat terms hardest and accepts least — but a pooled GO
on terms retention was already doubtful before the
guardrail miss. A shorter window (2d) or success/afford-
ability-aware re-ask would be a new mechanism and a new
prereg, not a re-score.

## Wall (shaped substrate — NO organic-convergence claim)

Pilot 8: control **national 5/8, table offered 8, sat 7
(full 1, lesser 6), wins 7/8, wave-4 8/8, wave-5 3/8,
median 90.5d, lost 1, people deaths 50, monster deaths
732, second-link 8/8, post-first raise accepted 23**;
treatment **national 5/8, table offered 8, sat 7 (full 0,
lesser 7), wins 7/8, wave-4 7/8, wave-5 2/8, median 91d,
lost 1, people deaths 56, monster deaths 636, second-link
8/8, raise accepted 21**. These are substrate-pinned
risk-aware villages; nothing here says ordinary play
converges — national/wins did not move, and the one
guardrail that moved moved the wrong way by one death.

Panel (§15, attached `tradecool-b-panel.md`): 8 paired
cases, national/table/wins/lost delta 0, village deaths/run
−11.25, all observed metrics `no_material_signal`; compare
status `review_required` is the 8-case screen label, not a
regression. Telemetry vs scale-wall baseline attempted;
recorder refusal verbatim: "telemetry-check: refusing
recorder-corpus input: all 8 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not runs.
Recorder corpora are compared with sweep-compare tables,
never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." Baseline NOT rolled.

## Village assessment + sense

Villages mostly thrived on the shaped substrate both legs
(7/8 wins each, median ~91d) and each leg lost one village
(control 227105, treatment 227108 — different seeds, the
guardrail story above). Trade transacted both legs
(control 10 successful, treatment 6) — the blank filled is
staging restraint: decline/terms memory exists and works
mechanically (within-window repeats 48→0); the blank
documented is that restraint at 3 days costs 60% of terms
and, on this band, one people death over the guardrail
cap, so the pair still cannot ship as staged.

Sense (recorder captures choice/terms contexts, not convo
transcript lines; handler dialogue verified in proof
fixture: terms narrate price honestly, decline lines
unchanged). Repetition actually drops, visibly: seed
227108 greta_hansen hawker in control was taken daily
d23–34 (declines d24–31 near-daily, max 8 declines one
person+verb); in treatment the same person+verb terms land
d23, d27, d31, d35 with declines d24, d28, d32, d35 —
"Not today" honored for three days, re-ask after the
window, exactly the human cadence the design claimed.
Deal contexts read sensibly: 227105 d41/d51/d61 trade_yes
trust price, plant level 0→2→3, pantry 30k–61k — free
deep-knowledge deals accepted across the run, cooldown
clearing on success each time; 227108 hawker declines
"Smoked strips @500" at finished food 1040→325→0 — priced
out, declining, and no longer re-pitched daily. Hawker
yes-no-ware census: **0 both legs** — no recurrence of the
predecessor divergence; prereg autopsy stands (predecessor
yeses were the same-sitting seen-exclusion picker path,
which cooldown's same-sitting suppression closes; payment
and recorder definitions never diverged). Refusal spam
within bar (senseRefusal pass both legs).

## Metric review (§14)

Filler with menu:more kept measured the right thing: the
paired delta (−0.87pp) is the paging restraint, and
recap+silence moved the same direction — no definition
games needed or taken. Retention ratios behaved as
designed (terms 40% < accepted/successful 60%) and the
40% pilot floor / 50% GO split correctly flagged terms as
the binding retention risk. Repeat census captured the
robotic pattern cleanly (within-window 74%→0%, max
declines 8→4). People-deaths guardrail is the
questionable bar at pilot n=8: a ±1-death breach on
seed-flip villages (one lost village each leg, different
seeds) killed a mechanism that passed every primary bar —
but it was frozen, it binds, and the honest successor
question is whether pilot guardrails should be judged
pooled-only with pilot extension on primaries + validity.
That is a prereg-design proposal for the NEXT arm, not a
re-score of this one. Next arm options, in order: (a)
2-day window or affordability-aware re-ask (terms
retention is the binding primary), fresh band, same bars;
(b) staging+cooldown enablement decision stays parked —
neither gate flips on this evidence.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — TRADECOOL
  decline/terms memory (3d per-person+verb, success clears,
  conversation.js, opt-in, layered on TRADESTAGE) works
  mechanically: within-window repeat terms 48→0, max
  declines/person+verb 8→4, filler 13.09% vs 13.96%
  (−0.87pp, menu:more kept), accepted retained 6/10,
  successful 6/10; but terms retained only 26/65 (40%,
  pilot floor, below 50% GO rate) and people deaths 56 vs
  cap 55 breached the guardrail by 1 — killed-at-pilot
  NO-GO, both gates stay opt-in (sim-tradecool-b).
- [open] 2026-12-12 — conversation/trade — cooldown cadence
  reads human in corpus: 227108 greta_hansen hawker terms
  d23/27/31/35 treatment vs daily d23–34 control; decline
  honored 3 days, re-ask after window, success clears
  (227105 trust deals d41/51/61). Restraint design is
  sound; window length vs terms retention is the open
  tuning question (sim-tradecool-b sense).
- [open] 2026-12-12 — trade/hawker — predecessor hawker
  yes-3-wares-0 resolved: not a payment/recorder divergence
  (shared isFinishedFood, payment honestly failed) but a
  picker path — pendingHawk carried in, decline, page to
  hawker again same sitting, hawker_no already seen so
  TRADEPRICE deliberate pick fails open and yes is taken.
  Census 0 both legs under cooldown same-sitting
  suppression (sim-tradecool-b prereg autopsy + census).
- [open] 2026-12-12 — measurement/guardrails — pilot
  people-deaths guardrail breached by exactly 1 (56 vs 55)
  on seed-flip villages (one lost village each leg,
  different seeds) while every primary bar passed; consider
  pooled-only guardrail judging in successor preregs
  (sim-tradecool-b metric review).

## Proofs

- `scripts/test-tradecool-b.js` 46/46 (gate spellings OPT-IN
  named, browser-guard form, cooldown fires/expires D+3,
  decline re-stamp, abandonment, empty pitch, success
  clears/failed yes keeps, per-person + per-verb isolation,
  choosing-subject route kept, owned menus untouched,
  gate-off identity incl. stale record + no writes,
  save/load round-trip, no RNG, encounter-gear party
  fixture terms→decline→gone→back).
- Analyzer `--selftest` 46/46.
- Inherited: `test-tradestage-b.js` 38/38,
  `test-tradeprice-b.js` 59/59.
- Corpus: `perseed-tradecool-b-{before,after}/` pilot 8+8;
  confirm band 227109–227116 unspent.
