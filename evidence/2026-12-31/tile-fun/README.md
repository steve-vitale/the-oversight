# Tile fun (build/tile-fun, 2026-12-31 to 2027-01-01)

Brief: make the tile day a playable, fun series of quick one-handed decisions.
Played by trusted touch (scripts/tile-day-browser.js, CDP touch, 390x844 and
390x736) for three days in a row and on to day 10. Fixed the worst problems
in place, one small change each, each proven.

## What playing it showed (before the fixes)

- **The day is never tight.** The body is refilled from Haven's pantry each
  dawn (about 1,333 kcal at dusk, 2,400 at dawn). Water stays at 100% all
  day; hydration only burns overnight. The 1,400 kcal carried is never needed.
  The home line always says "Enough". Haven feeds itself: stores went from 1 to
  4 nights by day 10 without the player. **Not fixed: this is balance work
  (numbers set by simulation). It is the biggest thing still not fun.**
- **Real stakes were hidden.** A rattlesnake on the tile during an "Until dusk"
  stay took health 100 -> 69 -> 34 over two stays. The screen said only "You
  work 7 patches until dusk. more". On day 6 a Canada goose beat the bearer
  eleven times inside one "Until night" stay (71 -> 2), shown as
  "Health 71 -> 2. more". The bearer died that night ("The mantle passed").
- **Empty fire.** Foragers out "for the daylight" were out all night, because
  npcNodeTravel runs before the day part advances. Only one person was at the
  fire at dusk, and it said "back late tonight".
- **Wording named what you do not know.** The far walk named tiles you had
  only glimpsed. The home line said "go up to 23 tiles" on a 9x9 world with
  2 known tiles.
- **Sort the haul was a long scroll**, with 3 to 5 buttons on every row, and
  Donate gave one unit per tap.
- **Missing sprites.** Beaver, muskrat, groundhog, marmot, goose, moose, elk
  and bison use Unicode 13+ emoji, which draw as boxes on older phones.

## Fixes

| Commit | Problem | Fix | Proof |
|---|---|---|---|
| 973327966b | Foragers out all night | A forage day trip (departs before dusk, 2+ parts) walks home at nightfall. Its haul still counts the daylight parts it worked (`dayTrip`, +1 part), so the pay is unchanged | test-forager-nightfall (new, quick, seeds 11 and 3): all home at night, "by dark", haul parts = duration+1; mutants forager-home-at-nightfall, forager-day-trip-haul |
| 6878b03717 | Boxes for 8 creatures | Calm SVG sprites | driver: no Unicode 13+ creature without an SVG |
| f35cec73db | Wording and visibility | walkToWords (only walked ground is named); knownReach (the ground you know, BFS over groundKnown); stay warns of the creature on the tile by its known name, or "Something alive"; the hurt line; fire "(all/N back by dark)" and stores with your food; sortDefault: one button per haul row, the rest behind "N more"; Donate gives the whole stack | tile-day-rules 80/80; mutants tileday-walk-names-glimpsed, -reach-past-known, -sort-default-eats-at-haven, -stay-near-unsaid, -stay-near-unknown-named |
| 6a76b18b60 | A stay goes on while something beats you | workGround stops at the first sweep that costs health (stop 'hurt', "You break off, hurt."). The hurt line's first sentence names who hit you and how many times | test-forage-work section 9 (hurt on sweep 2 stops there; the unhurt control works on); mutant stay-hurt-works-on; driver: every stay that cost health says why |

After the fix, on the same seed and day 6: the goose stay costs 71 -> 49
("Health 71 -> 49 — Canada Goose, 4 hits."), and the bearer lives.

## Browser proof (trusted touch, all in D:/owtmp/tile-fun/)

- final-844 / final2-844: seed 7, 3 days plus on to day 10: 479/0 and 485/0
  (before the stay-hurt change)
