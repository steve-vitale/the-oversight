# sim-fragilefloor-b — evidence (fragile-village food-labor floor)

**Verdict: NO-GO killed-at-pilot, class
SUBSTRATE-INSUFFICIENT under the frozen prereg — the pilot
band contained zero control-fragile villages (control pantry
kcal/capita median d20–50 min 2,989, bar <1,000), so the
primary question was never staged. The floor mechanism fired
(132 floor picks, 52 desperate) on transient/late thin-store
dips in otherwise rich villages, and descriptively the
treatment leg was worse on guardrails (national 6v8, people
deaths 38v31) with forage objective-days down (457v511) —
perturbation, not a judged effect on fragile villages. No
confirm spend; gate stays opt-in; no flip.**
Prereg `sim-fragilefloor-b-prereg.md` committed `1f76ae4e5`
before treatment sims; lever+instruments `d8f4784c3`.
Band 241101–241108 pilot only (241109–116 unspent).
Organic defaults both legs, risk-aware, 150d win/loss-
truncated, sole variable FRAGILEFLOOR unset vs =1.
VM restart mid-pilot killed all three drivers (uptime 1m);
remaining seeds resumed per leg, no seed re-run, no
overwrite. Proof `scripts/test-fragilefloor-b.js` **28/28**
pre- and post-corpus; analyzer `--selftest` **11/11**;
equiv FRAGILEFLOOR=0 vs unset **8/8 identical** on outcome
fields + deaths + samples (byte-identical behavior proof).

## Lever as built (one file: src/js/villager-objectives.js)

Opt-in `FRAGILEFLOOR=1`, browser-safe typeof guard. Inputs
perception-only: believed pantry + believed headcount from
`objResourceBelief(vid)` (saw the bins / last-seen; unknown
fails closed; live pantry never read by the lever), plus own
goal/temperament/profile/hunger. Trigger believed
<1,500 kcal/capita (thin), <1,000 desperate (collapse
marker), <500 empty-ish; standdown automatic ≥1,500.
FORAGE candidate floor weight 2.8/3.8/4.6 bent by character
(feed +0.8, protect +0.4, survive +0.3; bold/restless/
intense +0.3, cautious/withdrawn −0.5, gentle −0.2;
homebody −0.7; hunger>50 +0.5; min 1.2), merged as
max(existing, floor), never duplicate. TRAPS +0.8 for
snare/pit knowers only. Floor-carried picks speak a
truthful thin-stores goalLine on the named departure line
(deterministic vid+day variant, zero extra RNG) and count
in `village.fragileFloorStats` (gate-on only). Departure
danger/heal/night/assignment gates unchanged. Proof covers:
unset/=0 no floor/no stats/no voice; desperate fires with
voice+stats; bend feed/bold > cautious/homebody; thin <
desperate weight; recovered standdown; unknown belief fails
closed against empty live pantry; stale belief trusted both
ways; traps knowledge gate; voice variants rotate.

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Substrate | control fragile ≥1 AND floorPicks ≥20 | fragile **0/8** (min pc20–50 2,989); floorPicks 132 | **FAIL** |
| Primary (fragile subset) | lost/subsistence ≤, trajectory ×1.10 or people < | no fragile subset exists | FAIL (unstaged) |
| Mechanism | forage+traps objective-days T ≥ C | **457 v 511** | FAIL |
| Guardrails | people ≤max(×1.10,+5); lost ≤+1; national/wins/sat/full/wave5 ≥−1; median ≥−5; filler ≤+3pp | people **38 v 31** (cap 36), national **6 v 8** (−2); lost 0=0, wins 8=8, sat 8=8, full 2v1, wave5-faced 4v3, median 92v90, filler +0.01pp | **FAIL** |
| Validity/equiv | residual 0, labels exact, equiv 8/8, proof green | clean; equiv 8/8 identical; 28/28 | pass |

Class is SUBSTRATE-INSUFFICIENT by the frozen ordering
(substrate checked first); mechanism and guardrail misses
are named descriptively, not re-scored as the verdict.

## Per-seed (control → treatment)

| Seed | pc20–50 C | pc20–80 C→T | people C→T | subs C→T | forage-days C→T | floor (desp) | scale C→T |
|---|---|---|---|---|---|---|---|
| 241101 | 4,884 | 3,198→2,950 | 12→11 | 2→0 | 57→92 | 28 (16) | national→regional |
| 241102 | 5,115 | 5,942→5,094 | 4→3 | 0→0 | 50→47 | 22 (3) | national=national |
| 241103 | 10,830 | 10,841→10,351 | 2→14 | 0→0 | 62→13 | 13 (1) | national=national |
| 241104 | 6,692 | 5,118→6,096 | 3→4 | 0→0 | 138→95 | 5 (0) | national=national |
| 241105 | 2,989 | 4,299→4,506 | 3→2 | 0→0 | 35→34 | 12 (0) | national=national |
| 241106 | 7,251 | 5,108→5,108 | 3→2 | 0→0 | 106→109 | 7 (0) | national=national |
| 241107 | 7,013 | 7,583→5,291 | 2→1 | 0→0 | 7→12 | 12 (0) | national→regional |
| 241108 | 7,403 | 6,560→6,560 | 2→1 | 0→0 | 56→55 | 33 (32) | national=national |

