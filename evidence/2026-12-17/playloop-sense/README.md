# Play-loop bot: playing like a phone player (w6, 2026-12-17/18)

The whole-game review (evidence/2026-12-17/sense-review) gave w6 eleven defects in the play-loop bot, `scripts/policies/playloop.js`. The lead added more:
- (a) the Table on the price;
- (b) the build kit;
- (c) the counter by need;
- (d) w13's forced-standoff hooks kept without the coin;
- (e) no press that changes nothing;
- (f) the watch through the real game action, with thefts seen measured;
- (g) bots heed the warnings (play loop and capable.js).

Steve's rule of 2026-12-17 applies throughout: "ver few things in this should be 'dice3 driven". No fix adds a roll.

Only bot code changed: `scripts/policies/playloop.js`, `capable.js`, and `table-judgment.js` (an opt-out of the day-125 sit). `src/` is untouched apart from merges from garden-revamp-goals.

## Measurement

All numbers come from non-goal seeds.

- **Probe:** `D:/owtmp/w6/probe/probe.js`. Seeds 61001-61032, 75 harness iterations (about day 60-118). Default landing, sequential seeds, 2 processes.
- **Probe arms, on the same seeds:**

  | arm | tree | what it is |
  |---|---|---|
  | **pbase** | 390eaa055 | garden-revamp-goals tip; the bot before this round |
  | **pfinal** | ee168c83f | every item, with the first first-strike read (anything unseen, with company) |
  | **pwide** | ee168c83f, `PL_WATCH_WIDE=1` | the watch posted for stores and strangers as well |
  | **pnostrike** | ee168c83f, `PL_FIRSTSTRIKE=0` | no first strike |
  | **pkind** | 16f423074 | **final**; first strike only at a kind beaten cleanly before |

- **Holdout for the first strike:** pkind on 61033-61096. The no-strike arm was run only on the seeds where pkind struck; on the others the two arms are identical. That was checked on 61001-61032: every seed without a strike ended the same.
- **Capable census:** `D:/owtmp/w6/death`, seeds 33001-33016, 120 days.
- **goals-eval:** screen 16, confirm 64, on 16f423074.
- **`summary.json.gz`:** probe aggregates and per-seed ends for every arm, the holdout, the skills A/B, both goals reports, the census and the death traces. Raw runs stay on D:.

| 32 runs, 61001-61032 | pbase | pfinal | pnostrike | **pkind (final)** |
|---|---|---|---|---|
| villages lost | 8 | 12 | 6 | 9 |
| mean day a village was lost | 77.9 | | 90.0 | 91.3 |
| people at the end (all runs) | 807 | 477 | 665 | 650 |
| people at the end, the 17 seeds alive in both pbase and pkind | 448 | | | 434 |
| fights | 572 | 1,415 | 687 | 685 |
| bearer deaths | 47 | 33 | 32 | 28 |
| hunger/thirst deaths at Haven (with 10k+ in the pantry) | 10 (8) | 8 (5) | 6 (3) | 4 (1) |

The base bot lost its villages earlier, with people still inside: one was lost on day 78 with 28 people. Final's losses come later, with Haven nearly empty. That is why "people at the end" falls while the villages that survive are level (448 against 434).

## Item by item (pbase → pkind unless named)

1. **First strike never fired.** The read compared the awareness label, a string, with 0.
   - **The first fix (pfinal)** struck when the monster was unseen, the bearer was at 70+ HP, and someone was beside them or the beast had been stood against before.
     - It made 1,279 first strikes: 12 villages lost, 477 people at the end.
     - It fought 886 unaware monsters: 511 routed, 227 fled.
   - **Final** strikes first only at a kind this player has beaten cleanly before. "Cleanly" means the same bearer, nobody lost, the beast gone from the place, and the bearer still at half health or more. The memory (`ctx.plKinds`) is set by the bot's own fights.
     - First strikes: 0 → 21.
     - HP lost per fight against an unaware monster: 7.5 → 4.0.
     - Clean wins remembered: 88. Kinds marked as hurting: 3.
   - `PL_STRIKE_WIDE=1` keeps the first read for an A/B. w13's `PLAYLOOP_FORCE_STANDOFF` still forces one answer, with no coin.
   - **The cost on 61001-61032:**
     - pkind struck on 12 seeds. On those seeds against pnostrike, 3 villages flipped to lost and none to saved.
     - People at the end: 650 against 665.
   - **Holdout, 61033-61096:**
     - pkind struck 44 times, on 25 of 64 seeds.
     - On those 25 seeds against no strike:
       - villages lost: 6 against 7, with 4 flipped to lost and 5 to saved;
       - people at the end: 498 against 463;
       - bearers killed in fights: 7 against 10.
     - Over both seed sets (37 seeds with a strike): 11 villages lost against 9, with 7 flipped to lost and 5 to saved. That is within noise. The first fix lost 12 villages on 32 seeds against no strike's 6. The kind read is kept.
