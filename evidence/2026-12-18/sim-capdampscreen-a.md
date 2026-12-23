# CAPDAMP screen-then-pair — EVIDENCE (arm sim-capdampscreen-a)

Run fleshout-20261218T1915Z, axis scale-onramp. Base
b5b2c4f25, prereg+instruments+proof f2535583a frozen
before screen, screen corpus+summary d1c4b9f6f. Pool
268101-268164 (64), control-only CAPSPEND=1, shipped-
default substrate, competent, 150d death-aware. Proof
scripts/test-sim-capdampscreen-a.js 11/11 (gate form,
off = exact CAPRESERVE, deferral persists/reverts,
empty immediate, reserve+ceiling 6, numeric silent,
truth, CAPVOICE=0, analyzer broken controls incl
selection short-window fixture selects nothing,
census-only last-gate not reached-at-dawn, contact
scale). No src change. Canon docs/CANON.md + TABLE.md;
no canon doc covers capstone voice/cap spend/damping.
Infra note: VM restart killed first screen pass at
15/64; resumed missing seeds only (driver refuses
overwrite), 64/64 files, errors 0. Registry heartbeat
lock jammed >120s on retries post-restart.

## Verdict vs frozen bars: NO-GO at screen gate

SELECTED 6/64 < 8 (incidence 9.4%). Frozen selection
(control lag >= 3 AND empty-lag >= 1, seed order):
268102 (lag 3/empty 3), 268126 (26/26), 268129
(12/12), 268130 (20/7), 268146 (7/7), 268150 (26/26).
Per prereg this IS the verdict: no paired corpus, no
panel, no silent pool extension, no re-scoring to a
6-seed pilot. Classification §14a: SUBSTRATE-MISSING
at the frozen incidence — NOT concept-dead (selected
villages show exactly the long last-gate silence:
pooled selected lag 94d, empty 81d; five of six sat
full with the last-gate line never voiced in control,
dawn-reached d65-d99). CAPDAMP stays opt-in; no flip
earned, none attempted.
Pool size needed at observed 6/64 rate: expected 86
seeds for 8 selected (108 for 80% chance, 124 for
90%); expected 171 for 16 (203 at 80%, 224 at 90%).
Successor must budget that pool up front (screen is
control-only, ~1 leg) or take capdamp16 option (b):
flip arm with contact inherited from prior bands.
Near-misses shape the rate: lag-positive 12/64, pool
lag 115d / empty 81d — depth is ample, breadth is the
constraint. Five seeds lag >= 3 with empty = 0
(268101/114/117/133/152, non-empty-blocker silence
the reserve slot also targets) fail the empty term;
relaxing it next prereg is a design call to defend,
not a re-score here — it would have selected 11/64.

## Wall numbers (screen pool 64, control, organic)

national 56/64, sat/table 60/64 (full 15, lesser 45),
fullEver 15/64, wins 60/64, wave5-unlocked 38/64,
lost 4/64, median gameDays 92, people deaths 366.
Classes: full 15, deed-met-but-lesser 13,
deed-unmet-at-sit 32, lost 4. Voice: 37/64 seeds
uttered (91 lines), cap-state days > 0 on 38/64,
median lesser window 56d, median cap-state window
14d where present. Plain read: ordinary villages sit
~d92 and half never meet the deed; the cap-voice
silence defect lives in the minority that reach a
deliverable capstone early and wait — exactly the
screened six. No convergence claim (voice-only,
screen gate failed).

## Sense-test (selected-seed control lines read)

All 18 selected-seed lines truthful at say-time; the
defect is absence, not falsehood. 268126 voices
d53/d58/d61 (deliverable, blockers named), cap spent,
then silent from last-gate dawn d65 to full sit d91 —
26 days nobody says delivery is the last gate.
268150 same shape d54/d60/d62, silent d66-d90.
268146 voices d65/d67/d68 near-consecutive (two
speakers alternating, same deed) — the undamped
cadence CAPDAMP exists to space — then 7 empty-lag
days. 268102: same speaker three times d68/d69/d77
near-duplicate short lines, then lost d82 with
last-gate dawn d80 unvoiced; cadence reads ledger-
stamped, not human, in control. No treatment lines
exist to judge (screen gate); damping cadence remains
as capdamp/capdamp16 sense-reads found it.

## Village assessment

268126/268150 thrived to full seats while the ledger
went quiet for ~4 weeks at the exact moment the deed
became the only gate — a player waiting on a cue
never gets it; delivery happened anyway under the
competent policy, so the harm is legibility, not the
win. 268102 died lost d82 national, wave5-unlocked,
last gate reached d80 unvoiced — silence at the end.
268130 longest window (lesser 69d, cap-state 48d, sit
d104): three early voices, then short-empty and
last-gate states both silent (empty-lag 7). Blank
filled: none shipped. Blank documented with a price:
contact incidence 6/64 and the pool arithmetic above;
dawn-snapshot instrument (dawnCapStates) landed in
the driver for the successor's reached-at-dawn term.

## Panel / telemetry

Not run — prereg bars judge and the screen gate
failed before any paired corpus existed; a panel on
6 screened seeds would re-score the frozen design.
Telemetry-check likewise has no treatment corpus;
baseline not rolled. Both owed by the successor arm
that clears the screen.

## Metric review (§14)

Selection rule worked as designed (8 selected would
guarantee contact 24/8 by construction) but incidence
was overestimated from prior bands: lag-positive
breadth 12/64 (19%) matches history, yet half of
those carry empty = 0, so the empty term halves the
yield. Depth per selected seed is far above the
per-seed bar (median lag 16d) — the phenomenon is
rare-and-deep, and any future contact term sized in
seeds must price ~9% incidence. Dawn vs census:
selected last-gate dawn day = census day + 1 on
268102/126/129/130/146 (census sees the state the
evening it forms; first dawn that could voice it is
next) — reached-at-dawn is the honest term, kept.
Relative-lag floor max(4, control/2) untested here
(no treatment leg), carried to successor prereg.

## Findings lines for coordinator

- [open] 2026-12-18 — table — CAPDAMP screen-then-pair
  NO-GO at screen gate (sim-capdampscreen-a, pool
  268101-164 control-only): selected 6/64 < 8 frozen
  (lag>=3+empty>=1; selected lag pooled 94 empty 81,
  5/6 sat full last-gate unvoiced); lag-positive
  12/64, pool lag 115 empty 81. No paired/panel per
  prereg, zero src change, CAPDAMP opt-in stays.
  SUBSTRATE-MISSING incidence, not concept-dead.
- [open] 2026-12-18 — table — cap-material contact
  incidence priced: 6/64 (9.4%) at lag>=3+empty>=1;
  successor pool expected 86 for 8 selected (124 at
  90%), 171 for 16 (224 at 90%), or flip arm with
  contact inherited (capdamp16 option b). Five
  lag>=3/empty=0 near-misses: empty term halves yield
  — relaxing it is a defended prereg call, not a
  re-score.
