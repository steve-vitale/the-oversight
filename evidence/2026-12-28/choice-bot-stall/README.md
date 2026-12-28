# The choice bot's stall, and the bisect holdout (2026-12-28, lane fights)

The case: seed 9404, lead c17297c224, the first Haven fight the bisect moved
to the card. The bearer, alone, faces one Hushpuppy at 93/100. The choice bot
(scripts/lib/fight-choice-bot.js) plays Pocket Sand and Hold still for 50
rounds, never strikes, and goes down. The grid player wins the same fight
in 4 rounds.

## Why it stalled

The Hushpuppy's attack is Harass. It locks onto one target, so moving won't
dodge it, and the scene shows it landing next on every turn. The bot's
tell-step (a blow winding up to land next: step back) took it out of reach.
It spent the turn's movement, often all of it (moveLeft 5 to 0), and it set
`st.dodged`, which blocks the close-in. Left with nothing to strike, the bot
threw sand or held still. The wolf stayed unhurt for 50 rounds.

## The fix (020fbba76e)

The bot now reads a stall when all of these hold:
- it is alone;
- it is not playing to a count;
- over three of its own turns, nothing it faces has weakened.

When stalled, it does three things:
- skips the tell-step;
- strikes what is in reach before any ability;
- closes in when nothing is in reach.

`FB_NOSTALL=1` gives the old bot. With people beside you, or while a count is
being played, nothing changes.

Proof:
- scripts/test-choice-bot-stall.js (quick) is a scripted card that copies the
  trace's choices. It passes 7/7. The unpatched bot file fails 3, playing the
  trace's own pattern: back, sand, back, hold.
- Mutants choice-bot-stall-steps-back and choice-bot-stall-never-read are
  killed.
- instruments-choicebot-tell-stood was moved to the edited line and is still
  killed.
- quick: 949 passed, 7 failed (the known 7).

## The 9404 fork (D:/owtmp/goal/bisect/fork.js, k1 card)

| root | result | rounds | bearer HP after |
|---|---|---|---|
| c17297c224 | lost (bearer dies, mantle passes) | 50 | -2 |
| c17297c224 + fix | won | 8 | 79 |
| grid arm (bisect) | won | 4 | 83 |

The fixed bot struck in rounds 4 and 8. Between them it went back to
stepping, because the foe had weakened inside the three-turn window.

## The 32-seed holdout (seeds 27101-27132, 150 days, c1hold.sh's command)

The collector is bisect/c1/tipC's scripts. The new arm is tipfix:
c17297c224 plus the fixed bot file.

| arm | Table wins | first bearer through day 60 | player deaths per run | bearer changes |
|---|---|---|---|---|
| noHaven (Haven off the card) | 31/32 (0.969) | 1.00 | 0.0625 | 0.031 |
| tip (Haven on the card) | 26/32 (0.8125) | 0.844 | 0.156 | 0.125 |
| tip + fix | 28/32 (0.875) | 0.9375 | 0.0625 | 0.031 |

Both comparisons are review_required. Full tables are in summary.json.gz
(cmp). The seeds that differ between arms:

| seed | noHaven | tip | tip + fix |
|---|---|---|---|
| 27105 | won | no Table in 240 game days | same as tip |
| 27114 | won | table-downgraded | same as tip |
| 27117 | won | won; bearer dies d49, a stranger | same as tip |
| 27120 | won | won; bearer dies d13, the wild | won, no bearer death |
| 27122 | won | lost; bearer dies d6, the wild | won, no bearer death |
| 27123 | lost; bearer dies d76, dehydration | lost; bearer dies d41, a stranger, village lost | won, no bearer death |
| 27128 | won | table-downgraded | same as tip |
| 27131 | won; bearer dies d62, a stranger | lost; bearer dies d26, dehydration (lone-death) | same as tip |

## How each bearer died (traced, tip unless said)

The traces use D:/owtmp/goal/fights-out/hold/hook2.js, a read-only preload
that logs every choice-bot press and every game line. They run the
balance-panel's own case under SIM-LOCK.

