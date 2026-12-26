# What the codex teaches about three beasts works in the fight (w15, 2026-12-26)

Agent decisions under the lead's order, not Steve's words. The codex told players
how to beat the Eater, the Algorithm and the Timeslot's Daytime Slot, and the fight
did not do it.

## Terms of the 16, committed before the first run

- Base: agent/w15-loop-orders adc5e609a3. Arm: 98f9a01845 (the taught answers, and the
  Eater's words brought into line). The same bots, harness and probe in both.
- Bots capable and playloop, seeds 87417-87432, 120 days, varied landing: 64 runs.
  The seeds appear in no committed terms or evidence on lead/next or on the 60
  newest agent branches.
- Read once, when all 64 are there (the reader refuses before that).
- Fails if, for either bot, the paired 95% interval of answers minus base is wholly
  below zero for resident-days, or wholly above zero for lost Havens.
- For information only, no verdict: every fight with one of the three, how it ended
  and whether its answer was known; and for every wide beast, how often it was met
  alone and whether the bearer could have got clear.
- Watcher, reader and runner, by sha1: hookw.js d78aad5868, read16.js 34291c5737,
  a16.sh 353a887e13. The watcher changes nothing: one 70-day run gave the same
  output with it and without it.

What the 16 can and can't say: these beasts are few (in 16 other runs, 6 Eaters, 9
Algorithms, 3 Timeslots), so it can catch harm to a whole game and can't measure a
beast. The prepared fights below carry that.

## Result of the 16: passes

All 64 runs finished and were read once. Answers minus base, paired 95% interval:

| | capable | playloop |
|---|---|---|
| resident-days a run | 1158 to 1135: -23 [-70, +24] | 1076 to 1076: 0 [-25, +24] |
| lost Havens | 0 to 1 of 16: +0.06 [-0.07, +0.20] | none in either |
| deaths a run | 1.44 to 1.31: -0.13 [-0.39, +0.14] | 3.56 to 3.56: 0 [-0.39, +0.39] |
| hungry person-days a run | 110 to 104: -6 [-17, +5] | 185 to 188: +4 [-6, +14] |
| runs won | 3 to 4 of 16 | 15 to 15 of 16 |

No interval lies wholly on the bad side, so it passes. That is not proof of no harm: for
capable a loss of up to 70 resident-days in 1,158 fits these runs, and its one lost Haven
is in the arm.

The three beasts, for information. "Beast dead" leaves out the fights it ran from: most ended with it gone, not killed.

| | Arm | Fights | Runs | Answer known | Beast dead | Bearer dead |
|---|---|---|---|---|---|---|
| Eater | base | 15 | 12 | 1 | 3 | 1 |
| Eater | answers | 14 | 12 | 1 | 2 | 1 |
| Algorithm | base | 20 | 14 | 7 | 6 | 0 |
| Algorithm | answers | 21 | 15 | 7 | 6 | 0 |
| Timeslot | base | 12 | 10 | 2 | 5 | 0 |
| Timeslot | answers | 11 | 9 | 0 | 5 | 0 |

Too few to rate a beast. The harder Algorithm of the prepared fights does not show here.
A wide beast was met alone once in 388 such fights in the base and once in 381 in the arm,
and on no turn of that fight could the bearer get clear. Two bots with a party say little
about somebody who walks alone. The reader's full output is result-16.txt.gz.

## Prepared fights

40 fights in each cell, 100 health, hide armour, a machete; "friends" is two armed
villagers. Before is the base; after is this branch.

| Beast | What the bearer does | Alone: before, after | With friends: before, after |
|---|---|---|---|
| Algorithm | strikes every turn | 10%, 5% | 70%, 23% |
| Algorithm | changes between blade and bow | 10%, 5% | 68%, 55% |
| Algorithm | takes the hit when it is offered | 10%, 3% | 70%, 18% |
| Eater | never uses the answer | 53%, 53% | 75%, 75% |
| Timeslot | sits out the Daytime Slot | 98%, 100% | 100%, 100% |

**The Algorithm is harder now for somebody who repeats themselves: with friends, 70%
won became 23%. Changing what you do brings back 55%.** It used to forget your last
move, so repeating cost nothing. Taking the hit does hide your next two turns, as the
codex says, and costs more health than that saves.

The Eater, by how many bad meals the bearer holds (it never offers the choice to
somebody who hasn't learned it):

| Bad meals | Alone | With friends |
|---|---|---|
| 0 | 53% | 75% |
| 1 | 55% | 93% |
| 2 | 55% | 95% |
| 3 | 65% | 100% |
| 4 | 68% | 100% |
| 5 | 83% | 100% |

**A first Eater is met without the answer almost every time.** In 16 runs all 6 Eaters
were met with no bad food in the pack, and 5 of the 6 by somebody who didn't know. The
answer comes from killing one or from a villager who knows; bad food is swept out of
the pack as it spoils. The bots don't look for the answer or keep bad food, so a
careful player may do better; that is not measured.

It never grows from eating: a meal must hold 1,000 kcal for that and no square does (a
whole board holds 1,250 / 3,350 / 5,710 at the low, middle and high tenth). The rule is
unchanged; the words no longer say it grows.

## Old harness tests

Ten old harness tests fail with and without the harness loading tracks.js. They are on
no list, are untraced, and nothing here changes them: break-combat6,
break-monsters-20261010, break-monsters-r2, r2-counters, monsters4-counters,
monsters4-flip, monsters5-wavekills, combat-break8, r3-deadcode, turtle-breakit.

## On a phone (390x736, prepared scenes)

- eater-poison-736.png: the choice leads the card, names the food and says how many.
- algorithm-expects-736.png: what it expects of you is pinned above the choices, on the
  fight card and on the classic grid. Found by looking: it was said only in a line that
  the phone covers with the warning of its blow. That pin came after the arm the 16 runs
  on; it shows a line and changes no fight.
- With "More choices" open the card runs 80 to 170 pixels past the screen when five or
  more are folded. That is the fight card's own list, not these beasts; reported.
