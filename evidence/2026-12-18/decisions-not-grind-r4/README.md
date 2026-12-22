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

- lean = -50
- plus their honest view of you (+10 if positive, -10 if negative)
- plus trust x 0.4
- plus the confronter's temperament (warm, gentle, earnest +15; cautious,
  stoic, anxious +8; steady, dry, fidgety 0; bold, restless, withdrawn,
  mischievous -8; prickly, intense, sardonic -15)
- plus how far the story has grown (2 a retelling past the first, up to +20)

It clears when lean >= 0.

- Cleared: the story's dims are multiplied by 0.4 and trust rises by 4.
- Not cleared: the dims are multiplied by 1.3.

These are the swept values (see "The confront sweep" below). The first
commit (43b377446) had base -20, view +20/-10, trust x0.3, temperament
+10..-10 on 10 temperaments, growth 5 a retelling up to 15. They are still
proposed; the outcome sizes (x0.4, trust +4, x1.3) were not swept.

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

## The confront sweep (the lead's condition before merging)

The lead's condition: "a confront is a real decision: neither always clearing
nor always hardening for a typical asker, with the outcome following the
causes". Non-goal seeds only: playloop and capable, 34001-34016, 150 days.
No goal seed (5001-5016) or confirm seed (50101-50164) was used.

### Method (`sweep/`)

1. `confront-collect.js` runs a bot game. Every evening, for each person whose
   card offers Confront, it records the causes confrontRead uses: the raw
   honest view, trust, the confronter's temperament and the story's
   distortion. Each story counts once per teller, on its first evening. It
   also records every press.
2. The verdict is a plain sum of these causes, so the recorded offers give
   any setting's exact clear rate. `confront-sweep.js` reads 5,832 settings
   (base, view, trust weight, temperament scale, growth per retelling and its
   cap) and scores each:
   - nearness to 55% overall and 60% for the typical asker;
   - a margin for every cause: honest view, trust, growth, warm over prickly;
   - a penalty for any cause bin or temperament that always or never clears.
3. `confront-verify.js` reads the offers through the game's own confrontCfg.
4. A second panel (same seeds) re-collects under the new numbers. This checks
   the feedback: outcomes change later views and trust.

Panel 1 had 1,027 offers. Among them, trust was q10 52, median 90 and q90 92.
Distortion was median 9 and q90 15. The honest view was positive in 81%.

### Three faults in the first numbers

- They cleared 97% of offers (as played; 97% across temperaments too). The
  typical asker cleared 100%, and honest-view-negative cleared 85%. The press
  was not a decision.
- Growth, at 5 a retelling capped at 15, was full by distortion 4. Real
  stories run to median 9, so nearly every story got the full +15.
- The temperament table named 10 of the game's 16 temperaments. Earnest,
  stoic, anxious, fidgety, mischievous and sardonic counted as 0. These
  six were 43% of the confronters in panel 1 (sardonic did not occur). The new values follow each one's
  pairing in game.js `tempSec` (earnest like warm, stoic and anxious like
  cautious, sardonic like prickly, mischievous like bold, fidgety 0).

### Clear rate by cause

Values are panel 1 / panel 2. The panel-2 numbers are measured under the new
values themselves.

| Cause | Offers (p2) | Old numbers | New numbers, as played | New numbers, any temperament |
|---|---|---|---|---|
| all | 1,082 | 0.97 | 0.57 / 0.58 | 0.58 / 0.59 |
| typical asker (honest view, trust 75-90) | 468 | 1.00 | 0.73 / 0.73 | 0.75 / 0.76 |
| honest view positive | 889 | 1.00 | 0.66 / 0.66 | 0.68 / 0.69 |
| honest view negative | 193 | 0.85 | 0.19 / 0.20 | 0.17 / 0.16 |
| trust < 75 | 256 | 0.92 | 0.32 / 0.32 | 0.32 / 0.32 |
| trust 75-90 | 557 | 0.98 | 0.65 / 0.66 | 0.65 / 0.68 |
| trust 91+ | 269 | 1.00 | 0.66 / 0.64 | 0.67 / 0.68 |
| distortion <= 5 | 273 | 0.94 | 0.32 / 0.31 | 0.36 / 0.35 |
| distortion 6-11 | 460 | 0.98 | 0.57 / 0.59 | 0.55 / 0.58 |
| distortion 12+ | 349 | 0.99 | 0.78 / 0.77 | 0.80 / 0.80 |

By policy (panel 2, as played): playloop 0.59 (902 offers), capable 0.48
(180).

### Clear rate by the confronter's temperament (panel 1, all offers)

| Temperament | Clear rate |
|---|---|
| warm, gentle, earnest | 0.89 |
| cautious, stoic, anxious | 0.82 |
| steady, dry, fidgety | 0.63 |
| bold, restless, withdrawn, mischievous | 0.40 |
| prickly, intense, sardonic | 0.22 |

No temperament always or never clears, and every cause leads:
- honest view: 0.66 against 0.19;
- trust: 0.32 under 75 against 0.65 or more above;
- growth: 0.32 against 0.78;
- temperament: 0.89 warm against 0.22 prickly.

The bot's presses cleared 78% in panel 2 (436 of 561). It presses when trust
has grown since the first evening, and it does not read the words. A player
reading "They doubt your word" can wait.

Nearby settings score about the same, for example base -35, view +10/-10,
trust x0.3, temperament x1.5, growth 1 up to 15. The grid top 15 and the
current setting's rank (5,502 of 5,832 before the change) are in
`sweep/confront-sweep.json.gz` (gridTop).

### The test follows the numbers

`test-confront-causes.js` was rewritten so each pair differs in one cause
under the new numbers. With honest view 0 unless stated:
- doubt against believed: trust 90, distortion 6;
- barely trusted (20) against full trust (100): distortion 6;
- grown (distortion 11) against close (0): trust 90;
- prickly against warm: trust 90, distortion 1.

It passes 13/13 on seeds default, 7 and 42. The 7 confront mutants are
re-run (see below).

The card's "grown in the telling" now reads at half the cap (distortion 6 or
more). The phone proof's known story is set to distortion 8 to keep that
line.

The phone proof was re-run: 390x736 passed with 20 touches and 390x844 with
17 touches. Both receipts and shots 06-09 are replaced. In this run the
confront hardened: "They doubt your word; the story has grown in the telling;
you come on hard".

### quick and goals-eval on the swept numbers (a15bb4c0a6)

quick: 551 passed, 4 failed. The four are the same as before: the three
stale proofs and test-living-garden-deed-attainment.

goals-eval (`sweep/goals-eval-swept.log.gz`; 136 screen runs plus
confirmation, exit 0): **no confirmed slip.**

| Goal (policy) | Screen | Confirmation seeds |
|---|---|---|
| food-limits (capable) | missed | met (63.7% of resamples) |
| food-solution-power (playloop) | missed | missed, as in the confirmation baseline |

skills-make-or-break and abilities-make-or-break are met on this screen for
both policies.
