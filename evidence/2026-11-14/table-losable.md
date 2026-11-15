# The Table could not be lost. Now it can.

2026-11-14. Lane: Phase 1 "open the other doors" and Phase 6 "each scenario
losable" of the 2026-11-14 plan. Branch `worktree-agent-af768952abc98316b`,
cut from `claude/phase0-truth-20261114` (a45ab3e7c).

Panel for every number below: seeds 190391-190406, 150 days,
`SEEDS=190391-190406 POLICIES=capable,competent DAYS=150 JOBS=8 node scripts/scorecard.js`.
Raw scorecard JSON was written outside the repo (scratchpad), not committed.

## 1. Diagnosis (before any change)

### 1.1 Nothing in the Table could set a loss

Every way out of the Table ended in `this.over = true; this.won = true`:
the four resolutions in `table.js` (path final, THE HOSTS, the pod demand,
and the rock-bottom "you take the comfort" line). A failed door set
`T.weakened`, showed the remaining doors at "weakened terms (standing −25)"
and then ran them exactly as before: the −25 was display text, read by
nothing. A run could fail six doors in a row and still be counted won. So
the measured win rate was the rate of *sitting down*, not of winning
anything. Seed 190396 (capable) shows it: lost the Witness door, took the
Relay, counted as a win.

### 1.2 The seven doors, light and dark: could a walk fail, and on what

"Fail" below means the door's own failure, which before this change only
led to another door and the same win.

| Door | What could fail it | Did the quiet line fail? | What the bots answered (before) |
|---|---|---|---|
| Feared | horror 5+ on a fear-pushing choice; the build option under terror 4; a lost trial by combat (weakens, does not fail) | No. Light: Oathbound halves horror, so even kill + lean + keep ends at horror 3 and cannot curdle. Dark: kill + lean + name curdles | capable: mercy, hold, spend on all 7 walks (terror 3, horror −7). competent: kill, lean, spend on all 14 (terror 5, horror −3). Neither ever failed |
| Indispensable | cage more than 4 over leverage; build option under leverage 5 (light) or cage over 4 (dark) | No | Never offered: needs a full seat, and no run held one |
| Beloved | audience −3 or lower (only the risky improv, or the dark "truth"); build option under audience 4/5 | No | capable 7 walks, audience 3 to 10, none failed |
| Witness | swing −1 or lower (only "silence them", or dark honest testimony); build option under swing 4 | No | capable 2 walks: one closed at swing 6, one failed (190396) and still won by the Relay |
| Assimilated | only the build option's stake (self 2 light, self 0 dark). Otherwise nothing: "almost no failure" by design | No | Never chosen first |
| Defiant | a price you cannot pay (thin pantry, nobody to name, nothing to de-integrate); build option under dignity 3/1 | No | Never chosen first |
| Relay | three backfires; grounding hollow; build option under merge 2. The prompt printed "merge N/8" but nothing checked the 8 | No | capable 1 walk (after a lost Witness), merge 4, grey |

In short: every door had a failure, each of them a specific misstep, and
every door had a line of quiet answers that could not fail. The door's
meters started at the same numbers for every run (ability grants only).
Nothing about the run reached the scenario except through the one build
option. Bearer deaths were read nowhere.

### 1.3 Why no run ever reads dark

`tableBranch` compares dark signals with light signals at the door. At the
sitting, on this panel:

| | capable (16 sat) | competent (14 sat) |
|---|---|---|
| protected | 18 to 64 | 0 to 39 |
| killed | 0 in every run | 0 in every run |
| betrayed | 0 | 0 |
| foodHoarded / foodShared | 0 / 27-109 | 0 / 7-55 |
| promises broken > kept | 8 of 16 (the only dark signal seen, +2) | 0 of 14 |
| Feared light/dark read | 4-6 light against 0-2 dark | 2-4 against 0 |

Two faults, both in the signal, not only the threshold:

1. `killed > protected` cannot happen. `protected` gains a point for every
   monster the bearer kills with a party (ledger.js `registerDeath` wrap);
   `killed` gains 3 per villager killed by the bearer. A murderer with a
   hunting party is read as a protector. This is the same finding as
   `evidence/2026-11-07/sim-darkwit-b.md` (protected 5-32 at the sitting,
   flip needed protected 2 or less).
