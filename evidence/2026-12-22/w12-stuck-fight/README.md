# A fight that never ends: the Stranger across the water (w12, 2026-12-22)

w10 found it on seed 9641 (playloop, 90 days, varied landing). On day 55 the
bot pressed Hold still 20,823 times against `ap_howl`. That Stranger stood
"stunned" at 90/90 HP for 200+ rounds, with a party of five. Seed 9663 did the
same about 2,400 times.

## Reproduction

`probe.js` (here) runs the play-loop policy. It dumps the fight once one day
passes N presses.

- **w10's tree (`D:/owtmp/w10/cand`, older than 14ad2231de).** Day 55 reached
  20,824 presses.
- **The garden tip.** Seed 9641 does not stall there. That is RNG divergence;
  the code causes below are all present on the tip.

The dumped fight: a 9x9 field split by water. The only crossing is a bridge
on row 1. The Stranger stood at (0,2) and the player at (5,5); the walk
between them was 11-12 steps. The player had 2 moves left, and the
villagers held next to the player.

## Three causes

1. **No Stranger ever walked a square.** This dates from 2026-10-08.
   - `tbAlienTurn` step 5 called `tbStepToward`. That function names a square
     and moves no one; the beasts' turns set mx/my themselves.
   - The loop broke on `!st.moved`, a field that is never returned.
   - So "closes in, patient and unhurried" was said over a body that stood
     where it was placed.
   - Fix: the step is taken (`m.mx = st.x; m.my = st.y`). **[needs-eyes]:**
     every Stranger now really closes in and strikes, as the code's own
     comment says they should.
2. **Every fighter stepped by straight-line distance** (`engine/combat.js
   stepToward`).
   - Across water no step is nearer as the crow flies, so the walker stands at
     the bank.
   - The villagers used the same step, so they never closed either.
   - Fix: a shortest-walk field (`routeField`, an 8-direction search over the
     same blocked callback). The straight step is kept whenever it lies on a
     shortest walk, so on open ground every step is the old one exactly (the
     test checks every square). Otherwise the step is the first of the walk
     round. With no walk at all, the old straight step stands.
3. **The card had no way to close across water** (`fightChoices.js`).
   - "Toward it" picked the square nearest in a straight line, which is the
     bank. From the bank no square is nearer, so only Back off was offered.
   - Fix: when the nearest-looking square is not on the shortest walk, the
     choice is "The way round". It shows the steps of this turn, then how many
     remain, and is checked against `findPath`. Its check kind is `route`, and
     `test-fight-choices.js` now verifies it.

There was a fourth fault, the stun. `tbAlienTurn` never read `m.stunned`, so
a stun cost a Stranger nothing and never wore off; that is the stale
`stunned:1`. Now the stun costs the turn and wears off, as it does in
`tbMonsterTurn`. Bleed, burn and poison tick at the start of the turn
(`seTickFighter`). No fear roll was added. A build that locks a Stranger down
now wins the turns it bought.

## Could a player get stuck? Not a hard softlock

On that card the player still had:

- **Escape:** Run with what you carry, and Drop the pack.
- **Talk:** Beg, Intimidate, Reason.
- **Other actions:** Calm, Shout, Study.

So a player could always leave. They could not win or lose by fighting,
though: the foe never came and the card offered no way to it. The bot's fault
was only that it did nothing besides Hold still in a fight that could not
move. With the causes fixed, the fight moves.

## After the fix (w10's tree plus this patch, `probe3.js`)

Seed 9641 ran to day 124 with the bearer alive. Day 55 now takes 12 presses,
and the busiest day takes 18. Seed 9663 ran to day 101, and no day passed 26
presses. The pre-fix 9663 run under this probe was stopped to keep to one
node process. See `summary.json`.

## Proof

- `scripts/godpath/test-stuck-fight-way-round.js` (green list, quick): 17
  checks, each with a failing control.
- Mutants, all killed with `--par 1`:
  - `stuck-fight-stranger-stands`
  - `stuck-fight-straight-step`
  - `stuck-fight-card-no-way-round`
  - `stuck-fight-stranger-stun-ignored`
- No goals-eval, and no goal or confirm seeds were used.

## Lead's panel before merging (2026-12-23)

Tip 8a55de4663 against the same tip with this branch; 64 paired non-goal
seeds 66101-66164, 120 days, varied landing. Plan and stop rule were written
before any run. The stop rule was not met.

| | playloop before | after | capable before | after |
|---|---|---|---|---|
| Havens lost | 9 | 12 (p 0.58) | 8 | 8 |
| Wins | 34 | 35 | 9 | 6 (p 0.45) |
| Human deaths a run, difference (95%) | | -0.08 (-1.23 to +1.07) | | -0.25 (-0.98 to +0.48) |
| Deaths by alien beam, all runs | 136 | 87 | 22 | 13 |

No sign that Strangers who walk cost more lives. Beam deaths fell; the
likely reasons are turns spent walking and stuns that now cost turns, but
neither was isolated, and causes were not a planned test. 64 pairs do not
rule out a rise of about 15 points in Havens lost.
