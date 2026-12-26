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

- Arms: lead/next f68a0f3f3b (O) against this branch (M), each with the
  item-by-item bot overlay (agent/w11-pack-eat-bot's pack-eat.js and its
  three wired policies) laid on both, so neither arm uses Game.eat().
- Bots: capable and playloop.
- Region: africa_sahel_savanna only (the only region with either grain),
  120 days, 16 fresh seeds 727101-727116, both bots, 64 runs.
- Exposure first: runs in which either grain was eaten (bearer or
  village), counted from the probe's intake book; read-outs below are on
  all 16 and on the exposed runs.

## Reported

- Guards (a guard fails if the matched 95% interval lies wholly on the
  harmful side): shared-window resident-days, lost Havens, bearer deaths.
- Also: village bad-belly cases, bearer "suspect" harm events, kcal per
  head per day, pantry kcal, hunger per resident-day, wins.
- Expected direction: fewer bad bellies in Sahel, slightly more food.
  Wins moving either way are investigated, not taken as a verdict.
- No run starts until the lead clears these terms.
