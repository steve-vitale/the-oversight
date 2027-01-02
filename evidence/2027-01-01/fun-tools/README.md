# Fun or tedious: the four tools' first reading (2027-01-01)

Steve, 2027-01-01, chose all four tools (STEVE-ANSWERS, last section). What each measures and how: docs/EVALUATION.md, "Fun or tedious: four measurements". This note is their first use: the lead against the early-stakes candidate, and a blind study on the tile day.

- Lead: D:/owtmp/goal/stakes-base (its src is the same as lead ee2c7dccd7).
- Candidate: D:/owtmp/goal/famine-out/root-fix (the body drain, one pot; 9 src files differ). Policies and fun-probe are the same in both roots.
- SIM-QUEUE line 67, D:/owtmp/fun/q67/run.sh, with a frozen copy of the tools (D:/owtmp/fun/q67/tools, sha1 in tools.sha1). Varied landing.
- Tension and tedium: seeds 99101-99116, 30 harness days, playloop and capable. Branching: seeds 99201-99208, decisions on days 1-10, read 3 days on, playloop and capable.
- summary.json.gz holds the three reports, the browser tedium of one tile day per arm (seed 91211), the blind study's operator verdicts and the body-lane charts (SVG). Raw runs stay in D:/owtmp/fun/.

## Does the drain make the day tense, or merely pinned?

For the play-loop bot, tense and not pinned. This is open for Steve.

| playloop, 16 seeds | lead | candidate |
|---|---|---|
| body lane (belly, water, health): share of samples far from trouble | 0.92 | 0.55 |
| body lane: share pinned near trouble | 0.02 | 0.22 |
| body lane: rise-and-release cycles per run | 1.5 | 33 (about one a game day) |
| days 1-10: far / pinned / cycles | 0.92 / 0 / - | 0.49 / 0.28 / 7 |
| dusk: belly, median share of the cap | 0.93 | 0.34 |
| dusk: body near trouble | 0.07 | 0.69 (days 1-10: 0.76) |
| samples with the belly at 5% or less | 0 | 0.018 (days 1-10: 0.033) |
| dawn: belly median | about 0.96-1 | about 0.96-1 |
| playloop runs lost in 30 days | 0 | 0 |

The candidate's body chart is a regular daily sawtooth: down into the near-trouble band by dusk, refilled by dawn. The lead's is a flat line near the top. Capable shows the same turn, weaker: body far 0.77 → 0.54, pinned 0.15 both, dusk near trouble 0.07 → 0.24.

The overall margin is pinned in every arm, because of the winter put-by lane: whenever a hard season is ahead, what Haven has put by is short of what it would need. Neither root has Game.winterStores, so this lane is the tool's own estimate. Read the body and stores lanes on their own.

Branching (share of decisions where the options split with a tradeoff):

| playloop, 8 seeds | lead | candidate |
|---|---|---|
| decisions | 427 | 435 |
| real / fake / chore | 0.38 / 0.50 / 0.12 | 0.45 / 0.38 / 0.18 |
| real, days 1-3 | 0.32 | 0.54 |
| real, days 4-10 | 0.41 | 0.41 |
| identity check (own option forced = unforced run) | 16 of 16 | 16 of 16 |
| options the policy refused (not played, not counted) | 81 | 40 |

The candidate is higher on 6 of 8 matched seeds. The splits come from the pantry, progress and relations, not the bearer's belly: the belly differed 3 days on in only 10 lead and 6 candidate decisions, because dawn refills it. Branching reads at dawn, so it cannot see the drain's stakes inside the day; the tension curve does. By type (lead → candidate): the day's kind real 0.71 → 0.84; home menu 0.31 → 0.40 (the lead's top fakes are watch and nibble; the candidate has a new chore, put away or shell, 25 times); a found place 0.21 → 0.29; fights 83 → 43 decisions, real 0.33 → 0.54. The capable bot shows only 14 decisions per arm (offers, one contest, one held), because its play is engine verbs, not screen menus: lead real 0.07, candidate 0.5, too few to read.