- **27122, day 6: the stall.** The bearer is at Haven ([4,3]), alone, against
  a Hushpuppy (a Haven fight). It is 79 rounds of step back and Hold still,
  with no strike, and health goes 91 to 2. Earlier that day it fought a
  Belltoad in the wild and won (7 strikes).
- **27120, day 13: the stall.** The bearer is at Haven ([4,3]), alone,
  against a Hushpuppy. It strikes once in round 1 (to 0.73). In round 2 the
  card offers the known counter (`act:strike:m_0` with counter: wound the
  lead), but the tell-step comes first and the bot steps back. Then it is 40
  rounds of step back and Hold still; health 93 to 3. The fix reads a stall in
  round 5 and strikes.
- **27123, day 41: a stranger's beam. Not the stall, and not the card bot.**
  The bearer and the Company (Ash, Sparrow, Flint, Lark, Tom) win a fight with
  Buffering, then walk the forest near Dankoro's clearing. A stranger comes
  on, talk is refused, and the play loop's standoff leave takes over:
  - "You reach cover, but it can still see you. You turn to go."
  - The stranger raises a beam, then fires before the fight opens.
  - In round 1, one beam hit does 122 with no resistance ("THIS IS NOT A FAIR
    FIGHT"), and he goes down before the card bot gets a turn.
- **27117, day 49: the same as 27123** (traced on tip + fix). The bearer steps
  in their own pit trap (21), meets a stranger, "You turn to go", is beamed,
  and takes 153 in round 1 with no card turn. Wren, Aidan, Ridge, Bramble and
  Elijah had joined. This death is present with and without the fix. The
  noHaven arm has the same kind of death (27131, d62).
- **27131, day 26: a betrayal fought to the end at Haven, then exile**
  (traced on tip + fix and on noHaven):
  - Day 17: Company member Hermann betrays the bearer at Haven ("They started
    this"). Rafael, Hannah and Stan are on the board. The card bot orders
    flanks, throws a Haymaker, strikes, and throws another Haymaker. In round
    3 Hermann is staggering after pleading with his hands up; the card offers
    talk, `act:hold` and a clear way home every turn. Hermann runs, and
    Hannah kills him from behind.
  - The game records the death as murder against the bearer. In
    tbHostileFalls, `villageEvent('murder')` fires even when `selfDefK` is
    true, and killerId is the bearer when an ally struck.
  - Stan accuses (day 17), the moot convicts 12 to 1 (day 20), and the bearer
    is exiled. The bearer is turned away from Haven on day 21 ("defied
    exile"), then dehydrates and starves outside. On day 26: lone-death, no
    heir.
  - On noHaven the same betrayal happens on day 17. The grid player crashes
    through the Haven barrier in round 2, Hermann lives, and there is no
    charge.

## What this says

- The stall is real and explains both "the wild" bearer deaths. The fix
  removes them: 27120 and 27122 now win.
- The fix recovers 2 of the tip's 5 lost wins and all of its extra bearer
  deaths, though not the same deaths.
- 27123 wins with the fix, but its death on tip was a stranger beam, not the
  stall. The change is trajectory, not cause.
- What is left against noHaven:
  - 27105, 27114 and 27128 are Table losses with no bearer death, identical
    on tip and tip + fix, and not traced here.
  - 27131 is the betrayal fought at Haven.
  - 27117's stranger beam death still happens but the run still wins.

## Proposed, not applied

1. **Bot (27131).** A person who started it at Haven, and who pleads, backs
   off or runs: take the card's clear way home (escape:haul, the grid's
   barrier crossing) or a talk, rather than ordering flanks and fighting it
   down. That needs a scene field for a yield; the card's foe row has none.
   Lead's call.
2. **Game (27131), Steve's design.** A betrayer killed in self-defence,
   struck down by an ally while fleeing, is charged as the bearer's murder.
   Not touched.
3. **Play loop and game (27117, 27123).** Leaving a stranger who has raised a
   beam: "turn to go" stays in its line, and one beam hit (122-153) kills
   from full health. The policy could break line of sight before leaving.
   This is arm-independent (noHaven has it too). Not touched.
