# Going back is each person's own (w14, 2026-12-26)

`src/js/ofUse.js`, on top of lead/next ed2d1634dd. It carries agent/w14-of-use (panel 1 there: no harm shown, main claim not shown) and changes who goes and when.

- Before: one person of yours in the beast's reach kept everybody, liked or not, and the question was asked afresh each round, so it flipped.
- Now: each asks whether it can reach them or anyone they care about. Said, it stands. Three things turn them round: they are attacked (a blow lands on them or is on its way to them), one of their own goes down within their reach, or you call them.
- The card asks the same function people act on, so it never offers to keep somebody who will not go, or who would run anyway (`tbVillagerWouldRun`).

Proof: `scripts/godpath/test-of-use.js`, 48 checks, `--control` fails; 18 mutants killed. Phone scene `of-use` at both heights (`going-736.png`, prepared).

Two old checks said the opposite on purpose (somebody going in, or anybody under it, keeps the rest). They now ask it of somebody the person cares about, because the rule changed.
