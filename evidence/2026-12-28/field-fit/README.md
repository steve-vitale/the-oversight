# A place with a gift's sense line fits one phone screen (field lane, 2026-12-28)

The lead's call: "Core play must fit one phone viewport". I saw this defect
while recording the ruin recipe.

At 390x736, a place with an animal in view and a gift's sense line ("The green
here leans toward you. None of it means harm.") under a four-line message ran
50px past the screen. More here and Head home were off it (page 786 of 736;
More here at y 719.5, 44px high). The screens hit were a creek with a mink in
view and a grove with a squirrel in view.

## Fix (src/css/playloop.css, short-phone block, max-height 760px)

When the place has a sense line:

- the message clamps to two lines (its "more" tap still opens it whole);
- the sense line drops its margins;
- the rows' spacing goes from 12px to 10px.

The scene keeps its 190px. At 170 or 180 the animal in it slid under the
Food/Water pill (tried and looked at; not kept). Nothing changes at 844.

## Proof

`touch-recipe.js` uses trusted CDP touch at 390x736 and 390x844. The scene
is prepared and labelled: a new run at dawn, seed 71001, with the squares to
the ruin lit. Explore's first way then walks a creek and a grove, each with
an animal in view. The recipe checks:

- the screen fits at every stop;
- the first stop shows a sense line (the scene check);
- More here, touched where it shows, opens the place's rows, and they still
  fit;
- Fewer folds them;
- the walk reaches the old place.

| Run | Result |
|---|---|
| With the fix (`run-fixed.log`, `shots/`, `touch-trace.json.gz`) | 28 passed, 0 failed |
| Failing control: the same recipe with the CSS change removed (`control/`) | 21 passed, 2 failed |

The control's two failures, at 736:

- stop 0 (creek, sense line) doesn't fit: page 786 of 736, with More here
  (13) and Head home off the screen;
- the scene stops there because More here is offscreen.

I looked at the 736 shots for stops 0 and 1: board, message, sense line,
choices, Go on, More here and Head home are on one screen, and the animal
stays clear of the pills.
