# Blind-study bugs on the tile day: causes, fixes, proof

Branch `fix/blind-bugs`, cut from lead 252ef00e71. The study ran on
ee2c7dccd7. Each bug was checked again on 252ef00e71 before it was fixed.
Study verdicts: `D:/owtmp/fun/blind/VERDICTS.md`. Player logs:
`D:/owtmp/fun/blind/ops/pNN/`. Screenshots with notes are in
`D:/owtmp/blindfix/annotated/`. Raw browser runs are in `D:/owtmp/blindfix/`
under `day844`, `day736`, `control844`, `watched844`, `watched736` and
`watched-control844`. The control runs used a worktree of the base commit.

| # | Bug | Gameplay or display | Commit |
|---|-----|---------------------|--------|
| 1, 2 | Stores line stuck at 0-2 nights; "eats about 22,646 a day more" | **GAMEPLAY** (the measured draw feeds the stores, tribute, league and join readers) | 468721f731 |
| 5 | "You brought nothing home today" while carrying 45 shoots | display | cb7309ae6c |
| 3 | The headcount drops and nothing is said | display (what is said, and when) | 22e0aeeb4f |
| 4 | The bottom buttons move after Head home, so a tap lands on the wrong control | display and controls | 484fe4518e, ae4bc9a552 |
| 6 | "The walk stops: watched." and Head home does nothing | controls (the engine's leave rules are unchanged) | 0ec97c6ee1 |
| 7 | Water and Tree panels are blank | display | 0404ad0981 |

## 1 and 2: one measured draw

**Cause.** Haven's daily burn was computed as food drawn minus food given
at meals. Work food (what villagers bring back from trips and duties) goes
straight into the pantry and never passes through meals, so it was never
counted. On seed 7 the old burn read 25,050 while the stores actually fell
19,950, and 21,100 while they fell 11,350. The stores line divided the
pantry by that inflated burn, so it stayed at 0-2 nights. The trend line
reused the same gross figure, which gave the "22,646" reading.

**Fix.** `villageEats` now records what the stores really lost between two
day-ends, with the bearer's own transfers added back. Those transfers are
takes (`takeFromPantry`, `takeFromPantryBulk`), gifts (`_creditPantryGift`)
and the homecoming unload, each counted by `notePantryByBearer`. The
function is `pantryMeasuredDraw`. The old formula is used only when no
mark exists. `pantryTrend` uses the same history. Lever entry:
`docs/SURVIVAL-LEVERS.md`.

**Proof.** `scripts/godpath/test-blind-bugs.js` section A. Test change:
the burn-clock assertion in `test-bearer-meal.js` now asserts the measured
draw (an intended design change). Mutants killed: blindbugs-real-draw,
-gift-is-bearers, -haul-is-bearers, -day1-measured, and
bearer-price-clock-unread (rewritten).

**Lead:** this changes gameplay. Run a holdout.

## 5: the fire's haul

**Cause.** The fire compared the pack at the start of the trip with the
pack drawn outside. By the time it read the pack, `returnToVillage` had
already unloaded it into the stores and the counter. A return at midday
never reached the fire at all.

**Fix.** `greenField.js` records the day's haul in the engine: `haulArrive`
runs before the door unloads, and `haulPutBy` records where each item went.
The fire reads `Game.haulToday()`: what came home, what the stores took,
and what is on the counter.

**Proof.** test-blind-bugs section E. The tile-day browser run checks "the
fire's haul is what came home today". Mutants killed: blindbugs-haul-after-unload,
-haul-carried-out, -haul-putby, -lump-is-unknown, -fire-haul-unread
(browser).

## 3: who left, said as Haven knows it

**Cause.** `leaverLands` said its line even when the bearer was a tile
away, and later lines buried it. `departuresTake` was shown only in the
opt-in play loop. The home line also counted the roster, so a death the
bearer had not heard of made the count drop with no word.

**Fix.** A departure while the bearer is off Haven's tile is marked `away`.
`departuresHeardHome` says "While you were out: ..." when the bearer comes
home or steps into the hall, and writes it into the journal. The hall line
carries it so it is not buried. `havenHeadcount` keeps the unheard dead in
the count until the bearer hears of them.

**Proof.** test-blind-bugs section C. test-departures and test-leaver-lands
still pass. Mutants killed: blindbugs-leaver-heard-far, -gone-not-told-home,
-gone-under-hall-line, -headcount-unheard.

## 4: stable thumb places

**Cause.** After coming home, a dawn lead took the left place where Head
home had been. A held action also pushed Head home into the middle. On
base, the browser control's second tap where Head home had been hit
"Forage: Old pasture" and walked the bearer out of Haven (4,4 to 3,5):
`annotated/bug4-thumb-slip-control-vs-fix.png`.

**Fix.** `tdTileRow` gives each control a fixed place. Left is the way home
(at Haven: Sort the haul, or Talk). Middle is what to do here (at Haven:
the dawn lead, or Sleep). Right is More. The columns are set in the grid.
The fire ring was shrunk so the fire fits at 736.

**Proof.** `scripts/tile-day-browser.js` at 390x844 and 390x736, trusted
touch: 72 of 72 pass at each height, re-run after every fix on this
branch. It checks that each place holds its own kind of control, that the
second tap does not walk you out, and that the fire shows all of itself.
Mutants killed: blindbugs-row-lead-left, -fire-overflows.

## 6: a watched way home is never a dead button

**Cause.** Under a watching monster, `journeyLeg` asks `standoffTryLeave`,
which refuses to let you leave from mid-board. The tile day then said
"The walk stops: watched." over the engine's reason ("Not with the X
watching you. Get to the edge..."). Pressing again repeated the same
refusal. The play loop already walked you to the edge first. The tile day
did not.

**Fix.** The new `standoffGoOut` in `standoff.js` is the single way out:
the go plan, plus its walk to the edge when the monster is watching. The
play loop and the tile day both call it. When a leg is refused as
watched, the tile day walks out and then tries the leg again. If it is
stopped on the way, the engine's own line stays on screen. Head home
says "N steps to the edge first" before you press it. With no way out at
all, it is shown as a reason, not a button.

**Proof.** test-blind-bugs section F. The failing control: the leg alone
is refused every time. `scripts/tile-day-watched-browser.js` (a prepared,
labelled scene: a deer that has warned you, watching from mid-board), run
at 844 and 736: one tap gets you home. Base reproduces p20 exactly:
`annotated/bug6-watched-control-vs-fix.png`. Mutants killed:
blindbugs-goout-no-walk, -tileday-watched-dead, -home-edge-unsaid.

## 7: square panels

**Cause.** `cellPopup`'s corpse branch was chosen whenever the corpse
system existed, not only when a body or a marker was on the square. Every
plain square fell into that branch, matched nothing, and got a panel with
its name and nothing else.

**Fix.** The branch now claims only a square with a body or a grave marker.

**Proof.** The watched browser script taps a tree and reads its panel.
Base shows the name only; the fix shows a description and an action:
`annotated/bug7-square-panel-control-vs-fix.png`. Mutant killed:
blindbugs-panel-blank. `app.js` does not load in node, so the browser run
is the proof.

## Design items for the lead (not built)

- Sort the haul has one button per item and no "stash all".
- Unknown shoots are never explained.
- Powers do not say what they do.
- Tools are hidden under "All ways".
- Also seen: the first grave names people by descriptors. The "40s" label
  overlaps the flame. A double tap on Walk on can still turn into Head
  home (both controls share the left place). Sort the haul lists the pack,
  not the counter. The panel opened by a tap covers the board.
