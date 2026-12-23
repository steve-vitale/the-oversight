# Final round, 2026-12-23 (code af05f9e9bb, branch garden-revamp-goals)

## Checks on the final code
| Check | Result |
|---|---|
| Full `check.js --jobs 3` | 1373 passed, 2 failed (both Highbeam Deer, below) |
| `goals-eval.js` (varied landing) | exit 0, no confirmed slip (`goals-report.json.gz`) |
| Phone receipts, 390x736 and 390x844 | 17 stages each, proof 22/22 |
| Balance proof | 7 policies, seed 7, observer neutral |

The first full check of this round (e24a0e5ce6) had 67 failures. Merges before it had been checked
with `--quick` only, which leaves out more than half the tests. Run the full check before calling a merge ready.

## Game bugs found by the failing tests, fixed
- Granary draws, tariffs, spoils, plunder, repaid favors and succession tribute landed as one piece, so
  one villager ate the lot. Now 500-kcal pieces, marked safe, with the weight of stored food.
- The show said the board was cleared when it was not.
- The first-knack sheet could open with no free slot and block a save (sim and debug saves only).

## Open: needs Steve
- **Highbeam Deer (2 failing tests).** Bark armor + spear wins 96% alone; either one alone wins 0%.
  "Nobody kills it alone" was an agent's benchmark. Data: ../w12-armored-solo/.
- **Food and the careful player.** Famine losses (64 confirm seeds), reference -> now: capable 38 -> 3,
  playloop 48 -> 19. Hungry share rose (0.089 -> 0.135; 0.099 -> 0.224). Not bisected. Data: ../fed-arm/.

## Open: goals not met
- food-solution-power, playloop: rank correlation -0.28 on confirm (goal >= 0.3); also unmet in the baseline.
- run-length, capable: mean 121.8 days (goal 80-120). Not a confirmed slip (met in 23.6% of resamples).
- food-limits, capable: met on confirm, narrowly (3 runs saved, 2 needed).
- skills-make-or-break, capable: met on confirm in 73% of resamples.
- abilities-make-or-break and abilities-used: unmet on the screen, as in the baseline.

## Open: measurement
- The playloop bot never answers the first-knack sheet, so its runs lack that ability.
- No bot forms leagues, routes or raids in 120 days, so the panels say little about diplomacy.
- Two mutants (phone-line-open-uncapped, arrival-playloop-render-unmarked) are killed only by
  scripts/phone-fixes-browser.js, which is on no check list.

## Known small bugs, not fixed
- `v.pantryKcal` reads high after a route tariff's upkeep until it is next recomputed.
- Haven's plan says "back by midday" while the day-part clock stays at dawn until the fire.
- A knack sheet that returns late in a run still opens with the first-night line.
