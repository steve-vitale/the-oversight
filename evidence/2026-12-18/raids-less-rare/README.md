# Raids a little less rare, through causes (agent/w8, round 8)

Correction, 2026-12-24 (w5): "villager deaths" and "deaths per raid night" here count slain monsters. People only, counted again from the saved runs (D:/owtmp/w8/rev/out8): villager deaths a run 6.1 to 2.8 (calibration) and 4.5 to 5.1 (panel); deaths per raid night 0 to 1 and 0 to 0.18. The 8-day breeding that was turned down killed 1.22 people per raid night, not 5.22.

Steve: "Raids should be a little less rare. The rest are okay."
Target set by the coordinator: about 0.5-1 raids a run on varied-landing
panels. It is set by simulation on non-goal seeds, through causes and never
a roll. Warnings still come first. Applications stay fewer and visitors
stay mostly curious.

## What changed (commits)

- 1851290d0: conversions of the rolls left out of round 7. These are the
  hierarchy strike, the roads feud-sowing, the favour term, commons tension,
  visitor theft by who is awake and near, and havenRaidTick only from
  denRaidLaunch. The dead raidChance/awayRaidChance curve values are removed.
- 9517abd4d: three raid causes.
  - Starving villages send a band (every grown adult) when Haven is known
    and fed better than them.
  - Bands that are paid learn: each feeding is remembered for 30 days, and
    each one keeps less of the intent away.
  - Dens grow. A den draws free monsters within 3 tiles toward it, never
    through Haven's tile and never from the player's tile, and breeds a
    young of its commonest kind.
  - The world roaming cap no longer thins a den's brood or claimed ground.
    Before this, dens never grew past 3.
- cabbc78e6: a starving brood raises no young (hunger brake).
- eb2e87998: breeding every 12 days while den hunger is under 1.5.

## Method

- Bot: playloop. 90 days, varied landing.
- Calibration seeds 63101-63108 (8 runs). Panel 610101-610110 (10 runs).
  No goal seeds were used.
- Every arm is a frozen root run under the same collector. Raw per-seed
  JSON is on D: (D:/owtmp/w8/rev/out8). summary.json.gz holds the
  aggregated arm rows and the per-seed raid nights.

## Before and after

| | before (cm1 / pm1) | after (cr8e / pr8e) |
|---|---|---|
| raids a run, calibration | 0.13 | 0.13 |
| raids a run, panel | 0.2 | 1.1 |
| raids a run, all 18 | 0.17 | 0.67 |
| share warned (rumour + scouts before) | all | all |
| deaths per raid night, calibration | 3 | 1 |
| deaths per raid night, panel | 2.5 | 2.18 |
| villager deaths a run, calibration | 38.4 | 28.4 |
| villager deaths a run, panel | 32.6 | 36.9 |
| Havens lost | 0 | 0 (see below) |
| applications a run, calibration | 18.75 | 12.1 |
| applications a run, panel | 3.7 | 13.5 |
| visitors, panel (curious / trader / fleeing) | 232 / 105 / 40 | 249 / 124 / 48 |

The calibration arms were, per run:
- r8r/s/t (band, bandBold, danegeld only): 0 raids. The bot fed at every
  scout ask.
- r8v (draw + thinning fix): 0.13.
- r8x (breed every 8 days, no brake): 1.13. Deaths per raid night were
  5.22, which is too heavy.
- r8y (12 days, no brake): 0.38.
- r8d (10 days, brake): 0.38 here and 1.4 on the panel, with 4.29 deaths
  per raid night.
- r8e (12 days, brake 1.5): chosen.

Panel raid nights per seed for pr8e: 2,0,0,1,0,0,2,4,2,0. All of them came
from dens; there were no village raids.

## Caveats

- **Havens lost.** agg8 counts any ended run as lost, so its "1" in pr8c
  and pr8e is not a real loss.
  - pr8c's is a Table win.
  - In pr8e 610109, a raid scattered Haven on day 86 and Cranehaven
    adopted it; the run survived.
- **Applications on the panel.** The rise comes from 610106 and 610107,
  where a neighbour's famine followed the divergence. Every application
  was refused. On the calibration seeds applications fell.
- **The 610108 tail (4 raid nights).** It is a weak Haven (strength 3-4)
  ringed by several dens of 4-5 mouths. This is a taste question for
  Steve.
- **Conversions not exercised by the panels.** The strike, plunder, sow and
  favour counters never fired in these runs. Unit tests prove them:
  test-world-causes 13-17 and test-raid-sources 6 with a failing control.
