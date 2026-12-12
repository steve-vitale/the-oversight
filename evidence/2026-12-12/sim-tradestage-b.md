# sim-tradestage-b — evidence (trade/hawker staging build)

Loop B arm sim-tradestage-b, run fleshout-loop-b-20261212T0930Z,
axis winnability-chain. Prereg `sim-tradestage-b-prereg.md`
committed `f211913cb` BEFORE corpus; lever+instruments
`348202f36` `[needs-eyes]` (conversation.js ships to phone).
Base `6b5351fc3`. No canon doc covers trade pricing
(predecessor stated); conversation canon governed menu
ownership. Win-plan.js and TRADEPRICE score untouched.
Heartbeat ok at start and mid-run.

## Verdict: NO-GO, killed-at-pilot — staging works, filler bar breached

Pilot 8 paired seeds 222101–222108, risk-aware, 120d
death-aware win-truncated, predecessor shipped-default
substrate exactly (all conversation/role gates UNSET both
legs, labels `null`, `env -i`, census ON, capture cap
250,000) plus `TRADEPRICE=1` BOTH legs as substrate (prereg
§2: decline-always picker cannot close deals). Sole variable
TRADESTAGE unset (control) vs `=1` (treatment). Confirm
222109–222116 NOT run: pilot extension missed on filler.
**TRADESTAGE stays opt-in `=== '1'`, no flip** (frozen
enablement rule). Convergence: **killed-at-pilot**.
Taxonomy (§14a): **CONCEPT-DEAD as staged** — prereg froze
guardrail breach under concept-dead, and the always-on
guarantee is the thing that costs filler; a narrower staging
(cooldown / once-per-mention) is a new mechanism and a new
prereg, not a re-score of this one.

| Frozen bar (pilot extension) | Bar | Control | Treatment | |
|---|---|---|---|---|
| Terms laid out | ≥6 | 0 | **127** (trade 91, hawker 36) | pass |
| Accepted deals (trade_yes+hawker_yes) | ≥3 and > control | 0 | **23** | pass |
| Successful deals | ≥2 | 0 | **20** | pass |
| Initiation offered (picker-seen) trade / hawker | census | 2 / 1 | **384 / 197** | pool staged |
| Initiation taken trade / hawker | census | 0 / 0 | 91 / 36 | |
| Yes / no by kind | census | 0/0, 0/0 | trade 20/1, hawker 3/32 | |
| Knowledge levels / kcal spent / wares | secondary | 0 / 0 / 0 | 32 / 2100 / 0 | |
| Filler share | ≤ control +3pp | 15.64% | **19.44% (+3.81pp)** | **MISS** |
| Guardrails | prereg §5 | — | all hold | pass |
| Validity / residual / coverage | clean / 0 | clean | clean | pass |

The staging mechanism did exactly what the autopsy prescribed:
offered pool went from 3 picker-seen initiations in 5,768
control turns to 581 in 6,141 treatment turns, terms 0→127,
accepted 0→23, successful 0→20 (32 knowledge levels; price
kinds trust 12, food 8, knowledge 1; hawker yes 3 but 0 wares
acquired — finished pack food was 0 at those yeses). It
failed the frozen filler co-bar: filler 1,194/6,141 (19.44%)
vs 902/5,768 (15.64%), +3.81pp against a +3pp bar.
Decomposition: menu:more 1,165 vs 893 (+272), recap 16 vs 4,
silence 13 vs 5, total turns +373. Injecting 1–2 owed verbs
into every non-owned menu mechanically adds paging turns,
and the guarantee never cools down (see sense). §14 binds:
the miss is NO-GO, confirm unspent, never re-scored.
Analyzer: `tradestage-b-pilot-analysis.json`; selftest 41/41
with broken controls (insufficient pool, accepted miss,
success miss, filler, people-deaths breach, monster-surge
census-only, validity labels, equivalence divergence).

## Wall (shaped substrate — NO organic-convergence claim)

Pilot 8: control **national 7/8, table offered 8, sat 8
(full 1, lesser 7), wins 8/8, wave-4 8/8, wave-5 4/8, median
90.5d, lost 0, people deaths 47, monster deaths 758, second-
link 8/8, post-first raise accepted 25**; treatment
**national 8/8, table offered 8, sat 8 (full 1, lesser 7),
wins 8/8, wave-4 8/8, wave-5 7/8, median 94d, lost 0, people
deaths 43, monster deaths 758, second-link 8/8, raise
accepted 25**. Guardrails all hold (people deaths 43 ≤
max(47×1.10, 52); national/wins/second-link/lost/median/
raise within bars). Per-seed treatment days 90–113, all won;
trade activity concentrated: 222108 trade taken 54 / yes 7,
222106 hawker 36 / trade 14, 222103 and 222107 no trade turns
at all. These are substrate-pinned risk-aware villages;
nothing here says ordinary play converges — the wall numbers
moved favorably but on n=8 with a filler-breaching lever,
they are not a GO.

