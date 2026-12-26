# Sowing from Haven's pantry (w8, 2026-12-26)

Agent decision on the lead's order. These are not Steve's words.

**The change.** At Haven, the bearer may sow seed of a plant they know
straight from Haven's pantry. This removes the fetch-it-back chore and
leaves the real choice: eat it or plant it.

- **Whose store.** The seed button says where the seed comes from: "2 of
  3 from Haven's pantry" or "2 of 2 from your pack".
- **Pack seed comes first,** as one button.
- **What leaves the pantry:** exactly the 2 seed units, never a spoiled
  row, and the pantry's total is kept true.
- **Not Haven's last food.** When the pantry holds a night or less
  (pantryDaysEstimate, the same rule residents sow by), the refusal names
  the seed and says why: "Haven's pantry holds Dandelion seed, but it is
  the last food Haven has. Sow it when there is more than a night's
  food."
- **No automatic hold-back** in the pack, as the lead ordered.

This changes how often players sow. It gets its own terms and 16 later,
apart from garden-sow's.

## Proof

- **scripts/test-seed-words.js:** 25/25 pass, on the quick list. Cases:
  - a fed pantry is offered, sown and charged;
  - the last food is refused;
  - pack seed comes first;
  - a spoiled row is left;
  - an unknown plant is never offered.

  Each case goes through gardenChoices, gardenSeedNote, gardenGate and
  gardenDo('seed').
- **Failing control:** on commit 1's game.js (93794c3a01) the test fails
  8.
- **Mutants:** eight new, all killed with --par 1.
  - seed-pantry-last-food-sown
  - seed-pantry-never-offered
  - seed-pantry-takes-from-pack
  - seed-pantry-spoiled-taken
  - seed-pantry-doubles-pack
  - seed-pantry-sown-silently
  - seed-note-no-store
  - seed-pantry-total-stale

  Commit 1's seed-pantry-not-said now points at the new refusal line and
  is still killed. Its five other mutants are also still killed.

## Phone screens

The browser run used a no-cache loopback server of this tree. The served
game.js matched the working tree (sha1 7b20bcfaf0…). A service worker
left from commit 1's session was unregistered first, and the page then
ran this code (pantrySeedRule defined).

**Prepared scene,** done by script:

- for the sowing screens, 100,000 kcal of stores, 3 Dandelion in the
  pantry and one empty bed;
- for the refusal screen, a pantry of only 2 Dandelion and one more empty
  bed.

**Played with taps:** Around Haven, Garden, Sow seeds, Sow Dandelion. For
the refusal: More in the garden, then a tap on the refused Sow seeds.

**Screens:**

| File | Size | Shows |
|---|---|---|
| c2-736-seed-button.jpg | 390x736 | the seed button, "2 of 3 from Haven's pantry" |
| c2-736-sown.jpg | 390x736 | "(2 units sown, from Haven's pantry.)"; the bed holds Dandelion, the pantry keeps 1 unit, and its total matches its rows |
| c2-844-last-food.jpg | 390x844 | the last-food refusal; the tap sowed nothing and the pantry kept its 2 units |

**Seen, not changed:** in winter a plain Dandelion bed can be sown (from
the pack before this change too), ripe on day 120, while the card says
"nothing grows now without garden magic". This is reported to the lead.

The phone-frame proof receipt is not refreshed (standing instruction).
