# A crowded place folds the news, not the beast (w9 2026-12-26) [needs-eyes]

Branch agent/w9-cards-share, on lead/next cc6125c8fc (which already has the fight loop, 5182ed001b).

## What ran over

r-bodies failed "one phone screen". Three cards can land on the same ground: the dead resident (the risk line "Vera found dead here" and "Vera lies here, today."), the new camp's smoke (the news card), and a beast with its moves and the way home. Text length varies with what is drawn.

Measured on cc6125c8fc, px from the top at 390x736:

| Part | Height |
|---|---|
| Scene | 150 |
| Route bar | 23 |
| Title and risk line | 86 |
| Message, two lines | 46 |
| "Vera lies here, today." | 17 |
| News card | 160, or 180 with the longest first sight |
| The beast's two moves plus Head home | 172 |
| Foot | 44 |

Total page height on that commit:

| Case | 736 | 844 |
|---|---|---|
| Body and news, no beast | 740 | 855 |
| With a beast | 797 | 912 |
| With a beast and the longest news | 817 | 954 |

My earlier news fold acts only when "More here" is open, so it did nothing on arrival.

## What folds

The news card. It is the one card here that is not urgent:

- The beast, its moves and the way out are the next decision.
- The body is said in one 17px line.
- The news folds to a heading that still says whose smoke it is and how many people, so it costs 36px.

It is measured, not a rule about which cards share the place:

- The place is drawn whole first.
- Only if the page runs past the phone screen does the news fold (wire: `ui.newsSqueeze`). So a lone news card, or one that fits, is still read whole on arrival (n-news-fold still passes).
- Folded unread, its words are marked cut (`playCut`), so they stay unread for the night's "You may have missed" until opened.
- One tap on the heading opens the news, which counts it as read (`playShow` 'opened'). If the opened card would still run the page over, it gives back exactly that much, scrolls inside itself and says "more below", as the place's message line does.
- A second tap folds it again.

Nothing is cut. Every fact is on the screen or one tap away. The beast's moves and Head home stay on the screen in every case.

## Proof

`scripts/screen-truth/r-bodies-crowd.js` runs at 390x736 and 390x844. The set-up:

- a resident dead on the day's first ground, told of at the fire (PREPARED);
- the game's own first-sight line, when the walk did not see a camp (PREPARED);
- a beast on the place that has not seen the bearer, when none came (PREPARED). The scene asserts that the beast is shown.

It plays two rounds, "crowd" and "longest" (the longest first sight the camp voices can say), and checks:

- one phone screen;
- the beast is shown, and its moves lead and are hit by touch at their centres;
- Head home is hit by touch;
- who lies here is said;
- the news is either whole because it fits, or folded to a heading naming whose smoke and how many;
- opened, the news is whole, the page still fits, it says "more below" if it scrolls, and the moves and Head home are still reached;
- a second tap folds it again;
- the longest news must fold, at both sizes.

| Run | 736 | 844 |
|---|---|---|
| Fix: r-bodies-crowd, r-bodies and n-news-fold | 108 passed, 0 failed | 108 passed, 0 failed |
| Control: r-bodies-crowd and r-bodies on cc6125c8fc | 33 passed, 6 failed | 33 passed, 6 failed |

On the control, the page is 797 and 817 at 736, and 912 and 954 at 844. Head home is pushed off the screen at 844 with the longest news. r-bodies itself is at 740 at 736.

Mutants (`--par 1`), 3 of 3 killed:
- crowded-place-news-never-folds
- crowded-place-opened-news-runs-over
- crowded-place-opened-news-more-unsaid

## Pictures (390x736, longest round)

- `before-736.png`: on cc6125c8fc. The full news card pushes Head home past the screen's edge.
- `after-736.png`: the news is its heading; the beast's moves and Head home are on the screen.
- `after-736-opened.png`: one tap opened it. It scrolls inside itself and says "more below"; the moves and Head home stay on the screen.

The beast differs between runs (the scene's world draws its own): a toad in one pilot, a boulder in these pictures. The checks hold for either.

## Room back: the news opens again by itself

Folded for room, the news no longer stays folded once the room returns (the beast leaves, or a shorter line takes the message's place). After each render, wire measures the slack between the page's rows and the screen's end, and the full card's height in place (a temporary paragraph, removed at once). If the whole card fits, `ui.newsSqueeze` clears and the place re-renders with it whole. r-bodies-crowd ends with a "room back" step: the beast removed, a short first sight, and the news must be whole. Mutant `crowded-place-news-stays-folded`.

## On w6's pinned dice (lead/next 293738afa5, merged as 7d39700896)

The dice give this walk a first gift (green_whisper), and its sense line ("The green here leans toward you. None of it means harm.") changed four things:

1. **Who lies here went unsaid.** The body line was drawn only when no sense line was. That was the r-bodies failure on w6's run, not only the unknown name. The body line now stands beside the sense line. Mutant `body-line-behind-gift-sense`.
2. **The unknown dead are said by looks.** `bodiesHere()` now carries `looks` (`personDescriptor`, as `displayName` uses for anyone whose name is not known; none for ashes). The line reads "A person, maybe 20s, lies here, today." in place of "Someone you don't recognize lies here". Mutant `body-unknown-said-by-nobody`.
3. **The body line was cut to one line.** It inherited the lesson line's one-line clamp, and looks run long. It is now read whole. r-bodies and r-bodies-crowd check it is not cut. Mutant `body-line-cut-to-one-line`.
4. **The stay was cut under "More here".** With the list opened under the folded news, a squirrel's two moves, the sense line and the message left "Work the ground" 14px past the list's edge at 736 and 5px at 844 (w6's 768/905). With the list opened, the message now gives up one more line (a tap opens it whole, as before). The scene art was tried first, at 128px, but the creature then sat over the menu button and the threat pill touched the top pills. Mutant `opened-list-message-keeps-two-lines`.

n-news-fold's arrival check now follows the accepted design. On arrival the news is whole, or folded only because whole it would run the page over. The scene proves the second case: one tap opens every word, and opened, the page has no room for it (the card scrolls inside itself). A second tap folds it again. On the dice this is the case in the longest, beast and large rounds. The smoke round still reads whole.

A new "middle" round (the longest first sight's first six sentences) must read whole on arrival, with no fold allowed. On the dice it fits at both sizes only because the arriving scene gives up height, so it keeps mutant `news-arrival-scene-full-height` killed (on the dice the longest round now folds, so that mutant had survived). r-bodies also checks the body line is never clamped to a line count, so `body-line-cut-to-one-line` is killed whatever the line's length.

## Results on the final code (pinned dice)

| Run | 736 | 844 |
|---|---|---|
| Fix: r-bodies, r-bodies-crowd, n-news-fold | all passed, 0 failed (counts in the hand-off) | all passed, 0 failed |
| Control: the same scenes (before the middle round) on lead/next 293738afa5 | 90 passed, 10 failed | 87 passed, 13 failed |

Pictures (390x736, final code): `dice-body-736.png` (body line by looks beside the sense line), `dice-beast-more-736.png` (list opened under the folded news; the stay whole).

On the control the arrival runs 765 and 768 at 736, and 902 and 905 at 844 (w6's 768/905), the stay is cut under "More here", and the body line is missing in both r-bodies scenes.
