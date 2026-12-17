# Feed it on a phone screen (2026-12-16)

Trusted touch (CDP `Input.dispatchTouchEvent`, touch emulation on, mobile
viewport), headless Chromium via Playwright from node, a disposable loopback
no-cache server (`serve.js`, stopped after), service workers blocked.
Driver: `feed-proof.js` (onboarding in `onboard.js`), summaries by
`summarize.js`. Checkout: agent/w9 at 34ae90057a (the card fit fix).

## Prepared scene (labelled)

Not played, set by script: the onboarding (origin Tucson, the first person,
five items, the first offered ability) by DOM clicks, and 40,000 kcal of
fresh food stocked in Haven's pantry with Haven eating 3,000 a day (so the
pantry is above its plenty line). Each viewport is a fresh world (the
people, held ability and skills differ by run).

Everything after was tapped: "Stay and tend Haven" -> the evening at Haven ->
"Feed it" -> "Not now" (nothing spent) -> "Feed it" -> the first option ->
save, reload, Continue.

## Results

| | 390x844 | 390x736 |
|---|---|---|
| Feed it row in the evening (01) | shown | shown |
| card (02) | Practice Steady Hands / Eagle Eye / Still Hands, ~1500 kcal each, Not now | Practice Mediator / Peacemaker, ~3000 kcal each (level 2 skills), Not now |
| Not now | pantry and levels unchanged | unchanged |
| fed (03) | steady_hands 1 -> 2, pantry 87,250 -> 85,750, bearer kcal 2,200 -> 2,200 | mediate 2 -> 3, pantry 87,250 -> 84,250, bearer kcal unchanged |
| row after feeding | gone (once a day) | gone |
| reload + Continue (04) | skill level kept, pantry kept, fed today kept, no row | same |
| page height with the card open | 844 (fits) | 736 (fits) |

The held System ability in both scenes was still unnamed (latent), so the
card offered human skills only; feeding an ability is proven in node
(`scripts/test-feed-ability.js`). The skill's own learn message ("LEARNED:
Scrounger (Level 2)") is the existing learnSkill line.

## Retained failures

- `pilot-overflow/`: the first card grew the page 33 px past 390x844 and
  39 px past 390x736. Fixed (shorter text, the list scrolls inside the card
  at 22dvh); commit 34ae90057a.
- At 390x736 the evening screen itself is 754 px tall when the place message
  runs to three lines, with or without the Feed row (`0-control-390x736.png`,
  a run with no plenty and so no row). Pre-existing; not changed here.

## What this does not prove

Physical iOS/Android, installed-update and offline gates (PHONE-FRAME.md);
the standing phone-frame proof is not refreshed by this work.
