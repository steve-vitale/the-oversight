# The System's trial is a choice (w11, 2026-12-24)

Lead's order: "The player is told "Pick one" and has no way to pick." Put the
choice on the play loop's card, with turning it down as a real choice. Costs
and rewards stay as written. The bots must see it. Panel: 16 seeds,
88101-88116, both bots.

## What existed

- **Offer.** events.json `trial_offer`. It fires once per run, on a seeded day
  in [22, 27]. It is scheduled at the System's arrival (scheduleSystemEvents)
  and fires from checkTimedEvents in endDay. `evTrialOffer` scores the five
  trials (stalk, meal, stone, tongues, ember) by the bearer's strengths and
  offers the top three. It said "Pick one" and had no control in the play
  loop. The classic Haven panel was the only way to answer it.
- **Accept.** `chooseTrialOption(id)`. Cost: `tickAction(128)` (about six
  hours) and -250 kcal. Rewards, unchanged:
  - stalk: the trap pamphlet if you have no snare; triumph gives integrate 4,
    notability and +600 pantry ("Trial feast"); otherwise integrate 2.
  - meal: triumph gives integrate 5 and +300 pantry; otherwise integrate 2.
  - stone: triumph gives integrate 4 and notability; otherwise -10 health and
    integrate 3.
  - tongues: triumph gives trust +5 and integrate 3; otherwise integrate 2.
  - ember: triumph (by a fire) gives integrate 4; otherwise -100 kcal and
    integrate 2.
- **Dawn expiry.** `checkTrialExpiry`, at the next endDay, **ran
  options[0] automatically**. Every run that reached the window already got
  the top trial, with no choice. The change therefore adds no reward. It adds
  the choice, the turn-down, and the timing: the morning now pays the six
  hours.
- **Haven.** No resident, conversation or Haven line reacts to the trial.
  Only contests.js notability weights count trial deeds.

## The change (94263fde47)

