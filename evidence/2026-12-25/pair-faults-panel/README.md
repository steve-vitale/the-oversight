# Pair-fault candidate panel: no clear harm (w13, 2026-12-25)

**Candidate:** agent/w13-pair-faults at 939f6d7adb. It contains d565e6206d (pair faults) and 939f6d7adb (a test that pairs are fed by their own parts).

**Base:** 12b2eed1e9 (batch 36). The candidate is built on it, with the status-source merge 990a4915bc.

## Plan

- **Runs:** 16 fresh seeds (78701-78716) for each of four policies: capable, playloop, maker and caregiver. Each run is 120 days with varied landing (SIM_LANDING=varied). That is 128 runs, two processes at most (`run.sh`).
- **Roots:** lean `git archive` roots of both commits, each run by the same read-only observer (`syn-count.js` v2, installed by `mkcount.js` as `goals-probe-count.js`).
- **Neutrality:** checked first. On seed 78801, playloop, 120 days, each root's output with the observer was IDENTICAL to its output without it, with 0 observer errors.
- **Merge rule (the lead's):** clear harm is a paired 95% interval wholly on the bad side for resident-days or lost Havens. The other guards are watched. If exactly one trips, run 16 more fresh seeds of that policy once.
- **Analysis:** `readout.js` pairs runs by seed and bootstraps 10,000 resamples of the per-seed differences.

## Result (candidate minus base)

All 128 runs finished with rc=0 and 0 observer errors. **No deciding line trips for any policy.**

| policy | resident-days | 95% interval | Havens lost (base -> cand) | wins (base -> cand) |
|---|---|---|---|---|
| capable | +5.4 | [-27.9, +37.3] | 0 -> 0 | 0.06 -> 0.19 |
| playloop | +78.4 | [-60.5, +260.8] | 0 -> 0 | 0.81 -> 0.88 |
| maker | -1.75 | [-5.25, +0.00] | 0.06 -> 0.06 | 0.13 -> 0.13 |
| caregiver | +7.9 | [-24.6, +53.7] | 0 -> 0 | 0.31 -> 0.19 |

- **Maker is the closest call.** Its interval's upper end is exactly 0, so the interval is not wholly on the bad side. The loss is a few resident-days on 3 of 16 seeds.
- **Wins:** KNOWN FAULT. The bots see a Table price that no player sees, so a win read-out is not a player's win rate.

The full tables, with deaths, hunger, low pantry, fights won and observer errors, are in `readout.txt`.

## What the observer counted (64 runs per arm, base -> cand)

- **Fever's End:**
  - residents hold it about 7,300-8,700 days per policy in both arms;
  - its cure pays off 0 -> 3 times;
  - the bearer held it 4 -> 0 days (playloop).
- **Stand Together:**
  - bearer held-days, capable: 137 -> 22;
  - bearer held-days, caregiver: 193 -> 235;
  - bearer held-days, playloop: 106 -> 259;
  - resident held-days, playloop: 152 -> 258.
- **Paid to Leave:** held 82 -> 96 resident days (maker). It never fired in either arm.
- **Sand and Knuckles:** fired 0 -> 4 times, at most 2 in one fight.
- **method_madness fires:**
  - capable: 15 -> 17, at most 14 -> 16 in one fight;
  - playloop: 4 -> 13, at most 2 -> 5 in one fight.
- **Puppet:** 0 fires in both arms. No gift can offer it (see the follow-up branch's test-evolution-reach).
- **Kills by a status tick:** 0 in both arms.
- **Refuses Death and Undying Fury:** 0 in both arms. undying_fury was never held.
- **Bird Strike credit moves to the resident who called it**, as intended:
  - damage (bearer/residents): 7,760/0 -> 354/7,204;
  - kills (bearer/residents): 31/0 -> 3/23.
- **Walk In:**
  - the bearer tried it 417 -> 411 times and ended 292 -> 291 fights;
  - residents tried it 8 -> 9 times and ended 3 -> 4 fights, about one fight in 16 runs.
- **Deeds:** they move within noise either way.

## Pairs never held

In the candidate's 64 runs, 20 of 67 pairs were never held (`never.js`, `never.txt`):

- **Nine pairs whose legs are both held often, but never by one person at once:**
  - crimson_circuit
  - undying_fury
  - perfect_chrysalis
  - efficient_machine
  - critter_network
  - ringcraft
  - war_chest
  - the_long_con
  - living_armor
- **Four item pairs:** shattering_blow, impaling_scream, blood_iron and static_edge.
- **Seven tech pairs:**
  - tidecaller
  - wildreader
  - trailblazers_promise
  - stones_remember
  - smokehouse
  - green_highway
  - read_the_patch

  Every `tech:` leg reads 0. The counter is right: it reads `state.codex.techniques`, the store the game's own synergy check reads. These five techniques (tide_reading, plant_tracking, trail_blazing, ruin_reading, smoke_preserving) are taught only by a neighbouring fisher, forager or scavenger village's codex, through `studyVillageCodex`. None of the four panel policies studies a codex. **This is an opportunity gap in the bots, not a defect and not an unreachable pair** (agreed with the lead, 2026-12-25).

Leg held-days are counted per leg, not co-held. The follow-up observer needs a co-held count.

## Files

- `panel-summary.json.gz`: per run, the guards plus the observer's counts. Raw output is kept off the repo, in D:/owtmp/w13/pfc/panel.
- `readout.js`, `never.js`, `syn-count.js`, `mkcount.js` and `run.sh`: the tools as run. Their paths point at the machine they ran on.
