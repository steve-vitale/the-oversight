# journey-scale r313 — RUN NOTE (lane A, leg 3 SCALE)

**Run id:** `playtest-loop-20261205T0923Z`. Scheduled Sat 2026-12-05
02:45 CST; coordinator started 09:23Z.
**Rotation read 3 → leg 3 SCALE.** Rotation 3→0 at closeout with read-back.
**Base:** local master `05764e0fd`. Registration ~6.5 min under sibling
load; VM restarted during the wait (tree/registry/lock intact); tree clean
at base, heartbeat loop setsid 600s. Reap skipped at pre-flight (registry
lock held).
**Seeds:** FRESH 106451–106458 (probe 106461 reserved, not run). Policy
r244–r251 control verbatim, DAYCAP 140, death-aware stop.
**Scripts:** cloned from r308 (driver/analyzer/proof; leftover r308 refs
are clone-lineage history only).
**Proof before panel: 190/190. Pilot exit 0** (106451–106453, teleOnly 0,
booksClose). **Panel exit 0** (106454–106458). **Analyzer exit 0.**
Corpus + logs (not committed) in goal
`hidden_files/evidence/2026-12-05/journey-scale-r313-*`.

## Q1 — PLAYTEST VERDICT: QUIET (by the frozen bar, incl. the new leg)

National **0/8** — first zero in the scale sequence (priors 2,2,1,1,1,2),
table offered **8/8**, full seat priced **0/8** (the r308 metric-review
leg, named in the bar this run, did not fire), wave-4 **144 fights / 33
kills** (r308 150/17 — conversion doubled), wave-5 faced **3/8 scholar**
(field fights on 2 more seeds; **2 wave-5 field kills**, both
finale_crew: 106455 d99 at 1/700, 106456 d133 at 17/700 — chipping now
finishes), stall **2/8 seeds (70d, all not-ready per-day split)**,
survival **7/8**. Interesting bar (≥3/8 national OR ≥1/8 full priced OR
new blocker OR defect) not met on counts; the closer defect below is
fixed, not scored as interesting by omission. QUIET stands — but the
shape moved: villages fight better and form links later.

**Blocker taxonomy:** FORMATION-LATE 4 (106451 3rd link d128, 106453
d140, 106456 d120, 106458 d128 — formed, never seasoned in time),
FORMATION-FEW 3 (106452, 106455, 106457 — LEAD 2/3 ever formed),
COLLAPSE 1 (106454 over d132, pop 2, 15 deaths, 10 to the wild).
Every seed ends LEAD 2/3 seasoned: the third seasoned link is the whole
wall this band. Second link 8/8 (d17–33), formed 33, max simultaneous 6.

**Descriptive reads:** tribute delivered 2/8 (106452 d112 after 19
veterans-short attempts, 106455 d101), ready-unpayable 1/8, never-ready
5/8. Muster called 4, slain 2 titans, both on march-completed fights;
refused 87. Winplan departures 215 (r308 179), trios 0 (15th scale run
running; 18th straight across legs), departname GO 0/215, partyFights
832. Guns 1. Subcap raises seen 236, answered 15, skipped 193.
Starvation deaths 1. Lived-days mean 140.0 (+13.8% vs control 123,
inside guardrail).

**The near-miss villages, plain words:** 106456 fought everything —
46 wave-4 fights, 10 kills, 20 wave-5 fights, a finale_crew kill — and
still ended regional because its third LEAD link formed d120 at trust
49 and never seasoned. 106451 ends with 9 alive, tribute never ready,
third link d128. Nobody was close to national; everybody was one
seasoned link away. Formation timing, not combat, is the binding
constraint on this band.

## Q3 — GUARDS: ALL GO/HOLD

Vetbar 0 disagreements; lived-days +13.8% inside ±25%; lesser priced
8/8; spoken-raise GO (39 talks, 13 properly answered, 0
not-offered-spoken); trap-line HOLD; betrayal-sibling HOLD; nod-loop
HOLD (worst 3×). Wave-4 fights 144, kills 33 — ratio watch improves.

## Q4 — PEOPLE CHECK (delegate read all 24 transcripts + 39 raise talks)

