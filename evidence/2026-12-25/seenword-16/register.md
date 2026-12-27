# Word of beasts (seen-word): the 16, registered before any run

w13, 2026-12-25. These are agent decisions, approved by the lead; they are not Steve's call. Written and committed before a single run.

## Arms

- A (before): ae55464812, lead/next's confirmed base. Frozen root rp-SA.
- B (after): 60a9277627, which is ae55464812 with agent/w13-seen-word at 5e9317bc9a merged in (ref scratch/w13-seen16b; built with git merge-tree and commit-tree, no checkout). Its conflicts were only in files no run loads: OPEN-QUESTIONS, census.md and green-list keep both sides, and mutants.json is the union by id. src/js/seenWord.js is byte-identical to 5e9317bc9a. Frozen root rp-SB. The commit carrying this file adds evidence only.
- Roots, the same recipe for both arms (the lead's lean copy): git archive <hash> src scripts index.html sw.js, excluding scripts/test-*, analyze*, journey*, probe*, diag* and .visual-baselines. Nothing was added back. Check before the panel: seed 93104 capable, 30 days, from a lean and a full archive of ae55464812, gave identical collector output (md5 564fd872417d4478ef2a40faeda441a8, with the root name left out).
- Changes from A to B, all gameplay, all covered by this one panel:
  - seenWord.js: word of a beast seen by a resident, arrivals and neighbours; beast sign left, found by causes, passed on at Haven and told; the missed-list flag.
  - journeys.js: the account text.
  - systemFeed.js: missWeight reads a flag a line was given when said.

## Runs

- Seeds 96401-96416. They are not goal, confirm or 76001-76064 seeds, and git grep of ae55464812's evidence, docs and scripts finds no use of 96400-96419.
- Bots: capable, maker, merchant, caregiver and playloop.
- 120 days, mode screen, landing varied.
- 16 x 5 x 2 = 160 runs, at most 3 processes.
- Collector: ledger7.js, in this folder. It is the same file for both arms. maker, merchant and caregiver load from scripts/policies/livelihood.js. Neutrality, on rp-SB, seed 93104, 30 days: every one of ledger6's 34 output fields is identical under ledger7, for playloop and for caregiver (caregiver through a ledger6 copy with the same livelihood mapping). It is ledger6 (seatLast) plus word of beasts:
  - resident finds: found, reached someone at Haven, told, told as a day line, shown in the missed list (first or dangerous), aged out;
  - waiting days (day 30 or later, Table not known, a wave short) with a wanted kind told in the last 3 days;
  - residents per day;
  - per wave, the day it was first short and the day it was met;
  - kills of a short wave's kind, and whether that kind had been told in the 3 days before.

## What is read out

Everything is paired by seed, per bot. Intervals are 95%, from a bootstrap over seeds (1000 samples, fixed generator seed).

1. **Mechanism check.** Waiting days with a wanted kind told in the last 3 days, B minus A. This is what the code does directly, so a rise proves the wiring, not that it helps. Its interval must be above zero, per bot, for the bots that wait at all.

2. **Outcome.** From the code, none of the five bots acts on told sign:
   - None of capable, livelihood's maker, merchant and caregiver, or playloop reads placeAccounts, placeRisk or the dawn line's go button.
   - playloop reads the dawn feed only to count it.
   - The game's residents do not aim at sign either: placeAccounts is read only by journeys.js and the screen.
   - So the outcome is unmeasured: any change in hunts or kills is not caused by acting on what was told.
   - Reported anyway, as observations, not claims: kills of a short wave's kind that had been told in the 3 days before; short-wave kinds brought down; days from a wave first being short to it being met.

3. **Harm guards (these stop it).** Per bot:
   - shared-window resident-days: residents summed over the days both arms of a seed lived;
   - lost Havens.
   A paired 95% interval wholly on the bad side stops it. Errors or stalls also stop it.

4. **Everything else is reported with intervals, not as pass or fail.** With that many measures over five bots, some will look bad by chance. That covers:
   - wins (the bots see a Table price no player sees: KNOWN FAULT);
   - bearer deaths and people's deaths;
   - Table set day;
   - distinct kinds faced per wave;
   - the sign counters.

## The decision rule

- **It passes at 16** if:
  - the mechanism check is above zero for the bots that wait;
  - no harm guard is wholly on the bad side for any bot;
  - no run errors or stalls.
- A pass at 16 is not a small-effect claim. It then rides in the next package 64, not a 64 of its own.
- **It goes back** if a harm guard is wholly on the bad side, with the cause.
- **Anything else** goes to the lead and Steve as a finding.

Raw per-seed output stays outside the repo. Only the read-out, a README and a gz summary come here.
