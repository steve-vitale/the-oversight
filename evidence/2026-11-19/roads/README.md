# The three roads, and chaos to the Table (2026-11-19)

Steve, 2026-11-19:
- "the various levels up to national. This is supposed to represent larger groups of organized efforts, either via cooperative, chaos, or domination at each larger level of stakes."
- "Yes continue with all. Chaos must actually be a viable strategy- how does it get you to the table?"

## How chaos gets to the Table

Each step uses the chaos verbs (`src/js/roads.js`, `src/data/roads.json`):

1. **Plunder:** the war party's new answer. Haven strikes, takes spoils and captives, burns the village's stores and leaves. The village is in disarray for a month.
2. **Set them against each other:** costs 1,500 kcal of gifts and lies, and a lie can be caught. Feuding villages raid each other instead of Haven. A feud inside one foreign realm breaks that realm.
3. **Lead it through them:** take a located titan through a rival's land. The rival bleeds for it, and the titan comes out wounded. A wounded titan needs fewer blades: the need scales with its health, never below 3. This is how a Haven with no allies can kill a titan.
4. **The Storm Front (regional):** two neighbours broken by Haven, with the first fire set at least 21 days earlier. That is the same three weeks a bond takes.
5. **The Broken Crown (national):** a season after regional, if a foreign realm was broken or two villages are in disorder at once. It holds only while the region stays broken, and is lost aloud when it settles.
6. **The Table:** the lesser seat needs regional; the full seat needs national. Both read the rank, not the road. The Storm door (`src/js/table-storm.js`) has two meters: awe (the bar) and alarm (5 fails the door).

The other roads gained:
- **Domination:** a yoked village sends a 3-blade levy to a titan call, whatever it thinks of Haven, and resents each levy.
- **Cooperation:** at national, villages in Haven's realm send twice their quota.

## Found on the way

- **No bot ever answered the national or global beats.** They wait forever, so the climb stalled at the court's door. The reference bot now answers them (R65).
- **The global beat skipped the season rule.** It did not wait a season after national ("GLOBAL 91+", 2026-10-11). It now waits.
- **Titan kills added no audience.** The viewership for a titan kill was written to a field nothing reads. It now counts.

## Tuning along the way (failed pilots kept)

| Pilot | What happened | Change |
|---|---|---|
| 8 seeds, first build (`roads1`, in scratch) | Regional on day 4-5 and global the day after national: a single feud counted as two broken villages at once | Regional waits 21 days after the first fire; global waits a season after national |
| 64 seeds, chaos r1 (`scorecard-chaos-64-r1.log`) | 45/64 won, but national in only 7: the bot found no target most days, and the region was empty by day 60-80 (`probe-chaosvill.js`) | A village in disorder keeps its core of 4, and disorder no longer pulls its people to Haven; the bot spares villages under 5 people or in famine |
| 64 seeds, chaos r2 (`scorecard-chaos-64-r2.log`) | Below | |

## Results: 64 matched seeds 190423-190486, 150 days, varied landing

| Bot | Won | Doors | Seats | Rank reached | Notes |
|---|---|---|---|---|---|
| reference (R65 added), `scorecard-reference-64-r3.log` | 53 (83%) | beloved 13, feared 13, witness 13, indispensable 10, relay 4 | full 41, lesser 12 | national 39, global 14, regional 11 | Round 2 had 48 wins and almost no national: answering the court is the jump |
| reference-chaos, `scorecard-chaos-64-r2.log` | 54 (84%) | storm 41, beloved 6, witness 5, relay 1, feared 1 | full 28, lesser 26 | national 24, global 6, regional 34 | 62 of 64 runs led on chaos; regional by chaos 49 (median day 27), national by chaos 37 (median day 58); 20 titans slain |

Chaos is a road that wins as often as cooperation. Both are above the 35-60% band; that is Steve's call.

The reference row came from a frozen tree taken before the new scorecard context rows existed. The chaos r2 row has them:
- ability uses: 208 per run, 17 distinct abilities used against 6 held;
- choice beats: 11 per run, 87% of picks build-reading.

Phone, prepared scene at 390x844, real touch (`feud-before-r1.png`, `plunder-before-r1.png`, `crown-before-r1.png`, `crown-after-r1.png`):
- **Setup from the console:** the neighbours were made known, a war party mustered, the crown offered, and a foreign realm added.
- **Sowing the realm-breaking feud** broke the realm: "Stonebridge's realm breaks apart".
- **Plunder** left no link, and Emberhold went into disarray (11 to 8 people).
- **Claiming the crown** made Haven national.
- **Failed pilots kept:** `place-r0.png` and `place-r1.png` show the bearer off the Haven tile.

## The wheel (pods Jackpot)

Each spin now leans on something the run built:
- conviction on showmanship;
- finesse on codex breadth;
- the ritual on the System bond.

The base stays at 15%, plus up to 25 points. The buttons say what each spin leans on and whether the odds are good, fair or long. This is the lead's reading: [needs-eyes].
