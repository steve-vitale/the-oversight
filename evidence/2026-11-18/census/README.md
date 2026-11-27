# Are all parts of the game getting played? (2026-11-18)

Steve 2026-11-18: "Address all gaps. Are all parts of game getting played yet?
Engaging content or just filler?"

## How it was measured

`probe-census.js` wraps every function each `src/js` module declares in its
`@ontology provides:` header on the live `Game` object, and counts calls over
reference-bot runs (seeds 190423-190434, 150 days, `SIM_LANDING=varied`).
Counters only; play is unchanged.

Limits, stated plainly:
- A function reached only through a direct internal reference shows 0 calls
  (a false zero). Three read-only audits checked each zero by hand.
- Modules whose header lists functions on one line (membership.js migration
  section) are only partly counted.
- One bot is not a player. A zero means the reference bot never reached it,
  not that no human would.

Files:
- `never-called.txt` and `calls-12runs.json`: the first census, at 7afbe7b0e.
- `calls-12runs-after.json`: the same 12 seeds after the new bot rules and
  game fixes (before the shelter and merge-vote fixes).

## What was found (first census)

379 of 1,615 declared system functions were never called in 12 runs (7 won).
The three audits sorted them into:

- **Never offered by the game:**
  - THE NETWORK, the finale heart and THE HOSTS: the seat is taken before
    overtime tier 3.
  - Being a subordinate village, being primary over one, and leagues: no such
    link formed.
  - The uprising: nobody built up the heat.
  - Rival alien teams: a 3% roll that never hit.
- **Built but unreachable (game defects):**
  - The pods Jackpot: nothing staged it. Once staged, "Step up to the wheel"
    asked "How do you play it?" and offered no button.
  - `aidVillage`: feeding a starving neighbour unasked had no button.
  - `titanOutfit` and `tableFacilitate`: nothing calls them, though other code
    assumes they work.
  - Small dead helpers: `armorTeachableSkills`, `knowsDeath`, `trailFor`,
    `villagerGainXP`, `draftWeights`, `relayAllScenes`, `tableTheme`,
    `tableSeatTaker`.
- **Offered, ignored by the bot:**
  - Calling for help: 88 crises at the door, never once.
  - Asking a linked village for aid.
  - Alliances and covenants.
  - Counter-offers.
  - Old tribute (arrears).
  - Comforting people.
  - Driving off the feast scavenger.
  - Graves.
  - The starting knack: every bot run played one ability short.
  - Five combat counter verbs.
  - Relay abilities.
  - Selling to traders.
  - Skill lessons in conversation.
  - Declining a bond or an invite.
- **Played, but chores rather than choices (game defects):**
  - Haven sat over its room all run. A shelter needed 10 logs in the pack
    (20 kg, the whole pack) while standing beside a 330-log woodpile. Once
    Haven reached tier 1, the first shelters added no beds at all.
  - So every petition, kin arrival and merge was refused for lack of room.
    The 21 merge asks of the previous round all died this way.
  - Merges that did reach a vote failed 6 of 6: a whole village's hands
    counted for nothing.
  - Gardens: 124 sowings, 0 harvests. The bot sowed açaí, 730 days to first
    harvest, in runs of about 100 days. Steve's 2026-10-20 ruling keeps real
    growing times ("IRL things take too long to grow"), so this is a bot
    defect.

## What changed

Game (src):
- **Pods Jackpot:** bargaining with the System over the pods stages it
  (`pods.js`). Stepping up opens three ways to spin, each a button
  (`app.js`, `podJackpotChoose`).
- **Starving neighbours:** the Haven links panel lists them, with
  "Send 2,000 kcal" (`app.js` → `aidVillage`).
- **Place dot:** on the phone, the Place button carries the attention dot
  while an answer waits inside it (`app.js`).
