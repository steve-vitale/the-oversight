# Window-aware FRAGILESWEEP restraint — EVIDENCE (arm sim-windowrestraint-a)

Run fleshout-20261212T0815Z Loop A, axis scale-onramp.
Base 91f5c9098, prereg 58eea4eb4 frozen before corpus,
lever+instruments d3ce37785 [needs-eyes]. Fresh band
220101-220116 (whole-token verified unused; only this
run's claim named it), paired control
FIRSTCONTACT=1 FRAGILESWEEP=1 WINDOWRESTRAINT=0 vs
armed WINDOWRESTRAINT=1, substrate W5SEEK=1
MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0 SIGNLAUNCH=0
HOLDERSUCC=0, INITSTAMP default ON, 120d death-aware
win-truncated, competent policy. Pilot 8
(220101-108) both legs, 16/16 errors 0; pilot-kill
rule fired, judged at pilot, pooled 16 NOT run.
Lever: WINDOWRESTRAINT=1 layered on FRAGILESWEEP;
holder's own withheld-ask streak
(plan.windowHeldDays, armed-only writes) >= 2 with
pantry 3-6 and deed unmet overrides withholding;
pd<3 floor never bypassed; override voice replaces
sweep voice. Proof scripts/test-sim-windowrestraint-a.js
13/13 pre- and post-corpus; predecessors
test-sim-fragilesweep-a.js 9/9,
test-sim-sweepcombo-a.js 10/10 pre-corpus;
test-guardform-b.js 972/972 (WINDOWRESTRAINT
classified (b) opt-in; HOLDERBYPASS also classified
(b) — landed opt-in after the audit, proof was red
on base without it; 116 gates, b=60). Summary
windowrestraint-pilot-summary.json;
perseed-windowrestraint-a/ (16 files). §15 panel
attached (windowrestraint-panel-{before,after}
.json.gz, compare md/json with
--intervention-flags WINDOWRESTRAINT:
review_required screen, every paired delta 0,
village deaths 86 = 86/run cross-checks analyzer
exactly). Telemetry vs scale-wall baseline
attempted — REFUSED recorder-corpus exit 2 (known);
baseline NOT rolled. Index clobber after both
safe-commits, repaired per AGENTS.md. One heartbeat
skipped (registry lock >120s, known jam); later
heartbeat ok. No default flipped; WINDOWRESTRAINT,
FRAGILESWEEP, FIRSTCONTACT all stay opt-in.

## Verdict vs frozen bars (§14 binding, pilot 8):
## NO-GO, killed-at-pilot, mechanism invisible

Pilot kill rule fired on mechanism: override sweeps
0 armed (bar > 0), so extension denied per prereg.
GATE pass (errors 0, paired n equal). MECHANISM
FAIL: override sweeps 0 armed / 0 control;
withheld 2 = 2 (bar strictly down). PRIMARY FAIL:
deed-met-at-sit 3 = 3 and full-ever 2 = 2 (not
down, pass those terms) but no improvement term —
deed not up, full not up, withheld not <= control
- 2 (2 vs 0 needed) — so primary fails as frozen.
DEATHS PASS both definitions trivially (legs
identical): village deaths/run 86.0 = 86.0
(bar +1.0), total deaths 688 = 688 (+0%, bar +3%).
GUARDRAILS pass: wins 8 = 8, national 8 = 8,
full-ever 2 = 2, wave5-unlock 5 = 5, lost 0 = 0,
starvation 0 = 0, median gameDays 98 = 98,
person deaths 30 = 30. VOICE pass (sweep voices
3 = sweeps 3 both legs, withheld voices 2 =
captured 2 both legs, override voices/lines 0 =
0). INSUFFICIENT-DATA not triggered as defined
(control withheld 2 > 0, uw5 deed-unmet seeds 5).
Kill class (§14a): NOT concept-dead (proof fixture
fires the override exactly as designed; the
216107 shape it targets is real), NOT
metric-broken (override > 0 at pilot is the honest
visibility bar) — binding-frequency /
substrate-shape: restraint bound only 2 days on
1/8 seeds, split across two holders, so no
holder's streak ever reached 2. The lever as
shaped (per-holder streak) cannot fire when
holder rotation fragments the count.

## What moved, per seed

Nothing: all 8 seeds summary-identical legs.
3/8 never unlock wave 5 (220102/105/108), sit
lesser, faced 0 — unlock remains first gate.
220104 is the only restraint-binding seed: unlock
d72, faced 1, deed unmet, sit lesser d93, deaths
74. Withheld d77 (Ethan, pantry ~5) and d83
(Daniyar, pantry ~5) — two holders, six days
apart, each streak 1 in the armed leg; no third
fragile ask from either before sit, so the
override never armed. This is the fragmentation
shape in miniature: the village held the sweep
twice, but no single holder held it twice.
220106 swept twice (d66 south, d72 east, ample
pantry), faced 2, deed met, full seat, deaths
121. 220107 swept once d69, faced 4, deed met,
sat lesser d90 (full-ever false despite deed —
other full-seat terms bound), deaths 71.
220103 faced 5 unaided, deed + full, deaths 130
(person deaths only 3 — monster-side bill).
220101 unlock d79, faced 1, deed unmet, no sweep
ask reached the gate (blocks 0, withheld 0 —
ask never staged or sign/companion classes
upstream), sit lesser d104. No-contact days
65 = 65 (timing 8, supply 10, ranging 30,
perception 17): ranging is the largest class and
the sweep ask still rarely stages on it.

## Wall numbers (pilot 8, judged n)

Control -> armed (identical): national 8 -> 8/8,
sat 8 -> 8, full-ever 2 -> 2/8, wins 8 -> 8/8,
wave5-unlocked 5 -> 5/8, faced pooled 13 -> 13,
facedCapped2 8 -> 8, deed-met at sit 3 -> 3/8,
median gameDays 98 -> 98, lost 0 -> 0,
starvation 0 -> 0, total deaths 688 -> 688,
village deaths/run 86.0 -> 86.0, person deaths
30 -> 30, sweeps 3 -> 3, withheld 2 -> 2,
override sweeps 0 -> 0, no-contact days 65 -> 65.
Organic-vs-shaped, plain: ordinary unshaped
villages under the competent policy on the stated
substrate flags; all sit, win, and reach national
in this band, full seat gated first by wave-5
unlock (3/8 never), then deed (3/5 uw5 seeds met).
The override changed nothing here because
restraint barely bound — convergence picture
unmoved, full seat 2/8 either way.

## Sense-test

3 sweep lines name holder + companion + direction,
truthful faced-none, claim no sign: 220106 d66
Ashanti to Yulibeth "No sign worth walking... we
range far south together — the ledger wants two
different Producers faced and we have faced none
of them yet." 220107 d69 Adaeze to Desmond, same
family, truthful. 2 withheld lines name true
pantry days (5, 5) and claim no sign: 220104 d77
Ethan "No blind sweep today. The pantry holds
about 5 days..." and d83 Daniyar "Hold the
sweep... About 5 days of food in the pantry is
too thin..." — two different holders six days
apart reads as village consensus, not choral
duplication; coherent, decision legible. Override
voice exists only in proof fixture (held count +
pantry + window closing, truthful there);
[needs-eyes] on the new voice when/if it ever
fires in organic play — no corpus line to judge.

## Village assessment

220104 is the blank, again in miniature: a village
that unlocked wave 5 on d72, faced one Producer,
and twice talked itself out of a blind sweep on a
5-day pantry — Ethan on d77, Daniyar on d83 —
then sat lesser on d93 with the deed still short.
Each refusal was locally sensible; nobody owned
the accumulating calendar, because the streak
lived in two different heads. That is exactly the
216107 disease at lower dose, and my per-holder
streak reproduced the fragmentation instead of
curing it: the window term must be village-lived
(held days the fire has heard, shared across
holders) or the threshold must be 1. Who thrived:
220103/220106 took full seats; 220106's two ample-
pantry sweeps are the combo working as designed.
Who died: person deaths 30 total, starvation 0 —
deaths price was never at issue in this band;
contact staging was. Blank documented, not
filled: window term fragmented by holder rotation.

## Metric review (§14)

Bars held and bit on mechanism. The pilot-kill on
override = 0 was the right call — extending to 16
on a lever that cannot fire under holder rotation
would spend seeds proving frequency, which the
pilot already showed (withheld 2 days / 8 seeds,
max per-holder streak 1). Primary shape (deed/full
not down + one improvement term, faced capped at
2) was not tested by this corpus and remains
untested, not disproven. Deaths bars passed
trivially on identical legs — no information about
override deaths price; a successor that actually
fires must re-prove both deaths definitions.
Convergence: NOT converged; killed-at-pilot.
Successor options for coordinator: (a) village-
level held-days term (shared streak on village
state, voiced as fire-heard refusals) with same
threshold 2, fresh prereg + band; (b) per-holder
threshold 1 (override on second ask) — cheaper,
but restraint then holds only one day, closer to
unrestrained; (c) screen a band for control
withheld >= 6 before arming, so frequency is
staged rather than hoped for. (a)+(c) together is
the honest next shape. Any needs fresh prereg.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — WINDOWRESTRAINT window-override NO-GO killed-at-pilot (sim-windowrestraint-a, band 220101-108): override sweeps 0, withheld 2=2 split across two holders (220104 Ethan d77 / Daniyar d83), legs identical, deed 3=3 full 2=2 deaths 86.0=86.0/run. Per-holder streak fragments under holder rotation; flag stays opt-in, no flip.
- [open] 2026-12-12 — win-plan — successor shape: village-level held-days window term (shared across holders) and/or band screened for control withheld>=6, fresh prereg; per-holder threshold-1 is the cheaper alternative. Override deaths price still unmeasured (never fired in corpus).
- [open] 2026-12-12 — guardform — HOLDERBYPASS was unclassified in test-guardform-b (proof red on base); classified (b) opt-in === '1' by sim-windowrestraint-a alongside WINDOWRESTRAINT (b); 116 gates, 972/972.
