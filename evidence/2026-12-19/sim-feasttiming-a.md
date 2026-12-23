# sim-feasttiming-a — deed-aware FEASTVERB timing (Loop A fleshout-20261219T0715Z)

Prereg frozen first (sim-feasttiming-a-prereg.md, e5ad50c13).
Instruments 3a7b2c331 (proof 58/58; feastverb proof still
47/47). Paired identical seeds 288101-288108, control FEASTVERB+
FEASTTIMING absent vs treatment FEASTVERB=1 FEASTTIMING=1, ARM=B,
MUSTER_HOLD=sitting, DAYCAP 120 death-aware, env -i, shipped
defaults. Both legs exit 0, analyzer exit 0. Corpus
sim-feasttiming-a-corpus/ (control 404 files, treatment 404).
Policy-only: FEASTTIMING gate in scripts/policies/competent.js,
zero src/ change. No extension: pilot is not GO and not
near-miss (near-miss required guardrails pass), so 288109-288116
not run, per prereg.

## Verdict vs frozen bars: NO-GO, killed-at-pilot (national guardrail breach)

PRIMARY met overwhelmingly: bundle-flag seeds treatment **8/8**
vs control **0/8**, delta +8 (bar >=5/8 and >=+4). Buy-out 8
attempts / 8 ok, served-complete 0, feast_embassy ready 8/8,
delivered 8/8 (d35-85). Control: buy-out 0 attempts, bundle
0/8, embassy ready 0/8 — assembly still never happens unaided.

GATE INTEGRITY pass: 0 violations. Assembly days treatment
34,35,59,84,45,34,45,36 against gateOpenDay 34,35,59,71,45,33,
45,36 — never before the gate; 6/8 assembled the day the gate
opened, 288106 one day after, 288104 thirteen days after
(gate d71, bundle d84 — pantry/at-Haven alignment).

GUARDRAILS (§14: primary GO + guardrail breach = NO-GO):
- wins 8/8 vs 7/8 PASS (early timing was 4 vs 8 — rescued)
- sat 8/8 vs 7/8 PASS (early timing was 4 vs 8 — rescued)
- national-ever 5/8 vs 7/8 BREACH (bar: not worse by >1)
- starvation deaths 0 vs 1 PASS; people living 76 vs 57 PASS

Wall treatment vs control: final global 3 + regional 5 vs
global 7 + regional 1; lesser priced 8/8 both, lesser sat 8/8
vs 7/8, full priced 0/8 both, full sat 0/8 both, wave-4 fights
13 vs 96, wave-5 fights 0 vs 2, median end day 90 both, deaths
38 vs 56, exiled 0 both. teleOnly 0, booksClose true, envState
FEASTVERB=1/FEASTTIMING=1 treatment, both unset control, all
other opt-ins unset, both legs all seeds.

## Mechanism: lesser-priced fallback opens too early to protect national

The gate opened via the SEAT fallback in 7/8 seeds, not the w4
deed: at assembly w4 distinct faced was 0,0,0,4,1,0,0,0 — only
288104 (bundle d84) had banked the w4 bar, and it is also a
seed that kept global rank. Lesser pricing arrives d33-59 on
w1/w2/w3 deeds alone, barely later than early timing's d18-41
surplus assembly, and capstone delivery follows next day
(d35-60 in 7/8). Post-delivery trajectory repeats feastverb-a's
shape: wave-4 fights collapse (13 vs 96), the climb stops at
regional (final regional 5 vs 1), national-ever drops 2 seeds.
What the later gate DID fix: because the lesser seat was already
priced before delivery derailed the climb, every treatment
village still sat and won (8/8, mostly d90) and kept its people
(76 vs 57, deaths 38 vs 56, monster deaths 2 vs 11). Timing
relative to lesser pricing protects the lesser win; it does not
protect national. The suppressor (delivery/mercy state, +4
bundle standing shift, or draw chaos — still not separated)
acts on whatever climb remains after delivery, so the gate must
sit after the climb it would suppress: w4-deed-only (no seat
fallback), national-ever, or delivery-delay are the candidate
terms. Kill class: TIMING-DEAD (this gate placement), not
concept-dead — assembly 8/8, wins/sat rescued, national is the
remaining cost.

