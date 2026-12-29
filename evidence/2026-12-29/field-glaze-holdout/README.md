# The glaze bot fix, and whether C20's smaller Haven was the bot's (SIM-QUEUE line 18)

Field lane, agent/goal-field. Three arms on the same seeds, playloop, 90 days,
SIM_LANDING=varied, goals-probe with the round 11 observers plus parts-obs.js,
6 processes, 02:28-08:12 on 2026-12-29:

- OLD: 57d2f06e73 (C18-C22 and the glaze fix) with PL_NOGLAZE=1, the old bot;
- NEW: 57d2f06e73, the new bot;
- BASENEW: the base root 9538d80a26 (before C20) with the same new
  scripts/policies/playloop.js copied in. That is the only file that differs
  between the two roots in scripts/policies, sim-harness.js and
  goals-probe.js. The script checks that the base's food.js is the base's.

Seeds: 73101-73164 (64 fresh, none of 5001-5016, 50101-50164 or 27001-27016),
plus 73014, 73033 and 73056, the garden re-check from the round 11 ablation.
Raw output is outside the repo (D:/owtmp/goal/field-out/r11/glz).
summary.json.gz holds every run's outcome, residents, arrivals, plenty, garden
and glass kcal, tasks and the bearer's day parts.

## The pass rule (the lead's)

C20 passes if, under the new bot, the base and C20 are within noise on four
measures: mean Haven size, joins a run-day, plenty days and garden kcal.
Otherwise the cleaning paths are traced before merge.

The rule was applied to the 64 fresh seeds as paired per-seed differences
(mean, standard error, t):

seeds 64 (73101-73164) of 67
| arm | wins | mean size | joins a run-day | plenty days | garden kcal (k) | deaths | leaves | run-days |
|---|---|---|---|---|---|---|---|---|
| OLD | 52 | 16.755 | 0.257 | 30.391 | 1795.718 | 155 | 322 | 68.672 |
| NEW | 54 | 16.989 | 0.263 | 31.438 | 1809.213 | 145 | 307 | 67.172 |
| BASENEW | 48 | 17.185 | 0.265 | 30.656 | 1897.743 | 169 | 345 | 69.641 |

paired, per seed (mean difference, SE, t):
the bot alone, on C20 (NEW-OLD)
  size {"mean":0.234,"se":0.208,"t":1.12}
  joinsDay {"mean":0.006,"se":0.006,"t":1.01}
  plenty {"mean":1.047,"se":1.673,"t":0.63}
  garden {"mean":13.495,"se":96.069,"t":0.14}
  won {"mean":0.031,"se":0.038,"t":0.81}
  deaths {"mean":-0.156,"se":0.138,"t":-1.13}
  leaves {"mean":-0.234,"se":0.245,"t":-0.96}
C20 under the new bot (NEW-BASENEW)
  size {"mean":-0.196,"se":0.48,"t":-0.41}
  joinsDay {"mean":-0.001,"se":0.012,"t":-0.11}
  plenty {"mean":0.781,"se":2.492,"t":0.31}
  garden {"mean":-88.529,"se":212.854,"t":-0.42}
  won {"mean":0.094,"se":0.066,"t":1.43}
  deaths {"mean":-0.375,"se":0.333,"t":-1.13}
  leaves {"mean":-0.594,"se":0.415,"t":-1.43}

re-check seeds, garden kcal (k): 73014 OLD 1313 NEW 2276 BASENEW 5222 | 73033 OLD 2611 NEW 186 BASENEW 3182 | 73056 OLD 0 NEW 22 BASENEW 29

Read:
- **C20 passes.** Under the new bot, C20 against the base is within noise on
  all four measures:
  - mean size -0.20 (t -0.41);
  - joins a run-day -0.001 (t -0.11);
  - plenty days +0.8 (t 0.31);
  - garden -89k kcal a run (t -0.42).
- Wins, deaths and leaves also do not move beyond noise.
- On round 11's seeds, the old bot had C20 4-5% smaller. Under a bot that
  works the garden's light, that gap is not there.
- The bot alone (NEW against OLD, both on C20):
  - every measure moves the right way but within noise;
  - glass-grown kcal 14.2M to 15.8M over the 64 seeds;
  - wins 52 to 54, deaths 155 to 145.
- The re-check seeds are mixed, one seed at a time:
  - 73014 garden 1313k (old bot) to 2276k (new), with the base at 5222k;
  - 73033 2611k to 186k, base 3182k;
  - 73056 about 0 in every arm.
  Single seeds swing far more than the panel's noise. These three were picked
  for their large loss, so they regress.

## Whole panel (compare.js, all 67 seeds)

