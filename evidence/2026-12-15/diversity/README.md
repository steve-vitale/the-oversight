# Did the port trash character diversity? (2026-12-15)

Steve: "Did we trash our character diversity in the port over?"

Short answer, measured: partly. The engine still makes characters different
(their bodies, plants known, hunting skill, languages, what they carry, how
their skills grow all run whatever the screen), but the play loop showed
almost none of it. A character's own actions out of a fight were never
offered, the System's offer card was never answered by the play-loop bot, the
fire told every telling in plain English, and nobody's voice was heard.
Conversation (the diplomat's, interpreter's and mediator's whole trade, and
where languages are learned) is still only in the classic view (ledger C12).

What changed: own actions on the place and Haven screens, the bot answering
the offer card, fire tellings in the teller's tongue. Numbers below.

## Inventory: what makes a character play differently

| difference | classic game | play loop before | play loop now |
|---|---|---|---|
| Occupation skills (characterGen `granted`, `grantOccupationSkills`) | Ability bar out of fights (app.js `abilityBarHTML` over `Game.activatableAbilities`/`activateAbility`); combat grid in fights | Fights only (classic grid, C11); passive hunt modifiers (game_sense, patient_aim, tracker) still fire inside `huntAnimal` | Place and Haven screens offer the bar's explore/field/camp entries that need no picked target (`placeSkillActions`/`placeSkillDo`, journeys.js) |
| Learned skills and System abilities with actions (abilityActions.js `actions`, `_legacyActivatables`: field_medicine, herbal_remedy, purify, dowsing...) | Same ability bar | Not offered | Same offer as occupation skills |
| System ability offer card (`scholar.abilityChoices`, `chooseAbility`) | Card drawn over every screen | Card drawn (seen in browser) but the play-loop bot never answered it: 0 abilities held in 240 runs | Bot answers with capable's chooser (`chooseOffers`); measured below |
| Social actions (diplomat, mediator, peacemaker...: context `social`) | Conversation (People menu, `talkTo`/`convoTurn`) | Not reachable | Still not reachable: belongs to the conversation port (C12) |
| Languages (origin, occupation `polyglot`, `commLevel`) | Gate talk, teaching, requests, lies; foreign speech (`foreignLine`/`renderForeign`); hearing a tongue teaches it (`langExposureGain`) | Ignored: fire tellings in English, no tongue ever heard | Fire tellings from someone you share no words with are in their tongue; hearing them counts toward learning it (`fireVoice`, journeys.js) |
| Body/stats (`occupationStatBonuses`), kcalPerDay, huntTier | Engine | Engine (same) | Same |
| Plants known (`plantsKnown`), familiarity tier by origin | Engine; codex | Engine; place lessons show codex entries (C3) | Same |
| Starting items (`itemBias`) | Pack | Pack (inventory sheet) | Same |
| Snares/pits (`knowsSnare`, `knowsPit`) | Set trap from the classic pack screen (`setTrap`) | Never set (0 setTrap in 240 play-loop runs; capable 1.8/run); 5 of the 10 sampled occupations know snares | Not restored: C8, Steve unsure about snare setting |
| Villager temperament (`temperamentTalk`, `voiceLine`) | Conversation small talk in their voice | 0 of 106,187 lines shown on play-loop screens were a temperament line | Not restored: needs the conversation (C12) |
| Villager sharing style (`personality.sharing`) | Engine: pot share, theft, garden volunteers | Engine (same; not touched here, another agent owns villagerMealDay/tracks.js) | Same |

## How it was measured

`scripts/diversity-probe.js` (shared harness: `loadGame({seed})`,
`setupGame(G, origin, undefined, {occupation})`, one harness per child
process, 8 in parallel). Ten contrasting occupations (hunting_guide,
rancher, butcher, fisherman, forager, er_nurse, farmer, truck_driver,
interpreter, soldier) x three origins (Columbus, Ohio; Berlin, Germany;
Lagos, Nigeria) x 8 seeds whose offered cards really hold that occupation
(discovery.json; no forced characters) x two bots (playloop: only what the
play loop offers; capable: the classic game) x 60 days. 480 runs per panel,
0 errors, 0 excluded. Per run: top-level verbs, skill/ability uses that
reached play (`noteAbilityUse`, held abilities only, first bearer), food got
by the bearer's own hands, offers the bar and the play loop made, skill
levels gained, System abilities held, trust, people talked to, survival,
and per villager: work for Haven, fire tellings, shared language, sharing
style, temperament. eta squared is the share of variance between
occupations within an origin; JSD compares occupations' verb/use profiles
against a split-half seed-to-seed floor.

