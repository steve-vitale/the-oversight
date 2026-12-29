# skills-make-or-break: why the slip, and the skills arm fixed (2026-12-29, lane long)

The coordinator asked why removing skills costs playloop so little, and whether the
skills arm still removes what the goal says once villagers learn from their deeds
(C32). The threshold did not move.

## SIM-QUEUE line 20: 64 confirmation seeds, playloop, the arm as it was

Root agent/goal-long ffc0821301; `goals-eval.js --goal skills-make-or-break --policies playloop --seeds 50101-50164 --par 6 --no-confirm` (job.sh).
C31 and C32 were taken out by SIM_MUTANT (m-noc31.json, kept out of the repo for size: D:/owtmp/goal/long-out/h5/; whole abilities.json and foodPower.js and
the Field Medicine hunk at 36b15bba7c^; m-noc32.json: no deedPractice).

| arm | residentDaysLoss | Cut | Old | wonNone / wonCut | lostNone / lostCut | lostMore |
|---|---|---|---|---|---|---|
| tip | 0.022 | 0.001 | -0.052 | 53 / 49 | 2 / 2 | 0 |
| without C31 | 0.019 | 0.001 | -0.040 | 51 / 49 | 2 / 2 | 0 |
| without C32 | 0.006 | 0.028 | 0.002 | 49 / 49 | 2 / 2 | 0 |

The pass mark is 0.1, or lostMore of 3 or more. Taking out either C31 or C32 does not
bring the goal back, so they are not its cause. The field lane's tree, which has neither
commit, misses it on screen too (0.012, lostMore 0). The confirmation baseline is the
2026-12-18 game 3766f83883, where playloop lost 51 of 64 Havens in the none arm. Today
it loses 2.

Mechanism (tip runs): removing skills does cost people. Human deaths go from 120 to 201
(19 sickness and 16 thirst, which the none arm never has), and wins from 53 to 49. That is
about one more villager death per run (1.09 to 2.03). Haven grows from 12 to about 25
through joiners in both arms, and mean residents a sampled day are the same (17.35 none,
17.42 skills). The extra death is lost in the joining, and almost no Haven falls in either
arm, so lostMore cannot fire.

## What the arm left (leak.js, development seeds 63101-63104, 90 days)

Four runs per arm were started side by side and their appends to leak.jsonl clobbered
each other, so leak.jsonl keeps only two whole records (63103 none, 63104 skills) and
three fragments. In 63104 skills:
- the bearer ended with 36 Codex skills (state.codex.skills is never cleared) and drew
  96 weather_sense unlocks, 17 treat_wound and others from them;
- villagers: 0 deepens, 0 skill evolutions and about 100 yes-answers from npcKnowsSkill
  (none arm 63103: about 57,000), from skills learned during the day.

So the arm never removed the bearer's human skills. The C32 side leaked little.

## The fix (scripts/goals-probe.js)

The skills arm now also clears codex.skills, the bearer's skillEvolutions,
npcSkillLv/Xp/Evo and knowsSnare/knowsPit. skillsArmReads(G) makes learnSkill and
npcLearnSkill no-ops, and makes knowledgeSkillsOf, npcKnowsSkill and villagerKnowsSnare
answer no. The probe records skillDays.

scripts/test-goals-skills-arm.js passes 8/8. With the old probe swapped in it fails 6
(control-old-arm.txt): 23 Codex skills, 7 villager skills, 2 deepens. Mutants
instruments-goals-skills-arm-keeps-codex and instruments-goals-skills-arm-villagers-learn
are both killed.

## New figures: the fixed arm, old and new side by side

Same 64 confirmation seeds, par 6. Tip: agent/goal-long 6a2b469ced (line 21, job-new.sh).
Base: 9866ae3414 (lead/original-game, without this branch) with the fixed goals-probe.js
of 6a2b469ced copied in (line 22, job-base.sh). The base's own probe is byte-equal to the
tip's before the fix, so only the arm differs. The base is a newer merge than this
branch's own base: it also carries field r11 (C18-C22 and the playloop glaze fix). At the
tip, all 64 capable none runs are identical under the old and the fixed arm, so only the
stripped side moved.

| policy | tree / arm | residentDaysLoss | Cut | wonNone / wonCut | lostNone / lostCut | lostMore | met |
|---|---|---|---|---|---|---|---|
| playloop | tip, old arm | 0.022 | 0.001 | 53 / 49 | 2 / 2 | 0 | no |
| playloop | tip, fixed arm | 0.031 | 0.019 | 53 / 49 | 2 / 5 | 3 | **yes** |
| playloop | base, fixed arm | 0.017 | 0.021 | 53 / 41 | 2 / 3 | 1 | no |
| capable | tip, old arm (line 14 confirm) | 0.046 | 0.040 | 15 / 10 | 8 / 11 | 3 | yes |
| capable | tip, fixed arm | -0.023 | -0.026 | 15 / 13 | 8 / 8 | 0 | no |
| capable | base, fixed arm | 0.025 | 0.032 | 12 / 12 | 5 / 10 | 5 | **yes** |

Each tree meets the goal for one policy and misses it for the other.

### Why capable flips: the early-famine lottery

Every capable Haven lost, in both trees and both arms, is lost to famine. Most fall on
days 6-20, before the bearer's skills can have mattered:

| tree / arm | lost by day 20 | lost after day 20 |
|---|---|---|
| tip none | 7 (50102, 50104, 50113, 50133, 50137, 50151, 50157) | 1 (50143 at day 90) |
| tip skills | 5 (50102, 50118, 50133, 50151, 50157) | 3 (50129, 50132, 50143) |
| base none | 5 (50102, 50104, 50151, 50157, 50159) | 0 |
| base skills | 7 (50104, 50112, 50131, 50132, 50137, 50151, 50157) | 3 (50133, 50143, 50155) |

The late losses, where skills have had time to count, go the goal's way in both trees: the
stripped arm loses 2 more at the tip (3 against 1) and 3 more on the base (3 against 0).
The early famines swing lostMore: -2 at the tip, +2 on the base. Which seeds scatter in
the first three weeks shifts with any small change: 50104, 50113 and 50137 scatter in tip
none (days 8-17) but live in the tip's stripped twin, and in the old-arm run too. So
capable's verdict rests on 2-3 coin flips out of 64, over 14-18 windowed pairs. Its
residentDaysLoss is small in both trees (0.025 base, -0.023 tip). The tip's none arm
loses 2 more early Havens than the base's (7 against 5), but field r11 also differs and
2 in 64 is inside the binomial spread (about 2.3), so this shows no branch effect.

### Why playloop meets it at the tip

Haven grows by joining from 12 to about 25 people in both arms. Removing skills costs
about one more villager death per run (old arm: 1.09 against 2.03), lost in the joining,
so residentDaysLoss stays small in every reading. lostMore decides the verdict. With the
bearer's Codex skills removed too, the tip's stripped playloop Havens fall at days 68-123
(5 against 2). On the base, 2 of the 3 stripped losses are early famines (days 7 and 10),
and wins drop from 53 to 41 without counting toward this goal.
