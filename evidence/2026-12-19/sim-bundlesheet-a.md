# sim-bundlesheet-a — feast bundle sheet voicing (Loop A fleshout-20261219T0715Z, axis scale-onramp)

Bundle-a blank 1, UI half. Prereg frozen first (bc543c672).
Code 89a571a5d [needs-eyes]: pure Game.feastBundleSheet(bundle)
helper (game.js), planner + result-card render (app.js
renderFeastInline), post-feast incomplete sheet say-line
(hostFeast). No gate/price/deed/balance change; no competent.js,
no Loop B/journey files. Canon: docs/CANON.md read; no
feast/bundle/ladder canon doc exists — rules voiced from game.js
leg-2 comments + ladder.js feast_embassy def, not invented.

## Verdict vs frozen bars: GO

Primary (staged truth): proof scripts/test-sim-bundlesheet-a.js
**23/23**, red pre-fix (0/1, helper absent), green after.
0/6, partial 3/6, planner single-stack 2/6, complete 9-filled:
count/filled/missing ids+labels match engine
feastBundleCheck/feastPlan plan.bundle EXACTLY (def order);
6-of-12 + feast-embassy + buy-out wording present; helper zero
RNG draws (asserted). Post-feast: real staged hostFeast emits
exactly one sheet line, byte-equal to sheet of actually served
bundle; complete feast voices THE BUNDLE and no incomplete line.
app.js wiring is string proof (DOM-only file, excluded from node
harness — documented method). Regression:
test-ladder-bundle-20261108 79/79.

Guardrail (paired identity): fresh 289101-289108, DAYCAP 120,
ARM=B, MUSTER_HOLD=sitting, env -i, FEASTVERB unset. Before leg
pre-change tree, after leg changed tree, cloned feastverb
driver/analyzer verbatim. **Per-seed headline identical 8/8**
(day/won/popAlive/deaths/finalRank/bundleDay/satDay/nationalDay);
every aggregate identical too. Say-line changed no trajectory.

## Exact lines rendered (sense test)

Planner, single-stack table (the bundle-a table):
"🍖 The bundle sheet: tonight's table fills 2 of the 6 gifts a
bundle needs (any 6 of 12 kinds). On the sheet: foraged feast, a
guest of honor. Still missing: crafted centrepiece, monster
meat, tested and cooked, hunted meat, cooked meat, preserved
food, garden harvest, medicine brewed, an explorer's rare
ingredient, a kept recipe, a donated keepsake-channel. Serve a
feast with 6 different gifts — or buy the bundle out with pantry
stores — and it counts toward the feast-embassy deed (National
Standing is the other half)."
Complete: "…fills all 6 gifts a bundle needs (any 6 of 12
kinds) — light the fire and the bundle is served."
Post-feast (real corpus capture, after leg only; 0 in before):
"🍖 The bundle sheet: 3 of 6 gifts on the table (a guest of
honor, a kept recipe, a donated keepsake-channel). Still missing
kinds: … foraged feast — any 6 of the 12 kinds complete the
bundle." Sensical and honest: it even exposes bundle-a's finding
in play — three state facts, zero food slots served. One line
per served feast; 1-feast/day cap is the throttle. Wording
truth: "counts toward" (embassy also needs National Standing,
ladderStage 3) — never overpromises the deed.

Mobile: two compact small lines inside the existing planner
card; no new layout structure. NOT visually verified at
390×844 — render-grid.js renders the 9×9 grid only, no planner
scenario exists; headless Chromium hangs in this VM (AGENTS
lesson). [needs-eyes] on Steve's phone; the missing-kinds list
is the long part (~7 wrapped lines worst case) and is the first
thing to trim if it crowds the card.

## Wall (identity corpus, ordinary unshaped, both legs same)

National-ever 7/8, sat 8/8 (lesser 7, full 1), full priced 1/8,
wins 8/8, wave-4 fights 77, wave-5 fights 156 (154 in 289103),
median end day 90, final global 6 + regional 2, people living
62, lost 55, exiled 0. Bundle: 0/8 both legs (13 hostFeast
attempts, 0 served-complete, 0 buy-out attempts — policy still
never assembles; that half is feastverb/feasttiming's, and this
arm only makes the requirement knowable to a human player).
Voicing-only arm: wall unchanged by construction and by measure.

Village assessment: these villages win the lesser seat reliably
and go national 7/8, yet the feast table they actually serve is
3 state facts and no food gift — the bundle was invisible AND
unassembled. Now a player opening the planner sees exactly that
gap and what kinds would close it; sims still won't close it
without the assembly verb.

## Panel / telemetry

Balanced panel attached: sim-bundlesheet-a-panel.md/.json +
before/after .json.gz, decision review_required, every paired
delta 0 (8/8 pairs). Instrument, not judge — agrees with
identity. Telemetry vs scale-wall baseline: 3 LOUD lines
(national/table/wins baseline 12/16/16 -> current 0, n=8) —
same corpus-shape mismatch as bundle/feastverb (trust JSONs
nest counts under census{}; actual national-ever 7, sat 8,
wins 8, exiled 0). Baseline NOT rolled.

## Metric review

1. Staged-truth primary + identity guardrail both bound and
   met; the pair is the right shape for voicing arms (truth of
   words + zero trajectory effect). Keep.
2. Complete-state planner says "all 6" even when 9 kinds fill —
   truthful about the requirement, and the detail line lists
   every filled kind; count-exactness is asserted on the sheet
   object, not the headline. Acceptable; note for copy review.
3. Identity corpus doubles as wall read; 8 seeds at DAYCAP 120
   is a guardrail, not a wall estimate — do not quote 8/8 wins
   as convergence evidence beyond this band.

## Blanks / next

- Served-item selection + 4 dead slots (bundle-a blank 2,
  steve-call on draw order) and charter foreclosure voicing
  (blank 3) untouched.
- Planner sheet could preview which missing kinds the pantry
  COULD supply (potential vs draw gap) — knowledge-gating
  allows it (own pantry), but it risks implying the draw will
  serve them; needs design care, not done here.
- Visual check at 390×844 owed ([needs-eyes]).

Convergence: GO voicing; scale-onramp not converged — bundle
still 0/8 assembled in ordinary sims; the requirement is now
knowable in play, assembly remains the wall.
