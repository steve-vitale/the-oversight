# Treating villagers the same way: the 64-seed holdout (long lane, 2026-12-28)

Steve's answers in the question UI (docs/godpath/STEVE-ANSWERS.md, "Open
questions answered in the question UI (2026-12-28)"), built as C31-C35:

- C31 (36b15bba7c): human skills are free for everyone. Only abilities eat.
- C32 (084ad8b2e1): a villager's deeds are practice for their skills, on the
  bearer's thresholds.
- C33 (452bb5371e): Crowd Favorite for a villager plays to the people at
  Haven who know them.
- C34 (f79af12176): residents learn Seed Saving working beside a knower.
- C35 (85e9bc443e): a lead good at a kind of work teaches it faster side by
  side, with no output bonus.

Items 1, 2 and 5 move balance. The holdout ran all five together.

## Setup

- Policy: playloop. Days: 120. Seeds: 63101-63164, the long lane's own
  range (not 5001-5016, 50101-50164 or 27001-27016). Taken under SIM-LOCK.
- Base root: 945a9125a0, the parent of C31. Candidate root: 85e9bc443e.
- The same observer and collector were used for both: balance-panel.js from
  the worktree, `--par 4`. `compare.md` is its output.
- Villager counters came from `villager-counters.js <root> <seed> 120`. It
  runs the root's own harness and policy, and counts the telemetry
  villager_skill_deepen, ability_evolved and seed_saving_learned, plus the
  levels held at the end. `sweep.sh` is the run.
- `summary.json.gz` holds each seed's ending, game days, scale rank and
  human-cause deaths for both arms, plus the counter totals, by skill and by
  evolution. Raw output was not kept here; it stayed in a D: scratch folder.

## Result

| | Base | Candidate |
|---|---|---|
| Table wins (of 64) | 55 | 53 |
| Table entry | 0.9375 | 0.875 |
| Player deaths per run | 0.172 | 0.203 |
| Deaths with a human or villager cause | 183 | 193 |
| Community loss | 2 | 4 |
| First bearer alive at day 60 | 0.889 | 0.905 |
| Hungry NPC samples | 0.130 | 0.127 |
| Reserve under 500 kcal | 0.0002 | 0.0061 |
| National scale access | 0.875 | 0.672 |
| Villager skill deepens | 1,753 | 4,470 |
| Deepened to level 3 | 759 | 1,732 |
| Villager evolutions | 1,660 | 2,032 |
| Bearer evolutions | 163 | 177 |
| Residents who learned Seed Saving | 0 | 3 |

15 seeds changed ending. Seven lost a win (63102, 63111, 63113, 63123,
63143, 63153, 63159) and five gained one (63127, 63131, 63142, 63145, 63161).
63111, 63117 and 63141 were lost villages. These were not traced.

Skills villagers now deepen that never moved before: foraging, diplomat,
camp_cooking, gossip_network, pathfinder, read_people, silver_tongue,
field_dressing, track_read, stalk, patient_aim, old_world_cache, the combat
skills, and others. Evolutions new to villagers:

- exploration path_lord (34) and far_seer (14);
- investigation cold_case (12) and mind_reader (7).

craft smoke_prophet rose from 23 to 122.

## The national drop: found, and fixed through people

National scale access fell from 0.875 to 0.672 (21 runs ended at regional,
against 7 in the base). Diagnosed with SIM_MUTANT logging runs on the panel's
own child (varied landing); the scripts are in `diag/`.

- Undoing one item at a time on the 18 seeds that fell (diag.sh): undoing C32
  brought 8 of 18 back to national or global, C31 6, C35 3. No single item.
- At run end every gate before the realm was the same in both arms
  (networkLive on the same day, no refusal, no defer, no exile). The
  difference was the realm itself: hierarchy.js polityOf needs three Haven
  subordinates seasoned 30 days with trust 40+. In the candidate the third
  came 20-30 days later and never seasoned before the Table ended the run.
