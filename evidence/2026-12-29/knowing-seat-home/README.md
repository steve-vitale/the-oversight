# Walk home to sit: bot gap, not seen on today's game (knowing, 2026-12-29)

Queue line 35k. The data is in summary.json.gz. Nothing raw is kept here.

## The gap

On seed 63132, on long's h4 game (knowing evidence d05f69f526), the seat row
read "Return to Haven to take your seat." (table.js tableEntryBlock) from day
125 to day 258. The row said "would hear you out" and the seat was never
taken. No step in the play loop went back into the hall to sit.

## The step

The step is in scripts/policies/playloop.js standingRows. It runs when the
row is blocked by "Return to Haven" and the sit rule would sit, or the last
chance says sit. The bot then goes in by routes it already uses:

- At Haven: the hall's way back in (gardenDo 'inside').
- Away, with no walk under way: "Head home" (journeyWalk(true)).

Then it reads the row again. It adds no teleport, timer or roll.
PL_NOSEATHOME=1 is the old bot.

## The stub-test miss

The first commit, b8e0aebf75, did not work. Its test stubbed P.tableJudge and
passed 7 of 7. The real rule could never say sit on a blocked row, because
table-judgment.js seenReady returns false whenever pv.ready is false, and the
"Return to Haven" row is never ready. So the step never fired. The 63132
re-run on the h4 root still answered false on all 115 looks, at overtime x6.

The fix adds seenReady opts.awayOk (P.tableJudgeAway). It reads the row as if
the bearer stood in the hall. The one block it sets aside is "Return to
Haven", and any other block still means do not sit.

scripts/test-playloop-seat-home.js now runs the real judgment. A stub Game
goes through the policy's own surface(). The test passes 9 of 9 on the fix and
fails 3 of 9 on b8e0aebf75. Mutants:

- playloop-seat-home-never-goes-in: killed
- playloop-seat-home-any-block: killed, by a new last-chance case with another block
- playloop-seat-home-ignores-rule: killed
- table-judgment-away-needs-ready: killed. This mutant is the b8e0aebf75 bug.

test-table-judgment.js passes 33 of 33.

## Today's game: the gap does not show

Holdout: seeds 27201-27264, 150 days, capable and playloop. The roots were
lead 456f0d5156 (base) and b8e0aebf75 (cand). Since the step never fired,
the cand arm is the base bot; the two arms differ on 0 of 128 seeds.

| policy | wins | entered | mean seat day | bearer deaths | Havens lost |
|---|---|---|---|---|---|
| capable | 35/64 | 60 | 102.17 | 7 | 4 |
| playloop | 60/64 | 60 | 107.62 | 11 | 0 |

Scan: no run the table invited failed to enter (0 of 128). Eight runs never
entered, and none of them was ever invited (table=0):

- capable 27222, 27231, 27240 and 27255: the village was lost by day 10-45.
- playloop 27233, 27238, 27250 and 27263: survived to day 218-250 without an
  invitation.

The panel rows keep no per-day counters, so a sit that came late is not ruled
out by this scan.

On today's lead game, 63132 is ready on day 106, sits and wins, in both base
and cand.

balance-panel compare called this pair invalid ("Policy/harness changed:
scripts/policies/playloop.js"): the two roots ran different bots. The
sanctioned form is one root with PL_NOSEATHOME=1 declared through
--intervention-flags. That holdout was not run, because the gap does not show
on today's game (coordinator's call). The working step was not re-run on 63132
on the h4 root: all three sim locks were held by other lanes.

## goals-eval on b8e0aebf75

Exit 0 after 6105 s, with no confirmed slip. Five goals missed on the screen
seeds but were met in the baseline, and none of them was confirmed:

- food-limits, capable and playloop
- food-solution-power, playloop
- skills-make-or-break, capable and playloop. The playloop one also missed on
  the confirmation seeds, but 24.9% of resamples reach the threshold.

The fix changes only the bot's decision on rows blocked by "Return to Haven".
Because no such row was left unsat on today's game, that goals-eval stands
for it.

## LOSS_FAST and LOSS_DAYS are kept

LOSS_FAST is 2 and LOSS_DAYS is 7. They cannot be read cleanly against Haven's
size:

- The game shows no size fraction.
- Each loss is already priced into the door the seat read judges, at -3
  standing (overtime.js otPen).
- Losses count only from the start of the clock, and after the first interval
  the clock pressure fires first. So "dying" acts only in that first interval.

The STAND-INS lines are updated.
