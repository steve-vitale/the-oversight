# Kill XP: the share, the dark rate, a serial killer, and wins through a god (2026-12-18)

Steve (STEVE-ANSWERS.md, 2026-12-18): "A large share (Recommended)". "The
killer takes a large share of the victim's track XP, as the System harvesting
a cultivated subject."

Code: `tracks.json killHarvest`, `tracks.js harvestKill / harvestPull`,
`corpses.js registerDeath`, `betrayal.js considerBetrayalPlot`. Commit
09b4db4e9. Raw runs stay on D:. `summary.json.gz` has every per-run record,
the probe and the aggregator.

## Method

- Probe `killprobe.js` (in summary.json.gz) runs `sim-harness` `runDays` with a
  bot. It records every person death with its killer, every plot armed with its
  motive reasons, gods (player and villagers), the harvest log, `wentDark()`,
  corruption, cases and track XP totals.
- Trees, archived on D:
  - base = 39d0dcb7f (no kill XP);
  - kill XP = the same tree with the kill-XP source of 09b4db4e9 (code-identical
    to the branch for kill XP).
- The share is set through the `SHARE` override, with everything else equal.
- Seeds, all non-goal, varied landing:
  - capable 9101-9112;
  - playloop 9101-9108;
  - murder-spree 9101-9104.
- Run length: 90 loop days.

## The share: 0.5

| capable, 12 seeds | base | 0.35 | **0.5** | 0.75 |
|---|---|---|---|---|
| mean end day | 83.5 | 84.3 | 81.0 | 83.0 |
| villages lost | 3 | 4 | 4 | 4 |
| runs with a villager who went dark | 0 | 2 | 3 | 2 |
| harvests / harvested XP | 0 / 0 | 2 / 29 | 3 / 98 | 2 / 115 |
| plots armed (harvest among the motives) | 15 (0) | 21 (15) | 24 (18) | 20 (15) |
| murder cases | 2 | 2 | 2 | 1 |
| player gods / villager gods | 1 / 7 | 1 / 8 | 1 / 6 | 1 / 8 |

Why 0.5:

- It is "large": half of everything the victim grew.
- A 0.75 share does not raise the dark rate or the losses over 0.5. It only
  pays more for each kill.
- At 0.35 the dark rate falls and the harvested XP is small: 15 XP a kill
  against 33 at 0.5.
- The extra lost village is the same seed in every arm. On 9101 base lives to
  the cap at day 92; it is lost at day 88 at 0.35, day 44 at 0.5 and day 59 at
  0.75. It comes from the pull (a plot that arms), not from the size of the
  share.

| playloop, 8 seeds | base | 0.5 |
|---|---|---|
| mean end day | 115.6 | 115.6 |
| villages lost | 1 | 3 |
| wins | 1 (9103, day 106, through a villager god) | 0 |
| runs with a villager who went dark | 0 | 1 |
| plots armed (harvest) | 13 (0) | 21 (14) |

**Warning (playloop):** villages lost went 1 -> 3 of 8 and wins 1 -> 0. Mean
end is unchanged.

- 9101, 9102, 9104 and 9105 are identical in both arms.
- 9103 survives to the cap with kill XP and wins in base.
- 9106 and 9107 diverge after a plot armed or not; the harvest itself paid
  once (9107, day 11).
- 9108 is lost in both: day 58 in base, day 64 with kill XP. With kill XP,
  greta_hansen and gen_l623fc4 arm 12 plots in 56 days with the harvest among
  the motives (scores pinned at 100). None of them kills.
- Eight seeds cannot separate this from chance. Question 1 in the report has
  the options.

## The price fires on these kills

Every person-kill a bot made with kill XP paid exactly once, through
`registerDeath`. The one unpaid kill (playloop 9104) was a stranger with no
villager id, which is correct. On each paid kill:

- corruption rose: 12 for a chosen killing, 4 for a justified one, +3 for each
  earlier killing;
- those who saw it hold dread of the killer and a cracked bond with them;
- a seen villager killing opened a murder case. Capable 0.5 opened 2; the
  murder bot opened 6 (moots: exiles, acquittals, one accused who died first).

