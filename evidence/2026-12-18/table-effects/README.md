# Table answers read from the rules: gain check (w6, 2026-12-21)

## What changed

The capable bot used to answer a Table beat from a list of light and dark
words. Commits 1753f0c97e and a87c4bcd48 change it to read each answer's
effect on the door's main meter from the rules. It reads them **as a player
who has sat before**, on the same footing as `doorMargin` and
`Game.tableBar` (option (b) in the lead's call). The averse arm and the
play-loop bot use the same capable code.

- The screen still shows only `{id, label}` and the bar. Whether the game
  should print answer effects is option (a), kept for Steve ("If you don't
  know, it doesn't show").
- table.js is not touched.

The rules the bot follows:

- An answer that would fail the door is never taken.
- At or over the bar, an answer that drops the main meter under it is never
  taken. This is w5's "never spend the main meter when you're at the bar".
- Under the bar, the bot takes the answer that raises the main meter most.
- The words are used only when no effect can be read.

## A bug the gain check found in 1753f0c97e, fixed in a87c4bcd48

Reading a *computed* answer effect ran it.

- The Relay answers push the switchboard button. That means real backfires,
  grounding and rolls.
- The Defiant answers name a person who leaves, or ship a real tribute from
  the pantry.

On 73001-73016, two averse Relay runs were quarantined after three backfires
the bot never pressed: 73008 at beat 2 and 73015 at beat 1. The words-only
bot failed those runs later, at beat 4.

The fix: plain-object effects are still read on every path. Computed effects
are read only on the paths whose computed effects are pure rules over the beat
copy. Those are feared, beloved, witness, indispensable, assimilated and
storm; I checked each by reading the path's source. Relay and Defiant answers
fall back to the words.

| Knob | What it gives |
|---|---|
| `CAPABLE_READ_EFFECTS=acts` | The old reading that ran the acts (the control) |
| `CAPABLE_READ_EFFECTS=0` | The words-only bot |

**Limit:** the pure-path list was set by reading the source. A new path, or a
new computed answer that acts on the world, needs to be checked before it is
added to `RULE_PATHS`. A path that is not on the list is safe by default: its
computed answers are not read.

## Gain (non-goal seeds 73001-73016, 150 days, averse and capable)

The runs used `capdrive.js` driving w5's read-only `D:/owtmp/w5/r4/tp.js`.
They are a gain check, not the test. The averse arm is w5's scratch
`averse.js`, byte-identical in both trees.

| Arm | Words only (=0) | Reads rules (a87c4bcd48) |
|---|---|---|
| averse: won / lost / full / lesser seats / deaths / alive | 1 / 4 / 10 / 2 / 66 / 106 | 1 / 4 / 10 / 2 / 66 / 106 |
| capable: won / lost / full / lesser seats / deaths / alive | 1 / 9 / 6 / 0 / 77 / 65 | **2** / 9 / 6 / 0 / 77 / 65 |

- **Capable 73007** went from downgraded (Beloved, audience 17 of 19) to won.
  The run is otherwise identical: day 125, 10 alive.
- **The main meter at the fail rose in 10 of the 15 runs downgraded in both arms.** In
  the other 5 it stayed the same; it never fell. Examples:
  - Indispensable leverage: 4→9, 5→10, 9→11, 12→14, 14→16, 15→17.
  - Witness swing: 14→17, 13→16.
  - Beloved audience: 5→7, 13→15.
- The Feared runs (terror 13 or 15 of 17) and the Relay runs are the same as
  words-only. The Relay is now words-only by design.
- **Nothing else moved.** Seats, deaths, alive and villages lost are identical
  in every pair. The answers change only the Table walk.
- With the bug (1753f0c97e), there was the same +1 win, but the two Relay
  runs were quarantined earlier. After the fix, both Relay runs match the
  words-only bot.

## What this does not fix

15 of the 18 seated runs are still downgraded, mostly at beat 3. The main meter is
short by 1 to 12. Reading the answers cannot add what the run did not bring to
the Table. The remaining gap is the meter the walk starts with: w5's r4 finding
on famine and seat timing.

## Proof

- `scripts/test-capable-table-effects.js`: 11 checks, on the green list.
  - Real Feared and Beloved beats on non-goal seed 73016, with the words-only
    control.
  - The Defiant tribute beat: reading the answers leaves a 25-unit pantry
    whole. The `=acts` control ships the tribute.
  - The Indispensable cage rules are still read.
- Mutants, all killed:
  `instruments-capable-table-{effect-unread,spends-at-bar,under-bar-flat,rules-unwatched,reads-acts,rules-unread}`.

`summary.json.gz` holds the totals and the per-run Table rows for all three
arms (words only, reads acts, rules not acts). Raw runs are in
`D:/owtmp/w6/probe/{be0,beN,beR}`.