- No proposal was refused: every judgeLink scored 55+. Haven-primary links
  come from two places: the ladder's National reward (metaProgression.js
  _ladderRewardLink, which skips a village an understanding is open with:
  regard 10+) and villagers' link ideas the bearer accepts
  (bond-initiation.js stageLinkRaise / acceptLinkRaise, then proposeLink).
- A link idea keeps two days. 62 of 75 died unheard in the candidate trace,
  43 of 54 in the base. The raiser was never away (0 of 109 expiries) and the
  bearer was home. The idea showed only as the field's Talk badge; the
  person's Haven card said nothing, and the bot's evening rotation
  (playloop.js people) never read it. It even pressed a waiting raiser for
  a Use-name 36 times instead of talking. Any change to who is where on
  which evening (C31 and C32 are such changes) moved which ideas were heard.
- Nothing in the villager brain reads skill levels or practice: C32 does not
  change what villagers choose to do.

The fix, in place:

- 5aa1da37b1 (game, havenLife.js): the Talk row says "They want a word with
  you · 10 kcal" while someone's talk request is unheard. What someone asks
  you is shown. Phone proof at 390x736 and 390x844 with trusted touch:
  `talk-row-phone.js`, receipts and the card screenshots in `phone/`
  (prepared scene labelled: evening at Haven, one adult given a link idea by
  the real stageLinkRaise; everything after is tapped). The row fits the one
  screen at both sizes; talking hears the idea and offers the link answers;
  the row goes plain after.
- 26defc5b7b (bot, playloop.js people): one person an evening whose Talk
  row says they want a word is talked to first. PL_NOASKED=1 is the old bot.

## Holdout again, with the fix

Same seeds, days and observer. Base: 945a9125a0 with the same new bot (its
game never shows the line, so the bot change is inert there: the base
reproduced the first holdout's base exactly). Candidate: 26defc5b7b.
`compare-talkfix.md`, `summary-talkfix.json.gz`, `sweep-talkfix.sh`.

| | Base | Candidate (first holdout) | Candidate with the fix |
|---|---|---|---|
| Table wins (of 64) | 55 | 53 | 53 |
| Table entry | 0.9375 | 0.875 | 0.875 |
| National scale access | 0.875 | 0.672 | 0.828 |
| Highest rank: global / national / regional / village | 21 / 35 / 7 / 1 | 20 / 22 / 21 / 1 | 32 / 21 / 10 / 1 |
| Player deaths per run | 0.172 | 0.203 | 0.156 |
| Deaths with a person or villager cause (panel death keys person:, villager:) | 172 | | 183 |
| Community loss | 0.031 | 0.063 | 0.016 |
| First bearer alive at day 60 | 0.889 | 0.905 | 0.905 |
| Hungry NPC samples | 0.130 | 0.127 | 0.123 |
| Reserve under 500 kcal | 0.0002 | 0.0061 | 0.0007 |
| Villager skill deepens | 1,753 | 4,470 | 4,269 |
| Deepened to level 3 | 759 | 1,732 | 1,601 |
| Villager evolutions | 1,660 | 2,032 | 1,865 |
| Bearer evolutions | 163 | 177 | 160 |
| Residents who learned Seed Saving | 0 | 3 | 3 |

The person/villager death count here reads the panel rows' death keys; the first table's 183/193 came from the counter runs, a different count of the same base.

National is now a regression_watch (-0.047, interval -0.172 to 0.063), not a
signal; global rose from 21 to 32. Wins moved 55 to 53: lost 63104, 63111,
63120, 63129, 63132, 63146, 63153, 63156; gained 63127, 63141, 63142, 63145,
63157, 63161. Seven candidate runs had no ending by day 120 (three in the
base). Not traced further.

Evolutions that moved most for villagers: craft smoke_prophet 23 to 102,
investigation mind_reader 0 to 43 and cold_case 0 to 29, social confessor 14
to 45 and kingmaker 13 to 40, craft waste_not 20 to 46, combat red_mist 4 to
25; system_dark titan 396 to 363, latent_knack second_sight 205 to 175, care
surgeon 93 to 65.