## How often someone goes dark (proposal F)

Field: `Game.wentDark()`, the villager ids who chose to kill a person while
not bearing the mantle. Supporting fields:

- `Game.villagerKills(vid)` -> `{people, darkKit, harvested, chosen}`;
- `state.village.killHarvest` `{log, byKiller}`, one log row per harvest:
  `{day, killer, victim, xp, byTrack, seenBy, chosen, cause}`;
- `onKillHarvest(fn)`, the notice w12 uses.

Runs with a villager who went dark, with kill XP at 0.5:

- capable: 3 of 12 (25%);
- playloop: 1 of 8;
- capable control at 150 days (sk0 below): 1 of 4;
- together: 5 of 24, about 21%.

Base: 0 of 20. Base cannot produce one: before kill XP nobody kept a harvest
log.

## A serial killer (broken builds: reported, not nerfed)

**Prepared scene, labelled.** The capable bot plays. Once the System has
arrived, every 4 days the bearer attacks the living villager with the most
track XP, through `playerAttacks` and a felling blow, up to 8 kills. The
control is the same bot with no prepared killing. Seeds 9101-9104, kill-XP
tree, 150 loop days.

| seed | kills | harvested XP | levels after the last kill (combat/field/social/craft/strange) | how it ended |
|---|---|---|---|---|
| 9101 | 2 (days 8, 12) | 41 | 1/2/1/0/0 | exiled, day 15 |
| 9102 | 8 (days 8-37) | 228 | 3/6/3/3/2, Beastmaster formed | Haven emptied; adopted, killed there too; died of thirst day 37; village lost day 41 |
| 9103 | 8 (days 8-36) | 254 | 3/6/3/3/2, Juggernaut formed (class god: One-Person Army) | exiled, day 43 |
| 9104 | 2 (days 8, 12) | 38 | 0/3/0/0/0, Stalker formed | exiled, day 15 |

Corruption reached 100 by the sixth killing. Control (no killing): ends
44-153, player track XP 92-544 over the whole run. Three villager gods appear
in 2 of the 4 control runs; none in the killer's runs.

**Did the killer ascend? No.**

- The harvest buys levels fast: 30 days of killing gave as much track XP as a
  whole control run.
- The harvest moves no abilities (by Steve's rule), and the bearer held 0
  magic abilities at every kill.
- A god now needs magic-with-magic synergies (the ascension change), so XP
  alone does not ascend anyone.
- The price ends the run first: exile after 2 kills in 2 of 4 runs, and after
  8 in a third.
- A killer who ascends would need a magic kit first, then the harvest for
  levels, and would have to outrun exile. No run here built that. It stays an
  open broken build.

**Gap seen on 9102.** The kill record (`state.village.killHarvest`) lives on
the village. After a scatter and an adoption, the bearer's new village starts
a fresh record. From then on, `villagerKills` and the corruption slope forget
the earlier killings. The log held 2 of the 8 harvests at the end of that run.
Corruption was already at its 100 cap, so nothing changed here. It is not
fixed.

## Wins through a god, before and after the ascension change (Lead Q-A)

Trees, both archived:

- before = 287860319;
- after = 66b502782, the ascension change alone on top.

Same non-goal seeds 9101-9108, varied landing, 150 loop days.

| | capable before | capable after | playloop before | playloop after |
|---|---|---|---|---|
| wins | 0 | 0 | 0 | 0 |
| wins through a god | 0 | 0 | 0 | 0 |
| runs with a player god | 2 | 0 | 7 | 0 |
| villager gods | 23 | 5 | 53 | 2 |
| villages lost | 6 | 6 | 3 | 6 |
| mean end day | 95.1 | 101.5 | 155.5 | 112.4 |

- No run in either arm won, so "wins through a god" is 0 before and 0 after on
  these seeds.
- The only win in all of this round's runs went through a god, after the
  change: base playloop 9103 on 39d0dcb7f, day 106. A villager held One-Person
  Army from day 84.
- **Warning, larger than in ascension-magic-legs:** without the accidental gods
  the playloop bot's Havens die sooner. Villages lost went 3 -> 6 of 8, and mean
  end fell from day 155.5 to 112.4.
