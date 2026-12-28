# What the world lane's systems say off-screen reaches the play loop (world lane, 2026-12-28)

The lead asked about comms, relay, relay-dialogue, roads, corruption and justice. For each, I looked for what the original game let the player see or decide, and checked that the play loop shows it.

## Screens

Every Game function these files provide that app.js calls is also called from the play loop.
- Checked with a scan of each file's methods against app.js and the play-loop files.
- The only two app-only names were justice's tbTalkTactics and tbPlayerTalk. The place screen's fight card reaches both (fightChoices.js).
- Every relay verb and scene, the justice confrontation, and comms' aid calls are already asks or rows at the fire.

## Message lines

The rest of each system runs by itself. The classic view showed it only as lines in its scrolling log.
- The play loop shows a line under the screen that was pressed. If no screen showed it, the line is offered at night and first light only when it matters (systemFeed.js missWeight >= 3); otherwise it is dropped.
- Probe `scripts/world-lines-probe.js` (play-loop bot, seeds 31401-31403, 60 days, narration on; tags each log line with the system whose method said it). Before the fix: `probe-before.json.gz`.
  - comms said 137 lines; 57 mattered by the old weights and 78 did not.
  - justice said 11; none mattered.
  - roads, corruption, relay and relay-dialogue said nothing in these runs, because their triggers did not come up.
  - Lines that were dropped unread: a crisis at Haven's door, the aid party gone home with its debt, a linked fire that cannot answer, and the justice heat's felt cues.
- A static read of the say() calls in roads, corruption, relay-ext and relay-dialogue found the same thing.
  - Their off-screen lines all score 0: a realm torn by a feud, the Storm Front, the Broken Crown and its fading, cravings, a neighbour turned, a care package, the wires wearing on the holder, and the System wanting a conversation.
  - Their other lines answer a press, so they show under it.
- commonsTick (game.js) scored 0 as well. This is how Haven learns that another haven's foragers work its ground, which is C7 doneWhen 1.

## The fix

comms.js `mustShowSaid(why, run)` flags every line said inside run on its log entry (missFloor 3, missWhy). It flags by what said the line, never by its words. Applied to:
- the comms door, aid-debt and linked-fire lines;
- the justice heat cues;
- roadsDaily;
- corruptionTick;
- relayTick while the relay is held;
- commonsTick (betrayal.js wrap).

## Proof

- `scripts/test-world-lines-must-show.js`: 8 checks, including a control that the same kind of line said outside the helper does not show.
- `scripts/test-commons-learned.js`: 6 checks, including a control that the same words, unflagged, would be dropped.
- Mutants killed:
  - must-show-helper-unflagged
  - must-show-comms-door
  - must-show-justice-cold
  - must-show-roads
  - must-show-corruption
  - must-show-relay
  - must-show-commons
- Browser, by trusted touch (`scripts/screen-truth/world-haven-stores.js`, scene world-commons-dawn): evening, the fire, then Sleep. At first light the strip's opened list shows "Fresh-cut stems on the northeast ground — someone else is working turf your crews use".
  - 390x844: 6/6 (`world-commons-dawn.png`).
  - 390x736: 6/6 (`736-world-commons-dawn.png`).
