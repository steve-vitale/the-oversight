# Bearer meal: the 64 on 79801-79864 (registered 2026-12-24, before any run)

Registered by w8 before any of these seeds was run, on the lead's order
("Go to the 64 on 79801-79864, both arms on 492ed13d6d").

## Arms

- **base**: lead/next 492ed13d6d.
- **FF**: agent/w8-bearer-meal-492 at 43cc198c66, which is 492ed13d6d plus the
  14-day newcomer clock, the table by need and option (ii) (the price part
  served past the fed line, paid first the next night, and counted in the
  burn clock). The branch tip a83255908a differs from 43cc198c66 only in
  scripts/mutants.json, so src/ is the same.

## Runs

- Seeds 79801-79864 (64), each in both arms, with the bots playloop and
  capable-answers: 256 runs.
- 120 days, SIM_LANDING=varied, ARM=none. The observer is
  scripts/hprobe8.js, the same file in both roots. It is hprobe6 plus
  read-only blocks: water (hprobe7), death context, and a price column in the
  bearer-night rows. hprobe7 was checked against hprobe2 on 79307 over 40
  days: no field differed. hprobe8 is checked the same way, and against the
  79901-screen output for 79915 and 79906, before any of the 64 is counted.
- Raw output goes to D:/owtmp/w8/m6. Only the summary is committed.
- Files written as .part are renamed only when complete. A half-written file
  is never counted.

## Merge rule (per bot; decided now)

These are measured per bot and paired by seed (FF minus base), with 95%
bootstrap intervals:

1. **Lost Havens.** Harm if the interval for the difference lies wholly
   above 0.
2. **Resident-days.** Harm if the interval for the difference lies wholly
   below 0.

No harm on both bots: bearer-meal merges after cistern-water, in the lead's
order. Harm on either: no merge; report to the lead.

## Named watch (reported in full; not a gate by itself)

1. **Bearer deaths per 1,000 bearer-days, by cause group.** The groups are:
   - big cats (tiger, jaguar, lion, leopard, panther, cougar);
   - bears;
   - other animals and "the wild";
   - people (strangers, the arena);
   - thirst;
   - hunger;
   - sickness;
   - the night;
   - other.

   This watch exists because the 79901 screen leaned the wrong way in
   playloop (3.9 to 5.4) and the right way in capable-answers (9.3 to 5.1),
   and six of its eleven playloop deaths came from two seeds. So each group's
   count is given with each seed's largest single contribution shown. No seed
   is removed.
2. **For each bearer killed by an animal**, in both arms:
   - where it happened (tile, and distance from Haven);
   - why they were out (the bot's journey kind and target);
   - health, kcal and hydration on leaving;
   - nights fed before: consecutive nights at or above 95% of full need, and
     fed nights of the last 7.

   This is meant to answer "does a fed bearer go out more?" directly, with
   departures per bearer-day also given for each arm.
3. **Bearer kcal against full need, plus the ability price.** The ratio is
   split into the meal eaten (ate minus price) over need, and the price
   over need. A ratio above 1 is fine only if the extra is the price.

The rates are given per run, per resident-day and per bearer-day.

## Spent seeds

79801-79864 are used here, for the final bearer-meal version only.
