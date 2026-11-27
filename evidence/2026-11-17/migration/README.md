# Moving between villages is not cooperative (2026-11-17)

Steve 2026-11-17, on the first build (`de1392aa1`, villages politely gave up
anyone above 6): "It's not necessarily cooperative. I think you built that
mechanic wrong." Asked which way people should move, he picked all three
offered options: they choose to leave, taken by force, both directions
(STEVE-ANSWERS 2026-11-17).

## What changed (data: `src/data/migration.json`)

- **They choose to leave.** A village is not asked and has no floor: it can
  be emptied (`extinct`, said aloud). Each person it loses to Haven costs
  its opinion of Haven (`lossOpinion` -8, doubled when taken). People choose
  Haven only when it looks better than home (`migrantDrawn`): Haven has room
  under its housing and is not hungry, and their village is in famine
  (pulls twice as hard) or stands lower than Haven.
- **Taken by force.** A Haven strike (`hierarchy.js answerRaid`) carries off
  1-2 of the target's people at trust 0 (`takeCaptives`); they remember
  home. A raid that overruns Haven's held treeline (`villageAgency.js`,
  outnumbered) carries one of Haven's people (never the bearer) to the
  raiders' village (`carryOff`). A village that has lost people to Haven and
  holds opinion below -20 may raid Haven (grudge raid, 4%/day, same cooldown).
- **Both directions.** A Haven villager walks out (`migrationDaily`, 4%/day,
  one a day) below trust 12, or below 40 while Haven is crowded or hungry;
  captives walk home. Nobody walks in their first 14 days in Haven (the
  founders count from day 1). Whoever leaves Haven alive (fled, splinter,
  exiled, taken, left) lands in a real village (`removeVillager` wrap ->
  `migrantLands`), so the region's head-count is conserved except for deaths.

Proof: `scripts/godpath/test-finite-people.js` (36), with failing controls
(a gate that moves nobody leaks a person into the region; without the
landing a leaver vanishes; no grudge, no raid; room and food, a lukewarm
villager stays). `test-boot-data-version.js` counts 51 boot JSON files
(migration.json). `test-person-trust-20261108.js` re-pinned (HUNT 1 -> 0).

## Measured (reference bot, seeds 190423-190486, 150 days)

| | build gate (`5ce0bfdc2`) | cooperative (`de1392aa1`) | no floor, no draw | draw, no grace | **draw + grace (this)** |
|---|---|---|---|---|---|
| won /64 | 60 | 56 | 60 | 51 | **56** |
| villages lost | 0 | 2 | 0 | 2 | **2** |
| doors sat and lost | 0 | 0 | 0 | 1 | **4** |
| mean ended run (days) | 77 | 88 | 86 | 84 | **87** |
| Haven at run end | 31 | 17 | 28 | 19 | **20** |

Raw: `scorecard-mig64.json.gz` (this), `scorecard-nofloor64.json.gz`,
`scorecard-draw-nograce64.json.gz`. Between the last two columns only the
14-day grace differs; 51 vs 56 is about the run-to-run noise of a 64-seed
round, not a measured effect of the grace.

Six seeds probed (`probe-movement-6seeds.txt`, `probe-pop.js`, the draw
build before the grace): Haven took in 13-27 people and lost 1-5 by walking
out; 0-3 grudge raids a run; every village's opinion of Haven ended between
+17 and -75; one seed emptied every village and lost the run.

## Findings

1. People now move both ways, by choice and by force, and a strong Haven
   makes enemies of the villages it drains. Haven ends near its housing.
2. Wins stay far above the 35-60% band (88%). The door was lost 4 times in
   64, the first door losses on this seed set.
3. No holdout round, no maker/merchant/caregiver panel. The bots never
   strike another village, so captives were not seen in natural play.
4. The changed lines (arrival "walks in from", the wayfarer "only passing
   through" reason, the emptied-village line) were not inspected on a
   rendered phone screen; the phone receipts cover the standard flow only.
