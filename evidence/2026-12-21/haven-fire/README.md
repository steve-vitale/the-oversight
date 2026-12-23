# Haven's hearth, Form A (agent/w11-fire, 2026-12-21)

Steve, verbatim (STEVE-ANSWERS, "Haven's fire"): "Warm work needs it but
don't let this get tedious. We don't want this game to feel like a grind."

## What changed

- **The hearth burns while it has fuel.** Fuel is the woodpile, then the
  stash's logs and branches.
  - At Haven, `nearFire()` and `fireLastsTillDawn()` skip Haven's own fire
    cells while the hearth is cold (`havenHearthCellCold`). A fire the
    bearer lit there still burns.
- **What stops while it is cold:**
  - the counter's cook and smoke;
  - asking someone to cook or smoke (both offered blocked, "The hearth is
    cold");
  - the cook duty (no meals stretched, no racks);
  - a specialist's cooking;
  - the counter's hands cooking or smoking (they still clean and shell);
  - the boiling.
- **The hall sleeps cold, bunks included.** This is sleep quality
  `coldhall`, heal 20 (hall 30, fireside 24, ground 16).
  - In a cold season, a cold night costs everyone at home `coldHurt`,
    the bearer too. Out of season it costs nothing.
- **Talk and gatherings never read the hearth.** Tested: Talk is offered.
- **No separate upkeep burn.** `havenFireBurn` is gone.
  - The hearth burns the night's heat (256 ticks) and the day's cooking
    (96 ticks) at the field fire's rate, a log every `FIRE_BURN_TICKS` (192).
  - Haven keeps one hearth per 12 people. The heat doubles in a cold season.
  - The boiling burns its own wood, as before.
  - A fraction of a log carries over to the next night.
- **Wood asks lose the R(5,9) roll.** One rule, `havenCutLogs(vid, parts, eff)`,
  serves both the ask (1 part) and the upkeep cut (2 parts).
  - Per part: the cut's midpoint (6.5 logs) × skill and nerve × body ×
    edge. The edge is the best woodcut tier the cutter or the hall's
    stash holds: fell ×1.25, prune ×1.1.
  - 6.5 a part is the old roll's mean (7). No draw is made.
- **Said once.**
  - When the hearth goes cold, one line gives the cause: `muster`
    (the monster within the woodlot's reach), `no-hands` (with how many
    are away, with you, or sick), `hands-busy`, or `short`.
  - When it is lit again, one line.
  - A warning comes `warnDays` (2) ahead, once, when nobody can cut.
  - No nightly line: the boiling's no-wood line is silent while the hearth
    is cold.
- **Villagers keep it.** Under a day's fuel, wood is cut first in any
  season, and a lone fit hand at home still cuts.
- **Blocked choices look blocked.** `.pl-choice:disabled` and `.pl-choice.dim`
  get no fill, an outline and a dim label. The reason stays readable.

## Measured: non-goal seeds 62001-62016, at most 3 processes

Trees:
- B = ae4c4ad5d4, the base.
- A = 2d311a4a7d, the hearth commit. The later commit f64d5b17c1 only
  blocks the counter's asks, which were already refused when pressed.

Tools are in `tools/`: the probe, the panel and the aggregator. The probe
counts:
- every `assignTask('wood')`;
- the bearer's wood presses: `donateMaterial` of wood or branch, and wood
  place actions;
- per night: whether the hearth is lit, and the cause of a cold night;
- the run's ending.

### 90 days, default landing (`panel90.json.gz`)

| | capable B | capable A | playloop B | playloop A |
|---|---|---|---|---|
| Wood asks per day | 0.131 | **0.086** | 0.083 | **0.057** |
| Bearer wood presses per day | 0 | 0 | 0.104 | 0.116 |
| Cold-hearth nights | 76 | 108 | 326 | 312 |
| Cause of the cold nights | (not recorded) | muster 108 | (not recorded) | muster 307, no-hands 5 |
| Cold nights outside a shut muster | 0 | 0 | 1 | 5 |
| Upkeep worker-days per day | 0.30 | 0.36 | 1.03 | 1.12 |
| Villages lost by day 90 | 2 | 3 | 8 | 6 |

How to read the rows:
- **Wood asks fell by about a third for both bots.**
- **The play loop's wood presses are not fire chores.** They come from the
  policy's stashHome, which sets materials in the stash only to lighten a
  pack over its weight share. Neither bot ever presses for the fire.
- **Cold nights mean different things in B and A.** B counted a cold night
  only in a cold season with the pile short. A counts any night the hearth
  went cold. All of A's cold nights fell in a cold season anyway.
- **Every cold night but five came in a shut muster.** That is a wave-4+
  monster within reach of the woodlot, and these musters run for weeks: the
  longest shut stretches were 30-89 days.
- **Five play-loop nights were cold because nobody fit was home.**
- **No cold night came from an ordinary day,** short cutting or busy hands.
  `test-haven-hearth` also proves this over 30 ordinary days.
- **Capable's cold nights rose (76 to 108).** A small Haven now keeps a
  whole hearth burning, where the old burn was 0 for anyone at or under 6
  people. A shut winter muster drains that.
- **None of A's three capable losses happened on a cold night.** Two were
  scatters with hundreds of logs in the pile; one ended with the last bearer
  dead to the wild.

### 200 days, varied landing, capable (`panel200.json.gz`)

| | B | A |
|---|---|---|
| Wood asks per day | 0.108 | **0.085** |
| Cold-hearth nights (cause) | 0 | 95 (muster 95), in 5 runs |
| Villages lost | 8 (all scattered) | 7 (6 scattered, 1 last bearer) |
| Table won / downgraded | 2 / 6 | 3 / 6 |

Two of A's losses came after shut-muster cold stretches. On both seeds,
B lost earlier:
- 62003: A on day 107, B on day 93.
- 62008: A on day 83, B on day 73.

**Famine and village loss did not rise on these 16 seeds.** The probe reads
how a run ended, not why it scattered, so famine is not separated from other
scatters here. Sixteen seeds cannot tell a small effect from divergence.

### Not tuned

- **The burn rates are the field fire's own.** A log burns 192 ticks, a
  night is half a day, cooking is two meals.
- **Seats per hearth (12) is the hall's size.** It was not swept.
- The lead's instruction was to report before tuning if a cold hearth
  raised famine or loss. It did not raise them here, and the only cold
  nights trace to a long muster, a cause the lead names as a real choice.
  So nothing was tuned on these panels.
- **musterKeepDays was tried at 10 against 6** (capable, 90 days, the same
  16 seeds, tree candK). Cold nights went 108 to 105, upkeep worker-days
  0.36 to 0.37 a day, and losses were unchanged. The shut stretches last
  weeks, so a few more days laid in barely reach them. It stays at 6.
  `panel90.json.gz` holds A and B; the K runs stay in scratch.

## Phone pass, trusted touch, 390x736 and 390x844 (`phone/`)

**Recipe.** `hearth-browser.js`, a prepared scene, labelled in the file:
- the hearth set cold, with no logs in the pile or the stash;
- a cleaned deer haunch on the counter;
- saved, reloaded, and entered by its Continue button.

**Passed at both sizes** (`hearth-736.json`, `hearth-844.json`):
- Every fire choice reads "The hearth is cold" and is disabled: Cook it,
  Smoke it, and both "Ask someone to...". "Eat raw now" stays open.
- The blocked rows are transparent with an inset outline, and their labels
  are dimmed.
- A touch on a blocked row changed nothing.
- Go to the fire, then Sleep: "You settle into the cold hall."
- Overnight the people at home cut wood, and the hearth was lit again,
  said once.
- Next day the counter's Cook it and Smoke it are open.
- The card fits the screen: page height equals the viewport at both sizes.
- Screenshots: `shots/04-cold-cook-in-view-*.png`, `shots/09-lit-counter-*.png`.

**Retained pilots and controls:**
- **`pilot1-weak-recipe-736.json`** passed but read only the first blocked
  row. Its trace shows "Ask someone to cook it" and "...smoke it" offered
  open at a cold hearth. f64d5b17c1 blocks them.
- **`pilot2-recipe-read-top-only-736.failed.json`**: the stronger recipe
  read only the counter's top rows.
- **`control-2d311a4a7d-736.failed.json`**: the final recipe on the tree
  before f64d5b17c1 fails, because the asks are offered open.
- On the base tree (ae4c4ad5d4), the recipe fails because there is no
  `havenHearthLit`.

## Tests and mutants

New test:
- `scripts/godpath/test-haven-hearth.js` (38 checks, each claim beside a
  control).

Re-pinned with dated comments for the intended design change:
- `test-haven-work.js`: day 1 now burns the hearth's own night and cooking.
- `test-haven-work.js`: the half-the-hands cap now gets enough wear to be
  reached.
- `test-haven-fuel.js`: its cold-night stub now replaces `havenHearthBurn`.

Mutants:
- 15 new `hh-*` mutants (area food), all killed by test-haven-hearth.
- `hw-all-hands` and `hf-fires-pile-only` were moved to the rewritten lines;
  both are killed.

## goals-eval (`goals-eval.log.gz`)

Run as `goals-eval.js --par 3` on the merged head c5cfc0cf3e (varied
landing, goal seeds as the tool runs them; nothing tuned on them).

**No confirmed slip.** Two goals were missed on the screen and met in the
baseline; neither is confirmed:
- **food-limits (playloop):** met on the 64 confirmation seeds, in 73.8% of
  resamples.
- **food-solution-power (playloop):** missed on the confirmation seeds, as
  the confirmation baseline also misses it.

`run-length` (capable) is met.

## quick

**561 passed, 3 failed.** The three are the stale proofs:
- measurement-proof-update
- measurement-workflow
- phone-frame-proof

These need balance-proof-update.js and phone-frame-proof-update.js, which
this lane does not run.
