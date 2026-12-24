# "day-part" a player reads, and the three untested Table gates (w11, 2026-12-24)

## 1. "day-part" swept from what a play-loop player reads

Swept src/js and src/data for "day-part" (code, not comments). "Shown" means
a play-loop path reaches it. I traced the enclosing function to a play-loop
caller (playloop*.js, havenLife.js, events fired by the day flow, Messages).

| Site | Shown? | Now |
|---|---|---|
| playloop.js:938 trader card "Trade a day-part" | shown | "Trade for about six hours" (screenshot checked at 390x844) |
| playloop.js:585 quiet woods hint "A day-part, tracking them" | shown | "About six hours, tracking them" (timeWords getter) |
| game.js evFanPackage "Opening it takes a day-part" | shown (Messages) | timeWords |
| game.js evQuietWoods / investigateQuietWoods | shown | timeWords |
| game.js evRiverTrader / tradeRiverTrader | shown | timeWords |
| game.js evTrialOffer / chooseTrialOption | shown (the offer fires; checkTrialExpiry picks at dawn) | timeWords |
| game.js abilityLevelBonus + abilities.json herbal remedy L2 "5 day-parts, not 3" | shown (level-up line) | "about 30 hours, not 18" (5 and 3 parts; timeWords would say "a day or more" for both and lose the contrast) |
| landmarks.js Search / Clear the spring / Climb the tower "(a day-part)" | shown (landmarkHereActions, playloop.js:684) | "(about six hours)" |
| comms.js runner "N day-parts each way", aid party "give us N day-parts", Between "fewer day-parts", relay "a day-part late" x2 | shown (havenLife callForHelp, commsTick on advancePart) | partWords(n) / timeWords; "on the road for less time" |
| safetynets.js aid request and answers "N day-parts" x4 | shown (havenLife requestAid / answerAidOffer, resolveAidOut) | partWords(n) |
| betrayal.js exileSelfActions "A day-part of hard labor" | not shown (app.js only) | left |
| wayfarers.js tend label and line | not shown (classic Haven panel) | left |
| events.json descriptions (fan_package, quiet_woods, cooking_lesson, river_trader, trial_offer) | not shown: each handler says its own lines; evChallenge reads a description only for beat events, and none of these is one | left |
| "_doc"/"_comment" notes in data, game.js TIME comment | not shown | left |

New: Game.partWords(n) = timeWords(n day-parts).

Not changed, worth a look: "day part" without the hyphen is a different use:
the current part of the day, e.g. "Once per day part", "Used twice this day
part", "Skip to the next day part" (abilityActions.js, game.js ability
listings, abilities.json). It names a period, not a length, so timeWords
doesn't fit; "part of the day" would.
Also: the System's trial offer says "Pick one" but neither the play loop nor
the classic screens offer a choice; only checkTrialExpiry picks, at dawn.

Proof: test-day-words (13): real engine calls for the trader, package, quiet
woods, trial, herbal remedy and landmark labels, plus a sweep of src/js and
src/data that fails on any "day-part" outside the reviewed list (JSON is
walked by key). test-aid-comms (green) now expects the time words (wording
changed on purpose). Mutants killed: trader-offer-day-part,
playloop-trader-card-day-part, runner-road-day-parts,
landmark-search-day-part, part-words-wrong-unit, herbal-data-day-parts.
test-aid-comms' "aidFight runs a real fight" fails the same on the base
(bf6cae795c), so this change didn't cause it, though quick counts the script
as passing.

## 2. The three gated lines no green test covered

test-table-unnamed (19) now drives, each before and after the Table is set:
- the global beat (hierarchy.js): stageGlobalBeat, then answerGlobalChoice
  feast and decline: the summons, the feast line, the species-agency unlock;
- the pellet's cold seat (progression.js checkArc), with the arc's inputs
  prepared (day 95, seat none, reactor online);
- a veteran's wait (villager-brain.js holdVoice), through the real
  vbrainExecuteDepart.
Found on the same path: the global journal note "The table comes later." was
ungated. It's gated now too.
Mutants killed: pellet-seat-names-table-early,
global-summons-names-table-early, global-feast-names-table-early,
species-agency-names-table-early, global-journal-names-table-early,
veteran-wait-names-table-early.

## 3. A guard on strings naming the Table: skipped

There are 463 string-carrying code lines with the word "table" in about 40
files (table.js 88, hierarchy.js 49, the table-*.js endings, win-plan.js 19,
metaProgression 18, convoTopics 15, contests 15, ...). A sample is a mix:
- code keys (plan.stage === 'table', data-table-seat, warn labels);
- furniture ("six different gifts on one table");
- negotiation idiom ("The table is set — accept their terms", hierarchy.js:834,
  which uses the Table announcement's own words);
- real Table naming (convo-wants.js:3454 "The table will still be here", in
  a phase believed unreachable).
Telling them apart needs judgement on each line, so a short reviewed list
can't cover it without many false hits. One possible alternative: a ratchet
that freezes today's lines and fails only on new ones. Not built.

## Checks on the branch tip

Quick (--jobs 1): 671 passed, 5 failed. The five are the known ones: the
three measurement proofs (the harness changed in lead/next), the phone
frame proof (waiting on w10), and analyzers-read-gz (a file outside the
sparse checkout). test-goals-fed-arm passes on this tip. screen-truth, every
scene: 142/0 at 390x844 and 142/0 at 390x736. The trader card at 390x844
reads "Trade for about six hours".
