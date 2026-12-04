# sim-realarmor2-b — REALARMOR confirm: NO-GO, lever stays env-gated OFF

**Run:** fleshout-loop-b-20261204T2130Z, axis winnability-chain, arm
sim-realarmor2-b. **Verdict: NO-GO** against the frozen bars. The
mechanism does exactly what it promises — winnable flees **8 → 0**,
reduction spread over five seeds — and the villages pay for the
bravery: kills **8 → 6** (PRIMARY fails on its kills term),
villager+person deaths **+2.82/100d** against a +2.0 bar, lead
deaths **1 → 7** against a ≤ before+1 bar, villages lost
**7/16 → 12/16**. This replicates the pilot's cost shape at confirm
scale (pilot deaths +3.21/100d, community-loss regression signal).
**REALARMOR stays env-gated OFF by default; no default flip, no
game-code change in this arm.**
**Prereg:** `evidence/2026-12-04/sim-realarmor2-b-prereg.md`
(commit `8ab0ad3d1`, frozen before judged sims).
**Instruments:** `61e0cab7a` (copy-not-edit `-2` driver/analyzer/
panel builder/proof; analyzer selftest 25/25, proof 11/11, both
green before judged sims and proof re-run green after).
**Band:** 112941–112956, 16 seeds × 150d death-aware, competent
verbatim (sha `c9142f66…`, freshness grep clean — prereg §1).
**Substrate both legs:** `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1
TIERSTRIKE=1`; before REALARMOR unset, after `REALARMOR=1`. Each
leg one process, seeds in order, 0 instrument errors both legs.
Worker heartbeat succeeded (~25s) after the coordinator-start
timeout.

## 1. The lever, in plain words

When a party decides whether a fight is hopeless, it imagines its
armor is protection 4 — a flannel shirt — no matter what it wears.
The before leg shows the cost again, at its purest on 112948 day
151: Grace's party (lead armor 37, imagined taken 195 vs real 60)
ran from a wave-5 Network Note at **32 HP** with the lead at 50 HP.
Three more winnable flees were 15-round-cap exits by armored
parties winning their race (Congregation at 154 HP, armor 57;
Suburb at 214 HP, armor 50; Algorithm at 511 HP, armor 39).

REALARMOR=1 makes that one judgment use the armor each fighter
actually wears. On the after leg no party walked away from a
winnable race — zero winnable flees, fixed or old definition. But
every fought lead on the after leg wore armor 5–57 (median 36), so
the read only ever moves toward "stay", and staying is where the
bill arrives: parties that would have run now fight on, the lead
absorbs the difference, and seven leads died in the judged
population against one before. The race is party-pooled — it can
read "winning" for the party while the person at the front is
dying — and nothing in this lever protects that person.

## 2. Before / after — frozen bars

Population: fought expedition wave-4+ rows. Winnable = fixed
definition (race + not trick-leave + vTaken>0); old count alongside.

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 79 | 50 |
| Fought / evades | 39 / 40 | 26 / 24 |
| Kills / monster flees / party flees / lead deaths | 8 / 5 / 25 / 1 | 6 / 4 / 9 / 7 |
| **Winnable flees (fixed)** | **8** | **0** |
| Winnable flees (old definition) | 8 | 0 |
| Villager+person deaths | 200 / 2080d = 9.62/100d | 239 / 1921d = 12.44/100d |
| Wall: national / table / wins | 0/16 / null / 0/16 | 0/16 / null / 0/16 |
| Wave 4 / wave 5 reached | 16/16 / 6/16 | 16/16 / 9/16 |
| Median / max survival | 150d / 150d | 133d / 150d |
| Villages lost | 7/16 | 12/16 |

| Bar | Result |
| --- | --- |
| INSUFFICIENT floor (before winnableFixed ≥5) | PASS — 8, spread over 5 seeds (112945, 112948×4, 112950, 112951, 112953) |
| PRIMARY (winnable after ≤ before−2 ∧ kills after ≥ before) | **FAIL** — winnable 0 ≤ 6, but kills 6 < 8 |
| KILL-SPREAD (reduction ≥2 seeds ∨ after kills ≥2 seeds) | PASS — reduction seeds 112945/112948/112950/112951/112953 (5); after kill seeds 112942/112945/112950/112953 (4) |
| G-DEATHS (vp deaths/100d delta ≤ +2.0) | **FAIL — +2.82** (9.62 → 12.44) |
| G-LEAD (vDie after ≤ before+1) | **FAIL — 7 > 2** |
| G-COMMUNITY (panel communityLost 16/16, no regression_signal) | PASS as frozen — 0.4375 → 0.75, `regression_watch`, interval −0.125 to 0.6875 (see §5; raw villages lost 7 → 12) |
| W0 validity | PASS — 0 instrument errors; realArmor on/off rows and corpus flags match leg on all fought rows/files; TIERSTRIKE on all fought+files; partystart on all files; allyFromStart 39/39 and 26/26; 0 unclassified |

