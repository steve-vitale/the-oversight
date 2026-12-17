# Scatter and adoption, played on a phone (2026-12-16)

Steve (2026-12-16): "if there's a monster or human raid, we should give people
a chance to basically scatter with a couple villagers, get auto added to a
party and hope they can find a New Haven that will adopt them before they die
to monsters or starve."

Run: `scripts/scatter-browser-proof.js` (Playwright from node, headless
Chromium, a disposable static server on a free port, stopped after; service
workers blocked; `isMobile`, `hasTouch`, every press a `touchscreen.tap` on
the button's own box). Sizes 390x844 and 390x736.

## The prepared scene (labelled in trace.json)

Engine calls, not play: a new run (`newGame`, `depart`), the neighbours known
(as if visited), then `scatterHaven('raid')` stands in for a rout, and the
nearest haven with a way there is set to think well of Haven (opinion 60,
trust 40). The browser's world is not seeded, so each run lays out
differently.

## What was played, by touch

1. The run's own opening sheet (the knack) answered with its first choice.
2. The road dawn (`playloop-scatter.js`): "On the road", the party by the
   descriptors the bearer knows, what is left of the food in words, and "Who
   might take you in": at most three havens, the ones you can walk to first,
   each with a word ("Likely to take you in", "Will turn you away") and the
   reasons the bearer could know. Checked: one screen, no scroll.
3. Tap the warm haven: the play loop's own journey (visit plan) and walk.
   In this run at 390x736 a heron stood on the way (`1b-on-the-way`); the
   standoff's own "Go on to stonebridge" was tapped.
4. At their fire, the village card's "Ask them to take you in" (the card
   drops the petition while scattered).
5. Answered: Haven folds into the haven (`adoptJoinedVillage` with the
   party); the party is on the new roster; scattered is over.
6. Saved, reloaded, the title's Continue tapped: the adoption is still there
   (`4-title`, `5-continued`).

Both sizes: ok (trace.json `results[].ok`, no page errors).

## Failing traces kept

- `failed-1-standoff`: the first run met a monster on the way at 390x736 and
  the proof did not know the standoff's "Go on". The proof now taps it when
  offered (a player would).
- `failed-2-blocked`: a blind way to a known fire ran into a fast creek; the
  journey stopped at camp. Found: the camp's evening card still said "The
  first morning on the road" (fixed: "The first day"). The proof now walks on
  from camp and chooses the haven again; the seen creek is routed around.
- `failed-3-fit`: four havens and long party descriptors overflowed 390x736.
  Fixed: three havens, the walkable first.
- `failed-4-no-way`: the nearest haven stood on a creek tile every side of
  which is blocked ("No way you know there", which is true), and the proof
  had picked it by distance alone. The proof now picks the nearest haven with
  a way there. Found with it, in journeys.js: two havens whose ways read the
  same ("Unknown ground", then an epithet) merged into one choice; fixed (the
  visit choice keys on the haven; mutant journey-visit-fires-merge).

After the fixes, four further runs at both sizes all passed (one met a
monster on the way and went on past it; its screenshots are the ones here).

Not shown here: a refusal on a phone (proven in
scripts/godpath/test-haven-scatter.js), death on the road (the famine clock
and monsters are the game's own), a physical device.
