# Fights and monsters, round 6 (w7), 2026-12-17

Branch agent/w7. Merged locally, pending ship. Nothing pushed.

## Before and after: the reviewer's player probe
Same 16 non-goal seeds (61017-61032), 75 days, playloop bot. Before is the review tree c4b3667b8; after is 2c56fc3a3. Summaries are in summary.json.gz.

| | before | after |
|---|---|---|
| bearer deaths | 37 (11 by a stranger) | 24 (0 by a stranger) |
| stranger fights / deaths / deaths from 90+ HP | 42 / 11 / 8 | 0 / 0 / 0 |
| stranger meetings in the standoff | n/a | 68 (talk turned 41 away; 27 cruel kept coming, and the bot walked away from every one) |
| Algorithm fights; most in one day | 39; 7 | 7; 1 |
| fights | 426 | 246 |
| away fights lost | 11/297 | 1/144 |
| share of wild fights with 3+ allies | 0.91 | 0.76 |
| HP lost per fight: solo / 1-2 allies / 3+ allies | 18.5 / 6.3 / 5.1 | 28.1 / 4.3 / 9.0 |

Finding [needs-eyes]: hunting strangers never caught the bot. A stranger moves at speed 4, the same as the bearer, and is sighted 4 to 6 paces away. The bearer reaches the near edge first, so a hunter only catches someone who stays. This comes from modelled causes, not a roll, but strangers now pose no threat to anyone who leaves. Possible causes to use (Steve's call): hunters fast by persona, or a beam fired down the lane at someone leaving, after a telegraph.

## Item 7: why the build makes no difference (no tuning done)
fightattr.js, run on garden-revamp-goals 49fe8d447, 45 days, buildseek plans G (free-2d268eb1) and B (brawler-juggernaut-3f560913) on seeds 9401 and 9413. Analysed with fightattr-an.js. Errors in this run were swallowed silently; the empty catches have since been replaced with counted warnings.
- **The plan does not decide the build.** On 9413 the juggernaut plan became a forager/gardener.
- **The party carries the fight.** 116 of 119 fights had allies, almost all of them 3 or more. Allies dealt 74% of the damage (9651 against the bearer's 3351); in the juggernaut-plan runs it was 84%.
- **Monsters land few blows.** Across 119 fights they hit the bearer 56 times and allies 29 times, about 3.7 bearer HP per fight. 57 of 119 fights ended with the monster routed.
- **There are free first turns.** 53 of 119 fights opened with the monster unaware.
- **Build abilities are hardly used.** The bot fights with a general kit (haymaker, read_stance, take_aim, dead_aim, stare_down, tripwire). The juggernaut's own abilities were barely used: on 9401 blood_frenzy, trade_of_blows, unbreakable and blood_magic were never used, and rage once.

The monster is not too weak per blow, and the bot is not getting free hits by a bug. The party deals most of the damage, monsters break and flee, and the bot's fight choices ignore the build.

## Not yet done when this was written
- World probe after numbers: 16 playloop seeds 610001-610016 were still running.
- browser-stranger.js has not been run yet. It is the browser pilot for the stranger Talk row and the beam's "Out of" choice at 390x736 and 390x844.
- The full quick has not been rerun.
- goals-eval has not been run.
