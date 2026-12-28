# C6: villagers' own acts reach the play loop (knowing lane)

Steve 2026-12-15: "Each villager needs to pursue their own path to success
and power. To varying degree of selfishness depending on personality."

## What changed

The engine already modelled these acts. The classic log said each one. The
play loop let most of them drop: a line that only names a person ranks below
the night's "You may have missed" floor (systemFeed missWeight).

- **Seeking a power.** `villagerSeekKnowledge` and `npcLearnFromTalk` are now
  said at the fire under "Their own roads", in the learner's words.
  - It says whose power it was: yours, another villager's by name, or the
    System's. It never names the power.
  - Lessons from you rank above lessons between villagers.
  - The selfish keep the power; the generous give it back to Haven.
- **Going their own way.**
  - Turning the System's offer down (`villagerRefusesSystem`) is said at the
    fire: "I closed my hand. I will do it the long way."
  - A far trip of their own (`startExpedition`) is must-show.
- **The wild changing them.** `agencyTierCheck` is must-show.
- **Claiming a role.** In `agencyLeadershipTick`, a contender's first press
  and their challenge are must-show. The repeats in between stay in the log
  (the challenge itself was already a choice at the fire).
- **Taking a share, making someone pay.** Every `darkPulls` line is
  must-show.
- **The neighbours' own acts.** `villageAgencyDaily` is must-show, for
  example a raid that took from the stores while you were away.

"Must-show" uses `comms.js` `mustShowSaid`. It flags the log entry, which is
off-state, so the night or first light offers the line when no screen
showed it.

## Proof

- `scripts/test-c6-acts-playloop.js` (10 checks)
  - Control: without the flag, the claim line ranks under the floor.
- `scripts/test-roads-sought-playloop.js` (12 checks)
- Mutants killed:
  - `c6-claim-unflagged`, `c6-expedition-unflagged`, `c6-tier-unflagged`,
    `c6-dark-unflagged`, `c6-refused-unsaid`, `c6-neighbours-unflagged`
  - `roads-sought-unsaid`, `roads-sought-temper-ignored`,
    `roads-sought-teacher-lost`, `roads-sought-you-not-first`
- Browser checks with `knowing-browser.js`, scenes `sought` and `claim`, at
  390x736 and 390x844.
  - The claim was read on the Haven screen where it was said.
  - Its entry carried missFloor 3.

## NPC progression (the C6 sim): unchanged by construction, and checked

- Script: `neutral.js`, the playloop bot.
- Method: two arms.
  - "on" is the current code.
  - "off" makes `mustShowSaid` a passthrough and the roads lines empty.
- Results:
  - Seed 9201, 20 days: the NPC hash (npcXp, npcAbilities, npcKnow,
    npcGodpath, roster) was identical in both arms (`068e667e4dfb`).
  - The whole save differed only in wall-clock pacing (`pacing.lastTs`,
    `dayMinutes`). That field also differs between two "on" runs.
  - Seed 9202, 30 days: NPC hash identical (`b1ca892d0c91`). The whole save
    was identical once `pacing` was removed.
- So the existing npcExposure metrics cannot move: the change is voice only.
- Usage: `node neutral.js <repo-root> <seed> <days> <on|off>`. Set `OUT=` to
  write the state.
