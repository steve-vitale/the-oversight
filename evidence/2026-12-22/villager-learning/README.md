# Villager learning: skills change work villagers already do (w10, 2026-12-22)

Steve, verbatim (STEVE-ANSWERS, "Villagers learning crafts and skills"):
"Make it matter and spread, but let's not take this game too far off the
course or turn it into survival craft grinding boredom."

No new press, verb, card, resource, recipe or upkeep. A skill a villager
knows now makes work they already do go better (`src/js/villager-learning.js`).

## What changed

| Skill | Work it already did | Effect |
|---|---|---|
| snare_wire (merged with knowsSnare) | the work-food hunt (foodStore.js takeGameNear); the old trap line | take x1.1 / 1.2 / 1.375 by level; trap line 0.4 / 0.6 / 0.95 |
| mending, cordage | Haven's day of mending (havenUpkeepDay) | +15% mended a level, +10% with cordage |
| purify_boil | the hearth's boiling (game.js hearthBoil, havenWork wood need) | 6L a log, 7.5 at L2, 12.5 at L3 (the data's fuel_save) |
| steady_hands | the villager bench craft; the camp healer's patch | odds x1.25 a level; patch +25 x hands |
| soft_step | the road with you (party.js monsterComing) | a quiet companion adds no noise |

- **Depth.** Skills deepen by use on the player's own thresholds: 6 uses to L2, 12 to L3, with one use per skill per day.
- **Spread.** The lesson's 15% daily chance (dayRoll) is gone. A cause tally adds each day:
  - 0.15;
  - plus 0.02 a day worked side by side, up to 0.15;
  - plus 0.1 when the learner's own work needs the skill;
  - plus 0.05 a teacher level above 1;
  - plus 0.002 x the pair's affinity.
  A skill the learner's work needs fits whatever their build.
- **No dice.** These now succeed by the cause tally at the old odds (times the hands), not a coin:
  - villager armour, weapon and ammo crafts, pocket ammo, and the staged bow;
  - the player's craft (its own commit).

  The invite tick's draws are now each person's tally at the old average. The walk a person asks is chosen from who they are (inviteDefFor).
- **Felt, not named.** One line when a skill made the difference. At most one a day, never the same skill two days running, and only with the player at Haven.

Left alone (not removed): every other knowledge skill.
- Several have no villager action to attach to without inventing a chore:
  - woodcraft, stonework, sewing, weld, electrical, engine_repair, lock_mechanisms, water_systems, signal_tech, tool_knap and research;
  - fishing (the work-food fish role reads the job, not the skill);
  - forage_sense (foraging reads plant knowledge);
  - star_navigate, weather_read, calm_panic, fear_manage, morale_keep, anatomy and ritual_meaning.
- The social skills nothing a villager does reads yet: diplomat, gossip_network, silver_tongue, generous, read_people, pathfinder and old_world_cache. Wiring them means opening the talk and trade code, which is wider than "small".
- Fire in rain and debris shelter were dropped by the Lead. They are mostly the player's power.

Finding: the old villager trap line (villager-objectives TRAPS) never runs under work food. There were 0 trap returns in 20 runs, both arms; the snare is ported onto the live hunt instead.

## Proof

- `scripts/test-villager-learning.js`: 46 checks with controls, on seeds 9401, 7 and 42.
- `scripts/test-player-craft-tally.js`: 6 checks. The coin is pinned at 0.99. The old code fails 4.
- Mutants killed: 16 learn-* and craft-player-coin.

## Numbers (non-goal seeds, varied landing, 90 days)

Probe: D:/owtmp/w10/vlprobe.js. Raw runs stay on D:.
- Arms: base = ea1cb57d6d (lead tip); cand = 8785ee2045 / 29d796426c. The felt fix changes narration only.
- Presses are calls to the play-loop's action surface (playloop.js SURFACE).

### Screen, 9501-9516 (16 pairs, both bots)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| villages lost | 4 | 7 (lost only 1 vs 4, p 0.38) | 0 | 0 |
| wins | 3 | 3 | 0 | 0 |
| presses per day | 22.91 | 21.94 | 3.61 | 3.41 |
| hungry days | 12.2 | 13.0 | 5.2 | 8.6 |
| mending worker-days | 62.6 | 53.6 | 25.0 | 23.4 |
| villager lessons | 84 | 103 | 62 | 78 |
| felt lines a run (max) | 0 | 1.9 (11) | 0 | 2.3 (20) |

