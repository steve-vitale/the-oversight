# sim-feastgate-a — climb-gated feast assembly, seat fallback removed (Loop A fleshout-20261219T0915Z)

Prereg frozen first (sim-feastgate-a-prereg.md, f7010897b).
Instruments 82291f985 (proof 79/79; feasttiming proof still 58/58,
feastverb 47/47; analyzer gate-counter declaration fixed in the
evidence commit after a first analyzer exit 1 — no sim rerun, the
corpus was already complete). Paired identical seeds
292101-292108, three legs: control (FEASTVERB/FEASTTIMING/FEASTGATE
absent) vs W4 (FEASTVERB=1 FEASTGATE=w4) vs NAT (FEASTVERB=1
FEASTGATE=nat), ARM=B, MUSTER_HOLD=sitting, DAYCAP 120 death-aware,
env -i, shipped defaults. All legs exit 0, analyzers exit 0.
Corpus sim-feastgate-a-corpus/ (control/w4/nat, 406 files each).
Policy-only: FEASTGATE dispatch in scripts/policies/competent.js,
zero src/ change, no villager-objectives/hierarchy touch. No
extension: neither variant is GO (gate-integrity violation, below)
nor near-miss as frozen (bundle 5/8, delta +4 — near-miss was
3-4/+3), so 292109-292116 not run, per prereg.

## Verdict vs frozen bars: NO-GO both variants (gate-integrity), primary + guardrails met

PRIMARY met exactly, both variants: bundle-flag seeds **5/8** vs
control **1/8**, delta +4 (bar >=5/8 and >=+4). Buy-out 4 attempts
/ 4 ok each variant, served-complete 1 each leg (the natural
292102 bundle, below), feast_embassy ready 5/8, delivered 5/8
each variant; control ready/delivered 1/8.

GUARDRAILS pass both variants — including the term that killed
feasttiming: **national-ever 7/8 vs 7/8 both variants** (feasttiming
was 5 vs 7), wins 8/8 vs 8/8, sat 8/8 vs 8/8, starvation 0 (w4) /
1 (nat) vs 0, people living 65 (w4) / 68 (nat) vs 59. Removing
the seat fallback preserved the climb: assembly moved to d53-82
(w4) / d59-65 (nat) feastVerb buy-outs, after national in every
feastVerb-attributed case, and final rank improved to global 6 +
regional 2 vs global 5 + regional 3 both variants.

