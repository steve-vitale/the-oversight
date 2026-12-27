# Screen receipt: a hostile villager's bearing on the fight card

Branch agent/w13-panic-read at af756c2a19. The browser loaded these bytes,
compared by sha256 with CRLF removed, from a disposable no-cache server
(nocache_server.py, port 8851) serving that checkout:

- src/js/party.js ad2e1055467d7e2ac02f7ee7ab7155eea48b5540a6de316c6e531070ac54a8c7
- src/js/fightChoices.js d32fa01554554254ff8c07adc46672265712646421ec4ea258d69ceca2d977e5
- src/js/playloop-fight.js df2ecbb432ed03d8ab1bf38ec1b11be5b29c8903f819a620a17ac13dbc6d43e0

## How it was driven (the limits)

- The browser was the Claude desktop Browser pane with mobile emulation at
  390x736 and then 390x844. Taps were mouse clicks under that emulation, not
  trusted CDP touch: no playwright package was found on this machine. This
  receipt shows only the card's words and layout. It is not a mobile
  playability proof (docs/MOBILE-PLAYTEST.md).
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

## Files

- 736-close-to-giving-up.jpg sha256 3368e9d94727507f7765b8e9828d664728d333ba6c583520563c3735ae8c6bd0
- 844-close-to-giving-up.jpg sha256 f2e3be007ec1bc4bc84454ecec9f997b5475af2168c840b098bb740b01a2738e
- 844-after-hold-still.jpg sha256 1adc0e52f14c10b8c20735a57612ce707068b0a6ed2cbf0bc1194d515bb8cd50
