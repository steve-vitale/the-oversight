# Minds: the villager decision core — what was measured (2026-11-14)

Branch `worktree-agent-a36b42d1ff4731bf7`. Base = `e7aa5f11c` (tip of
`claude/phase0-truth-20261114`, the fight survival floor). The worktree was
cut from an older commit and fast-forwarded to that tip before any work, so
"base" below already has the survival floor.

## What changed (short)

1. Dawn pick: base weight × compensated product of 0..1 curves, ×1.15 on the
   standing pursuit, deterministic weighted draw among the top 3 distinct
   activities (no `Math.random`). All feeders are candidates.
2. The watched grid turn walks the villager to the dawn commitment's work
   (movement and narration only; needs ladder still interrupts).
3. Spatial sense: outdoor targets, away-forage yield and expedition quarry
   from the villager's own place memory; two perception leaks closed.
4. Win plan feeds candidates from the village's open bars (gear up for real,
   party for the kill the village lacks, banked veterans, ladder lean); the
   build brain asks "can a villager use it?"; the starving gate is the
   villager's own body (hunger ≥ 90), the same kind of gate as the scholar's
   kcal < 500 — the village-pantry ban on villager casts is gone, for both
   the grid cast and the subclass verb cast.

Not built: shared combat chooser (item 5), alien kits / foreign villages /
contenders on the same scorer (item 6), trade-for-gear.

## How it was measured

`scripts/sweep-compare.js` `runComparison`, policy `competent`, 150 days,
one process per seed, default settings. "seat on" = defaults; "seat off" =
`COMPETENT_SIT_POLICIES=` (empty). The same panel script and the same
harness revision ran against an export of the base tree and against the
branch. A run ends on a win, on `village-lost` (the roster is used up by
successive bearer deaths), or at day 150.

Reading the death tallies: `monster:*` entries are monsters killed;
`villager:*` / `person:*` are villager deaths; `player:*` are bearer deaths.

## The asked band: seeds 190391–190398

| | seat on, base | seat on, branch | seat off, base | seat off, branch |
|---|---|---|---|---|
| wins | 7/8 | 8/8 | 0/8 | 0/8 |
| reached day 150 | 0 | 0 | 4 | 3 |
| mean days | 91.0 | 92.5 | 136.3 | 134.3 |
| runs reaching wave 5 | 0 | 1 | 5 | 3 |
| villager deaths (sum) | 17 | 18 | 27 | 26 |
| bearer deaths (sum) | 55 | 34 | 110 | 88 |
| monsters killed (sum) | 449 | 497 | 531 | 581 |
| villagers alive at end (sum) | 48 | 52 | 19 | 22 |
| named class among the living | 4 (8.3%) | 4 (7.7%) | 2 (10.5%) | 1 (4.5%) |
| wave-4+ kills by villagers | 5 | 19 | 31 | 37 |
| villagers with a wave-4 kill / alive at end | 5 / 0 | 12 / 2 | 24 / 2 | 25 / 4 |

Seat-off days per seed (base>branch): 391 150>110, 392 138>150, 393 116>150,
394 150>150, 395 98>141, 396 150>126, 397 138>123, 398 150>124.

Eight seeds cannot carry a survival claim in seat-off: the per-seed paired
difference has a standard deviation near 45 days.

## Wider panels (same settings)

| | 24 seeds seat on, base | branch | 24 seeds seat off, base | branch | 72 seeds seat off, base | branch |
|---|---|---|---|---|---|---|
| wins | 20 | 19 | 0 | 0 | 0 | 0 |
| reached day 150 | 0 | 0 | 11 | 8 | 22 | 20 |
| mean days | 88.6 | 87.7 | 130.7 | 122.3 | 125.0 | 123.3 |
| median days | 90 | 90 | 146 | 132 | 134 | 130 |
| runs reaching wave 5 | 2 | 4 | 13 | 10 | 24 | 34 |
| villager deaths | 68 | 58 | 100 | 82 | 292 | 294 |
| bearer deaths | 138 | 138 | 277 | 270 | 834 | 798 |
| villagers alive at end | 136 | 130 | 51 | 46 | 133 | 150 |
| named class among the living | 11 (8.1%) | 5 (3.8%) | 5 (9.8%) | 1 (2.2%) | 15 (11.3%) | 2 (1.3%) |
| wave-4+ kills by villagers | 25 | 40 | 109 | 91 | 268 | 308 |
| veterans / alive at end | 23 / 4 | 28 / 6 | 77 / 3 | 64 / 6 | 185 / 9 | 204 / 16 |
| expeditions launched | 459 | 428 | 504 | 430 | 1645 | 1285 |

