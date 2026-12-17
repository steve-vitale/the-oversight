# Field fallbacks by simulation: snare theft, seen, loot take rates (C8, C9; 2026-12-16)

Coordinator's call 5: calibrate the theft, seen and loot-take fallbacks by
simulation, or record why they can't be yet.

`node scripts/field-rates-panel.js run --seeds 31401-31416 --days 90 --policies playloop,capable --par 1 --out DIR`
(one harness per child process; non-goal seeds; the goal seeds are refused).
Each arm scales all three fallbacks together before setup, through the data
override (early-variety.json `snares`, `loot.classes.*.takeRate`): x0 = off,
x1 = as shipped (theftNear 0.25, seen 0.35, takeRate 0.05/0.05/0.03), x2 =
doubled. Nothing else changes. The machine was shared and slow, so the run
was stopped after 10 complete seeds (31401-31410, all six cells each, 60
runs, 0 errors); `results-31401-31410.jsonl.gz` holds every run.

| policy | arm | runs | lost | won | Tables played | days | residents at end | stolen from us | stolen by us | seen | loot taken first by others | loot got by the bearer | mean trust of other havens |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| playloop | x0 | 10 | 10 | 0 | 1 | 75.3 | 17.2 | 0 | 0.1 | 0 | 0 | 2.2 | 26.5 |
| playloop | x1 | 10 | 7 | 1 | 1 | 85.5 | 20.6 | 1.1 | 0 | 0 | 2.7 | 0.6 | 32.0 |
| playloop | x2 | 10 | 9 | 0 | 0 | 81.4 | 17.2 | 1.2 | 0 | 0 | 2.9 | 0.6 | 31.5 |
| capable | x0 | 10 | 8 | 0 | 0 | 75.6 | 9.0 | 0 | 0 | 0 | 0 | 0 | 19.2 |
| capable | x1 | 10 | 10 | 0 | 0 | 77.9 | 9.2 | 1.3 | 0 | 0 | 2.7 | 0 | 17.9 |
| capable | x2 | 10 | 7 | 1 | 1 | 79.3 | 9.3 | 0.2 | 0 | 0 | 2.7 | 0 | 18.9 |

(lost = Haven fallen or the bearer dead at the end of 90 days; per-run means
otherwise.)

What it shows:
- Survival does not follow the rates. Lost runs go 10/7/9 (playloop) and
  8/10/7 (capable) from off to doubled: no dose-response, inside the noise
  of 10 seeds. A catch stolen from a snare is about one event a run.
- The loot take rate is what a player feels: with others reaching spots
  first, the play-loop bearer's own tracked finds fall from 2.2 to 0.6 a
  run. Doubling the rate adds little (2.7 -> 2.9 taken): the spots near
  other fires are gone either way.
- The seen odds are never exercised by the bots (the bearer robbed 1 snare
  in 60 runs, never seen), so a panel cannot measure them.

Decision (agent, recorded in the ledger):
- seen 0.35 is anchored, not calibrated: it is the engine's own odds that a
  theft is witnessed (storage.js, a villager skimming the village stash is
  seen `Math.random() < 0.35` when the player is there), applied to the
  other side of the same act: the bearer taking from another haven's snare.
- theftNear 0.25 and the loot take rates stay marked fallbacks. There is no
  target to calibrate them to: Steve's words give no frequency ("Stealing is
  an event that can occur"; loot first come "might need to be simulated"),
  the only engine anchor is the buried-cache theft rule (storage.js
  cacheTheftChance, 0.8% a day falling with distance) for a different act,
  and this panel shows survival is flat across x0-x2. They can be set once a
  target exists (how often a player should find a snare robbed or a room
  already searched); the data override is in place for that.
- Table wins with the play-loop bot at 90 days: 1/10 at the shipped rates
  (2 Tables played across all playloop arms). See
  evidence/2026-12-16/haven-life-coverage for 120-day runs.