2. Taking writes nothing. `raidVillage` → STRIKE writes `conquered`
   (might +2 only), TERMS writes `yielded` (might +1 only),
   `answerSuccession('extort')` wrote no ledger event at all, and
   `stealFrom` and `intimidate` (theft and shakedowns of Haven's own
   people) wrote no ledger dimension. A run that raids, extorts and steals
   every day has a ledger identical to one that does not, plus might.

Check on a bot that already plays this way: `larceny-leaning` takes 16 to
19 times a run on this panel. Under the old read its eleven sittings were
light 1-3 against dark 0, every one.

### 1.4 Why the full seat never happens

At the day-90 sitting (capable): every run is missing the **capstone deed**
(16 of 16); 11 are also short of wave 5 (0 or 1 of 2 monsters faced); 1 is
short a crisis; 2 are regional. Ladder peak is National in all 16.

Holding the seat to day 150 instead (bots told never to sit): 6 of 16
capable runs have **every bar except the capstone**, and in 5 of those the
military tribute reads READY. The capstone is delivered by a Haven action
(`ladderDeliverCapstone`, app.js Haven panel). No policy file calls it. So
the bar nobody meets is a button nobody presses; the bar itself is
earnable, and no bar was lowered.

competent is different: 15 of 16 runs never pass regional standing, so the
full seat is out of its reach for a reason outside the Table (scale).

## 2. What changed

### The Table (src/js/table.js, src/data/table-beats.json)

- **Price.** The door the bearer chooses opens at its main meter plus a
  price read from the run and said aloud term by term: the door's standing
  (90+ +1, under 60 −1), a full seat (+2), bearers lost (0 +1, 1 0, 2-3 −1,
  4-5 −2, 6-7 −3, 8-9 −4, 10+ −5), people left in Haven (10+ +1, 7-9 0, 5-6 −1, under 5 −2).
  It only moves the opening number. No fact refuses a door.
- **Reads.** Two per door: options that only work if the run earned them,
  shown as "ALSO: ... (needs veterans 2+)" (the existing stake style) with
  the run's number printed on the beat. Played on top of the beat; chosen short, the door
  fails.
- **Bar.** Before the last choice the main meter must reach the bar, which
  is printed on every beat. Short of it the door fails.
- **A lost door is not a win.** The downgrade still happens and the smaller
  door still gives a full ending (TABLE.md law 4), with no bar of its own.
  The run is recorded `result: 'downgraded'` (or `'rockbottom'`) and
  `Game.won` is false. The ending screen tells that door's story under the
  line "The door you chose was lost at the Table".
- **The door list** prints each earned door's price and reads with the
  run's numbers.
- Walks saved mid-door before this change carry no opening record and close
  as they always did.

Per door (bar light/dark; reads; what failing it says):

| Door | Main meter | Bar | Reads (needs) | Best unaided walk at price 0 |
|---|---|---|---|---|
| Feared | terror | 9 / 10 | veterans 2+ (+2 light, +3 dark); monsters faced 35+ (+2) | 7 / 8 |
| Indispensable | leverage | 13 | food shared 50+ (+2); ladder points 70+ (+2, cage −1) | 10 (and the full seat it needs is always +2) |
| Beloved | audience | 11 / 13 | people 9+ (+2); keepsake level 2+ (+2) | 9 / 11 |
| Witness | swing | 10 | exposures 8+ (+2); promises kept 3+ (+2) | 8 |
| Assimilated | self (light), comfort (dark) | 9 / 12 | keepsake level 1+ (+2); food shared 40+ (+2) | 7 / 10 |
| Defiant | dignity | 12 / 9 | people 8+ (+2); defiance 7+ (+2) | 10-11 / 7 |
| Relay | merge | 11 | sysBond 2+ (+2); people 8+ (+2) | 9-10 |

"Best unaided walk" is from enumerating every choice line of every door on
a fixture with no reads met (a scratch script, not committed). The bars sit
two over it (three on the Indispensable, whose full seat always adds +2):
at price 0 a run needs both reads, or one read and its best answers plus a
point from the build option; at −2 it cannot get there; at +2 it can win
unaided. A first setting one point lower was tried and measured: see 3.

