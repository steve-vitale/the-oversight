# Harder, luck, findable features, accessibility (2026-11-19)

Steve, 2026-11-19:
- "Make harder."
- "...some abilities maybe should affect any RNG type outcomes, or some luck stat somewhere."
- "Why are we using real estate to explain to people that a feature has moved? We have no users."
- "Make sure the game is approapriately accessible and that a human player will know or learn how to access each feature in a timely manner."

## Harder

Sweep: 16 matched seeds (190423-190438), the reference and reference-chaos bots, 150 days (`sweep16-*.log`).

| Arm | What changed | reference won | chaos won |
|---|---|---|---|
| base | none | 13/16 | 11/16 |
| P | production at day 70 0.85 -> 0.75 and at day 90 0.8 -> 0.65; upkeep per villager past 6 at day 70 120 -> 200 and at day 90 180 -> 300 | 13/16 | 12/16 |
| T | Table barAdd 5 -> 8 | 4/16 | 3/16 |
| PT | both | 9/16 | 8/16 |

PT was adopted. Confirmed on all 64 matched seeds (190423-190486, `scorecard-hard-64.log`):

| Bot | Before | After | Sat and lost the door | Mean ended run |
|---|---|---|---|---|
| reference | 53 (83%) | 29 (45%) | 26 | 112 days |
| reference-chaos | 54 (84%) | 34 (53%) | 24 | 113 days |
| reference-dark | not measured | 24 (38%), 8 dark wins | 33 | 124 days |

All three bots are now inside the 35-60% band. Villages still reach the end in 86-91% of runs, because a lost door is a complete ending. The food pressure alone barely moves village loss; the Table bar does most of the work. The "before" column is round 3 (`evidence/2026-11-19/roads`) on a different tree, so the change is not attributed to the bar alone. No holdout round.

## Luck

- **The stat:** the luck stat already existed as the modifier `luck.global`. Its sources are Lucky Rock, the old-blood knack, a luck evolution and lucky relics. It reached only the hunt and the forage.
- **Wiring:** `Game.luckChance(p)` and `Game.luckAvoid(p)` (game.js) carry it to more long shots: the jackpot wheel, a sown feud's lie, the runner who leads a titan, and our deaths in a plunder.
- **Which path owns luck:** still open, a question for Steve.

## No change notices

The "your know-how now lives in Skills" line is gone. The migration stays silent.

## Findable features

These came from an audit, with a real-touch phone check (`dots-main-r1.png` and `dots-place-r1.png`, prepared scene):
- **Place lights up** for decisions waiting in the Haven card: a war party, link offers, the national and global beats, applicants, the river trader, and the Table seat (`havenDecisionsWaiting`).
- **Place names the waiting decisions:** "Waiting at Haven: ... Walk home and open Place to answer."
- **Each kind of Haven decision says once where it is answered** (`havenPointerTick`).
- **Dots follow their buttons:** Menu carries the Sleep dot, Pack the hunger dot, and your own square the pods/wheel dot.
- **Actions counts what is inside** ("Actions (4 more)") and lights for titan decisions. Phones show each hidden action's hint as a line.

## Accessibility

- **Screen readers:** the story area is a live log, the stat bars are named meters that say "low", and the panel titles are headings.
- **Switches:** the settings toggles are real switches for keyboard and screen readers.
- **Motion:** the in-game reduce-motion toggle now calms the CSS animations too. The flash runs under three blinks a second.
- **Contrast:** faded text is no fainter than 0.8 opacity (was 0.45-0.7), and disabled buttons sit at 0.55 with a dashed border.

Not done yet, all from the audit:
- map cells have no names for screen readers;
- there is no text-size setting, and px sizes would break the one-screen layout;
- the quest and tutorial lines still move into Place on the phone.
