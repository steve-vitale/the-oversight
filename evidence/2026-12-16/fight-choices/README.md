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

## Second round (coordinator's list, 2026-12-16)

Settled from canon, not by Steve: keep 3-4 choices plus "More choices";
the grid stays a hidden developer view; a monster's health shows in words
only until its attack has been survived ("If you don't know, it doesn't
show.").

### What changed on the card (src/js/fightChoices.js, playloop-fight.js)

- Health in words (rule health_earned): an unknown foe shows "looks
  unhurt / hurt / badly hurt / staggering / nearly down"; the bar (hp
  fraction) appears once its attack has been survived (encTelegraphKnown).
  The promise test checks 0 leaks on every fight.
- What you know works (rule known_counter): a monster's counter
  (mdef.counter), once found (state.monsterCounters) or read off its
  carcass (codex slain), is named on the choice that performs it ("What
  you know works on it: ..."), the same act checkMonsterCounter observes.
- The union rep behind its picket line (WALKOUT) is not offered as a
  strike (the engine refuses it) and the scene says it is out of reach of a
  blow. This closed the union_rep gap; the belltoad gap closed with the
  shout counter named, a progress-based losing read in the choice bot and
  "routed" counted as a win in both arms.
- Refused signature verbs (rule refused_not_offered): a sig verb the engine
  refuses without spending anything ("Nothing poisonous to offer") is
  remembered for that fight and not offered again; its own line says why.
- Signs (rule sig_signs): the signature's pinned lines the grid shows as a
  sig-strip (the focus group's ratings, a trial's charge, what the redactor
  points at) are on the card as scene.signs, drawn over the scene's art.
- Titans and campaign pieces (family 6) are played in the place: FAMILIES
  is now 1-6, with Game.fightInPlace / Game.fightFamilies the one rule the
  screen and the sim policy share. Haven raids stay on their own screen.
- A "N with you" pill when allies stand on the field.

Engine bug the promise test found and fixed: the editor's position cut
(sigW5.js) checked only the corner square of its own two-square body, so it
could drop you inside it. It now checks whole footprints (tbCanOccupy).
Mutant combat-editor-cut-onto-body.

### The shared choice player and the play-loop policy

`scripts/lib/fight-choice-bot.js` is the choice-only player (it reads only
fightChoices(): labels, promises, the scene's looks and feelings). Both
`scripts/fight-parity.js` and the play-loop sim policy
(`scripts/policies/playloop.js`) use it: a wild fight the place plays
(fightInPlace) is fought through the choices, a Haven raid by the capable
grid player. `scripts/test-playloop-policy.js` section 5 proves both.

### Parity (16 matched seeds, 7301-7316; parity2-*.txt, raw rows *.json.gz)

`node scripts/fight-parity.js --cohort <c> --seeds 16`. g = capable grid
player, c = choice player. Verdict per family: wins within the margin,
deaths no worse, allies lost no worse than 1.25x+1.

| cohort | family | win g/c | death g/c | flee g/c | verdict |
|---|---|---|---|---|---|
| solo | wave 1 | 92/94% | 3/0% | 5/6% | parity |
| solo | wave 2 | 96/97% | 1/0% | 3/3% | parity |
| solo | wave 3 | 15/11% | 5/0% | 80/89% | parity |
| solo | wave 4 | 12/11% | 13/1% | 75/88% | parity |
| solo | wave 5 | 7/0% | 10/1% | 82/99% | parity |
| party of 3 | wave 3 | 17/19% | 3/0% | 80/81% | parity |
| party of 3 | wave 4 | 11/12% | 16/2% | 73/86% | parity |
| party of 3 | wave 5 | 6/0% | 10/0% | 83/100% | parity |
| late bearer | wave 3 | 17/21% | 4/0% | 79/79% | parity |
| late bearer | wave 4 | 14/11% | 6/0% | 80/89% | parity |
| late bearer | wave 5 | 9/0% | 8/0% | 82/100% | parity |
| titans | campaign muster (5 pieces, 20 blades) | 20/21% | 26/5% | 41/74% | parity (allies lost 2.0/1.6 of 20) |
| titans | titan alone (herald, nielsen, finale) | 2/0% | 4/0% | 94/100% | parity |
| titans | titan muster | 29/35% | 40/4% | 19/60% | parity (allies lost 1.1/2.4 of 14: inside 1.25x+1, narrowly) |

The party cohort puts three roster villagers beside you (the rest at
Haven); the late bearer carries a shard spear, a bow and ten arrows, hide
armour, four abilities (haymaker, mending hands, war cry, unbreakable) and
2000+ kcal. "Titan alone" is emulated through Game.titanEntryGate (w8's
roads.js titanAlone is the real seam); campaign pieces refuse to open alone.

Honest reading: wave 5 is a fight neither player wins alone or in a small
party. The grid's 6-9% there are routs (timeslot outlasted for 121 rounds,
rerun, network_note, spoiler leaving), while the choice player always leaves
at round 3. Per-monster gaps that remain (choices minus grid, wins):
focus_group -44 (the grid player's turns sometimes bore it out: three
boring rounds and it leaves; the choice player always acts, and the cue
"Stay boring" lives in the message log, which sims silence), redactor -25
to -31, timeslot -25. The choice player spends far less food on abilities
than the grid player (kcal columns), which is the bot, not the card.

### Mutants (all killed: `node scripts/mutation.js --only <ids> --par 2`)

combat-fight-choices-health-shown-unknown (killed by test-fight-choice-rules
and test-fight-choices), -strike-behind-picket, -counter-unnamed,
-counter-unknown-named, -titans-on-grid, -haven-in-place (also by
test-playloop-policy), -signs-dropped (test-fight-choice-rules);
combat-editor-cut-onto-body (test-fight-choices);
instruments-playloop-policy-fights-on-grid (test-playloop-policy).

### Browser proof, round 2 (taps only, 390x844 and 390x736)

| receipt | monster | start | 844 | 736 |
|---|---|---|---|---|
| browser-receipt-2.json | herald with its muster (PREPARED: a "proof_fire" of 10 blades, the titan set on the place) | startCombat from the prepared place | won, 32 taps, "10 with you" | won, 35 taps |
| browser-receipt-3.json | eater (wave 4, unknown) | the place's own "Fight" | lost, 12 taps | lost, 6 taps |
| browser-receipt-4.json | focus_group (wave 3) | the place's "Strike first" / "Fight" | routed, 26 taps | routed, 21 taps |

Every frame fit one screen, 0 page errors. The eater's chip read "looks
unhurt" until its Smack-Rush was survived, then the bar; its poison verb was
refused once and not offered again; the after screen is the bearer's death
and handoff. The focus group's ratings sign ("RATINGS — LOVE: DODGE (move) ·
HATE: STRIKE · MARKED: STRIKE") leads the message line on 41 of 47 frames.

Failed traces kept in mind: the first focus-group runs overflowed (by 13 px
at 736 and up to 53 px at 844) whenever long promises (the sig Dodge's hint)
wrapped; first with the sign as its own paragraph, then with it drawn over
the art (where it would also have covered a two-line monster name). Fixed:
the sign leads the existing two-line message line, and the screen drops one
choice from the front to More choices when the list would pass one screen
(only then; the earlier receipts never triggered it). A cancellation run
routed at 0 taps (the place's own standoff ended it) and was replaced by the
eater. Engine line seen and not fixed: startCombat says "You're on your own.
10 allies join you on the field." in one breath at a muster.

## Round 3 (coordinator's answers from canon, 2026-12-16)

### Hidden counters as signs, once known

"If you don't know, it doesn't show"; after you know, it shows. Once a
monster's attack has been survived (encTelegraphKnown: a survived attack or
its codex read), its hidden counter is a pinned sign on the grid's strip and
on the card alike (the card reads the same sig-strip):

- focus group: `BORED: n/3 (three boring rounds and they leave)` after its ratings;
- redactor: `QUIET: n/2 turns with nothing loud (two and it starves)`, then
  `STARVING: one more quiet turn and it flees` (shown from the first turn when known);
- timeslot: `NOW: <venue> · NEXT: <highlighted slot> · BORING: n/2`;
- cancellation: `STAMP: n/3`.

Not made signs: the chorus line's beat is already said every beat and its
deafness hides it on purpose; the eulogy's contradictions count is a
villager field-fight count, not the player's fight.

A titan muster no longer opens with "You're on your own." before its blades
join: titans.js marks the joining count around startCombat and game.js
leaves the line out while it is set.

### The choice player

- Plays to a pinned count: holds still to a boredom count (focus group,
  timeslot), keeps quiet to a starving count (steps back, no blow, no
  ability), and while a count runs it leaves only when the last blow says it
  would fall before the count comes due.
- Spends food on abilities through the grid player's own plan (capable.js
  ACTION_PLAN), fed only what the card shows (foes' distance, looks and
  wind-ups, allies, health and food); one escape verb is tried before
  running; a loaded blow is spent on the next strike; a minor read or stance
  does not replace a blow in reach. The first version let reads and aims
  displace blows (wave 1-2 wins fell to 91%); kept in mind, fixed.

### Parity (16 matched seeds; parity3-*.txt, raw rows gzipped)

| cohort | family | win g/c | death g/c | kcal g/c | verdict |
|---|---|---|---|---|---|
| solo | wave 1 | 92/93% | 3/0% | 16/12 | parity |
| solo | wave 2 | 96/96% | 1/0% | 13/7 | parity |
| solo | wave 3 | 15/25% | 5/0% | 4/7 | parity |
| solo | wave 4 | 12/17% | 13/1% | 5/9 | parity |
| solo | wave 5 | 7/11% | 10/1% | 3/7 | parity |
| party of 3 | waves 3/4/5 | 17/33, 11/17, 6/10% | 3/0, 16/2, 10/0% | 24/10, 116/23, 75/8 | parity |
| late bearer | waves 3/4/5 | 17/39, 14/17, 9/11% | 4/0, 6/0, 8/0% | 55/57, 47/38, 23/27 | parity |
| titans | campaign muster | 20/21% | 26/6% | 426/98 | parity (allies lost 2.0/1.4 of 20) |
| titans | titan alone | 2/0% | 4/0% | 8/71 | parity |
| titans | titan muster | 29/42% | 40/0% | 384/293 | parity (allies lost 1.1/1.5 of 14) |

The three round-2 gaps are closed: focus_group, redactor and timeslot no
longer appear among the worst monsters (16-seed check of the three alone:
wins 38/47% wave 3, 25/56% wave 5; damage 25/29%). Wave 5 is now won by the
choice player too (11%, routs it outlasts). Remaining per-monster spread
(choices minus grid wins, solo): suburb, review_drone, anaconda_empress,
rut_king, buffering, congregation -13; spool takes +45 points of damage at
-6 wins. Food on abilities: the choice player now spends food in every
cohort; it spends less than the grid player in party wave 4-5 and the
campaign pieces.

### Browser proof (receipt 5)

`browser-proof.js focus_group@known browser-receipt-5.json`: a known focus
group (PREPARED: codex slain), taps only. The sign "RATINGS ... · BORED: 0/3
(three boring rounds and they leave)" leads the message line; the taps hold
still three times and it routs (5 taps at both sizes, every frame fits, 0
errors). Screenshots focus_group-known-*.png.

### Mutants (all killed)

combat-sig-signs-boredom-unknown, combat-sig-signs-redactor-hidden,
combat-sig-signs-timeslot-unknown, combat-titan-muster-on-your-own
(test-fight-choice-rules), instruments-choice-bot-no-abilities,
instruments-choice-bot-ignores-count (test-fight-choice-rules: the choice
player uses abilities; with a pinned count it holds still). The instruments
area of the mutation standard now names scripts/lib/fight-choice-bot.js.