### Dark by play (src/js/ledger.js, table.js tableBranch, villageAgency.js)

- New ledger dimension `taken`: conquered +3, yielded +2, extorted +2
  (the extortion now writes its event), each `stealFrom` or `intimidate`
  that happens +1. Two threshold beats so it is felt before the Table.
- `tableBranch`: a villager dead by the bearer's hand is dark +2 on its own
  account; `taken` 3+ is dark +2 and 8+ another +2; Feared and Beloved +1
  at 3+; Witness reads "your own crimes match the list"; Defiant reads
  killed + taken over 5. Light signals are unchanged.
- Dark scenarios run through the same price, reads and bar.

### Full seat

No bar changed. Both bots now press the capstone delivery when it is the
only thing the full seat still wants. capable also holds the seat for the
full one when only wave 5 and the capstone are missing and the late-wave
work has visibly begun (a wave-5 monster faced or two living veterans),
until day 125, Overtime tier 2, three losses, a roster under 6 or low
health. `CAPABLE_HOLD_FULL=0` turns the hold off.

### Bots (scripts/policies/capable.js tableRoad, competent.js sitAtTable)

Both now parse the text on the screen and nothing else: the door list's
price and reads, the beat's bar and facts, the stake in a label. They take
a stated stake the run meets, never one it does not (this was opt-in for
capable behind `CAPABLE_READ_STAKES=1`; it is now the default, `=0` turns
it off). They choose the door by printed price and reads met, not by
standing alone. Under the bar they prefer the bolder-sounding answer.

## 3. Before and after (same seeds, same command)

| | capable before | capable after | competent before | competent after |
|---|---|---|---|---|
| Won | 16/16 | **11/16** | 14/16 | **2/16** |
| Sat and lost the door | 0 | 5 | 0 | 12 |
| Village lost | 0 | 0 | 2 | 2 |
| Doors of the wins | feared 7, beloved 7, witness 1, relay 1 | witness 4, indispensable 3, feared 2, beloved 2 | feared 14 | feared 2 |
| Doors at 5%+ of wins | 4 | 4 | 1 | 1 |
| Doors chosen first | (strongest standing) | witness 6, feared 4, indispensable 3, beloved 2, relay 1 | feared 14 | feared 8, beloved 3, defiant 2, witness 1 |
| Branches of the wins | light 15, grey 1 | light 11 | light 14 | light 2 |
| Seats of the wins | lesser 16 | lesser 8, **full 3** (27%) | lesser 14 | lesser 2 |
| Bearer deaths per run | 2.0 | 2.06 | 5.75 | 5.75 |
| Median end day | 90 | 90 | 90 | 90 |

Third policy, after only: `larceny-leaning` (an existing bot that steals
from and shakes down its own village, taken 16-19 a run) sat 11 times. Its
first door read **dark** on 9 of them and it won 1 of 16, a dark Witness.
Seven of its dark Feared walks curdled (horror 5): dark scenarios lose too.
Under the old read all 11 sittings were light (1-3 against 0). The two
reference bots do not play dark, so their dark count stays 0.

Against the plan's targets: capable's win rate moved from 100% to 69%
(target 35-60%, still above). competent's moved from 88% to 13% (below).
Doors at 5%+ stays at 4 for capable, but the mix changed from two doors
taking 14 of 16 wins to four doors taking 2 to 4 each, and five different
doors were chosen first. The Relay walk lost by one point. Full seat is 27%
of capable's wins (target 15%, met). Dark wins: 1, by the dark-playing bot.

### The first setting, and why it was not kept

