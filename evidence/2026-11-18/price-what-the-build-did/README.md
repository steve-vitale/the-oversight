# The Table prices what the build did (2026-11-18)

Steve 2026-11-17 picked "Both, war first" (STEVE-ANSWERS): make the war
dangerous, measure it (`evidence/2026-11-17/war-comes-home/`), then rework
what the Table prices.

## Why

At the door (`../../2026-11-17/war-comes-home/probe-price-12seeds.jsonl` and
the 64-run scorecard) nearly every run had faced wave 5 (+3), held 6
abilities (+1) and had 6+ synergies active (+1/+2): those terms filled with
time, so almost every run opened like an incredible build. What differed
between runs: wave-4/5 kills (2-5 / 0-3), synergies discovered (7-18) and
ability levels (most abilities still level 1).

## What changed

`table.js tableRunFacts` adds three facts; `table-beats.json price.terms`
reads them in place of wave / synergies / abilities (the old facts are still
read for the door reads):
- `lateKills` — wave-4 kills by Haven's people, wave-5 kills count double:
  10+ +3, 6+ +2, 3+ +1, 1+ 0, none -3.
- `discovered` — synergies discovered by use: 16+ +2, 11+ +1, 7+ 0, else -2.
- `practice` — ability levels above 1 (6 uses to level 2, 12 more to 3):
  6+ +2, 3+ +1, 1+ 0, none -1.
`barAdd` stays 5. Tests: `test-table-early-and-tiers.js` (new control: wave
5, 6 abilities and 9 synergies in play buy nothing on their own),
`test-table-losable.js` (strong fixtures now carry kills, discoveries and
practice; DESIGN CHANGE ON PURPOSE).

## Measured (reference bot, 150 days)

| | rout (`d71373634`), matched | price, matched 190423-190486 | price, holdout 290423-290486 |
|---|---|---|---|
| won /64 | 56 (88%) | **37 (58%)** | **37 (58%)** |
| villages lost | 2 | 2 | 4 |
| doors sat and lost | 0 | 16 | 20 |
| mean ended run (days) | 87 | 101 | 97 |
| full-seat share of wins | 32% | 51% | 43% |
| doors taking 5%+ of wins | 5 | 4 | 3 |
| distinct gods | 6 | 6 | 8 |

Opening prices now spread from -3 to +11 (matched). Sittings at or after
the bot's day-125 give-up: 23 of 58 matched (9 won), 25 of 57 holdout
(5 won). Raw: `scorecard-price64.json.gz`, `scorecard-price-holdout64.json.gz`.

## Findings

1. Both seed sets land at 58%, inside Steve's 35-60% band for a strong
   player, and run length lands inside 80-120 days.
2. About 40% of sittings are the bot giving up at day 125 with a weak
   price; most of those lose. The bot does not practise its abilities or
   hunt late-wave monsters for the price; a player who reads the door line
   can. That is a bot limit, not a door rule.
3. Fewer doors carry the wins (3-4 at 5%+, target 5) and there are still
   no dark wins.
4. The door list's new price words ("late-war kills", "synergies
   discovered", "ability levels earned by practice") were not inspected on
   a rendered phone screen.
