# CAP voice stack flip — EVIDENCE (arm sim-capflip-a)

Run fleshout-20261219T0015Z, axis scale-onramp. Base
24099304a, prereg 76eefbe0b frozen before sims, flip+
instruments+proof 76a56a68d [needs-eyes], corpus+panel
f2af4243d. Canon: docs/CANON.md + docs/TABLE.md +
MEASUREMENT §§9-12,14-15 read; no canon doc covers cap
voice spend/damping — ground truth table.js (prior arms
same finding). Flip earned by sim-capdamp124-a GO; this
arm verifies the flip delivers the proven treatment
under shipped defaults, not re-judging the mechanism.
Proof scripts/test-sim-capflip-a.js 8/8 (unset=ON all
three, =0 exact per layer, layering via opt-outs incl
=1-below cannot revive CAPSPEND=0, unset=damped stack
deferral+reserve slot, CAPDAMP=0=exact reserve ceiling
8, CAPRESERVE=0=exact spend cap-3 numeric silent,
all=0=exact shipped-old numeric re-voice spends cap-3,
CAPVOICE=0 silences, analyzer broken controls).

Flip semantics landed in src/js/table.js only:
_capSpendOn/_capReserveOn/_capDampOn default ON unless
env explicitly '0'; layering DAMP>RESERVE>SPEND via
opt-outs; browser (no process) = ON — the player now
hears the damped material-exempt cap voice. =0 on any
gate = exact prior layer; all three =0 = exact
shipped-old. No other src change.

## Verdict vs frozen bars (§14 binding): GO, both legs

Leg 1 inherited-contact (capdamp124 first-8 screened
seeds, control all=0 vs treatment all-unset): GATE
pass (16/16 files, errors 0, flags exact per leg,
stack fires initStamps 12 + sweeps 9 + launches 8 both
legs). Every bar pass: treatment empty-lag 0 (control
86); max lag/seed 3 <= 4 (control 65, total lag 13 vs
157); min-gap violations 0 (control 8); spam max
6/seed <= 6, consecutive pairs max 1 <= 1, same-sig
re-voices max 1 <= 1; truth 35/35 = 100% (control
24/24, numeric-spend 0 vs control 8); last-gate voiced
7/7 treatment seeds reaching it at dawn (control 1/7;
271176 never reached it at dawn either leg); identity
exact per seed, diffs 0. Voice-only, as claimed. The
flip delivers the capdamp124 treatment shape on the
moved substrate (treatment lag 13, damped dawns 21,
empty 0, last-gate 7/7 — same headline numbers as
capdamp124 treatment; utterances 35 vs 37 and two
last-gate dawns later, 271101 d91 / 271187 d89, from
sibling merges since). Control is now true shipped-
old, worse than capdamp124's CAPSPEND-only control
(lag 157 vs 95, numeric-spend 8, last-gate 1/7 vs
0/7): the full stack's value over what players had is
larger than the opt-in-era comparison showed.

Leg 2 fresh organic pilot 276101-108 (control all=0
vs treatment all-unset): GATE pass (16/16, errors 0,
flags exact, stack fires 7+4+9 both legs). Every bar
pass: identity wall exact per seed, diffs 0; spam max
3/seed, consecutive 0, same-sig 0, min-gap violations
0 (control: max 3, consecutive 2, min-gap 2 — 276108
voiced 3 consecutive dawns in control, 1 in
treatment: damping visible organically); truth 10/10
= 100% (control 14/14, numeric-spend 0 vs 2);
treatment empty-lag 1 <= control 1 (same seed 276107
both legs, see metric review); people deaths 46 = 46,
median gameDays 93 = 93, lost 1 = 1. Contact was not
thin here by luck of the band (cap-state days 75,
last-gate reached+voiced 276101 d76 both legs), but
per prereg contact was judged on leg 1 regardless.

GO = both legs. Flip kept, [needs-eyes] on the flip
commit (voice change Steve should hear). Convergence:
cap voice spend/reserve/damp mechanism converged AND
now shipped default; NOT converged on full seat or
organic scale (wall below, flat by identity).

## Wall numbers

Inherited 8 (screened, NOT organic rates, both legs
identical): national 8/8, sat 7/8 (full 4, lesser 3),
wins 7/8, wave5 8/8, lost 0, median gameDays 93,
people deaths 29 (monster 8, the wild 4, wound 3,
stranger 3). Classes: full 4, deed-met-but-lesser 3
(sole gate capstone-undelivered), never-sat 1
(271129). Lesser-window 476d, cap-state 265d.
Organic 8 (fresh, both legs identical): national
7/8, sat 7/8 (full 1, lesser 6), wins 7/8, wave5 6/8,
lost 1 (276105 village lost d75), median 93, people
46 (monster 11, thirst 6, sickness/alien 4 each).
Classes: full 1, deed-met-but-lesser 2 (sole gate
capstone-undelivered), deed-unmet-at-sit 4, lost 1.
Cap-state 75d across 6/8 villages. Plain read:
ordinary villages sit lesser ~d93, deed unmet or
capstone undelivered; voice is now timely and damped
by default, delivery/payable-pair survival remains
the choke above voice. No convergence claim from this
arm: voice-only, wall flat by identity.

## Sense-test (all 45 treatment lines read)

