# C13 without fights: the Table, progression, finale-campaign (world lane, 2026-12-28)

The lead asked for this because the long lane is on C1. For each system:
what the original let a player see or decide, what the play loop did not
show, and what was closed. Method: a census of calls from app.js against
the play-loop files (each system's Game functions), plus each system's
say() lines.

## The Table (table.js)

- **Back someone for the Table.** The classic block said why each villager has a claim (`villagerAscensionScore` notes) and showed a given shield as "(shielded)" with no button. The play-loop rows said the same generic line for everyone and offered the shield again.
  - Closed in havenLife.js's back rows:
    - The teach row says what sets that villager apart, in words. A reason all three share is not said, and no count ("3 System abilities") is ever said.
    - A given shield is a dim line, "<name> is shielded", and cannot be pressed.
  - Found on the way and fixed in table.js `tableFacilitate`: the line said a full name the bearer had not learned (the rows said "A person, maybe 20s", the line under them "Hazel Ali"). It now uses `displayName`.
- **`fullSeatShortfall` ("only 3 of 5 different wave-1 monsters faced ...").** Left out on purpose. The seat row carries `tableSeatRead` instead, which says it in words with no number and no term named (w10 2026-12-26, the lead's call, test table-seat-read).
- **Waits on fights (C11):** the Table's trial fights.
- **Already in the play loop:** the seat row (overtime, the key, the Network, the read), choosing the doors and beats, the seat-taker, and the titans' musters.

## Progression (progression.js)

- **`integrationStage`** drives the classic fight HUD:
  - stage 2: exact HP and the System's odds on the enemy's next move;
  - stage 3: the telegraphed damage preview and the codex counter-trick line.

  The play-loop fight card (fightChoices.js / playloop-fight.js) shows a fraction bar and the counter you know. None of the stage genre shifts are there. This is fight-card UI, so it **waits on the fights lane (C11)**.
- **`pacingStats`** is debug-panel only. Not a player surface.
- **The milestones** were classic log lines the play loop dropped unread (systemFeed missWeight under 3):
  - a gift slot's moment (the Spark, the Mentor, the Trial, the Creep, the Grant);
  - the arcs;
  - a crisis;
  - the audience trial offered, won or let lapse;
  - the table being set (re-fire);
  - the integration stage turning (Neural Creep, Full Integration).

  Closed through comms.js `mustShowSaid`: slotMoment, fireCrisis, checkArc, arcBeat, offerAudienceTrial, checkTrial, completeTrial and the stage lines.
- **Already in the play loop:** channelling a keepsake (playloop-pack.js) and the level-up draft.

## finale-campaign (finale-campaign.js)

- **Call for reinforcements** (`finaleReinforce`) is already a titan row at the fire (titans.js titanSelfActions).
- **Message lines dropped unread**, now flagged through mustShowSaid:
  - the broadcast tower found (`finaleCampaignPlace`);
  - the next node found (`finaleSpawnNext`);
  - the camp between nodes (`finaleInterlude`).
- **Waits on fights (C11):**
  - the march's three node fights;
  - the heart's one-shot crew tools (Red Pen, Leaked Script, Bad Note: `finaleCampaignButtons`, classic combat buttons);
  - the leave button's "still to face".

## Proof

- **Node tests:**
  - `scripts/test-table-back-rows.js` (quick) passes 10/10 on seeds 7, 3 and 42.
  - `scripts/test-progression-moments-show.js` (quick) passes 12/12 on seeds 7, 3 and 42. Its control is an arc line said bare, which is not offered.
- **Mutants killed:**
  - table-back-shield-again, table-back-why-unsaid, table-back-shared-said, table-back-count-said (it survived until the test gave one villager a System gift), table-facilitate-name-leak;
  - progression-moments-unflagged, progression-table-set-unflagged, progression-trial-lapse-unflagged, progression-stage-unflagged;
  - finale-tower-unflagged, finale-camp-unflagged, finale-next-unflagged.
- **Browser, trusted touch, 390x844 and 390x736:**
  - `world-table-back` passes 7/7 at each height. The rows say "The village trusts them" and "Bold"; a touch on Shield turns that row into "<descriptor> is shielded", disabled, and the line above says the descriptor, not a name.
  - `world-system-moments` passes 7/7 at each height. Evening, the fire, Sleep: first light lists "NEURAL CREEP" under Said overnight.
  - PREPARED: the System arrived, integration 50, the audience's nightly coin stubbed to offer its trial.

## Known limit

At most 5 missed lines are offered (systemFeed MISS_SHOW). In the phone scene the trial offer was said overnight but lost on the cap to older lines of equal weight; it stays in Messages, marked dropped. Ranking a time-limited ask above flavour is a systemFeed decision, not made here.

## Round 5 (world lane, after C11): the Table's words

The fights lane closed C11 (the trial, the finale's nodes, a titan alone on
the card). Re-reading the Table against the classic sheet: the sheet sat
over the log, which said what each answer did. The play loop's Table
screen drew only the next prompt, so none of it was read:

- the run's audit when the sitter is chosen (THE TABLE, THE AUDIT, THE WAR PATH ...);
- each choice's own consequence and the sitter's and witnesses' lines;
- why a door faltered, and what the smaller door gave (its abilities, the ledger's reading).

Closed in `playloop-haven.js tableScreen`: every line said since the press
leads the prompt's box (Game.playLines, counted shown via playShow). Found on
the way: the Beloved's failure beat said "the love curdled" after any
falter, repeating the curdle and contradicting a polite miss of the bar; it
now says only what follows. The Storm's door (never seen offered by
doorseek) is drawn once three chaos deeds are on the record.

- `scripts/test-table-said.js` (quick) 11/11; `--control` (the old screen) fails 2.
- Mutants killed: table-said-dropped, table-said-latest-only, table-beloved-falter-says-curdled.
- `scripts/table-said-browser.js`, trusted touch at 390x844 and 390x736: 42/42. PREPARED: day 100, the Table set, the seat read pinned full. Screens: `table-said-audit-844.png` (the audit after who sits), `736-table-said-falter.png` (a faltered door's reason above the smaller doors).

## Round 5: the titan with the coalition

The ledger's last titans gap was the coalition fight. It is reached through
the same path as the titan alone (the place screen's Fight -> standoffStrike
-> the startCombat wrap -> titanInjectAllies): every mustered blade stands on
the card and takes turns, Rally and War cry are drawn, the fall is slain on
the record. Two defects closed: the card's "10 with you" opened a list that
named none of them (playloop-fight.js whoList read only the party; it now
lists the muster's blades, the fallen too), and the wrap's catch around the
injection was empty (now warned: a broken injection no longer leaves you
fighting alone without a word).

- `scripts/test-titan-coalition-card.js` (quick) 18/18.
- Mutants killed: titan-coalition-not-on-card, titan-coalition-injection-swallowed, fight-who-list-drops-muster.
- `scripts/titan-coalition-browser.js`, trusted touch at 390x844 and 390x736: 22/22. PREPARED: day 60, the Herald's muster met by real people of the region (rosters by genVillageRoster). Screens: `titan-coalition-card-844.png`, `736-titan-coalition-with-you.png`.
- finale-campaign and progression waited only on C11; the fights lane's tests re-run green (test-fight-table-finale.js 19/19, test-fight-system-stage.js 11/11). All three: partial -> native; C13 done.
- Left as presentation: the classic titan bar's epithet and ACT I/II/III (HP thirds). The card says how a foe you do not know looks in words.

## Round 5 follow-up (lead's review): the falter line at its source

The first `736-table-said-falter.png` was taken before the Beloved's
beat fix and showed the curdle reason twice. A sweep of every door's
falter reasons (40, from table-beats.json and the path modules, through
table.js tableFail) found the Witness doing the same ("your own record
convicted you mid-trial ..." twice); its beat no longer repeats it. A
missed bar was said as a count ("audience 5, the table wanted 19"); table.js
tableClose now says it in words through tableShortWords ("the audience was
far short of what the table wanted"; well short, short, just short). The
close record keeps the numbers.

- `scripts/test-table-said.js` 13/13 (new: every door's reason said once; a missed bar in words, far and just short).
- Mutants killed: table-witness-falter-twice, table-falter-counts, table-falter-how-far-flat (and table-beloved-falter-says-curdled again).
- `scripts/table-said-browser.js` 44/44 at 390x844 and 390x736, with a check on the falter line. The screenshot is replaced by the fixed screen.