- `evTrialOffer` queues a beat (`challengeBeat`, deferred, so never over the
  night). It has the three trials in option order, plus "Turn it down" ("The
  System will take it personally."). Each trial button carries its stake:
  "about six hours · -250 kcal". Turning it down says "costs nothing".
- `declineTrialOffer()` clears the offer and says "Declined. On camera..."
- `checkTrialExpiry` skips its dawn pick while the beat is open or queued
  (`trialBeatPending`). An old save whose offer has no beat is still picked at
  dawn (control in the test).
- playloop.js: after a beat is answered with no line of its own, the play
  line it said leads the screen. At dawn it leads the strip (ui.beatSaid).
  This change touches the dawn's word list only, not the night list or the
  level-up sheet (w10's).
- The bots answer beats with choice 0, so they take the top trial.

Proof:
- scripts/godpath/test-system-trial.js: 13 pass.
- scripts/screen-truth/s-system-trial.js: scenes trial-turn-down and
  trial-take. PREPARED: the timed event is moved to today, then real taps
  (stay, fire, sleep). 8/8 at 390x844 and 390x736. With the beatSaid line off,
  2 checks fail.
- 5 mutants, all killed.

## Panel

Roots: A = 20f107b990 (before), B = 94263fde47 (after). goals-probe, 90 days,
SIM_LANDING=varied, ARM none. The wrapper is run.js (D:/owtmp/w11/trial).
Summary: panel-summary.json.gz.

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| table wins | 0 | 0 | 9 | 10 |
| village lost | 2 | 2 | 1 | 2 |
| alive at end, no win | 14 | 14 | 6 | 4 |
| resident-days (mean) | 783.4 | 799.6 | 1009.8 | 1007.2 |
| hungry share | 0.106 | 0.092 (10 of 16 down, CI [-0.028, 0.001]) | 0.197 | 0.230 (13 of 16 up, CI [+0.008, +0.058]) |
| human deaths (mean) | 1.44 | 1.19 | 4.50 | 3.56 |
| bearer deaths (mean) | 0.44 | 0.56 | 0.38 | 0.06 |
| food in (kcal, mean) | 1.79M | 1.90M | 2.37M | 2.49M |

Trial census:
- The trial was offered in 31 of 32 runs (capable 88102 lost its village on
  day 10).
- Before, every one ran by the dawn pick. After, every one ran by the card,
  as "chosen".
- The same trial was taken in each pair, and it was always options[0]
  (stalk 9, meal 19, stone 3).
- Triumphs, read from the pantry's "Trial feast": 9 before, 9 after, the same
  runs.
- No bot turns the trial down (choice 0). The turn-down is proven by test and
  screen only.

Reading:
- The reward is unchanged.
- Runs split after the trial and drift chaotically. A paired difference in
  wins (+1) or village losses (+1, playloop 88107) is one seed.
- **Investigate:** the playloop bot's hungry share rose (+0.033, 13 of 16 up,
  CI clear of zero). The capable bot's fell (-0.014). The likeliest mechanism
  is that the six hours now come out of the bearer's morning instead of the
  ending night. I did not confirm it: goals-probe samples on policy.daily, so
  I could not find the playloop runs' split day.

## Offers the play loop cannot answer (lead item 2)

Static read, then a count over 4 seeds (88101-88104) with both bots on root B:
D:/owtmp/w11/offers/count.js. "Said" is the count per 90-day run, min-max.
No bot answered any of these (0 calls to wayfarerChoose, visitorInteract,
podAnswer, podJackpotChoose or jotPendingNote).

| Offer | Line | Answer (classic only) | If ignored | Said / run |
|---|---|---|---|---|
| Wayfarer at the fire (six archetypes) and the day 8-13 "do you share?" stranger | wayfarers.js arrive lines; game.js evStranger | wayfarerChoose (classic Haven panel) | They move on after `arch.stay` days | 16-17 wayfarers in 88101; the stranger once per run. **Taken by w14** (pack trader on agent/w14-pack-trader; the other five next) |
| A visitor at Haven: trader, scout, curious, fleeing family, scammer | betrayal.js considerStrangers | visitorInteract (classic visitorHtml) | They leave after a day. A hostile one can still steal | 1-35 arrival lines per run (most runs 15-35). **Taken by w14** after the road visitors (lead's assignment, as w14 reports it) |
| The pods' intrusion: speak for them, defend them, or bargain | pods.js 175-182 | podAnswer (classic own-tile popup) | Resolved as shrugged after 3 days: mourners' opinion -3, and the ending's accusation reads it | 2-4 per run. Every one lapsed |
| The pods' jackpot "(How do you play it?)" | pods.js 283, 524 | podJackpotChoose and podJackpotApproach | Stays open | 0. It needs the bargain answered "act", which the play loop cannot do |
| A plotting companion's lure | party.js 979-980 | None anywhere. `v.lure` is never read or cleared | Nothing happens, and the lure never fires again | 0-1 per run |
| "Worth writing down. Look for 📓 Jot this down." | game.js queueJotNote (from carexplore.js) | jotPendingNote (classic cell popup) | Stays pending | 0 |

The play loop answers these through classic screens it steps aside for:
- The nomad road (changed kin, a road village's "Fight, or walk away"). The
  play loop does not draw while on the road.
- Evolution. The menu row "You · choose an evolution" opens the classic sheet.

These have a play-loop control:
- the beat card: crises, events.json beats, the trial;
- havenLife asks, including the counter-offer, the world feed, aid offers and
  begs, relief, link demands and the courts;
- the classic sheets processPendingSheets opens over the play loop: the
  ability gift, level-up, and relic enhancements;
- the self bar: the phoenix link;
- the place screen: quiet woods, the river trader, encounters, landmarks;
- the fight choices: the ToS scroll, the steeple, and the uprising.

## "Day part" (lead item 3, 0b4094ca24)

- A period shown as "day part" now reads "part of the day": Blood Price, Field
  Medicine, Time Skip, the tent's rest, Photosynthesis, Restless.
- The hand drill said "takes a day part". Friction fire takes 32 ticks, or 48
  without moss tinder, which timeWords calls "a couple of hours". It now says
  "a couple of hours of work".
- hierarchy.js (both counter-offer lines): "The table is set" became "The
  terms are laid out".
- test-break-food2's two refusal checks are updated on purpose to the new
  words.
- test-day-words now sweeps "day part" too: 16 pass. Two mutants, both
  killed.

## Seed block registered for the trials 64 (w11, 2026-12-24)

- **712401-712464** (64 seeds): the trials confirmation, play loop first,
  A = 20f107b990 (before) against D = 2ddc5958cc (the morning card and the
  full beat pump). Capable may follow on the same seeds. Approved by the
  lead. Not pooled with the 16 screening seeds 88117-88132.
- The lead suggested 88301-88364, but it was partly used: 88301-88307 in
  the October endgame rounds (evidence/2026-10-27/journey-endgame-r57 and
  r58), and other numbers in that range turn up in scripts from the same
  month. The 891xx-893xx blocks were taken too. 712401-712464 appears
  nowhere in HEAD's evidence, docs, scripts or src (git grep).
- The bot takes the first, most flattering trial every time
  (capable.contest scores a choice by its do{} kcal, dmg and prize, and a
  trial's do is {trial: id}). It reads neither food nor time, so this panel
  measures a careless player. A careful player has the card's
  "Turn it down".

## The trials 64 (712401-712464, play loop, A 20f107b990 vs D 2ddc5958cc)

128 runs, all exit 0; the trial was offered in 63 of the 64 pairs. Accepted
under the holdout rule (no clear harm in lost Havens or resident-days).

**A pessimistic player.** The bot takes the first, most flattering trial
every time (63 of 63, none declined) and reads neither food nor time. So
this panel measures a careless player. A careful player has "Turn it
down", and since 902e500e0e the card also says Haven's nights of food.

| 64 pairs | A | D | diff (95% CI) |
|---|---|---|---|
| Havens lost | 9 | 8 | |
| wins | 32 | 30 | |
| resident-days per pair | 903.5 | 939.7 | +36 (-48..+120), 32 up / 30 down |
| days reached | 112.5 | 112.3 | -0.2 (-6.0..+5.6) |
| hungry share | 0.204 | 0.205 | +0.001 (-0.022..+0.024) |
| human deaths per run | 3.81 | 4.38 | +0.56 (-0.14..+1.26) |
| human deaths per 1,000 resident-days (pooled) | 4.22 | 4.66 | +0.44 (bootstrap -0.45..+1.35) |
| the same, paired per seed | | | +1.13 (-0.25..+2.52), 37 up / 26 down |
| bearer deaths per run | 0.44 | 0.53 | +0.09 (-0.12..+0.31) |
| meals under 60% (ration-corrected / of full kcalPerDay) | 3.8% / 3.65% | 2.7% / 2.7% | |

Death rows lean against D but none clears zero. The runs in D are slightly
longer, which the per-1,000-resident-days rows account for.

**A look, not a finding: the thin-store split.** By the nights of food
when the trial was taken (C.atChoose): 11 pairs under 3 nights, with
mixed outcomes. Havens lost 5 -> 5, wins 5 -> 2, +112 resident-days per
pair: lost earlier in 712415, 712417 and 712436, newly lost in 712420
(0 nights), saved in 712461, and three wins became survivals. The 52 pairs
with 3 or more nights: lost 3 -> 2, wins 27 -> 28, +21 resident-days.
Eleven pairs are too few to call.

**Known limit of this panel: the bot's queued-day gap.** The beat pump
(342d2ce17a, 2ddc5958cc) lives in the play loop's press code
(playloop*.js), which node runs never load: the bots call the engine
directly. So in node D behaves exactly as C: on 88117-88132 all 32 D
outputs equal C's outside the census. A card the engine queued at
dawn can still wait a day for the bots. The phone scenes (s-beat-pump)
prove the pump for players. The bot is not changed on this branch.

The 16-seed screen (88117-88132; A vs C, then D) is reported above and is
not pooled with the 64.