Village assessment: treatment villages are the healthiest in
the pair (pop 6-12, 288103 zero deaths, pantry 9.3k-79.8k at
end) and every one sat lesser; control's 288105 thinned to pop
3 with 16 deaths and never sat (the one control non-win), and
control paid military_tribute in 3 seeds where treatment paid
the embassy in all 8. Nobody starved for the bundle in either
leg (starvation 0 vs 1). The cost is ambition, not survival:
treatment villages stop climbing once the galaxy has eaten.

## Sense test: assembly voicing PASS, timing invisible to planner

Buy-out line honest at the later timing: "🍖 THE BUNDLE — no
feast tonight, no guests: 8,118 kcal of pantry stores bought
the bundle outright. Six different gifts, paid for in food. The
ladder counts it." Embassy: "◈ THE EMBASSY — the table is set,
the bundle is served, and the galaxy ate from it. The deed is
done — the seat still waits on the deeds." — sensical, and here
the seat was already priced when it fired. Repeated filler
unchanged ("🎁 small bundle" lines). Planner bundle-sheet
invisibility unchanged (known bundle-a blank; no UI this arm).

## Panel / telemetry

Balanced panel attached: sim-feasttiming-a-panel.md/.json +
before/after .json.gz, decision review_required (compare exit
2), national scale access 0.875 -> 0.375 regression_signal,
table win rate 0.875 -> 1 change_watch, village deaths
7 -> 4.75/run. Instrument, not judge — it agrees with the
prereg verdict (national cost, win gain). Telemetry attempted
verbatim vs scale-wall baseline: exit 1, 3 LOUD lines
(national/table/wins baseline 12/16/16 -> current 0, n=8) —
same corpus-shape mismatch as feastverb/bundle/fullprice
(trust JSONs nest counts under census{}; actual treatment
national-ever 5, sat 8, wins 8, exiled 0). Baseline NOT rolled.

## Metric review

1. Primary + guardrails again did their job jointly: primary
   alone (8/8, +8) plus wins/sat would have flipped a verb
   that costs 2 national seeds and quarters wave-4 fighting.
   National-ever as guardrail is the term that caught it.
2. The seat fallback was preregged as deed-aware, but lesser
   pricing (d33-59, w3 deeds only) is not "deeds banked" in
   the sense the mechanism needs — it precedes the national
   climb it then suppresses. Next prereg should gate on the
   climb itself (w4-only or national-ever) and record via
   distribution as a judged secondary, since via decided this
   arm (7/8 seat, 1/8 w4 — and the w4 seed kept global).
3. Horizon 120 fine: both legs median end d90, no truncation
   ambiguity this time. Full priced/sat 0/8 both — the full
   seat remains unreached on this substrate either way.
4. Control gateViolations field is meaningless (no gate in
   control; bundle 0/8 so 0 anyway) — judge reads treatment
   only, as preregged.

## Ranked blanks for next build arm

1. **W4-only / national-gated assembly** — FEASTTIMING variant
   with the seat fallback removed (w4>=3 only) or gated on
   national-ever, same paired design, fresh band. 288104 is
   the existence proof shape: w4 banked, bundle d84, global
   kept, won. Risk: gate opens after sat in some seeds
   (GATE-STRANGLED) — that is the measurement.
2. **Early-delivery suppression mechanism** — why does capstone
   delivery collapse wave fights/climb (mercy/tableWaiting
   state, +4 standing shift, draw chaos)? Now replicated at
   two timings (d18-41 and d34-60 delivery); census on this
   corpus before building. Delivery-delay (assemble late,
   deliver later) is the policy-side probe if census stalls.
3. Planner bundle-sheet voicing (bundle-a blank 1, UI half) —
   unchanged, still owed.
4. Served-item selection / 4 dead slots (bundle-a blank 2,
   steve-call on draw order) — unchanged; served-complete
   0/16 seed-legs here.

Reachable: feast_embassy reachable on demand at deed-aware
timing (8/8 ready+delivered) with the lesser win intact;
national climb is what early delivery costs. Convergence:
killed-at-pilot; scale-onramp not converged — bundle assembly
solved, gate placement is the binding term. FEASTVERB and
FEASTTIMING stay opt-in OFF; do not flip.
