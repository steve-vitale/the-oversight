# Journey landing r348 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `oversight-playtest-loop-20261212T0343Z`, scheduled Fri
2026-12-11 21:45 CST. Lane A leg 0. Base master `8ed70fe6b`.
Stale-lock recovery by coordinator (prior 0243Z landing run
died in registration). Rotation read `0`. Prereg + driver +
analyzers committed first (`bb032f9c5`).

Plainly, per Steve Dec 8/9: this landing band does not show
convergence and is not reported as doing so. The ordinary
national/full-seat picture from later legs is unchanged by
this leg.

## Pre-flight / incidents
- Seed band changed before play, disclosed in prereg:
  assigned 201101–201110 was taken by sibling sim-rolefit-b
  (prereg + corpus on master) before this worker played;
  played **202101–202110**, re-verified fresh (whole-token
  rg over evidence/**/*.md, no hits).
- Registration took ~20 min under registry flock contention
  (03:51–04:11Z); reaper skipped on held registry lock.
  Register branched at `0dd36645c`; fast-forwarded to master
  `8ed70fe6b` in the worktree before any work.
- Safe-commit index clobber on the prereg commit (4 files
  staged-deleted + 1 MM) — repaired via `git ls-tree -r HEAD
  -- <paths> | git update-index --add --index-info`, hashes
  verified worktree=HEAD, status + diff clean.
- Heartbeat loop running from registration; heartbeat writes
  repeatedly blocked >120s by sibling registration flock
  (sim-rolevacancy-b) from ~04:11Z — registry heartbeat may
  read stale while the run is live. Lock held throughout.

## Prereg summary
`evidence/2026-12-12/journey-landing-r348-prereg.md`. Seeds
202101–202110, DAYS=28, competent verbatim, driver
`scripts/journey-landing-r348-20261212.js` (r344 verbatim
except header/seeds/OUTDIR landing-r348-after + favor-state
logging), FAVOR_ACCEPT default ON, WALK_ACCEPT off,
SECRET_PROBE default ON, no env levers beyond DAYS/SEEDS.

**Questions:** (1) Q1 GO re-check fresh band; (2) commit-offer
REVISED denominator (r344 metric-review proposal adopted
frozen: exclude R53/R55 probe sittings + settled-favor
sittings by favor state at sitting start; ≤15% bar unchanged;
old denominator reported alongside; established/unestablished
split); (3) confession outcome binding carried (supply 0 =
NO-OPPORTUNITY); (4) NV bars carried with classification;
(5) closers (double-goodbye 0, smiling-on-grief 0;
finished-farewell descriptive, Steve-call); (6) carried
watches.

**Pilot:** 202101–202103 exit 0, System d8/d8/d8, all alive.
Gate passes; full panel ran (202104–202110).

## Panel
Exit 0, 10 seeds, 137 files in `hidden_files/evidence/
2026-12-12/landing-r348-after/` (117 transcripts, 10 census,
10 system). Analyzers 15/15 exit 0, 1870 lines. FATAL 0.

| seed | spawn | systemDay | over | deaths (villager+scholar) | pantry/person |
|---|---|---|---|---|---|
| 202101 | Heinrich | 8 | no | 1 (Madison, ambush d7) | 4,187 |
| 202102 | Jaxon | 8 | no | 0 | 3,763 |
| 202103 | DeShawn | 8 | no | 0 | 2,226 |
| 202104 | Seamus | 8 | no | 0 | 5,104 |
| 202105 | Linh | 8 | no | 0 | 6,256 |
| 202106 | Kathleen | 8 | no | 0 | 6,875 |
| 202107 | Brayden | 8 | no | 0 | 4,936 |
| 202108 | Owen→Maria→Jian | 8 | no | 2 (both scholars, the wild d13) | 5,730 |
| 202109 | Rowan→Carlos | 8 | no | 3 (Pavel Glow Stag d16; Rowan+Trine stranger d18) | 556 |
| 202110 | Anna→Vincent | 8 | no | 1 (Anna, stranger d17) | 3,199 |

