# Pearl millet and Sorghum get rice's cooking fields: terms, before any run

The lead's call, 2026-12-26 (agent decision, not Steve's words).

## The fault

In the one region that stocks them (africa_sahel_savanna, the starting
pantry), Pearl millet and Sorghum were `safe: false` with no `rawKcal`,
`cookedKcal` or `needsCooking`. So:
- no fire made them safe (Game.fireMadeSafe needs rawKcal or needsCooking):
  the village's cooked meals gave everyone who ate them the 0.2 gut dose
  of suspect food, as if spoiled;
- the bearer could not cook them (cookFood reads rawKcal);
- their pack row showed no marker at all.

## The change (data only)

They get the same fields as rice, from real food values, anchored on the
rice row (raw 200, cooked 350 a scoop; white rice, raw, 365 kcal per 100 g,
USDA SR Legacy):
- Pearl millet: "Millet, raw", 378 kcal per 100 g (USDA SR Legacy; the
  entry is not species-specific). 200 x 378/365 = 207 -> rawKcal 210;
  350 x 378/365 = 362 -> cookedKcal 360. kcalEach is rawKcal, as for rice:
  180 -> 210.
- Sorghum: "Sorghum grain", 329 kcal per 100 g (USDA SR Legacy; newer USDA
  data give about 339, which rounds the same). 200 x 329/365 = 180 ->
  rawKcal 180; 350 x 329/365 = 315 -> cookedKcal 320. kcalEach 170 -> 180.
- Both `needsCooking: true`; `safe: false` stays (raw, they are as risky as
  raw rice).

The Sahel starting pantry rises by 30 x 70 + 10 x 60 = 2,700 raw kcal, and
cooked meals of it give cooked value and no dose.

## What it is measured with

- Arms: O = lead/next f68a0f3f3b (this branch's base) and M = this branch
  at f64a3774b4 (the data change, its check and its mutant only). Both
  carry the same bot overlay: scripts/policies/pack-eat.js, competent.js,
  capable.js and playloop.js as at agent/w11-pack-eat-bot e46042fc01 (the
  item-by-item eater with Cook; no policy file differs between that
  branch's base a84b4bce75 and f68a0f3f3b). Neither arm uses Game.eat().
- Bots: capable and playloop.
- Region: africa_sahel_savanna only (the only region with either grain),
  forced by the probe (debugRegion), 120 days, 16 fresh seeds
  727101-727116, both bots: 64 runs.
- Probe: armprobe5.js (the food-rule probe v2, plus pantry takes, daily
  tile, and v5's grain counts: village raw and cooked meals and units by
  grain, villagers made ill by a meal that dosed them with either grain,
  the bearer's raw and cooked units by grain and harm with them).
- Exposure first: runs in which someone eats either grain. At least 10 of
  the 32 matched pairs must have it in either arm, or the 16 is reported
  as without exposure. Read-outs are on all 16 and on the exposed pairs.

## Reported

- Guards (a guard fails if the matched 95% interval lies wholly on the
  harmful side): shared-window resident-days, lost Havens, bearer deaths.
- By grain, both arms: raw meals, cooked meals, illness with it (village
  and bearer).
- Also: kcal per head per day, hunger per resident-day, wins.
- Expected direction: fewer bad bellies in Sahel, slightly more food.
  Wins moving either way are investigated, not taken as a verdict.
- Cleared by the lead 2026-12-26 with the bot-with-Cook change above.