Panel (§15, attached `tradestage-b-panel.md`): 8 paired
cases, national delta +0.125, village deaths/run −0.5, all
observed metrics `no_material_signal`; compare status
`review_required` is the 8-case screen label, not a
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

Villages thrived on the shaped substrate both legs (8/8 wins,
median ~90–94d) and died the usual shaped deaths (people
43–47 pooled, monsters 758 both legs); trade finally
transacted in treatment — 20 successful knowledge deals,
32 levels — where control laid out zero terms. The blank
filled is staging reachability (mention→verb→terms→deal is
now proven end-to-end in the field, not just in isolation);
the blank documented is staging restraint: the guarantee as
built has no cooldown, so it pitches forever.

Sense (recorder captures choice/terms contexts, not convo
transcript lines; handler dialogue verified in proof fixture:
picking trade lays out pendingTrade and narrates the price —
trust/food/knowledge lines — honestly, no silent action).
Treatment contexts read sensibly at the deal level: e.g.
222108 d37 trade_yes, trust price, plant level 0→2, scholar
kcal 2370, pantry 6364 — a free deep-knowledge deal accepted;
222101 d80 trade_no, food price, pantry 7115 — declined on a
thin pantry. Control counterpoint is the predecessor pattern
unchanged: offered 2/1, taken 0, terms 0 — traders pitch and
never transact.

But the repetition reads robotic in exactly the flagged way,
and it is the same fact as the filler miss: 222108 took
`trade` 54 times for 7 yeses and 0 noes (47 terms laid out
and never answered in-sitting), and 222106 took `hawker` 36
times, declining the same "Smoked strips @300" 32 times with
finished food 0. A person would stop asking; a hawker would
stop pitching the same ware daily to someone who cannot pay
in finished food. The staging guarantee needs a memory
(cooldown after terms/decline, sold-out/pool-exhausted
suppression) before it can ship. Refusal spam within bar
(senseRefusal pass both legs).

## Metric review (§14)

Terms/accepted/successful measured the right thing and moved
by two orders of magnitude — staging was the binding
constraint, as the predecessor autopsy said. Filler is the
questionable bar as defined: it counts menu:more, which any
verb-injection mechanically inflates even when the added
turns are substantive trade turns (recap+silence only rose
9→29 of 6,141, 0.47% vs 0.16%). That does NOT re-score this
run — the bar was frozen and missed — but the successor
prereg should either (a) define filler as recap+silence only,
or (b) keep menu:more and demand the cooldown design beat
it. People-deaths guardrail behaved as intended (43 vs 47,
monster census identical 758=758 and correctly excluded).
Initiation offered (picker-seen) remains the right staging
denominator. Next arm: TRADESTAGE with cooldown (e.g. owed
verb guaranteed once per mention / N-day cooldown after
terms laid out or declined, hawker suppressed when ware
unaffordable-in-finished-food or sold out), fresh band, same
bars, filler definition decided in its prereg.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — TRADESTAGE staging
  (resume-strip exemption + mention→verb guarantee + page-1
  rank, conversation.js, opt-in) stages the pool: offered
  384/197, terms 127, accepted 23, successful 20 pilot vs
  control 2/1, 0, 0, 0; but filler 19.44% vs 15.64% (+3.81pp
  > +3pp bar) killed it at pilot, gate stays opt-in
  (sim-tradestage-b). Successor: cooldown staging, new prereg.
- [open] 2026-12-12 — conversation/trade — guaranteed verb has
  no memory: 222108 trade taken 54× (7 yes, 47 terms
  unanswered), 222106 hawker 36× declining same ware @300
  with finished food 0; staging needs cooldown/decline memory
  or it reads robotic and inflates paging filler
  (sim-tradestage-b sense).
- [open] 2026-12-12 — measurement/filler — filler share counts
  menu:more, which verb-injection mechanically inflates;
  recap+silence was 0.47% vs 0.16% while menu:more drove the
  +3.81pp breach. Successor prereg must decide the filler
  definition explicitly (sim-tradestage-b metric review).
- [open] 2026-12-12 — trade/hawker — hawker yes 3 but wares
  acquired 0 (finished pack food 0 at yes); price-aware
  accept and recorder finished-food definitions diverge or
  ware payment fails silently — check before any hawker GO
  claim (sim-tradestage-b).

## Proofs

- `scripts/test-tradestage-b.js` 38/38 (gate spellings OPT-IN
  named, browser-guard form, mention→verb, resume-strip
  exemption, undiscovered/non-trader/spiritless hidden, owned
  menus untouched, spent not re-injected, paging page 1, no
  RNG, encounter-gear party fixture terms laid out).
- Analyzer `--selftest` 41/41.
- Inherited: `test-tradeprice-b.js` 59/59.
- Corpus: `perseed-tradestage-b-{before,after}/` pilot 8+8;
  confirm band 222109–222116 unspent.
