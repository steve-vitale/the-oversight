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

## New figures

Pending the queue line for the fixed arm on the same 64 seeds (old-arm-*.json beside
them).
