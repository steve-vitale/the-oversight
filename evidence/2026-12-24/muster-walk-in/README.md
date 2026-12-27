# Blades who came by muster walk in

2026-12-24, w14. Branch `agent/w14-muster-close`.

**What was wrong.** People who agreed to march on a titan or the Network stood
where they were placed at the edge of the fight and did nothing for most of it.

**What changed.** They walk in to where they can act, by their own temper, and
do not walk onto a square that is marked for a blow.

**Result: no clear harm, shorter fights, no more wins.**

Capable bot, 180 days, seeds 82301-82332, the same seeds in every arm.
"Base" is before the change, "shape" is this branch. A third arm, "brave"
(everyone fights as a brave person would), was measured and is not merged.

| | base | shape |
|---|---|---|
| Runs that won at the Table | 23 of 32 | 22 of 32 |
| Havens lost | 5 | 3 |
| Boss and Network fights | 183 | 199 |
| of those won | 118 | 125 |
| rounds in the middle fight | 15 | 12 |
| fights of 120 rounds or more | 9 | 2 |
| blades' turns spent waiting | 58% | 34% |
| blades lost, of those who came | 10% | 9% |

Shape minus base, a run, with 95% intervals:

| | |
|---|---|
| Table won | -0.03 [-0.22, 0.19] |
| Havens lost | -0.06 [-0.16, 0.00] |
| Blades lost | -0.38 [-3.47, 2.97] |
| Titans slain | 0.00 [-0.34, 0.34] |
| Bearer deaths | -0.38 [-0.81, 0.03] |
| Days | 0.69 [-1.31, 2.72] |

Every interval includes no change. Fewer bearers died in the shape arm, but
the interval does not rule out chance, so this is not a claim that they die less.

**A count to read with care.** The panel's "no legal step" looked only at the
eight squares next to the bearer. A bearer with a free square two steps away
was counted as shut in. The trading-places panel counts both.

**Not measured.** The play-loop bot, and how a crowded fight feels on a phone.

`runs.json.gz` has one row a run for all three arms.

## Correction, 2026-12-24: the road bot shut its friends in

Every run here with the road bot set `noFlee` on its own titan fights. The bot
meant its bearer only; the engine reads it as a sealed fight for everyone. A
friend whose fight had turned hopeless, or who had just taken a blow they could
not take twice, could not leave. Frightened people and cautious ones who were
hurt still could, and some did. Fixed on agent/w14-bot-people.

It was so in every arm, so no arm was favoured by it directly. In doubt, as
levels and as differences between arms: blades lost and turns spent waiting, friends' deaths, and the length of titan
fights. What a game with the way out open would show is not measured.
