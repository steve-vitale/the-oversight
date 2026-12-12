# Journey — social life r345 (Lane B, leg 5)

Run ID `journey2-social-20261211T2355Z`. Rotation-b read 5; coordinator
closeout writes 6. Base ff to `578106ea5` at register (branch created
at ship bump 50c8b4067; bondflip-b default-ON + establishment r345
landed under it). Prereg `journey-social-life-r345-prereg.md` committed
ca88830d1 before pilot. Pilot 45911–45914, confirm 45915–45918 fresh,
ordinary villages, DAYCAP 140 (all ended d90–92 at the table).

## Verdict: GO every binding bar both panels — resume mismatch fixed

| Metric | Bar | Pilot | Confirm | Verdict |
|---|---|---|---|---|
| RECAP-TAUT | 0 | 0 | 0 | GO |
| M4-SPLIT conv | ≤12 | 5 | 3 | GO |
| DOOR-DILUTION | 0 sittings | 0 (serves 62) | 0 (serves 48) | GO, judgeable |
| M12-NATIVE | max≤1, 0, exits≥1 | 1/0/132 | 1/0/183 | GO |
| TRAIL | distinct≥6, max≤4 | 31/2 | 41/2 | GO |
| F6 dry | 0 | 0 | 0 | GO |
| OUTING attempts | ≥4 | 87 | 61 | GO |
| BLOCKED-FORAGE other | 0 | 0/50 | 0/9 | GO |
| F5W | ≥1 | 2 (V3) | 2 (V1+V2) | GO |
| RESUME-MISMATCH | confirm 0 | 3/69 (4.3%) | **0/67** | GO after fix |

Watch: outing conversion 18.4% pilot (miss) → 31.1% confirm (≥25%
met); resume stubs 69→67, invite lines 8→9; bonds proposed 88→77
(all villager-initiated); confessions double-sittings 0 both.

## Q2 blank filled: settled line quoted as unfinished memory — FIXED

Pilot reproduced the r337 nit 3×: foraging-help label quoting "Never
mind the food I needed…", plant-lesson label quoting "Never mind the
pantry run…", debt label quoting "You came through on the food…".
Root cause: favors settle AT the sitting opener; that line is noted
as a beat on the want thread and planted as the thread snippet, while
the resume label re-derives to the current favor. The r262 quote-kind
guard compares plant vs resume labels, never the snippet's subject.
Fix (679cc543f, [needs-eyes]): `convoSnippetIsRealBeat` rejects
settled-favor shapes — plant walks back to substance or plants
nothing, pre-fix quotes drop at resume. Proof
`test-journey-social-life-r345-resume-settled-quote-20261211.js`
red 9 fail → green 15/15 (observable opener text; control real
snippet still quoted). Confirm: settledQuotes 0/67 resumes.
Existing r268/r314/r328/r297 social proofs re-run green.

## Q3 DOOR-DILUTION: serves were never 0 — analyzer regex was blind

The r328 pool regex matched only them/partner door variants; the
first-person pool ("Move next to me, on the same side of the Haven
door…", "Get to my side…") served 62 pilot / 48 confirm, dilution
sittings 0 both. Analyzer pool fixed; r337 corpus retroactively
serves 54, dilution 0. Three panels of "insufficient-data" were
instrument blindness, not absence. Bar is judgeable and GO.

## Q4 outing: conversion crossed 25% on confirm; blockers swapped

Pilot 16/87 kept, blocked-forage 50 (travel-did-not-arrive 28 —
new dominant sub-reason; nothing-came 15), positioning only 7.
Confirm 19/61 kept (31.1%), blocked-positioning 25/61 (41%, top
blocker again), blocked-forage 9. Conversion watch is panel-volatile;
positioning remains the lever when forage travel works.

## People check (393 pilot / 369 confirm transcripts)

Longest confirm sitting (45915 d46, Gabriela): talk request →
counting days/meals → regrets (Caracas mornings) → recap escalates
honestly to "going in circles" exit → earned settled close. Settled-
opener sitting (45911 d24, Benoit): "Never mind the food…" → re-ask
serves F5W V3 → identity confession (Marseille, not Denver) same
sitting. Nits: driver pressed investigate-bribery 8× in longest
pilot sitting (policy loop; NPC answers stayed varied, trail went
cold honestly); invite lines repeat the stores/treeline template
verbatim across villagers (8–9/panel, watch); 45918 ends with three
trust-0 villagers (Sofia/Greta/Jorge — never warmed; census nit).

## Village assessment (plain words) + convergence context (ordinary)

Every village reached the table d90–92 (tableDone 8/8) — a different
world from r337 (d81–99, no table). National live 3/4 pilot
(d58/62/62) and 3/4 confirm (d58/58/71); the two non-national
villages still sat (45912 alive 10, 45916 alive 2, 14 fallen).
Alive at end 8/10/8/11 pilot, 4/2/11/7 confirm; fallen 1–14, mostly
the wild. Trust high where people lived (ranges mostly 47–100).
Bonds at end 65–89 per village. Social fabric held; tableDone is
not a full-seat claim — seat grade not read by this driver.
Ordinary context only; not comparable to shaped bands or r344's
endgame-policy panel (national 5/8, full 1/8) beyond direction.

## Reachable / fun / winnable

Social content reachable and coherent; conversations resolve, plant,
or owe. Settled-favor re-ask serves in the wild both panels (Arm D
probe 2+2). Villages now routinely survive to a sitting — winnability
pressure has moved to seat grade / national depth, other legs' read.

## Determinism / telemetry / gate

Seed 45915 re-run identical modulo `ms`. Telemetry vs social.json:
LOUD lines are the known schema mismatch (baseline l3.* keys absent
from this driver's JSON; r314/r328/r337 class), explained, baseline
NOT rolled. check.js --quick: see run report (gate result recorded
there; log /tmp/r345-checkquick.log at run time).

## Metric review (next run)

- RESUME-MISMATCH bar held post-fix; keep as binding 0 (cheap,
  classifier native). Same-kind settled quotes also 0 — the fix
  removes the class, not just mismatches.
- DOOR-DILUTION now judgeable (serves 48–62): keep binding 0;
  retire the insufficient-data framing.
- Outing conversion watch: keep ≥25%; add travel-did-not-arrive
  share watch (28 pilot vs 0 confirm — volatile, name it).
- Invite-template verbatim repeats across villagers: new watch.
- Dawn F5-REASK retired this run per r337 review; Arm D + F5-ALL
  carry the settled-favor read (neverMind 12→6, cameThrough 14→15).

## Infra

Register timed out twice (300s, 900s) behind sibling checkouts
holding the registry flock (establishment, then sim-endfiller-b);
partial trees cleaned (mine only), third attempt 3600s succeeded.
Main index clobbered by sibling safe-commit at pre-flight
(coordinator) — untouched; merge only on completed-clean main
status, else branch held. Safe-commit index clobber struck both
commits here, repaired via ls-tree -r pipe, diff empty. hbloop 9-min.
