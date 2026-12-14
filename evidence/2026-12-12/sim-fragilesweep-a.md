# Fragility-priced FIRSTCONTACT restraint — EVIDENCE (arm sim-fragilesweep-a)

Run fleshout-20261212T0615Z Loop A, axis scale-onramp.
Base 27b28c236, prereg e1e10bdfd frozen before corpus,
lever+instruments 7f7d7122a. Fresh band 212101-212116,
paired FIRSTCONTACT=1 both legs, FRAGILESWEEP 0 vs 1,
firstflip substrate (W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1
DEEDPARTY=0 SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP default
ON), 120d death-aware win-truncated, competent policy.
Pilot 8 (212101-108) GO + extension met, extended pooled
16 per prereg; 32/32 errors 0. Proof
scripts/test-sim-fragilesweep-a.js 9/9 pre- and
post-corpus;
predecessor scripts/test-sim-firstcontact-a.js 10/10
(exact-old regression). Summaries fragilesweep-{pilot-,}
summary.json; perseed-fragilesweep-a/ (32 files).
§15 panel attached (fragilesweep-panel-{before,after}
.json.gz, compare md/json with --intervention-flags
FRAGILESWEEP: review_required screen, every metric
no_material_signal/descriptive; panel village deaths
85 -> 84.625/run cross-checks analyzer exactly).
Runtime restart wiped first /tmp panel build; rebuilt
both panels, copied into evidence immediately.
Telemetry vs scale-wall baseline attempted — REFUSED
recorder-corpus exit 2 (known); baseline NOT rolled.
Index clobber after both safe-commits, repaired per
AGENTS.md. FIRSTCONTACT default NOT flipped (per prereg,
regardless of result); FRAGILESWEEP stays opt-in.

## Verdict vs frozen bars (§14 binding, pooled 16): NO-GO, primary magnitude

GATE pass. MECHANISM pass (withheld 10 armed / 0 control,
voices 4, all captured). PRIMARY FAIL on one term:
village deaths/run 85.0 -> 84.625 (-0.375, bar -0.5 —
miss by 2 deaths over 16 seeds); faced pooled 29 = 29
(pass, >= control-1); deed-met-at-sit 7 = 7 (pass).
GUARDRAILS pass: wins 15 = 15, national 15 = 15,
full-ever 3 = 3, wave5-unlock 11 = 11, lost 1 = 1,
total deaths 1360 -> 1354 (not up), starvation 0 = 0,
person deaths 81 = 81, median gameDays 91 = 91.
VOICE pass (sweep voices = sweeps 6/6 armed, 7/7
control; withheld voices 4 = captured 4, control 0).
Pilot 8 alone was GO (-0.75/run); extension seeds were
all identical legs, diluting to -0.375. Honored as
written: NO-GO, no re-scoring. Kill class: effect
frequency, not direction or contact cost.

## What moved, per seed

15/16 seeds byte-identical legs: at every dawn ask that
reached the sweep gate, pantryDaysEstimate was >= 7 (or
the ask never reached the gate — companion blocks 14
control, fresh-sign/supply classes dominate no-contact
days). Fragility as defined binds rarely: 1/16 seeds.
212102 (unlock d85, faced 0, deed unmet): control swept
once late, sat lesser d93, deaths 80. Armed: pantry
4-5 days across d87-94, sweep withheld 10 days, never
swept, sat lesser d94 (+1d), deaths 74 (-6), faced 0 =
0. The restraint prevented exactly the 206107 shape — a
late sweep with no contact gain — and priced it at
-6 deaths for +1 day. Person deaths unchanged (the 6
were monster-side). No seed showed the delay-not-deny
path in corpus (pantry never recovered >=7 before sit
on 212102); proof fixture covers it.
Control sweeps 7 on 6 seeds; armed 6 on 5 seeds — every
non-fragile sweep proceeded untouched, contact identical.

## Wall numbers (pooled 16, judged n)

