# Why cold cannot kill: trace, proposed cause, and the registered 16 (w9 2026-12-27)

Lead's task: earlier runs had 68 fireless nights and no cold deaths. Trace
what a night without fire does, then report the cause before building.

## Trace (prepared scenes, the current game: lead/next 0a90c60774 + close-size)

72 scenes, one fresh game each (seed 64101): the 6 playable regions x a
cold season and a warm one x weather 'cold' and 'clear' x three beds (Haven
with its hearth out, Haven lit, open ground away from Haven with no fire).
Bearer and residents start at 12 HP, fed and watered; one sleep() to dawn.
Plus an isolated havenUpkeepDay with the burn stubbed to nothing, from 100
HP and from 2 HP, in each season of na_eastern_woodlands. trace.json.gz
holds every scene and tracer.tgz the scratch scripts.

| night | bearer 12 HP -> | residents |
|---|---|---|
| open ground, weather 'cold', any region or season (22 C in the Amazon dry season included) | 1 | heal |
| open ground, weather 'clear', winter, dawn -7 C | 28 (healed) | heal |
| Haven, hearth out, winter, weather 'cold', dawn -13 C | 29 (healed; the hearth's 3 taken) | heal, less 3 |
| Haven, hearth out, warm season | 32 | heal |
| Haven lit | 42 | heal |
| fireless upkeep night alone, winter, from 100 / from 2 | | 97 / 1 |
| fireless upkeep night alone, fall, spring, summer | | no change |

Three playable regions (sa_amazon, africa_sahel_savanna, south_asia) have no
cold season at all.

## The cause, in game terms

1. **Every cold route stops at 1 HP.** All five cold routes floor health
   at 1 (`Math.max(1, ...)`) and write health directly, never through the
   damage pipeline that records a death (hurtVillager / playerDeath):
   - game.js sleep: an exposed cold night costs 15, or 10 with a debris
     bed, minus shelter.warmth;
   - game.js: staying awake exposed through a cold snap costs 12;
   - havenWork.js havenUpkeepDay: a fireless night in a cold season costs
     residents at home and the bearer coldHurt 3;
   - temperature.js villagerStress: at -5 C or below mid-morning, every
     resident loses 3, wherever they are.

   Cold can bring anyone down to 1 HP, and then another cause takes the
   death. The only lethal cold is the bearer's frostbite status, a 2% roll
   per exposed part below -10 C.
2. **The night bite reads the weather word, not the night.** The bearer's
   exposure bite fires only when the day's weather roll is 'cold' (0.1 in
   most season tables). A -7 C clear winter night on open ground heals; a
   22 C Amazon night tagged 'cold' takes the bearer to 1.
3. **A fireless Haven never counts as exposure.** sleep() sets fireLasts
   true for every bed but a fireside, so the cold hall (hearth out) is never
   exposed. A fireless Haven costs only the hearth's 3, and only in a season
   labelled cold. That is less than one night's healing (about 15).
4. **What is not modelled:**
   - residents away from Haven (trips, camps) take no night cold at all;
   - no worn item gives warmth;
   - residents have no shelter or fire term except whether the hearth is
     out.

So the 68 fireless nights could not kill. Most fell in warm seasons, where
a fireless night does nothing to anyone. In a cold season the hearth takes
3 against about 15 of healing, floored at 1.

## Proposed fix (agent proposal, not built; the lead's call)

Cause-based, no dice, no new numbers:

- **P1, no floor:** route the four cold routes through the real damage
  pipeline, with 'cold' as the named cause:
  - residents: `hurtVillager(id, dmg, 'cold')`;
  - the bearer: `hurtVillager(villagerId, dmg, 'cold')`, which reaches
    playerDeath.

  The amounts stay. standsAgain and cheat-death apply as they do for any
  world harm. A healthy person still never dies of one night, because 3 to
  15 is less than their health. A starving, wounded or sick person can.
