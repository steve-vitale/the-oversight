# The siege, blood on air, the seat's crisis bar, and the slow lone-w3 waits (C49)

Lane fights, 2026-12-30. The lead asked three things after C49 merged: why the
siege and blood-on-air never fired in 22 traced runs, where the seat's crisis
requirement comes from, and why some runs wait so long at a lone `w3`.

All the hooks here are read-only preloads (`node -r`), and all sim output is
outside the repo. One hook broke that rule: the first detail trace called
`placeCover`, and that changed the run (27564 then won on day 142 instead of
going without a seat to day 235). That run is void and was rerun as queue line
39b without the call. The rerun's results match the neutral runs.

## 1. The siege and blood on air (queue line 37)

The census runs the frozen lead-merge tip (efcad089fe) on 32 fresh seeds,
27901-27932, playloop, 150 days. The hook is `siege-hook.js` and the runner is
`siege-run.sh`.

**Both crises can be reached in today's game, and nothing that causes them is
broken.**

- **The siege** (`comms.js resolveAidCrisis`) fires when a raid crisis
  (`crisis.raiders`, set by `havenGrowth.js havenRaidTick`) resolves as
  'fought'. Since 2026-12-17 every raid has a known source (`raidSources.js`):
  a den's or a village's resolve builds through a rumour and then scouts, and
  then the raid comes. In the census:
  - 84 rumours and 47 scout stages led to only 3 raids.
  - Haven answered the warnings: 53 den hunts, 23 feedings and 2 alliances.
  - Of the 2 den raids, 1 went through `havenRaidTick` with an aid crisis. It
    resolved 'fought' and **the siege fired** (1 run of 32).
  - The other 147 aid crises (monsters at the door, not raids) moved on, as
    designed. None was blocked by an open crisis.
  - The 1 village raid on Haven was answered 'give'. A village raid goes
    through `villageAgency.js _vaStageRaidDefense` / `answerRaidDefense`. It
    never raises an aid crisis, so it cannot fire the siege even when Haven
    drives it off. This is how the 2026-10-11 siege was written ("generic
    monster-at-the-door aid crises don't qualify"; the raids then were
    havenRaidTick's). Whether a village raid driven off should count is a
    question about the trigger, not a broken cause, so I changed nothing.
  - **Link to the world lane:** village raids on Haven come from a village's
    hunger, grudge and greed (`villageRaidDrive`). The world lane's P1 (every
    village fed by its own days) removes the hunger part. With it, the main
    driver of village raids on Haven goes too. I did not touch
    villageRaidsVillage or their R6/R7 work.
- **Blood on air** (`contests.js _cxKillContestant`) fires when a villager dies
  in a contest. The census had 0 contest deaths in 32 runs. The line-27 panels
  record 5 villager contest deaths in 64 BASE runs and 3 in 64 SEAT2 runs, so
  it fires in a few runs in a hundred. It is rare because villagers rarely die
  in contests, not because a cause is missing.

Crises fired in the census: schism 29, breach 26, first-grave 17, hunger-winter
5, the siege 1.

## 2. Where the seat's crisis bar comes from

- The crisis roster and its triggers: evidence/2026-10-09/crisis-wire.md.
  Steve approved the roster: "great start".
- The full seat's "3+ distinct" crises: the 2026-10-10 deed gate
  (evidence/2026-10-10/prog-deed-gate.md). It applies Steve's directive "You
  shouldn't be able to beat the game without going through a majority of game
  content." The number itself is the agents' choice.
- The lesser seat's "2+ crises weathered": docs/TABLE.md, set from endgame
  evidence ("seed 99 came within one wave-3 fight and one crisis of it"). This
  too is an agent number, not Steve's words.

Crises are fate, so the bots do not seek them; nothing here does.

## 3. The slow lone-w3 waits (queue lines 38, 39b, 39c)

The runs are 27550 and 27564 on SEAT2 (29d037534e), where the waits were seen,
plus the same seeds on the tip. Hooks: `w3-hook.js` (the world and sign each
day while the seat is short of w3), `w3-detail-hook.js` (who the unfaced kind
hears, and the launches) and `w3-launch-hook.js` (the plan stage and which
win-plan counters move).

- **Few kinds.** Only three wave-3 kinds appear in each world. In both runs
  the one left unfaced is the **callback**, an ambusher (nocturnal; its biome
  is se_woodlands). It stands 3 to 4 tiles from Haven for the whole wait (in
  27550, four of them in a headliner's claimed ground).
- **Sign.** seenWord never reports an ambusher, so 27550 holds no sign of it.
  27564 holds one, renewed every day.
- **No departure.** In both runs the seat errand sits at the 'party' stage with
  no party for 80 to 130 days. It never launches, and nobody walks onto the
  callback's ground (no villagersHeard call on it).
  - **27550:** the holder is a forager. The holder bypass lets only the dawn
    asks launch it (`holderBypassTicks` 221). The blind sweep,
    `firstContactDawnAsk`, returned at `faced5 >= 2` because two Producers had
    been faced, before any other check. So the errand had no way out for the
    rest of the run. The errand armed by the C49 fix still met this gate,
    which reads the Producer count. **Fixed: see below.**
  - **27564:** the sign blocks the sweep (it is for when there is no sign).
    SIGNLAUNCH is off by default, and the deed-party ask leaves the pick to
    findCompanion. Not traced further.
- **On the tip.** The lead's stand-in rule (`lesserWaveGaps`) folds a wave-3
  shortfall into `waves-early`, where kinds of later waves faced beyond their
  bars stand in. So `lesserShort` no longer names `w3`, and the errand there
  seeks only `w4`. Both seeds run differently on the tip and do not wait at w3.

### The fix (a2ecda501e, src/js/win-plan.js)

`seekMet(self, plan, faced5)`:
- A seek for wave-3 or wave-4 kinds (`plan.seekWaves` without 5) is met when
  seatErrand finds nothing left to seek.
- Any other seek is met at two Producers faced, as before.

`firstContactDawnAsk` uses it. The sweep's line says it goes for a kind the
ledger still wants, not a Producer. SIGNLAUNCH (opt-in, Producer wording) is
unchanged.

Proof:
- **Test:** the `sweep` case of scripts/test-producer-known-sign.js, 38 checks
  in all.
  - Two Producers faced and a wave-4 kind lacked, with no sign: the holder
    sweeps out, and its line does not say Producer.
  - Control: the same village short only of a crisis. Nobody sweeps.
- **Mutants** (all killed): seek-met-producer-count, seek-met-ignores-waves,
  sweep-voice-says-producer.
- **check-wired:** the same 3 old unwired names as before; seekMet is wired.

### Holdout (queue line 42f)

Run: efcad089fe vs a2ecda501e, playloop, 150 days, fresh seeds 27701-27764.
One collector (the tip's) read both. Script `seek-run.sh`; summary
`seek-summary.json.gz`.

**The fix changed nothing in these 64 runs.** Every seed ends the same on both
roots, on every panel row (wins 0.9063, entry 0.9531, national 0.9219,
community loss 0.0156). The two panels' source digests differ, so the
candidate's code did run. The compare tool says review_required for any
confirmation-sized run; no row moved.

Why: on the tip a wave-3 shortfall is `waves-early`, which the errand does not
read. The case the fix opens needs three things at once: only `w4` short, two
Producers faced, and a forager holder with no other way out. None of the 64
runs had that. So the fix is a general correction with no measured effect
today. It is not a balance change.

Quick: the known 7 only (981 passed).