Seeds: 24 = 190391–190414; 72 = 190391–190462. The 72-seed branch column was
run before two late one-line edits (a told place's yield is replaced, not
averaged, by a first-hand visit; a test seam on the veteran bank). On the 24
seeds both builds share, the final build's results are identical to that
earlier build's, run for run.

### Survival

- 24 seeds, seat off, showed −8.4 mean days. That was the stop-and-fix
  signal. Extending the same comparison to 72 seeds gives −1.7 mean days
  (branch longer on 31 seeds, shorter on 34, equal on 7; standard error of
  the paired mean ≈ 5 days). At 72 seeds there is no detectable survival
  change in either direction; a true effect of up to about ±10 days is not
  excluded.
- Arms on the same 72 seeds, seat off (mean days / reached 150 / alive):
  grid intent off 122.0 / 21 / 145; veteran bank off 124.1 / 20 / 156;
  build "can I use it?" term off 121.4 / 13 / 117. No single piece is a
  survival cost; turning the usability term off loses villagers (117 alive
  against 150).
- Seat on: 19 wins against 20 on 24 seeds, 8 against 7 on the band. No
  claim either way.

### The regression that is real: fewer named classes

Share of living villagers whose abilities name a class fell in every panel
(72 seeds seat off: 11.3% → 1.3%; 24 seeds seat on: 8.1% → 3.8%). Not
explained by one seam: with the usability term off it is 6.0% (7 of 117),
with the grid intent off 4.1%, with the veteran bank off 1.9%.

What is known: a 12-seed census of the living shows fewer abilities per
villager (7.35 → 5.81), fewer on their strongest path (2.38 → 1.70) and
less track XP (126 → 108), with more villagers alive (26 → 37). Expeditions
launched fell about a fifth. What is not known: how much of the drop is
villagers now preferring abilities they can use over path depth (intended),
how much is less XP per head, and how much is the survivors being newer.
Open. [needs-eyes]

## Villager behaviour that moved on purpose

- Errand mix on the person-trust panel (seed 84101, 30 days): EAT 59 → 43,
  FORAGE 1 → 0, WATER 187 → 207, VISIT 10 → 5, SEEK 19 → 22. Re-pinned.
- A villager's first field ability on the unified-tracks fixture is now
  `green_thumb` (usable by a villager) instead of one of the first three kit
  entries. Assertion updated to the sheet's real six-entry window plus
  "usable".
- Three old errand-mix panels (villager-brain-dawn, companion-objective-
  overwrite, believed-pantry-perception) asserted the additive lottery's
  shares; they now assert that pick frequencies follow the logged scores.
- Known prey no longer reads the scholar's Codex; the combat-social-duty
  test's prey block was rewritten around the villager's own sighting.

## Checks

`node scripts/check.js --quick` on the branch: 343 passed, 3 failed — the
three known proof-freshness failures (`godpath/test-measurement-proof-
update.js`, `godpath/test-measurement-workflow.js`,
`godpath/test-phone-frame-proof.js`), which fail on base too (base: 338
passed, 3 failed). The observer-neutral maintenance proof and the phone
frame receipts were NOT refreshed: Game source changed, so both are stale
by their own rules and need a real refresh before ship.

`check-wired` on every touched `src/js` file: 0 unwired, except `game.js`
with 37, the same 37 as base (none from this branch).

Not done: browser/phone proof of the grid-turn change (`npcTakeAction` is
what the player watches; node tests cannot prove how it reads on a phone).
