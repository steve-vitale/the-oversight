# sim-tradecool2-b — evidence (2-day TRADECOOL window successor)

Loop B arm sim-tradecool2-b, run fleshout-loop-b-20261212T1230Z,
axis winnability-chain. Prereg `sim-tradecool2-b-prereg.md`
committed `d2d712c80` BEFORE corpus; lever+instruments
`be0060ec3` `[needs-eyes]` (conversation.js ships to phone).
Base `0c82b48b1`. No canon doc covers trade pricing
(predecessors stated); conversation canon governed menu
ownership/no-repeats. Win-plan.js and TRADEPRICE score
untouched. Band 230101–230116 verified unused before corpus
(2,590 prereg/findings/tracker/claim files, zero hits except
this run's own claim). Heartbeat registry lock was held by a
sibling at start/mid-run (skipped, retry-later), succeeded
after pilot.

## Verdict: NO-GO, killed-at-pilot — terms retention 32.9% < 40% pilot floor, sole miss

Pilot 8 paired seeds 230101–230108, risk-aware, 120d
death-aware win-truncated, predecessor substrate exactly
(all conversation/role gates UNSET both legs, labels `null`,
`env -i`, census ON, capture cap 250,000) plus
`TRADEPRICE=1` + `TRADESTAGE=1` BOTH legs. Sole variable
TRADECOOL unset (control = TRADESTAGE as killed at pilot)
vs `=2` (2-day window; `=1` stays exactly 3-day, proven).
Confirm 230109–230116 NOT run: pilot extension missed on
terms retention. **TRADECOOL stays opt-in (`'1'`/`'2'`),
TRADESTAGE stays opt-in, no flip** (frozen enablement rule —
no flip this arm regardless). Convergence:
**killed-at-pilot**. Taxonomy (§14a): **CONCEPT-DEAD as
staged** — prereg froze retention collapse under
concept-dead. §14 binds, confirm unspent, never re-scored.

| Frozen bar (pilot extension) | Bar | Control | Treatment | |
|---|---|---|---|---|
| Control terms (pool exists) | ≥6 | 167 | — | pass |
| Terms laid out | ≥40% control, ≥6 | 167 (trade 158, hawker 9) | **55 (32.9%)** | **MISS** |
| Accepted deals | ≥50% control, ≥3 | 25 | **17 (68%)** | pass |
| Successful deals | ≥2 | 25 | **17** | pass |
| Filler share (recap+silence+menu:more) | ≤ control +1pp | 14.16% | **12.88% (−1.28pp)** | pass |
| Max declines / person+verb | ≤ max(4, ⌈8/2⌉)=4 | 8 | **1** | pass |
| Within-window repeat terms (gap <2d) | ≤10% of terms | 119/167 (71%) | **0/55** | pass |
| Initiation offered trade / hawker | census | 495 / 46 | 209 / 0 | restraint |
| Initiation taken trade / hawker | census | 158 / 9 | 55 / 0 | |
| Yes / no by kind | census | trade 25/3, hawker 0/8 | trade 17/2, hawker 0/0 | |
| Knowledge levels / kcal spent / wares | secondary | 40 / 600 / 0 | 28 / 1500 / 0 | |
| Hawker yes, no ware acquired | census | 0 | 0 | no divergence |
| Guardrails | prereg §5 | — | all hold (people 53 ≤ cap 59.4) | pass |
| Validity / residual / coverage | clean / 0 | clean | clean | pass |

Filler definition KEPT from predecessors (recap + silence +
menu:more, menu:more included): filler 612/4,752 (12.88%)
vs 717/5,064 (14.16%), −1.28pp — a larger filler payback
than the 3-day arm's −0.87pp on its band; menu:more 599 vs
702, recap+silence 13 vs 15 (0.27% vs 0.30%). Analyzer:
`tradecool2-b-pilot-analysis.json`; selftest 46/46 with
broken controls (terms-retention miss, accepted miss,
success miss, filler, repeat-cap breach, within-window
gap<2 definition — gap-1 counts, gap-2 spaced, post-success
exempt — people-deaths breach, monster-surge census-only,
validity labels incl. treatment `'2'`, equivalence
divergence).

Terms-retention honesty: the 2-day window did NOT retain a
higher share than 3-day did (32.9% here vs 40.0% there),
but the bands are not comparable denominators — this
control staged an enormous burst pool (167 terms, trade
taken 158; predecessor control 65) while treatment terms
in absolute terms more than doubled the 3-day arm's (55 vs
26) and accepted/successful retained 68% (vs 60%). The
ratio bar is doing exactly what it was frozen to do:
cooldown at either window cuts the repeat-terms pool by
roughly two-thirds, because most control terms ARE the
robotic repeats (119/167 within-window). A retention bar
against a denominator that is mostly the pathology being
removed may be unpassable by any cooldown that works —
that is a metric-review proposal for a successor prereg
(e.g. retention of accepted/successful + absolute terms
floor, terms ratio demoted to census), NOT a re-score of
this run. The bar was frozen, it missed, confirm unspent.

