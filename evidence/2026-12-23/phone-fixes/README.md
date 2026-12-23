# Phone fixes: opened line, bulk pantry pieces, arrival cinematic (w11, 2026-12-23)

Branch agent/w11-phone-fixes from garden-revamp-goals 2cdf3521da (src identical to 2f9f491ddd).
Findings from evidence/2026-12-23/phone-final-2.

## Sims: goals-probe on 2f9f491ddd and on this tip

Four non-goal seeds (7101, 7202, 7303, 7404), playloop and capable, 90 days,
SIM_LANDING=varied, ARM=none; outputs compared byte for byte.

- 7 of 8 identical.
- **capable 7101 differs**: `hungry` 51 -> 52, `stock["Foraged food"]`
  617,351 -> 616,861, `forage.kcal` 1,386,140 -> 1,385,874. Nothing else.
- Cause, isolated: the same run with only the bulk weight turned off
  (`depositPantryPieces` ignoring kgPerKcal, applied through SIM_MUTANT) is
  byte-identical to 2f9f491ddd. The capable bot's `carryOut` packs pantry food
  before setting out; bulk pieces it packs now weigh 0.5 kg each instead of
  0.01 kg, so its pack fills sooner and a little forage goes another way.
  The safe flag, the line cap and the arrival mark change nothing in the sims.

## 1. Opened line: its own scroll

`playloop.js` line handler: on open, the line gives back exactly what the page
ran over (`maxHeight = height - overflow`, at least 46 px, two lines) and
scrolls inside itself (`.pl-line.open { overflow-y: auto; overscroll-behavior: contain }`);
a second touch closes it and clears the cap. Measured rather than a fixed
height because the place nests its line inside `.pl-title`, unlike the evening.

At the evening there is little room: the opened line shows about four lines
and scrolls the rest (01, 02). At the place it opens to about six (04, 05).

Proof: `scripts/phone-fixes-browser.js` (trusted touch, 736 and 844): page no
taller than the viewport with the line open, line read to its end by touch
swipes inside the line with the page unmoved, closed by a second touch, and
with it open "Go to the fire" is on screen, uncovered, and goes to the night (03).
Failing control: the same script on 2f9f491ddd fails at 736 (evening 744/736,
place 870/736) and at 844 (place 965/844). Mutant `phone-line-open-uncapped`
killed.

## 2. Bulk pantry pieces: good food, honest weight

The six bulk sites (league granary draw, route tariff, raid spoils, plunder,
favor repaid, succession tribute) pass `safe: true` as tribute grain does.
All eight (plus tribute grain and back-paid tribute, which had no kg either)
pass `kgPerKcal: Game.bulkFoodKgPerKcal()`, which is 0.2 kg per 200 kcal: the
weight of stockSurplus's 200-kcal "Foraged food" unit (game.js), Haven's own
stored village food. depositPantryPieces weighs each piece by its calories,
rounded to the gram (500 kcal = 0.5 kg, 250 = 0.25 kg); total kcal, piece size,
names and spoil days unchanged. The deposit-only field is not stored.

Readers checked (src/js, scripts/policies): meals and the policies' food
checks read `safe === false` / `safe !== false` only, so `safe: true` versus
undefined changes no meal or raid; raids read pantry kcal, not kg. Weight is
read only when food leaves the pantry for a pack (takeFromPantry,
takeFromPantryBulk carry checks), which is the change the sims show.

Proof: `scripts/test-bulk-pantry-honest.js` (quick, 37 checks): all eight
sites through their real engine paths; meals give the same calories to the
same people from honest pieces as from the old weightless, unflagged ones;
control: a deposit without kgPerKcal/safe still lands at 0.01 kg, unflagged.
Mutants `bulk-granary-unflagged`, `bulk-pieces-weightless`,
`tribute-grain-weightless` killed; w10's six `pieces-*-slab` mutants moved to
the new call text and still killed. Screens 06/07 (prepared: pool 8,000 kcal,
real drawLeaguePool(4250), inside the hall; then Place, Take from pantry, +
by touch): "500 kcal/item · 0.5 kg/item · 1000 kcal/kg", no UNSAFE; one piece
packs at 0.5 kg.

## 3. Arrival cinematic

`Game.playLoopArrivalTold()` sets systemAnimationShown once the System has
arrived; the play loop's render calls it on every screen it draws. An old
save is marked on its first play-loop screen. A game with the play loop off
never draws there, so a brand-new classic game still plays the cinematic.

Proof: `scripts/test-playloop-arrival-save.js` (quick, 12 checks: the real
checkSystemArrival, Game.save/load round trip of an unmarked save) and the
browser script: a run past the arrival in the play loop and an old unmarked
save Continued in the play loop open the classic view on the field (09);
control: the same unmarked save as a classic game plays the cinematic (10).
The day-161 sim save that opened on "Day 8. Dawn." now opens the classic hall
directly (08). Mutants `arrival-told-marks-nothing`,
`arrival-playloop-render-unmarked` killed.

## Receipts

replay-r1.js at 736 and 844: 17 stages each, 0 page errors. Network entries
are the CDP getResponseBody read race only (736: audio manifest; 844:
keepsakes.json, audio manifest), not failed loads. phone-frame-proof-update.js
237 inputs; test-phone-frame-proof 22/22.

PREPARED scenes are named in the file names and in browser-trace.json.