- **Shelters:** at Haven they draw from the woodpile. Their beds stand on top
  of the tier's ceiling, where before the cap was the larger of the two
  (`membership.js` `buildShelter`, `housingCap`). **The lead's reading of
  "a shelter is a side roof" (the code's own comment): [needs-eyes].**
- **Merges:**
  - A collapsing village that merges brings its own beds; a full Haven still
    votes on it (`villageAgency.js`).
  - A merge counts +6 at the vote, like a peaceful petition's +4: its hands,
    tools and roofs.
  - **Both are the lead's reading of "they might combine with yours":
    [needs-eyes].**

Reference bot (`scripts/policies/reference.js`, R50-R61; `capable.js` and
`competent.js` gain two hooks that do nothing unless a layered bot sets them):
- R50: the starting knack.
- R51: call for help.
- R52: ask for aid.
- R53: alliances.
- R54: counter-offers.
- R55: arrears.
- R56: driving off the scavenger.
- R57: comfort.
- R58: graves.
- R59: feed a starving neighbour.
- R60: five combat counter verbs.
- R61: no sowing over 120 days.
- R29: shelters count pack plus woodpile.

Tests: `scripts/godpath/test-census-wiring.js` (21, with controls; removing
the jackpot hook fails it) and `test-village-character.js` (45). The
DESIGN CHANGE ON PURPOSE in `test-village-membership.js`: "without wood" now
means an empty pile as well.

## Results

Same 12 seeds, after the new bot rules (before the shelter and vote fixes):
- 37 more functions were reached, including:
  - calling for help, runners, help arriving and allies falling;
  - asking for aid, alliances and forgiving arrears;
  - the knack;
  - harvests;
  - the Jackpot;
  - feeding a famine;
  - trade and covenant links forming, and a covenant crisis.
- 12 rarer ones went quiet: contests, monsters and a few beats, which is
  ordinary run-to-run variation.
- Never called: 379 -> 354.

Merges after the vote fix: 2 of 12 asks admitted across 6 seeds
(`probe-merge.js` traces), against 0 of 21 before.

Phone, 390x844, prepared scenes with real taps:
- `place-dot-r1.png`: a begging neighbour set from the console. After one
  real step, Place shows the dot. Tapping Place shows the give button. Cleared,
  the dot goes away.
- `jackpot-approach-r1.png` and `jackpot-after-r1.png`: the Jackpot staged
  from the console. Tapping the bearer's own square shows "Step up to the
  wheel". After stepping up, the three spins show on the re-opened card;
  "Spin with finesse" resolved it (won, a 15% roll).
  Known wrinkle: stepping up closes the card, and the bearer taps their square
  again to see the spins.

The reference bot over 64 matched seeds is in `scorecard-final64.log`. See
the note on what moved the win rate there.

## What moved the win rate (reference bot, 64 matched seeds 190423-190486)

| Game | Bot | Won | Mean ended run | Median run |
|---|---|---|---|---|
| 7afbe7b0e (before) | before | 38 (59%) | 97 | 85 |
| this change | before (HEAD policies) | 43 (67%) | 102 | 117 |
| this change | after (R50-R61) | 45 (70%) | 96 | 85 |

Files: `../village-character/scorecard-kinroom64.log`,
`scorecard-oldbot-newgame64.log` and `scorecard-final64.log`. No holdout round.

Most of the rise is the game: once shelters and merges stopped being refused,
Haven grows, and a bigger Haven wins more. The bot playing the ignored systems
adds two more wins. The win rate is now above the 35-60% band. That is a
design question for Steve, not something tuned here; see the report.

## Round 2: why the paths were never explored (2026-11-19)

Steve: "Unblock all these things. It's probably a sim/intelligence system
issue if paths aren't being properly explored. Or the paths presented don't
ever seem like good option, are underpowered options chosen less often etc?"

### What the probes found, in causal order

1. **The world emptied.** `probe-world.js`: every neighbouring village was
   drained into Haven, one chosen move at a time, by day 43-90. All of it was
   `lostToHaven`: no famine, no war, no merge. Titans, trade, alliances,
   merges and begging all lost their counterparties.
2. **Neighbours hated Haven forever.** `probe-links.js`: opinions sat at -50
   to -100. Every person who chose Haven cost their home 4-12 regard. The
   weekly thaw skipped linked villages, and every neighbour was linked.
3. **The bot burned its own links.** It sounded the titan call every 5 days.
   Each refusal costs 8 trust, so links fell from 70-90 to 0.
4. **Titans need a coalition the world could not field.** The Herald needs
   10 allied blades; Haven gives at most 3. In 24 runs not one titan fell
   (`probe-titan.js`: allies 0 every day).
5. **The bot never marched.** No rule walked to the titan. Once it did, it
   fled on turn 1: `capable`'s "outmatched" read weighs a 700-HP titan
   against the bearer alone. Every fight ended `routed` after 120 silent
   rounds, with 20 allies standing (`probe-tfight.js`).

### What changed

Game:
- `migration.json keep.atLeast` 4: a village keeps its core against people
  choosing to leave. Famine, force or a merge can still empty it.
- `growth.dailyChance` 0.05: a fed village has children, back up to the size
  it started at, never past it. People stay finite.
- `chosenFactor` 0.5: someone who chose Haven costs half the regard. Someone
  taken by force still costs double.
- `hierarchy.js linkTick`: old slights fade for linked neighbours too.
- `titans.js`: "Arm the allies" exposes `titanOutfit`, which had no caller,
  in the self bar.
- `app.js`: "Back someone for the Table" exposes `tableFacilitate`, which had
  no caller.

Bot (reference.js):
- R62: court cold or thin links with food gifts. Call only when the
  projection says enough would come. March once the muster is ready, and
  never flee a titan on the turn-1 outmatched read.
- R63: arm the allies.
- R64: back the strongest villager for the Table.

### Results

- **World:** villages survive all run, holding about 4 people each
  (`probe-world.js`, 4 seeds, round 2).
- **Endgame**, 12 seeds per bot (`endgame-*-12.jsonl`):

  | Bot | Titans slain | Overtime tier 3+ | THE NETWORK |
  |---|---|---|---|
  | reference | Herald 1 | 3 runs | 0 |
  | reference-dark | Herald 1, Nielsen 1 | 6 runs | 0 |

  Before this round: 0 titans slain in 24 runs. The Network still needs all
  three titans, and the Finale needs 20 allied blades from villages that now
  hold about 4 each.
- **Census:** 357 of 1,615 never called. Newly reached: the Jackpot's spin,
  win and loss; counter-offers; petition admissions; Table facilitation;
  titan call readiness; Market outfit lean.
- **Reference, 64 matched seeds** (`scorecard-round2-64.log`): won 48 (75%),
  mean ended run 94 days, doors at 5%+ of wins 4. Above the 35-60% band.
