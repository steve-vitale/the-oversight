# Sowing in the cold: one rule for residents and the player (w8, 2026-12-26)

**Source.** This is the lead's decision. Steve's words: "Garden magic is
the only way to cultivate in winter." and "Greenhouse needed to grow in
winter."

**The rule.** On a cold or frozen day (gardenColdDay, the season's temp)
nobody sows a bed unless both of these hold:

- the bed it goes in (the first empty one) is under a glazed light;
- garden magic is to hand: for a resident their own or a caster at Haven;
  for the player, magic they know of (gardenMagicKnown: "If you don't
  know, it doesn't show").

**One function.** gardenSowSeasonGate is called by:

- the residents' gardenSowChoice, which villagerSowPlot and gardenWorkDue
  use;
- the player's gardenGate('sow'), which feeds the card, the button and
  gardenDo;
- sowPlot itself, before any seed is taken. Bots call sowPlot directly.

**The refusal** says which is missing (magic, glass or both), and nothing
leaves the pack or the pantry.

On lead/next a resident had no winter rule either: a green hand sowed in
the cold if the crop would ripen later. So this changes residents as well
as the player.

## Edges, as chosen

- **Late autumn.** The rule looks at the sowing day only. A bed sown on a
  mild day just before the cold is allowed. The seasons then decide it as
  they decide every bed: no growth outside glass in the cold, and frost
  kills tender crops (gardenTickBeds, unchanged).
- **Old saves.** Beds already in the ground are never removed or changed.
  The rule only gates new sowing.

## Proof

- **scripts/test-garden-winter-sow.js:** 14/14 pass, on the quick list.
  - Player cases go through gardenGate, gardenChoices, gardenDo and a
    direct sowPlot. Nothing leaves the pack (2 units) or the pantry (3).
  - The edges are covered: late autumn is sown, and an old bed is
    untouched through refusals and a resident's turn.
  - Residents are covered through gardenSowChoice and villagerSowPlot.
  - The scene's season and garden magic are stubbed, and this is labelled
    in the test.
- **Failing control:** on commit 2's code (ee4382c565) it fails 7, then
  stops on the missing function.
- **Mutants:** six, all killed with --par 1.
  - winter-sow-any-day
  - winter-sow-glass-ignored
  - winter-sow-magic-ignored
  - winter-sow-button-silent
  - winter-sowplot-ungated
  - winter-resident-sows
- **test-seed-words.js** still passes 25/25 with the rule in place.

## Phone screen

c3-736-winter-refused.jpg, 390x736, in a real winter landing (Chicago,
day 1).

- **Server:** a no-cache loopback server of this tree. The served game.js
  and gardenCultivation.js matched the tree by sha1.
- **Prepared by script:** the setup clicks; the codex knowing Dandelion;
  2 Dandelion in the pack; 100,000 kcal of stores plus 3 Dandelion in the
  pantry; one empty bed.
- **Taps:** Stay and tend Haven, Around Haven, Step outside, Around
  Haven, Garden, More in the garden, and a tap on Sow seeds.
- **Result:** the refusal reads "The cold has come: nothing grows now
  without garden magic, and that only under glass. Nothing is sown." The
  pack kept 2, the pantry kept 3, and the bed stayed empty.
- **Seen:** the play-loop card puts its "Best: Dandelion…" note before
  the reason.

The phone-frame proof receipt is not refreshed (standing instruction).
