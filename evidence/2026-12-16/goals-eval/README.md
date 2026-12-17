# Goals eval, before and after the Haven-raid change (2026-12-16)

`node scripts/goals-eval.js --par 2` (goal seeds, 90 days, the eval's own
arms). before = commit 0839ff1f43 exported to a scratch root on D: (same
scripts); after = this branch with the raid change (chanceScale 0.25),
scatter, and the titan rule. Reports and gzipped runs here.

| goal | before | after |
|---|---|---|
| food-limits | NO (capable) | yes |
| food-solution-power | yes | yes |
| skills-make-or-break | yes | **NO (capable)** |
| abilities-make-or-break | NO (playloop) | **NO (capable, playloop)** |
| abilities-used | NO | NO |
| builds-gained | yes | yes |
| villagers-own-paths | NO (playloop) | **NO (capable, playloop)** |
| selfishness-by-personality | NO | NO |
| gardens-worth-it | yes | yes |
| info-both-ways | yes | yes |
| run-length | yes | yes |

Against the committed baseline (scripts/goals-baseline.json) the before root
already slips food-limits (capable) and abilities-make-or-break (playloop).
This change slips, against before: skills-make-or-break (capable),
abilities-make-or-break (capable), villagers-own-paths (capable); it mends
food-limits (capable).

Cause, the same in both: capable villages lost in the eval's plain arm went
from 7 to 13 of 16 (all famine). With every village lost in both arms,
cutting skills or abilities cannot cost more, and villagers grow less in
shorter lives. Screening seeds (61001-61016, never the goal seeds) and
ablation panels in `../haven-raids/ablation`: at chanceScale 0.25, putting
back the raider withdrawal, the scatter break or the sleeper rule alone
changes nothing (alive 1-2 of 16); at chanceScale 1, putting back both the
raiders that stayed on Haven's tile and every raider reaching the sleeper
(the Haven fights of before) gives 6 alive and 9 famine ends, against 7 and 9
before and 4 and 12 with the fixes. The capable bot fed and cleared its
ground with the fights at Haven that this change makes rare (105 raider
fights in 16 runs before; their kills leave carcasses). Steve's call: see
the report's questions.