Guardrail decomposition: national 5=5, second-link 8=8,
wins 7=7, lost 1=1, median 89.5 ≥ 90−5, raise accepted
18 ≥ 21−3, people deaths 53 ≤ max(54×1.10, 59) — all
hold, unlike the 3-day arm's people-deaths breach.
Monster deaths 617→600 (census only). Hawker vanished in
treatment (offered 46→0, taken 9→0): control hawker was a
single seed/person burst (230106 diana_osei, 9 terms,
8 declines, "Surgeon's Kit @700"); treatment trajectory on
230106 diverged under trade cooldown and the hawker verb
was never offered — trajectory variance, not suppression
of a staged hawker pool (proof shows hawker staging/
cooldown both work; census honestly 0).

## Wall (shaped substrate — NO organic-convergence claim)

Pilot 8: control **national 5/8, table offered 8, sat 7
(full 0, lesser 7), wins 7/8, wave-4 8/8, wave-5 4/8,
median 90d, lost 1, people deaths 54, monster deaths 617,
second-link 8/8, post-first raise accepted 21**; treatment
**national 5/8, table offered 8, sat 7 (full 1, lesser 6),
wins 7/8, wave-4 8/8, wave-5 5/8, median 89.5d, lost 1,
people deaths 53, monster deaths 600, second-link 8/8,
raise accepted 18**. These are substrate-pinned risk-aware
villages; nothing here says ordinary play converges —
national/wins did not move.

Panel (§15, attached `tradecool2-b-panel.md`): 8 paired
cases, national/table/wins/lost delta 0, village deaths/run
−2.25, all observed metrics `no_material_signal`; compare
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
(7/8 wins each, median ~90d, one lost village 230104 both
legs). Trade transacted both legs (control 25 successful,
treatment 17; knowledge levels 40 vs 28). The blank filled:
the 2-day spelling exists alongside 3-day with exact
gate-off identity, and restraint works at the shorter
window (within-window repeats 119→0, max declines 8→1,
filler −1.28pp, guardrails all hold). The blank documented:
terms retention against a burst-inflated control pool still
fails the frozen ratio, so the staging+cooldown pair still
cannot ship as staged at either window.

Sense (recorder captures choice/terms contexts, not convo
transcript lines; handler dialogue verified in proof
fixture: terms narrate price honestly, decline lines
unchanged). Repetition drops visibly but the 2-day cadence
is still metronomic where terms go unanswered: control
230103 zoe_adams trade terms landed near-daily d33–61 and
d65–75 (38 terms, 1 decline); treatment zoe_adams terms
d31–35 each followed by a successful yes (knowledge/food
prices, plant 0→2→3, pantry 22k–27k) — success clearing
correctly allows daily deals, that reads human. But
treatment 230108 owen_smith terms d28,30,32,…,46 every
other day with no yes/no at all (24 terms pooled) — the
predecessor prereg's warning verbatim: "2d leaves
every-other-day pitching, still robotic." Declines are
honored: treatment declines only 2 pooled (230103 d26
food price, 230106 d27 knowledge price, both finished
food 0), no re-pitch next day; control diana_osei declined
"Surgeon's Kit" 8× d58–66 near-daily at finished food
0–1925 — the robotic pattern the cooldown exists to break,
absent in treatment. Hawker yes-no-ware census: **0 both
legs**. Refusal spam within bar (senseRefusal pass both
legs).

