# sim-acceptvoice-b — prereg (accept-reply voice widening, outcome-equivalence)

Run `fleshout-loop-b-20261211T2330Z`, Loop B arm sim-acceptvoice-b, axis
winnability-chain (2230Z blank 2). Worktree `sim-acceptvoice-b`, branch
`sim-acceptvoice-b`, base HEAD `578106ea5`. Canon read first
(`docs/CANON.md`), then precedent `sim-bondflip-b{,-prereg}.md` +
`sim-bondvoice2-b.md`: outcome-equivalence bars, ledger coupling known,
identity diagnostic-only. No canon doc covers accept-reply wording; this
arm invents no canon, no mechanic. NOT touched: win-plan.js / hierarchy.js
(Loop A live), scripts/policies/competent.js (sibling B), any policy,
acceptance/price/timing/cooldown/trust/staging mechanic. Surface:
`src/js/bond-initiation.js` + own scripts/evidence only.

## 1. Question + enablement rule (frozen)

Two verbatim accept surfaces remain after bondflip: `acceptBondProposal`
reply is 1 line ("Stick together, then." x4 pooled treatment in bondflip)
and `linkAcceptLine` pools are 2 per lore `how` (visit/seen-nearby/rumor/
told/default). Widen both to 6 per pool, mirroring the bondvoice2 pattern
in the same file: pool[0] (and pool[1] for link-accept, preserving both
pre-existing lines in order) = pre-existing wording, first-unledgered
pick with rotation (rotation advances the search start past the last
served index, so widened lines actually serve instead of pool[0]/[1]
alternating forever — the r148 ledger-window lesson), 0 RNG draws,
truthful lines claiming no name/numeral/prior event they cannot prove
(link lines claim only their lore `how`; the village name appears only
in the carry narration, read from the pending record as today).

Gate `ACCEPTVOICE`: build opt-in (`=1` treatment; unset/`=0` exact old
pools, pick, and verbatim). `BONDVOICE2` is default-ON on master and
stays UNSET (default) in both legs — substrate. Sole variable:
`ACCEPTVOICE=0` (control, exact old) vs `=1` (treatment, widened).

Enablement (frozen): **GO pooled => flip default ON** in this branch
(`acceptVoiceOn()` reads `!== '0'`; unset/`=1` widened, `=0` exact old),
commit `[needs-eyes]` (player-visible voice). **NO-GO / INSUFFICIENT =>
stays opt-in** (`=== '1'`), evidence still lands. No re-score either way.
Judged on outcome-equivalence bars, NOT byte identity (ledger coupling:
accept lines ride the conversation run-ledger, so wording changes
ledger-block frequency and can diverge outcomes — bondvoice2/bondflip
mechanism; identity modulo voice strip is diagnostic only).

## 2. Instrument (frozen shape)

- Driver: clone `scripts/bondflip-field-driver-b.js` ->
  `scripts/acceptvoice-field-driver-b.js`. Changes vs clone, exhaustive:
  arm/mode/run labels + file prefix; sole variable `ACCEPTVOICE`
  (before/control `=0`, after/treatment `=1`; guards refuse other
  combos); `BONDVOICE2` UNSET both legs (default-ON substrate; guard
  refuses set); accept capture: bond-accept events already captured by
  the bondvoice wrappers; add an `acceptLinkRaise` capture wrapper
  (pure reads both legs: vid, pending villageId/villageName, lore `how`
  pre-call, ok + return line post-call). Originals unedited.
- Analyzer `scripts/analyze-acceptvoice-b.js` (+`--selftest` with broken
  controls): per-surface variety/truth (§5), wall both legs (national,
  second-link, table offered/sat/full/lesser, wins, wave4/5, median/max
  survival, lost, deaths pooled/per-run, max standing/links), identity
  modulo voice strip diagnostic only.
- Panel builder clone of bondflip pattern
  (`scripts/build-acceptvoice-b-panels.js`); proof
  `scripts/test-acceptvoice-b.js` (§6).

## 3. Design + sizing + substrate

