# Larger text reaches every main screen (w9 2026-12-26) [needs-eyes]

Branch agent/w9-large-text, on lead/next 6c239a38d5. Built as proposed and accepted by the lead.

## What was broken

The larger-text setting (feel.js `setLargeText`, the `body.large-text` class) had CSS only for the classic story box and sheets (main.css `.ord-narration`, `.sheet`). playloop.css had no rule for it. A survey on 1125135540 measured about 3,670 visible text elements on every play-loop screen and four classic ones, at 390x736 and 390x844, with the setting off and on: 0 grew.

## The fix

- Every play-loop size (playloop.css, and the fight's and contest's own style blocks) is written as its px times `--plk` (body text, rows, pills), or times `--plkh` for headings of 24px and up. 139 declarations, mechanically.
- Off, both are 1, so nothing moves.
- `body.large-text { --plk: 1.2; --plkh: 1.1; }`. 1.2 is the most the dawn and the fight can take with every choice still on one phone screen, once their scene gives way.

What gives way with the setting on (nothing is dropped):

| Screen | Gives way |
|---|---|
| Place | At 736 the scene art is 140px instead of 190px. With the news folded for room, the message gives up one more line (a tap opens it whole). At 844 the place needed nothing. |
| Dawn | The route map shrinks to as little as 56px (with and without the broadcast strip). |
| Field fight | A move's reason may take a fourth line instead of being cut at three. |
| Fire, pack, body sheet, night | Nothing: their lists already scroll inside themselves. |

The classic screens are not changed. They already scroll at the normal size, and their sheets were reached before.

## Proof

`scripts/screen-truth/l-large-text.js` plays eight scenes with the setting on (`lt-k-home-around`, `lt-w-dawn-pick`, `lt-ask-party`, `lt-b1-missed`, `lt-evening-beat-drawn`, `lt-f-craft-odds`, `lt-r-bodies`, `lt-stand-or-run`). Between them they cover place, dawn, dawn with the broadcast, field fight and its More choices, evening at Haven, the fire and its opened panels, pack, body sheet and night.

At every picture of a play-loop screen it checks:

- the text grew: each element is measured with the setting off and on, and at least 90% grew by 8% or more;
- one phone screen;
- every choice is on the screen and hit by a touch at its centre, or sits in a list that scrolls inside itself, on the screen and at least 100px tall;
- no text is cut off by its box (designed ellipses excepted) or by the scene it sits on;
- no text lies on other text (only what shows: each box is cut to the boxes around it that hide or scroll).

Results: see the hand-off for the exact-commit counts.

Before the give-ways, with only the scale, the first run at 736 failed 14 checks:

- dawn and place ran 9 to 47px over, pushing "Stay and tend Haven", "More here" and "Head home" off the screen;
- a fight ask's reason was cut at three lines;
- at 844, a beast's pill lay over the top pills.

Mutants (`--par 1`), one per rule:
- `large-text-reaches-nothing`: drops the scale; lt-r-bodies sees nothing grow.
- `large-text-short-place-scene-keeps-height`: the 190px scene at 736; lt-r-bodies at 736 sees the place run over.
- `large-text-folded-news-message-keeps-lines`: lt-w-dawn-pick at 736 sees the place run over.
- `large-text-dawn-map-keeps-height` and `large-text-plain-dawn-map-keeps-height`: lt-stand-or-run at 736 sees the dawn run over.
- `large-text-fight-reason-cut-at-three`: lt-ask-party sees a reason cut.

Rules I tried and took out again because no scene needed them (their mutants survived): a smaller place scene at 844, a smaller scene under the news, a full-width beast pill, and wrapping the pills (proposed, but at 1.2 each pill's own text wraps inside it and nothing is cut).

ask-party-2-open, which the survey on 1125135540 measured over the screen at the normal size, fits on 6c239a38d5. It was a real fault, fixed since by w6's 98f1dc22fa ("More choices in a fight stays on one screen").

## Pictures (390x736, setting on)

- `before-place-736.png`: on 1125135540. The setting changed nothing, so with it on the place looks exactly like this.
- `after-place-736.png`: the same place with the setting on. A beast, the news folded for room, the sense line, two moves, Go on, More here and Head home are all on the screen.
- `after-fight-736.png`: a fight with a blow coming. Its asks and moves are whole.
- `after-dawn-736.png`: the dawn with three people's lines. The route map has given way, and Set out and Stay and tend Haven are on the screen.