Trigger mix: before flees 22× T-HOPELESS-P4 + 3× T-ROUNDCAP (the
winnable eight split 5 hopeless / 3 roundcap; fixed = old, no
artifact rows this band); after flees 7× T-HOPELESS-P4 + 2×
T-FLOOR, none winnable — every after-leg flee was a race the party
was genuinely losing. Mechanism counters agree: everHopeless
31/39 fought rows before → 10/26 after, everWinning 7 → 16,
median rounds 5 → 6. The lever fires exactly as designed; the
verdict is about what the firing costs.

Death-cause shares (villager+person): before — the wild 46.0%,
monster 26.5%, contest 4.0%, ambush 3.5%, starvation 3.0%, wound
3.0%, arena 2.5%. After — the wild 33.5%, monster 28.5%, wound
6.3% (6 → 15 deaths), arena 4.2% (5 → 10), thirst 4.2% (1 → 10),
starvation 3.8% (6 → 9), ambush 3.3%. The wound/arena/thirst
rises are the downstream shape of wrecked expeditions and lost
villages, on fewer village-days.

## 3. Village assessment

Sixteen villages, paired histories, and the pairing is brutal:
only one village (112946) survived on both legs. Eight villages
that survived before were lost after (112942, 112943, 112944,
112948, 112949, 112951, 112952, 112956); three flipped the other
way (112945, 112947, 112955); four were lost on both. The two
geared showcase villages of the before leg collapsed: 112948
(standing 660, 14 fought, 4 winnable flees, 1 kill) was lost on
day 65 after, standing 135, one fought row; 112951 (standing 650,
5 kills) was lost on day 136 after with zero kills and **three
lead deaths**, two of them Eulogy fights where the lead stayed
10–11 rounds and took 1719 / 1930 damage while the monster still
had 452 / 390 HP. Three of the seven after-leg lead deaths are
Eulogy fights; before, Eulogy rows were flees, a kill, and a
monster flee — no lead deaths. Conversely 112945 (lost day 104
before) survived after at standing 625 with 2 kills, one of them
Mateo's 13-round Audit kill finished at 3 HP — the heroic version
of the same coin.

Honest reading: trajectory divergence is real (pool 79 → 50,
fought 39 → 26, wave-5 fought rows 4 → 0 even as wave-5 reach
rose 6/16 → 9/16 — unlocking is not facing), so no single paired
flip is proof. But the cost signal is now three-deep and
same-signed: pilot deaths +3.21 and community regression_signal
on 8 seeds; confirm deaths +2.82, lead deaths 1 → 7, villages
lost 7 → 12 on 16 fresh seeds. Braver parties do not make
villages live longer; they make leaders die in fights the pooled
race called winnable. Blank documented, not filled: the missing
piece is a leader-survival caution inside the stay decision (the
shape FLEEGUARD already encodes), which is a different lever and
a different arm — this arm does not build it and does not
re-judge REALARMOR paired with it.

## 4. Sense-testing

Transcripts read like people fighting, on both legs. Before: the
32 HP Network Note flee is the nonsensical beat a player would
flag — gear absorbing, tier strikes landing, then running — and
it is the bug this lever names. The roundcap flees read as a
different frustration: fifteen rounds of winning, then the cap
ends it. After: kills are coherent and consequential (Ruby's
party charges in together, gear absorbs 45, Eater dead in 5
rounds; Mateo finishes the Audit at 3 HP after 13 rounds — brave
to the edge of sense, and the log makes the risk legible). The
lead deaths are the sense-failure that matters now: Bernardo and
Boris stay against the Eulogy for 10–11 rounds while it is
plainly not dying, because the party-pooled race never called it
hopeless — a person watching would ask why nobody pulled the
lead out. Door-defense reports name who stood where, who is
hurt, who didn't come back — human. One static note: the day-25
AUDIENCE NOTES broadcast line is verbatim identical across seeds;
as a scripted show beat that is arguably intended, but it is the
one line that reads canned. Retained fight logs are head-20
lines, so flee/death moments themselves are read from branch
tags + race fields (the winflee2 recorder blank, still open).

## 5. Panel and telemetry

