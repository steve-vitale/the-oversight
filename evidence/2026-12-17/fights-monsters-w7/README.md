# Fights and monsters, round 6 (w7), 2026-12-17

Branch agent/w7. Merged locally, pending ship. Nothing pushed.

## Before and after: the reviewer's player probe
Same 16 non-goal seeds (61017-61032), 75 days, playloop bot. Before is the review tree c4b3667b8; after is 2c56fc3a3. Summaries are in summary.json.gz.

| | before | after |
|---|---|---|
| bearer deaths | 37 (11 by a stranger) | 24 (0 by a stranger) |
| stranger fights / deaths / deaths from 90+ HP | 42 / 11 / 8 | 0 / 0 / 0 |
| stranger meetings in the standoff | n/a | 68 (talk turned 41 away; 27 cruel kept coming, and the bot walked away from every one) |
| Algorithm fights; most in one day | 39; 7 | 7; 1 |
| fights | 426 | 246 |
| away fights lost | 11/297 | 1/144 |
| share of wild fights with 3+ allies | 0.91 | 0.76 |
| HP lost per fight: solo / 1-2 allies / 3+ allies | 18.5 / 6.3 / 5.1 | 28.1 / 4.3 / 9.0 |

Finding [needs-eyes]: hunting strangers never caught the bot. A stranger moves at speed 4, the same as the bearer, and is sighted 4 to 6 paces away. The bearer reaches the near edge first, so a hunter only catches someone who stays. This comes from modelled causes, not a roll, but strangers now pose no threat to anyone who leaves. Possible causes to use (Steve's call): hunters fast by persona, or a beam fired down the lane at someone leaving, after a telegraph.

## Item 7: why the build makes no difference (no tuning done)
fightattr.js, run on garden-revamp-goals 49fe8d447, 45 days, buildseek plans G (free-2d268eb1) and B (brawler-juggernaut-3f560913) on seeds 9401 and 9413. Analysed with fightattr-an.js. Errors in this run were swallowed silently; the empty catches have since been replaced with counted warnings.
- **The plan does not decide the build.** On 9413 the juggernaut plan became a forager/gardener.
- **The party carries the fight.** 116 of 119 fights had allies, almost all of them 3 or more. Allies dealt 74% of the damage (9651 against the bearer's 3351); in the juggernaut-plan runs it was 84%.
- **Monsters land few blows.** Across 119 fights they hit the bearer 56 times and allies 29 times, about 3.7 bearer HP per fight. 57 of 119 fights ended with the monster routed.
- **There are free first turns.** 53 of 119 fights opened with the monster unaware.
- **Build abilities are hardly used.** The bot fights with a general kit (haymaker, read_stance, take_aim, dead_aim, stare_down, tripwire). The juggernaut's own abilities were barely used: on 9401 blood_frenzy, trade_of_blows, unbreakable and blood_magic were never used, and rage once.

The monster is not too weak per blow, and the bot is not getting free hits by a bug. The party deals most of the damage, monsters break and flee, and the bot's fight choices ignore the build.

## Not yet done when the first part was written
All four are done below (Round 6 finish).

## Round 6 finish (2026-12-17, later)

Tip: see the commit that adds this section (agent/w7); source last changed in 502b6a814. All local; merged locally, pending ship. garden-revamp-goals 44b592bf9 is merged in (no rebase).

### 1. The stranger overcorrection, from canon (c992a7c15, 41abe50d3, da1566d35)
- A cruel stranger who keeps coming and carries a beam raises it (the seen telegraph) at someone pulling away while it has a line of sight: you gain a pace, they stop and raise it. Turning to go in an armed hunter's sight is also when they raise it (leaveOf kind `raise`).
- Out of their line (cover breaks it), they lower it: no shot, no fight, and you can go. With it raised, leaving is "straight down the stranger's line" (caught), and Fight opens with the beam firing.
- Pursuit speed was not changed: every alien fighter is speed 4 in apBuildFighter and the persona data has no pursuit stat, so nothing was invented.
- The 90%-HP floor and the Talk move are kept.
- While raised, the place now says "Weapon raised at you", not "Coming for you" (seen in the browser pilot; da1566d35).

### Stranger numbers: the player probe on 502b6a814
Same 16 seeds (61017-61032), 75 days, playloop bot, one sequential chain. Before is c4b3667b8 (the review tree). after3 is 41abe50d3 (the stranger raise, before the merge); after4 is 502b6a814 (after the merge and the dice conversions). Summary: round6-finish.json.gz (probe).

| | before | after3 | after4 |
|---|---|---|---|
| days lived (sum) | n/a | 1506 | 1389 |
| bearer deaths | 37 | 25 | 21 |
| stranger fights / deaths / deaths from 90+ HP | 42 / 11 / 8 | 37 / 6 / 1 | 16 / 3 / 1 |
| Algorithm fights; most in one day | 39; 7 | 5; 1 | 15; 2 |
| fights | 426 | 262 | 241 |
| share of wild fights with 3+ allies | 0.91 | 0.73 | 0.82 |
| away fights lost | 11/297 | 7/150 | 3/134 |
| HP lost per fight: solo / 1-2 / 3+ allies | 18.5 / 6.3 / 5.1 | n/a | 20.4 / 3.8 / 6.4 |
| run ends: survived / village lost / other | n/a | 7 / 4 / 5 | 4 / 7 / 5 |

Stranger fights and deaths are real again and well below 42/11. These numbers are set by the sim, not by a target. after3 to after4 is confounded: the merge also changed scripts/policies/playloop.js (not my lane). after4 deaths by cause: the wild 5, a stranger 3, starvation 3, dehydration 3, the expedition 2, the arena 2, the Black Bear 2, sickness 1.


### 2. The three "branch" failures
test-standoff (2 checks), test-finale-epic (3) and test-gorgedrive-20261014 fail the same way on clean detached worktrees of garden-revamp-goals at 49fe8d447, f48cd242e and 44b592bf9 on this machine, so they do not come from agent/w7.
- test-standoff: fixed properly (a7c425d2f). Its prepared scenes picked squares the board's trees hid from the monster and a corner walled off from the start; the scene now asks the engine for squares in sight and with a path. Assertions unchanged; 38/38.
- test-finale-epic: in this test's world roads.js titanNeed('finale') is 19, not 20 (region-scaled since Steve 2026-11-19: Haven cap 3 + 0.6 of 29 neighbour fighters), so 19 blades pass the gate; and one of 20 mustered blades is not placed by tbPlaceHumans. Not changed (titans/finale lane); the test hard-codes 20.
- test-gorgedrive-20261014: "GREEN: no gorge line after the answer" fails identically on the base; it is quarantined. Not changed.

### 3. Dice census conversions (70ed63687, da1566d35, 502b6a814)
From evidence/2026-12-17/dice-census items 2, 3 and 10. No new dice anywhere.
- Who is attacked (item 2):
  - villagerMonsterTick: who the monster hears and goes for (villagersHeard: people, the ground's cover, its senses; a hunter takes the weakest), from round 6 item 3.
  - fieldFight seeing it first: the modelled attention-against-stealth edge builds as wariness meeting by meeting (being walked up on makes you watch harder); a new villager starts half-wary. The old rates are kept in the long run, so tracking still pays and a bulldozer is still read first more often than a hushwolf.
  - fieldFight ally share: the monster's attention share is spent blow by blow; a hunter goes for the ally with least left, anything else for the strongest.
  - expeditionLeg / expeditionMonster: an expedition meets the world monsters actually on that node that hear it; a kill removes the monster, an escape marks the villager lost to it. The cache, sign and stranger finds keep their rolls (not in scope).
- Encounters (item 3), checkEncounter: nothing spawns from nowhere and the pity counter is gone. A monster on the next ground over comes onto yours when your noise (people with you, eating loud, thicket or rubble, the dark without a bearing; Soft Step and the ghost weave take a point off) and its senses beat the ground's cover. A territorial monster or the grazing deer keeps its own ground. Eyes at least as sharp as its stealth read it first, and it does not come.
- Death rolls (item 10):
  - simNpcAmbush: resolved from weapons, armour and speed over up to three rounds.
  - ambushExchange: getting away comes from awareness and stalls; the swipe from speed; the knockout from numbers and health; the waver is the one who trusts you most; talk-down from the leader's temper.
  - apPlaygroundKill: a resident alone and unarmed on the stranger's own haunts.
  - roads.feudTick: the hungrier larder raids the fuller; a death only when the raiders outnumber.
  - baitTitan: one more dead per ten people; the lurer lives only if faster than the titan.
- Tests: new scripts/test-causes-not-coins.js (quick, 31 checks). Fourteen new mutants, all killed: field-evade-coin, field-ally-share-coin, encounter-deaf-monsters, encounter-eyes-never-read, coming-territorial-leaves-ground, expedition-meets-what-it-cannot-hear, npc-ambush-speed-ignored, npc-ambush-blows-weightless, stranger-prey-ignores-company, stranger-prey-ignores-arms, feud-raids-equal-larders, titan-lurer-always-lives, ambush-run-coin, stranger-raised-reads-coming. The 22 existing mutants guarded by the tests changed here are still killed.
- Tests changed on purpose (each says so in place): test-held-places, test-villager-wave-xp, test-monster-lost-you, between-deed, field-pain-beams, ward-deed, phase-shawl, roads, company-favor, person-trust (FORAGE 7 to 5, measured twice). Scenes are prepared by their cause; no assertion is loosened.
- Not converted (left as they are): fieldFight's tactical internals, the mFlee shuffle, grazing drift, weather after day 1, the expedition cache/sign/stranger finds, and roads.js's other rolls.

### 4. Why deaths come without a close call (coordinator item from fun-laws; cause only, nothing tuned)
w13's fun-laws reading: capable had 25 close calls against 56 bearer deaths, naive 23 against 241. I probed the deaths on tip 502b6a814 with death-probe.js. It records every bearer HP change with its message, each fight turn the policy plays (with fightEscapePlan's answer and its reason), the 3 days before each death, food in the pack and the Haven pantry. death-classify.js sorts the deaths. Seeds: capable 33001-33016 and naive 33001-33008, 120 days each (not goal seeds). The output is in round6-finish.json.gz (deathClasses). The runs are deterministic: three capable seeds re-run with the escape reason reproduced the same deaths on the same days.

| cause | capable (17 deaths) | naive (60 deaths) |
|---|---|---|
| A. Starving or thirsty with food stored at Haven, then a slow drain (lockjaw/wound-fever ticks, dehydration, starvation) | 6 | 22 |
| B. Fight with no escape the engine offers | 8 (5 on or next to the Haven tile, 3 arena) | 25 (21 on or next to the Haven tile, 4 arena) |
| C. Fight with a clear escape on offer, the bot stayed | 1 | 9 |
| D. Stranger beam fired at a raised weapon | 1 | 0 (its one stranger death was next to Haven, counted in B) |
| E. Ran across a barrier and was caught (Reunion) | 1 | 0 |
| F. Contest deaths settled off the grid (no fight turns) | 0 | 4 |

What the evidence says about the four suspects:
- **The bot ignoring warnings: the largest cause.** In A, every bearer had 0 food in the pack. The Haven pantry held 14k-153k kcal in every case but one (naive 33007 day 76, an empty pantry). The game had said so for days ("WARNING: reserves critical. Eat tomorrow or the spiral begins", "STARVING", "DEHYDRATED: find and treat water today"), and villagers were fetching water. Most of these bearers had been under 20 HP within the 3 days before. The metric does not count that as a close call because they died inside the 3-day window. A slow spiral is a death that was warned and readable, but fun-laws scores it as a death with no close call. In C, D and several B deaths the telegraphs were shown and not acted on. The Highbeam Deer locks its legs, glares and says "MOVE" over its 2-turn windup. The naive bot stood still ("You hold still, watching") and the parked beam did 73-102 in one hit (84 in one Haven-raid death in B). The stranger raised its beam (the seen telegraph), and capable spent its turn on "Machete can't reach that far". The beam then did 94 from 84 HP, which is below the 90% floor, so the floor correctly did not apply.
- **An escape that isn't available: the second cause, and a rule mismatch.** fightChoices.js `sealed()` returns true for the arena, noFlee and `playerAtHaven()`. playerAtHaven is Manhattan distance 1 or less from Haven, so it covers the Haven tile and the four squares around it. The phone's grid fight only seals the arena and noFlee: tbBarrierExit and app.js `_sealed` let a player run from a Haven raid. So the choice engine the bots read is stricter at Haven than the game a player holds. Capable's realFlee also holds ground at Haven. The naive policy never plays fight turns at all (policy handled 0 of its fatal turns; the default driver stands and swings), so for naive the seal changes nothing.
- **A sudden big hit: real, but telegraphed.** The big single hits are the deer's parked beam (72-102, after a 2-turn windup with a "MOVE" line), the stranger beam (94/101, after the raise), the Influencer's Ratio (46, arena) and a two-deer round at Haven (48). I found none without a telegraph or a shown wind-up. Big rounds at Haven come from several attackers at once.
- **No telegraph: not found** among these deaths.

So the deaths without near misses are mostly bot behaviour (not eating, not drinking, standing in a telegraph, not running) plus the sealed-at-Haven rule. Fixes that would make danger readable before it kills, for the coordinator and Steve (none done):
1. Make fightChoices' seal match the grid. Either let the choice engine offer the same exit at Haven that the grid does, or give Haven its own readable fallback ("fall back behind the others" inside the walls). This needs a design call because leaving a raid leaves the village; I did not change it.
2. Bot policies (not my lane): capable and playloop should eat and drink from the pantry when the reserve warning shows, step out of a telegraphed line, and take a clear escape when losing.
3. The close-call metric counts a 3-day survival after HP < 20, so a warned multi-day spiral never earns one. Worth stating next to the band; the threshold is unchanged.

### World numbers (WDONE)
16 playloop seeds, 610001-610016, 60 days, on 2c56fc3a3 (before the merge; not re-run on the final tip). Roaming monsters against the cap:
- days with roaming n above cap+2, per run: 24.4 before, 1.1 after;
- most days above it in one run: 46 before, 12 after;
- largest roaming n: 13-27 before, 10-21 after;
- spawns per run: 62.4 before, 92.1 after.


### Checks
- node scripts/check.js --quick on 502b6a814: 486 passed, 3 failed. The three are the expected stale proofs: test-measurement-proof-update, test-measurement-workflow and test-phone-frame-proof (not refreshed, as instructed). No test timed out. The first quick after the merge had 11 failures; each was fixed by cause in 502b6a814 and da1566d35 (listed in section 3).
- node scripts/check.js --quick on 63e81a8c6 (the docs-only merge of garden-revamp-goals 2d83aa69b; source unchanged): 485 passed, 4 failed. The same 3 stale proofs, plus test-living-garden-deed-attainment, which timed out at 120 s while goals-eval ran on two workers. Run alone, it passed 8/8 in 107 s.
- Mutants: 22 existing mutants guarded by the edited tests, plus the 14 new ones, all killed.

- goals-eval started on 502b6a814 (the commits after it are docs and evidence only), playloop and capable, screen on 16 goal seeds then confirm on 64, against the stored scripts/goals-baseline.json and goals-confirm-baseline.json: **no confirmed slip**. Three goals missed on the screen that the baseline met. None confirmed: food-solution-power (playloop) missed on the 64 as the confirmation baseline also does; skills-make-or-break (playloop) was met on the 64; abilities-make-or-break (capable) missed on the 64 as the confirmation baseline also does. Fully met on the screen: builds-gained, gardens-worth-it, info-both-ways and run-length. No goal thresholds were touched. Report: D:/owtmp/w7/r6/goals (scratch; 15468 s of confirmation).

### Browser pilot (evidence/2026-12-17/fights-monsters-w7/browser-stranger.js)
Edge through Playwright, trusted touch, 390x736 and 390x844, 0 page errors, 9 touches. Receipt and five screenshots in browser/. The failed and diagnostic pilots are kept on the scratch drive (D:/owtmp/w7/r6/browser-pilot1-failed, -pilot2, -pilot3); pilot 1 read the wrong UI for scene B.
- Scene A (a watcher stranger): Talk is the first row and works, and its line fits the card.
- Scene B (an armed, cruel stranger): turning to go makes the stranger stop and raise the beam. The place pill then reads "Weapon raised at you · 6 paces" and Go on reads "Their weapon is raised at you. Break their line first". At 736 that board had no cover row, so Back off was offered instead. Fighting after the raise opens with the beam: 90 of 100 HP, and the floor keeps the bearer at 10. The grid fight then offers "Run for it · south".
- Scene C (the Loom): the Loom is under "Actions (N more)" on the grid fight screen. Tapping it moves the hushwolf from 1 to 3 squares away, sets its hesitation and logs the Loom text.
- Seen and not fixed (UI lane, minor): that Actions row reads "Loom / Loom" (no description), and the message card shows only "(-156 kcal: food becomes fear aura.)".
- The alien emoji is an adult figure.

