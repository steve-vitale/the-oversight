# The fight asks who, what and where (w6, 2026-12-25)

Base: e1e9945a43 (batch 37), then lead/next 9be8480f3e merged in. The bot runs
and the row counts below are from the first of these.

**What was wrong.** The phone's fight list stopped at the first three foes an
act could take, the first three things to say, to the first of them only, and
Blink's first three squares, all labelled "there". Over 192 prepared turns (48
late kits against one, three and five foes and an uprising of four) a target
was missing on 42 of 48 turns against five and 43 of 48 in the uprising. Lie,
Bribe and Taunt could never be pressed.

**What changed.** Every aim the engine allows can be pressed. One act is one
row and asks "which?"; one aim alone still acts at once.

| 192 turns, all 48 kits | before | after |
|---|---|---|
| turns with a target you could not press | 91 | 0 |
| uprising turns with something you could not say | 48 of 48 | 0 |

| Rows under More (390x736) | before | after | page height before | after |
|---|---|---|---|---|
| one beast | 14 | 14 | 1451 | 1451 |
| five beasts, three of yours | 27 | 18 | 2269 | 1735 |
| uprising of four | 24 | 13 | 2024 | 1346 |
| Blink | 9 | 7 | 1136 | 1016 |

More scrolls the page today and still does. The question it opens does not:
the place, the message and the way back stay on screen, and only the opened
list moves.

**Checks**
- `scripts/godpath/test-fight-every-aim.js` walks the screen's own render();
  `--control` puts the cut at three back and fails; nine mutants killed.
- `scripts/fight-aim-browser.js`, real touch, 390x736 and 390x844: 76 of 76
  in Playwright's headless shell and 76 of 76 in Edge.
  Prepared scenes. All 42 of Blink's spots named by steps are read on one
  line. North is up on the board and the map; the place scene has no up, only
  left and right, and a beast to the west is drawn left, to the east right.
- Bots: capable and competent do not read this list. The play-loop bot does.
  Six pairs (87601-87606, 90 days, playloop): every press in all 105 fights is
  the same and the whole result files are byte for byte the same. 8 of the
  105 fights had four foes or more at once. No bearer held Blink.

**What plays differently from now on.** A play-loop bot holding Blink lands on
the first named spot instead of the board's first free corner; no run here held
it. The naive bot picks from this list at random, so its fights will differ
whenever there are several foes, several to talk to, or Blink. The naive bot
isn't comparable across this change. No rule of the fight changed.

**A press that crosses over is ignored.** If the list moves while the finger is
down, the finger can come up on another answer, and the browser counts that as
a press on the second. Forced on purpose, 13 of 40 presses did an act that was
not the one pressed. Now such a press does nothing and spends nothing; a finger
that drifts a few pixels on one answer still takes it.

**Lost taps after a swipe.** The phone runs lost 12 to 17 of 20 taps made a
second after a flick. It is Playwright's headless shell, not the game: a bare
page of plain buttons loses 13 to 16 of 20 there, both by touchscreen.tap and by
a finger held 80 ms. In a full Edge the game and the bare page lost 0 of 240. If
the finger rests before it lifts, the shell loses 0 of 80, so the recipe now
does that. No lost tap spent anything. No real phone was tried.

**Merged with w14's Stare Down words (9be8480f3e).** How likely each one is to
back off is said of each foe inside the question. The answers there are read
whole; the list scrolls instead of cutting them.

**Open, for Steve.** The place scene always draws the beast ahead of you, even
when it stands south of you on the board. Left and right are true. The words
here say north and south, as the map does. Nothing about the picture was
changed.

**Not covered.** No physical phone was used, and the scenes are prepared.
