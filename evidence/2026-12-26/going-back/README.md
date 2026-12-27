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

## Panel 2, read once (64 of 64 pairs, 2026-12-27): no harm shown, main claim not shown

| | Before | After | Change a run, 95% |
|---|---|---|---|
| **Resident-days, shared window** | 109,056 | 112,787 | +58.3 [-18.2, +133.9], holds |
| **Lost Havens** | 6 | 5 | -0.02 [-0.08, +0.03], holds |
| **Stalled rounds, each fight capped at 10** | 497 | 286 | -3.3 [-8.2, +0.8], **not shown** |
| Stalled rounds, uncapped | 4,637 | 2,408 | -34.8 [-100.7, +27.5] |
| Fights with a stall | 64 | 47 | -0.27 [-0.77, +0.17] |
| Tables won | 55 | 54 | -0.02 [-0.12, +0.09] |
| Bearers dead in a fight | 47 | 40 | -0.11 [-0.45, +0.27] |
| Helpers down in fights | 854 | 711 | -2.2 [-6.0, +1.4] |
| People who went back | 0 | 1,562 | of them 1,342 too hurt to go in |
| Fights in which people went back and the bearer then stood alone | cannot be counted | 7 | 2 of them with the bearer dead |

- Neither win count fell clearly: Finales slain in 55 and then 58 runs, the Network in 5 and then 7.
- Both harm terms hold. The third does not: stalls fell by about two fifths in all, but not
  evenly enough over the runs to call it shown. By the terms the lead decides.
- **Decided by the lead (an agent decision, 2026-12-27): it merges on "no harm shown". That
  fights stall less is not shown, and no later note should say it was.**
- `scripts/lib/stood-alone.js` counts the bearer standing alone in either arm, whatever took the
  others, for the next measure.
- **Left alone:** in 7 of 3,710 fights people went back and the bearer then stood alone for 2 to 63
  rounds; in 2 of them (719615, 719639) the bearer died. The recorder counts only fights in
  which somebody went back, so "before" is 0 by how it is counted, not because nobody
  stood alone there. It says how often this happens, not that it is more than it was. Bearers dead in all
  fights are 47 and 40.
- One change to the reader before the result was read: a run with no titan fight writes no titan
  count file (5 before, 2 after; all had finished), and now counts as none. Only the
  titan table uses it.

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
