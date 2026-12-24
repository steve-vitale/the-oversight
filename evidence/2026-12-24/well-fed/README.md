# A full plate: growth from eating well (w8, 2026-12-24)

Branch `agent/w8-well-fed`, on lead/next f14a9a786f (with w11's `pantryHist`).
The flag is off (`tracks.json wellFed.on`, for measuring only) and the levels are not yet picked.

Steve 2026-12-15: "Places that find a great food solution gain quite a bit of
power whether they are physical or magic build." Steve 2026-10-14: "Villagers
and players should get the same XP".

## What it does

- **The gate** (`foodStore.js wellFedPlate`) opens on food that keeps coming in, not on a full shelf.
  - Over the last 7 day-ends: intake = the pantry's change (`pantryHist`) plus what Haven ate (`eatHistory`). Both are written at the same day-end in `villageEats`.
  - It opens when intake is at least `inOver` (1.1) times what Haven ate, the pantry holds `cushionDays` (2) of that eating, and there is no hunger stretch, ration vote, or hard season coming unprovided for.
  - An old save without 8 day-ends on record stays shut, and nothing says so.
- **The price.** While the gate is open, everyone eating at Haven takes up to `plate` times their need from the pantry, the bearer included. The bigger plate eats the cushion, so a Haven that overreaches closes it again by itself.
- **One stomach for everyone.** The bearer's belly holds `kcalCap` (2400 base, against a 2200 night), and residents have no such cap. The default plate of 1.09 is what the base stomach holds, so a resident and the bearer eat and grow alike. The tests check this.
- **Growth** (`wellFedGrow`) is `growSlope` x (min(ate/need, plate) - 1) XP a night, with fractions carried to the next night.
  - It goes to the track of the person's most-done deed that day. For the bearer, it goes to the System ability they practised most that day, if that outnumbers their deeds.
  - No deed means no growth. It never adds a deed and never lifts a per-day cap.
- **Felt, not named.** The only signs are a line about the food (once a day, when the bearer is at Haven) and the bearer's waking line. No number or percentage is shown.

**Gifts.** Food moving in and out as gifts, theft and trade is already inside the netted intake. A big gift received can open the gate, and that is intended: food is food.

## The count before building (summary.json.gz)

- Setup: base 98e6179853, seeds 85001-85016, 90 days, varied landing, read-only daily probe.
- Measure: days per run each gate would open.

| | capable | playloop |
|---|---|---|
| Pantry gate (Feed it headroom, more than 8 fresh days) | 0.0 (0 of 16 runs) | 3.8 (3 of 16) |
| Intake gate (1.1x, 2-day cushion) | 16.8 (14 of 16) | 18.5 (14 of 16) |
| The same, with a 1.25 plate's price drawn | 10.5 | 13.6 |
| Resident-days with a deed | 79% | 81% |
| Resident-days hitting a deed's cap | 16% | 17% |

- The pantry gate almost never opened, so it was dropped.
- The deed cap rarely binds. The plate's XP adds to the day's practice rather than being swallowed by the cap.
- The default plate is now 1.09, not the 1.25 priced above. The count is repeated on the honest-hunting base before seeds are spent. If the plate then opens on fewer than about 5 days a run, the work stops and the lead hears of it.

## Still to measure (on the honest-hunting base)

- Seeds 85401-85416, then 85501-85564. Probe: `D:/owtmp/w8/eg/mkprobe-wf.js`.
- Report, per bot:
  - the longest unbroken open stretch, and the share of days open after it first opens;
  - the food the plate cost, as a share of what Haven ate;
  - the growth it gave, as a share of all growth, for residents and the bearer separately;
  - power per villager for the well fed, and lost Havens and resident-days for those just coping.
- `growSlope` is picked from these. It should be clearly felt in a Haven that solved food, and should not outgrow what people learn by doing.
- If the plate turns out always on, nearly free and large, the work stops and the lead hears of it.

## Proposals and gaps

- **Proposal, for later (w6's pairings):** a bigger stomach (extra_stomach, food.bank_mult) letting its owner eat and grow more pairs naturally with this. Today the plate is held to the base stomach for everyone.
- **Gap:** villagers' casts earn no practice, which is w6's item. A villager's magic growth here goes through strange-track deeds only. The bearer's casts feed their ability. This falls short of "Villagers and players should get the same XP". When casts earn practice, the same hook (`wellFedPractice`) applies.

## Proof

- `scripts/godpath/test-well-fed.js`: 33 checks, on the quick list.
  - Includes the alignment of the two records over real day-ends (CONTROL: a sum taken a day off misses), a real meal, a real night, the bearer's real Haven meal, and a big gift.
- 15 `well-fed-*` mutants in `scripts/mutants.json`, all killed.