## Metric review (§14)

Filler with menu:more kept measured the right thing again
(−1.28pp paired, recap+silence same direction). Repeat
census captured the pattern cleanly (within-window gap<2:
71%→0%, max declines 8→1). The questionable bar is terms
retention as a ratio: control terms are dominated by the
repeat pathology itself (71% within-window), so any
cooldown that works mechanically fails ≥40% whenever the
control band bursts hard — 3-day got 40.0% on a 65-term
control, 2-day got 32.9% on a 167-term control while
retaining more absolute terms (55 vs 26) and a higher
accepted share (68% vs 60%). Successor prereg proposal
(next arm, not a re-score): judge deal flow on
accepted/successful retention + absolute terms floor, keep
within-window/max-declines/filler as the repetition bars,
demote terms ratio to census — or define terms retention
against control terms excluding within-window repeats.
Window-length question itself is now answered as far as
these bars can: 2d vs 3d changes cadence (every-other-day
vs every-third-day unanswered pitching) and guardrail luck,
not the retention verdict. Next arm options: (a)
affordability/success-aware re-ask (predecessor option b)
under a corrected retention definition; (b) staging+
cooldown enablement decision stays parked — neither gate
flips on this evidence.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — TRADECOOL=2
  (2-day decline/terms window, conversation.js opt-in, =1
  stays exactly 3-day, gate-off identity incl. stale
  record) works mechanically: within-window (gap<2) repeat
  terms 119→0, max declines/person+verb 8→1, filler
  12.88% vs 14.16% (−1.28pp, menu:more kept), accepted
  retained 17/25 (68%), successful 17/25, guardrails all
  hold (people 53 vs cap 59.4); but terms retained only
  55/167 (32.9% < 40% pilot floor) — killed-at-pilot
  NO-GO, sole miss, both gates stay opt-in
  (sim-tradecool2-b).
- [open] 2026-12-12 — measurement/retention — terms-
  retention ratio denominator is mostly the pathology:
  control terms 71% within-window repeats, so a working
  cooldown fails ≥40% whenever the control band bursts
  (3d: 40.0% on 65 control terms; 2d: 32.9% on 167 while
  retaining 55 absolute terms and 68% accepted). Successor
  prereg should judge accepted/successful retention +
  absolute terms floor, or exclude within-window repeats
  from the denominator (sim-tradecool2-b metric review).
- [open] 2026-12-12 — conversation/trade — 2-day cadence
  still metronomic where terms go unanswered: treatment
  230108 owen_smith terms every other day d28–46, no
  yes/no; success-clearing daily deals read human (230103
  zoe_adams d31–35 yes each day). Window length tunes
  cadence, not the retention verdict (sim-tradecool2-b
  sense).

## Proofs

- `scripts/test-tradecool2-b.js` 66/66 (gate spellings
  OPT-IN `'1'`/`'2'` named, browser-guard form, `=1`
  window unchanged stamp D+3/suppressed D+2/back D+3, `=2`
  stamp D+2/suppressed rest-of-D+D+1/re-staged D+2 page 1,
  decline re-stamp, abandonment, empty pitch
  nothing-known + sold-out, success clears trade + hawker
  buy, failed yes keeps, per-person + per-verb isolation,
  choosing-subject route kept, owned menus untouched,
  gate-off identity incl. stale record + no writes,
  save/load round-trip under `=2` + ignored gate-off, no
  RNG, encounter-gear party fixture terms→decline→gone→
  back D+2).
- Analyzer `--selftest` 46/46.
- Inherited: `test-tradecool-b.js` 46/46,
  `test-tradestage-b.js` 38/38, `test-tradeprice-b.js`
  59/59.
- Corpus: `perseed-tradecool2-b-{before,after}/` pilot
  8+8; confirm band 230109–230116 unspent.