Bars one point lower, and a bot fault: both bots took the build option
before a read on the same beat, which spent the beat and lost the read
(a regex of mine carried a stray control character, so the "take the extra
play first" rule never matched). Measured that way: capable 11/16 with five
doors, competent 4/16, larceny-leaning 3 dark wins. With the bots fixed and
the same bars: capable 14/16 (a run with 11 bearers lost won from a full
seat), competent 4/16. So the lower bars only looked right because the
bots were leaving reads on the table. The bars went up one and the
bearers band was extended (8-9 lost −4, 10+ −5). Result: the table above.

### Why each run won or lost (after)

capable's five losses, all at the bar: 190393 Feared 8 of 9; 190397 Feared
6 of 9 (21 monsters faced, no veterans: neither read); 190402 Witness 9 of
10 (2 promises kept: one read); 190403 Relay 10 of 11; 190395 Witness 8 of
10 from a full seat, having lost 11 bearers (price −5 for them). Its wins
had room where the run was strong (190404 and 190406: no bearer lost, 12
people, keepsake level 3: Beloved 17 against 11) and landed exactly on the
bar three times (190391, 190398, 190400).

competent lost 12 of 14 sittings, every one at the bar and mostly by 2 or
3: it loses 3 to 13 bearers, keeps no promises and grows no keepsake, so it
opens at 0 to −4 with one read at most. Its two wins are the runs with 1
and 3 bearers lost and a Feared read met. Two Defiant walks lost by one
point (11 of 12). That is "a run that limped in on its fifth bearer should
usually fail", and it is harsher on this bot than the plan's band.

### The lever to turn back

capable (69%) is above the 35-60% band and competent (13%) is below it.
- To bring both up: lower every `bar` in table-beats.json by 1. Measured
  above with fixed bots: capable 14/16, competent 4/16.
- To bring competent up alone: soften the `bearers` band (4-5 lost at −1,
  6-7 at −2). Not run.
- To bring capable down without touching competent: raise the read
  thresholds capable always meets (Witness exposures 8 and promises 3 were
  met together in 5 of its 6 Witness walks). Not run.
The real fix for competent is upstream of the Table (5.75 bearer deaths a
run, no promises, no keepsake growth), which is Phase 1 and Phase 3 work.

## 4. Tests

- New: `scripts/godpath/test-table-losable.js` (32 checks, shared kit).
  The same Feared door with the same three answers: a strong run wins, a
  limping run (5 bearers lost, 4 people) fails at the bar, takes a smaller
  door and ends downgraded and not won. Controls: without the bar the
  limping walk goes through; a read with veterans adds terror, the same
  read without them fails the door; the same ledger without the taking
  reads light. Every door and moral (15): a strong run reaches the last
  choice and a limping one loses. Old mid-Table saves close as before.
  Real thefts and shakedowns write `taken`; a taking run reads dark, walks
  the dark Feared scenario, and can lose it. Both bots read stakes. The
  capstone is delivered only when it is the last thing missing.
- Changed because the design changed on purpose, assertions kept:
  - `scripts/godpath/test-table-sheet-handoff.js`: its walk clicked the
    first option of every beat and expected a win; that walk now loses the
    door. It clicks the answers that keep the bearer's self.
  - `scripts/test-table-endings-20261014.js`: section 3 pins the build
    option's own arithmetic and is priced at +0 (labelled prepared);
    sections 4-8 ask which ending resolves after a won door and are priced
    as a strong run (+3, labelled prepared). "Winnable with every key,
    including no class and no god" still holds under that price.
  - `scripts/godpath/test-table-ending-display.js`: two added checks for
    the lost-door ending screen (and its control).

## 5. Not done, and limits

- **No phone receipts.** The door list, the beat prompt and the ending
  screen gained text. docs/PHONE-FRAME.md receipts at 390x736 and 390x844
  and a trusted-touch playthrough are needed and were not produced here.
- **No human has played it.** The bars were set from an enumeration and
  two bots. Plain options still do not say what they do; only reads and
  the build option state their stakes. Whether a person can find the bold
  line by reading the prose is unmeasured. [needs-eyes]
- **Balance proof not refreshed** (`scripts/balance-proof-update.js`), and
  no 64-seed holdout was run: 16 seeds, one panel.
- The scorecard's win now means "won the door it chose". Older panels
  counted every sitting as a win and are not comparable.
- `challengeOptions(ctx)` (another lane) was not used; the reads are a
  small data shape of their own and should move onto it when it lands.
- Doors still have 3 beats (4 on the Relay). More beats per door is Phase 6.
- The Relay's verbs roll dice (probe backfires), so its best walk varies by
  a point between sittings.
- Reads are fixed per door and do not vary by moral beyond the Feared and
  Assimilated wording. Class and god still reach the scenario only through
  the one build option.
- A kill of a villager in a fight the villager started reads dark the same
  as a murder (docs/OPEN-QUESTIONS.md Q10).