**Double goodbye 0/63 — r308 arbitration holds.** But the one closer
that remains is chosen blind: **contradictory deferral after acceptance
6/13** ("Oh — okay. Later, then." after the proposal was carried;
Nathan 106453-8 worst), **orphaned second beats 13/39** (trap-line
invites, unsettled-violence grievances ×5, haul asks — down from r308
8/12 but still a third), **NV flat spot pervasive**: nod-as-assertion
10/10 sittings, first-contact reset 9/10 (convoCount up to 22),
closing pool 6/10 same gesture, **5/5 NV raise talks close in fluent
quoted English**. Secret dropped into a farewell (Yara 106458-2: "At
night I cry quietly so no one hears." → "Sure. I'll be around.").
Away-commit plants no date 3/3. Goal-thread aphorism loops (Deirdre
"just include me" eight ways, no way to include her). Best: Lucas
106454-day90 grief with a specific answerable want; Elijah 106455-day90
sleep-in-shifts; Dmitri 106453-5 dream answered in kind. Verdict: PASS
with nits — and the nits are one mechanism (the blind closer).

## Q5 — CENSUS, PLAIN WORDS

47 people living at leg end across 8 villages, 81 deaths. Healthy end:
106451 (9 alive), 106455 (8 alive, tribute delivered, wave-5 kill).
Emptying: 106454 (2 alive, over). Nobody won; nobody was offered the
full seat; every village was offered the lesser seat and the policy
held for more.

## Reachable / fun / winnable

- **Reachable:** national 0/8, full seat priced 0/8, lesser priced 8/8.
  Wave-5 faced 3/8, killed 2 (field). The table approach stalls one
  seasoned link short, band-wide.
- **Fun:** combat stories are real now (finale_crew chipped 700→1 over
  days, then finished); diplomacy is a waiting room — third links form
  d120–140 and the horizon eats them.
- **Winnable:** not this band. Binding constraint is third-link
  formation/seasoning timing, ahead of wave-5 finishing (which finally
  happened, twice, in the field).

## The one blank — FIXED: closer arbitration (language + outcome)

endConvo chose its one closer blind. The NV wrapper swapped only the
returned transcript copy's last entry for a gesture; the engine
transcript (the dialogue record convoUI renders) kept the fluent
English leftexit — 5/5 NV raise talks. And the 'left' leftexit pool
never asked how the sitting went, so accepted proposals closed with
"Later, then." (6/13). Fix (`src/js/conversation.js`, base endConvo,
beside r308's one-goodbye): capture wasNonverbal + accepted-proposal
(from the sitting's own transcript) before the thread reset; NV
sittings close with the gesture exit in the engine transcript itself
(English want-close/coherence suppressed); accepted sittings draw from
an acknowledgment pool, never deferral. Proof
`scripts/test-journey-scale-r313-closerarbitration-20261205.js`: RED
3/5 staged endings wrong (NV fluent English; deferrals 2/6 accepted),
GREEN 5/5 after. Regressions green: r308 onegoodbye 3/3,
goodbye-grammar 2/2, r304 secretowns 8/8, r300 griefinvite 6/6,
convo-exit-secret-gate, nvwinddown ×2, r306 grief-goodbye 6/6.
[needs-eyes] — dialogue feel change.

Documented, not fixed: orphaned second beats 13/39 (answer-turn
arbitration is a lever-round candidate), NV nod-as-assertion +
first-contact reset, secret-into-farewell, away-commit dateless,
goal-thread aphorism loops, formation-late timing (balance read, one
fresh band — not tuned here).

## Metric review

- Q1 bar with full-priced leg worked as intended: 0/8 priced scored
  honestly, not QUIET-by-omission. National 0/8 is below the prior
  range (1–2) — one band, fresh seeds; if next scale band also reads
  0, formation-late timing becomes the named question, not noise.
- Wave-5 kills: 2 field kills after a sequence of zeros. Track
  field-kill conversion; scholar-faced 3/8.
- Wave-4 kills 33 on 144 fights vs r308 17/150: conversion watch
  improves; fights volume stable.
- Double-goodbye watch retired (0/63 after 0/116); closer-fit
  (language/outcome) replaces it.
- Stall 70d not-ready: veteran count, unchanged.

## Telemetry

1 LOUD: `maxGameDay 468 -> 1120` — known sum artifact (1120 =
lived-days total). fightsTotal/fightsByWave.4 within tolerance.
Explained, not a same-run bug. Baseline NOT rolled.

## Gate / closeout

No full gate — one dialogue-closer change with proof + 8 regression
suites green. Merge/rotation/release/lock records are in the
2026-12-05 memory log and final report. Merged locally, pending ship.
No push, no bump, no live verification.