GATE INTEGRITY **fail, both variants: 1 violation** — seed 292102
bundle d27 with gateOpenDay never (w4) / d71 (nat). Root cause
verified in attempts census: it is NOT a feastVerb assembly. It is
a natural served-complete hostFeast (6/6 contributions, spent
2,845) on d27, byte-identical in all three legs including control
(control's only bundle). The FEASTGATE gate governs the feastVerb
dispatch (proof-pinned: both its branches block); the ordinary
evening/surplus host path assembles a draw-complete bundle without
consulting it. Per prereg §14 that is an implementation-scope
failure and the verdict cannot be GO. No re-score: NO-GO both,
killed-at-pilot as frozen, even though every judged outcome term
passed. Kill class: neither GATE-STRANGLED (gate-after-sat 0/8
both; bundle met bar) nor TIMING-DEAD (national preserved) —
gate-scope leak.

JUDGED SECONDARY — gate timing distribution:
- W4 gateOpenDay: 58, never, 63, 58, 53, 61, never, 81. Bundle:
  58, 27(natural), 64, 82, 53, -, -, -. Gate-never 2/8,
  gate-after-sat 0/8, gate-open-no-bundle 2/8 (292106 gate d61,
  292108 gate d81 — pantry/at-Haven alignment; end pantry 1,726 /
  1,260).
- NAT gateOpenDay: 58, 71, 62, 62, 64, 62, never, 62. Bundle:
  59, 27(natural), 63, -, 65, -, -, 63. Gate-never 1/8 (292107,
  never national in any leg), gate-after-sat 0/8,
  gate-open-no-bundle 2/8 (292104 gate d62, 292106 gate d62).
- Sat days 90-97 all legs; every gate that opened did so
  9-39 days before sat. The strangle risk in the assignment did
  not materialize on this band; pantry alignment after gate-open
  is the binding miss, not gate timing.

Wall: national-ever 7/8 all legs, table sat 8/8 all (lesser 8/8,
full priced 0/8, full sat 0/8), wins 8/8 all, wave-4 fights
26 (w4) / 27 (nat) vs 43 control, wave-5 fights 1 all legs,
median end day 91 / 90 vs 91.5, deaths 47 / 43 vs 50, exiled 0.
Delivery still dampens wave-4 fighting post-climb (43 -> 26/27)
even though national/rank/wins are preserved — the suppression
mechanism acts on remaining fighting, it just no longer costs
scale when assembly waits for the climb. teleOnly 0, booksClose
true, envState FEASTVERB=1 + FEASTGATE=w4|nat variants, all
absent control, FEASTTIMING unset everywhere.

Village assessment: every village won lesser in every leg; the
difference is who was left standing. Control 292103 collapsed to
pop 1 with 12 deaths and empty pantry yet still sat; both gated
variants kept it at pop 7-8 with 8-9 deaths (bundle d63-64,
embassy delivered, global kept). 292106 (pop 4, 11 deaths) and
292107 (regional, never national, military tribute d68) are
identical across legs — gate never converted there. Deaths are
stranger/monster/wild dominated in all legs (a stranger 14-16,
monster 9-13, the wild 7-11); nobody starved for the bundle
(starvation 0/0/1). Gated villages end richer in people (65/68 vs
59) and rank (global 6 vs 5): the feast, timed after the climb,
reads as celebration rather than derailment.

## Sense test: assembly voicing PASS

Buy-out line honest at post-climb timing: "🍖 THE BUNDLE — no
feast tonight, no guests: 8,000-8,149 kcal of pantry stores
bought the bundle outright. Six different gifts, paid for in
food. The ladder counts it." Embassy: "◈ THE EMBASSY — the table
is set, the bundle is served, and the galaxy ate from it. The
deed is done — the seat still waits on the deeds." Sensical, and
here national was already banked when it fired. The 292102
natural served bundle (d27, all legs) is also sensical play — a
draw-complete table seized early; it is only a problem for the
gate's scope claim, not for the village. Planner bundle-sheet
invisibility unchanged (known bundle-a blank; no UI this arm).

## Panel / telemetry

Balanced panels attached per variant: sim-feastgate-a-w4-panel.md
and sim-feastgate-a-nat-panel.md (+ .json, before/after .json.gz),
decision review_required both (compare exit 2), national scale
access 0.625 -> 0.75 both, table win rate 1 -> 1, village deaths
6.25 -> 5.875 (w4) / 5.375 (nat) per run. Instrument, not judge —
agrees with the outcome terms (national preserved, deaths down).
Telemetry attempted verbatim vs scale-wall baseline on w4 trust
JSONs: exit 1, 3 LOUD lines (national/table/wins baseline
12/16/16 -> current 0, n=8) — same corpus-shape mismatch as
feastverb/feasttiming (trust JSONs nest counts under census{};
actual w4 national-ever 7, sat 8, wins 8, exiled 0). Baseline NOT
rolled.

## Metric review

1. Gate integrity did its job and also showed its seam: it caught
   a real scope leak (natural host path bypasses the verb gate),
   but as frozen it conflates natural assembly — present in
   control, symmetric across legs, delta-clean — with gated-verb
   assembly. Next prereg must choose: scope-complete gate (gate
   the evening/surplus host paths too when FEASTGATE set) or
   attribution-aware primary/integrity (feastVerb-attributed
   bundle only, natural bundles reported separately). Either is
   honest; mixing them is what produced a NO-GO with every
   outcome term green.
2. Primary bar met exactly (5/8, +4) both variants — fragile.
   The misses are gate-open-no-bundle pantry alignment (2/8 each),
   not gate timing (after-sat 0/8). A confirm should not lower
   the bar; it should fix scope and measure whether alignment
   misses persist on a fresh band.
3. National-ever guardrail again the right term: it is the
   difference between feasttiming (5 vs 7, breach) and feastgate
   (7 vs 7, pass) — the seat fallback was the suppressor's
   enabler, as hypothesized. Keep it binding.
4. Control bundle 1/8 (natural served) vs 0/8 in feastverb/
   feasttiming bands: natural assembly is rare but real; any
   future delta bar must expect control >0 sometimes.
5. Horizon 120 fine: sat 90-97, no truncation. Full priced/sat
   0/8 all legs — full seat still unreached on this substrate.

## Ranked blanks for next build arm

1. **Scope-complete / attribution-aware feast gate confirm** —
   fresh band, one variant (nat marginally cleaner here: gate-
   never 1 vs 2, people 68 vs 65, deaths 43 vs 47; w4 assembled
   earlier where it fired). Either gate natural host paths under
   FEASTGATE or prereg attribution-aware integrity; same primary
   + national guardrail bars. This is the flip candidate if it
   passes — no flip before that confirm.
2. **Gate-open-no-bundle pantry alignment** — 292106 both
   variants, 292108 (w4, gate d81), 292104 (nat): gate open,
   stage/pantry/at-Haven never aligned before sat. Post-gate
   pantry threshold (16,000 = 2x cost) is the suspect term.
3. **Post-climb delivery still dampens wave-4 fighting**
   (43 -> 26/27) — mechanism census (mercy/tableWaiting, +4
   standing, draw chaos) still owed; now separable from scale
   cost since scale is preserved.
4. Planner bundle-sheet voicing (bundle-a blank 1, UI half) —
   unchanged, still owed.
5. Served-item selection / 4 dead slots (bundle-a blank 2,
   steve-call) — unchanged; note 292102 natural served-complete
   proves the served road can complete unaided, rarely.

Reachable: feast_embassy reachable post-climb (5/8 ready+
delivered both variants) with national, wins, and sat intact —
the first feast timing that costs no scale. Convergence:
killed-at-pilot on gate-scope integrity as frozen; scale-onramp
not converged — mechanism signal positive, scope fix + fresh-band
confirm is the path. FEASTVERB/FEASTTIMING/FEASTGATE stay opt-in
OFF; do not flip.