All 45 truthful at say-time, none stale or false.
Inherited: last-gate line lands the dawn it forms on
all 7 reaching seeds (271101 d91, 271129 d126, 271154
d66, 271177 d94, 271183 d81, 271184 d79, 271187 d89)
where control voiced it on 1/7 — control spent its 3
lines early, 8 of them on numeric-only progress, then
sat silent through 86 empty-lag days. Cadence spaced
(mostly 4-7d gaps, rotating speakers); the two
adjacent-day pairs (271154 d65/66, 271184 d67/68) are
empty-blocker state changes (last-gate / short-empty),
not metronome. Template repetition real ("Paperwork,
but ours" recurs) but each repeat carries a shrinking
blocker list — a ledger updated aloud. Honest
wrinkles, both truthful, same as capdamp124: 271129
last-gate d126 -> regional-standing d138 -> last-gate
d141 (standing oscillates, voice follows); 271154/
271184 voice last-gate then short-by-1 days later as
the payable pair breaks — arguably the most useful
lines in the corpus. Organic: short-by-1 dominates
(7/10 lines, scholar-split named plainly), one
last-gate (276101 d76), no consecutive-day voices, no
repeats of the same signature. Sense: PASS.

## Village assessment

271101/271177/271183/271187 thrived to full seats;
in control only 271187 ever heard delivery was the
last gate, in treatment a named villager says it the
dawn it becomes true on all four. 271129 the long
waiter again (never sat by d145, national late):
control silent 17 empty days, treatment voices the
gate forming, un-forming, re-forming. 271154/271176/
271184 sat lesser, deed met, capstone undelivered
sole gate — voice timely in treatment, delivery is
the choke. Organic: 276101 full seat with last-gate
voiced d76; 276106/276107 deed-met-but-lesser, short
by one payable veteran to the sit; 276105 lost d75
with no cap voice at all (never reached the window —
honest silence); 276102 likewise never voiced.
Who thrived/died identical both legs by construction.
Blank filled: the proven cap voice stack is now what
players actually hear by default, =0 opt-out exact.
Blank documented: 276107 empty-lag day (below).

## Panel (§15) / telemetry

Panel: before all three =0 / after all three unset,
competent, fresh pilot 8 (276101-108), 150d, driver
substrate env, CAPSPEND+CAPRESERVE+CAPDAMP declared
intervention (before "0"/"0"/"0", after null/null/
null). review_required screen label (compare exit 2),
every observed metric delta exactly 0 — win/entry/
sitting 0.875, national 0.875, player deaths 1.625/
run, village deaths 91.75/run; no regression_watch.
Attached capflip-panel-{before,after}.json.gz +
compare md/json. Panel blind to voice; bars judge —
GO stands. (8 cases, 0 cached jobs each leg.)
Telemetry-check vs scale-wall baseline on inherited
treatment corpus, verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows
carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared
with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these
files." exit 2; baseline NOT rolled. Expected refusal.
Infra notes: registry heartbeat lock jammed on 3
attempts this arm (retry skipped, work unaffected);
drivers ran 4-way parallel under sibling load, queued
duplicate treatment invocations refused overwrite
(exit 3) as designed, corpora complete 32/32.

## Metric review (§14)

Metrics held; both legs judged exactly as frozen, no
re-score. Two notes, neither changes the verdict:
(1) Organic empty-lag 1 = 1 is one census artifact
seed (276107): dawn d75 first empty-blocker short
state, voiced d76 both legs; census d74 already showed
empty post-dawn, so second-census-day counting charges
d75. Same both legs, bar was <=, but a future absolute
empty-lag=0 organic bar would fail on dawn/census
offset, not silence — price that before freezing one.
(2) Inherited treatment reproducing capdamp124's
headline numbers (lag 13, damped 21, empty 0) on a
moved substrate is the flip-delivery evidence the
prereg wanted; utterance count drift (37->35) shows
substrate, not mechanism, moved. Min-gap violations
(control 8 -> treatment 0 inherited; 2 -> 0 organic)
remain CAPDAMP's cleanest marginal metric.

## Findings lines for coordinator

- [open] 2026-12-18 — table — CAP voice stack flip
  GO both legs (sim-capflip-a): CAPSPEND+CAPRESERVE+
  CAPDAMP shipped default ON in table.js (=0 opt-out
  exact per layer, browser ON) [needs-eyes];
  inherited-contact treatment empty 0 maxlag 3
  min-gap 0 truth 35/35 last-gate 7/7 identity exact
  (control shipped-old lag 157 empty 86 numeric 8
  last-gate 1/7); organic 276101-108 identity exact,
  spam/truth pass, empty 1=1, panel flat
  review_required, telemetry recorder-refusal baseline
  not rolled. Cap voice mechanism converged + shipped;
  delivery/payable-pair remains choke above voice.
- [open] 2026-12-18 — table — census-vs-dawn offset
  charges 1 empty-lag day on 276107 both legs (dawn
  d75 empty first seen, voiced d76; census d74 already
  empty) — future absolute empty-lag=0 organic bars
  must price dawn/census offset or judge at dawn.

Post-run note: rebased onto master c15396ea0 (courtprice-b
+ askwarm-b merged during this arm); proof re-run 8/8
green post-rebase. Disclosure: sim-askwarm-b (Loop B,
merged mid-arm) used band 276101-276116, overlapping
this arm's organic 276101-108 — at prereg time the band
was whole-token grep-free and live claims named no seed
bands; overlap is cross-arm seed reuse on a different
substrate/question, disclosed here, verdict unaffected
(identity/spam/truth bars are within-arm paired).
