# sim-pointertruth-b — evidence (retired pointers name live successors)

**Verdict: GO** (frozen prereg `sim-pointertruth-b-prereg.md`
8be7d45b5; base d99ce2c4f). flipconfirm/fliprejudge RETIRED
messages (header + stderr) no longer list
`scripts/narrowflip-field-driver-b.js` as a successor/historical
route with runnable legs. They now name its own retirement
(sim-drivertruth-b, refuses exit 2 in every env, do not run
either leg) and point only at the live successors, legs exact:
`scripts/corpseflip-field-driver-b.js` (MODE=before
CORPSEGEAR=0; MODE=after CORPSEGEAR UNSET; FLEESTAY=0 both
legs) and `scripts/narrowstay-field-driver-b.js` (MODE=before
FLEESTAY=0; MODE=after FLEESTAY=narrow; CORPSEGEAR unset both
legs default ON; STAYVOICE/GRANTVOICE/GEARVOICE unset both
legs — clause added, narrowstay gained those guards in
drivertruth). Proof `test-pointertruth-b.js` **32 checks PASS**
incl. broken control and inherited suites as subprocesses at
unchanged counts (flipconfirm **51**, fliprejudge **52**,
flipdriver **46**). No corpus/panel/telemetry — frozen in
prereg. No src/js, policies, harness, table.js/hierarchy.js,
competent.js, analyzers, or frozen bars touched.
Convergence: **converged** (drivertruth residual closed).

## Audit (enumerated, fix only demonstrably stale)

1. narrowflip successor/historical pointer — STALE, fixed
   (header + stderr, both drivers).
2. Substrate truth — NOT stale, unchanged: CORPSEGEAR default
   ON (opt-out CORPSEGEAR=0); FLEESTAY default OFF (opt-in
   FLEESTAY=narrow or =1).
3. corpseflip legs — NOT stale, unchanged (verified in its
   header + guard source in proof).
4. narrowstay legs — correct but incomplete; voice-unset
   clause added (only other change).

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| R1 stale-pointer count | 0 historical/successor narrowflip route; retirement + live successors named | **0** in both banners; drivertruth + pointertruth named | pass |
| R2 refusal matrix | 2 drivers x 4 env shapes exit 2 RETIRED + truth, zero corpus | **8/8** exit 2; probe OUTDIR absent | pass |
| R3 inherited suites | 51/52/46 exit 0, no coverage dropped | **51 / 52 / 46** as proof subprocesses | pass |
| R4 scope | 2 drivers + re-pinned suites + proof + prereg/evidence only | exactly those files | pass |

Broken control: old message text (narrowflip historical route)
and a deliberately wrong successor pointer both FAIL the new
pointer-truth predicate; live messages pass it in all 8 shapes.

Re-pins (counts unchanged, assertions strengthened inside
existing checks): test-flipconfirm-b + test-fliprejudge-b
driverRefused helper (narrowflip named RETIRED + sim-drivertruth-b
+ no "historical"); test-flipdriver-b 3 checks (successors-named
→ live successors + narrowflip retired; c4237e24c-in-stderr →
sim-drivertruth-b; narrowflip leg pins → its RETIRED banner).
No check dropped or added in inherited suites.

## Corpus / wall / village

None, per frozen prereg: instrument-truth arm, no game/lever
change, refusal behavior identical (exit 2 every env, before
harness load, zero files). Band 166101-166108 reserved, unused.
Scale wall cited, none claimed — most recent B band
sim-retryspam-b (capable, pooled 16): national 16/16, table
not observed by that instrument, wins 16/16, wave-5 13/16,
median survival 90.5d. Village assessment: plainly no village
change; the blank filled is guidance truth for the next worker
who types the old combined-flip command — they now land on a
live instrument instead of a dead one. Next blanks: analyzers/
panel builders for flipconfirm/fliprejudge/narrowflip remain
historical, selftested, bars untouched (documented, not stale
pointers); any future default re-price clones narrowstay under
its own prereg, never resurrects retired drivers.

## Sense-test

Future worker reads either RETIRED message: what died (combined
flip, concept-dead), substrate truth (both defaults), exactly
what to run instead leg-by-leg, and that narrowflip is itself
retired so neither of its legs is a route. No evidence reading
required. Pass.

## Metric review (§14)

Bars held as frozen; GO on them. Count-form stale-pointer /
refusal / suite bars are exactly the claim. No metric moved.

## Files / incidents

Prereg 8be7d45b5 (index clobber after commit, repaired via
ls-tree -r pipe; status/diff verified empty on completed runs).
Build commit follows this file. No push/bump/merge — coordinator
lands sequentially, merged locally pending ship.