Control -> armed: national 15 -> 15/16, sat 15 -> 15,
full-ever 3 -> 3/16, wins 15 -> 15/16, wave5-unlocked
11 -> 11/16, faced pooled 29 -> 29, deed-met at sit
7 -> 7/16, median gameDays 91 -> 91, lost 1 -> 1,
starvation 0 -> 0, total deaths 1360 -> 1354,
village deaths/run 85.0 -> 84.625, person deaths
81 -> 81, sweeps 7 -> 6, withheld 0 -> 10, no-contact
days 86 -> 87. Organic read: ordinary villages in this
band reach national, sit, and win at high rate; full
seat gated first by wave-5 unlock (5/16 never), then
deed (7/16 met). Restraint did not move the wall; it
trimmed one useless sweep's bill.

## Sense-test

4 withheld lines, all 212102, two holders (Ruby,
Hannah), naming true pantry days (5, 5, 4, 5), claiming
no sign, faced count honest: "Hold the sweep," Ruby
says. "About 5 days of food in the pantry is too thin
to send two people far out. We wait until the stores
can spare us." Hannah: "No blind sweep today. The
pantry holds about 5 days, and two of us gone ranging
would eat into that — we have faced none of them yet,
but we range when the stores can spare us." Coherent,
in-world, decision legible. Minor: two holders voicing
the same restraint on consecutive days reads slightly
choral, but each is the stamped holder that day and the
5-day cap is per holder; acceptable, [needs-eyes].
Sweep voices unchanged template family, truthful.

## Village assessment

212102 is a village that released wave 5 late (d85),
never faced a Producer, and sat lesser either way. In
control it spent a pair on a blind sweep into a thin
pantry and paid 6 extra deaths for nothing; armed, Ruby
and Hannah kept saying no until the table came, and the
village sat a day later with fewer graves. That is the
blank filled in miniature: the sweep now has a price
sense. The blank remaining is frequency — pantry<7 at
the ask is rare because villages that reach the ask
usually hold margin, and the ask itself is often never
reached (companion 14 blocks, supply 39-40 no-contact
days). A restraint that binds 1/16 seeds cannot carry
an enablement confirm alone. Who thrived/died: no
person-death difference anywhere; 212113 village-lost
both legs (swept d66 both, faced 3, still lost) —
restraint neither saved nor doomed it.

## Metric review (§14)

Bars held and bit on magnitude: -0.375 vs -0.5 is a
2-death miss over 16 seeds, driven entirely by binding
frequency (1 seed), not per-event effect (-6 deaths on
the one binding seed is large). The per-run bar
conflates frequency with effect size; a successor
prereg could bar on deaths-per-binding-seed or require
withheld>0 on >=2 seeds with deaths not up — but that
is a NEXT-run revision, not a re-score here. Pilot-GO /
pooled-NO-GO is the staged design working: pilot effect
was real, pooled frequency diluted it. Diagnostic vs
firstflip: restraint directionally answers the +2.625/
run breach (prevents no-gain sweeps on thin pantries)
but this band cannot prove it offsets the enablement
price; that needs a combined FIRSTCONTACT+FRAGILESWEEP
vs FIRSTCONTACT=0 confirm on a band where sweeps and
fragility both bind. Convergence: converging on sweep
pricing mechanism (fires, voiced, contact-neutral,
deaths-negative where it binds), NOT converged on
enablement — FRAGILESWEEP + FIRSTCONTACT both opt-in.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — FRAGILESWEEP restraint NO-GO pooled (sim-fragilesweep-a, band 212101-116): withheld 10d/1 seed, deaths/run -0.375 vs -0.5 bar (2-death miss), faced 29=29, deed 7=7, guardrails/voice pass. Pilot was GO; extension seeds identical. Opt-in stays, no flip.
- [open] 2026-12-12 — win-plan — fragility binds rarely (1/16 seeds pantry<7 at ask); per-binding-seed effect -6 deaths, +1d sit, contact unchanged (212102). Successor: combined FIRSTCONTACT+FRAGILESWEEP enablement confirm vs FIRSTCONTACT=0, or wider fragility definition (recent deaths/wounded) if frequency is the target — new prereg either way.
