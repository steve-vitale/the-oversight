# sim-flipdriver-b — prereg (stale combined-flip drivers: REPAIR or RETIRE)

Arm: Loop B run fleshout-loop-b-20261205T2330Z, axis
winnability-chain, residual sim-flipproof-b next-blank #3
(sim-findings open): `scripts/flipconfirm-field-driver-b.js` and
`scripts/fliprejudge-field-driver-b.js` refuse even their own valid
after-leg env on current substrate — their `FLEESTAY_PRESENT` regex
(~line 185) demands the dead `process.env.FLEESTAY === '0'` gate
term. Canon: docs/CANON.md read; no canon doc covers sim
instruments — docs/MEASUREMENT.md §§9–12, 14–15 govern. Read:
sim-flipproof-b, sim-corpseflip-b, sim-narrowflip-b evidence.

## Verdict choice, frozen before building: RETIRE

Evidence:

1. The experiment these drivers price is already judged, twice.
   They price the COMBINED default flip (CORPSEGEAR default ON +
   FLEESTAY default narrow vs both opted out). flipconfirm:
   PILOT-NO-GO, reverted. fliprejudge: combined price lead +5,
   vp +1.03, refused again. Combined flip is concept-dead at its
   scope (corpseflip + narrowflip evidence both say so verbatim).
2. Both single levers have since been priced singly on current
   substrate, which is the decomposition that replaced the
   combined question: CORPSEGEAR default ON GO pooled
   (sim-corpseflip-b: primary 2→9, lead −6, vp −0.68, flip
   stands, opt-out `=0`); FLEESTAY default narrow NO-GO pooled
   (sim-narrowflip-b: primary Δ+1 vs bar ≥+2, guardrails clean,
   flip reverted, opt-in `=narrow`/`=1` settled).
3. No future measurement needs the combined driver that the
   single-lever successors don't cover. The candidate repair use
   — combined opt-in pricing (CORPSEGEAR default + FLEESTAY=narrow
   vs both off) — decides nothing: corpsegear's default stands on
   its own GO regardless of the sum, fleestay's default is refused
   on its own NO-GO regardless of the sum, and the marginal that
   could matter (narrow on top of corpsegear-default) is exactly
   what narrowflip priced (before `FLEESTAY=0` / after unset on
   the flip build, CORPSEGEAR unset both legs) and what the
   narrowstay driver prices as opt-in today (before `FLEESTAY=0`
   / after `FLEESTAY=narrow`, CORPSEGEAR unset both legs = default
   ON on current substrate). A repaired combined driver would be
   a third instrument for a sum nobody acts on — and a standing
   invitation to re-litigate a concept-dead flip (§14a).
4. Repair is also not a one-regex fix honestly: leg semantics
   themselves are dead (after leg "both unset" is no longer a
   treatment — it is today's shipped defaults), so repair means
   inventing a new experiment inside a historical instrument's
   name, seed bands, analyzer bars, and panel builder. That is
   how instruments become traps. Retirement with a truthful
   pointer is the honest spend.

## Retirement shape (frozen)

- Both drivers refuse immediately at startup (before harness/policy
  load, before any env validation, before any file write) with
  exit code 2 and a RETIRED message naming: why (combined flip
  judged concept-dead twice; substrate moved — CORPSEGEAR default
  ON opt-out `=0`, FLEESTAY default OFF opt-in `=narrow`/`=1`),
  and the successor instruments with exact legs:
  - `scripts/corpseflip-field-driver-b.js` — CORPSEGEAR single
    lever, current: before `CORPSEGEAR=0`, after CORPSEGEAR
    UNSET, `FLEESTAY=0` both legs.
  - `scripts/narrowstay-field-driver-b.js` — FLEESTAY=narrow
    opt-in on current substrate: before `FLEESTAY=0`, after
    `FLEESTAY=narrow`, CORPSEGEAR unset both legs (default ON).
  - `scripts/narrowflip-field-driver-b.js` — historical
    default-narrow pricing: before `FLEESTAY=0`, after FLEESTAY
    UNSET **only on flip build c4237e24c** (reverted; unset alone
    no longer flips — its header says so; do not run its after
    leg on current substrate expecting narrow).
  Historical driver bodies stay in place below the banner as the
  record of what ran; analyzers
  (`analyze-flipconfirm-b.js`, `analyze-fliprejudge-b.js`) and
  their frozen bars are untouched — historical judgments, still
  selftested by the suites.
- `scripts/test-flipconfirm-b.js` / `test-fliprejudge-b.js`:
  driver-refusal pins updated from stale-regex refusal to
  retirement refusal (same refusal-check count, labels rewritten
  honestly; every other assertion untouched). No coverage dropped.
- New proof `scripts/test-flipdriver-b.js`: broken control first
  (the dead `FLEESTAY === '0'` term is absent from current
  `src/js/fieldFights.js` while the drivers' `FLEESTAY_PRESENT`
  still demands it — the stale refusal reproduced as a string
  check), then refusal matrix, successor-leg source pins,
  substrate gate pins, and both repaired suites as subprocesses.

## Primary metric + GO threshold (count form, §14 binding)

GO iff ALL of:
- R1 refusal matrix: 2 drivers × 4 env shapes (empty env; valid
  current-default after env with full substrate pins; before leg
  with both opt-outs; garbage MODE) = **8/8** exit 2, stderr
  contains `RETIRED`, names all three successor drivers, and
  states current substrate truth (CORPSEGEAR default ON /
  FLEESTAY default OFF). Zero corpus files/dirs written by any
  invocation (unique probe OUTDIR stays absent).
- R2 inherited suites: test-flipconfirm-b and test-fliprejudge-b
  exit 0 as subprocesses with assertion counts **51 and 52**
  respectively (unchanged from flipproof; any delta enumerated
  in evidence, none silently dropped).
- R3 proof: test-flipdriver-b all checks pass, broken control
  included.
- R4 scope: git diff touches only the two drivers, the two
  suites, the new proof, and evidence; analyzers/panel builders/
  src/js/policies byte-untouched.

NO-GO on any miss; no re-scoring.

## Corpus: none — and why that is the honest spend

No seeds, no horizon, no policies, no panel, no telemetry: this
arm changes no game code and no lever; there is no before/after
behavior to price, and the combined experiment a corpus would
price is concept-dead (above). A paired pilot on successor legs
was considered and refused: corpseflip's driver already ran
pooled 16 on this substrate (Dec 5) and flipproof's cloned-driver
pilot ran 8 paired on current defaults (takes 27, stay fires 0);
narrowstay/narrowflip legs are likewise already corpus-proven.
Re-running successor corpora to decorate a retirement would spend
a fresh band proving instruments that are not in question, on a
policy file (competent.js) Loop A is actively editing. Staged
proof instead: broken control → refusal matrix → successor-leg
source pins → inherited suites green (§9 stage-0 logic applied to
an instrument: does the refusal fire, truthfully, everywhere).
Scale-wall numbers: no corpus leg, none claimed; last measured
wall stands in sim-flipproof-b (national 0/8 both legs).

## Sense-test (§4)

Read both RETIRED messages as a future worker who just typed the
old command: is the refusal truthful, actionable, unambiguous —
does it say what died, why, what to run instead, with exact legs,
including the narrowflip after-leg caveat? Judged in evidence.

## Metric review (placeholder, §14)

To be written in evidence: whether count-form refusal/suite bars
were the right instrument for a retirement, and any residual
trap left standing (e.g. successor header staleness outside this
arm's area).
