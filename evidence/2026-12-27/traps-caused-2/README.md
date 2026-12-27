# The net, theft, being seen, and the animal alive in the trap (w5, 2026-12-27)

Agent decisions on the lead's order; not Steve's words. What changed is in
docs/OPEN-QUESTIONS.md, rows "w5 the gill net, theft and being seen, from
causes" and "w5 the animal alive in your trap". The four are measured together,
so this cannot say which of them did what.

## What to expect (written before any run)

- Little for Haven: these are the bearer's own traps, nets and neighbours. The
  bots set few traps and fewer nets, so most of it may hardly show.
- A bearer who has not learned a trap's safe way is hurt every time an animal
  that fights back is in it, where it was 6 in 10 for the snake, about 1 in 3
  for the boar, and never for the rest. If the bots trap much, more health is
  lost at traps, and a weak bearer may die there.

## Terms of the 16, committed before the first run

- Base: 1edbf0bdf9 (traps caused, on the final trap line), src/, index.html and
  sw.js, with scripts/ from the arm. Arm: f47e4ed9be.
- Bots playloop and capable, seeds 92701-92716 (registered by the lead, never
  run before), 125 days, varied landing: 64 runs. Not goal or confirm seeds.
- Read once, when all 64 are in, after traps caused has been read. A run that
  crashed is reported, not dropped.
- **Harm** if, for either bot, the paired 95% interval of arm minus base is
  wholly below zero for resident-days, or wholly above zero for lost Havens.
- **Lost Havens, the lead's count of 2026-12-27:** one that starved out counts
  when the arm loses it and the base keeps it, same bot and seed. Two or more
  of those is unresolved, whatever the interval says.
- No harm at 16 is not proof of none; the interval is reported either way.
- Beside it, no verdict: dawns hurt at a trap, health lost, killed or poisoned
  there; catches stolen from the bearer, taken from theirs, and seen; fish off
  the nets; and all that the traps-caused reader lists.
- Tracers only read the game. By sha1: trace6.js 9bb72cd20b, t62.js c4a86520b4,
  t64.js 8ba1451cfa, run-t2.sh ee45ad3138, read-t2.js 7ab24e3d8d.

## Result (92701-92716, read once, 2026-12-27): no harm by its terms, and two of the four parts were never met

| arm minus base | capable | playloop |
|---|---|---|
| resident-days in the shared window | +2 [0, +5] | -38 [-95, +8] |
| lost Havens, base and arm | 1 and 1 of 16 (the same one, 92716) | 1 and 0 of 16 |
| resident-days, whole run | +11 [0, +27] | -13 [-73, +46] |
| deaths | -0.06 [-0.19, 0.00] | +0.06 [-0.25, +0.44] |
| bearer's catches stolen, a run | 0.56 to 0 | 0.63 to 0.69 |
| taken from theirs, and seen, a run | 0 and 0 | 0.13 and 0.13, both arms |
| health lost at a trap; fish off a net | 0; 0, both arms | 0; 0, both arms |

- By the lead's count no Haven is lost that the base kept.
- **The animal alive in the trap and the gill net were not measured.** In 64 runs
  no bot was hurt at a trap or took a fish off a net, in either arm. Nothing
  here says what they do to a player who uses them; the tests and the phone
  scene show only that they work as written.
- Being seen came up twice in each arm, theft a handful of times: too few to say
  what either does.

Runs: runs-16.json.gz, and runs-16-hurts.json.gz for the traps and nets.
