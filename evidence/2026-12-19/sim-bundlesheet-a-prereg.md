# sim-bundlesheet-a prereg — feast bundle sheet voicing (Loop A fleshout-20261219T0715Z, axis scale-onramp)

Blank: bundle-a blank 1, UI half. Sense-test FAIL (sim-bundle-a.md):
planner (app.js renderFeastInline) shows menu items but never
plan.bundle count/slots/6-of-12 rule; plan.bundle computed by engine,
rendered nowhere; post-feast lines name menu, never the sheet.
Feastverb sense section confirms planner still blind. Canon: read
docs/CANON.md; no feast/bundle/ladder canon doc exists in docs/
(no FEAST/BUNDLE/LADDER/STANDING doc) — bundle rules live only in
game.js comments (ladder leg 2, brief §b.5) + ladder.js capstone def.
Not inventing canon; voicing the existing rules only.

Truth check on wording: feast_embassy requires {feastBundle:true,
ladderStage:3} (ladder.js) — a completed bundle is the feast half of
the deed, National Standing the other half. Sheet copy must say
"counts toward the feast-embassy deed", never "is the deed" alone.
Buy-out (feastBundleBuyOut, 8,000 kcal) also completes the bundle.

## Change (voicing/UI only, [needs-eyes])

1. Pure helper Game.feastBundleSheet(bundle) in game.js: from a
   feastBundleCheck result, returns count/needed(6)/total(12)/
   complete + filled & missing plain-word labels in def order +
   planner/post-feast line strings. No RNG, no state writes, no
   gate/price/deed/balance change.
2. Planner (app.js renderFeastInline): render the sheet from
   plan.bundle — X of 6 gifts tonight's table fills, filled kinds,
   missing kinds, 6-of-12 rule, feast-embassy/buy-out sentence.
   Knowledge-gating: only tonight's actual preview draw + state
   facts the player owns (guest/recipe/keepsake) — no hidden info.
   Compact: two small lines in the existing card.
3. Post-feast: hostFeast say-line when served bundle incomplete
   (X of 6, filled, missing kinds), derived from actual served
   items; complete case already voices THE BUNDLE (unchanged).
   Throttle: engine already caps feasts at 1/day; one line per
   served feast, same pattern as the existing feast/bundle says.
   Result card (app.js) also shows the sheet line from r.bundle.

## Primary metric + GO bars (binding)

Staged proof (scripts/test-sim-bundlesheet-a.js), realistic
menu/pantry states via engine feastBundleCheck + feastPlan:
- 0/6 state, partial state, complete (>=6) state: rendered sheet
  count/filled/missing match engine plan.bundle/feastBundleCheck
  EXACTLY (ids and labels), 6-of-12 + feast-embassy wording present.
- Post-feast line truthful: staged hostFeast (or sheet-line unit
  from served items if full staging is infeasible — document)
  names the actual count/filled/missing; complete feast does NOT
  get the incomplete line.
- Red before fix: sheet helper/render absent pre-fix (asserted by
  running proof against pre-fix tree or by absence check recorded
  in evidence), green after.
GO = all staged states exact + post-feast truthful + identity
guardrail below. Any mismatch = NO-GO, fix or kill, no re-score.

## Guardrail: paired identity (voicing/UI only)

Say-lines must not change trajectories: helper is pure (no RNG —
asserted in proof by Math.random call count), planner render is
app.js-only (not in sim harness), post-feast say adds no RNG/state
write. Measured anyway: paired before/after on identical seeds.
- Seeds: FRESH 289101-289108 (whole-token git grep over tracked
  evidence/scripts/docs: 0 hits, checked 2026-12-19 pre-prereg;
  sibling feasttiming 288101-108, Loop B/journey bands avoided).
- Horizon DAYCAP=120 (feastverb precedent; death-aware stop in
  driver), ARM=B, MUSTER_HOLD=sitting, env -i, shipped defaults,
  FEASTVERB unset (sibling owns it; not this arm).
- Driver: feastverb-driver-a cloned verbatim (policy/env/census),
  renamed sim-bundlesheet-a; analyzer cloned likewise. Before leg
  runs on pre-change tree, after leg on changed tree, same seeds.
- GO guardrail: per-seed headline identity (day, won, popAlive,
  deaths, finalRank, bundleDay, satDay, nationalDay) identical
  8/8. Any divergence = investigate RNG/state leak before landing;
  unexplained divergence = NO-GO.
- Balanced panel compare attached if corpus produced (instrument,
  not judge); telemetry-check vs scale-wall baseline quoted,
  baseline NOT rolled.

## Wall reporting

From identity corpus (ordinary, unshaped): national-ever, sat
(lesser/full), wins, wave-5 fights, median end day. This arm is
voicing-only; wall numbers expected unchanged — reported, not a
lever claim.

## Out of scope

No gate/price/deed/balance changes. No competent.js (sibling
feasttiming FEASTVERB), no villager-objectives/hierarchy/
SHAPECOMMIT (Loop B), no journey scripts. Served-item selection
and charter voicing stay blanks (bundle-a blanks 2-3).