- final2-736: seed 7 at 736: 120/0
- final-4242: seed 4242 at 844: 134/0
- final3 (after the stay-hurt change): 736 120/0, seed 4242 135/0. 844 to
  day 10: 543 passed, 4 failed.
  - One failure was the driver expecting the fire at a midday return. The
    fire opens only at dusk (app.js tdHomecomingCheck), so the driver now
    checks it only at dusk.
  - **Three failures are real and not fixed.** A sighting card title is cut
    with an ellipsis for long sight lines ("Leaf litter that wasn't leaves —
    a whir of wings from under…", "A thick-bodied rattlesnake, chevron bands,
    the tail a blur…"). The change in trajectory put the run in front of these
    sightings for the first time.
- Labels: d1-d3 and d10 are game days. qN labels are driver loops on quick
  days, and a quick loop can be half a day, so a label is not a game day.
- Annotated screens (decision / now / depth / problem):
  D:/owtmp/tile-fun/annotated/*.png
- Phone-frame witness refreshed from fresh 17-stage receipts (phone-frame/).

## Quick

`node scripts/check.js --quick`: 1010 passed, 3 failed before the last commits.
The failures were test-measurement-proof-update and test-measurement-workflow
(the balance proof is not refreshed; the brief says not to run
balance-proof-update) and test-conversion-ledger (stale census; regenerated
and committed). Final run, on 56ab436f4b: 1011 passed, 2 failed. Only the two measurement tests failed, which is expected.

## Holdout (SIM-QUEUE line 58, fresh seeds 93101-93164, 150 days, one observer)

- Observer: D:/owtmp/goal/fun-out/measure.js. Raw results:
  D:/owtmp/goal/fun-out/h. Summary script: fun-out/summ.js.
- Base 8879dbe3e8 vs cand 973327966b (foragers home at nightfall).
- Queue note: line "58 build" shares its number with an earlier "58 followers"
  line. run.sh greps '^58 build', so the two do not collide.

| policy | arm | won | lesser seat | full seat | rival famine days | Haven pantry (k kcal mean) | away at night | living |
|---|---|---|---|---|---|---|---|---|
| playloop | base | 60/64 | 62 @100.5 | 0 | 37.7 | 387 | 6.0 | 21.6 |
| playloop | cand | 59/64 | 63 @101.4 | 0 | 57.3 | 374 | 3.8 | 20.9 |
| capable | base | 38/64 | 56 @91.2 | 32 @95.1 | 77.2 | 212 | 4.2 | 12.7 |
| capable | cand | 42/64 | 62 @91.4 | 28 @98.3 | 67.8 | 283 | 2.3 | 13.1 |

Reading:
- The intended effect shows: fewer people are away at night (6.0 -> 3.8 and
  4.2 -> 2.3).
- Wins move within noise: playloop 4 seeds won by base only, 3 by cand only;
  capable 11 base only, 15 cand only.
- **Warnings:**
  - Playloop rival-village famine days rose 37.7 -> 57.3. Per seed, 30 seeds
    went up, 14 down and 20 stayed the same (sign test about p 0.02). Capable
    moved the other way (19 up, 22 down). Rivals do not run objDepart
    (villageAgency), so the link is not understood. Investigate before
    shipping.
  - Capable full seats fell 32 -> 28 (17 lost, 13 gained: within noise).
  - Capable bearer low-kcal days rose 0 -> 0.4.

Line 60 (cand2 6a76b18b60, a wound ends a stay, playloop only, same seeds,
cand arm reused) and goals-eval were still running at handback. Results will be in
D:/owtmp/goal/fun-out/ge.txt (goals on 973327966b), ge2.txt (goals on
6a76b18b60) and h/playloop-cand2-*.json. 29 of 64 cand2 seeds had finished,
and the first 7 matched cand byte for byte (the stay-hurt rule rarely fires
for the playloop bot).

## Still not fun

1. The day is not tight. Food and water never bind, and Haven is
   self-sufficient. This needs balance work by simulation: bearer hunger
   through the day, hydration in the day, Haven's forage yield.
2. Foragers arrive at the night turn, while you sleep. At dusk the fire still
   shows them out ("all back by dark"). No sit-up choice was added, to avoid a
   Wait button.
3. One sweep is 16 ticks, so a snake still lands several hits before the stay
   breaks off.
4. The System cinematic beat is taller than the phone (it scrolls).
5. The sighting card title clamps long sight lines.
6. On day 10 the fire panel is drawn over an older "Who you are now" card,
   which shows through.
7. The roster shrank 12 -> 10 over 10 days. Not investigated.