- **P2, the night by its temperature:** a night is cold when temperature.js
  tempC at dawn is below 0. That is the freezing line stressTick already
  uses. It replaces the weather word for the bearer's sleep and awake
  bites, and the season label for the hearth's cold-night hurt; the
  doubled burn in a cold season stays.

  A cold snap still matters, because the 'cold' weather lowers tempC by 6.
  It is just no longer a switch of its own.
- **Not proposed:**
  - clothing ("Gear changing abilities should be one of our least frequent
    levers");
  - residents away from Haven (a gap, recorded);
  - the frostbite roll (existing dice, recorded for later);
  - the cold hall: walls and a roof stay shelter for the bearer, like a
    tent, and the hearth's 3 is what a fireless hall costs. That keeps
    "Preserve nonlethal floors" from turning into a one-night kill at
    home.

## Registered 16 (terms; to run only once the fix is built and accepted)

- Base: the lead/next tip the candidate is built on. Candidate: P1 + P2 on
  that tip. The only difference: the cold routes above.
- Seeds 92401-92416 (the lead's; not goal seeds 5001-5016 or confirm seeds
  50101-50164), capable and playloop, 130 days, landing 'varied', the same
  bot files in both arms, at most 3 processes, git archive copies.
- Measures per policy and arm:
  - deaths named 'cold' (residents and bearer), and each one's health at
    dusk and its other conditions (starving, wounded, sick);
  - deaths by every cause;
  - Havens lost (villageLost), won, resident-days;
  - fireless Haven nights (v.hearthLog), freezing dawns (tempC < 0), the
    bearer's exposed nights;
  - all of these by region.
- Reading: no pass mark. Wins, losses or resident-days moving either way
  prompt investigation. A death from cold of someone above 15 HP at dusk,
  or a rise in Havens lost, is a defect to trace before any verdict.

## Terms as run (amended before any run, the lead's decision 2026-12-27)

- Base 0a90c60774 (lead/next). Candidate 9c9b08e31a: P2 as proposed; P1
  with the floor kept (every cold route through hurtVillager / addHealth
  with the cause 'cold' and minHealth 1). Cold still cannot kill, so deaths
  named 'cold' are expected to be 0. Removing the floor is Steve's question.
- Otherwise as written above. Added measures:
  - floor saves (a cold hit stopped by the floor that would otherwise have
    taken someone below 1 HP), for residents and the bearer: the size of
    Steve's question;
  - fireless nights split by "freezes by dawn" and by "season labelled
    cold";
  - the bearer's cold lines on screen.

## Results (64 runs, no failures; summary.json.gz, runner.tgz)

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| Havens lost | 0 | 1 (92415) | 0 | 0 |
| won | 8 | 9 | 14 | 14 |
| resident-days | 17,182 | 16,485 | 16,682 | 16,682 |
| deaths named 'cold' | 0 | 0 | 0 | 0 |
| floor saves, bearer / residents | 0 / 0 | 2 / 0 | 0 / 0 | 0 / 0 |
| fireless Haven nights that hurt | 18 | 0 | 11 | 13 |
| bearer cold lines on screen | 10 | 14 | 0 | 0 |

- Measurement note: the cold-hit counters (bearer bites, resident hits)
  read the new 'cold' route, so they are 0 in A by construction; A's old
  direct writes are not seen. Compare arms by lines on screen, fireless
  nights, floor saves, endings and deaths, not by those counters.
- Playloop: the same endings, deaths and resident-days in both arms; 2
  more hurtful fireless nights in B (east_asia, freezing dawns under a
  milder label).
- south_asia capable: A had 4 cold bites from the weather word at warm
  temperatures; B has 0.
- Endings moved on two capable seeds: 92405 (B won, A did not) and 92415
  (B lost Haven on day 26; A lasted to day 101). 92405 was not traced.

## Trace of capable 92415 (eu_temperate), the rise in Havens lost (trace-92415.tgz)

- Days 9-15 both arms send the bearer on a trail trip (grove, trail edge,
  creek), sleeping on open ground with no fire. Dawns are -2 to -4 C under
  clear skies. A takes no cold on any of those nights (the old rule read
  only the weather word); B takes -12, -15, -15 and then -24 (cold 15 plus
  starving) while the bearer is also going to bed hungry.
- Night 13 in B: the bearer goes to bed at 25 HP and wakes at 1; the floor
  held (both bearer floor saves are this seed). On day 14 the bearer
  reaches 0 and dies that night; calories.js names it 'the night' (a body
  already at 0 with no wounds or sickness). The mantle passes (10 people
  to 9) and the successor walks home.
- After that the hall nights do no harm (bearer at 75-100 HP, no resident
  cold hits, no floor saves). Haven's store falls from 53k to 2k kcal under
  the successor (A holds 19-43k over the same days), two people starve on
  day 25, and on the third hungry day Haven scatters (day 26).
- In game terms: the cold did the work (100 to 1 HP over four freezing
  nights in the open), but the floor moved the death to the next tick, so
  the epitaph says 'the night', not cold. The succession and the loss
  follow from that death.
- Two findings, no verdict:
  1. Honesty: with the floor kept, cold can take someone to 1 HP and any
     other tick then finishes them under another name. This is Steve's
     question (OPEN-QUESTIONS) seen in a run: the floor does not stop the
     death here, it relabels it.
  2. Harness: capable runs competent underneath, and competent reads no
     weather, temperature, sleepPreview or freezing warning; it sleeps
     where it stands. A player sees "A freezing night - sleeping exposed
     will hurt you." The bot cannot answer it, so capable B measures a
     bearer who ignores the warning. Giving the bot an answer to cold is a
     policy change and needs its own registered run.

## Correction to the 92415 trace (traced hit by hit, htrace in runner.tgz)

- The bearer's last hit was not cold. Dawn of day 14: cold's floor save
  took the bearer from 9 to 1 (sleep, addHealth 'cold' minHealth 1). Then
  the last cramp of gut rot (statusEffects.js tickStatuses, from creek
  water on day 13) took 1 to 0, writing health directly, and the illness
  ended. That night calories.js found a body at 0 with no wounds and no
  illness left and named it 'the night'.
- So cold did most of the work (100 to 1 over four freezing nights in the
  open), gut rot took the last HP, and the epitaph named neither.

## Honest naming (the lead's decision, 2026-12-27; built after the merge)

- A death the night finds (a body already at 0, or one a trivial deficit
  finishes) is named by the bearer's own last hit of this day or the day
  before: cold's floor save names it 'cold'; an illness's tick names it
  'sickness' (frostbite 'cold'; any other status its own name). Any other
  hit through addHealth leaves no name ('the night', as before). A real
  deficit is still 'starvation'. A successor never inherits the dead
  bearer's hit. The 1 HP floor stays (Steve's question).
