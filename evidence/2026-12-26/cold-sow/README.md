# The cold rule on lead/next (w8, 2026-12-26)

**What this is.** a4f7c0532a's rule and its two wording commits
(1052930c00, 0b477dcf43), carried onto lead/next 6debf56cae on their own.
It was resolved against gardenSowChoice, which now checks gardenMaySow and
gardenSowReasons first.

- **Source.** The lead's decision, recorded as an agent decision. Steve's
  words: "Garden magic is the only way to cultivate in winter." and
  "Greenhouse needed to grow in winter."
- **The rule** is described in
  [../seed-winter/README.md](../seed-winter/README.md). That file's phone
  screen shows the wording before the two wording commits.
- **Why now.** In both arms of the garden 16 (see
  [../garden-sow-join/README.md](../garden-sow-join/README.md)) the player
  sowed in winter with no magic and no glass: 2 and 10 times in base, 13
  and 9 times in the candidate.

**The play effect is unmeasured.** It stays unmeasured until the
seed/winter 16 reads; that run is in progress. The proof here is the
direct scenes.

## Proof

- **scripts/test-garden-winter-sow.js: 24/0** on seeds 7, 42 and 3.
  - Covers the player through the card, the button, gardenDo and sowPlot.
    Nothing leaves the pack or the pantry.
  - Covers residents through gardenSowChoice and villagerSowPlot.
  - Covers the late-autumn edge and old beds.
- **Changed on purpose.** Since lead/next made the seed real
  (gardenSeedFor), the green hands in scenes 7 and 8 carry seed of the
  plant. Without that seed, "sows nothing in the cold" passed for lack of
  seed, not because of the cold.
- **Failing control (scene 9, labelled).** The shared gate is opened,
  which is the old rule. The same cold scenes with no glass and no magic
  then sow: the player's 2 seed leave the pack, and a green hand chooses a
  crop.
- **Other tests:**
  - garden-honest-card 23/0
  - garden-sow 37/0
  - godpath garden-cultivation 39/0
- **Mutants:** all 11 cold-rule mutants killed with --par 1:
  - winter-sow-any-day
  - winter-sow-glass-ignored
  - winter-sow-magic-ignored
  - winter-sow-button-silent
  - winter-sowplot-ungated
  - winter-resident-sows
  - winter-sow-names-unknown-magic
  - winter-sow-names-unknown-glass
  - winter-sow-best-over-refusal
  - garden-outlook-cold-names-unknown-magic
  - garden-outlook-own-glass-check

## Phone screens

The two screens are 736-winter-refused.jpg (390x736) and
844-winter-refused.jpg (390x844). Both are from one real winter landing:
Chicago, Courtney, day 1, winter.

- **Server:** a no-cache loopback server of this tree. The served
  game.js and gardenCultivation.js match the tree by sha1 (26ed87fb30,
  19cb95b917).
- **Prepared by script (labelled):**
  - the codex knows Dandelion;
  - 2 Dandelion are in the pack;
  - 100,000 kcal of stores and 3 Dandelion are in the pantry;
  - there is one empty bed.

  The player knows no garden magic, and Haven has no light.
- **Taps:** the setup, Join the others, the Beast-calm card, Stay and
  tend Haven, Around Haven, Step outside, Garden, More in the garden (1),
  and a tap on Sow seeds at each height.
- **Result:**
  - The garden line reads "It is too cold for anything to grow now."
  - Sow seeds is shut and reads "It is too cold for anything to grow now.
    Nothing is sown."
  - There is no Best note, and neither garden magic nor glass is named.
  - After the taps the pack still holds 2, the pantry still holds 3, and
    the bed is still empty.

The phone-frame proof receipt is not refreshed (standing instruction).