The felt line was mostly snares: the wire adding a take to a hunt that already brought some home. It now speaks only when the hunt alone would have come home empty (29d796426c).

### Confirmation, 9601-9664 (64 pairs, play loop)

| | base | cand |
|---|---|---|
| villages lost (all famine scatter) | 27 | 18 (lost only 14 vs 5, sign p 0.064) |
| wins | 17 | 18 (8 vs 9) |
| survived to the end | 14 | 24 |
| end day | 105.6 | 113.1 |
| presses per day, all 64 | 22.29 | 25.57 |
| presses per day, without 9641 and 9663 | 22.30 | 22.26 (median 21.90 / 22.28) |
| hungry days | 10.9 | 10.0 |
| pantry at the end, kcal | 84,060 | 120,556 |
| mended / mending worker-days | 344 / 63.7 | 410 / 65.2 |
| villager lessons | 79 | 106 |
| deepened skills a run | 0 | 18.7 |
| felt lines a run (max) | 0 | 0.73 (8): mending 28, boil 10, snare 9 in 64 runs |

Who knows each skill at the end, % of living villagers (L2+ in brackets):

| skill | base | cand |
|---|---|---|
| snare_wire | 7.7 (7.7) | 18.2 (7.8) |
| mending | 3.3 (3.3) | 9.5 (4.5) |
| cordage | 2.5 (2.5) | 9.2 (4.5) |
| purify_boil | 3.4 (2.0) | 2.7 (2.7) |
| steady_hands | 56.0 (0) | 76.6 (20.4) |
| soft_step | 59.7 (0) | 67.2 (27.3) |

**Haven is stronger.** Fewer villages scatter: 27 to 18 of 64. That is not significant at 0.05 (p 0.064), but it is large. The change is not attributed to one skill: there was no ablation. It is reported here, not hidden in a nerf.

**Presses.** Two candidate runs, 9641 and 9663, hold a fight 20,823 and about 2,400 times in one day:
- On 9641, day 55, the party of 5 faces `ap_howl`. It is stunned at 90 HP for 200+ rounds, and the bot presses only Hold still.
- No base run went over 713.
- This looks like a fight or bot pathology the run reached, not a press the learning adds: no fight code changed.

Without those two runs, presses per day are unchanged.

### The player's craft tally, 9501-9516 (16 pairs, both bots)

Arms: cr0 = 21541b3976, the learning build merged with the lead tip that has w13's refusal hold; cr1 = a54d0c14ba.

| | playloop cr0 | playloop cr1 | capable cr0 | capable cr1 |
|---|---|---|---|---|
| lost | 8 | 7 (1 vs 0) | 0 | 0 |
| wins | 1 | 1 | 0 | 0 |
| presses per day | 21.88 | 22.01 | 3.41 | 3.48 |
| hungry days | 13.2 | 13.3 | 8.6 | 7.8 |

The craft tally is close to neutral. Presses rise by 0.13 a day (0.6%) on the play loop, within noise.

## Re-pins (bisected, only the failing kinds)

- The craft tally: test-knowledge-effects, test-hunt-fish-forage and test-ammo-upgrade-policy pinned Math.random for the player's craft. Each now starts the craft tally where the old coin stood, so every assertion is unchanged (cb2b0a4788).
- test-person-trust's errand panel: FORAGE 15 to 8 and HUNT 39 to 30, from the invite walks chosen by cause.
  - Bisected to betrayal.js: the old invite draws on the same tree give FORAGE 17 and HUNT 41.
  - Invitations in the 30 days: 30 before, 33 after (cc2c0f8104).

Quick on cc2c0f8104: 587 passed, 4 failed. The 4 are the known stale ones: controller-census (sparse checkout), measurement-proof-update, measurement-workflow, phone-frame-proof.

Files: summary.json.gz holds the aggregates and the per-run rows for all three panels.

## goals-eval on cc2c0f8104 (screen 16, confirm 64, varied landing): no confirmed slip

Six goals were missed on the screen and met in the baseline. All six went to the 64 confirmation seeds, and none confirmed:

- **food-limits, capable: missed on the confirmation seeds, but not confirmed.** hungryShare 0.137 and aliveGain 0.094. The goal is met in 13.8% of resamples, so the interval reaches the threshold. This is the closest of the six. Watch it.
- **food-limits, playloop: met on the confirmation seeds.**
- **food-solution-power, playloop: missed, but the confirmation baseline misses it too.**
- **skills-make-or-break, capable and playloop: met on the confirmation seeds.**
- **run-length, capable: met on the confirmation seeds.**
