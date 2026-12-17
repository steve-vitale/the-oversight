# Adoption goes through people, played on a phone (2026-12-16, round 2)

Coordinator decision (2026-12-16): "Adoption goes through people, not a flat
rule: the receiving haven's temperament, trust and spare food decide. A
hungry haven takes you in if you bring food or a skill it lacks, and turns you
away otherwise; a generous, well-fed one takes you in. The card says it
honestly."

Run: `scripts/scatter-browser-proof.js` as in `../README.md` (Playwright
from node, headless Chromium, disposable loopback server, trusted touch,
390x844 and 390x736). The prepared scene now also makes the nearest haven
with a way there a giving people with 3.5 days of food (their roster's
temperaments warm), as well as thinking well of Haven.

Checked, by what the screen shows:
- The road dawn says the warm haven "Will take you in"; hungry havens read
  "Will turn you away" with the reason "they are hungry, and you bring
  nothing they lack" (`*-1-road-dawn.png`).
- At their fire the first choice is "Ask them to take you in", and its line
  says "Will take you in: they have food to spare, ..." (`*-2-at-their-fire.png`).
- Answered: taken in; the party is on the new roster; saved, reloaded,
  Continue from the title: still adopted (`*-3..5`).

Both sizes ok in this run (`trace.json`) and in two more runs kept on D:.

## Failed pilots, kept

- `failed-5-hidden-ask`: at 390x736 a crow on Emberhold's branch put the
  field choices (Creep closer, Walk straight in, Hold still) first and the
  ask under "More here". Fixed in playloop.js: while scattered, the ask comes
  first at a haven's fire. At 390x844 the card's line showed only "Haven is
  gone." (the play loop shows the hint's first sentence), so it did not say
  what they had; the hint now leads with the word, their food and the reasons.
- `failed-6-sheet`: the proof tapped the road while the opening sheet still
  stood over it (a fault in the proof, not the game); it now answers the
  sheet first.