10/10 villages alive at horizon. Deaths 7 total (r344: 9):
scholar deaths **4** (Owen, Maria, Rowan, Anna), non-scholar
villager deaths 3 (Madison ambush, Pavel monster, Trine
stranger). Nobody starved. Contests fired 18, ended 17, open
at horizon 1 (Alibi Chain, 202105, fired d28 — horizon edge,
no participants). Monster kills 446 (r344: 436). Fights 24
(r344: 23), stuck 0, pocket 0, sealed 0. Population fell
12→9/10 on 202101/202107/202110 with two roster departures
each not accounted by deaths in the census extract
(d12/d12/d14) — documented, mechanism not located this run.

**M-PR1: 0** (18 fired / 17 ended / 1 open at horizon edge,
no participant death joined). **M-PR2: 0** (453 autopsies,
85 LEDGER, 1 null outcome — monster death d28 joined to the
still-open Alibi Chain; neither participant death nor ended
contest, out of scope, same shape as r344).

## Q1 adjudication — NOT GO: scholar-death watch breaches; confession NO-OPPORTUNITY; double-goodbye FAIL
- Alive 10/10. System 10/10 by d8 (earlier than r344's d8–9).
- Fights 24, stuck 0. Zero-DMG refused-turns PASS 0
  (zeroDmg 8/24, B-shape 2, bShapeWithRefusals 0).
- Practice PASS — 10/10 moved, 41 cells d1→d14, 81 d1→d28,
  skill0→pos 57, 2816 reps. Hunt practice 20 reps, max 4,
  9 villagers >0 (r344: 2 reps/2 villagers — hunt practice
  finally moving, descriptive).
- D1/D2/D3/HEED/HEED-V all 0. Warned-but-unresolved 0
  (warn_you sittings 4).
- **Resolved scholar deaths 4 > stay-green bar ≤2 — WATCH
  BREACHES.** All four resolved (mantle latencies 0,2,2,1;
  latency bar ≤2 holds, unresolved 0). Causes: the wild ×2
  same day (202108 d13, Owen then successor Maria), a
  stranger ×2 (Rowan 202109 d18, Anna 202110 d17). No
  starvation, no contest deaths. Per §14 the breach is
  reported as a breach; Q1 is not GO this band.
- R66: **HUNGRY** (slideSeeds 1, bandSeeds 3,
  starvationDeaths 0) — r344 was NOT-HUNGRY. Horizon hungry
  by pantry/person: 202109 alone is thin (556); the slide is
  scholar-kcal, not pantry collapse. Descriptive per prereg.
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING
  CHAIN-COMPLETES-FAR (46 favors, 6 kept, 16 broken, 24
  open), R68 PARTY GO (offered 10, spoken 10, accepted 2),
  NOD-LOOP 0 (NV sittings 6 deliberate), R67 LABELING-GO
  16/16, R85 kcal RESCUE-GO 9/9 (water UNTESTED), R88
  EAT-GO / DOORSTEP-GO (triggered 1), WD GATE-A/B GO,
  plenty-voice 26–54/seed, winplan holders 37 d14 / 37 d28,
  partyTrios 0.

## Q2 — commit-offer revised denominator: PASS 0.0%
- **Revised: denom 10, neverOffered 0, residual 0.0% ≤ 15%
  — BINDING BAR PASSES.** Established 0/10, unestablished
  0/0 (no unestablished live-ask sittings survived the
  exclusions). Probe excluded 3, settled-by-state excluded 3.
- Old denominator alongside: sittings 16, offered 12, picked
  12, promised 8, statedAfterPick 4, neverOffered 1, settled
  3 — old residual 6.3%, also under the bar this band (r344:
  16.7%). The one old-denominator never-offered sitting is
  the 202107 d7 probe sitting.
- Favor-state logging worked as designed: settled sittings
  read start=moot/thanked directly (202107 d8, 202108 d13,
  202110 d10 probe+moot). One excluded sitting (202108 d15,
  favorStart=thanked) actually offered and promised commit —
  exclusion is conservative, disclosed. Away-guard refusals
  are the statedAfterPick 4 (all honest, remedy offered).

## Q3 — confessions: supply 0 — NO-OPPORTUNITY
People check (delegated full read, report
`hidden_files/evidence/2026-12-12/journey-landing-r348-
peoplecheck.md`): 202109+202105 in full, all
confession/NV/closer/grief/away/party sittings, 117
transcripts.

- **Supply 0/117** (series 3→7→0→2→3→0). No `[secret:*]`
  anywhere. **Menu-derailed 0/0, outcome-derailed 0/0 —
  bars untested, not passed. Verdict NO-OPPORTUNITY.**
- Adjacent: Amy 202105 d8 confront-reveal ("I wasn't a truck
  driver. I was a Mortician…") got no answer menu, buried by
  naming debate (r344 confront-reveals: 0). Juan 202106 d8
  quotes a prior confession; `[alive:memory:confession]`
  offered in 8 sittings, picked 0. The memory of confessions
  outlives their supply.

## Q4 — NV: literal bars PASS 0/6; interpreter auto-translates
- 6 commNone day-2 sits (202102 Russian, 202103 Hindi,
  202106 Twi, 202107 Norwegian, 202108 Portuguese, 202110
  Russian).
- **Fluent staged-beat English 0/6** (no staged beat drawn —
  unstressed again). **English party menu 0/6. English
  betrayal invite/case menu 0/6.**
- **No fluent return:** none of the six sits again; r344's
  Ines shape absent.
- **New descriptive leak: interpreter auto-translate 1/6**
  (202107: Vetle translates every line though `[nv:translate]`
  was offered and never picked; r344 0/6, no interpreter).
  Mechanism located: `renderForeign` translates whenever
  `c.interpreter` is set, and the menu builder sets it from
  mere presence — the pick only adds a questions line +
  gratitude. Whether presence alone should bridge is a
  design-surface call (betrayal/party gates also read
  presence as bridged); documented, not unilaterally changed.
- Double-gesture goodbye 6/6, triple 0.

## Q5 — closers: double-goodbye FAIL 1/15, fourth band
- **Unambiguous double-goodbye 1/15 verbal winddown
  sittings — BAR FAILS** (Somchai 202106 d11: "Gotta run.
  Literally. Bye!" → naming → "Good — that question,
  settled…" → "This was good."). Finished-farewell family,
  fourth consecutive band, Steve-call — adjudicated FAIL,
  not redesigned here.
- **Smiling/warm closer on live/owed grief: 0 clear, 0
  borderline** (5 smiling closers total, none on mourning).
  Winddown-commit buried answers 0 (9/9 `[more]` answers
  delivered).
- Finished-farewell descriptive: 4 clear + 7 borderline / 15.

## Q6 — people check: grief speaks, ambush line regresses
Best: Colton 202109 d17 (mourning depth 7, "I count portions
out loud before eating for Pavel, now."). Worst: Somchai
202106 d11 (compare-maps ×3, deflected question, double
goodbye, fabricated settled claim). **Grief/mourning 5
sittings / 7 deaths**, 2 deep; template pool still visible,
portion-counting/headcount new and specific. Away-guard 4/12
commit picks, **remedy exercised 0/4**, contradiction 4/4.
Party 10 spoken invites, 2 accepts, 6 refuses, 2 System
blocks; dlg:invite offered 23, picked 0. Stage-0 seizure
2/10 clear + 1 borderline; betrayal-case seizure 0,
exposure 3/10. "Just talk" 2, **stale "Day one" 1** (Morris
202109 d2). Unestablished 18/117 (deep ≥7: 1 — Colton,
label contradicts scene). Closing over-claim **50/117**
(r344: 45/119), 29/50 on ≤2 turns. **Ambush-line insertion
17/117 — sharp regression from r344's 4/119**, back to r338
levels; case menus in 17 sittings, case actions picked once
(Emma 202101 d9, seizing her mourning sitting). Fabricated
settled 2 clear (Somchai, Juan) + **1 settled-favor resume
quote on the r345 surface** (Dmitri 202107 d16, favor-state
thanked, opens quoting the settled plea under "that personal
stuff" — the r345 fix rejects settled *lines*; this snippet
is the original plea, planted on the personal thread before
the favor settled). Ava 202105 d18 resume quote leaks raw
"(+4 wood, +4 fiber to…" UI text into speech. Grant/prize
voice 0 in transcripts.

## Census in plain words
Ten villages, all alive at day 28, seven dead between them —
four of them scholars (two to the wild on the same day, two
to strangers), one ambush, one monster, one stranger-killed
villager. Nobody starved; one village (202109) ends thin
after losing three people. The System arrived day 8
everywhere. Nobody confessed anything this band. Nonverbal
villagers got no English menus, and the one with an
interpreter was translated without being asked. Grief speaks
five times, twice deeply. Every live favor ask was offered a
commit verb. The cracks: scholars die more than the watch
allows, the ambush line is back to interrupting one sitting
in seven, endings still claim settlements and warmth the
sitting didn't earn (over-claim 50/117, one literal double
goodbye for the fourth band), and four away-guard refusals
nobody came back to settle.

## Reachable / fun / winnable
- **Reachable: YES** for landing content; confessions not
  reached this band (supply 0).
- **Fun: HOLDS, with named drag.** Colton/Chloe mourning and
  honest away/party refusals land; ambush insertion 17/117,
  over-claim, second goodbyes, and confession absence are
  the drag.
- **Winnable: not judged on this leg** (horizon d28). No
  convergence claim from this band.

## Fixes (this run's blank)
- **Instrument fix (tooling, not src):** favor-state logging
  in the driver + revised-denominator reporting in
  `scripts/analyze-landing-r107-commit-offer.js` (additive;
  old headline unchanged — proof on r344 corpus identical
  24/19/19/10/9/4/1; synthetic proof
  `scripts/test-journey-landing-r348-commit-offer-20261212.js`
  PASS). This closes the r344 metric-review proposal: the
  revised denominator is now measured from favor state, not
  spoken lines.
- **No src change.** Scholar deaths are wild/stranger combat
  deaths with honest succession — no located narrow defect,
  and combat tuning is gated on combat-play evidence, not a
  landing watch breach alone. Double-goodbye is the
  finished-farewell Steve-call. Interpreter presence-bridging
  and Dmitri's plea-snippet resume are design-surface calls
  with mechanisms located above; patching either
  unilaterally would change feel/language rules Steve owns.
- **Documented, not fixed:** scholar deaths 4 vs ≤2 watch;
  confession supply 0 (NO-OPPORTUNITY, series …3→0);
  double-goodbye 1 (Steve-call, fourth band); ambush
  insertion 17/117 regression; over-claim 50/117; interpreter
  auto-translate 1/6; Dmitri settled-plea resume quote; Ava
  UI-text quote leak; away remedy 0/4; grant voice absent;
  unexplained roster departures ×2 on three seeds; R66
  HUNGRY (scholar slide).

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Q1 NOT GO: resolved scholar deaths 4 > 2 watch (mantle
  latency ≤2 holds). The watch is panel-total as carried;
  if Steve intends per-seed, this band reads max 2/seed —
  proposed clarification for the next prereg, not applied
  retroactively.
- Q2 revised commit-offer **0.0% (0/10) PASS**, old 6.3%
  alongside. The r344 revision is validated as measurable;
  keep both denominators one more band, then retire the old.
- Confession bars untested (supply 0). SECRET_PROBE stays
  default ON; supply collapse is the watch — if supply is 0
  again next band, the opener-supply mechanism, not the
  answer surface, is the blank.
- NV bars hold 0/6, still unstressed on staged beats;
  interpreter auto-translate is the new descriptive watch.
- Double-goodbye FAIL 1, fourth band. The Steve-call is the
  oldest open conflict in the leg.
- Grief mourning 5/7. Ambush insertion 4→17 regression
  named. Over-claim worsening. Deaths 7, kills 446,
  fights 24: telemetry quiet below.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet (10 files, 5 metrics, no large
deviations)**, exit 0. No LOUD lines; baseline not rolled
(r344 precedent). Baseline path note: coordinator brief
named landing.json; r344 used landing-split.json — followed
r344, disclosed in prereg.

## Gate
`node scripts/check.js --quick
--cacheDirectory=/tmp/jest-cache-playtest` (worktree, base
`8ed70fe6b` + prereg commit; no src/js change this run):
**332 passed, 12 failed in 1560s** (GATE_EXIT 1). Log:
`hidden_files/evidence/2026-12-12/journey-landing-r348-
gate.log`. The 12 = r344's standing 10 (living-garden +
one-person-army 120s load timeouts; measurement-proof-update,
measurement-workflow, measurement-cache-flags,
phone-frame-proof, repay-broken-live-need,
deathcleanup-instrument, capable-bot, feast-ritual-proof)
plus 2 new load-class 120s timeouts (occupation-panels,
trust-observer-neutrality). Capable-bot timed out this run
rather than asserting. This run changed no src/js, so the new
failures are pre-existing on the base or load-class; not
introduced here. **No conversation test failed.**

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-12/journey-landing-r348.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
