# Journey — social life r328 (Lane B, leg 5)

Run ID `journey2-social-20261205T2155Z`. Rotation-b read 5; writes 6
at closeout. Base `d9bc79218` (Lane A took r327 scale during
registration). Prior social r314: NO-GO M4 only + recap-tautology
wild re-check owed. Prereg: `journey-social-life-r328-prereg.md`
(+ pilot amendment).

## Verdict: NO-GO on F5W only — both r314 debts paid, zombie favor fixed

| Metric | Bar | Pilot | Confirmation | Verdict |
|---|---|---|---|---|
| RECAP-TAUT | 0 | 0 | 0 | GO (r314 corpus reads 15) |
| M4-SPLIT conv | ≤12 | 8 | 8 | GO (new classifier) |
| DOOR-DILUTION | 0 | 0/79 serves | 0/79 | GO |
| M12-NATIVE | max≤1, 0, exits≥1 | 1/0/123 | 1/0/123 | GO |
| TRAIL | distinct≥6, max≤4 | 14/1 | 14/1 | GO |
| F6 dry | 0 | 0 | 0 | GO |
| OUTING attempts | ≥4 | 65 | 19 | GO |
| F5W | ≥1 | 0 | 0 | NO-GO |

## Arm A — instrument debts (pre-panel, per r314 metric review)

M4 classifier gains settled-recap + press-result patterns; genuine
prose repeats still flag (proof 7/7, r250 split proof still 49/49).
New RECAP-TAUT tally validated on r314 corpus = 15 (matches pilot
count exactly), reads 0 on both r328 panels — the label-comparison
fix holds in the wild.

## Arm B — zombie favor: dead partner's promise released, favor never closed

Outing conversion pilot 7.7% was one favor: Thabo (45885) ambushed
d8 holding a promised forage_help; blocked-positioning 47/48 attempts
on that seed, d9–d54. Replay probe: `removeVillager` releases the
promise (`kept='released'`) but leaves `favor.state='promised'`;
checkPromises skips released promises, so nothing ever closes it.
Mantle handoff already reverts its favors (ledger.js) — removal and
`migrateDeadPromises` didn't. Fix: favor → 'moot' at both release
sites (betrayal.js, game.js), proof 6/6 red→green, gap-batch13
F-pin superseded (16/16). Confirmation: attempts 65→19, conversion
7.7%→**26.3%** (watch ≥25% GO), every other panel number identical —
the fix removed only zombie attempts, trajectories untouched.
Blocked-forage (9) is now the top outing blocker.

## F5W NO-GO stands

0 settled-favor servings; funnel settled-at-last-sight 0 in 8,005
dawns scanned. Seed-lifetime design still owed; not re-scored (§14).

## People check (356 transcripts, candidates read in full)

Hannah (45885): away-refusal honest ("no dawn meet while I'm out"),
recap ladder climbs As→circles without tautology, first-memory
exchange resolves with her own Seoul memory and a real goodbye.
Priya: water ask with motive and numbers, commit accepted, door
requirement plain. Conversational flags (8) are template-variant
families re-voicing one beat (braid-grass, patch-up vote, ambush/
murder matter) — people repeating a theme, not nonsense. Bonds:
104 villager-proposed, 31 accepted; confessions 9, 0 double-sittings;
funeral feasts mended 28 links across 14 funerals.

## Village assessment (plain words)

A harder panel than r314 — no village reached day 140. 45885 lost
at d54 with 5 alive, pantry empty, 8 fallen (Thabo's ambush d8 the
first). 45886 ended d90 with 2 alive (Boris, Sara trust 93) after
10 successions. 45887 healthiest: 7 alive at d90, trust 89–100,
Carlos carrying 5 abilities. 45888 lost at d119, nobody left, 16
fallen. Social fabric held throughout — 47 feasts, bonds 59–79 per
village at end — the wild and hunger did the killing, not isolation.

## Reachable / fun / winnable

Social content reachable and coherent; conversations resolve, plant,
or owe. Winnability: villages dying by d54–119 on this band is a
survival-pressure datapoint for other legs, not a social defect —
trust stayed high where people lived.

## Determinism / telemetry / proofs

Seed 45885 re-run identical modulo `ms`. Telemetry vs social.json:
LOUD bondProposed/confrontEvents "newly appeared" — baseline schema
lacks the keys (same class as r314 adoption), explained, baseline
NOT rolled. Proofs: r328 m4-recap 7/7, dead-partner 6/6, gap13
16/16, r314 set (3/15/5/13), r78 window 9/9 — all green.

## Metric review (next run)

- F5W seed-lifetime design is the standing debt; bar stays ≥1.
- Outing blocker now blocked-forage 9 > positioning 1 — forage-side
  attribution next social run.
- Resume stubs / invite follow-through: not tallied this run
  (carried filing from r297/r314).

## Infra

First registration timed out 300s (registry contention); detached
retry registered after ~11 min. Reap SKIP (registry lock). Safe-commit
index clobber struck twice, repaired via ls-tree pipe, diffs empty.
Gate: targeted proofs only (load); no check.js claim.
