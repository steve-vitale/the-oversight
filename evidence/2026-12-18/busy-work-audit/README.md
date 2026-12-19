# Busy-work audit of round 3 (w13, 2026-12-18)

Steve, today: "Make sure there's no busy work." The lead asked for this audit of what the round added or changed. Each item answers one question: is it a real decision, with a tradeoff the player can read on the card, or is it a press that only keeps a number up or repeats with no new information?

This is a report only. No other lane's code was changed.

## How it was measured

`busy-probe.js` runs the playloop bot. It wraps the play loop's presses: gardenDo, havenGatherDo, havenAnswer, havenPersonDo, fieldDo, donateMaterial and journeyStay. It counts a press only when the bot itself makes it. For each press it records:
- the card the player saw for that press (the row, its sub-line and whether it was open);
- the saved-state paths the press changed. The comparison leaves out bookkeeping: havenLifeLog, saveSeq, playstyle and today's ask counters. The log is not part of the saved state.
- whether it repeated the last press of the same verb on an unchanged card.

At each evening hook it also samples which Haven rows and asks were on offer. `busy-sum.js` adds these up.

The probes ran on a scratch integration of agent/w13-r3 (acc6b63d1) with agent/w11-r7, agent/w10-pressure-c, agent/w12-pressure-c and agent/w7-calendar. These merged with no source conflicts; that tree is not a branch. Settings: playloop bot, fixed landing, 150 days, non-goal seeds 34001-34009. That gives 9 runs, 902 game days and 624 evening samples. The output is in `summary.json.gz`.

A press "changed" something when a saved-state path moved. A "repeat no-op" is a press on the same card as the last time that changed nothing.

## Findings, per item

| item | presses (9 runs) | changed state | repeat no-ops | verdict |
|---|---|---|---|---|
| Glaze (w9) | 0: the bot never glazes. Offered on 109 of 624 evenings | - | by code: 2 or 3 presses of the same card per light | **busy**: repeated press; also shown when it does nothing |
| Standing asks (w13) | 1,211 asks (1.34 a day) | 46% | 96 forage asks (35% of forage) on a task already standing | the first ask is a decision; **the re-ask is busy** |
| Held asks (w11 r7) | 185 presses of a held choice (wood 141, water 44) | 0 | all of them | the bot presses a disabled choice. A player cannot; the reason is on the card. Not busy for the player |
| Stashing logs for the hearth (w11 r7) | 0 logs, 80 branch presses (0.09 a day) | 99% | 0 | not a new press; one per homecoming per material |
| Forage stays, known greens (w10) | 285 stays; the known card was offered beside 156 (55%); the bot never took it | 95% | 0 | real decision. **The tradeoff is half on the card** |
| Triage card (w12) | 24 (once per relief at most) | 100% | 0 | real decision, cost and effect on the card |
| Early wave call (w7) | 0: the bot has no rule for it. Offered on 38 evenings | - | - | real decision. **Its price is not on the card** |
| Dark pulls (w12): fewer mouths, merit, stand up | 5 mouths asks (the bot's default answers "feed"). No merit or stand-up press | 100% | 0 | real decisions, both costs on each card |

## Busy-work verbs and proposed fixes, through people

### 1. "Glaze a light · a day's work" (w9, game.js gardenChoices, gardenCultivation.js gardenGlaze)

**The finding.** One light takes 2 person-days of work (3 with fiber). Each day is a separate press of the same card. The only new information on the 2nd or 3rd press is a progress count ("1 of 2 days").

The card also shows whenever a bed can be roofed, even with nobody at Haven who works garden magic. My own round-3 note on that card already says "Nothing grows under it without garden magic". The keeper's own rule, gardenGlazeDue, builds a light only when gardenMagicAtHaven() is true.

**Fix through people:**
- The press commits the whole build, as a forage stay commits its sweeps ("one decision, not presses"). The days pass, or the keeper (who already glazes on idle days) carries the rest of the work.
- The card shows only under the keeper's own rule: someone at Haven works garden magic. "If you don't know, it doesn't show."

### 2. Re-asking a standing ask (w13, havenLife.js havenPersonActs 'ask')

**The finding.** Asking someone for the task they already do each day is a no-op ("already on it"). Of 273 forage asks, 96 (35%) were exactly that. The bot did this, but the card still offers that choice as an open press.

**Fix (my lane, if you route it to me).** On the card, the current task's choice reads "Doing it each day" and is not a press. The open choices are a different task or "You should rest." The row already says "Each day: X".

### 3. "Ready the X" stays on the field card after the weapon is in hand (fieldChoices.js 'ready'; outside this round, found by the probe)

**The finding.** "Ready the phase sling" was pressed 27 times in 2 runs, and 96% of those presses changed nothing (24 repeats on the same day). Another inventory slot, 15 presses in 3 runs, changed nothing on 87%. The card offers it again with nothing changed.

**Fix.** Show the choice only when equipping would change what is in hand. A worn item is no choice.

### 4. "Confront" what someone has been saying (game.js confrontGossip; outside this round, the largest press in the probe)

**The finding.** 952 presses in 9 runs (1.06 a day), with 154 repeats on the same day. It is a Math.random roll against a skill number. A failure makes the story worse, and the choice stays on the card every evening until the gossip fades below -3. That makes it a re-roll loop: busy work, and against "very few things dice-driven".

**Fix through people.** The outcome comes from causes: their temperament, the player's honest reputation and the trust between them. One confrontation answers a story; it does not re-roll. The choice shows again only when a new story is heard.

### 5. The bot's loops (w6's lane: these are not player presses)

These come from the bot, not from a card a player would press:
- 272 asks the card refused for trust, among them deadfall 135, cook 64 and fish 45;
- 185 presses of held yard choices;
- 120 stash presses of bone. The stash has no place for bone, and donateMaterial returns null without saying why (plStashRefused 125). The silent refusal is the one game-side part: a refused press should say why.

## Not busy, with notes

**Triage (w12).**
- Once per relief.
- The cost (800 kcal) and the tender's effect ("the sick mend N days sooner") are on the card.
- The card is not shown without a tender.

**Fewer mouths / merit / stand up (w12).**
- Each card names both prices.
- Fewer mouths waits for the next famine.
- Merit is asked once per claimant and task.
- Stand-up shows only while Haven knows of a hold.

**Known greens (w10).**
- The card shows only where the ground holds both known and unknown greens (55% of stays).
- It says what it leaves ("Leaves the unfamiliar standing"). Neither card says what taking the unknowns costs: sorting them at camp, the counter's test and sort presses.
- Proposal: the plain stay names its part of the trade from what the player knows ("takes N greens you don't know: sort them at camp"). The choice is then readable both ways.

**Early call (w7).**
- One irreversible press per wave.
- The row stands while the call is open (a standing row, as Steve asked for the Table).
- The card names the gain and the date, but not the price. Proposal: "its monsters come now, N days early".

**Stash logs (w11).**
- Logs and branches set in the stash now reach the hearth. That gives a press that already existed a use, rather than adding a press.
- The bot stashed no logs, only branches (80).
- Whether the fire needs logs carried home is w11's fire audit.
