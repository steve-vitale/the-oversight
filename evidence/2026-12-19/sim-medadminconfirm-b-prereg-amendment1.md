# sim-medadminconfirm-b — prereg amendment 1 (screen instrument)

Committed after screen wave 1 (288101-288132, full
driver, 11m51s under sibling load) and BEFORE any
treatment sim or any selection decision beyond wave 1.
§14: correction recorded, never quiet; bars unchanged.

Wave-1 pool sizing (§14b probe result): qualified
2/32 (288122 tier A pc602 dep3 match30 sick33;
288120 tier C pc2726 dep3 match85 sick89),
qualified A+B 1/32. At that incidence the frozen stop
rule (>=16 qualified AND >=8 A+B) needs ~256 screened
seeds; full recorder driver costs ~22s/seed wall
(4-parallel, loaded box) — ~95 min screening alone.
The recorder corpus is not needed for unselected
seeds; selection needs only pc20-50, dosesDeposited,
stashMatchPD, sickPD.

Amendment (instrument only):
- Remaining pool screened with a LEAN screen driver
  (scripts/medadminconfirm-screen-lean-b.js): same
  env substrate, same competent policy, same 150d,
  loadGame/setupGame/runDays via sim-harness, daily
  pure-read med snapshot (sick rows + stashMatch,
  same computation as full driver), cabinet census
  at setup. No recorder wrappers, no sysSay capture.
- Validation before use: lean vs full on wave-1 seeds
  288101/288120/288122 must match on pc20-50 tier,
  dosesDeposited, and qualified yes/no (matchPD/sickPD
  reported; small snapshot-timing deltas disclosed).
  If validation fails, amendment is void and screening
  continues full-driver or stops substrate-insufficient.
- Selection criteria, tiers, tier order, stop rule,
  pool/extension, bars, guardrails, flip rule:
  UNCHANGED from prereg. Wave-1 full-driver rows stay
  in the screen summary as screened.
- Paired legs: BOTH legs run fresh with the full
  driver on selected seeds (control MODE=before,
  treatment MODE=after) — lean screen files are
  selection-only, never a paired leg. (Prereg said
  screen files ARE control; that held only for the
  full-driver screen. Fresh control also removes any
  lean/full trajectory question from the paired
  comparison; substrate bar is judged on the paired
  legs as frozen.)
