# Decisions, not grind, round 4: the re-ask and the confront (w13, 2026-12-18)

The round-3 busy-work audit (`../busy-work-audit/`) found the two largest
groups of presses that gave the player no decision:

- re-asking a person to do the work they already do each day;
- Confront, a `Math.random` verdict that could be pressed again every day.

Steve: "Decisions, not chores." "Very few things dice-driven."

Branch `agent/w13-r4`, from 538f49372.

## 1. The re-ask (2d6e706ff)

### What changed

- **The card.** A person's Ask list now marks the task they already do with
  "Doing it each day". It is drawn as plain text, not a button:
  `havenLife.js` gives the option `now: true, ok: false`, and
  `playloop-haven.js` draws `.pl-now`.
- **The engine.** A call that names the held task changes nothing and returns
  `{ok: true, now: true}`. This is the same answer assignTask gave before for a
  standing task, so the bot's staffing is unchanged. No time passes.
- Rest is never marked.

### Test and mutants

- `scripts/godpath/test-ask-now-state.js` passes 6/6. Its failing control is
  the old card with `now` stripped; the control shows the state changing.
- Two mutants are killed: `ask-now-state-shown` and `ask-now-state-no-press`.

## 2. Confront from causes, once per story (43b377446)

### What changed

`game.js` adds three functions, `confrontStory`, `confrontRead` and
`confrontCfg`, and rewrites the head of `confrontGossip`.

**Known only.** You can confront someone only about a story they told you or
were heard telling. This is recorded in `gossip.pk[vid]`:

- `askAbout` sets it when it serves "People are saying things. About you."
- `spreadGossip` sets it when the fragments line plays while you are at Haven.

A story about someone else, or one you never heard, gives no Confront row.

**The verdict is read from causes, with no roll:**

- lean = -20
- plus their honest view of you (+20 if positive, -10 if negative)
- plus trust x 0.3
- plus their temperament (warm and gentle +10 ... prickly and intense -10)
- plus how far the story has grown (distortion, up to +15)

It clears when lean >= 0.

- Cleared: the story's dims are multiplied by 0.4 and trust rises by 4.
- Not cleared: the dims are multiplied by 1.3.

Every number is proposed and has not been set by simulation. Simulation
should set them in the play-loop conversion.

**The card says why, without numbers.** For example: "They doubt your word;
the story has grown in the telling". The row shows no digits and no verdict
before the press.

**Once per story.** `gossip.confronted = {vid, day, cleared}`. A second press
changes nothing.

### Test and mutants

- `scripts/godpath/test-confront-causes.js` passes 13/13. Its failing control
  puts the roll back; the control shows the outcome varying with the dice.
  The test also checks that the same causes under opposite `Math.random` give
  the same outcome.
- Seven mutants are killed:
  - `confront-known-only`
  - `confront-once`
  - `confront-no-roll`
  - `confront-grown`
  - `confront-temper`
  - `confront-askabout-known`
  - `confront-overheard-known`

### Other checks

- The census was regenerated; the ledger test passes.
- validate-ontology: 171 systems validated.
- check-wired on `havenLife.js` reports 0 unwired.

## Phone pass (`phone/`)

`phone/people-proof.js` reuses round 3's garden-proof harness. It runs at
390x736 and 390x844 with trusted CDP touch only. The scene is prepared: trust
is set to 90 and 50, and there are two theft stories about you, one unknown and
one known to b.

The proof checks the following:

- The water ask lands. Its option then reads "Doing it each day" as text.
- A touch on that text, after it is swiped into view and checked uncovered with
  elementFromPoint, changes neither the ticks nor the log.
- The unknown story gives no Confront row.
- The Confront row's words equal the engine's `confrontRead` at that moment.
- After the touch, `cleared` matches the read, and the dims are x0.4 or x1.3.
- The row is gone afterwards.

Results:

| Height | Result | Touches |
|---|---|---|
| 390x736 | pass | 20 |
| 390x844 | pass | 17 |

In this run the confront hardened, with the words "They doubt your word; the
story has grown in the telling". It hardened because b's honest view had turned
negative as the gossip spread.

At 736 the page is 743 tall while a person card is open. This is the same
pre-existing tall list as round 3; nothing in this round adds height.

## Busy-work probe, before and after (`probe-summary.json.gz`)

The probe is the same as round 3's (`../busy-work-audit/busy-probe.js`):

- policy playloop, 150 policy days, seeds 34001-34009;
- before: 538f49372;
- after: 43b377446.

| | before | after |
|---|---|---|
| policy days | 966 | 1,111 |
| Confront presses | 950 (0.983/day) | 445 (0.401/day) |
| Confront presses that changed state | 79% | 75% |
| Confront repeats on an unchanged card | 148 | 76 |
| Confront repeats on the same day | 88 | 20 |
| Asks (rest excluded) | 1,017 | 853 |
| Asks on a task already standing | 124 | 65 |
| Asks with no effect | 532 | 484 |

### Confront

Every one of the 112 after-confronts that changed nothing returned `ok:false`,
with no Confront row on the card at the press. Each came after a successful
confront earlier the same day (112 of 112).

The cause is in the bot. `playloop.js people()` reads every person's acts once,
then acts on each. Confronting person A spends the shared story ("once per
story"), so person B's Confront row is already gone when the bot presses it.

The engine answers "not now". Nothing changes and no time passes. A player
cannot make this press, because the card redraws. This is a policy-snapshot
artifact for the bot's owner (w6), not a player press.

Without these 112, there were 333 real confronts in 1,111 days (0.30/day),
against 950 before.

### Re-ask

The "already standing on it" class is gone from the card. The 65 standing asks
in the after run are the bot calling the held now-choice through the engine.
Nothing changes and no time passes (`ask-break`: forage "choice held" 65). A
player sees text there, not a button.

### Outcomes

Outcomes diverge, because the runs are chaotic once any press changes:

- wins went from 1 (34001) to 2 (34001, 34009);
- end days differ per seed (in the gz).

This is not a balance claim. goals-eval is the balance gate.

## quick

`node scripts/check.js --quick` on 43b377446: 551 passed, 4 failed.

- Three are the expected stale proofs: measurement-proof-update,
  measurement-workflow and phone-frame-proof. They need refreshing after any
  source change.
- The fourth is test-living-garden-deed-attainment, which fails on the base
  too.

## goals-eval

See the section below. It was filled in when the run finished.

### Result (43b377446, `goals-eval.log.gz`)

`node scripts/goals-eval.js --par 3`: 136 screen runs and 256 confirmation
runs, exit 0. **No confirmed slip.**

| Goal (policy) | Screen | Confirmation seeds |
|---|---|---|
| food-limits (capable) | missed | missed; met in 38.3% of resamples, baseline met. The interval reaches the threshold, so not confirmed (the same 38.3% as round 3) |
| food-solution-power (playloop) | missed | missed, and missed in the confirmation baseline too. Not confirmed |
| skills-make-or-break (playloop) | missed | met (64.6% of resamples). Not confirmed |

Met as before: builds-gained, villagers-own-paths, selfishness-by-personality,
gardens-worth-it (playloop), info-both-ways and run-length.

The goals still reported unknown (waves, pressure, dark side, rivals, food
decisions) are the parts other lanes are building.
