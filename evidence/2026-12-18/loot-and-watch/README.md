# The night watch at dawn, and one alien-loot tally (w5, 2026-12-18)

The Lead's round items 2 and 3 (approved: "pool the alien-loot tally across every carcass searched"; w6's finding: "resolveAssignments deletes watch assignments before corruptionTick runs"). Code: commit 3a01be35e.

## What changed

1. **Watch timing** (game.js `resolveAssignments`, corruption.js `nightWakers`, `psychoViolenceTick`).
   - **The night watch is now kept.** The night part's patrol resolves and its assignment is deleted inside the `advancePart` that runs into dawn. `corruptionTick` (and so the theft) runs after that, so a posted watch was never there. `resolveAssignments` now records who stood the night watch when it resolves the night part (`v.nightWatch`: the patrols posted for that part and the patrol lead). At dawn, `nightWakers` counts them as the watch.
   - **The dawn gate never worked.** The psycho's "only check once per day (dawn part)" read `state.scholar.part`, which nothing sets, so it ran at every part boundary. A night theft could be judged at midday, and the "per day" urges ("~2% per day") added up four times a day. It now reads `this.dayPart`: once a day, at dawn, right after the night it judges.
2. **Alien loot** (game.js `rollAlienLoot`).
   - **One tally.** Every carcass searched adds its kind's `loot.chance` to one search tally, `carcass`. Before, each kind had its own tally, and a kind killed only a few times never paid its share.
   - **Unchanged:** prizes with no carcass (contest, event, trade) keep a tally per source.

## Proof

| check | what it proves | failing controls |
|---|---|---|
| `scripts/godpath/test-villager-loss-causes.js`, real-clock section | The urge is primed to the eve of the theft (day 49). The clock then runs for real through `advancePart`, posting a patrol in the night part. The theft is judged at dawn of day 50, and the night patrol is on watch and sees it. | **In the test:** the same run with the patrol posted for midday: the theft is unseen.<br>**Mutants (all killed):**<br>- `loss-night-watch-forgotten`: nobody remembers the watch.<br>- `loss-night-watch-stood-unread`: `nightWakers` reads only live assignments.<br>- `loss-psycho-every-part`: the old `state.scholar.part` gate. |
| `scripts/godpath/test-survival-gift-causes.js` | Four kinds killed once each, at 0.25 each, give one find, on the second carcass. | `gift-alien-loot-per-kind` (killed). |

## Measured: before and after on the same non-goal seeds

- **Panel:** playloop, seeds 74001-74016, 120 harness days, varied landing.
- **Trees:**
  - f48cd242e: dice loot, before the conversions.
  - 8ce002014: this round's base.
  - this branch: the base plus these changes, nothing else.
- **Probe:** a counting probe on D:; its second version also reads the villain's kind, the part a theft is judged in and night patrols. A run with the second probe equals the same run with the first. Per-seed rows: `panel-74001-74016.json.gz`.

| | f48cd242e (dice) | 8ce002014 (tally per kind) | this branch |
|---|---|---|---|
| carcasses and prizes searched (`rollAlienLoot` calls) | 1287 | 938 | 1046 |
| alien-loot finds | 378 | 248 | 328 |
| finds per search | 29.4% | 26.4% | 31.4% |
| psycho thefts, by part judged | - | midday 1, dusk 7 | dawn 6 |
| psycho thefts seen / unseen | - | 5 / 3 | 4 / 2 |
| night patrols posted | - | 8 | 3 |
| runs won / game days | 6 / 1793 | 3 / 1901 | 2 / 1848 |
| villager monster deaths | 165 | 272 | 237 |

### Loot

| finding | numbers |
|---|---|
| Finds per run, against the base | +5.0, 90% paired bootstrap interval +0.75 to +9.31 |
| Find rate, against dice | Back at the dice rate: 31.4% against 29.4% under dice, from 26.4% |

The rate per search depends on which kinds were killed, and the trees kill different mixes. A pooled tally pays the sum of its chances to within one find, so it is the old expected rate for whatever was killed.

### The watch

| finding | numbers |
|---|---|
| When thefts are judged | Every psycho theft is now judged at dawn, after the night, where before it was at midday or dusk. |
| Psycho thefts | 8 → 6. Each malicious psycho steals at most once (stage 0 → 1). The once-a-day check only delays the act. |
| Seen by the watch, in this panel | None. No theft night in these 16 runs had a posted watch, so the panel does not exercise that path; the real-clock test does. The thefts that were seen were seen by others up at night: the fire, the sick, light sleepers. |
| Night patrols posted | 8 → 3. The bot posts a watch after it reads a theft, and thefts now come later. |

Wins 3 → 2 and monster deaths 272 → 237 are inside the noise of 16 seeds. They are not claimed either way.

## Not changed, reported

- **Visitor theft** (betrayal.js `hostileVisitorTick`) is still a roll and always unwitnessed. It is the visitors' code (w8's lane), so it is left alone. This panel saw 3-4 such thefts per tree, all unseen.
- **Threats are judged at dawn now too.** The psycho's threat stage counts as witnesses only live patrol assignments (`watchers`), and at dawn those have all resolved. As before, a threat is seen only by you at the fire.
- **The nightfall line never sees a watch.** At nightfall (game.js, dayPart 3: "Watches are posted" / "No watches posted") the line reads live patrol assignments right after they resolved, so it nearly always says no watch is posted.
