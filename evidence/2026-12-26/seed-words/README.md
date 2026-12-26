# Seed words (w8, 2026-12-26)

Agent decision on the lead's order. These are not Steve's words.

**The fault.** Walking home pools all but a day's food into Haven's
pantry, in pack order, and nothing looks at whether a stack is seed. The
garden card says "keep seed stock when foraging", but the homecoming
decides for you. The sow button then said "forage 2+ units…" while the
seed sat in the pantry.

**This commit changes words only:**

- **The homecoming line.** When the pool takes the last of the seed of
  a plant the bearer knows they can grow, the same line names it: "...,
  and with it the last of your Dandelion seed." Seed means 2 or more
  units of a known shoot, berry or root; "the last" means fewer than 2
  stay in the pack.
- **The sow refusal.** When Haven's pantry holds 2 or more units of seed
  of a plant the bearer knows, the refusal says so: "No seed in your
  pack, but Haven's pantry holds Dandelion seed. Take 2 units from the
  pantry to sow."
- **Known plants only.** Unknown, spoiled and single-unit rows keep the
  old words and are never named.

## Proof

- **scripts/test-seed-words.js:** 18/18 pass, on the quick list.
  - The homecoming runs through returnToVillage.
  - The button is checked through gardenGate('sow'), gardenChoices (the
    play-loop card) and gardenDo('seed').
- **Failing control:** on lead/next 9f45d383a2's game.js the test fails
  5. The line has no seed, and the reason says forage.
- **Mutants:** six, all killed with --par 1.
  - seed-homecoming-silent
  - seed-unknown-named
  - seed-kept-called-last
  - seed-pantry-not-said
  - seed-spoiled-counts
  - seed-one-unit-is-seed

## Phone screens

The browser run used a no-cache loopback server of this tree. The served
game.js matched the working tree (sha1 1b0d3a3d36…).

**Prepared scene,** done by script:

- the character setup's item picks;
- the codex marked to know Dandelion (level 1);
- the pack set to 10 smoked-fish meals, then 2 Dandelion;
- one empty bed.

**Played with taps:** Set out, Head home (the real homecoming), Around
Haven, Garden, More in the garden, and a tap on the refused Sow seeds.

**Screens:**

| File | Size | Shows |
|---|---|---|
| 736-homecoming.jpg | 390x736 | the homecoming line |
| 736-sow-refused.jpg | 390x736 | the refused Sow with the pantry reason; the tap sowed nothing and the pantry kept its 2 units |
| 844-sow-refused.jpg | 390x844 | the same screen after a resize |
| 844-homecoming-and-sow.jpg | 390x844 | a fresh trip home: the line and the refusal on one screen |

The phone-frame proof receipt is not refreshed (standing instruction).
