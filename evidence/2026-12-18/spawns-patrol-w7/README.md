# Spawns, patrols, test-highbeam and fights that stopped hurting (w7, round 8), 2026-12-18

Branch agent/w7-r8, from 8ce002014, with garden-revamp-goals 036923eca
merged in. Merged locally, pending ship. Nothing pushed.

Probes are in this folder: `wprobe3.js` (world), `patprobe.js` and
`patsum.js` (patrols), `fprobe.js` and `fsum.js` (fights). Each run is one
process, one harness. Scratch trees came from `git archive` and lived on
D:. Raw output is not kept here; the `.json.gz` files are per-run
summaries.

## 1. Spawns per run fell from 92.1 to 74.1

**This is a real cause, not a defect.** Since round 6 (70ed63687, the
encounter conversion), an encounter brings in a monster that already
roams nearby instead of making a new one. Fewer spawns no longer means
less contact.

The panel: playloop, seeds 610001-610016, 60 days, `wprobe3.js`. The
per-run figures are in `spawns-bisect.json.gz`.

| per run | T: 8ce002014 | E: T with the old spawn-from-nothing roll | H: T with the Haven rule off |
|---|---|---|---|
| spawns | 68.6 | 83.6 | 68.6 |
| spawns from checkEncounter | 2.0 | 21.6 | 2.0 |
| monsters brought in (monsterComing) | 32.0 | 0 | 32.0 |
| player fights | 15.7 | 15.0 | 15.7 |
| field fights | 84.6 | 93.3 | 84.6 |
| days above the cap + 2 | 0.4 | 0.6 | 0.4 |

- **E (the old roll restored).** Spawns from checkEncounter come back
  (2.0 to 21.6 a run), but player fights stay the same (15.0 against 15.7).
- **H (the Haven rule off).** Every run is identical to T: the round-7
  Haven rule never changed a run in this panel.
- **The remaining gap.** E's 83.6 against 92.1 on 2c56fc3a3 comes from
  other merges in between (game and policy). It is not attributed here.

## 2. Patrols: the premise was a misread, and walk-and-watch is reverted

The ask was "patrols are monster hunts and patrollers die: 40 patrol
deaths against 0". That count comes from playloop.js and the "why" of the
mutants.json watch mutants. It counted death records with the cause
`patrol combat`. Those records are **monsters killed by a patroller**:
resolvePatrol's killCorpse registers `kind: 'monster', cause: 'patrol
combat', killerId: <the villager>`. On the cited seeds 61004, 61006 and
61013, every `patrol combat` death is a monster (6, 5 and 7), and no
patroller was lost.

I built the ask anyway (53632bdf8). In that version a patrol fights only
at the Haven's door, only when its judgment says it can take the beast,
and otherwise warns. Then I measured it against the base. The panel:
playloop, seeds 61001-61016, 100 days, `PL_WATCH_WIDE=1` so patrols are
posted. Summaries are in `patrol-panel.json.gz`.

| 16 runs | base, no watch | base, patrols | walk-and-watch patrols |
|---|---|---|---|
| patrols | 0 | 1,036 | 730 |
| patrollers lost on patrol | 0 | 3 | 6 |
| monsters killed by patrols / driven off | 0 / 0 | 161 / 319 | 76 / 88 |
| villagers killed by monsters | 184 | 166 | 226 |
| resident-days per run | 1,221 | 1,117 | 990 |
| villages lost | 1 | 5 | 10 |

Results:

- **Base patrols are cheap.** 3 patrollers were lost in 1,036 patrols.
- **Base patrols protect the village.** They drive beasts away from Haven:
  villagers killed by monsters went from 184 with no watch to 166.
- **Walk-and-watch costs more.** It leaves those beasts alive at the door,
  and the village pays: villagers killed by monsters rose to 226, villages
  lost to 10.

So 53632bdf8 is reverted (504919ad9), along with its test, mutants and
census.

Two notes for the bot's lane (w6):

- The "40 patrol deaths" comment in `playloop.js` and the mutants' "why"
  text should be corrected.
- With patrols posted, the base still ends lower (1,117 resident-days and
  5 villages lost) than with no watch (1,221 and 1). This is the cost of
  taking people off work, not of patrol deaths.

## 3. test-highbeam.js

