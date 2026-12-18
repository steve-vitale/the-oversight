# Haven's work under a muster, supper at the fire, an honest full cistern (2026-12-18, agent/w11)

Branch `agent/w11-r6`, from 8ce002014. These are the lead's round-6 calls,
not Steve's words. Steve's standing words on upkeep (2026-12-17) are quoted in
[docs/SURVIVAL-LEVERS.md](../../../docs/SURVIVAL-LEVERS.md).

## What changed

1. **Cold muster.** It uses the same rule as w12's partial muster: only work
   within the monster's reach stops. It was agreed with w12, and the code is
   `havenWoodlotOpen()` in `src/js/havenWork.js`.
   - When Haven is mustered, wood is still cut unless a wave-4+ monster is
     within `migration.json` `muster.yardReach` (1 square) of Haven.
     `musterYardOpen()` is read when w12's branch has landed; until then it
     falls back to the same distance test.
   - While the yard is open under a muster, people lay in wood:
     - the pile is filled to `fire.musterKeepDays` (6) days of burn instead
       of `keepDays` (3);
     - at least `muster.crewMin` (2) go out.
   - While the monster is in reach, nobody goes out for wood, and the hall
     burns what the pile holds. There is no flat floor.
   - Villagers the muster plan has put to work (`v.musterWork`) are treated
     like duty holders: they are asked last, not excluded.
2. **The supper drink on the night screen.** At "Go to the fire" in Haven,
   the bearer drinks from the cistern (`hallCup`, the hall's cup from round
   5). The night screen then shows "You drink NL from the cistern." only when
   the bearer drank something. The dawn screen is unchanged.
3. **An honest full cistern.** Before, a villager back from the creek to a
   full cistern was told "the cistern takes 0L more". Now:
   - Nothing is poured in, and the message says "the cistern is full: none
     goes in, and it goes to the cook pot and the wash tubs".
   - A partly full cistern says how much it takes, and that the rest goes
     to the pot and the tubs.
   - The assigned-run message says the same, although a sent run normally
     carries only what fits.
4. **havenRaidTick** is still a roll on 8ce002014 (`R() < 1 - _raidChance`).
   It is in w8's lane (den raids, unmerged ccc2ec560). I reported it to the
   lead and did not touch it.

## Proof

- **Test.** `scripts/godpath/test-haven-work.js` passes 48 checks. It covers:
  - a monster at distance 0: no wood cut and nothing burned from cutting;
  - a monster at distance 2: wood cut by at least 2 workers;
  - the lay-in under a muster, which does not happen on a calm day;
  - the full-cistern message;
  - the supper line, shown only when the bearer drank.
- **Mutants.** All of these are killed:
  - `hw-muster-no-wood`
  - `hw-muster-wood-in-reach`
  - `hw-muster-no-layin`
  - `hw-full-cistern-says-takes0`
  - `hw-supper-dry`
  - `hw-sheltered-walk-out` (rewritten at the new call site)
- **Browser.** `supper-browser.js` drives the real app through the save
  load, Stay, Go to the fire and Sleep, at 390x736 and 390x844. It is the
  round-5 hall-cup recipe with hydration set to 40 and the night screen's
  felt lines read. On both sizes the night screen shows "You drink 2L from
  the cistern." The next dawn screen has no new line (shots/).

## Re-measure: capable, before 8ce002014 vs after

Both roots used the same probe. vill is seeds 7101-7116 over 90 days; arc is
seeds 71001-71012 over 100 days. Neither set is a goal seed set.

| Panel | Villages lost | Deaths | Cold nights | Wood cut | Wood burned |
|---|---|---|---|---|---|
| vill/capable before | 12/16 | 54 | 185 | 915 | 936 |
| vill/capable after | 11/16 | 51 | 205 | 1039 | 952 |
| arc/capable before | 2/12 | 61 | 214 | 676 | 1531 |
| arc/capable after | 2/12 | 46 | 191 | 1021 | 1706 |
| pooled before | 14/28 | 115 | 399 | | |
| pooled after | 13/28 | 97 | 396 | | |

- **Outcomes.** The only outcome that flipped is vill/capable 7112: lost
  (scattered, day 78) became kept to the end. Every remaining loss is
  `scattered` (famine). No loss is a raid break on the after side.
- **Seed 7112 trace** (`trace7112` in summary.json.gz, one line a day):
  - After the change there were 41 cold nights. Of 65 mustered days, the
    yard was open on 14 and closed on 51: a wave-4+ monster sat within one
    square of Haven from day 31 to day 92.
  - Every cold night fell on a closed-yard day. None fell on an open-yard
    day or a day with no muster.
  - The lay-in raised the pile to 33 logs on day 28. It drained in about 4
    days, because boiling creek water also burns wood.
  - So that cold is the rule doing what was asked. The monster that lingers
    is a matter for the raid and monster lanes.
- **Open question.** The 6-day lay-in has not been tuned. Boiling eats most
  of it, so whether people should lay in more, or boil less while barred,
  is a taste call for Steve.

`summary.json.gz` holds the panel aggregates, every run's probe record, both
7112 traces and the browser traces.