**Balanced panel** (`realarmor2-b-panel-before/after.json.gz`,
`realarmor2-b-panel.md`): 16 paired cases, decision
**review_required** (exit 2). Community loss 0.4375 → 0.75,
`regression_watch` (interval −0.125 to 0.6875) — passes the
frozen G-COMMUNITY bar (no `regression_signal`), flagged here as
the investigation note the prereg promised: the raw count behind
it is villages lost 7 → 12, and the pilot's same metric was a
`regression_signal` in the same direction. Village deaths/run
105.19 → 99.75 `no_material_signal` and /100d 85.19 → 85.52
`regression_watch` — panel villageDeaths counts every recorded
death including monsters, a different definition from the
villager+person guardrail, so it does not contradict G-DEATHS.
National/wins 0 both legs; table not_observed; survival60
0.875 → 1. Panel is instrument, not judge — the verdict was
already NO-GO on PRIMARY + G-DEATHS + G-LEAD.

**Telemetry** vs scale-wall baseline refused the input, exit 2:
"all 16 --current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Known recorder-row refusal;
reported as-is, not forced, baseline not rolled.

## 6. Metric review (mandatory)

- **The floor and the new spread term did their jobs.** Before
  winnableFixed 8 across 5 seeds (pilot: 2, one seed); reduction
  on 5 seeds, after kills on 4 seeds. This verdict is not a
  one-village artifact in either direction — the tierrejudge §7
  concern is answered for this lever.
- **PRIMARY's kills term is trajectory-sensitive** (before kills
  8, five of them one village, 112951; after kills broader but
  fewer, 6 on 4 seeds). A future paired-caution arm could
  pre-register a kills non-inferiority margin or kill rate
  instead of a raw count floor. Proposed for that prereg, not
  applied here (§14): the guardrails fail wide and independently,
  so this NO-GO is not a bar artifact.
- **G-COMMUNITY as frozen (no regression_signal) passed a
  7 → 12 villages-lost move** because the paired interval crosses
  zero at n=16. Pilot signal + confirm watch, same direction, is
  stronger cumulative evidence than either alone. Next prereg
  touching community loss should consider judging the paired
  lost-count delta directly, or treating regression_watch as a
  fail when a prior band already signaled. Proposed, not applied.
- **G-DEATHS replicated**: +3.21 (pilot, 8 seeds) → +2.82
  (confirm, 16 fresh seeds). The +2.0 bar was not tight-noise;
  it was measuring a real cost. G-LEAD, new at confirm scale,
  is the sharpest single number in the arm (1 → 7).
- **Kill taxonomy (§14a): CONCEPT-DEAD as a standalone
  enablement.** Mechanism staged and proven (proof flips, audit
  fields, winnable flees 8 → 0 with spread); the metric was fair
  and the pool sufficient; the concept — braver parties via
  honest armor alone — failed on its merits across two bands.
  Do not retry REALARMOR alone on another band. A
  leader-survival caution paired with it is a new mechanism and
  would be a new arm with its own prereg, not a re-score of
  this one.

## 7. Convergence

**Parked — standalone enablement killed at confirm.** The P4
misread is real and the fix mechanism is proven; what is now
also proven, twice, is that honest armor alone gets leaders and
villages killed. The flag stays env-gated OFF. Next blank, if
the coordinator wants it: a leader-survival caution inside the
stay decision (party-pooled race must not mask a dying lead;
Eulogy fights are the sharpest case), judged as its own lever —
possibly with REALARMOR as substrate, pre-registered there.
Scale wall unmoved: national 0/16, table null, wins 0/16 both
legs; wave-5 reach rose but no wave-5 expedition fight was
fought on the after leg.

## Files

- Prereg `evidence/2026-12-04/sim-realarmor2-b-prereg.md`
  (`8ab0ad3d1`)
- Instruments `61e0cab7a`: `scripts/realarmor2-field-driver-b.js`,
  `scripts/analyze-realarmor2-b.js` (selftest 25/25),
  `scripts/build-realarmor2-b-panels.js`,
  `scripts/test-realarmor2-b.js` (proof 11/11 before and after
  judged sims)
- Corpora `evidence/2026-12-04/perseed-realarmor2-b-before/` (16),
  `perseed-realarmor2-b-after/` (16)
- Analyses `realarmor2-b-before-analysis.json`,
  `realarmor2-b-after-analysis.json`, `realarmor2-b-compare.json`
  (verdict NO-GO; PRIMARY, G-DEATHS, G-LEAD named)
- Panel `realarmor2-b-panel-before.json.gz`,
  `realarmor2-b-panel-after.json.gz`, `realarmor2-b-panel.json`,
  `realarmor2-b-panel.md` (review_required)
- No game-code change; no default flip; no [needs-eyes].
  Coordinator merges; no push/bump by this worker. Safe-commit
  index clobber struck after both prior commits and was repaired
  per AGENTS.md (hash-verified, status/diff clean to completion).