It fails the same way on 390eaa055 and 8ce002014: 3 FAIL and a crash
(TypeError reading 'scholar' at line 136). Its data assertions are from
October and have since been changed on purpose:

| assertion | test expects | now | changed by |
|---|---|---|---|
| sweepRate | 0.28 | 0.18 | 89770f77c beam-dodge playtest; that change has its own test |
| damage | [22,32] | [20,30] | cc245a84d |
| windup | 1 | 2 | 6913cbfbb multi-move engine |

It also evaluates a hand-picked October script list instead of using the
shared kit, and it is not on the green list. It is quarantined with that
reason (bfaae29be). test-playloop-sense.js (quick) also fails on the base
8ce002014. That test is in w6's lane and is left alone.

## 4. Varied landings

Not done: w5's varied-landing default has not reached garden-revamp-goals
(sim-harness still defaults to `fixed`).

## 5. Fights stopped hurting

w14's round-2 search found the playloop bot losing 5 HP in 11 fights on
seed 9412 and 5 HP in 15 fights on 9413 (`broken-builds-r2`).

**Verdict: fights did not get soft.** The game's fights are unchanged.
What changed is which fights the bot ends up in, and how it moves inside
them. I made no fix.

### A fixed fight lab: the same fights on each tree

`fight-parity.js --arm choices --seeds 8` (seed0 7301) puts a fresh bearer
in front of every monster of waves 1 to 5, alone (solo) or with 3 of
Haven's people (party, waves 3 to 5). The parity script is identical on
all three trees.

| tree | solo: HP lost per fight | solo: won / 512 | solo: died | party: HP lost per fight |
|---|---|---|---|---|
| b9f1193e8 (the round-1 base) | 9.4 | 339 | 4 | 8.5 |
| 390eaa055 (Loom gives ground, round 6) | 9.4 | 339 | 4 | 8.5 |
| 036923eca with FB_NOTELLSTEP=1 | 9.4 | 339 | 4 | 8.5 |
| 036923eca (tip) | 12.7 | 378 | 4 | 7.7 |

- **The game is unchanged.** Every row on the old base, the round-6 tree
  and the tip with the old bot behaviour comes out identical, fight for
  fight.
- **The bot's telegraph step is the only change in the lab.**
  fight-choice-bot steps out of a shown windup (w6, afe9bea8a). It wins
  more fights alone and takes more HP doing it (it stays in instead of
  running), and takes slightly less in company.
- **Fights still hurt alone.** On the tip, a lone bearer loses this much
  HP per fight:

  | wave | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | HP lost per fight | 5.1 | 3.3 | 20.7 | 30.1 | 29.5 |

  An ambush or a meeting the bot did not pick hurts as much as before.

### In the runs: playloop, 45 days, varied landing, seeds 9411-9416

The probe is `fprobe.js`. It records each player fight: the kind, how it
began, who stood with the bearer, what the monsters hit, and the HP lost.
The data is in `fights-panel.json.gz`. "Hit rate" is the share of monster
turns that hit the player.

| tree / arm | fights per run | HP lost per fight | hit rate | allies per fight | wave 4-5 fights |
|---|---|---|---|---|---|
| b9f1193e8 (before) | 19.2 | 5.9 | 0.16 | 4.5 | 43 |
| 390eaa055 | 8.8 | 7.5 | 0.25 | 4.1 | 8 |
| d62f27ecb | 10.7 | 14.2 | 0.28 | 3.8 | 16 |
| e1aa378bd (Haven escape) | 11.5 | 14.4 | 0.26 | 2.9 | 21 |
| b3b164196 (w6 bot reads) | 14.0 | 11.3 | 0.16 | 3.0 | 23 |
| 036923eca (after) | 11.7 | 4.3 | 0.14 | 4.1 | 9 |
| tip, first strike off | identical to the tip on 9412/9413 | | | | |
| tip, Haven rule off (8ce002014 pair) | identical on 9412/9413 | | | | |
| tip, wide first strike | 18.5 | 5.0 | 0.14 | 3.8 | 9 |
| tip, no telegraph step | 12.7 | 7.4 | 0.20 | 3.3 | 4 |
| tip, no build kit | 11.5 | 3.8 | 0.12 | 4.1 | 7 |
| tip, no party asks | 10.5 | 3.4 | 0.07 | 4.3 | 2 |

HP lost per fight by wave, before (b9f1193e8) and after (036923eca):