2. **Hidden lurkers.** The bot acts only on `sd.shown`.
   - It acted on a hidden monster 0 times in every arm.
   - Hidden meetings ignored: 423.
3. **It left almost every monster.**
   - Still left: 2,886 of 3,095 meetings → 2,954 of 3,129.
   - By canon, combat is the risky choice unless the build and party say otherwise, and pfinal shows what pressing harder costs.
   - What changed:
     - It now works the place beside a monster that is not on the bearer when the pantry is short: 51 times.
     - It counts the work it walked away from: 694 places.
     - It strikes first at a kind it has beaten (item 1).
     - It fights more: 572 → 685 fights.
4. **Fishing.** "Fish" is tried wherever the place offers a cast.
   - Casts: 1 → 2. pfinal cast 23 times and caught 14, after finding a line.
   - Every cast needs a `fishing_line`, and the play loop has no crafting (finding).
5. **Found gear.** The pack's Equip/Wear is pressed, ranked by equipment.js's own score.
   - Items worn: 300.
   - A better item left unworn at the end: 117 → 2.
6. **Party invites.** Conversations go through each thread in turn, and `partyUp` asks the two most-trusted fit people.
   - Invites: 527 → 551. Accepted: 243 → 272. In the party at the end: 151 → 146.
   - `invite_party` almost never appears on a conversation's opening screen, so `partyUp` adds little. **Partly done.**
7. **Asks answered by option order or a coin.** `askChoice` answers every card kind from its text and from Haven's pantry, people, health and trust.
   - Applicants are taken in when the pantry holds 5+ days. The old rule was the same, plus a 0.5 coin.
   - First-option share: 0.69 → 0.63. The rest are cards whose right answer is listed first.
8. **The quiet woods.** The bot investigates whenever the place shows the choice.
   - The event came 23 times and was investigated 0 times in every arm. The play loop has no button for it (finding).
9. **Strangers.** A stranger is fought the first time. Once one has killed a bearer, or left one under half health, the bot runs from later strangers by the clear way out with the fewest blows. The memory is the player's.
   - Bearer deaths to strangers: 6 → 5.
   - Stranger fights: 49. Strangers talked away: 107.
10. **Starving beside full stores.** Two causes:
    - the night fell inside the harness's last wait;
    - the bearer was stranded one tile outside the gate.

    Bedtime now runs in upkeep: drink, take the earliest-spoiling ready food, refill two bottles. A stranded bearer walks home.
    - Hunger/thirst deaths at Haven: 10 (8 beside 10k+) → 4 (1).
    - All hunger/thirst deaths: 14 → 4.
11. **The Table always picked path:beloved.** The door is scored with no coin.
    - Paths: 5 beloved of 8 → 2 beloved and 2 feared of 4.
    - Seats: 8 → 4, now sat on the price; see (a).

Lead's additions:

- **(a) The Table on the price, not LATE_DAY.**
  - The bot calls `priceReady(Game, { lateSit: false })`.
  - The last-chance sit happens only on danger the game shows.
  - Last-chance sits: 5 → 1. Waits: 312 → 176.
- **(b) The build kit.** Ability actions are ranked by `Game.buildScore`.
  - Kit presses: 0 → 47: ambush 21, open_trade 10, rage 10, stoke 5, brace 1.
  - `PL_NOBUILDKIT=1` is the A/B arm.
- **(c) and (e) The counter by need.**
  - Presses: 24,092 → 6,257.
  - Presses that changed anything: 17% → 88%.
  - Put-away share: 85% → 19%.
