# Cards over a contest's ending, and the shake that moved the page (w6, 2026-12-26)

Base 248866560c. Phone sizes 390x736 and 390x844, by trusted touch.

**What was wrong**
- A card raised while a contest's ending was being read waited for "Go on", then
  came up in the middle of the next screen, over a choice: "Broadcast over", the
  winner's card, the name of somebody who died. The ending had said all three.
- "JUDGING", the replay stamp and a keepsake's memory lay over the ending's words.
- A blow's shake moved the whole page where the place screen has no old fight
  grid: the choices moved, and the page ran 6 px past the bottom for part of 0.4 s.
  Two gear passes in five failed on it.
- The winner's card said "You WINS".

**What it does now**
- The contest's own cards come up with the ending, on its picture, where the
  show's opening card and guest card already sat.
- "Broadcast over" is not put up; the ending says it in words.
- Anything else still waits for "Go on", and comes up small at the top.
- The picture shakes, or the map; never the page.

**Checked**
- contest-place, new scene `grave`: somebody dies on air and the first grave's card
  follows. New checks in every scene: no card on the ending's words or "Go on",
  none on the next screen's choices, "Broadcast over" not said twice.
- Control, the same script on 248866560c, five scenes: 17 checks fail. Without the fix
  "Broadcast over" is on "Dig the grave yourself" at both sizes.
- Four mutants, all killed.
- gear, six passes at both sizes on the fix: no page overflow. One pass failed another check,
  "offers the way out". That was the scene: the stranger's queued opening turn ran
  after it was set up. Left time to run it fails all five gear scenes; held, 44 of
  44 pass. `bleed` had the same fault and the same one-line fix. No check changed.

**Left as they are**
- The winner's card hides part of the health line for its two and a half seconds.
- The broken heart of a death on air still floats over the ending's words. It has
  no words of its own and is on every version.
- A card that waited for "Go on" can cover the day and the food bar while it is up.
  No scene here has one, so it is proved by the unit test only.
