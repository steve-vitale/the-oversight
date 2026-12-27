# Going back is each person's own (w14, 2026-12-26)

`src/js/ofUse.js`, on top of lead/next ed2d1634dd. It carries agent/w14-of-use (panel 1 there: no harm shown, main claim not shown) and changes who goes and when.

- Before: one person of yours in the beast's reach kept everybody, liked or not, and the question was asked afresh each round, so it flipped.
- Now: each asks whether it can reach them or anyone they care about. Said, it stands. Three things turn them round: they are attacked (a blow lands on them or is on its way to them), one of their own goes down within their reach, or you call them.
- The card asks the same function people act on, so it never offers to keep somebody who will not go, or who would run anyway (`tbVillagerWouldRun`).

Proof: `scripts/godpath/test-of-use.js`, 51 checks, `--control` fails; 19 mutants killed. Phone scene `of-use` at both heights (`going-736.png`, prepared).

Two old checks said the opposite on purpose (somebody going in, or anybody under it, keeps the rest). They now ask it of somebody the person cares about, because the rule changed.

## Panel 2, terms fixed before any run (2026-12-26, after the join with 5566e632aa)

The lead asked for a fresh 64 on the version joined with lead/next 5566e632aa, checking harm and the main claim in one read. Same bot, length, landings and recorders as the panel below. Seeds **719601-719664**, unused before; throwaway seeds 719591 and 719592. Arms, frozen before the first run: lead/next 5566e632aa, and this branch's join with it. Read with `readgb.py`, which refuses an incomplete set and was written before any counted result of either panel was opened. Intervals are 95%, pairs resampled 10,000 times.

It may merge when all three hold:
- resident-days over each pair's shared window not wholly below zero;
- lost Havens not clearly up (the interval not wholly above zero);
- capped stalled rounds (each fight counted for at most 10) clearly down (the interval wholly below zero).

If only the last fails: "no harm shown, main claim not shown", and the lead decides. If either of the first two fails it does not merge. Finale or Network wins falling clearly is told first. Printed beside, deciding nothing: the same list as below. Before the counted runs, the throwaway pair must show people going back; if nobody does, no panel. Nothing in the branch or in these terms changes after the first counted run.

## Panel 1b, superseded and never read (2026-12-26)

**Stopped at 30 of 64 pairs, no result opened.** Its base, ed2d1634dd, is no longer what this would merge into: 5566e632aa changed the game under both arms, so the lead asked for panel 2 above instead. Its terms are kept as they were written.

Road bot (it marches on titans; it does not stand for ordinary play), 180 days, varied landings, 64 fresh pairs, seeds 719301-719364. Arms: lead/next ed2d1634dd, and that plus this branch, frozen, one driver for both. First two throwaway seeds outside the set must show people going back; if nobody does, no panel.

**The main measure was chosen after seeing panel 1** (seeds 714401-714432, agent/w14-of-use), where a few long fights made most of the total. It is stalled rounds (runs of three or more in which nobody did anything) with each fight counted for at most 10. On panel 1 it read 272 before and 162 after, 8.5 a run before, a change of -3.4 a run with a spread of 13.2, so 64 pairs settle a change of about 3.2 a run. Panel 1's own seeds are not used again.

It may merge when all three hold:
- resident-days over each pair's shared window not wholly below zero;
- lost Havens not clearly up;
- capped stalled rounds clearly down.

If only the last fails: "no harm shown, main claim not shown", and the lead decides. Printed beside, deciding nothing: uncapped stalled rounds, fights with a stall, titan fights won by kind, helper and bearer deaths, people who went back and how many were too hurt, fights the bearer was left alone in or died in. If Finale or Network wins fall clearly, that is told first.

**The throwaway pair changed the branch before any counted run** (seeds 719391 and 719392, 2026-12-26). On the first build 159 people went back in one run, 47 of them fit and willing: they stood behind a full front line and called themselves of no use. Somebody fit and willing to go in, with a way in over the ground, now waits for room. On the same two seeds 27 people went back in 5 fights, 19 of them too hurt to go in. The arms below are frozen after that fix.