## line 18: the bot alone on C20 (OLD -> NEW), 67 seeds
| metric | outOLD | outNEW |
|---|---|---|
| runs | 67 | 67 |
| won | 55 | 57 |
| days | 4602 | 4500 |
| deaths | 161 | 150 |
| hungry | 9440 | 8708 |
| resDays | 78344 | 77931 |
| fedKcal | "19070k" | "18400k" |
| endPantry | "28172k" | "30958k" |
| spoiled | "15074k" | "15013k" |
| raid | "2562k" | "2628k" |
| vill | 1841 | 1858 |
| joins | 1152 | 1168 |
| leaves | 333 | 321 |
| tributeKcal | "4990k" | "4934k" |
| feasts | 351 | 350 |
| feastOk | 349 | 348 |
| deathCauses | {"the Black Bear":1,"combat":55,"thirst":3,"aid-runner":5,"ambush":7,"alien_beam":32,"the wild":1,"monster":42,"the Amur Tiger":1,"dehydration":2,"the arena":2,"a stranger":1,"The Influencer":1,"starvation":1,"a wound that wouldn't close":1,"The Cancellation":1,"Big-Eyes":1,"your own pit trap":1,"the Jaguar":1,"the expedition":1,"sickness":1} | {"the Black Bear":1,"sickness":2,"combat":52,"alien_beam":30,"ambush":7,"aid-runner":3,"the wild":1,"monster":36,"the Amur Tiger":1,"Gavel":1,"dehydration":1,"the arena":1,"a stranger":1,"contest":2,"The Spoiler":4,"The Influencer":1,"starvation":1,"a wound that wouldn't close":1,"The Cancellation":1,"Big-Eyes":1,"your own pit trap":1,"the expedition":1} |
| medianWinDays | 67 | 63 |
| levelsPerVillager | 4.61 | 4.5 |
| abilPerVillager | 3.05 | 3.03 |

seeds whose outcome moved (24 of 67): 73014 W63->W61, 73033 W60->W64, 73056 W84->W76, 73105 L90->W63, 73106 W75->W71, 73111 W68->W58, 73112 W68->W63, 73116 W60->W59, 73118 L64->L90, 73120 W85->L90, 73122 W68->W54, 73134 W67->W69, 73135 W60->W75, 73137 W70->W54, 73138 W66->L90, 73140 W76->W80, 73141 L90->W54, 73144 W71->W69, 73150 L90->W65, 73151 W84->W77, 73157 W71->W75, 73158 W72->W73, 73159 W73->W61, 73164 L90->W72

## line 18: C20 under the new bot (BASENEW -> NEW), 67 seeds
| metric | outBASENEW | outNEW |
|---|---|---|
| runs | 67 | 67 |
| won | 50 | 57 |
| days | 4687 | 4500 |
| deaths | 171 | 150 |
| hungry | 10730 | 8708 |
| resDays | 82805 | 77931 |
| fedKcal | "19205k" | "18400k" |
| endPantry | "29593k" | "30958k" |
| spoiled | "18727k" | "15013k" |
| raid | "2696k" | "2628k" |
| vill | 1937 | 1858 |
| joins | 1249 | 1168 |
| leaves | 363 | 321 |
| tributeKcal | "5438k" | "4934k" |
| feasts | 360 | 350 |
| feastOk | 360 | 348 |
| deathCauses | {"combat":63,"contest":3,"The Spoiler":2,"monster":40,"the wild":3,"alien_beam":32,"The Cancellation":1,"ambush":8,"the Black Bear":1,"aid-runner":4,"dehydration":2,"sickness":1,"The Timeslot":1,"Gavel":3,"the Eurasian Badger":1,"starvation":1,"a stranger":1,"the Jaguar":1,"the expedition":1,"the Canada Goose":1,"The Rerun":1} | {"the Black Bear":1,"sickness":2,"combat":52,"alien_beam":30,"ambush":7,"aid-runner":3,"the wild":1,"monster":36,"the Amur Tiger":1,"Gavel":1,"dehydration":1,"the arena":1,"a stranger":1,"contest":2,"The Spoiler":4,"The Influencer":1,"starvation":1,"a wound that wouldn't close":1,"The Cancellation":1,"Big-Eyes":1,"your own pit trap":1,"the expedition":1} |
| medianWinDays | 67 | 63 |
| levelsPerVillager | 4.31 | 4.5 |
| abilPerVillager | 2.94 | 3.03 |

seeds whose outcome moved (65 of 67): 73014 W80->W61, 73033 W60->W64, 73056 L90->W76, 73101 L90->W48, 73102 W70->L81, 73103 W76->W65, 73104 W67->W82, 73105 W77->W63, 73106 W82->W71, 73107 L90->W70, 73108 L51->W63, 73109 W84->L90, 73110 W49->W57, 73111 W59->W58, 73112 W69->W63, 73113 W44->W63, 73114 W68->L90, 73115 W84->W71, 73116 L90->W59, 73117 W51->W56, 73119 W67->W79, 73120 W71->L90, 73121 W64->W57, 73122 W66->W54, 73123 W81->W59, 73124 W72->W68, 73125 W65->W51, 73126 W63->W60, 73127 W47->W46, 73128 L49->W55, 73129 L54->W72, 73130 W60->L90, 73131 W65->W68, 73132 W77->W56, 73133 W55->W79, 73134 W78->W69, 73135 W62->W75, 73136 W59->W58, 73137 W63->W54, 73139 W56->W53, 73140 W74->W80, 73141 W84->W54, 73142 W61->W81, 73143 L90->L69, 73144 W78->W69, 73145 W68->W53, 73146 L14->W60, 73147 W78->W88, 73148 W73->W61, 73149 W72->W63, 73150 W58->W65, 73151 W62->W77, 73152 L90->W61, 73153 W45->W55, 73154 W65->W76, 73155 W67->L90, 73156 W65->W79, 73157 W81->W75, 73158 L90->W73, 73159 L90->W61, 73160 L85->L11, 73161 L90->W76, 73162 W62->W67, 73163 W70->W60, 73164 L90->W72