- On 92415 the death would now be named 'sickness', the last hit.
- Proof: scripts/test-cold-death-name.js (15/0; fails 5 on the build
  before it), mutants cold-name-*.

## Merge rule: paired 95% intervals (ci.json.gz)

The repo's deterministic bootstrap (scripts/lib/balance-scorecard.js
interval, 1000 samples), on B minus A per seed. Shared-window resident-days:
each seed's resident-days summed only over the days both arms lived (the
three seeds whose lengths differ, 92405, 92415 and 92416, were rerun with a
daily series; their totals reproduced exactly).

| | shared-window resident-days, mean A / B | delta | 95% interval | Havens lost A / B | delta | 95% interval |
|---|---|---|---|---|---|---|
| capable | 1023.4 / 1019.8 | -3.6 | [-9.8, 0] | 0 / 1 | +0.0625 | [0, 0.1875] |
| playloop | 1042.6 / 1042.6 | 0 | [0, 0] | 0 / 0 | 0 | [0, 0] |

- Neither interval lies wholly on the bad side, so cold merges (the lead's
  rule). The capable resident-days interval ends exactly at 0: the closest
  call, flagged to Steve by the lead.

## Next truth fix (logged, not built)

- The daytime shiver (kcal) and rest() in a cold snap still read the weather
  word 'cold', not the temperature. Next to move onto tempC, on its own
  branch.
- Status ticks write the bearer's health directly and leave a 0-HP bearer
  walking until night (seen on 92415); the death waits for the night.
