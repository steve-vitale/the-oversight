# Fight choices: promises, parity, the place-scene fight (ledger C11)

Worker w5, 2026-12-16. Steve (2026-12-16): "I like the place scene, but we
need to find a way to give that scene the same amount of character and
strategy as the old grid fights have."

## What was built

- `src/js/fightChoices.js`: the live tbfight offered as choices, each with
  its promise stated before it is pressed (move out of a telegraphed attack,
  into cover, close in, flank, behind, back off, beside a hurt ally; strike,
  shoot, swap; signature verbs; food-priced abilities; party orders; the
  priced escape). The engine walks every move on real squares.
- `src/js/playloop-fight.js`: the fight drawn in the place scene (the
  monster where it stands, its tell as the line, the choices as buttons).
- `scripts/test-fight-choices.js` (quick): every promise against an
  independent observer, on every non-titan monster.
- `scripts/fight-parity.js`: a choice-only player against the capable grid
  player, same monsters, seeds, ground, gear and knowledge.

## Promise test

`node scripts/test-fight-choices.js --seeds 8` (seeds 9101-9108, 64 monsters
each; titans and campaign pieces open only from a muster and are not
covered): 511 fights, 386 "out of its attack" moves offered, 353 of those
attacks landed, 0 hit the promised square; 511 cover moves, 0 seen; 10148
moves, 0 ended elsewhere than promised; 187 escapes, 0 broke their promise;
0 unknown-monster leaks; 0 errors. One drifter (murkcap) left before the
first turn once (counted, capped at 3%). Later runs add the one-body-per-
square check, the escape speed rule and the escape's price (3 seeds: 0
broken). `--control` walks the clear move into the attack and is caught.

Two engine bugs the test found and that are fixed: a monster's blocked-lane
step could land on your square (game.js tbMonsterTurn), and the spool's
replayed step could tug you into its two-square body (sigW3b.js).

Mutants (area combat, all killed): combat-fight-choices-clear-stale-cells,
-beam-no-turn, -cover-sees, -escape-tie-caught, -unknown-dodge,
-drop-keeps-pack, -no-escape (killed by fight-parity.js),
combat-monster-step-onto-you, combat-spool-replay-into-body.

## Strategy parity

`node scripts/fight-parity.js --seeds 16` (seeds 7301-7316, not goal seeds):
`parity-16.txt` (table) and `parity-16.json` (every fight, both arms, the
choice player's presses). Every wave 1-5 family is at parity on the gate
(win rate within 10 points, deaths within 10 points, damage at most 1.25x
plus 5% of max HP); rounds and food are reported, not gated.

| family | win grid/choices | deaths | damage %HP | rounds |
|---|---|---|---|---|
| wave 1 (beasts) | 80% / 86% | 3% / 1% | 8% / 3% | 8.6 / 6.1 |
| wave 2 | 85% / 85% | 1% / 0% | 7% / 2% | 6.9 / 3.4 |
| wave 3 | 0% / 11% | 5% / 0% | 15% / 15% | 7.0 / 3.4 |
| wave 4 | 0% / 0% | 13% / 1% | 18% / 1% | 8.7 / 2.0 |
| wave 5 | 0% / 0% | 10% / 0% | 20% / 0% | 6.5 / 2.0 |

Caveat, honestly: a fresh bearer alone cannot win waves 3-5 on either side
(both mostly run; `parity-hp400-4.txt` with a 400 HP bearer shows the same),
so parity there measures reading a lost fight and leaving it, not winning
it. Winning those waves needs a party or a later bearer; that comparison is
not run yet.

Per-monster gaps still open (choices minus grid, 16 seeds): belltoad
(-38 wins: both arms often stall into a rout; the grid's walk-and-wait
pattern ends more of them), union_rep (-31: the choice player strikes the
weakest foe, a fresh member, instead of the rep). Neither moves its family's
verdict.

Gaps closed during the work by adding what the card was missing: the
escape took the grid's chase (tires after its pursuits) instead of a flat
speed test; "back off" says when it clears reach so running costs no free
blow; the scene carries the monster's feel (monsterThreatSense) so a lost
fight can be read early.

## My decisions (recorded, not asked)

- The take you drop is everything carried except bonded or sentimental
  keepsakes and weapons (what you fight with stays in your hands).
- A dropped pack clears every chaser but the relentless ("it stops at what
  you dropped").
- The free blow reaches as far as the monster's melee reach (1 otherwise)
  and hits with its own attack's damage.
- A chaser as fast as you keeps pace and tires (the grid's chase, ported);
  a faster one runs you down until its pursuits are spent.
- Cover breaks off sight hunters, creek or wetland ground breaks off scent
  hunters (mdef.scentHunter), water things never leave the water.
- A fled fight counts as met, not beaten: progression.js already counts it
  (startCombat wrap) and only a kill records the wave kill.

## Browser proof (real controls, phone)

`NODE_PATH=<a folder holding playwright> node evidence/2026-12-16/fight-choices/browser-proof.js`
serves this worktree on a free loopback port and plays at 390x844 and
390x736 as a touch phone (Chromium, isMobile, hasTouch, service workers
blocked). PREPARED SCENE, labelled: a fresh debug run on a wild node (the
w3spool scenario's setup), the knack named, the monster set on the place
(the deer known, the others unknown), and an observer on tbEnd to record how
the fight ended. Everything after that is a trusted tap on a real button.
Receipt: `browser-receipt.json`; screenshots `<monster>-<height>-*.png`
(0 the place, 1-2 the fight, 9 after).

| monster (family) | start | 844 | 736 |
|---|---|---|---|
| gallowdeer (wave 1) | the place's own "Strike first" | won, 11 taps | won, 11 taps |
| mirror_stag (wave 2) | the place's own "Strike first" | won, 7 taps | won, 6 taps |
| redactor (wave 3) | the place draws no standoff for it: startCombat from the prepared place | lost, 10 taps | lost, 9 taps |

Every fight frame fit one screen at both sizes (no scroll, no button below
the fold, 0 page errors). The deer took "Out of its attack" at 844 and the
beam missed. After the fight the place screen returns with the engine's
own outcome line (the deer: venison, the carcass on the ground).

Inspected by eye: the deer's place (calm sprite), the fight (aggro sprite,
the beam's tell as the line, the promises), the after screen. A failed
first trace is kept in mind, not in files: the first run tapped nothing
because the new run's knack sheet was up (now named in the prepared scene),
and the 736 frames overflowed by 54 px until the scene shrank on short
phones and the list kept three up front.