| wave | before: fights | before: HP per fight | after: fights | after: HP per fight |
|---|---|---|---|---|
| 1 | 27 | 6.0 | 23 | 5.8 |
| 2 | 22 | 4.1 | 16 | 0.6 |
| 3 | 23 | 7.0 | 22 | 6.5 |
| 4 | 35 | 5.3 | 9 | 1.4 |
| 5 | 8 | 10.5 | 0 | – |

By how the fight began, after (before in brackets):

| how it began | fights | HP per fight |
|---|---|---|
| caught while leaving | 30 | 4.6 (7.8) |
| the monster walked in | 17 | 5.4 (5.2) |
| held place | 11 | 0.8 (2.8) |
| contest | 11 | 3.8 (2.2) |
| first strike | 1 | 18.0 |

No player fight in these runs began as a Haven raid. A raid at Haven is
answered by the village, and its cost lands on the villagers: in section
2's panel, 166 to 226 villagers were killed by monsters in 16 runs.

### The five suspected causes, separated

1. **w6's first strike only at kinds beaten before (16f423074).** Not
   the cause. The tip bot made 2 first strikes in 6 runs. With first
   strike off, 9412 and 9413 run identically.
2. **Loom giving ground (2c56fc3a3).** Not the cause. The tip bot never
   used Loom, and the lab rows match the pre-Loom base.
3. **The Haven escape (round 7).** Not the cause. With it off, 9412 and
   9413 run identically. The 60-day world panel (section 1) also never
   changed with it.
4. **Monster choice.** This is most of it, with two parts:
   - The bot fights beside about four villagers. A monster strikes the
     nearest enemy (tbMonsterTurn, nearestEnemy), so it struck the player
     on 0.14 of its turns while allies took 9.7 HP per fight. That was
     already true before (0.16, 4.5 allies). The allies are not the bot's
     party asks: with those off, allies per fight stayed at 4.3.
   - The bot now meets fewer and lower fights. It had 11.7 fights a run
     instead of 19.2, and 9 at wave 4-5 instead of 43. Part of this comes
     from round 6. The 60-day world panel's player fights shift to lower
     waves when an encounter brings in a monster that already roams nearby
     instead of spawning a current-wave one: waves 3-4 drop from 122 to 98
     fights and waves 1-2 rise from 116 to 151 (T against E). Strangers
     are also met in the standoff now rather than fought.
   - Per wave, the HP cost of a fight is about the same as before, except
     at waves 2 and 4, where the samples are small.
   - This is the player-like choice the ask allows. Fights the bot did not
     pick still hurt: in the solo lab, 20-30 HP a fight at waves 3-5, and
     4 deaths.
5. **A defect.** None found. The fixed lab is identical fight for fight
   across the old base, round 6 and the tip with the old bot. The fight
   probe counts damage at tbDamage, so a hit that misses its target is
   counted as zero, not dropped.

The bot's telegraph step (w6, afe9bea8a, `FB_NOTELLSTEP`) is a further
contributor in the runs: without it, the bot loses 7.4 HP per fight
instead of 4.3. It is a read of the shown windup ("the counterplay is
believing it"), so it is a player's skill and not a defect.

**[needs-eyes] For Steve: whether a bearer with four villagers beside them
should still be the one the monster goes for.** Today a monster strikes
the nearest enemy, so company makes a fight much easier on the bearer.

Decided by the lead from canon (2026-12-18), not asked: a monster keeps
going for whoever its own nature and position say. Combat is the risky
choice unless the player brings a build and a party, so company making the
fight easier is intended; alone, a wave 3-5 fight still costs 20-30 HP.

## Reproduce

The probes read scratch paths (D:/owtmp/w7/...): change ROOT and the
folders to your own. Each tree is `git archive <rev> src scripts
index.html manifest.json sw.js docs` unpacked on its own.

```
ROOT=<tree> node wprobe3.js playloop <seed> 60 <out.json>                  # section 1
PL_WATCH_WIDE=1 ROOT=<tree> node patprobe.js playloop <seed> 100 <out.json> # section 2
ROOT=<tree> node fprobe.js playloop <seed> 45 <out.json>                    # section 5, runs
(cd <tree> && node scripts/fight-parity.js --arm choices --seeds 8 --cohort solo|party)  # section 5, lab
```
