# The fire runs both ways (ledger C5)

Steve 2026-12-15: "Yes villagers should be constant info source and vice versa."

## What changed

- **At the fire, you tell what you found** (`placeLore.js` tellTheFire, run
  with the evening's hearing). Each forage you made today goes to everyone
  sitting at Haven. It enters their own place memory as a story:
  - written by villager-brain `notePlace` as secondhand, with the kind of
    ground and `toldBy` set to the bearer;
  - their own eyes outrank it;
  - a find is told once.
- **The story is honest.** What you took is not there for them, so they hear
  the yield scaled by the ground you left: lush 1, thinning 0.6, picked 0.25,
  barren 0. The scale uses `depletionLevel`'s own words, already kept on the
  account.
- **A hunter who came home tells where.** `villagerHuntResolve` now returns
  the real tile it hunted. `resolveOneAssignment` files that as an account,
  heard at the fire like a forager's.
- **Talk trades ground both ways.** This happens at the end of any held
  conversation (`conversation.js` endConvo, 4+ lines, the same gate as the
  social deed).
  - Their best place seen with their own feet becomes an account from them,
    heard at once.
  - Your best find of the last week goes to them as an honest story.
  - Nothing is told twice.
  - This is how villagers already trade on a visit (villager-objectives,
    vbrainTellPlace).
- **The night screen.**
  - "Told at the fire" names who heard it and how you left the ground.
  - "The map learned" names each act: "No kill" beside a forage's kcal,
    where before it read a bare "Empty-handed".

## Proof

- `scripts/test-fire-both-ways.js`: 22 checks, seeds 7, 42, 99, 3, 11 and 5.
  It drives the real hunt duty and real conversations (startConvo, convoTurn,
  endConvo).
  - The brain's pick is a weighted roll, so the test counts picks over 30
    rolls.
  - Told that the meadow gave nothing, the forager stops picking it.
- Failing controls: cutting any one of the three hooks fails the test.
  - The fire telling: 5 checks fail.
  - The hunt hook in game.js: 5 checks fail.
  - The conversation hook: 4 checks fail.
- On seed 99 every hunter hunts (4,0), which is another village's tile. A
  place account never sits on safe ground, so the test checks hunts on open
  ground only. That villagers hunt on another haven's tile is a finding for
  C7.
- Browser, by touch, at 390x844 and 390x736, continuing the C4 save:
  - Sleep into day 9; forage at Creekside grove (180 kcal); head home; go to
    the fire.
  - The night row read: "You told Kathleen and Petra it gave about 180 kcal,
    and you left it thinning". The story they hold is 108 kcal.
  - The row wraps to two lines and both heights fit.
  - Screenshots: `.playwright-mcp/fire-told-{844,736}-r2.png`.
  - The first night (r1) showed the contradiction "About 1630 kcal ·
    Empty-handed", from the same day's hunt. That is now fixed.
- Not shown by browser: the conversation trade. It adds no UI. What you hear
  shows in place lines, which already render other people's accounts, and the
  node test drives it through the real conversation API.

## Sweep (playloop, 60 days, `driver.js`; the no-tell arm drops only the bearer's stories)

| | tell | no tell |
|---|---|---|
| 16 screening seeds, survived | 2/16 | 5/16 |
| 64 holdout seeds (101–164), survived | 21/64 | 17/64 |
| holdout discordant pairs | 9 | 5 (sign test p 0.42) |
| holdout game days, paired | +0.3 ± 0.65 | |
| tellings a run (holdout) | 108.9 | 0 |
| places told / villagers who heard | 7.6 / 11.9 | 0 |
| villagers' forage haul kcal (holdout) | 4276 | 4584 |
| pantry kcal at end (holdout) | 2354 | 1104 |

- **Outcome is neutral.** The screening and holdout panels point opposite
  ways and neither is significant.
- **The no-tell arm reproduces C4's dusk arm exactly**, seed for seed.
- **Unexplained:** villagers' own forage hauls run about 7% lower with
  stories in both panels.
  - The honest-ground scaling did not move it. The first run (`r1/`, before
    the scaling) is outcome-identical to the second: a story above 600 kcal
    still saturates the brain's value, and below that the scaling changed no
    pick.
  - Next suspect: the bearer and the villagers it tells now work the same
    near ground.
- The playloop bot holds no conversations, so the talk trade has 0 events in
  sims. Classic policies converse; this panel does not measure that.

Files:
- `driver.js`, `compare.js` (screening), `compare-holdout.js`
- `sweep-60d-*` (screening), `r1/` (screening before the honest scaling)
- `holdout/` (64 seeds; `holdout/compare.txt` is the table's source)

## Still open (C5)

- "Conversation topics carry place news both ways" holds through any held
  conversation, but there is no topic of its own yet ("where's the good
  ground?").
- Place news beyond food is not told yet: monsters, water, caches.
