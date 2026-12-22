# The hunting reads do something (sense review 2026-12-17, item 3)

Commit 651bfe69a. Steve: "Decisions, not chores." / "If you don't know, it
doesn't show."

- **Track reads the bolt.** It gives where a struck animal would really run
  from where you stand. This uses `food.js preyBoltPreview`, which applies
  preyReaction's own rule. While the animal is tracked, the strike row says
  the line as you move ("would bolt north, to the edge" / "boxed in: nowhere
  to run"). You can then stand where its way out is blocked.
- **Read Sign** records an unknown habit in the codex
  (`codex.animalHabits`), and its cue shows from then on. On a habit you
  already know, it lowers the animal's notice by 0.2.
- **Read the Beast** teaches the animal: a long look counts as one more
  meeting, and three meetings make it known.
- **Each read is hidden when there is nothing to read.** That covers no
  animal, an animal already read, an animal you know, and a spent animal.
  Line Up Clean Shot is hidden once the shot is lined up. A hidden read
  pressed anyway is refused and levels nothing.

## Measurement

This uses the reviewer's player probe (probe3), with playloop on seeds
61031-61036 for 75 days. These are not goal seeds.

| read | before: presses (kcal) | after: presses (kcal) |
|---|---|---|
| Read Sign | 286 (-26,608) | 61 (-5,296) |
| Track | 259 (-24,016) | 58 (-5,050) |
| Line Up Clean Shot | 277 (-4,155) | 93 (-1,395) |
| Read the Beast | 19 (-2,216) | 7 (-1,100) |
| **all four** | **841 (-57k kcal)** | **219 (-12.8k kcal)** |
| hunts attempted / kills | 55 / 23 | 70 / 29 |

The run covered 530 days before and 565 after.

Presses fell by 74%, and the bot now presses only when a read is offered.
The bot's hunting went up a little: 70 hunts against 55, and 29 kills
against 23. Part of that is the 6.6k day-kcal per run that no longer goes
on reads.

Not measured here is whether a human uses the bolt line to box an animal
in. The playloop bot does not read the strike row. That is a feel question
for a phone playtest.