Floor pick days are mostly late/transient (241108: d79–94
desperate after a rich d20–80; 241101: d54–89), not the
early fragile-village cascade the marker described. The
people-deaths excess is one seed: 241103 treatment buried
14 (monster 9, wild 2) vs control 2, with forage-days
collapsing 62→13 — butterfly perturbation from changed
picks, not food labor displacing safety in any readable
way; its floor fired only 13×, 1 desperate, in the richest
village on the band.

## Wall numbers (pilot 8, organic defaults)

| | Control | Treatment |
|---|---|---|
| National / sat (full) / wins | 8 / 8 (1) / 8 | 6 / 8 (2) / 8 |
| Wave-4 / wave-5 unlock / wave-5 faced | 8 / 4 / 3 | 8 / 5 / 4 |
| Composite | 20 | 20 |
| Lost / median survival | 0/8, 90d | 0/8, 92d |
| People / total / player-flagged deaths | 31 / 704 / 17 | 38 / 697 / 17 |
| Filler share | 12.75% | 12.76% |

Ordinary villages won and sat 8/8 both legs; nobody was
fragile, nobody was lost. Convergence readout unchanged:
this band says nothing about fragile-village rescue.

## Sense-testing

Proof-fixture voice (named departure line carries the
reason): "I counted the bins this morning. We need more
coming in." / "Stores are thin. I'm not waiting for them to
empty." / "Thin stores and mouths to feed. Going while
there's strength for it." — variants rotate by person/day,
fire only on floor-carried picks, stand down when stores
recover. In-corpus departure lines are not captured by the
driver's sysSays recorder (0 hits either leg — recorder
limit, named honestly), so in-sim voice is verified by
proof + stats, not quoted from corpus. Labor shift as
staged does NOT read as a clean hunger response at village
scale: floor picks cluster late in rich villages and total
forage-days fell — the thermostat worry is not the failure
mode here; mistargeting (transient dips ≠ fragile villages)
is.

## Panel + telemetry

Balanced panel (§15) pilot attached
(`fragilefloor-b-panel.md`): decision `review_required`
(compare exit 2 as expected); national 1→0.75
(`regression_watch`), table win/entry/sitting 1=1, village
deaths/run 88→87.1 (`no_material_signal`), community loss
0=0. Panel and prereg bars agree in direction on national.
Telemetry vs scale-wall baseline, verbatim refusal:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
Baseline not rolled; no LOUD lines beyond the refusal.

## Metric review (§14)

The frozen fragile definition (control pc median d20–50
<1,000) is rare under current shipped defaults: 3/16
control in organicpool2, 0/8 here, min 2,989. A blind fresh
band is an inefficient way to stage this question — same
lesson as tradegiveup contact. Proposed FOR THE NEXT RUN
(never this one): a successor must declare in prereg,
before treatment, either (a) a fragile-verified band
selection (control-leg screen on a wider seed pool, then
paired treatment only on fragile seeds + matched controls),
or (b) a staged fragile fixture (thin stores + real village
composition, encounter-gear rule) — not another blind band.
Also: the 1,500 trigger fires on transient late dips in
rich villages (132 picks, zero fragile seeds); a successor
lever should require sustained thinness (e.g. believed
per-capita below threshold on multiple recent picks) or an
earlier-window gate, pre-registered. Objective-days census
is butterfly-noisy (241103) and should be a census, not a
mechanism bar, next time; floorPicks + pick-day distribution
is the cleaner mechanism read. Convergence: **parked** —
fragile-rescue question unjudged, substrate absent;
ordinary-play convergence unchanged (wins/sat 8/8 both
legs, national 6–8/8).

## Village assessment

Who thrived: everyone, mostly — control won/sat/national
8/8 with 31 people deaths; treatment won/sat 8/8, full
seats 2v1, wave-5 faced 4v3. Who died and why: treatment
241103's fourteen (monster/wild combat in a food-rich
village) are the band's body count; control 241101 buried
12 incl. starvation+thirst 2 — the only subsistence deaths
on the band, and treatment on that seed had none (floor
28 picks, forage-days 57→92) while slipping national→
regional. That single seed is the closest thing to the
intended story and it is n=1, not fragile by the frozen
definition. Blank remaining: fragile-village rescue,
unstaged. Blank filled: the floor mechanism exists,
perception-gated and voiced, equiv-clean, ready for a
properly staged successor.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — scale wall / fragile villages —
  sim-fragilefloor-b pilot 241101–108: **NO-GO
  SUBSTRATE-INSUFFICIENT killed-at-pilot**, zero
  control-fragile seeds (pc20–50 min 2,989 vs <1,000 bar);
  FRAGILEFLOOR opt-in floor fired 132 picks on transient/
  late dips, forage-days 457v511, national 6v8, people
  38v31 (241103 butterfly), wins/sat 8=8, equiv 8/8.
  Successor needs fragile-verified band selection or staged
  fixture declared in prereg + sustained-thinness trigger;
  do not blind re-roll. Gate stays opt-in.

## Files

Prereg `sim-fragilefloor-b-prereg.md` (`1f76ae4e5`); lever
`src/js/villager-objectives.js` + instruments
`scripts/fragilefloor-field-driver-b.js`,
`scripts/analyze-fragilefloor-b.js` (selftest 11/11),
`scripts/build-fragilefloor-b-panels.js`,
`scripts/test-fragilefloor-b.js` 28/28 (`d8f4784c3`);
corpora `perseed-fragilefloor-b-{before,after,equiv}/`
(24 files); `fragilefloor-b-pilot-analysis.json`; panel
`fragilefloor-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Confirm band 241109–116 unspent. No push/bump/merge/live —
coordinator lands.
