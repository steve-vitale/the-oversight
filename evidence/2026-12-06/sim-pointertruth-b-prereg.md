# sim-pointertruth-b — prereg (frozen before changes)

Run fleshout-loop-b-20261206T0230Z arm 2, adoption of dead 0130Z
arm 2 (0030Z blank 3). Base d99ce2c4f. Axis winnability-chain;
instrument-truth arm closing the sim-drivertruth-b residual.

## Problem (observed in code, pre-build)

`scripts/flipconfirm-field-driver-b.js` and
`scripts/fliprejudge-field-driver-b.js` RETIRED messages (header +
stderr, sim-flipdriver-b) list three "single-lever successors",
the third being `scripts/narrowflip-field-driver-b.js` as a
"historical default-narrow pricing" route with runnable legs
(MODE=before FLEESTAY=0; MODE=after FLEESTAY UNSET only on flip
build c4237e24c). Since then sim-drivertruth-b RETIRED narrowflip
itself: it refuses exit 2 in EVERY env (successor narrowstay).
So the flipconfirm/fliprejudge pointer now sends a future worker
to a dead driver as if its before leg (or after leg on an old
build) were still a route. Truthful in the narrow sense (it
refuses), stale as guidance.

Audit of the same messages for other stale pointers (enumerated,
fix only demonstrably stale):
1. narrowflip successor/historical-route pointer — STALE (above).
   Fix: name the narrowflip retirement (sim-drivertruth-b, exit 2
   every env, do not run either leg) and point only at the live
   successor legs.
2. Substrate truth — NOT stale: "CORPSEGEAR default ON (opt-out
   CORPSEGEAR=0)"; "FLEESTAY default OFF (opt-in FLEESTAY=narrow
   or =1)" — verified against fieldFights.js/villager-build.js
   gate shapes pinned by test-flipconfirm-b/test-fliprejudge-b.
   No change.
3. corpseflip legs — NOT stale: MODE=before CORPSEGEAR=0;
   MODE=after CORPSEGEAR UNSET; FLEESTAY=0 both legs — verified
   in corpseflip-field-driver-b.js header. No change.
4. narrowstay legs — correct but incomplete since drivertruth:
   narrowstay now also refuses any set STAYVOICE/GRANTVOICE/
   GEARVOICE (unset both legs). Adding that clause makes the
   pointer exact; enumerated as the only other change.

Live successors (identifiers copied from code):
- scripts/corpseflip-field-driver-b.js (CORPSEGEAR alone)
- scripts/narrowstay-field-driver-b.js (FLEESTAY=narrow opt-in)

## Primary metric + GO threshold (frozen, §14)

GO iff ALL of:
- R1 stale-pointer count = 0: neither driver's header nor stderr
  presents narrowflip as a successor/runnable route (no
  "historical" route wording, no narrowflip legs offered); both
  name its retirement (sim-drivertruth-b) + exit-2-every-env +
  the two live successors with exact legs.
- R2 refusal matrix: 2 drivers x 4 env shapes (empty; valid
  current-default after; before both opt-outs; garbage MODE)
  = 8/8 exit 2, RETIRED + substrate truth + live successors,
  zero corpus files written (probe OUTDIR absent after).
- R3 inherited suites green at unchanged counts, no coverage
  dropped: test-flipconfirm-b 51, test-fliprejudge-b 52,
  test-flipdriver-b 46 (re-pins enumerated in evidence; helper
  assertions may strengthen inside existing checks).
- R4 scope: only the 2 drivers + re-pinned suites + new proof
  test-pointertruth-b.js + prereg/evidence. Analyzers, frozen
  bars, src/js, policies, harness, table.js/hierarchy.js,
  competent.js untouched. Drivers still refuse before harness
  load (banner source-order).

Broken control (in proof, first): the OLD message text (or a
deliberately wrong pointer naming narrowflip as successor)
FAILS the new assertions — proving the pins catch the stale
pointer, not just rubber-stamp any RETIRED banner.

## No corpus (justified)

Instrument-truth arm: no game code, lever, policy, or analyzer
changes; refusal behavior unchanged (exit 2 every env, before
harness). A corpus would measure nothing in question
(drivertruth/flipdriver precedent). No panel (§15: no
before/after pair), no telemetry. Fresh band 166101-166108
reserved but unused. Scale wall cited, none claimed: most
recent B band sim-retryspam-b / sim-harnessfall-b (see
evidence for exact numbers + source).

Village assessment: none — no village change; this is
instrument truth for the next worker who types the old command.
