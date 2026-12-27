# Famine tribute joined with lead/next 5566e632aa (w8, 2026-12-26)

The famine-tribute branch merged with the lead's tip 5566e632aa (merges 183-195).

## Conflicts and how each was settled

- src/js/game.js: kept the meal fold's closing brace, then lead/next's Iron Stomach `giftTaught` line.
- src/js/havenLife.js, the counter-offer card: it keeps both sides. The terms come first, then lead/next's "waits for an answer" line (`heardWaits`), then the branch's line on what a week of the terms leaves Haven (`havenTakeWords`).
- src/js/systemFeed.js missWeight: both kept. Tribute lines get +5. Lead/next's stopped-work line gets +4 and its worn-out-ground line +3.
- scripts/policies/playloop.js: both function blocks kept: leavesNights/debtComfort from the branch, petitionNights/appFed from lead/next. The exports are the union of the two lists.
- docs: OPEN-QUESTIONS and SURVIVAL-LEVERS are a union of both sides. The census and ONTOLOGY were regenerated, and ONTOLOGY now lists tributeWeek.
- scripts/mutants.json: lead/next's file, with the branch's 41 tribute mutants added back at the end. Two of lead/next's mutants no longer matched one place in the joined code, and both were retargeted:
  - pairs-hint-said: `if (line) this.say(line);` now occurs twice, because the meal fold added a second copy. The find text now includes the `pairStirringLine` line, so it matches one place.
  - hierarchy-short-tribute-free: its old line, `link.arrears += short;`, is gone. linkTick now hands the short week to `tributeWeekSettle`. The mutant now passes 0 for the shortfall there.
- scripts/test-hierarchy.js scene 4 (unpaid week accrues arrears) was changed on purpose, for a design change, in this commit. Lead/next's test now loads the real game. There the test village held 5,000 kcal for 10 people, so it was a starving master, and the branch's rule has it take the week off Haven's shelf rather than write it down as owed. Scene 4 now prepares a fed master and a fed Haven, checks that is what it got, and keeps both of its assertions as they were. A new scene 4b checks the starving master: it takes exactly the week, owes nothing more, and still costs trust.

## Checks on the joined tree

- test-tribute-week 109/0, test-capable-answers-week 5/0, test-titan-debt-words 9/0, test-playloop-new-cards 21/0.
- test-hierarchy 46/0, test-hidden-pairs 18/0, test-silence-answer 99/0, test-missed-lines 15/0, test-network-end 42/0, test-trust-screen 21/0, test-mutation-catalog 15/0.
- 43 mutants killed: the 41 tribute mutants and the 2 retargeted ones.
- Screen scenes k-tribute-week and k-tribute-crowded (screen-truth-check, trusted touch) pass 39/0 at 390x736 and 39/0 at 390x844. The card at 736 and the crowded morning at 844 are kept here.
- The crowded morning at 844 still has the contest toast standing over "Said overnight". This was already logged in evidence/2026-12-25/famine-tribute-16. The check that the master's answer is offered at first light passes.
