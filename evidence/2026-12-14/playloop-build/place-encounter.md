# One game, not two: the monster met in the place screen (2026-12-15)

Steve, 2026-12-15 (verbatim in docs/godpath/STEVE-ANSWERS.md): weapon
swapping in fights; "Risk is learned, not given. It's a historical calc
based only on survivor accounts."; "So just fights bring the grid back? ...
It should feel like a fluid experience not two games glued together."

This supersedes `board-encounter.md` (577eb754c9, the stalk board before a
fight).

## What changed

**1. Weapon swapping in fights** (game.js `weaponChoices`, `tbSwapWeapon`;
app.js combat panel). On your turn, a `⇄` button per weapon you could hold
(worn melee/ranged, pack weapons, your hands). It is free: no move and no
action. With the bow empty, the first ready choice takes the main button.
Test: `scripts/test-weapon-swap.js` (13 checks; seeds 7/42/101). Control:
reverting `equippedWeapon`'s held slot gives 4 FAILs.

**2. Learned risk** (journeys.js). The terrain odds table (BASE_ODDS) is
gone. `placeRisk` reads only `state.placeAccounts`, which is written after
the fact:

| account | written when | weight |
|---|---|---|
| body | a person's body found at the place (arrival), or a fallen bearer brought home from there (`recoverBearer`) | 3 |
| fought | a fight there ended and the bearer lived (`tbEnd`, not lost) | 2 |
| met | a monster there was walked away from (`journeyLeg`) | 1.5 |
| hurt | an animal hurt the bearer there and the bearer lived | 1 |

Accounts fade: full weight for 7 days, 0.6 to 21 days, 0.3 after that.
Fights or sightings there on 3 or more different days add +1 ("It keeps
coming back."). The score is high at 2 or more, some at 0.5 or more, else
low. A place you were at with nothing told of it is "low: Quiet, the times
you were there." A place never seen shows nothing. A death that nobody
survived adds nothing until the body is found.
Test: `scripts/test-place-risk.js` (11 checks). Controls: no `fought` tell
fails "a fight lived through"; no `hurt` tell fails "an animal hurt you".
**These weights and thresholds are levers for Steve.**

**3. The encounter in the place screen** (standoff.js, playloop.js,
journeys.js `areaPrepare`).

- The place screen stays. The creature is drawn where it really stands:
  smaller and higher when far (5+ paces), larger when close (2 or fewer),
  left or right of you as on the place's grid, and half-faded once out of
  its sight. A pill in the scene gives its name (only as well as the codex
  knows it), where its attention is, and how many paces off it is.
- The choices are the encounter's, ordered by its attention. Each says what
  it will do before you press it, and a coral edge marks one that may start
  the fight:
  - Strike first (unseen) or Fight.
  - Into cover: the nearest square it can't see, named ("Behind the trees, 2 steps").
  - Back off: "Out of its ground. It lets you go" only when the first step
    clears its 4 squares; otherwise "if it lets you", marked risky.
  - Close in: preferring squares out of its sight.
  - Lie low: only out of its sight; its turns pass until it loses your
    trail (the engine's lostSight > 6) or finds you.
  - Go on / Head home: under its eye, the walk to the edge comes first
    ("The edge is 2 steps, under its eye"), then the leg's own leave
    verdict (clean, edge, or caught → fight).
- Every move is real `microMove` steps, so `monsterTurn` answers each one.
  The walk stops the moment its attention rises, and you choose again from
  there. That is the "fluid" part: no separate board, no step-by-step chore,
  but nothing is rolled or skipped either.
- Place actions (Forage etc., under More here) stay available. With a
  monster here, `areaPrepare` walks to them for real. A watching monster
  marks them "It sees you do it".
- The grid appears only when the fight starts, from the squares you and it
  stood on. The board eases in (`pl-enter`, 0.55s).

Test: `scripts/test-standoff.js`, now 38 checks, passing on 12 seeds
(7, 42, 101, 3, 5, 11, 23, 31, 2, 9, 13, 17). The checks:
- real steps answered by turns: cover, walk-out;
- the walk stops when it notices you;
- backing out of a warning deer's ground → no fight;
- backing off at 2 paces is marked risky;
- lying low;
- the edge walk;
- an area action walks for real with a monster here and teleports without one.

Controls:
- the walk teleports instead of using microMove → 3 FAILs;
- no stop on rising attention → the close-in check FAILs;
- areaPrepare teleports even with a monster here → the area check FAILs.

Design changes to the old test, done on purpose: `board` became `shown`, and
a frightened monster is now shown in the place, with no moves to make.

## Browser (Playwright, 390×844 and 390×736; desktop clicks, not trusted touch)

The save is real, carried from the previous session. Prepared scenes are
labelled.

| shot | what |
|---|---|
| e01 | A gallowdeer 6 paces off, unseen: Strike first / Close in / Into cover |
| e02 | Into cover: "It can't see you", Lie low offered |
| e03 | Close in under cover: at 5 paces it notices; the walk stopped; coral pill "Knows you're here"; choices now Back off / Fight / Into cover |
| e04–e05 | Fight: the fight opens with you on your square (1,7); the deer's telegraph and BELLOW are live; "Your turn · 3 move" |
| e06 | Bow with no arrows: "⇄ Fists" was the main button; tapped it: hands held, still 3 moves and not acted; Strike enabled |
| e07 | PREPARED: a hushwolf pack, cautious, 4 paces, in sight. 390×736 fits (foot at 714 of 736). "Risk high" from the fight there. Head home: "The edge is 2 steps, under its eye" |
| e08 | Head home tapped: the walk to the edge took it out of sight ("You keep low behind cover and slip away"); home to Haven; the pack stopped at the treeline. Place accounts at the grove: fought, met |

Contact sheet: `encounter-sheet.png`.

## Not proven / open

- No trusted touch on a physical phone, and the phone-frame receipt was not
  refreshed (its proof was already failing at baseline).
- No balance sweep: risk is shown to the player only, and nothing in the engine reads it.
  Moves use existing engine verbs. The weapon swap being free is a lever.
- `journeyPlan` was unwired before this change (check-wired), and still is.
- The pre-existing open questions: the "Who you are now" sheet still says
  "no class recognised yet"; breach adjacency at Haven; Synergies "Near".
