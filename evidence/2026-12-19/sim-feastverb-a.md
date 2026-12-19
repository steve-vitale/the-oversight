# sim-feastverb-a — FEASTVERB bundle assembly verb (Loop A fleshout-20261219T0615Z)

Prereg frozen first (sim-feastverb-a-prereg.md, 66f1e6995).
Instruments df16b54ab + driver require fix 20ea8fa87 (proof
47/47). Paired identical seeds 285101-285108, control FEASTVERB
absent vs treatment FEASTVERB=1, ARM=B, MUSTER_HOLD=sitting,
DAYCAP 120 death-aware, env -i, shipped defaults. Both legs
exit 0, analyzer exit 0. Corpus sim-feastverb-a-corpus/
(control 397 files, treatment 406). Policy-only: FEASTVERB in
scripts/policies/competent.js, zero src/ change. No extension:
pilot is not GO and not near-miss (near-miss required guardrails
pass), so 285109-285116 not run, per prereg.

## Verdict vs frozen bars: NO-GO, killed-at-pilot (guardrail breach)

PRIMARY met overwhelmingly: bundle-flag seeds treatment **8/8**
vs control **1/8**, delta +7 (bar >=5/8 and >=+4). Assembly is
solved by the verb: buy-out 7 attempts / 7 ok (d18-40, first
stage>=3 surplus upkeep), served-complete host 1 seed (285103,
draw-complete table seized, no buy-out), feast_embassy ready
8/8, delivered 8/8 (driver delivery verb, d19-41). Control
replicates bundle-a: buy-out 0 attempts, bundle 1/8 (285103
served-complete by luck, delivered d27), embassy ready 1/8.

GUARDRAILS breached (§14: primary GO + guardrail breach = NO-GO):
- wins 4/8 vs 8/8 (bar: not worse by >1) BREACH
- national-ever 5/8 vs 7/8 BREACH
- sat 4/8 vs 8/8 BREACH
- starvation deaths 2 vs 6 PASS; people living 67 vs 50 PASS

Wall treatment vs control: final global 3 + national 1 +
regional 4 vs global 6 + national 1 + regional 1; lesser sat
4/8 vs 8/8, full priced 0/8 both, full sat 0/8 both, wave-4
fights 13 vs 50, wave-5 fights 2 vs 13, median end day 105 vs
92.5 (4 treatment villages still unsat at cap 120/121), deaths
33 vs 57, exiled 0 vs 1 seed. teleOnly 0, booksClose true,
envState FEASTVERB=1 treatment / unset control, all other
opt-ins unset, both legs all seeds.

## Mechanism: early assembly works, early delivery derails deeds

Treatment villages are HEALTHIER (people 67 vs 50, deaths 33 vs
57, starvation 2 vs 6 — the 8,000 kcal does not starve anyone;
surplus guard held) but deed progression collapses: the 4 unsat
treatment villages end d120/121 with blocking terms still
deed-w2/w3/w4-short + crises-short (285101/106/108 never even
priced a lesser seat; 285103 priced d120), wave fights a
quarter of control's. The bundle flag + driver capstone
delivery land d18-41 — weeks before control's tribute
deliveries (d59-89) — and the paired trajectory from there
fights far less and banks wave deeds far slower. Control's one
early feast delivery (285103, d27) shows the same shape in
miniature: regional, sat latest at d102. Whether the suppressor
is the delivery/mercy state itself, the +4 bundle ladder
points shifting standing/wave gates, or trajectory chaos from
the pantry draw is NOT separated by this arm — named as the
next blank, not asserted. What is established: assembling at
first stage>=3 surplus is the wrong timing; the verb needs a
deed-aware gate (assemble after wave deeds bank / lesser
priced), or delivery must wait. Kill class: TIMING-DEAD, not
concept-dead — the assembly mechanism itself fired 8/8.

Village assessment: control villages thinned hard (285107 pop
1, 14 deaths; 285104 pop 5, 13 deaths) but every one sat lesser
and won; treatment villages kept their people (pop 7-9 every
seed) and their pantry (11.6k-66.5k kcal at end) yet half never
reached the table inside 120d. Nobody starved for the bundle;
the cost was tempo, not food.

## Sense test: assembly voicing PASS, planner still blind

Buy-out line is honest and legible: "🍖 THE BUNDLE — no feast
tonight, no guests: 8,071 kcal of pantry stores bought the
bundle outright. Six different gifts, paid for in food. The
ladder counts it." Served bundle names its six gifts. Embassy
delivery: "◈ THE EMBASSY — the table is set, the bundle is
served, and the galaxy ate from it. The deed is done — the seat
still waits on the deeds." — sensical, and in treatment it
proved literally true for 100 days. Verb does not change
planner bundle-sheet invisibility (known bundle-a blank; no UI
this arm). Repeated filler unchanged ("🎁 small bundle" lines).

## Panel / telemetry

Balanced panel attached: sim-feastverb-a-panel.md/.json +
before/after .json.gz, decision review_required, regression
signals on table/national matching the guardrail breach,
village deaths -3/run. Instrument, not judge — it agrees with
the prereg verdict. Telemetry attempted verbatim vs scale-wall
baseline: 3 LOUD lines (national/table/wins baseline 12/16/16
-> current 0, n=8) — same corpus-shape mismatch as
bundle/fullprice (trust JSONs nest counts under census{};
actual treatment national-ever 5, sat 4, wins 4, exiled 0).
Baseline NOT rolled.

## Metric review

1. Primary (bundle-flag seeds) bound and measured assembly
   exactly; guardrails caught the real cost. The bar set did
   its job — a primary-only read would have flipped a verb that
   halves wins. Keep both.
2. Horizon 120 truncates 4 treatment villages unsat; a longer
   horizon might eventually seat them, but "eventually after
   d120" vs control sat d90-102 is itself the regression the
   guardrails exist to catch. Next prereg: keep 120, add
   seat-priced-ever as secondary (285101/106/108 never priced).
3. embassyDelivered analyzer initially compared dict to string
   (0/0); fixed to .kind, re-ran analyzer (1 vs 8). Secondary
   only; verdict unaffected. Proof judge fixtures unchanged.
4. National-ever from timing() rank rows vs finalRank differ
   (treatment 5 ever, 4 final national+global): villages can
   fall back from national. Report both next time (done here).

## Ranked blanks for next build arm

1. **Deed-aware assembly timing** — FEASTVERB variant gated on
   wave deeds banked (e.g. w4 deed met or lesser priced) before
   buy-out, same paired design, fresh band. Separates timing
   from concept; if wins hold and bundle stays 8/8, flip case.
2. **Early-delivery suppression mechanism** — why does d18-41
   capstone delivery quarter wave fights? Mercy/tableWaiting
   state, +4 standing shift, or draw chaos. Census on this
   corpus (deed rows already captured) before building.
3. Planner bundle-sheet voicing (bundle-a blank 1, UI half) —
   unchanged, still owed; player cannot see count/slots.
4. Served-item selection / 4 dead slots (bundle-a blank 2,
   steve-call on draw order) — unchanged.

Reachable: feast_embassy now reachable on demand via buy-out
(8/8 ready+delivered) — the road is open; walking it early
costs the seat. Convergence: killed-at-pilot; scale-onramp not
converged — bundle assembly solved as mechanism, timing is the
new binding term on this road. FEASTVERB stays opt-in OFF; do
not flip.