Commands (Git Bash, from C:/ow/w2):

    # baseline: a frozen root of 7509b53b39 (git archive of src, scripts,
    # index.html into a scratch folder; the probe copied in before the
    # fire-tongue fields were added), so no edited code could leak in
    node <frozen-root>/scripts/diversity-probe.js --out evidence/2026-12-15/diversity/baseline --par 8
    # after: this checkout, same discovery (copied), same seeds
    cp evidence/2026-12-15/diversity/baseline/discovery.json evidence/2026-12-15/diversity/after/
    node scripts/diversity-probe.js --out evidence/2026-12-15/diversity/after --par 8
    # villagers with narration on (classic log lines vs play-loop screens)
    node scripts/diversity-probe.js --occs interpreter,hunting_guide,farmer --origins "Columbus, Ohio|Lagos, Nigeria" --seeds 3 --narration --par 3 --out evidence/2026-12-15/diversity/villagers-narrated

The baseline run was interrupted once when drive C: filled up (0 bytes
free, from outside this work); 359 complete rows were kept and the driver
resumed (it skips finished runs). An "after" run started while code was
still changing was thrown away and rerun from scratch. Each folder has
raw runs.jsonl, summary.json, summary.md and driver.log.

## Results

The capable (classic) panel is byte-identical before and after (same means
to the decimal): the changes touch only the play loop.

### Before: what the play loop lost (baseline, 240 runs per bot)

| | classic (capable) | play loop |
|---|---|---|
| own occupation skill uses that reached play, per run | 21.1 | 2.3 |
| all skill/ability uses, first bearer | 103.6 | 6.3 |
| non-combat skill/ability actions taken | 3.6 | 0 |
| character actions the screen offered (distinct) | 10.3 (bar) | 0 |
| System abilities held at end | 5.5 | 0 |
| skill levels gained | 21.4 | 11.2 |
| people talked to | 13 | 0 |
| language exposure gained per run | 27.3 | 0 |
| fire tellings in the teller's own tongue | (no fire) | 0 of all |
| villager temperament lines shown | (conversation) | 0 of 106,187 lines |

Six of ten occupations had no own-skill use at all in the play loop
(butcher, forager, er_nurse, farmer, truck_driver, interpreter); the
interpreter, the classic game's most distinct character (168.8 diplomat
uses per run), was indistinguishable from a truck driver.

### After (play loop, matched seeds)

| | before | after | classic |
|---|---|---|---|
| own occupation skill uses | 2.3 | 10.7 | 21.1 |
| all skill/ability uses | 6.3 | 54.9 | 103.6 |
| non-combat actions taken | 0 | 99.2 | 3.6 |
| character actions offered (distinct) | 0 | 10.9 | 10.3 (bar) |
| System abilities held at end | 0 | 3.6 | 5.5 |
| skill levels gained | 11.2 | 12.1 | 21.4 |
| use-profile distance between occupations over the seed floor (JSD excess) | 0.255 | 0.316 | 0.071 |
| verb-profile distance excess | 0.008 | 0.021 | 0.002 |
| eta2 of offered actions between occupations | 0 | 0.356 | 0.282 (bar) |
| eta2 of non-combat actions taken | 0 | 0.385 | 0.073 |
| fire tellings in a tongue the bearer does not share | 0 (all told in English) | 217 of 1,601 | - |
| language exposure per run | 0 | 0.48 | 27.3 |

Own skill uses per occupation, play loop before -> after (classic):
hunting_guide 9.9 -> 35 (10.9); rancher 5.9 -> 38.5 (4.9); fisherman
4.5 -> 16.9 (6.7); forager 0 -> 13.5 (16.4); butcher 0 -> 0.4 (0);
soldier 3.1 -> 2.9 (3.2); er_nurse, farmer, truck_driver, interpreter 0 ->
0 (classic: 0, 0, 0, 168.8). The nurse's difference shows as field
medicine and her System pick (cold_blooded 88 uses), not as a granted
skill; the interpreter's is all conversation, which the play loop still
lacks.

Survival did not move (matched pairs): villages lost 70% -> 72% of runs
(lost only before 36, only after 42; sign test far from significant),
bearer days 25.5 -> 25.4, residents alive 6.7 -> 6.6, deaths 6.3 -> 6.35.
Food got by the bearer's own hands rose 37,827 -> 51,647 kcal per run
(hunting reads and clean shots land more kills) without changing who lives:
food got is not what is losing play-loop villages. By origin, losses moved
Columbus 54 -> 64, Berlin 73 -> 67, Lagos 41 -> 43 of 80; watch Columbus,
but no claim either way at this sample size.

### Villagers: do temperament and sharing show and matter?

- Temperament: 0 lines in a villager's temperament voice on any play-loop
  screen (127,750 lines shown after). In the classic game the voice lives
  in conversation (`temperamentTalk`, `voiceLine`), which the play loop
  does not have. Not restored: it comes with the conversation (C12).
