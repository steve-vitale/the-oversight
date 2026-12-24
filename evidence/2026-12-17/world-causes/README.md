# Neighbours' fates and arrivals from causes, not rolls (2026-12-17)

Correction, 2026-12-24 (w5): "deaths in the run" (59.81 to 58.25) counts slain monsters, and says nothing about how many people died. It cannot be counted again: the probe saved only totals.

w8, round 7. The lead's request, from w5's dice census
(`evidence/2026-12-17/dice-census`), was: "convert these rolls in your lane ... Make
each one a modelled cause, with no new dice". Steve, 2026-12-17: "ver few
things in this should be 'dice3 driven".

## What changed

Each roll is now a leaky stock or a count of real things: it fills from causes,
fades, and the event happens when the stock reaches 1. Numbers live in
`src/data/migration.json`, apart from the feud raid in `roads.json`.

| roll (before) | now | commits |
|---|---|---|
| foreignCrisisTick: 1.5% a day for each village | `crisisPress` fills from real causes and clears below 0.4. The causes are: a live monster standing on the village's tile, weighted by wave (never a held place's holder, nor a den resting on its own ground); a raid suffered in the last 5 days; famine, or stores under a day a head, made worse by the lean season; and people lost. The crisis is named for its biggest cause. | c78dea30c, 6c7f1df4a, 5a5733abd |
| leader death, `deathP` (villageAgency) | `vaLeaderDeathCause` has three causes: famine long enough to starve the one who eats last (12 hungry days under this leader); a quarrel that festers (tension at or above 85 for 4 days); or a bold leader who goes out to a beast at the door (5 days into a monster crisis). The runner's line names the cause. | c78dea30c |
| havensTry (held places) | Fills from the bold of the people who would go and of the leader. It needs at least 2 who would go, and is stronger in famine. | c78dea30c |
| considerStrangers (a % roll and a type pick) | Word about Haven builds from its notability, and someone comes when it reaches 1. The visitor is a real person from a village that knows Haven. Villages take turns, and one whose people came within 7 days sends nobody. A village under pressure sends a fitting person for its errand: fleeing if it is in famine or crisis, a scout if it is building toward a raid. Otherwise the person who has not come yet comes as who they are: a dealer comes to trade when Haven has stores, anyone else comes curious. A road person comes only when no village knows Haven. | c78dea30c, 6c7f1df4a, 5a5733abd |
| hostile 3%, shady 20%, desperate 30% | These are now traits of the person and their village. Hostile means a hard temperament from a village at or below -40 opinion, or a scout from a village already raiding. Shady means a sharp temperament or a village at or below -20. Desperate means the village is in famine or has less than a day of food. | c78dea30c |
| hostileVisitorTick: 30% a day | A hostile visitor acts only when nobody is watching them and Haven has at most 2 able people at home. What they do follows from them: a desperate one steals, a reckless one attacks, anyone else threatens. The victim is the weakest person at home. | c78dea30c |
| followerCheck 12% | `followMind` fills by trust and temperament, and the follower joins at 1. | c78dea30c |
| npcInviteDecision roll | Deterministic: a person accepts when their own reasons reach 50 (`opts.roll` remains as a test seam). | c78dea30c |
| family arrival (0.4% a day for each relative) | Kin walk. Each day they cover (1 + Haven's notability/100) / (hops x 80) of the way, where hops is the number of regions between where they were scattered and Haven. They keep walking while Haven has no room and wait at the edge until it does. | c78dea30c, 5a5733abd |
| Haven villager leaving (low trust) | `leaveMind` fills by how far trust sits below the bar, and resets once trust reaches the bar. | c78dea30c |
| merge ask, fold offer | `mergeMind` fills faster for a humble village and slower for a proud one. `foldWord` fills by how giving the host is, and only while Haven is failing. | c78dea30c |
| commons raid (8% a day) | `raidMind` fills from tension above 70 and from the bold of the people and the leader. Torches are seen at 0.5, as a warning, and the raid comes at 1. A double watch turns it away. A fed band tramples the plots; a hungry one takes what it lacks. | c78dea30c |
| feud raid (weekly roll) | Each side's resolve fills by its share of the bold and is stronger in famine. A defender dies only when more came than stood. | c78dea30c |

Tests are in `scripts/godpath/test-world-causes.js` (44 checks). Round 7 appended 29 mutants to
mutants.json: 20 in e33fa321f, 2 in 6c7f1df4a and 7 in 5a5733abd. It also rewrote
3 whose code had moved. All of them are killed. The last run covered every
mutant checked by world-causes, raid-sources, finite-people and village-character,
and killed 49 of 49.

## Measurement

The driver is `D:/owtmp/w8/rev/causes-probe.js` (before) and `causes-probe2.js`
(after: the same counters, plus a daily trace of kin, room, word and village
state). Both run playloop for 90 days from Columbus, Ohio, on the same 16 world
seeds, 610001-610016; neither is a goal seed. The counters wrap Game functions;
the source is not changed.

- Before: agent/w8 at a05ac2b82, round 6 done and round 7 not started.
- After: agent/w8 at c9323d506.
- Raw per-seed output stays on D: (`D:/owtmp/w8/rev/cout`, tags `cbase` and `ctip4`).

### Per run, 16 seeds

| | before | after |
|---|---|---|
| neighbour crises started | 22.63 (all "monster", the roll) | 0.63 (hunger 0.31, grief 0.31) |
| village-days in crisis | 3.9% (old roll, 63001-63004) | 1.9% |
| village-days in famine | 5.0% (63001-63004) | 4.3% |
| leader deaths | 1.00 (roll) | 0.31 (famine 0.13, quarrel 0.19) |
| held places: haven tries / clears | 7.06 / 1.50 | 4.31 / 0.50 |
| visitors | 37.94 | 39.00 |
|   from a village / off the road | 0 / 37.94 | 38.50 / 0.50 |
|   curious / trader / fleeing / scout | 7.50 / 15.81 / 6.94 / 7.69 | 25.94 / 11.56 / 1.50 / 0 |
|   desperate / shady / dealer | 11.69 / 8.38 / 21.56 | 3.00 / 3.00 / 12.19 |
|   hostile / hostile acts | 1.19 / 0.19 | 0 / 0 |
| crimes (assault / theft / threat) | 0.38 / 0.44 / 0.44 | 0.44 / 0.44 / 0.44 |
| followers joined | 1.69 | 1.69 |
| invitations accepted / refused: lure | 30.00 / 27.63 | 19.63 / 23.63 |
|   party | 5.44 / 5.75 | 5.44 / 9.50 |
|   bond | 2.75 / 2.25 | 2.38 / 3.13 |
| kin arrived | 3.25 | 2.94 |
| Haven villagers who walked out (low trust) | 0.06 | 0 |
| merge asks / fold offers | 0.88 / 0.06 | 0.19 / 0 |
| commons raids (torch warnings first) | 4.19 (0) | 3.38 (3.81) |
| feud raids | 0 | 0 |
| deaths in the run | 59.81 | 58.25 |
| mean end day / runs ended early | 120.9 / 6 | 123.5 / 3 |
| Haven living at the end | 12.38 | 11.63 |
| neighbour villages alive at the end | 3.94 | 3.69 |

In the last two rows, "runs ended early" is the number of runs where the game ended
(Haven lost or the bearer dead) before the probe stopped. "End day" is the game day
when the probe stopped. The harness's 90 days are counted in steps of the
play loop, so the game day runs past 90.

### Calibration seeds 63001-63008 (not goal or panel seeds)

**Crisis share of village-days**

| setting | crisis share |
|---|---|
| old 1.5% roll (63001-63004) | 3.9% |
| reach 1, dens counted at their door | 68% |
| reach 1, dens on their own ground left out | 37% |
| reach 0, shipped | 5.0% |

With reach 1, a wanderer a tile away or a den beside a village kept the village
in crisis. A village in crisis refuses every aid call ("Our own door has teeth
in it"), so that would have shut off aid from neighbours.

**Kin arrivals a run, by hopDays**

These come from walk traces where nobody arrived; room feedback is ignored.

| hopDays | kin a run |
|---|---|
| 20 | 10.0 |
| 40 | 8.25 |
| 60 | 4.25 |
| 80 | 1.63 |
| 100 | 1.25 |

70 was shipped. Under the old roll, 2.0 kin came a run on 63001-63004 and 3.25
on the panel. A first stock at the old 0.4% a day brought 0.88 a run: everyone
reached 1 at the same late day, long after day 90. At hopDays 80 the panel's
traces predicted 1.50 a run, and the live run gave exactly that.

### Superseded "after" runs, kept in the summary

- `ctip` (c78dea30c + 6c7f1df4a). One village sent nearly every visitor
  (fleeing 35.6 of 39.8), because ranking every village by its most pressing
  reason let one hungry or beset village win every time. Dens kept villages in
  crisis. Kin fell to 0.88 a run.
- `ctip3` (5a5733abd at hopDays 80, 8 seeds). Kin came 1.5 a run against 3.75.

## Findings and open questions

- No hostile visitor came in the after runs. Hostility now needs a village at or
  below -40 opinion of Haven, or one already scouting for a raid, and no village
  in these runs thought worse of Haven than -20. Before, the 3% roll gave 1.19 a
  run. docs/OPEN-QUESTIONS.md asks Steve whether a hostile stranger should also
  come off the road.
- Neighbours' crises are rarer and now come from hunger and grief. No village
  had a beast stand on its own tile, and dens keep their own ground. Villages
  answer aid calls more often as a result.
- npcInviteDecision is a threshold at 50 (the person's own reasons). Lure
  acceptances fell from 30.0 to 19.6 a run: a 40% reason no longer sometimes
  says yes.
- Some rolls remain outside this list:
  - the hierarchy strike's dead, wounded and loot rolls;
  - the roads feud-sowing baseChance;
  - collectSystemFavor's 4%;
  - the commons tension creep `R() < 0.1`.
  They were not on the list. See the dice census.

## Gates

- Tests: world-causes 44/0; raid-sources 44/0; finite-people 48/0; and
  village-character 46/0. Old tests updated on purpose: finite-people runs its
  captive-leaving section with no kin on the roads, village-character sets
  kin walking instead of a chance; test-roads lets a feud's resolve build
  (a raid within two weeks) instead of forcing a weekly roll;
  test-consequence-report feeds the commons raiders instead of pinning
  Math.random; test-person-trust-20261108 is re-pinned (FORAGE 5 -> 3,
  EAT 19 -> 28 on seed 7). For that re-pin, a bisect by file on
  a05ac2b82 ends at villageAgency.js; details are in the test's header.
- Mutation: 49/49 killed (every mutant checked by those four tests).
- check-wired: comms, membership and villageAgency show 0 unwired. betrayal
  shows `recentTrauma`, which was already unwired before this work.
- `node scripts/check.js --quick` on the final tree: 475 passed and 4 failed.
  The 4 are the stale proofs (phone-frame-proof, measurement-proof-update,
  measurement-workflow) and w10's controller-census.
- validate-ontology passes. The census and offline assets were regenerated with
  no change.

## Goals eval (final tree, c9323d506)

Run: `node scripts/goals-eval.js --par 2`. It screened 11 goals on the 16 goal
seeds (136 runs) and confirmed on the 64 confirmation seeds (192 runs). It
exited 0 with no confirmed slip. Raw output is in `D:/owtmp/w8/goals-r7`.

Three goals, all for playloop, missed on the screen but were met in the
baseline:

- **food-solution-power:** spearman -0.24 on the screen, 0.28 on the
  confirmation seeds. That still misses, and so does the confirmation baseline,
  so it is not a slip.
- **skills-make-or-break:** met on the confirmation seeds (96.4% of
  resamples).
- **abilities-make-or-break:** met on the confirmation seeds (99.4% of
  resamples).

Three more goals miss on the screen, but the baseline misses them too:
abilities-used and selfishness-by-personality (both bots), and
food-solution-power (capable). Everything else is met.

An earlier screen on the stale round 6 tree (before the den fix) was stopped
and is superseded by this run.