- **Pilot 8 paired seeds 193101-193108; confirm 193109-193116 only if
  pilot extension rule (§5) met; judged pooled 16, else pilot-only
  NO-GO/INSUFFICIENT, no flip.** Freshness: whole-token grep of band
  193101-193116 over `evidence/*/sim-*-prereg.md` + `scripts` + `docs`
  (git grep) -> **0 hits**; tracker + lever-claims -> only this run's own
  claim naming the band (checked 2026-12-11 before sims).
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (bondflip horizon; §10). Substrate pins identical both
  legs, exactly bondflip §3: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1
  PARTYSTART=1 GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`,
  `FLEESTAY=narrow`, `SECONDLINK_CENSUS=1` both, default-ON unset list as
  driver guards (incl. BONDVOICE2 unset). **Sole variable:
  `ACCEPTVOICE=0` vs `=1`.**
- Pool sizing / floors (§14b), honest per surface: link accepts are
  frequent (bondflip pooled 68 control / 67 treatment acceptLinkRaise
  calls) — pooled floor **30/leg** judges link variety; below that
  INSUFFICIENT by construction. Bond accepts are rare (bondflip pooled
  3 control / 4 treatment) — field-variety floor **8 treatment pooled**;
  below that the bond-accept surface is **staged-proof-only** (named in
  advance, not blocking GO, never claimed as field variety), exactly the
  bondflip decline-pool treatment.

## 4. Primary definition

Primary: **accept-reply variety + truth at outcome equivalence**, per
surface — link-accept: accepts/leg, distinct templates (village name
normalized to {V}), max template share, consecutive-verbatim (template,
per-seed sequence) + same-speaker consecutive; bond-accept: accepts/leg,
distinct lines, max share, consecutive + same-speaker verbatim;
truth-audit pass rate; wall both legs (above). Identity modulo voice
strip per seed as diagnostic (ledger coupling predicts <16/16; not a
failure).

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

- **PILOT EXTENSION (frozen):** confirm iff pilot validity clean AND
  truth 100% AND treatment link accepts >=15 (pooled 30 reachable) AND
  link variety direction (treatment distinct templates > control OR
  treatment max share < control) AND no catastrophic guardrail breach
  at pilot (national/wins >= control-2, lost <= control+2, median >=
  control-10d, deaths/run <= control x1.25). Instrument validity
  failure => STOP, fix, re-run pilot same seeds, bars unchanged.
  Extension miss => pilot-only verdict, no flip.
- **INSUFFICIENT:** pooled link accepts <30 on either leg =>
  INSUFFICIENT-DATA, never GO, no flip.
- **LINK VARIETY (pooled):** distinct templates treatment >=5 AND
  > control; max template share treatment <=40% AND < control;
  consecutive-verbatim treatment ==0 AND same-speaker consecutive ==0
  (rotation construction — a nonzero count is a real finding).
  Counts NOT required equal (ledger coupling) but pooled treatment
  link accepts within [0.5x, 2.0x] control (sanity band).
- **BOND VARIETY:** if treatment bond accepts >=8 pooled: distinct
  lines >=4, max share <=40%, consecutive + same-speaker verbatim ==0.
  If <8: staged-proof-only, stated plainly, not blocking GO, never
  claimed as field variety.
- **TRUTH (100% audit):** every treatment link-accept template is a
  known pool shape for its captured lore `how` (default pool when how
  is null/other) with {V} filled by the pending village name; every
  treatment bond-accept line is a known pool line; no numeral in any
  accept line/template. Control leg: every bond-accept line the old
  verbatim; every link-accept template in the old 2-pool for its how.
- **GUARDRAILS (pooled):** national >= control-1, second-link >=
  control-1, wins >= control-1, lost <= control+1, median survival >=
  control-5d, wave5 >= control-1, table-full >= control-2, deaths
  pooled treatment <= control x1.10.
- **VALIDITY:** exact seed sets, arm `acceptvoice-b`, policy risk-aware,
  censusEnv '1', control acceptvoiceEnv '0' / treatment '1',
  bondvoice2/talk/raiser/turnpick/raisevoice env null both legs,
  capture complete (sysSays == sysSayCalls, cap 60000), 0 instrument
  errors, allFights every file, table fields present.
- **SENSE:** every distinct treatment accept line/template read verbatim
  in context; sounds like a person answering, claims nothing unproven;
  refusal spam <=2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never judge.
  Telemetry vs scale-wall baseline attempted; recorder-refusal reported
  verbatim if so, baseline not re-seeded.
- **GO** = not insufficient + link variety + bond-if-staged + truth +
  guardrails + sense + validity, pooled 16. GO pilot-only not
  claimable. **NO-GO taxonomy (§14a):** CONCEPT-DEAD if variety doesn't
  move despite accepts; SUBSTRATE-MISSING if accepts never fire;
  METRIC-BROKEN only with named mechanism; guardrail breach with
  variety GO = NO-GO.

## 6. Proof plan

`scripts/test-acceptvoice-b.js`, encounter-gear fixture (geared scholar
+ party, Steve 2026-11-13), shared sim-harness, Math.random seeded
before eval, never stub Game.save: pools through real verbs
(`acceptBondProposal` / `acceptLinkRaise`, all 6 variants per pool
reachable), truth (how-keyed shapes, village name exact, no numerals,
no name/prior-event claims in bond lines), mechanics unchanged (bond
record/bondAdd, link record/lore/propose call), 0 RNG draws, `=0` exact
old (pools/pick/verbatim), gate state matches verdict (pre-verdict
unset old; post-GO-flip unset widened), broken controls (audit catches
wrong-how template + wrong-village carry + numeral), confinement
(`ACCEPTVOICE` only in bond-initiation.js src). Analyzer `--selftest`
(variety pass GO; guardrail breach NO-GO; verbatim NO-GO; thin
INSUFFICIENT; truth breach NO-GO). No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-acceptvoice-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did outcome-equivalence judge the right thing?
Did bond accepts stage enough for a field claim, or staged-proof-only?
Convergence: converging | converged | parked | killed-at-pilot.