- **(d)** The forced-standoff hooks are kept, with no coin. test-playloop-sense covers them.
- **(f) The watch, through the card's own `Post watch` action.**
  - The play loop reads the game's theft mark: the `_psychoState` stage turning 1. It uses the mark because sims silence the log line.
  - It posts the watch, on a natural, for 7 days after a theft is read.
  - **Thefts seen:**

    | arm | psycho thefts seen | visitor thefts seen | watches posted |
    |---|---|---|---|
    | pbase | 0/16 | 0/5 | 0 |
    | pkind | 0/22 | 0/3 | 28, all for a theft read |
    | pwide (also for stores and strangers) | 2/19 | 0/6 | 1,129 |

  - Why so few are seen is a game finding, below.
- **(g) Warnings.**
  - **Play loop:** bedtime and the walk home when stranded (item 10).
  - **capable.js:**
    - `heedWarnings` acts when hunger is at 25% of the cap or hydration is under 30. It eats or drinks from the pack, else walks home. At Haven it eats and drinks from the stores.
    - `carryOut` carries 1,500 kcal of cooked or kept food out.
    - The bearer steps out of shown lines.
    - A Haven fight is judged stay-or-run like anywhere else. `CAP_HAVEN_HOLD=1` keeps the old hold.
    - The one-blow read (ff2720ca7) runs when one more of the biggest blow seen would put the bearer under the floor. Blows are read from the log, or from the HP bar between turns when the log is silent.
  - **Census** (deaths / in fights / empty beside 10k+ stores):

    | arm | tree | deaths | in fights | empty beside 10k+ stores |
    |---|---|---|---|---|
    | before | 390eaa055 | 17 | 7 | 8 |
    | warnings, no blow read | afe9bea8a; `CAP_NOBLOWREAD=1` on final gives the same | 21 | 11 | 4 |
    | **final** | | 18 | 10 | 4 |
    | `CAP_HAVEN_HOLD=1` | | 24 | | |

  - The warnings halve the deaths beside full stores. The fight deaths that rose when Haven fights became stay-or-run came partly back down with the blow read.
  - **The naive policy plays none of its fight turns.** Place-scene fights go through choiceFight, and grid fights use the harness default strike. This is the intended newcomer, and it was left unchanged.

## goals-eval (16f423074, screen 16 + confirm 64)

- **Screen:** one miss that baseline met, food-solution-power (playloop): spearman 0.141.
- **Confirmation (64 seeds):** met, with spearman 0.391 in 77.8% of resamples; the confirmation baseline missed it. **No confirmed slip.**
- **skills-make-or-break (playloop):** met on the screen (loss 0.142, lostMore 5). On ee168c83f it had missed the screen (-0.087) and was met on confirmation.
- **capable:** run-length met (meanEndDay 106.75). Its other misses are baseline misses.

## Game findings (bot-only lane: not fixed)

- **The watch is almost never present when a theft lands.** `resolveAssignments` deletes watch assignments before `corruptionTick` runs. Even with 1,129 watches posted, 2 of 19 psycho thefts were seen.
- **Visitor theft** (`betrayal.js hostileVisitorTick`) is always `witnessed:false`, and it is rolled.
- **A patrol is a monster hunt.** `resolvePatrol` sends the patroller after the nearest roaming monster, and the patroller can die. In the pfinal death traces, patrols gave 40 deaths against 0, and raid ticks 79 against 30.
- **Sims silence narration** (`G.say` is a no-op). Every bot reader of `Game.log` reads nothing in sims, including capable's held-take kcal and the play loop's held-take read. The new readers use state marks or the HP bar instead.
- **The quiet woods** have no play-loop button: journeys.js `areaActions` never offers it.
- **Fishing** needs a `fishing_line`, and the play loop cannot craft one.
- **Strangers** read "skittish": the hostile fighter has no mdef.
- **A mustered Haven breaks to a raid** when the few people outside are hurt.
- **The creek strand:** "Turn for home" walks back into the creek (`plBlocked_creek` 13).
- **Capable's warned walk home is blocked** 141 of 246 times. The home path refuses and the bearer stays out.
- **Coins remain elsewhere in the play loop**, outside this round's items:
  - dawn plan 0.2;
  - dusk 0.5;
  - held-ground creep 0.35;
  - snares;
  - evening gatherings.
