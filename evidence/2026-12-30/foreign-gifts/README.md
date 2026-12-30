# Foreign fires hold the System's gifts, and work gardens of their own

Steve 2026-12-30: "Of course other participants in this alien game show have
the same opportunities." (docs/godpath/STEVE-ANSWERS.md)

What changed (commit 41d20dbfa4, mutant fix 2732689e4c): a foreign person's
records live on their own fire's books (game.js personBooks), so Haven's own
ability rules run for them unchanged: the first gift (spawn-knack.js), deeds to
track XP and the System's sheets taken by the build brain (tracks.js,
villager-build.js), asking their own people about gifts, pairings
(npcSynergyTick), evolutions by use (villager-magic.js), Feed it from their
plenty (foodStore.js fireFeedTick, Haven's feed.plentyDays), the hearth and
water gifts, and the body's price: each mouth eats magicBody, and a day under
60% lets a paid gift lie (settleGifts). Step 4: a keeper of their own takes the
beds in Haven's order and works them by game.js gardenWorkDay (lifted out of
Haven's garden duty), every green hand at the fire casts
(gardenCultivation.js fireGardenKeeper, fireGardenWork, fireGardenTick).
Their gift events go to their fire's tally, never Haven's telemetry. No new
number: beds are Haven's tier 0 plus their living people, breaking a bed is the
bearer's makePlot cost (120 kcal, 64 ticks).

Proof: scripts/godpath/test-foreign-gifts.js (40 checks, failing controls),
11 fg- mutants killed, 8 moved mutants rewritten and killed, check-wired adds
nothing unwired. Quick check: 993 of 998 pass; the 5 failures are the 4
proof-only failures the base also has (measurement x3, phone frame) plus the
mutation catalog, fixed in 2732689e4c and passing since.

Holdout: SIM-QUEUE line 54. 64 fresh seeds 86901-86964, 150 days, playloop and
capable, base 5327aa8a18 vs candidate 41d20dbfa4, one read-only observer for
both roots (world-out/fg/measure.js). Summary: summary.json.gz. Raw runs are
in D:/owtmp/goal/world-out/fg/h, outside the repo.

## Panels (64 runs each; foreign figures summed over all runs)

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| Haven won | 61 | 60 (4 lost, 3 gained) | 42 | 34 (19 lost, 11 gained) |
| Haven reached the full seat | 0 | 1 | 39 | 28 |
| Haven deaths | 62 | 59 | 57 | 55 |
| Haven roster at the end | 24.3 | 21.8 | 13.0 | 12.6 |
| raids on Haven | 9 | 17 | 333 | 228 |
| raids by a village on Haven's allies | 1 | 0 | 158 | 95 |
| raids between foreign villages | 184 | 108 | 359 | 172 |
| runs where a rival took a Table seat first | 47 | 50 | 53 | 55 |
| foreign famine days | 4,596 | 2,721 | 8,366 | 4,389 |
| foreign pantry at the end, mean kcal | 45,336 | 127,829 | 27,594 | 81,522 |
| foreign pantries empty at the end | 96 | 26 | 165 | 69 |
| foreign days of food a head | 2.48 | 6.69 | 1.57 | 4.23 |
| foreign people at the end | 1,695 | 1,897 | 1,865 | 2,000 |
| foreign deaths (thirst / hunger) | 107 / 67 | 141 / 33 | 189 / 22 | 186 / 17 |
| villages extinct | 61 | 45 | 17 | 20 |
| foreign garden kcal | 0 | 93.2M | 0 | 88.8M |
| foreign beds growing at the end | 0 | 404 | 0 | 374 |
| foreign people holding a gift / living | 0 / 2,033 | 2,050 / 2,052 | 0 / 2,141 | 2,124 / 2,127 |
| foreign garden casts (green whisper / green thumb) | 0 | 5,357 / 623 | 0 | 5,288 / 548 |
| foreign Feed it | 0 | 5,755 | 0 | 6,749 |
| foreign gift evolutions | 0 | 1,043 | 0 | 942 |

Foreign casts by kind (the gift's effect target, candidate, playloop /
capable): forage.yield 11,903 / 11,175; forage.gift_chance 11,373 / 11,276;
luck.global 5,863 / 5,427; body.sun_kcal 5,217 / 5,102; fire.heat 2,197 /
1,957; water.rain_catch 1,655 / 1,711; water.purify 567 / 557;
travel.cost_mult 139 / 93; hunt.find_chance 23 / 26; body.cold_need 24 / 20.

## Reading

The neighbours now eat. Famine days halve on both policies, end pantries
roughly triple, empty pantries fall from 96 to 26 and 165 to 69, and their
gardens bring in about 90M kcal over 64 runs. Hunger deaths fall (67 to 33,
22 to 17). Thirst deaths do not (107 to 141 playloop): more people live longer
into the late dry runs; water is the next limit, and it is not patched.

Haven: playloop holds (61 to 60, 4 lost and 3 gained: churn). Capable falls 42
to 34 (19 lost, 11 gained; a sign test on 30 flips gives p about 0.2) and its
full seat 39 to 28. In the lost runs Haven does not die early and is not
raided more (raids on Haven fall 333 to 228); the runs run on to an end
without the seat, and a rival takes a seat first in 55 runs where it did in
53. The lead's brief expected stronger rivals and said not to tune for Haven's
win rate; nothing was tuned. Recorded here for the lead.

## Goals

goals-eval --par 6 on 41d20dbfa4 (16 screen + 64 confirmation seeds, 320
confirmation runs), exit 0, no confirmed slip. Screen misses that the baseline
met: food-limits (playloop), met on confirmation; skills-make-or-break
(capable), met on confirmation; skills-make-or-break (playloop), missed on
confirmation but met in 20.9% of resamples, so not confirmed (this goal has
missed on confirmation at lines 39 and 41 too). Bands unchanged.

## Open

No glass abroad (their beds die in the cold, they sow none in winter); a
foreign cast takes none of their day (castHolds is Haven's); foreign godhood
and capstone items are not ported; gift uses beyond food, water, hearth and
garden (purify by hand, healing, fights) are not worked for them; they eat
what they need and no more (no well-fed plate); 2000 kcal a head stays the
body's part (STAND-INS R2).
