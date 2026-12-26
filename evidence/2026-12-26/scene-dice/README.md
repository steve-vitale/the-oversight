# The phone scenes' dice

`scripts/screen-truth-check.js` seeds Math.random so a scene plays the same run each time.
The music's tick drew from that one stream, as often as the machine let it. So on a busy
machine the same commit gave another run part way through, and scenes failed by chance.

Now `runDice` keeps the run's dice for the run. Whatever a repeating timer or a drawn frame
wakes, and whatever that sets for later, draws from a stream of its own. A beast's turn set
for later by the game is the run's and still draws from it.

Nothing in `src/` changed. In real play Math.random isn't seeded, and the game's own seeded
world building runs start to finish without giving the music a turn.

## Proof, at 390x736 with other work running

Each scene run on its own, ten times, against `3cc81c931e` with the change:

| scene | same cast | same first ten draws | same number of draws, and same last one | result |
|---|---|---|---|---|
| b3-gone-and-word | 10 of 10 | 10 of 10 | 10 of 10 (98,526) | passes 10 of 10 |
| ask-party | 10 of 10 | 10 of 10 | 10 of 10 (96,080) | passes 10 of 10 |
| crew-left | 10 of 10 | 10 of 10 | 10 of 10 (75) | fails 10 of 10, the same way |
| fight-aim-browser | 10 of 10 | 10 of 10 | not kept | passes 10 of 10 |

Before the change, eight runs each: the cast and the first ten draws matched as well, but
the last draw came out three different ways in b3-gone-and-word and seven in crew-left,
which passed 6 of 8. The runs parted after the opening, not at it.

## What draws on a timer

Over all the scenes: 4,024 draws. The music's tick made 2,055 of them. The rest, 1,969, are
the flicker drawn on each frame when something alien shows itself, in four scenes. No rule
of the game draws from a repeating timer or a frame.

Left on the run's dice: sound effects that play on an event, since they come at the same
place each time. The first one fills two seconds of noise at the sound card's own rate, so
every page is now asked for one rate, 48,000. That is this machine's own, so runs here are
unchanged. Not tried on a machine with another.

`test-scene-dice.js` holds the rule, with the old single stream as its control. Mutants:
`scene-dice-shared-with-timers`, `scene-dice-later-from-a-timer`.

## Scenes that now fail every time

All the scenes once at 390x736: 732 checks pass, 8 fail, in three scenes. Left failing.
The fixed dice give every scene a new run, so these are cases the old run didn't reach.

- **crew-left**: it presses "Strike first", and on this run the beast has seen you, so the
  row reads "Fight". The scene's own fault.
- **n-news-fold**: the place's page runs past the screen, 768 on 736 and 905 on 844, and
  "Work the ground" is cut by the end of its list. It reads like a real layout fault. On the
  old dice it passed three of three.
- **r-bodies**: the place doesn't say who lies there. The scene picks a resident whose name
  you don't know yet. Not traced further. On the old dice it failed too, three of three,
  for a page 797 tall on 736.

## The other browser scripts

contest-place, fight-label, garden-build, network-heart, party-orders, phone-fixes, and the
shared kit behind world-truth and phone-attacker (`scripts/lib/phone-touch.js`) use `runDice`
too. Three runs each of the six and two of the last two, old dice beside new:

- **fight-label, network-heart, phone-fixes, phone-attacker** pass every time, as before.
- **party-orders** failed one check in both old runs, on both phones and then on one. It
  passes three of three.
- **garden-build** failed every run, old and new: Step outside is now under Around Haven, and
  the script never opened that line. It does now. 26 of 26, twice; it used to stop at 12.
- **contest-place** failed on old and new. In pit, gauntlet and watch the run's first grave,
  breach or death on air opened its own card after the contest, so the player wasn't back
  where they were. Those three are now prepared as already met, and the check is as it was.
  The three scenes pass 140 of 140, twice. The other scenes passed with the first two met.
- **world-truth** fails every time in one scene, on old dice and new, and is left failing.
  With someone of yours bleeding badly, the fight card says only "is bleeding", and doesn't
  offer to hold the wound up front. It hasn't been traced to the card or to the scene.
- **world-truth, one run of two**: the gear scenes ran 5 and 6 px past the 844 screen. The
  dice were the same in both runs, so it is timing. Not found.

`scripts/blind-play.js` keeps its own dice. Its clock is a paused fake one, which holds the
timers, but the music also reads the sound card's clock. Not looked at.