- Who helps: work done for Haven by sharing style, eta2 0.005 (play loop)
  and 0.018 (classic); by temperament 0.033 and 0.059. Neither style nor
  temperament decides who works, in either view. Fire tellings by sharing
  style eta2 0.007, by temperament 0.011: nobody tells more or less for
  who they are. (Who keeps food is villagerMealDay/tracks.js, owned by
  another agent; not measured or touched here.)
- Language: before, a villager who shares no words with the bearer told at
  the fire like everyone else (tellings per villager: none 0.5, full 0.4).
  After, those tellings come in their tongue and are heard; see the
  narrated panel below for what the log carried.

Narrated panel (villagers-narrated/: interpreter, hunting guide, farmer x
Columbus and Lagos x 3 seeds x both bots, 60 days, after the change): the
play loop's fire heard 119 tellings, 14 of them in a tongue the bearer did
not share; language exposure per run 0.4 (classic, through conversation:
28.1). Temperament lines in the narration log: 0 in both views. In the
classic view those lines reach the player as conversation replies
(convoTurn returns them to the screen, about 660 turns per capable run), not
through the log, so this probe cannot count them there; on the play loop
there is no conversation to carry them.

## What was restored (play loop only)

1. A character's own actions, out of a fight (journeys.js
   `placeSkillActions`/`placeSkillDo`; playloop.js place and Haven
   screens). Exactly the classic ability bar's explore/field/camp entries
   that need no picked target, with the bar's own availability and reason,
   used through the bar's own `activateAbility`. Social actions stay in the
   conversation; targeted ones stay in the classic bar. Ready ones sit
   right after the first place action; unready ones go to "More here". The
   Haven evening shows at most two ready ones. Fits one screen at 390x736
   and 390x844 (browser/ screenshots; desktop clicks in the Claude browser
   pane, not trusted touch, so not a phone-frame receipt).
2. The play-loop bot answers the System's offer card with capable's
   chooser (scripts/policies/playloop.js `answerOffer`), as it already
   delegated contests. The card is drawn on the play loop for players
   (seen in the browser); the bot had simply never taken one.
3. Fire tellings in the teller's tongue (journeys.js `fireVoice`, called
   from `fireEvening`; playloop.js night screen). A teller with no shared
   language tells in their tongue through the classic `foreignLine` and
   `renderForeign` (never auto-translated; you see what you can catch), and
   hearing it counts toward learning it (`langExposureGain`, once per
   telling). Words: their 'agree' phrases for a haul, 'need_food' for an
   empty-handed return, 'openers' as fallback. Prepared-scene browser check
   at 390x736: browser/night-390x736-fire-in-yoruba-prepared.jpg (a
   resident's languages were set to Yoruba and a haul added from the page
   console, then the real "Go to the fire" button pressed).

Proof: scripts/test-playloop-own-actions.js (11 checks; 6 mutants
own-actions-* all killed), scripts/test-fire-tongue.js (9 checks; 5
mutants fire-tongue-* all killed). The bot change cannot be mutated through
the harness (policy files are not loaded through it); the after panel is
its measurement (0 -> 3.6 System abilities held).

## What is left

- Conversation in the play loop (C12): diplomat/mediator/peacemaker
  actions, trust built by talk, languages learned by talking (28 exposure
  per run classic vs 0.4 now), villagers' temperament voice. This is the
  largest remaining loss: the interpreter is still a generic forager.
- Snares (C8): 5 of the 10 sampled occupations know snares; the play loop
  never sets one. Steve is unsure about snare setting; left for his call.
- Targeted actions (pick a person or item) stay in the classic bar.
- Survival on the play loop is unchanged by any of this (70-72% of 60-day
  play-loop runs lose the village, against about 23% classic): what loses
  those villages is not the character layer.

## Goals (scripts/goals-eval.js, 16 goal seeds x 90 days, unchanged thresholds)

Run twice with the same tooling: on a frozen archive of HEAD 7509b53b39
(goals-eval-before/) and on this change (goals-eval/). The committed
scripts/goals-baseline.json does not reproduce at HEAD itself: HEAD already
"slips" skills-make-or-break (capable, playloop), abilities-make-or-break
(capable, playloop) and run-length (capable) against it, with capable
numbers identical before and after this change. Against HEAD, nothing
slipped:

| goal (playloop) | HEAD | this change |
|---|---|---|
| skills-make-or-break | no (resident-days loss 0.035) | yes (0.237) |
| abilities-make-or-break | no (-0.070) | no (0.048) |
| food-limits | no (gain 0.033) | no (-0.013) |
| food-solution-power | yes (spearman 0.926) | yes (0.646) |
| villagers-own-paths | no (grew 0.593) | no (0.601) |
| info-both-ways | yes (told per 10: 10.5) | yes (12.6) |
| builds-gained, gardens-worth-it | yes | yes |

All capable rows are identical. Every play-loop goal run loses its village
within 90 days in both arms (lostNone 16, lostCut 16), so the
make-or-break goals on the play loop are read from resident-days only.
