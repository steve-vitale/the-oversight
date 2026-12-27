# News card folds when More here opens (w9 2026-12-25) [needs-eyes]

Branch agent/w9-news-fold, on lead/next 3dc07e1bcb.

## What was wrong

The "covered button" was not an overlay. The news card ("Smoke on the horizon") sits in the page flow. Under it, the opened "More here" list was left two rows tall: 115 to 148px at 736 and 844. The stay ("Work the ground until midday") and the other patches sat below the list's own edge. A touch at their centre landed on the blank pad under the list, so nothing happened. The card stayed up until the first action. The longest first sight the camp voices can say also ran the arrival page 9px past 736 and 19px past 844.

## What changed (src/js/playloop.js, src/css/playloop.css)

- Opening "More here" folds the card to its heading on one line, for example "Smoke on the horizon  Stonebridge, 23 people". A tap on the heading opens the news again; a second tap folds it.
- On arrival the card is never folded. Its words are read whole once, without a tap.
- Arriving, a news card takes room from the scene, not from its words. At 844 the scene is clamp(150px, 24dvh, 220px); at 736 it is 150px, as before. At 736 the card also gives up some spacing (padding 8px, line height 20px).
- Opened, the place's stay (the first `work:` row) and its first patch come straight after the leading rows, when they are not already among them. The rest keep their order. With an animal there, its first two moves still lead the list; its other moves now come after the stay and the first patch. [needs-eyes]
- An opened list at a place that has rows past its edge says "more below" at its bottom edge. The label ignores touches, and it goes away when the list is scrolled to its end. Before, a row cut to a sliver gave no sign.
- The larger-text setting (feel.js, body.large-text) does not reach the place screen, so it changes nothing here. The scene runs with it on anyway.

## Proof

`scripts/screen-truth/n-news-fold.js` runs at 390x736 and 390x844. A camp first seen on the way out is not in every world's first walk, so the scene says the game's own first-sight line when it is missing (PREPARED). It plays four rounds:

- smoke: the card as it comes;
- longest: the longest opening, every fact and the longest closing, about this world's longest-named camp (PREPARED);
- beast: a squirrel on the place, its moves leading the list (PREPARED);
- large: the larger-text setting on.

Each round checks:

- On arrival: the news is whole and not cut, the page fits, and every visible button is hit at its centre.
- After More here: the card is folded to a heading of 48px or less that names whose smoke and how many people.
- The stay and the first patch are whole and hit at their centres, with the list unscrolled (no swipe).
- No visible button is covered; each is hit, or is cut by its own list's edge.
- The list says "more below".
- The heading opens the news and folds it again.

| Run | 736 | 844 |
|---|---|---|
| Fix (with g-forage-promise and b1-missed) | 77 passed, 0 failed | 77 passed, 0 failed |
| Control: the same scene on 3dc07e1bcb | 35 passed, 16 failed | 32 passed, 19 failed |

On the control, the card never folds, and the stay is out of reach: at 736 its centre is 819 to 1107px down, against a list ending at 658. Nothing says there is more below. The longest card runs the arrival over the screen (745/736 and 898/844).

Mutants (`--par 1`), 4 of 4 killed: news-card-never-folds, news-stay-not-lifted, place-list-more-below-unsaid, news-arrival-scene-full-height.

Quick on this branch (`--jobs 3`): 708 passed, 4 failed. The 4 are the known stale measurement x3 and phone-frame proofs.

## Pictures (390x736, beast round, More here opened)

- `before-736.png`: on 3dc07e1bcb. The full card leaves two moves showing; the forage and the stay are below the edge.
- `after-736.png`: the card is a heading; both moves, the first patch and the stay are whole, and "more below" shows at the edge.
