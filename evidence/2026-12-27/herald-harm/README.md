# The Herald stands its ground: is anybody worse off? (w14, 2026-12-27)

agent/w14-herald-join 71bf01150d against lead/next 5566e632aa. The Herald used to come after you; now it keeps its ground, does not follow, announces its blows once one has landed, and your people leave only blows somebody has learned.

## How often is it met? (existing outputs, counted before these terms)

- **The ordinary bot never fought it:** 0 of 64 runs of 120 days (`capable`, seeds 714201-714264, on an older base). Such runs cannot show harm from it.
- **The road bot, which marches on titans, fought it in 81 of 85 runs,** first between days 67 and 120 (32 runs, seeds 714401-714432; and the 53 of the giants' "before" runs, seeds 719201-719264, that had met that change). It does not stand for ordinary play.

So the harm read uses the road bot, and says nothing about a player who does not march.

**Reach gap: 0 of 64.** No ordinary-bot run reached the Herald's fight in 120 days. Those runs were on an older base and stopped at day 120; whether that bot would meet it later, or on this base, has not been measured. Until a bot that does not set out to march meets the Herald, nothing measured here says how its new manner treats such a player.

## Terms, fixed before any run

- **Seeds 91001-91016** (the lead's choice). They were used once before, in evidence/2026-11-07/sim-mirrorcap, on a much older game and another question.
- Two arms, frozen from the two commits above; road bot, 180 days, varied landings, one driver and the same read-only recorders for both.
- Lost Havens are read by `villageLost`. Tables are read when the run ends, at a win or day 180, so every unfinished run is read past day 125.
- **It does not merge on this read if any of these is clearly worse** (95%, pairs resampled 10,000 times): resident-days over each pair's shared window wholly below zero; lost Havens wholly above zero; bearers dead in Herald fights wholly above zero.
- **Unable to say** if fewer than 10 runs in either arm fought the Herald.
- Otherwise: "no harm shown in 16". Sixteen pairs can show something plainly wrong and cannot settle a rate, so that is not "no harm".
- Printed beside, deciding nothing: Tables won, Herald fights, runs in which it was slain, helpers down and rounds in its fights, and the same titan table as the other panels.
- `readhr.py` was written before any run and refuses an incomplete set.

## Read once, 16 of 16 pairs in: no harm shown in 16, and little that could have shown it

| | Before | After | Change a run, 95% |
|---|---|---|---|
| Resident-days, shared window | 30,775 | 30,915 | +8.8 [-0.9, +26.4] |
| Lost Havens | 1 | 1 | 0 |
| Bearers dead in Herald fights | 0 | 0 | 0 |
| Tables won | 15 | 15 | 0 |
| Runs that fought the Herald | 15 | 15 | |
| Helpers down in Herald fights | 0 | 0 | 0 |
| Rounds in Herald fights | 78 | 77 | |

All three terms pass, and 15 runs in each arm fought it, so the reading is "no harm shown in 16".

**How little was tested.** The road bot arrives with a large muster and the Herald is dead in 2 to
9 rounds. In 14 of the 15 fights every recorded number is the same in both arms; one (91006) took
7 rounds instead of 8. Thirteen of the 16 runs have the same fights from start to finish. So these pairs show the change does not upset
a marching run. They say almost nothing about a fight in which its warnings are needed, or about
a player who does not march (the reach gap above).

**Two runs differ outside the Herald's fight:** 91007 after it, and 91012 with no Herald fight at
all. The Herald's cue lines can be read now, and hearing one when it is near draws a random line
(`monsterCue`), which shifts later dice. That fits, but neither run was traced.

**One change to the reader, made before the result was read:** the titan counter writes no file
for a run without a titan fight (91012, both arms), and the reader would have called that run
missing. It now counts as no titan fights. That feeds only the side table.

The drift in 91007 and 91012 is a likely draw shift, untraced.

## The part the 16 could not say: met by a few (prepared fights, not a panel)

`scripts/godpath/test-herald-small-party.js`: the bearer and one or two others go up to it with a
spear and strike each turn, eight prepared fights of up to ten turns, passing on seeds 9201, 7, 42, 1234
and 5. Each claim has a control that fails when the thing is taken away, and a mutant.

- **Its words come first.** Every blow was on the board in its own words on the turn before it
  landed, and everybody hit stood on a square it had marked.
- **They are worth reading.** The bearer who steps out when told loses less in every fight and
  under a third in all, and never goes down. The one who ignores them goes down in at least half.
  With the words taken off the card the first bearer does no better than the second.
- **You can go.** Slowed by a load, or over the edge of the fight, you get away and it stays. One
  that followed would catch the laden bearer it can see, and come over the edge.

In these fights its kind is already known. On a first meeting its first blow still lands unread.

**Found on the way, older than this change:** the Herald stops four squares off and its blows reach
three at most, so somebody with a bow can shoot it and never be hit. The old data does the same.
Logged in docs/OPEN-QUESTIONS.md; nothing is changed here.
