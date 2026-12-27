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

## Base-E terms (w8, 2026-12-26; committed before any base-E run)

These are the lead's decisions (agent decisions, not Steve's words). Base-E
is a measurement base only: the patch never ships. If TF passes against
base-E, TF merges with both tables shown.

### Why a new base

- **Base lets a Haven keep a link without paying.** Base ae55464812,
  hierarchy.js linkTick, subordinate===HOME branch. An unpaid week does
  four things:
  - adds the whole shortfall to `link.arrears`;
  - lowers trust by 6 (floor 0);
  - says so on a 0.4 roll;
  - on a 0.2 roll, the master sends an optional primaryDemand.

  Nothing leaves the shelf. Nobody is taken. No raid is staged (0 in every
  arm). The link does not break over it.
- Arrears and low trust only close far gates: the titan levy (arrears > 0),
  kingdomEndingEligible (arrears === 0) and the BELONG trust ≥ 50 road.
- **The bot is not dodging something a player can't.** Base pays only
  through an optional Haven row, "Pay tribute to X" (havenLife.js:813).
  playloop presses it; capable-answers has no handler for it. Any player
  may leave it unpressed.
- So the forced-set CA pair compared paid tribute with free tribute. TF's
  CA cost is the due being met, and the fair base is one where the due is
  enforced.

### Does the take fit the due? (the probe's tributeKcalPerWeek series)

- **Correction to the earlier figure.** The figure of 8.1–8.5k kcal a week
  for base playloop was wrong. It divided by the probe's `tw.days` rows,
  and the probe does not write a row every link-day (for example, 40 rows
  over days 9–65). The table below uses each link's span of days instead,
  from its first to its last row.
- Base playloop paid 5,000 kcal on each due week (seed 81503 hard: 13
  payments of 5,000, days 9–91).
- The due rises past 5,000 only at a leader-death renegotiation (×1.5,
  hierarchy.js:2181, up to 7,500 or 11,250). Over all link-weeks the mean
  due is 5,055–5,544.

| Force | Arm, bot | Link-weeks | Mean due a week | Paid a week | Taken a week |
|---|---|---|---|---|---|
| hungry | base playloop | 260 | 5,080 | 5,292 | 0 |
| hungry | base CA | 261 | 5,509 | 0 | 0 |
| hungry | TF playloop | 233 | 5,121 | 3,739 | 833 |
| hungry | TF CA | 247 | 5,361 | 3,414 | 167 |
| hard | base playloop | 271 | 5,055 | 5,256 | 0 |
| hard | base CA | 260 | 5,283 | 0 | 0 |
| hard | TF playloop | 232 | 4,993 | 3,458 | 397 |
| hard | TF CA | 254 | 5,544 | 3,296 | 930 |
| kindly | base playloop | 273 | 5,104 | 5,344 | 0 |
| kindly | base CA | 261 | 5,324 | 0 | 0 |
| kindly | TF playloop | 263 | 5,235 | 3,411 | 424 |
| kindly | TF CA | 244 | 5,388 | 3,053 | 0 |

- TF takes from CA 3,053–4,226 kcal a week, paid plus taken. That is below
  the due and below what base playloop paid the same master.
- Base-E takes the whole due when the shelf holds it. So its take is the
  due's size, the size base playloop paid by choice.

### The patch: base-E = 259a6210a0

- Branch: agent/w8-tribute-base-e, on ae55464812. It is a measurement
  root only, never merged.
- In linkTick's Haven-subordinate branch, an unpaid week's wagons take
  `min(short, shelf)` through `_removePantryKcal`, the way a payment
  leaves.
- Only what the shelf cannot cover is written as arrears. The trust −6 and
  the existing 0.4 and 0.2 rolls stay as base had them. No new roll.
- The food goes nowhere, as base's own payments do. Base has no
  tribute-to-master; TF's 2d2948039a added that.
- **Direct test:** scripts/test-tribute-base-e.js passes 7/0. It checks
  three scenes:
  - unpaid week, full shelf: 5,000 leaves the shelf, no arrears, trust −6;
  - paid week: nothing more is taken;
  - unpaid week, 2,000 on the shelf: the shelf is emptied and 3,000 is
    written as arrears.