Tedium, 30 days, playloop: presses a day 28.9 → 30.4; presses per change 1.25 → 1.22; dead presses 0.20 → 0.18 (mostly a Haven talk reply, then conversation turns, harvest and evening fire presses that moved nothing); repeated 3-press routines 0.69 → 0.70; repeated whole days 0 in both; repeated lines about 0.38-0.40 ("You wait. The light changes. Nothing asks anything of you." 1,437 times, and the part banners). Novelty dries up (under one new thing a day) at median day 54 → 50.5; creatures at about 46 → 42, half seen by day 22-25; capable dries up at about day 32-36. The drain did not make the presses more tedious.

Browser, one scripted tile day (seed 91211, trusted touch, 390x844): lead 15 taps for 9 changes (1.67 taps a change), candidate 21 for 11 (1.91), because sorting the haul takes a button set per item (5 taps for 3 items there). Four taps moved nothing in both: opening the how-long picker twice, the person at the fire and closing their card. Opening a picker is half a choice, so "dead" overstates those.

## Blind study on the tile day

22 fresh agent players (p01-p22, seeds 84001-84022, varied temperaments, `--tile-day`), each coded by an analyst against the hidden operator log. Agent players are not people: they read every word, do not tire and have no thumb. What they find is a list of things to check with people, not a verdict on fun.

- Play-again rating (1-5): 36 answers, mean 3.58. Day 1: fifteen 4s and six 3s (mean 3.71). Of 14 rated twice, 7 went down, 1 up, 6 held.
- 325 comments coded: fun 94, tedious 41, confused 92, mixed 89, neutral 9.
- Tedious: sort the haul has one button set per item and no "stash all" (17 players; design).
- Confused, wording: unknown shoots are never explained (16); the intro gift sheet has no visible button and cards are picked by a slip (11); tools are hidden in "All ways" (8).
- Bugs found by the operator log:
  - The stores line stays at "food for 1 night" after a haul (10 players). The burn it divides by is overstated: p01's 27,440 kcal shows 1 night, yet it fell only 7,660 that day.
  - "Haven eats about N kcal a day more than its people bring in" shows a mean of 22,646 against a real day-1 pantry change of −8,620 (7 players confused or hopeless).
  - People vanish from the header count with no word until a later grave (6).
  - Bottom buttons move after "Head home", so taps land on the wrong control (8).
  - "You brought nothing home today" while carrying 45 shoots (p22).
  - "The walk stops: watched." with Head home dead (p20).
  - Blank Water and Tree panels (p13, p14).
- Not a bug: a tree sown from seed ripens on day 731 (woody plants take 730 days). Whether tree seed should be offered for a bed is a design question.
- Best moments, in the players' words: p09 on a capybara hunt, "That is the game I wanted"; p14, "Satisfying chase."; p16, a raccoon dog that "felt earned"; p21, "felt like learning a fight, not rolling dice"; p22, a fight that "felt clever"; p04, "No one sees. That matters, somehow."; people such as p06's Turki and p19's Ines.

## Weak or unknown

- Branching reads outcomes at dawn, so stakes repaid inside the day do not count; one noise run per decision; a forced "stay" cannot become "go"; a forced day kind may leave the policy's plan memory inconsistent; capable's decisions are mostly invisible. Played/taken status was checked after the panel; a rerun of one candidate seed (99201) found 0 differences.
- 8 branching seeds and 16 tension and tedium seeds; no holdout panel. These are descriptions, not a balance gate.
- The tension thresholds (a quarter belly, 25 water, 40 health, 1 night) and the winter lane are agent choices.
- Tedium counts harness-driven text in repeated lines; a bot's presses are not a player's taps.
- The blind players are agents; they stopped at day 1-4, so this says nothing about later days.
