# The dark pulls through people (proposal part C, w12)

Branch agent/w12-pressure-c, from 0a3cb6524. Not pushed.

Four Haven-life pulls, weighed in one place: `src/js/darkPulls.js`, with every
weight and act line in `src/data/darkPulls.json` (each section carries its
`_why`). The acts go through verbs that already exist; nothing is rolled.

- **Loot from the dead.** The dead's kept store, the night of the death, by
  someone at home; the pack, only by someone present at the death.
- **Tribute and labour.** A clearly stronger body (1.25 times: health, age,
  fighting) holds a weaker one by fear. The victim pays a share each day, and
  what they keep of their work goes to the one they fear.
- **Fewer mouths.** Only at Haven hunger 2 or worse. Someone argues that the
  person bringing in least against their need should go. The lead answers:
  "Haven feeds everyone" (its cost is shown) or "Send them away" (its price is
  shown). Only the one who was refused drives them out at night.
- **Status.** Haven's task leads. A better hand asks for the place on merit
  first, and a refused claim feeds the dark push.

The Table seat is left out (coordinator note 6). The lead's own seat stays
with the contender path.

## How a person weighs a pull (no roll)

`darkPull(vid, kind, target)` returns `{dark, light, net, why}`.

- **dark** = kind base + temperament + own hunger + Haven's hunger + grudge
  against the target + dark acts they know of + corruption + kills + dark kit
  + the reward.
- **light** = bond to the target + trust in the lead + a fed hall + the people
  who would see + their fear of the target.

A pull that holds (net > 0) builds an urge, one day at a time. The act comes
when the urge reaches the kind's act line. Loot is the exception: it is
weighed at the moment, on the one night.

"What they have seen" (`darkSeenN`) is fed only by `darkKnow`, which records
only what someone at Haven could know of: a witness (night wakers), the
victim's word, stores found missing, a searched pack the lead finds, a person
gone. The hidden truth never feeds it (mutant `villager-dark-seen-hidden-truth`).

## The price

- **Corruption** falls on the doer, always.
- **Trust drag** (bond loss) and **fear** fall on everyone who knows.
- **The witness rule.** In a healthy village, a seen act opens a case through
  betrayal.js `openCase` (theft, intimidation, assault). The moot tries it,
  each witness counts against the accused, and the moot can exile. A starving
  or corrupt village (`cannibalNorm`) does not try it.
- **The player.** A lead who sends a mouth away takes corruption, and each of
  that person's friends trusts the lead less.

## The light road, through people

- **Stand up to X.** This is on the person card when Haven knows a person is
  paying. Villagers do it too: a bonded watcher with courage takes the
  victim's side. The one who stood up watches over that person from then on.
- **A waker stands in the door** against a drive-out.
- **"Haven feeds everyone."** The cost is shown and it is a real choice. The
  answer stands for the whole famine.
- **Merit for places,** asked first.

## People sheet ("If you don't know, it doesn't show")

Only a known hold shows a line, for example:

- Payer: "Each day: pays the man in his 60s a share of their food, out of fear"
- Taker: "Each day: takes food from Alex, who is afraid of them"

`darkPersonKnown` gates both the line and the "Stand up to" verb (mutant
`villager-dark-line-unknown`).

## Port before build: census

darkPulls.js is the one place a pull is weighed. Each act goes through a
verb that already existed. The Table seat and villageAgency faces belong to
w8, so they are not covered here.

