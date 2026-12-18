# Work the ground: one decision instead of pressing patch after patch

Lead, 2026-12-17, from w13's grind audit (agent/w13,
evidence/2026-12-17/decisions-not-grind, row 6): away from Haven, the same
place's forage patches were pressed one after another until the place was
empty, about 0.85 presses a day. Steve: "We want the player making
decisions, not just grinding out resources constantly." One decision should
work the patch, with its yield coming from time spent and the patch's real
stock. Keep the fieldChoices form.

Commits: 8eef0431d (the choice), bc610f424 (two lengths), 376d4cba7 (the
play-loop bot treats a stay as its whole forage at that place).

## What changed

- When a place has two or more safe patches, fieldChoices offers **Work
  the ground until <next part>**. From dawn or midday it also offers
  **until <the part after>**. Each promise says how many patches the time
  allows ("time for about 7 patches").
- One press sweeps the best safe patch, then the next. Each sweep is the
  engine's own forage (`cellInteract` -> `doAction('forage')`, 16 ticks on
  the real cells). It stops when:
  - the chosen part turns;
  - the safe green is gone;
  - the pack is full;
  - or something interrupts (an encounter, a fight, a monster seen).
- Yield is set by time and stock. Near the end of a part it takes less.
  Staying through the next part takes more, and ground worked past what it
  can give erodes (`stripGround`'s own rule).
- Ground with a plant you know to avoid is left alone.
- The patch rows stay. Which green to take is the other decision.
- The play-loop bot picks the length that ends at its own turn home.
  After a stay it does not press patches.

Test: `scripts/godpath/test-forage-work.js` (quick, 19/0 on 9101, 7 and
42). Mutants (all killed):
- `forage-work-no-time-stop`
- `-takes-avoid`
- `-one-sweep`
- `-offered-single`
- `-promise-wrong`
- `-ignores-encounter`
- `-long-stay-short`

## Presses, before and after (w13's press ledger)

Instrument: agent/w13's `scripts/fun-probe.js` press ledger (e21d1463d)
over this branch's trees. Run: playloop, seeds 33001-33008, fixed landing,
150 days, one run per seed. Raw output is on D:; per-run ledgers and
counters are in summary.json.gz.

| | Before (9341baf1c) | One length (8eef0431d) | Two lengths (bc610f424) | After (376d4cba7) |
|---|---|---|---|---|
| game days survived (8 runs) | 919 | 817 | 865 | 909 |
| forage days | 206 | 191 | 205 | 212 |
| patch presses away | 700 (0.76/day) | 329 (0.40) | 255 (0.30) | 8 (0.009) |
| work presses | 0 | 227 (0.28) | 275 (0.32) | 282 (0.31) |
| forage presses per forage day | 3.40 | 2.91 | 2.59 | 1.37 |
| sweeps (ground worked) | about 700 | 541 + 329 | 544 + 255 | 571 + 8 |
| presses a day, all | 34.9 | 36.1 | 36.4 | 35.5 |
| decisions a day | 18.7 | 20.0 | 19.3 | 20.4 |
| chores a day | 16.2 | 16.2 | 17.1 | 15.1 |
| Havens kept / won | 4 / 2 | 4 / 1 | 7 / 2 | 6 / 3 |

Readings:
- The intermediate arms show why the last two commits exist:
  - With one length, the bot stayed until midday, but its turn home is
    dusk, so it pressed patches through midday.
  - With two lengths, it pressed the ground to avoid after each stay
    (253 presses on 244 days).
- About as much ground is worked after as before (579 sweeps against about
  700 presses) with 60% fewer forage presses on a forage day.
- Havens kept and wins move with the runs, and 8 seeds cannot tell them
  apart. goals-eval on the final tree is the gameplay check (see the
  final report).

## Not done

- Not seen on a phone. The place screen gains one or two rows in its forage
  group (playloop-field.js renders every field choice). docs/PHONE-FRAME.md
  asks for a fresh receipt; phone-frame-proof-update.js is not run in this
  lane.
- Hunting reads (row 6's skill half, S14) were handled earlier this round
  (651bfe69a): a read shows only when there is something to read.
