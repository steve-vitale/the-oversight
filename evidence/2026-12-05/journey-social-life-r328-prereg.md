# Journey social life r328 — PRE-REGISTRATION (Lane B, 2026-12-05)

Run ID `journey2-social-20261205T2155Z` (leg 5, r328 — Lane A took r327
scale during registration). Rotation-b read 5; writes 6 at closeout.
Base `d9bc79218`. Prior social run r314: NO-GO on M4-SPLIT only
(classifier gap, verdict stood per §14); recap-tautology fix landed
AFTER its confirmation panel, wild re-check owed. This run pays both
debts, decided BEFORE the panel as r314's metric review required.

## Leg question

Does social life hold across a full run on fresh seeds — specifically
(1) tautological recaps ("We started on X, then got onto X") read ~0
in the wild after the r314 label-comparison fix, and (2) M4-SPLIT
conversational flags ≤12 under a classifier that now recognises
settled-recap / press-result interface grammar?

## Arm A (instrument, pre-panel): M4 classifier + recap-tautology tally

- `scripts/journey-social-r226-helpers.js`: add to M4_INSTR_PATTERNS
  `/we were talking about .*that'?s settled/i` and
  `/nothing came of that press/i` (r314 metric-review proposal,
  verbatim). These are interface grammar like the already-instructional
  /that's still where we are/ family — a settled-thread recap is the
  UI telling the player the thread closed, not NPC prose repeating.
- New `tallyRecapTautology(texts)`: counts NPC lines matching
  "We started on <label>, then got onto <same label>." Validation
  BEFORE the panel: run against the r314 corpus (pre-fix trajectories)
  must read >0 (grep census: ≥13); a tally reading 0 there is broken,
  not a pass.
- Proof `scripts/test-journey-social-life-r328-m4-recap-20261205.js`:
  settled-recap pair classifies instructional; press-result pair
  instructional; a genuine prose repeat still conversational (no
  blanket recap exemption); tautology tally counts same-label, ignores
  different-label and non-recap lines.
- Analyzer clone adds PANEL RECAP-TAUT line; driver/analyzer cloned
  r314→r328 otherwise verbatim (seeds/filenames/mode only).

## Seeds

Fresh band **45885–45888**, backup 45889–45892. Word-boundary grep
over `evidence/*/*-prereg.md`: 0 hits each (checked 2026-12-05).
45881–45884 were r314's reserved backup — skipped.

## Panel

4 seeds, DAYCAP 140, competent-player driver (r314 verbatim).
Determinism: one seed re-run to separate OUTDIR, diff modulo `ms`.

## Metrics (binding, frozen before panel)

- **RECAP-TAUT:** 0 panel-wide (new; r314 corpus ≥13 pre-fix).
- **M4-SPLIT conversational:** ≤12 (new classifier; r314 read 18
  under old, 15/18 settled-recap shape).
- **DOOR-DILUTION:** 0 sittings, serves >0 or insufficient-data.
- **M12-NATIVE:** max ≤1, sittings2plus 0, exits ≥1.
- **TRAIL:** distinct ≥6, max recurrence ≤4. **F6 dry:** 0.
- **F5W:** ≥1. **OUTING:** attempts ≥4.
- WATCH: outing conversion ≥25% + outcome blockers (r314:
  positioning 24 > forage 14 — attribution read), resume stubs,
  invite lines, moots, bonds, confessions, double-goodbye.

Interesting finding = any bar miss attributed to a named site with a
fix arm, or RECAP-TAUT >0 (fix didn't hold in wild), or M4 still >12
with a new dominant shape named.

## Canon

docs/CANON.md + docs/CONVERSATIONS.md read. No canon doc covers
recap grammar / M4 classification — r314 note + helper comment chain
are the design record.

## Infra

Main clean, disk 49%, no prior lock. First registration timed out at
300s (registry contention, Lane A registering r327); detached retry
registered `journey2-social` at d9bc79218 after ~11 min queue+checkout
(117k files). Reap SKIP (registry lock). hbloop 9-min cycle.

## Amendment (pilot panel judged, before Arm B build — 2026-12-05)

Pilot (45885–45888, Arm A instrument): RECAP-TAUT 0 GO (r314 corpus
reads 15 — fix holds in wild); M4-SPLIT conversational 8 GO;
DOOR-DILUTION 0/79 GO; M12 max1/0/123 GO; TRAIL 14/1 GO; F6 0 GO;
OUTING attempts 65 GO. **F5W 0 NO-GO** (funnel settled-at-last-sight
0/8005 dawns — seed-lifetime design still owed, not re-scored).
Outing conversion 7.7%: blocked-positioning 47, ALL on 45885, ALL one
favor — Thabo, ambushed d8 with a promised forage_help. Replay probe:
promise kept='released' (removeVillager) but favor.state stayed
'promised' d9–d54; checkPromises skips released, so nothing ever
closes it. Mantle handoff reverts its favors (ledger.js); removal and
migrateDeadPromises did not. Arm B (GAME): favor -> 'moot' at both
release sites, proof red→green (6/6; gap-batch13 F-pin superseded).
Confirmation panel: same seeds, same frozen bars.