- **Failing control:** the same test on unpatched ae55464812 passes 3 and
  fails 4. Nothing is taken and the whole due is written as arrears.
- **Mutant:** tribute-base-e-takes-nothing is killed.

### Arms and runs

- **base-E:** 259a6210a0, with playloop.js and capable-answers.js from
  8e5b051132 as declared differences (as base before).
- **TF:** 8e5b051132.
- One frozen root, D:/owtmp/w8/tw16/roots/old-f6a0. It is verified with
  zero undeclared differences before each arm.
- Probe hprobe11, unchanged. Preload force.js, unchanged.
- Seeds 82701–82716 (fresh, checked unused, not goal seeds). Both bots,
  FORCE hungry, hard and kindly, 120 days, SIM_LANDING=varied. That is 192
  runs.
- Read once, at the end.

### Report

- **Harm:** the same standing rule. Either bot showing a paired 95%
  interval wholly on the bad side for shared-window resident-days or lost
  Havens. Paired TF minus base-E.
- The old table (base vs TF, 81501–81516) is shown beside the new one,
  unchanged.
- **Extra rows:**
  - kcal a link-week for each arm (mean due, paid, taken, using the span
    measure above), and base-E's own take. hprobe11 does not see
    it, and the probe stays unchanged, so it is estimated per settled week
    from the probe's own series: due minus that week's payments minus
    the rise in arrears. It is labelled an estimate;
  - capable-answers deaths next to kcal paid plus taken;
  - deaths, wins, master nights and famine days, and settles by branch,
    as before.

### Seeds amended to 82801–82816 (before any run on them)

- 82701–82716 were already the seeds of the seed/winter 16
  (evidence/2026-12-26/seed-winter-16), which ran on them. My "checked
  unused" note dated from before that run claimed them, so they are not
  fresh. The lead's call: move to 82801–82816. Those numbers appear
  nowhere in lead/next's scripts or docs, or in w8's job files.
- **Excluded:** 6 runs already made on the old seeds. They are TF,
  playloop, FORCE=hungry, seeds 82701–82706, in D:/owtmp/w8/t64/out-e.
  They stay on D: and are not read. No base-E run was made on the old
  seeds.
- Everything else in these terms is unchanged.

## Base-E result, read once (2026-12-26)

All 192 runs finished.

- TF 8e5b051132 and base-E 259a6210a0 (bots from 8e5b) each ran on a
  root verified with zero undeclared differences.
- Seeds 82801–82816, both bots, FORCE hungry, hard and kindly.
- Raw output is in D:/owtmp/w8/t64/out-e. `summary-baseE.json.gz` holds
  the full read (`tools/sumE.js`, which is sum.js pointed at base-E).
- The 6 excluded runs on 82701–82706 were not read.

### Harm, the standing rule: TF minus base-E (paired, 95%)

| Force | Bot | Resident-days | Lost Havens |
|---|---|---|---|
| hungry | playloop | −2 [−303, +290] | −0.06 [−0.25, +0.13] |
| hungry | capable-answers | +41 [−87, +169] | +0.06 [0, +0.19] |
| hard | playloop | −38 [−255, +184] | −0.13 [−0.31, 0] |
| hard | capable-answers | −50 [−159, +75] | 0 [−0.19, +0.19] |
| kindly | playloop | −85 [−335, +175] | −0.19 [−0.38, 0] |
| kindly | capable-answers | −45 [−123, +25] | −0.06 [−0.19, 0] |

**No interval lies wholly on the bad side. TF passes against base-E.**
The old table (base vs TF, 81501–81516) above is unchanged. There the
rule tripped for capable-answers under the hard and kindly masters,
because that base let capable-answers pay nothing.

### Extra rows: kcal a link-week (span measure)

