# Screen receipt: a hostile villager's bearing on the fight card

Branch agent/w13-panic-read at af756c2a19. The browser loaded these bytes,
compared by sha256 with CRLF removed, from a disposable no-cache server
(nocache_server.py, port 8851) serving that checkout:

- src/js/party.js ad2e1055467d7e2ac02f7ee7ab7155eea48b5540a6de316c6e531070ac54a8c7
- src/js/fightChoices.js d32fa01554554254ff8c07adc46672265712646421ec4ea258d69ceca2d977e5
- src/js/playloop-fight.js df2ecbb432ed03d8ab1bf38ec1b11be5b29c8903f819a620a17ac13dbc6d43e0

## How it was driven (the limits)

- The first receipt (the pane receipt) used the Claude desktop Browser pane
  with mobile emulation at 390x736 and then 390x844. Taps were mouse clicks
  under that emulation, not trusted touch: I had not found playwright. The
  trusted-touch receipt, played to the fight's end, is the section below.
- **Prepared scene.** I started a new play-loop game with real controls:
  saved, continued, picked the starting gift and set out to Orchard ruin.
  Then a console step:
  - moved the bearer to map tile (2,2), away from Haven, so the fight uses
    the play-loop card and not Haven's classic grid;
  - called `startBetrayalCombat(vid, {aggressor:'npc'})`;
  - set the hostile to hp 35/100 with `_hpPrev` 35 (so the hit-shock input
    is 0), `_begged` and `_talked` true, and fear 0. Its temper was
    'mischievous', which reads as 'steady' rules: yield line 0.3, so the
    bearing words are "close to giving up" below 0.4.

## What the card showed

| | 390x736 | 390x844 |
|---|---|---|
| Line | "They watch you, close to giving up." | same |
| Foe chip | "1 pace · looks staggering" | same |
| `.pl-fc-bar` health bars | 0 | 0 |
| scrollHeight | 736 (no scroll) | 844 (no scroll) |
| All choices on screen | yes | yes: Strike, Into cover, Back off, Hold still, Run, More choices (7) |
| Page errors | none | none |

At 844 I tapped Hold still. The hostile took its turn and hit for 8 (Health
90% to 82%). It did not yield: hp 0.35 is above its 0.3 yield line. The card
still read "close to giving up", which matches the read. See
844-after-hold-still.jpg.

The 844 frames still show "You escaped. Full encounter report in Messages."
That is the last-message line left over from the failed 736 pilot below. It
is not part of this fight. After the hostile's turn, the line was replaced
with the turn's own text.

## Failed pilot (kept)

At 736, after the card was captured, I meant to tap Hold still. I used a
coordinate in the wrong frame, and the tap hit "Run with what you carry".
The bearer escaped and the fight ended. The 844 run repeated the same
preparation from that state.

## Trusted touch, through to the fight's end (touch-r1.js)

The lead pointed to the Playwright on this machine. touch-r1.js redoes the
scene in headless Chromium at 390x736 and 390x844 (isMobile, hasTouch, no
service worker, seed 4242). Every game input is `page.touchscreen.tap` at the
centre of the control, and a tap is refused if the control is off screen or
covered. Every recorded pointerdown is `pointerType touch` and `isTrusted`.
The served party.js, fightChoices.js and playloop-fight.js match the
checkout, with the same hashes as above.

**Prepared scene (Game API, labelled).** A new village and the bearer
departed, with the play loop on and the game saved. Then, by touch: reload,
Continue, the sheet, and setting out on the dawn's first plan. Then the
bearer is moved to tile (2,2), and `startBetrayalCombat` runs for the first
other roster villager. The hostile is set to hp 35/100, `_hpPrev` 35, fear 0,
`_begged`/`_talked` true. That villager's temper is 'prickly', so its yield
line is 0.3. The hostile acts first (it is the aggressor), so the first frame
already shows its swing, and Health reads 89%.

What happened at both heights (the same each time):
1. Card: "They watch you, close to giving up." with the chip "1 pace · looks
   staggering". There are 0 bars, scrollHeight equals the viewport, and all six
   controls are on screen.
2. Hold still (touch). The hostile's turn: "hands are shaking so hard the
   blow lands sideways. It still lands." It hits for 11. It does not yield
   (0.35 is above its 0.3 line). The card's words are unchanged.
3. Strike them (touch), then Stay here (touch). The hostile drops to 20/100.
   On its turn it is under its line, losing, and not frightened, so it yields:
   "drops to their knees. 'I yield. I YIELD. Please.'" The fight is over, and
   the place card returns with the yield narration.

Files: touch-receipt-736.json and touch-receipt-844.json (with the trace,
said lines, taps, touches and hashes), plus touch-01/02/03-*-{736,844}.png.

**Failed touch pilots (kept):**
- touch-pilot1-736.failed.json: the bearer was still in Haven's sector at
  (4,5), so `fightInPlace` was false and no card was drawn. The fix was to
  move the bearer to (2,2), as in the pane run.
- touch-pilot2-736.failed.json: after Strike, the recipe waited for a Hold
  still control. That control is replaced by "Stay here" once you have acted,
  so the recipe timed out. The fix is to end the turn with whichever end
  control is shown.

## Files

- 736-close-to-giving-up.jpg sha256 3368e9d94727507f7765b8e9828d664728d333ba6c583520563c3735ae8c6bd0
- 844-close-to-giving-up.jpg sha256 f2e3be007ec1bc4bc84454ecec9f997b5475af2168c840b098bb740b01a2738e
- 844-after-hold-still.jpg sha256 1adc0e52f14c10b8c20735a57612ce707068b0a6ed2cbf0bc1194d515bb8cd50

## r2, after the join with w15's giving up (2026-12-27)

The panic read and w15's per-person giving up are now one rule (party.js
tbNerve and tbBroken). A person has had enough when their wounds, what they
saw, and being frightened pass their nerve. Where they stand then decides
what they do:
- held, or hemmed in beside you: they kneel;
- beside you with open ground: they run;
- nobody near them: they are gone.

This changes what the r1 scene shows. r1's hostile, struck to 20, now turns
and runs instead of kneeling. Seen at both heights, with trusted touch, served
bytes equal to disk:
- The card reads "close to giving up" while they are short of their nerve.
  Hold still: they hit you (6 or 11).
- Strike, down to 15-20: "turns and runs for it, both hands out in front of
  them" (`touch-r2-03-runs-736.png`).
- The recipe then chases and strikes, and the fight ends with them dead. The
  recipe chose that; a player could let them go.

The pilots `touch-r2-pilot-*.failed.json` are the r1 recipe run on the joined
code. It waited for a fresh turn after closing in had spent every step, and
it never came. That was the recipe's fault, not the game's: the screen showed
"Your turn". touch-r2.js strikes after closing in when the blow is in reach,
and ends a turn that has no steps left.

On the same code, the close-reaction recipe passes at both heights. So does
w15's screen-truth scene each-gives-up (one kneels, one runs, the fight goes
on), 5/5 at 736 and at 844.
