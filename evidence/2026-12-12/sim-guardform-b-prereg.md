# sim-guardform-b — prereg (browser-default guard-form audit sweep)

Frozen before any fix. Run fleshout-loop-b-20261212T0630Z,
winnability-chain, 0430Z next blank 3. Spawned by
sim-defaulteq-b FAIL: ROLETRIM flipped "default-ON (browser
unset = on)" but guard `typeof process !== 'undefined' &&
process.env && process.env.ROLETRIM !== '0'` evaluated FALSE
in browser (no `process` global, no shim in index.html), so
players never got it. Coordinator fix 6741bfe70 changed it to
house pattern `!(typeof process !== 'undefined' &&
process.env && process.env.ROLETRIM === '0')`. Question:
are there OTHER src/js gates intended default-ON whose guard
form is OFF in the browser?

## Design (frozen)

- Enumerate EVERY `process.env` gate site in src/js/*.js
  (all forms: `=== '1'`, `!== '0'`, `=== '0'`, `_OFF` forms,
  compound/layered, numeric params, bare `process.env`).
  Comment-only mentions counted separately, not sites.
- Classify each gate: (a) intended default-ON for players
  (evidence: flip comment/commit/evidence saying
  default-ON/default flipped/browser unset=on — cite
  file:line + source), (b) intended opt-in lever (default
  OFF everywhere; positive `=== '1'` correct), (c) intended
  default-OFF kill-switch (`_OFF === '1'` / `=== 'off'`
  correct, feature on in browser), (d) ambiguous/layered/
  param — classify with reasoning, do NOT flip; file them.
  Layered default-ON-inside-opt-in-parent (e.g. a voice
  default-on only inside an opt-in lever) is (d): the parent
  flip is a separate enablement decision, not a guard defect.
- For every (a) gate evaluate its verbatim shipped
  expression three ways: browser (process undefined, via
  Function with shadowed `process`, defaulteq technique),
  node unset, node =0/=1. Any (a) gate false in browser =
  DEFECT.
- FIX RULE (frozen): each defect fixed to house pattern
  (browser-unset ON, node =0 exact old, node unset/=1
  unchanged), one fix commit with [needs-eyes]. No behavior
  change in node for any env value — prove by expression
  table. Ambiguous/opt-in/kill-switch gates untouched.
- Proof scripts/test-guardform-b.js: enumerates gates from
  source (future gates caught), classification table covers
  every gate found (set equality, no unclassified),
  evaluates each (a) form in browser-sim, asserts node
  semantics per (a) gate, asserts no (a) gate browser-OFF,
  broken control: the pre-fix ROLETRIM expression must be
  flagged browser-OFF by the same evaluation. Red before
  fix if defects exist; if zero defects, verdict CLEAN with
  counts.
- If any fix lands: paired node sim 8 seeds fresh band
  214101-214108 (whole-token grep preregs/findings/tracker/
  claims first; next fresh if collision), pre vs post,
  expect byte-identical modulo env labels; report wall
  (national/table/wins, wave4/5, median, lost); panel +
  telemetry (recorder-refusal as-is, baseline not rolled).
  If zero fixes: no corpus (audit verdict stands on
  enumeration + proof; node semantics untouched because no
  src change); report most recent wall from defaulteq for
  context, labeled as such.
- Evidence sim-guardform-b.md: full classification table
  (gate, file:line, form, intended default, browser value,
  verdict), defects fixed or CLEAN, sense check (what
  player-facing behavior each defect withheld, plain
  words), metric review, blanks. Honest scope: audits guard
  FORM vs intended default; does not re-judge whether
  defaults should be on. Sibling sim-stackflip-b owns
  scripts/policies/competent.js — not touched; policy gates
  out of scope (not shipped to browser).