| Force | Bot | base-E due / paid / taken (est.) | TF due / paid / taken |
|---|---|---|---|
| hungry | playloop | 5,207 / 5,415 / ~0 | 4,842 / 2,719 / 849 |
| hungry | capable-answers | 5,674 / 0 / ~5,674 | 5,414 / 3,041 / 401 |
| hard | playloop | 5,397 / 5,603 / ~0 | 5,209 / 3,701 / 301 |
| hard | capable-answers | 5,430 / 0 / ~5,430 | 5,475 / 3,325 / 944 |
| kindly | playloop | 5,269 / 5,466 / ~0 | 5,338 / 3,412 / 43 |
| kindly | capable-answers | 5,659 / 0 / ~5,652 | 5,575 / 3,557 / 11 |

- **Base-E's take is an estimate:** due − paid − arrears at the end.
  Under base-E, capable-answers' arrears ended at 0 (1,813 under kindly),
  so the shelf covered the whole due.
- **TF's column is direct:** kcal taken over link-weeks.
- TF takes less from capable-answers (3,450–4,270 a week, paid plus
  taken) than base-E does (about 5,400–5,700). The rest TF writes as
  owed.

### Reported, not verdicts

| Force | Bot | Deaths base-E / TF | Wins base-E / TF | Lost base-E / TF |
|---|---|---|---|---|
| hungry | playloop | 52 / 70 | 9 / 10 | 3 / 2 |
| hungry | capable-answers | 25 / 27 | 2 / 1 | 1 / 2 |
| hard | playloop | 58 / 61 | 9 / 11 | 4 / 2 |
| hard | capable-answers | 27 / 29 | 1 / 1 | 2 / 2 |
| kindly | playloop | 68 / 47 | 10 / 13 | 3 / 0 |
| kindly | capable-answers | 37 / 27 | 2 / 2 | 2 / 1 |

- **Master famine days, base-E → TF:**
  - playloop: 349 → 259 (hungry), 99 → 1 (hard), 103 → 0 (kindly);
  - capable-answers: 295 → 198, 42 → 13, 49 → 5.
- **Raids staged by masters:** base-E capable-answers 6 (hungry) and 1
  (hard). TF capable-answers 3 (hungry). All others 0.
- **TF settles fired by branch:** paid, starving take, hard take, waits,
  short and served. selfAsked never fired, and no week was silent.
- hungry playloop deaths rose from 52 to 70 under TF. This is reported,
  not a verdict; resident-days and lost Havens show no harm.

### Hungry playloop deaths, 52 → 70: what they were (a fact for Steve, not a verdict)

This is read from the existing outputs, with no new runs.

**By cause, base-E → TF:**

| Cause | base-E | TF |
|---|---|---|
| combat | 27 | 32 |
| alien beam | 12 | 23 |
| monster or named beast (the Lion, the Jaguar, the wild) | 9 | 6 |
| ambush, contest, arena, "The Strike", "The Rerun" | 1 | 6 |
| thirst / starvation | 0 | 3 |
| expedition, aid-runner | 3 | 0 |
| **total** | **52** | **70** |

- **Almost all deaths are fights,** in both arms.
- **Hunger deaths:** 3 in TF (2 thirst, 1 starvation), all in seed 82812.
  That Haven was lost in both arms. Base-E had none.
- The largest rise is the alien beam, +11.

**Where the extra deaths fall:**
- Across seeds the change is +24 and −6. 10 seeds rose, 4 fell, 2 were
  unchanged.
- Two seeds carry 11 of the +24:
  - 82804: 3 → 10. TF had combat 4, alien beam 2, monster 2, ambush 1
    and contest 1.
  - 82809: 4 → 8. TF had alien beam 6. TF's run there lasted 156 days
    against 95.
- Run lengths differ by seed. Per 100 run-days, deaths were 2.63
  (base-E) and 3.47 (TF).

**Residents or newcomers.** The probe records no join day, so this
cannot be split exactly.
- Of the people in the probe's villager list, 19 died under base-E and 37
  under TF. Those with authored names went from 10 to 25; generated
  people went from 9 to 12.
- In each arm, 33 deaths were of people not in that list (who they were
  is not recorded).
