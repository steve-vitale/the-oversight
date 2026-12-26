# Famine-tribute 64: terms (w8, 2026-12-25; committed before the first run)

What is measured: the week's tribute as people, with the fixes the
famine-tribute 16 led to, against the game before tributeWeek.

## Arms

- **base**: ae55464812, the 16's base, keeping the old flat tribute.
- **TF**: 4f7d972f1d. That is the 16's TW (4804ce9084, the week card and
  arrears) plus:
  - 2d2948039a: tribute reaches the master's pantry;
  - e0734c158e: a starving master takes to at most 3 nights a head;
  - eebe347fb8: a hungry Haven's silence asks for time;
  - e94dfcc268: a hard master leaves tonight and tomorrow;
  - 4f7d972f1d: capable-answers answers the card.
- Both arms use the same bots: playloop.js and capable-answers.js as at
  4f7d972f1d. In base they are declared differences; base has no card, so
  the card rule never fires there.
- One frozen root per arm, verified with zero undeclared differences. The
  probe is hprobe11.js (hprobe10 plus master nights, famine days, raids by
  village, rivals' sizes and pantries at the end), checked identical to
  hprobe10 apart from its new fields before any run.

## Runs

- Seeds 81401-81464 (unspent, not goal seeds), playloop and capable-answers,
  120 days, SIM_LANDING=varied. 256 runs, 2 at a time.
- **Forced set**, run only if exposure is thin. Thin means fewer than 16
  runs per bot with a link at all.
  - Seeds 81501-81516, both bots, both arms, with the preload force.js.
  - From day 8 Haven is sworn to the first other village at 5,000 kcal a
    week. That master is made one of three:
    - FORCE=hungry: in famine, a fifth of a night a head;
    - FORCE=hard: a hotheaded leader, 10 nights in store;
    - FORCE=kindly: a gentle leader, 10 nights in store.
  - 192 runs. It is a prepared scene, reported apart from the 64, so the
    rules are really measured.
- Read once, at the end. Raw output stays on D:; this folder gets this
  README, the results and a gzipped summary.

## Report order

1. **Exposure first:**
   - runs with a link at all;
   - runs with a link and a famine (a link-day on which Haven's shelf held
     under 3 nights);
   - per bot and arm.
2. **Harm (the standing rule):** either bot showing a paired 95% interval
   wholly on the bad side for shared-window resident-days or lost Havens.
   Deaths and the rest are reported, not verdicts.
3. **Masters, next to the guards:**
   - master nights (median and lowest);
   - master famine days;
   - raids staged by masters;
   - the size and pantry of every rival village at the end, not just
     Haven's.
4. **The rules:**
   - settles by branch (paid, starving take, hard take, waits, Haven's
     people asked, short, hands);
   - kcal taken, and kcal that reached masters;
   - debts and debt spells;
   - gates shut by debt alone;
   - the bot's answers (caWeek_*, plTributeWeek_*);
   - silent weeks.
5. Titan calls are not measured here: neither bot sounds the call
   (instrument list).

## Addendum (before the first run): TF is now 8e5b051132

Committed before any 64 run. Nothing has run on either arm.

- **TF is 8e5b051132**, not 4f7d972f1d. The one game change since then:
  a hungry Haven (under 3 nights) asks for time by sending word. Nobody
  leaves, no trust is lost, and the week is owed. At 3 nights or more,
  the speaker is still away timeDays (2). Before, asking took a person
  for 2 days while silence cost 2 trust, so asking was worse than
  silence for a hungry Haven (the lead's check).
- **The bots are unchanged.** scripts/policies/playloop.js and
  capable-answers.js are the same at 8e5b051132 as at 4f7d972f1d. Base
  still runs them as declared differences.
- **Base is unchanged:** ae55464812. Seeds, bots, probe (hprobe11) and
  the forced-set rule are as above. hprobe11 neutrality against hprobe10
  is rechecked on the new root (79801, both bots) before the TF arm.
- **Added to the report:**
  - Havens serving two masters at once: the count, and how each ended;
  - person-days away because of tribute (asking for time or sending
    hands), per bot and arm;
  - for each Haven that fell, how it was doing for food (shelf nights,
    hungry days) in the week before its first tribute.
- **Probe:** hprobe11 gains two read-only daily fields for these:
  masters.haven [day, Haven nights by pantryDaysEstimate, the card's
  number] and masters.away [day, to, untilDay] while someone is away at
  another village's fire. The neutrality check against hprobe10 covers
  this version.

## Result, read once (2026-12-26)

All runs finished. The 64 has 256 runs. The forced set has 192 runs: seeds 81501-81516, both bots, both arms, FORCE hungry, hard and kindly. Each arm's root was verified with no undeclared differences. hprobe11 matched hprobe10 apart from its new fields. Raw output is on D:/owtmp/w8/t64/out. `summary.json.gz` holds the full read of the 64 and of each forced set (`tools/sum.js`).

### The 64: thin

Runs with a link at all:

| Bot | base | TF |
|---|---|---|
| playloop | 7 | 2 |
| capable-answers | 2 | 2 |

This is under the 16 per bot the terms require, so the forced set ran.

### Forced set: exposure

Every run had a link (16 of 16 per bot, arm and force).

### Forced set: harm, the standing rule

The rule trips: paired TF minus base, 95% interval, shared window.

| Force | Bot | Resident-days TF-base | Lost Havens TF-base |
|---|---|---|---|
| hungry | playloop | +24 [-280, +344] | 0 [-0.19, +0.19] |
| hungry | capable-answers | -52 [-135, +50] | 0 |
| hard | playloop | -59 [-223, +103] | 0 |
| hard | capable-answers | **-101 [-203, -13]** | 0 |
| kindly | playloop | -27 [-377, +309] | +0.06 [0, +0.19] |
| kindly | capable-answers | **-168 [-293, -52]** | +0.06 [0, +0.19] |

For capable-answers under a hard or a kindly master, the resident-days interval lies wholly on the bad side. No lost-Havens interval does.

### Why capable-answers loses resident-days (a lead, not a verdict)

- In base, capable-answers **never paid tribute**: 0 payments across all 48 forced runs. Its Haven still kept the link every day (about 1,800 link-days per force).
- Base has no tribute card, and capable-answers does not take whatever path playloop uses to pay the old flat tribute. Base playloop paid 1.38 to 1.46 million kcal per force.
- So in base, capable-answers served a master for nothing, with no cost. In TF it paid 581 times: 746,000 to 842,000 kcal per force, with 395,000 to 509,000 more written owed.
- The resident-days loss is the size of what was paid. The pair is therefore paid tribute against free tribute, not the new rules against the old.
- This is not settled. Telling it apart needs base capable-answers to pay the old tribute the way playloop does. That is a bot change, so it needs new terms.

Reported, not verdicts:

| Force | Bot | Deaths base / TF | Wins base / TF |
|---|---|---|---|
| hungry | playloop | 56 / 59 | 13 / 14 |
| hungry | capable-answers | 30 / 22 | 4 / 5 |
| hard | playloop | 61 / 60 | 13 / 14 |
| hard | capable-answers | 15 / 28 | 3 / 4 |
| kindly | playloop | 54 / 54 | 13 / 11 |
| kindly | capable-answers | 18 / 37 | 3 / 4 |

### Masters, next to the guards

- No master staged a raid in any arm.
- The median of master nights is 4 everywhere.
- Master famine days fell under TF in every force: hungry 352 to 191 (playloop), hard 149 to 43, kindly 156 to 89.
- Under hard and kindly, capable-answers had master famine days near 0 in both arms.
- The lowest master nights was 0 under both arms in most cells.
- Rival villages' sizes and pantries at the end are in the summary.

### The rules (TF)

- Every branch fired in the forced set: paid, starving take, hard take, waits, short, and hands (served).
- The hard take fired in 81 capable-answers settles under a hard master, and in 13 for playloop.
- The starving take fired 26, 8 and 24 times for playloop under the three forces.
- **Haven's people asking for time themselves (selfAsked) never fired, and no week was silent.** Both bots answer every card.
- playloop's answers in TF, as hungry / hard / kindly:
  - pay 168 / 156 / 172;
  - time 36 / 17 / 59;
  - hands 7 / 45 / 10;
  - refuse 17 / 9 / 14.
- **capable-answers records no answer counters.** Its caWeek_* tallies are empty in the forced output, so its answers can only be inferred from the settles.

### Addendum items

- A Haven serving two masters at once happened only in base (seed 81505, once per force). It never happened in TF.
- Person-days away because of tribute rose under TF:
  - playloop hard: 137 to 303 (231 of them at the master's fire);
  - capable-answers hard: 92 to 181.
- Havens that fell: base and TF lost the same seeds (81502, 81509), with a third in kindly TF (81508 for playloop, 81510 for capable-answers). The shelf and hunger in the week before each one's first tribute are in the summary.