| Existing machinery | Where | What it does | How the dark pulls use it |
|---|---|---|---|
| corruption, addNpcCorruption, corruptionOf | corruption.js | per-person corruption 0..100 | a pull's dark term; the price's corruption on every act |
| the dread ledger: addFear, fearOf | corruption.js | who fears whom; decays 4 a day | tribute's hold (the victim pays while their fear holds); the price's fear for everyone who knows; a stander's own fear holds them back |
| nightWakers | corruption.js | who is up at night: the watch, the fire, the sick and their carer, light sleepers; no roll | the witnesses of a night act (the dead's store, a drive-out) |
| psychoViolenceTick (theft, threat, attack) | corruption.js | a malicious psycho's own arc, urge tallies | left as it is: a separate dark kind; not re-weighed here |
| npcCannibalTick | corruption.js | the corrupt feed on the famine dead | left; still a 12% roll (named for the dice census) |
| cannibalNorm | corruption.js | exile / horror / power by Haven's state | whether a seen act is tried: only a healthy village (exile) opens a case |
| grievanceBetween, recordGrievance, bondGet, bondAdd, pairAffinity | betrayal.js | grudges and bonds between any two people | the grudge term and the bond brake; trust drag is bond loss; a pushed holder and a bully stood up to record grievances (they feed betrayal plots) |
| openCase, moveBelief, npcMootTick, conductTrial, sentenceCase | betrayal.js | an NPC-accused case, convened by the victim or their closest; the moot can exile | the witness rule: a seen act opens a case (theft, intimidation, assault), each witness counting against the accused |
| motiveBetween, considerBetrayalPlot, armPlot, simNpcAmbush | betrayal.js | lethal plots between residents | untouched; status and tribute grievances feed it |
| hostileVisitorTick | betrayal.js | strangers' acts | untouched (not Haven's people) |
| recordCrime, justiceHeat | justice.js | the player's crimes only ("No NPC crime ledger exists yet") | not used for villagers; their seen acts go to cases |
| agencyLeadershipTick, contenderPresses, challenge, yieldChallenge, the 8-day takeover | villager-agency.js, minds.js, game.js | a contender for the lead's own place; a yielded domain becomes a task lead | untouched; task leads (v.taskLeads) are the status pull's places |
| villageAgency faces (leader, speaker, champion) | villageAgency.js | foreign villages' faces | w8's lane; not Haven's |
| registerDeath (killerId, witnesses), generatePossessions, lootCorpse, villagerRearmWitnessTake | corpses.js | the dead's pack; the lead's looting; one env-gated villager take, gated on being present | the pack pull uses the same gate (present at the death); kills counted from killerId (darkKills, the swap point for w10's villagerKills); the lead finding a searched pack makes it known |
| ownStoreOnLeave, ownStoreTake, ownStore, ownStoreAdd | foodStore.js | the dead leave their kept store to Haven; the living keep theirs | loot takes the store before it reaches Haven; tribute pays from the victim's store; labour sends the victim's kept share to the one they fear |
| hungerShareTick slip-away | foodStore.js | a hoarder may leave with their store (25% roll) | left (w9's lane; named for the dice census) |
| freeloaderTick, contribHist | game.js | five days of work against what was expected | the mouth: the lowest trailing work for need |
| roads.js yoke, hierarchy.js tribute | roads.js, hierarchy.js | between villages | w8's lane; inside Haven, tribute is between residents by fear |

## Fields exposed for goal F

These are kept apart from w10's `wentDark()`.

- `Game.darkSummary()` returns `{ pulledDark: [vid], acts: {loot, tribute,
  mouths, mouths_ask, status}, light: {standup, merit, fed}, known, cases,
  byWhy: {term: count}, playerSent, holds }`. It is read by measurement only
  (wired-exempt).
- `state.village.dark` holds:
  - `acts` [{day, vid, kind, target, known, why}]
  - `light` [{day, kind, by, doer, victim}]
  - `known` [{day, kind, vid, how, by}]
  - `tribute` {victim: hold}
  - `urge` {"vid>kind": n}
  - `cases`, `kills`, `guard`, `pendingMouths`, `mouthsFed`, `pendingMerit`
- Telemetry events: `dark_act` {vid, kind, known, why} and `dark_light`
  {kind, by}.
- `Game.darkPull(vid, kind, target)` returns {dark, light, net, why} for any
  probe.

## Hooks

- **Kills.** `darkKills(vid)` reads w10's `villagerKills(vid).people` when
  that hook exists (agent/w10-pressure-c 09b4db4e9, not merged here). Until
  then it counts registerDeath's `killerId`.
- **Dark kit.** `darkKit(vid)` reads `villagerKills(vid).darkKit`. Both swap
  points are tested with a stub of w10's shape.
- **The kill record.** w10 moved it to `state.killHarvest` (3311ee514), keyed
  by person. Nothing here reads it directly. `villagerKills` keeps its name,
  so `darkKills` and `darkKit` need no change.
- **The road.** No pull computes a person's road. `pulledDark` means "did a
  dark act in these four pulls" and is not a road. A pull that needs a road
  should read w10's `roadOf(who)` once that is merged.
- **onKillHarvest** is not used yet. A kill someone saw (`seenBy`) should feed
  `darkKnow` once it lands. That is the next step.

## Proof

- **Wired.** `check-wired src/js/darkPulls.js` reports 0 unwired.
  `validate-ontology` passes. `build-offline-assets --check` reports fresh.
  The conversion ledger (C6) and census are current.
- **Tests.** `scripts/godpath/test-dark-pulls.js` passes 58 checks, and it is
  on the quick list. It covers:
  - weighing (no roll; each term, including w10's hook shape);
  - what Haven can know;
  - loot (with a fed control, an unseen take, a seen case, and a bonded
    waker standing up);
  - tribute (stronger body, labour, the told line, Stand up, a fed control);
  - fewer mouths (the ask, the feed cost, one ask per famine, a waker in the
    door, an unseen drive-out, the send price, a fed control);
  - status (merit first, the push and the grievance);
  - the summary.
- **Mutants.** 16 `villager-dark-*` mutants (area brain) are all killed:
  - seen-hidden-truth, bond-ignored, haven-hunger-ignored, no-witness-case;
  - loot-takes-nothing, ambushed-store-lost, labour-off, line-unknown;
  - standup-hollow, merit-closed, feed-cost-hidden, send-free;
  - afraid-ignored, mouths-reasked, famine-asks-again,
    refused-forgets-on-road.
- **Green list.** Two tests changed by design, each with a DESIGN CHANGE
  comment and the assertion unchanged:
  - `test-boot-data-version`: 55 data files became 56.
  - `test-hunger-share`: the homecoming case holds its people back.
- **Phone, 390x736 and 390x844** (`phone/`; recipe `phone/dark-phone.js`,
  prepared scenes labelled in its header).
  - Trusted touch, 9/9 steps at each size, and every screen fits with "Go to
    the fire" on it. There were no page errors.
  - The receipt hashes the bytes the page loaded (darkPulls.js, havenLife.js,
    darkPulls.json, app.js, playloop.css, playloop-haven.js), and every hash
    matches the disk.
  - The screenshots were looked at. That is how the overlapping people-sheet
    rows (fixed in playloop.css) and two lowercase/uppercase slips in the
    lines were found.
- **Phone with w13-r4's Confront** (`phone-with-w13-r4/`).
  - Run at the coordinator's request. The tree is this branch merged with
    agent/w13-r4 43b377446 (`git merge-tree`; src merges cleanly, and only
    census, green-list and mutants conflict). Run with `COMBO=1`. The
    prepared scene adds a story about the lead that the payer carries.
  - 11/11 steps at both sizes. Both rows sit on the one person card, and the
    card still fits with "Go to the fire" on it.
  - At 390x736 "Stand up to ..." is half in view and Confront is below it.
    One trusted-touch swipe of the list brings both into view.
  - A tap made while the swipe's scroll was still settling did nothing. That
    is how a phone stops a fling. After a 1.5 s pause the tap ended the hold.
  - At 390x844 Stand up is fully in view and Confront peeks below.
- **goals-eval** (`goals-c94fffe43.md`, varied landing, `--par 2`): exit 0,
  no confirmed slip.
  - The screen missed three goals that the baseline met: food-limits
    (capable), food-solution-power (playloop) and skills-make-or-break
    (playloop).
  - None was confirmed on the 64 confirmation seeds:
    - food-limits: met in 38% of resamples;
    - food-solution-power: missed in the confirmation baseline too;
    - skills-make-or-break: met.

## Panel: how often villagers go dark, and why

Setup:

- 16 non-goal seeds (9301-9316), each run under both the `capable` and the
  `playloop` policies, for 90 days with varied landing. That is 32 runs on
  snapshot a422fe2771: this branch with the lead tip 053978696 merged in.
- The panel script and runner live outside the repo, in the scratch folder.
  Per-run summaries are in `summary.json.gz` (`totals` and `runs`).
- Bot answers: `capable` never answers a Haven ask, so an ask left two days
  counts as "Haven feeds everyone". `playloop` answers with its default, the
  first choice: feed everyone, or give the place on merit.
- The merge brought in the lead's new playloop (the petition bot). Playloop
  runs differ from the earlier panels for that reason.

### How often villagers go dark

| | runs | with a dark act | acts |
|---|---|---|---|
| all | 32 | 8 | 22 (loot 7, tribute 13, drive-out 2) |
| any famine day (Haven hunger 2+) | 17 | 7 | |
| fed all the way | 15 | 1 (one loot) | |

- 18 people pulled dark across the panel. 16 of the 22 acts became known to
  Haven, and 4 cases were opened.
- Fewer-mouths asks: 12, about one per famine.
- One run, playloop 9305 (eu_temperate, a 15-day famine), holds 7 of the 18
  people who pulled dark: 2 loots and 7 tribute holds.

### Why

These are the top three terms of each act's pull, counted:

- temperament: 19 (restless 7, bold 7, intense 3, prickly 2)
- Haven's hunger: 19
- own hunger: 17
- the reward: 7
- dark acts seen: 2
- grudge: 2

Dark acts track famine. A fed Haven produced one loot, a dead person's kept
store taken on the night of the death.

### The light road

- Stand-ups: 5, against 13 tribute holds. Each one ended a hold.
- "Haven feeds everyone": 1 ask answered (playloop). The other 11 asks went
  unanswered, which counts as feeding everyone, and led to 2 night
  drive-outs (capable 9302, 9313) by the refused asker after a famine that
  held.
- Merit: 0 asks, and the status push: 0 acts.
  - The status census shows why. In all 32 runs some resident covets a
    place, and 22 runs have a task lead. But competence moves in tiers
    (0.7, 1.0, 1.2, 1.4), and no coveter was ever the better hand: the best
    ratio was 1.0 in 13 runs and below that otherwise.
  - The dark push needs a held pull of 4. With hunger weighing status at a
    quarter, no one reached it (the highest status urge was 1.5).
  - Both status roads are reachable (the tests prove each) but quiet on
    these seeds. This is recorded as a finding, not tuned further.

### Watch

- **capable 9313.** It survived to day 92 before the drive-out existed. With
  the drive-out on day 62, its village scattered at day 81 (an empty shared
  pantry) in a 37-day famine.
  - One seed, with a divergent stream after day 62. That is not enough to
    say the drive-out caused the scatter.
  - The person driven out takes their own kept store with them. Haven loses
    a worker and a mouth.
  - goals-eval is the check on this.

### Tuning history (non-goal seeds 9301-9316 only)

- **A.** First weights. playloop 9305 had 28 tribute holds, 15 status pushes
  that ping-ponged, and 20 stand-ups. capable 9302 drove out 5 people.
  Fixed so that:
  - merit is asked first;
  - only the refused asker drives out;
  - urges reset on an answer or a deed;
  - the one who stood up guards the victim;
  - seenPer is 0.05;
  - the act lines are tribute 2.5, status 4 and actNight 5.
- **B.** 9305 exploded again, so the panel was stopped. Fixed so that:
  - a person's fear of the one pulling counts as light (afraid 1.0);
  - hunger weighs status a quarter (hungerMult 0.25);
  - status's fear price is 25.
- **C.** 12 runs. 22 mouths asks in one famine. Fixed: only a fed Haven
  ends the famine's question.
- **D.** 32 runs, 42 asks. An ask cleared when someone went out on the road,
  and the next dawn asked again. Fixed: one famine asks once.
- **E.** The 11 ask runs again. Mouths urges passed 20 with nowhere to go:
  the refused asker went out on a task and the answer was dropped. Fixed: a
  spent question eases, and the refused one carries the grudge on the road.
- **F.** 32 runs: 10 with a dark act. Then quick's test-hunger-share showed a
  steady person bonded 80 to the dead taking their 8000 kcal store in a
  famine: the store's own pull (0.6) was over the loot line (0.5). Fixed:
  rewardCap is 0.4, so something in the person or their hunger must push.
- **H.** This panel, after the lead tip merge.
